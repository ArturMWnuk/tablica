// The board: document, shared camera, history and plugins wired together through the public
// plugin API (WAR-01, WAR-06, WAR-12). Framework-independent; the Svelte interface only displays it.
import {
  type Bounds,
  type CameraState,
  type JsonValue,
  LayerAccessError,
  type LayerCommand,
  type LayerContext,
  type LayerHandle,
  type LayerPlugin,
  type PageChange,
  type PluginContext,
  type PluginManifest,
  type ToolDefinition,
  type ToolGestureEvent,
  type ToolPointerEvent,
  type TranslationParams,
} from '@tablica/plugin-api';
import { AssetStore } from './assets';
import { Camera } from './camera';
import {
  BoardDocument,
  type LayerRecord,
  normalizeOpacity,
  type SerializedDocument,
  type SerializedLayer,
} from './document';
import { Emitter } from './emitter';
import { History, type HistoryEntry } from './history';
import { InputRouter, MAX_ZOOM, MIN_ZOOM } from './input-router';
import { LayerHost } from './layer-host';
import { Notices } from './notices';
import { PAGE_KEYS, PageEntry, type PageLayerCommand, Pages } from './pages';
import { PluginManager, type PluginSource } from './plugin-manager';
import {
  type Contribution,
  type KeyInput,
  matchesKeys,
  PanelRegistry,
  ShortcutRegistry,
  ToolRegistry,
} from './registries';
import { fitCamera, unionBounds } from './viewport';

export interface BoardOptions {
  /** Plugins available to the program (built-in and installed). */
  readonly sources: readonly PluginSource[];
  /** Lesson to open; a new board when omitted. */
  readonly document?: SerializedDocument;
  /** Translates a key of the merged catalogs (core + plugin namespaces). */
  readonly translate: (key: string, params?: TranslationParams) => string;
  /** Adds a plugin catalog under the plugin id; returns false if the namespace is taken. */
  readonly addTranslations: (manifest: PluginManifest) => boolean;
}

/** Layer data is opaque to the core; only the owning plugin knows its type. */
function opaque(data: unknown): Readonly<unknown> {
  return data as Readonly<unknown>;
}

/** History entry of a layer command; knows its layer so it can be dropped with the layer. */
class LayerHistoryEntry implements HistoryEntry {
  constructor(
    readonly layerId: string,
    private readonly record: LayerRecord,
    private readonly command: LayerCommand<unknown>,
    /** Page the change is about, shown by undo and redo; undefined in an infinite canvas. */
    readonly pageId: string | undefined,
  ) {}

  apply(): void {
    this.command.apply(this.record.live.of(this.pageId));
  }

  revert(): void {
    this.command.revert(this.record.live.of(this.pageId));
  }
}

/** WAR-05 K2, D12: a change of layer opacity is undoable; slider drags merge into one step. */
class OpacityEntry implements HistoryEntry {
  constructor(
    private readonly document: BoardDocument,
    readonly layerId: string,
    private readonly from: number,
    private to: number,
  ) {}

  apply(): void {
    this.document.setOpacity(this.layerId, this.to);
  }

  revert(): void {
    this.document.setOpacity(this.layerId, this.from);
  }

  merge(next: HistoryEntry): boolean {
    if (!(next instanceof OpacityEntry) || next.layerId !== this.layerId) return false;
    this.to = next.to;
    return true;
  }

  /** A slider moved back to its starting value changes nothing. */
  isEmpty(): boolean {
    return this.from === this.to;
  }
}

/**
 * DAN-03 K1, P17 b: adding or removing a layer. The same record (with live data and its last
 * stored form) is taken out and put back, so undo restores the layer without losses.
 */
class LayerStructureEntry implements HistoryEntry {
  readonly layerId: string;

  constructor(
    private readonly document: BoardDocument,
    /** The layer; outside the document while the addition is undone or the removal is done. */
    readonly record: LayerRecord,
    private readonly index: number,
    private readonly kind: 'add' | 'remove',
  ) {
    this.layerId = record.id;
  }

  apply(): void {
    if (this.kind === 'add') this.document.restoreLayer(this.record, this.index);
    else this.document.removeLayer(this.layerId);
  }

  revert(): void {
    if (this.kind === 'add') this.document.removeLayer(this.layerId);
    else this.document.restoreLayer(this.record, this.index);
  }

  /** True when undoing or redoing the entry takes the layer out of the document. */
  removes(direction: 'undo' | 'redo'): boolean {
    return this.kind === (direction === 'undo' ? 'add' : 'remove');
  }
}

/** WAR-04 K2, D12: a change of layer order is undoable. */
class MoveEntry implements HistoryEntry {
  constructor(
    private readonly document: BoardDocument,
    readonly layerId: string,
    private readonly from: number,
    private readonly to: number,
  ) {}

  apply(): void {
    this.document.moveLayer(this.layerId, this.to);
  }

  revert(): void {
    this.document.moveLayer(this.layerId, this.from);
  }
}

/** Core keyboard shortcuts of the history (DAN-03 K1); plugins cannot take them. */
export const UNDO_KEYS = ['Ctrl+Z'] as const;
export const REDO_KEYS = ['Ctrl+Y', 'Ctrl+Shift+Z'] as const;
/** Lesson commands of the File menu (DAN-01 K4); reserved, so no plugin can take them. */
export const FILE_KEYS = {
  new: 'Ctrl+N',
  open: 'Ctrl+O',
  save: 'Ctrl+S',
  saveAs: 'Ctrl+Shift+S',
} as const;

/** D3: tap with two fingers undoes, with three fingers redoes. */
export const UNDO_TAP_FINGERS = 2;
export const REDO_TAP_FINGERS = 3;

export class Board {
  readonly camera = new Camera();
  readonly history = new History();
  readonly notices = new Notices();
  readonly tools = new ToolRegistry();
  readonly shortcuts = new ShortcutRegistry([
    ...UNDO_KEYS,
    ...REDO_KEYS,
    ...Object.values(FILE_KEYS),
    ...Object.values(PAGE_KEYS),
  ]);
  readonly panels = new PanelRegistry();
  /** Input pipeline: pen, fingers, mouse and keyboard (WEJ-01–06, NF-04). */
  readonly input: InputRouter = new InputRouter(this);
  readonly document: BoardDocument;
  readonly plugins: PluginManager;
  /** Files embedded in the lesson (TLO-08 K2). */
  readonly assets = new AssetStore();
  /** Pages of the lesson (OBS-02). */
  readonly pages: Pages;
  /**
   * The content of a page changed (its identifier), or of every page (undefined). Used by the
   * thumbnails of the pages.
   */
  readonly contentChanged = new Emitter<string | undefined>();
  /** Listeners added by plugins (API 1.5.0), removed together with their plugin. */
  private pluginListeners = new Map<string, Set<() => void>>();
  /**
   * The view shows the whole page and follows the size of the window: from opening a lesson with
   * pages without a saved view, or from "show all", until the user moves the view.
   */
  private followPage = false;
  private host: LayerHost | undefined;
  private readonly translate: BoardOptions['translate'];
  /** Changes of layer settings kept outside the history (visibility, lock; D12). */
  private settingEdits = 0;

  constructor(options: BoardOptions) {
    this.translate = options.translate;
    this.document = new BoardDocument(options.document);
    this.setView(options.document);
    this.camera.changed.subscribe(() => {
      this.followPage = false;
    });
    this.pages = new Pages({
      document: this.document,
      history: this.history,
      isBusy: () => this.input.toolBusy,
      finishTool: () => this.finishTool(),
      copyPage: (from, to) => this.copyPage(from, to),
      pageCommands: (change) => this.pageCommands(change),
      runPageCommand: (item, direction) => this.runPageCommand(item, direction),
    });
    this.plugins = new PluginManager(this.notices, {
      addTranslations: options.addTranslations,
      activate: (manifest, plugin) => this.activatePlugin(manifest, plugin),
    });
    for (const source of options.sources) this.plugins.register(source);
    // API 1.2.0: a tool that stops being active may finish what it keeps open (RYS-13, RYS-14).
    this.tools.onDeactivate = (tool) => this.deactivateTool(tool);
    // WAR-06 K2: a tool works only on the active layer of its type. When that layer changes, the
    // tool finishes its work on the previous one (selection, text being typed).
    this.tools.changed.subscribe(() => {
      this.toolLayer = this.currentToolLayer();
    });
    this.document.changed.subscribe(() => this.followToolLayer());
  }

  /**
   * Layer the active tool works on (active layer of its type). The record itself, not its
   * identifier: a lesson opened again has new records with the same identifiers.
   */
  private toolLayer: LayerRecord | undefined;

  private currentToolLayer(): LayerRecord | undefined {
    const tool = this.tools.active;
    return tool ? this.document.activeLayerOf(tool.pluginId) : undefined;
  }

  private followToolLayer(): void {
    const layer = this.currentToolLayer();
    if (layer === this.toolLayer) return;
    this.toolLayer = layer;
    const tool = this.tools.active;
    if (tool) this.deactivateTool(tool);
  }

  private deactivateTool(tool: Contribution<ToolDefinition<unknown>>): void {
    try {
      tool.definition.deactivate?.();
    } catch (error) {
      this.breakPlugin(tool.pluginId, error);
    }
  }

  /**
   * The layer is about to stop taking input (locked, hidden or removed, also by undo or redo): the
   * active tool working on it finishes first, while the layer is still editable, so e.g. a text
   * being typed is kept.
   */
  private finishToolOn(layerId: string): void {
    const tool = this.tools.active;
    if (tool && this.currentToolLayer()?.id === layerId) this.deactivateTool(tool);
  }

  /**
   * The active tool finishes its work (`deactivate()`), e.g. a text being typed is stored. Used
   * before a change of the lesson or of its layers, and by the File commands (DAN-01 K4), so the
   * work in progress counts as a change: it is saved, or the unsaved changes question asks.
   */
  finishTool(): void {
    const tool = this.tools.active;
    if (tool) this.deactivateTool(tool);
  }

  /**
   * Loads the plugins used by the document's layers (only those: lazy loading, NF-03) and
   * prepares the layer data.
   */
  async loadLayers(): Promise<void> {
    await Promise.all(this.document.layers.map((record) => this.prepareLayer(record)));
  }

  /**
   * Replaces the lesson on the board with another one (DAN-01 K4: New, Open, Recent files): the
   * layers, the view and an empty history. Plugins stay loaded; the new layers are prepared.
   * `files` are the files embedded in the lesson.
   */
  async openDocument(
    serialized: SerializedDocument,
    files: ReadonlyMap<string, Uint8Array> = new Map(),
  ): Promise<void> {
    // WAR-06 K2: a selection or a text of the previous lesson ends before the layers change.
    this.finishTool();
    this.history.clear();
    this.document.reset(serialized);
    this.assets.reset(files);
    this.setView(serialized);
    await this.loadLayers();
  }

  private setView(serialized: SerializedDocument | undefined): void {
    try {
      this.camera.set(serialized?.view ?? { x: 0, y: 0, zoom: 1 });
    } catch {
      this.camera.set({ x: 0, y: 0, zoom: 1 });
    }
    this.followPage = serialized?.view === undefined && this.document.pageFormat !== undefined;
    this.resized();
  }

  /** The size of the board changed: a page the user has not moved away from is fitted again. */
  resized(): void {
    if (this.followPage) this.showAll();
  }

  /**
   * OBS-01 K2: "show all". In a lesson with pages it shows the whole page; in an infinite canvas
   * the content of all visible layers, not magnified over 100 % and as small as it takes, also
   * under the 10 % of D5 (P31), or the starting view when the canvas is empty.
   */
  showAll(): void {
    const view = this.host?.size;
    if (!view || view.width <= 0 || view.height <= 0) return;
    const page = this.document.pageInfo();
    if (page) {
      const bounds = { x: 0, y: 0, width: page.width, height: page.height };
      this.camera.set(fitCamera(bounds, view, { min: MIN_ZOOM, max: MAX_ZOOM }));
      this.followPage = true;
      return;
    }
    const content = this.contentBounds();
    this.camera.set(
      content ? fitCamera(content, view, { min: 0, max: 1 }) : { x: 0, y: 0, zoom: 1 },
    );
  }

  /** OBS-01 K2: "100 %", keeping the middle of the view in place. */
  resetZoom(): void {
    const { width = 0, height = 0 } = this.host?.size ?? {};
    const middle = { x: width / 2, y: height / 2 };
    const world = this.camera.screenToWorld(middle);
    this.camera.set({ x: middle.x - world.x, y: middle.y - world.y, zoom: 1 });
  }

  private contentBounds(): Bounds | undefined {
    const all: Bounds[] = [];
    for (const record of [...this.document.layers]) {
      const plugin = this.pluginOf(record);
      if (!record.visible || record.status !== 'ready' || !plugin?.bounds) continue;
      try {
        const bounds = plugin.bounds(opaque(record.data));
        if (bounds) all.push(bounds);
      } catch (error) {
        this.breakLayer(record, error);
      }
    }
    return unionBounds(all);
  }

  /**
   * Grows with every change of the document: undoable steps and changes of visibility and lock.
   * The view (camera) is saved with the lesson but moving it is not a change of the lesson.
   */
  get revision(): number {
    return this.history.version + this.settingEdits;
  }

  /**
   * Adds a new layer of the plugin at `index` (from the bottom; on top by default) through the
   * history (DAN-03 K1, P17 b), makes it active and prepares it.
   */
  async addLayer(pluginId: string, index = this.document.layers.length): Promise<string> {
    const record = this.document.createLayer(pluginId);
    const at = Math.max(0, Math.min(Math.trunc(index), this.document.layers.length));
    // The new layer becomes the layer of the active tool of its type: the tool finishes first,
    // so its last step comes before the addition in the history.
    if (this.tools.active?.pluginId === pluginId) this.finishTool();
    this.history.execute(new LayerStructureEntry(this.document, record, at, 'add'));
    this.document.setActiveLayer(record.id);
    await this.prepareLayer(record);
    return record.id;
  }

  /**
   * Removes a layer through the history (DAN-03 K1, P17 b); undo brings it back with its data.
   * A locked layer and the last layer of the lesson cannot be removed (returns false).
   */
  removeLayer(layerId: string): boolean {
    const record = this.document.getLayer(layerId);
    if (!record) throw new Error(`Unknown layer ${layerId}`);
    if (!this.canRemoveLayer(layerId)) return false;
    // A text being typed on the layer is stored first, so undoing the removal brings it back.
    this.finishToolOn(layerId);
    const index = this.document.indexOf(layerId);
    this.history.execute(new LayerStructureEntry(this.document, record, index, 'remove'));
    return true;
  }

  canRemoveLayer(layerId: string): boolean {
    const record = this.document.getLayer(layerId);
    return record !== undefined && !record.locked && this.document.layers.length > 1;
  }

  private async prepareLayer(record: LayerRecord): Promise<void> {
    if (record.status !== 'loading') return;
    await this.plugins.load(record.pluginId);
    if (record.status !== 'loading') return;
    const plugin = this.pluginOf(record);
    if (!plugin) {
      this.document.setRecordStatus(
        record,
        this.plugins.get(record.pluginId) ? 'broken' : 'missing',
      );
      return;
    }
    const { data, pages, schemaVersion } = record.stored;
    // Data written by a newer version of the plugin: the installed one could misread it and the
    // next save would lose what it does not know. The layer keeps its data unchanged (ADR-009).
    const written = data !== null || pages !== undefined;
    if (written && schemaVersion !== null && schemaVersion > plugin.schemaVersion) {
      this.document.setRecordStatus(record, 'broken');
      this.notices.add('notice.layerNewer', record.pluginId, { number: record.number });
      return;
    }
    const read = (json: JsonValue) =>
      plugin.deserialize(json, schemaVersion ?? plugin.schemaVersion);
    try {
      record.live.start(() => plugin.createData(), plugin.dataScope === 'lesson');
      if (data !== null) record.live.set(this.document.pageIds[0], read(data));
      for (const [pageId, json] of Object.entries(pages ?? {})) {
        if (json !== null) record.live.set(pageId, read(json));
      }
      // Also creates the data when there are none yet, so an error of the plugin shows up here.
      record.live.of(this.document.currentPageId);
    } catch (error) {
      this.breakLayer(record, error);
      return;
    }
    this.document.setRecordStatus(record, 'ready');
  }

  /** Copies the data of the layers with separate data on every page to a new page (D16). */
  private copyPage(from: string, to: string): void {
    for (const record of [...this.document.layers]) {
      const plugin = this.pluginOf(record);
      if (record.status === 'ready' && plugin) {
        if (record.live.isLessonWide) continue;
        try {
          const json = structuredClone(plugin.serialize(opaque(record.live.of(from))));
          record.live.set(to, plugin.deserialize(json, plugin.schemaVersion));
          continue;
        } catch (error) {
          this.breakLayer(record, error);
        }
      }
      // A layer without its plugin keeps its data as they are; the copy of the page has them too.
      const { pages } = record.stored;
      if (pages && Object.hasOwn(pages, from)) {
        const copy = structuredClone(pages[from] ?? null);
        record.stored = { ...record.stored, pages: { ...pages, [to]: copy } };
      }
    }
  }

  /** Changes of the lesson-wide layers that go with a change of the pages (API 1.5.0). */
  private pageCommands(change: PageChange): PageLayerCommand[] {
    return [...this.document.layers].flatMap((record) => {
      const plugin = this.pluginOf(record);
      if (record.status !== 'ready' || !record.live.isLessonWide || !plugin?.pageCommand) return [];
      try {
        const command = plugin.pageCommand(opaque(record.data), change);
        return command ? [{ record, command }] : [];
      } catch (error) {
        this.breakLayer(record, error);
        return [];
      }
    });
  }

  private runPageCommand(
    { record, command }: PageLayerCommand,
    direction: 'apply' | 'revert',
  ): void {
    // A layer broken since then has no live data; its stored form stays as it is.
    if (record.status !== 'ready') return;
    try {
      command[direction](record.data);
    } catch (error) {
      this.breakLayer(record, error);
    }
  }

  /**
   * Paints a page (or the infinite canvas) on `target` with the given camera, as the board shows
   * it: visible layers with their opacity, without the colour of the board. Used by the
   * thumbnails of the pages (D16).
   */
  async paint(
    target: HTMLCanvasElement,
    camera: CameraState,
    pageId = this.document.currentPageId,
  ): Promise<void> {
    const context = target.getContext('2d');
    if (!context) return;
    const { width, height } = target;
    const painted: { canvas: HTMLCanvasElement; opacity: number }[] = [];
    for (const record of [...this.document.layers]) {
      const plugin = this.pluginOf(record);
      if (!record.visible || record.status !== 'ready' || !plugin?.paint) continue;
      const canvas = target.ownerDocument.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const layer = canvas.getContext('2d');
      if (!layer) continue;
      try {
        await plugin.paint({
          data: opaque(record.live.of(pageId)),
          page: this.document.pageInfo(pageId),
          context: layer,
          camera,
          width,
          height,
          t: this.pluginTranslate(record.pluginId),
        });
        painted.push({ canvas, opacity: record.opacity });
      } catch (error) {
        this.breakLayer(record, error);
      }
    }
    // Painted at once, so the previous picture stays until the new one is complete.
    context.clearRect(0, 0, width, height);
    for (const { canvas, opacity } of painted) {
      context.globalAlpha = opacity;
      context.drawImage(canvas, 0, 0);
    }
    context.globalAlpha = 1;
  }

  /** Mounts the layer stack in `root`. */
  attach(root: HTMLElement): LayerHost {
    this.host?.destroy();
    this.host = new LayerHost(this, root);
    this.resized();
    return this.host;
  }

  detach(): void {
    this.host?.destroy();
    this.host = undefined;
  }

  /** Redraws all layers (e.g. after a change of the interface language). */
  renderAll(): void {
    this.host?.renderAll();
  }

  /** The working plugin of a layer; undefined when it is missing, loading or broken. */
  pluginOf(record: LayerRecord): LayerPlugin<unknown> | undefined {
    const entry = this.plugins.get(record.pluginId);
    return entry?.state === 'active' ? entry.plugin : undefined;
  }

  /** Context given to a plugin when one of its layers is mounted. */
  layerContext(record: LayerRecord, container: HTMLElement): LayerContext<unknown> {
    const handle = this.handle(record);
    const { document } = this;
    return {
      id: record.id,
      get data() {
        return handle.data;
      },
      execute: handle.execute,
      container,
      camera: this.camera,
      get page() {
        return document.pageInfo();
      },
      t: this.pluginTranslate(record.pluginId),
    };
  }

  private handle(record: LayerRecord): LayerHandle<unknown> {
    return {
      id: record.id,
      get data() {
        return opaque(record.data);
      },
      execute: (command) => {
        // WAR-06 K2: a handle kept from a layer that left the document (removed, or the lesson was
        // replaced, maybe by one with the same identifiers) changes nothing.
        if (this.document.getLayer(record.id) !== record) return;
        this.execute(record.id, command);
      },
    };
  }

  private pluginTranslate(pluginId: string) {
    return (key: string, params?: TranslationParams) =>
      this.translate(`${pluginId}.${key}`, params);
  }

  /**
   * Applies a command to a layer through the common history (DAN-03). A failing command marks
   * the layer as broken instead of stopping the program (WAR-06 K3).
   */
  execute<TData>(layerId: string, command: LayerCommand<TData>): void {
    const record = this.document.getLayer(layerId);
    if (!record || record.status !== 'ready') throw new Error(`Layer ${layerId} is not ready`);
    // WAR-03 K1: a locked layer is protected against every change made by its plugin.
    // WAR-02 K1: a hidden layer takes no input, also not from shortcuts and panels.
    if (record.locked || !record.visible) return;
    const pageId = this.pageOf(record, command.page);
    try {
      this.history.execute(
        new LayerHistoryEntry(layerId, record, command as LayerCommand<unknown>, pageId),
      );
    } catch (error) {
      this.breakLayer(record, error);
      return;
    }
    this.host?.render(layerId);
    this.reportContent(record, pageId);
  }

  /**
   * Page a command is about: the one shown now, unless a lesson-wide layer names another page of
   * the lesson (API 1.6.0). A layer with separate data on every page always works on the shown one.
   */
  private pageOf(record: LayerRecord, named: string | undefined): string | undefined {
    const { currentPageId, pageIds } = this.document;
    const usable = named !== undefined && record.live.isLessonWide && pageIds.includes(named);
    return usable ? named : currentPageId;
  }

  private reportContent(record: LayerRecord, pageId: string | undefined): void {
    this.contentChanged.emit(record.live.isLessonWide ? undefined : pageId);
  }

  /** WAR-02: shows or hides a layer. A view setting, not recorded in the history (D12). */
  setLayerVisible(layerId: string, visible: boolean): void {
    if (this.document.getLayer(layerId)?.visible === visible) return;
    if (!visible) this.finishToolOn(layerId);
    // Counted first: listeners of the document change read the new revision.
    this.settingEdits += 1;
    this.document.setVisible(layerId, visible);
  }

  /** WAR-03: locks or unlocks a layer. A view setting, not recorded in the history (D12). */
  setLayerLocked(layerId: string, locked: boolean): void {
    if (this.document.getLayer(layerId)?.locked === locked) return;
    if (locked) this.finishToolOn(layerId);
    this.settingEdits += 1;
    this.document.setLocked(layerId, locked);
  }

  /**
   * WAR-05: sets the opacity of a layer (0–1, step 5 %) through the history (D12). With `merge`,
   * consecutive changes of the same layer form one undo step until `history.seal()`.
   */
  setLayerOpacity(layerId: string, opacity: number, options: { merge?: boolean } = {}): void {
    const record = this.document.getLayer(layerId);
    if (!record) throw new Error(`Unknown layer ${layerId}`);
    const to = normalizeOpacity(opacity);
    if (record.opacity === to) return;
    this.history.execute(new OpacityEntry(this.document, layerId, record.opacity, to), {
      merge: options.merge === true,
    });
  }

  /** WAR-04: moves a layer to `index` (counted from the bottom) through the history (D12). */
  moveLayer(layerId: string, index: number): void {
    const from = this.document.indexOf(layerId);
    if (from < 0) throw new Error(`Unknown layer ${layerId}`);
    const to = Math.max(0, Math.min(Math.trunc(index), this.document.layers.length - 1));
    if (from === to) return;
    this.history.execute(new MoveEntry(this.document, layerId, from, to));
  }

  undo(): boolean {
    return this.step(() => this.history.undo(), 'undo');
  }

  redo(): boolean {
    return this.step(() => this.history.redo(), 'redo');
  }

  private step(run: () => boolean, direction: 'undo' | 'redo'): boolean {
    // P28: while a tool is working on the board (from the press to the lift), undo and redo do
    // nothing: the tool stores its result when lifted and would overwrite the step.
    if (this.input.toolBusy) return false;
    if (this.stepBlocked(direction)) return false;
    // A text being typed on the layer the step takes away is stored first (RYS-13): undo then
    // takes back that text, and redo has nothing left to repeat, because the text is a new change.
    const next = this.history.peek(direction);
    if (next instanceof LayerStructureEntry && next.removes(direction)) {
      this.finishToolOn(next.layerId);
    }
    // A step made on another page, or a change of the pages: the tool finishes on this page first
    // (as above) and the page of the change is shown, so the user sees what is undone.
    if (next instanceof PageEntry || (next instanceof LayerHistoryEntry && this.elsewhere(next))) {
      this.finishTool();
      const step = this.peek(direction);
      if (step?.pageId !== undefined && this.elsewhere(step)) this.document.showPage(step.pageId);
    }
    // The entry about to be undone or redone is the one whose layer gets redrawn.
    const before = this.peek(direction);
    try {
      if (!run()) return false;
    } catch (error) {
      const record = before ? this.document.getLayer(before.layerId) : undefined;
      if (record) this.breakLayer(record, error);
      return false;
    }
    if (before) {
      this.host?.render(before.layerId);
      const record = this.document.getLayer(before.layerId);
      if (record) this.reportContent(record, before.pageId);
    }
    return true;
  }

  /** The step belongs to a page of the lesson that is not shown now. */
  private elsewhere(entry: LayerHistoryEntry): boolean {
    const { currentPageId, pageIds } = this.document;
    const { pageId } = entry;
    return pageId !== undefined && pageId !== currentPageId && pageIds.includes(pageId);
  }

  /**
   * P17 a: a step that changes the content of a locked or hidden layer (a plugin command), or
   * adds or removes a locked layer, is not undone or redone. The history stays as it is (P4)
   * and the user is told to unlock or show the layer. Order and opacity steps are not blocked.
   */
  private stepBlocked(direction: 'undo' | 'redo'): boolean {
    const entry = this.history.peek(direction);
    const content = entry instanceof LayerHistoryEntry;
    if (!content && !(entry instanceof LayerStructureEntry)) return false;
    const record = this.document.getLayer(entry.layerId);
    if (!record) return false;
    // The message names the layer as the panel does ("Drawing 2" when the type occurs twice).
    const params = { number: this.document.numberOf(record.id) };
    if (record.locked) {
      this.notices.addOnce('notice.historyLocked', record.pluginId, params);
      return true;
    }
    if (content && !record.visible) {
      this.notices.addOnce('notice.historyHidden', record.pluginId, params);
      return true;
    }
    return false;
  }

  private peek(direction: 'undo' | 'redo'): LayerHistoryEntry | undefined {
    const entry = this.history.peek(direction);
    return entry instanceof LayerHistoryEntry ? entry : undefined;
  }

  /**
   * Delivers a pointer event to the active tool, together with the active layer of the tool's
   * type (WAR-06 K2). Returns false when no tool could take it.
   */
  dispatchPointer(event: ToolPointerEvent): boolean {
    const target = this.toolTarget();
    if (!target) return false;
    try {
      target.tool.onPointer(event, this.handle(target.record));
    } catch (error) {
      this.breakLayer(target.record, error);
    }
    return true;
  }

  /**
   * Offers a two-finger gesture to the active tool (API 1.4.0). Returns true when the tool takes
   * it; otherwise the gesture moves the view.
   */
  dispatchGesture(event: ToolGestureEvent): boolean {
    const target = this.toolTarget();
    if (!target?.tool.onGesture) return false;
    try {
      return target.tool.onGesture(event, this.handle(target.record)) === true;
    } catch (error) {
      this.breakLayer(target.record, error);
      return false;
    }
  }

  /** The active tool with the layer it may work on now. */
  private toolTarget(): { tool: ToolDefinition<unknown>; record: LayerRecord } | undefined {
    const tool = this.tools.active?.definition;
    const record = this.currentToolLayer();
    if (!tool || !record || record.status !== 'ready') return undefined;
    // WAR-02 K1: a hidden layer takes no input; WAR-03 K1: a locked layer cannot be edited,
    // so only a tool that declares it changes nothing works there (P24); its commands are ignored.
    if (!record.visible || (record.locked && !tool.readOnly)) return undefined;
    return { tool, record };
  }

  /**
   * Runs the core or plugin shortcut matching the key press: Ctrl+Z undoes, Ctrl+Y and
   * Ctrl+Shift+Z redo (DAN-03 K1). Returns true if a shortcut was run.
   */
  handleKey(input: KeyInput): boolean {
    if (UNDO_KEYS.some((keys) => matchesKeys(input, keys))) {
      this.undo();
      return true;
    }
    if (REDO_KEYS.some((keys) => matchesKeys(input, keys))) {
      this.redo();
      return true;
    }
    // OBS-02 K1: PageUp and PageDown change the page; an infinite canvas has none.
    if (this.pages.format !== undefined) {
      if (matchesKeys(input, PAGE_KEYS.next)) {
        this.pages.next();
        return true;
      }
      if (matchesKeys(input, PAGE_KEYS.previous)) {
        this.pages.previous();
        return true;
      }
    }
    const shortcut = this.shortcuts.match(input);
    if (!shortcut) return false;
    try {
      shortcut.definition.run();
    } catch (error) {
      this.breakPlugin(shortcut.pluginId, error);
    }
    return true;
  }

  /** D3: a tap with two fingers undoes, with three fingers redoes. Returns true if handled. */
  handleTap(fingers: number): boolean {
    if (fingers === UNDO_TAP_FINGERS) {
      this.undo();
      return true;
    }
    if (fingers === REDO_TAP_FINGERS) {
      this.redo();
      return true;
    }
    return false;
  }

  /** Mounts a plugin panel in `element`; returns a function that removes it. */
  mountPanel(key: string, element: HTMLElement): () => void {
    const panel = this.panels.get(key);
    if (!panel) throw new Error(`Unknown panel ${key}`);
    let cleanup: (() => void) | void;
    try {
      cleanup = panel.definition.mount(element);
    } catch (error) {
      this.breakPlugin(panel.pluginId, error);
    }
    return () => {
      try {
        cleanup?.();
      } catch (error) {
        this.breakPlugin(panel.pluginId, error);
      }
      element.replaceChildren();
    };
  }

  /**
   * Serializes the lesson with the current view (DAN-01 K1). Broken and missing layers keep their
   * last known data.
   */
  serialize(): SerializedDocument {
    const { x, y, zoom } = this.camera.state;
    return {
      ...this.document.serialize((record) => this.serializeLayer(record)),
      view: { x, y, zoom },
    };
  }

  private serializeLayer(record: LayerRecord): SerializedLayer {
    const plugin = this.pluginOf(record);
    if (record.status !== 'ready' || !plugin) return record.stored;
    try {
      record.stored = {
        id: record.id,
        pluginId: record.pluginId,
        pluginVersion: this.plugins.get(record.pluginId)?.manifest.version ?? null,
        schemaVersion: plugin.schemaVersion,
        ...this.serializeData(record, plugin),
      };
    } catch (error) {
      this.breakLayer(record, error);
    }
    return record.stored;
  }

  /** Data of a layer in the lesson: of every page separately, or one for the whole lesson. */
  private serializeData(
    record: LayerRecord,
    plugin: LayerPlugin<unknown>,
  ): Pick<SerializedLayer, 'data' | 'pages'> {
    const { live } = record;
    const json = (pageId: string | undefined): JsonValue =>
      structuredClone(plugin.serialize(opaque(live.of(pageId))));
    if (this.document.pageFormat === undefined || live.isLessonWide) {
      return { data: json(undefined) };
    }
    // Pages removed from the lesson too: undo can bring them back.
    const pageIds = new Set([...live.keys, ...this.document.pageIds]);
    return {
      data: null,
      pages: Object.fromEntries(
        [...pageIds].flatMap((id) => (id === undefined ? [] : [[id, json(id)]])),
      ),
    };
  }

  /**
   * Marks a layer as broken after an error in its plugin: the layer is unmounted, its undo
   * entries are dropped and its last known data is kept for saving. Other layers keep working.
   */
  breakLayer(record: LayerRecord, error: unknown, notify = true): void {
    if (record.status === 'broken') return;
    console.error(`Layer ${record.id} (${record.pluginId}) failed`, error);
    const plugin = this.pluginOf(record);
    if (record.status === 'ready' && plugin) {
      try {
        // Keep the newest data if the plugin can still serialize it.
        record.stored = {
          ...record.stored,
          pluginVersion: this.plugins.get(record.pluginId)?.manifest.version ?? null,
          schemaVersion: plugin.schemaVersion,
          ...this.serializeData(record, plugin),
        };
      } catch {
        // The previous stored form stays.
      }
    }
    this.history.discard(
      (entry) => entry instanceof LayerHistoryEntry && entry.layerId === record.id,
    );
    // The record may be outside the document (an undone addition or a removal that can be undone).
    this.document.setRecordStatus(record, 'broken');
    record.live.stop();
    if (notify) this.notices.add('notice.layerBroken', record.pluginId);
  }

  /** Marks a whole plugin as broken: its contributions are removed and its layers stop. */
  breakPlugin(pluginId: string, error: unknown): void {
    console.error(`Plugin ${pluginId} failed`, error);
    this.removeContributions(pluginId);
    // Layers first, while the plugin can still serialize their newest data. This includes layers
    // kept only in the history (removed or undone additions): undo can bring them back (P17 b).
    for (const record of this.layerRecords()) {
      if (record.pluginId === pluginId) this.breakLayer(record, error, false);
    }
    this.plugins.markBroken(pluginId);
    this.notices.add('notice.pluginFailed', pluginId);
  }

  /** Layers of the document and layers outside it that the history can bring back. */
  private layerRecords(): Set<LayerRecord> {
    const records = new Set<LayerRecord>(this.document.layers);
    for (const entry of this.history.entries) {
      if (entry instanceof LayerStructureEntry) records.add(entry.record);
    }
    return records;
  }

  private removeContributions(pluginId: string): void {
    this.tools.removePlugin(pluginId);
    this.shortcuts.removePlugin(pluginId);
    this.panels.removePlugin(pluginId);
    for (const off of [...(this.pluginListeners.get(pluginId) ?? [])]) off();
  }

  /** API 1.5.0: tells a plugin about every change of the lesson; its error breaks only the plugin. */
  private subscribePlugin(pluginId: string, listener: () => void): () => void {
    const notify = () => {
      try {
        listener();
      } catch (error) {
        this.breakPlugin(pluginId, error);
      }
    };
    const sources = [
      this.document.changed.subscribe(notify),
      this.history.changed.subscribe(notify),
    ];
    const listeners = this.pluginListeners.get(pluginId) ?? new Set();
    this.pluginListeners.set(pluginId, listeners);
    const off = () => {
      for (const stop of sources) stop();
      listeners.delete(off);
    };
    listeners.add(off);
    return off;
  }

  private activatePlugin(manifest: PluginManifest, plugin: LayerPlugin<unknown>): void {
    try {
      plugin.activate?.(this.pluginContext(manifest.id));
    } catch (error) {
      this.removeContributions(manifest.id);
      throw error;
    }
  }

  private pluginContext(pluginId: string): PluginContext {
    return {
      pluginId,
      t: this.pluginTranslate(pluginId),
      document: {
        layers: () =>
          this.document.layers.map(({ id, pluginId: owner, status }) => ({
            id,
            pluginId: owner,
            status,
          })),
        layer: <TData>(layerId: string) => {
          const record = this.document.getLayer(layerId);
          // WAR-06 K2: a plugin can reach only its own layers.
          if (!record || record.pluginId !== pluginId) {
            throw new LayerAccessError(layerId, pluginId);
          }
          return this.handle(record) as LayerHandle<TData>;
        },
        activeLayerId: () => this.document.activeLayerOf(pluginId)?.id,
        page: () => this.document.pageInfo(),
        subscribe: (listener) => this.subscribePlugin(pluginId, listener),
      },
      assets: {
        add: (bytes, type) => this.assets.add(bytes, type),
        url: (id) => this.assets.url(id),
      },
      registerTool: <TData>(tool: ToolDefinition<TData>) => {
        this.tools.register(pluginId, tool as ToolDefinition<unknown>);
      },
      registerShortcut: (shortcut) => {
        if (!this.shortcuts.tryRegister(pluginId, shortcut)) {
          this.notices.add('notice.shortcutConflict', pluginId, { keys: shortcut.keys });
        }
      },
      registerPanel: (panel) => {
        this.panels.register(pluginId, panel);
      },
    };
  }
}
