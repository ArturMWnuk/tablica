/** Any value that can be stored as JSON in a lesson file. */
export type JsonValue =
  null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

/** Placeholder values for translated texts, e.g. `{ count: 3 }` for `"{count} items"`. */
export type TranslationParams = Readonly<Record<string, string | number>>;

/**
 * Translates a key of the plugin's own catalog (without the plugin id prefix),
 * in the current interface language.
 */
export type Translate = (key: string, params?: TranslationParams) => string;

/** A point. Board coordinates use CSS pixels at zoom 100 %. */
export interface Point {
  /** Horizontal position, growing to the right. */
  readonly x: number;
  /** Vertical position, growing downwards. */
  readonly y: number;
}

/**
 * State of the camera shared by all layers. A board point `p` is displayed at
 * `p * zoom + (x, y)` in the layer container.
 */
export interface CameraState {
  /** Horizontal offset of the board origin in the container, in pixels. */
  readonly x: number;
  /** Vertical offset of the board origin in the container, in pixels. */
  readonly y: number;
  /** Zoom factor; 1 means 100 %. */
  readonly zoom: number;
}

/**
 * A rectangle in board coordinates.
 * @since API 1.5.0
 */
export interface Bounds {
  /** Left edge. */
  readonly x: number;
  /** Top edge. */
  readonly y: number;
  /** Width, never negative. */
  readonly width: number;
  /** Height, never negative. */
  readonly height: number;
}

/**
 * A page of a lesson in the page mode. The page occupies the board from (0, 0) to
 * (`width`, `height`); every page of a lesson has the same size.
 * @since API 1.5.0
 */
export interface PageInfo {
  /** Page identifier, unique within the lesson. */
  readonly id: string;
  /** Width in board coordinates. */
  readonly width: number;
  /** Height in board coordinates. */
  readonly height: number;
}

/** Read-only access to the shared camera. Layers must draw their elements through it. */
export interface CameraView {
  /** Current camera state. */
  readonly state: CameraState;
  /** Converts a board point to a point in the layer container. */
  worldToScreen(point: Point): Point;
  /** Converts a point in the layer container to a board point. */
  screenToWorld(point: Point): Point;
}

/**
 * A change of layer data that can be undone. Every change of a layer goes through a command,
 * so it lands in the common undo history.
 *
 * `apply` and `revert` must be exact opposites and must change only the given data.
 */
export interface LayerCommand<TData> {
  /** Performs the change (also used for redo). */
  apply(data: TData): void;
  /** Undoes the change. */
  revert(data: TData): void;
  /**
   * Only for {@link LayerPlugin.dataScope} `lesson`: identifier of the page the change is about,
   * when it is not the page shown now (e.g. something was loading while the user went to another
   * page). Undo and redo show this page. Ignored when the lesson has no such page. Optional.
   * @since API 1.6.0
   */
  readonly page?: string;
}

/** Access to one layer owned by the plugin. */
export interface LayerHandle<TData> {
  /** Layer identifier, unique within the lesson. */
  readonly id: string;
  /**
   * Current layer data. Read it freely; change it only through {@link LayerHandle.execute}.
   * In a lesson with pages it is the data of the page shown now, so another page gives another
   * object: do not keep it (unless the plugin has {@link LayerPlugin.dataScope} `lesson`).
   */
  readonly data: Readonly<TData>;
  /**
   * Applies a command to this layer, records it in the undo history and redraws the layer.
   * When the user has locked or hidden the layer, or the layer is no longer in the document
   * (removed, or another lesson was opened), the command is ignored: nothing changes and nothing
   * is recorded.
   */
  execute(command: LayerCommand<TData>): void;
}

/** Everything a layer instance gets when it is mounted. */
export interface LayerContext<TData> extends LayerHandle<TData> {
  /**
   * Container element of the layer. It covers the whole board; the plugin decides what to put
   * inside (canvas, SVG, HTML elements).
   */
  readonly container: HTMLElement;
  /** The camera shared by all layers. */
  readonly camera: CameraView;
  /**
   * The page shown now; undefined when the lesson is an infinite canvas.
   * @since API 1.5.0
   */
  readonly page: PageInfo | undefined;
  /** Translates a key of the plugin's catalog. */
  readonly t: Translate;
}

/** What the plugin returns after mounting a layer. */
export interface LayerView {
  /**
   * Redraws the layer from `layer.data` and `layer.camera`. The program calls it after
   * mounting, after every change of the layer data, after another page is shown, after a camera
   * change, after a change of the board size and after a change of the interface language. It is
   * not called while the layer is hidden; the layer is redrawn when it is shown again. Opacity of
   * the whole layer is applied by the program to the container.
   */
  render(): void;
  /** Removes everything the plugin added to the container. */
  unmount?(): void;
}

/** Kind of pointing device. */
export type PointerKind = 'mouse' | 'pen' | 'touch';

/**
 * One position of the pointer: a sample of a pointer event or a predicted position.
 * @since API 1.1.0
 */
export interface ToolPointerSample {
  /** Position on the board. */
  readonly world: Point;
  /** Position in the board container. */
  readonly screen: Point;
  /** Pressure from 0 to 1 (0.5 for devices without pressure, also for the mouse and fingers). */
  readonly pressure: number;
  /**
   * Tilt of the pen from the perpendicular to the screen, in degrees from 0 to 90.
   * 0 for devices that do not report tilt.
   */
  readonly tilt: number;
}

/** A pointer event delivered to the active tool. */
export interface ToolPointerEvent {
  /**
   * Phase of the gesture. `cancel` ends the gesture without a result: the tool must drop what
   * it started (e.g. a second finger turned the touch into a gesture of the view).
   */
  readonly phase: 'down' | 'move' | 'up' | 'cancel';
  /** Position on the board. */
  readonly world: Point;
  /** Position in the board container. */
  readonly screen: Point;
  /** Device that produced the event. */
  readonly pointerType: PointerKind;
  /** Pressure from 0 to 1 (0.5 for devices without pressure, also for the mouse and fingers). */
  readonly pressure: number;
  /**
   * Tilt of the pen from the perpendicular to the screen, in degrees from 0 to 90.
   * 0 for devices that do not report tilt.
   * @since API 1.1.0
   */
  readonly tilt: number;
  /** Pressed buttons as in `PointerEvent.buttons`. */
  readonly buttons: number;
  /**
   * Positions the pointer will probably reach next (`move` only; empty when the platform does
   * not predict). Use them only to draw a temporary preview that hides the latency; never store
   * them.
   * @since API 1.1.0
   */
  readonly predicted: readonly ToolPointerSample[];
  /**
   * The Shift key is held (e.g. to add to a selection or to keep proportions).
   * @since API 1.2.0
   */
  readonly shiftKey: boolean;
}

/**
 * Position of one finger of a two-finger gesture.
 * @since API 1.4.0
 */
export interface ToolGesturePoint {
  /** Position on the board. */
  readonly world: Point;
  /** Position in the board container. */
  readonly screen: Point;
}

/**
 * A two-finger gesture offered to the active tool before it moves and zooms the view.
 * @since API 1.4.0
 */
export interface ToolGestureEvent {
  /**
   * Phase of the gesture: `start` when the second finger lands, `move` for every movement of
   * either finger, `end` when one of them is lifted. `cancel` ends the gesture without a result
   * (e.g. a third finger landed or the pen took over): the tool must go back to the state from
   * before the gesture.
   */
  readonly phase: 'start' | 'move' | 'end' | 'cancel';
  /** Positions of both fingers, always in the same order. */
  readonly points: readonly [ToolGesturePoint, ToolGesturePoint];
}

/**
 * A tool of the plugin. The program delivers events only while the tool is active, and only
 * together with the active layer of the plugin's type; the tool cannot reach other layers.
 * No events are delivered while that layer is hidden or locked by the user; a tool marked as
 * {@link ToolDefinition.readOnly} also gets them on a locked layer.
 *
 * Every sample of a fast movement is delivered as its own `move` event (coalesced events), so
 * the tool sees the full path. Handle the events synchronously and draw the new piece at once:
 * the program measures the time from the input event to the end of `onPointer` (drawing latency).
 */
export interface ToolDefinition<TData> {
  /** Identifier unique within the plugin. */
  readonly id: string;
  /** Translation key of the tool name (in the plugin's catalog). */
  readonly labelKey: string;
  /**
   * The tool never changes the layer data (e.g. a pointer that only shows something for a
   * moment), so it also works while the layer is locked. The lock still protects the layer:
   * commands executed on a locked layer are ignored, also from such a tool. Default: false.
   * @since API 1.3.0
   */
  readonly readOnly?: boolean;
  /** Handles a pointer event on the active layer of the plugin's type. */
  onPointer(event: ToolPointerEvent, layer: LayerHandle<TData>): void;
  /**
   * Handles a gesture of two fingers, e.g. to move and turn something shown on the board. The
   * result matters only for the phase `start`: true takes the gesture (the tool gets its next
   * phases and the view stays still), false leaves it to the program, which moves and zooms the
   * view. A stroke started by the first finger is cancelled before (`onPointer`, `cancel`).
   * Optional; without it every two-finger gesture belongs to the view.
   * @since API 1.4.0
   */
  onGesture?(event: ToolGestureEvent, layer: LayerHandle<TData>): boolean;
  /**
   * Called when the tool stops working on its layer: the user chose another tool, the eraser end
   * of the pen took over for a moment, another page is about to be shown, added, duplicated,
   * moved or removed, another layer of the plugin's type became active, a layer
   * of the plugin's type is about to be added, or the tool's layer is about to be removed (also by
   * undoing its addition or redoing its removal), locked or hidden, another lesson is about to be
   * opened, or a File command (New, Open, Save, Save as, closing the window) is about to run. The
   * tool's layer is still in the lesson during the call, and editable unless the user locked or
   * hid it earlier, so a command executed there is stored (and saved). Before undo or redo such a
   * command becomes the newest step: undo takes it back first, and redo has nothing left to
   * repeat. Finish or drop what the tool keeps open, e.g. a selection or a text being typed.
   * Optional.
   * @since API 1.2.0
   */
  deactivate?(): void;
}

/** A keyboard shortcut of the plugin. */
export interface ShortcutDefinition {
  /** Identifier unique within the plugin. */
  readonly id: string;
  /**
   * Key combination: modifiers `Ctrl`, `Alt`, `Shift`, `Meta` and a key joined with `+`,
   * e.g. `Ctrl+Shift+K`. Key names follow `KeyboardEvent.key` and ignore letter case.
   */
  readonly keys: string;
  /** Translation key of the action name (in the plugin's catalog). */
  readonly labelKey: string;
  /** Runs the action. */
  run(): void;
}

/** A panel with plugin settings or content. */
export interface PanelDefinition {
  /** Identifier unique within the plugin. */
  readonly id: string;
  /** Translation key of the panel title (in the plugin's catalog). */
  readonly titleKey: string;
  /**
   * Builds the panel inside `element` with any technology. Returns a function that removes it.
   */
  mount(element: HTMLElement): (() => void) | void;
}

/** State of a layer in the document. */
export type LayerStatus = 'loading' | 'ready' | 'broken' | 'missing';

/** Public information about a layer of the document. */
export interface LayerInfo {
  /** Layer identifier. */
  readonly id: string;
  /** Plugin (layer type) that owns the layer. */
  readonly pluginId: string;
  /** Current state of the layer. */
  readonly status: LayerStatus;
}

/** Access to the document from a plugin. */
export interface DocumentAccess {
  /** All layers of the document, from the bottom to the top. */
  layers(): readonly LayerInfo[];
  /**
   * Returns a handle to a layer owned by this plugin.
   * @throws {@link LayerAccessError} when the layer belongs to another plugin or does not exist.
   */
  layer<TData>(layerId: string): LayerHandle<TData>;
  /**
   * Identifier of the active layer of this plugin's type (the one its tools work on), or
   * undefined when the document has no layer of this type.
   * @since API 1.2.0
   */
  activeLayerId(): string | undefined;
  /**
   * The page shown now; undefined when the lesson is an infinite canvas.
   * @since API 1.5.0
   */
  page(): PageInfo | undefined;
  /**
   * Calls `listener` after every change of the lesson: layer data, list and settings of the
   * layers, the active layer, the pages and the page shown now. Meant for panels that show the
   * state of a layer. Returns a function that removes the listener.
   * @since API 1.5.0
   */
  subscribe(listener: () => void): () => void;
}

/**
 * Files embedded in the lesson (e.g. images). A file belongs to the lesson as long as the data
 * of any layer contains its identifier as a string; the program leaves unused files out of the
 * lesson file. Files are never changed: a changed file is a new one.
 * @since API 1.5.0
 */
export interface AssetAccess {
  /**
   * Embeds a file and returns its identifier, to be stored in the layer data. The same content
   * added twice gives the same identifier.
   * @param bytes Content of the file.
   * @param type MIME type, e.g. `image/png`.
   */
  add(bytes: Uint8Array, type: string): string;
  /**
   * Address of the file for `src` attributes, valid until another lesson is opened; undefined
   * when the lesson has no such file.
   */
  url(id: string): string | undefined;
}

/** What the plugin gets once, when it is activated. */
export interface PluginContext {
  /** Identifier of the plugin (from the manifest). */
  readonly pluginId: string;
  /** Translates a key of the plugin's catalog. */
  readonly t: Translate;
  /** Access to the document. */
  readonly document: DocumentAccess;
  /**
   * Files embedded in the lesson.
   * @since API 1.5.0
   */
  readonly assets: AssetAccess;
  /** Registers a tool. */
  registerTool<TData>(tool: ToolDefinition<TData>): void;
  /** Registers a keyboard shortcut. */
  registerShortcut(shortcut: ShortcutDefinition): void;
  /** Registers a panel. */
  registerPanel(panel: PanelDefinition): void;
}

/**
 * A change of the pages, for plugins with one set of data for the whole lesson.
 * @since API 1.5.0
 */
export type PageChange = PageDuplicated | PageRemoved;

/**
 * A page was copied.
 * @since API 1.5.0
 */
export interface PageDuplicated {
  /** Kind of the change. */
  readonly kind: 'duplicate';
  /** Identifier of the page that is copied. */
  readonly from: string;
  /** Identifier of the new page. */
  readonly to: string;
}

/**
 * A page is removed.
 * @since API 1.5.0
 */
export interface PageRemoved {
  /** Kind of the change. */
  readonly kind: 'remove';
  /** Identifier of the removed page. */
  readonly page: string;
}

/**
 * What {@link LayerPlugin.paint} gets: the data to paint and where to paint it.
 * @since API 1.5.0
 */
export interface PaintRequest<TData> {
  /** Layer data to paint (of the painted page). */
  readonly data: Readonly<TData>;
  /** The painted page; undefined when the lesson is an infinite canvas. */
  readonly page: PageInfo | undefined;
  /**
   * An empty, transparent picture of the layer. Its coordinates are those of a layer container
   * `width` × `height` pixels large; the density of the pixels is already applied.
   */
  readonly context: CanvasRenderingContext2D;
  /** Camera to paint with, as {@link LayerContext.camera} for the board. */
  readonly camera: CameraState;
  /** Width of the picture. */
  readonly width: number;
  /** Height of the picture. */
  readonly height: number;
  /** Translates a key of the plugin's catalog. */
  readonly t: Translate;
}

/**
 * A layer plugin: the default export of the plugin module.
 *
 * `TData` is the in-memory data of one layer instance. A lesson may contain any number of
 * layers of the same plugin.
 */
export interface LayerPlugin<TData> {
  /**
   * Version of the serialized data format. Increase it when the format changes and handle
   * older versions in {@link LayerPlugin.deserialize}.
   */
  readonly schemaVersion: number;
  /**
   * What one set of layer data covers in a lesson with pages. `page` (default): every page has
   * its own data, kept, copied and removed with the page by the program. `lesson`: the layer has
   * one set of data for all pages (e.g. a common setting); keep differences between pages under
   * the identifiers from {@link PageInfo} and handle {@link LayerPlugin.pageCommand}.
   * An infinite canvas has one set of data either way.
   * @since API 1.5.0
   */
  readonly dataScope?: 'page' | 'lesson';
  /** Data of a new, empty layer (or of a new, empty page). */
  createData(): TData;
  /** Converts layer data to JSON stored in the lesson file. */
  serialize(data: Readonly<TData>): JsonValue;
  /**
   * Reads layer data from JSON written by {@link LayerPlugin.serialize} with format version
   * `schemaVersion` (possibly older than the current one: migrate it here).
   */
  deserialize(json: JsonValue, schemaVersion: number): TData;
  /** Called once after loading: register tools, shortcuts and panels here. */
  activate?(context: PluginContext): void;
  /** Mounts one layer instance in its container. */
  mountLayer(layer: LayerContext<TData>): LayerView;
  /**
   * For {@link LayerPlugin.dataScope} `lesson`: the change of the layer data that goes with a
   * change of the pages (e.g. copying the settings of a duplicated page), or undefined when
   * nothing changes. The program runs it as part of the page operation, in the same undo step,
   * also on a locked or hidden layer. Optional.
   * @since API 1.5.0
   */
  pageCommand?(data: Readonly<TData>, change: PageChange): LayerCommand<TData> | undefined;
  /**
   * Bounds of everything the layer shows, or undefined when it shows nothing with an edge. Used
   * by "show all". Optional; without it the layer is left out.
   * @since API 1.5.0
   */
  bounds?(data: Readonly<TData>): Bounds | undefined;
  /**
   * Paints the layer data on a picture, as the mounted layer shows it, without temporary things
   * such as a selection. Used for the thumbnails of the pages. When something has to be loaded
   * first, return a promise and paint before it is fulfilled. Optional; without it the layer is
   * missing in the pictures.
   * @since API 1.5.0
   */
  paint?(request: PaintRequest<TData>): void | Promise<void>;
}

/**
 * Identity helper that gives type inference for a plugin definition:
 * `export default defineLayerPlugin({ ... })`.
 */
export function defineLayerPlugin<TData>(plugin: LayerPlugin<TData>): LayerPlugin<TData> {
  return plugin;
}

/** Thrown when a plugin tries to reach a layer that it does not own. */
export class LayerAccessError extends Error {
  /** Layer the plugin tried to reach. */
  readonly layerId: string;
  /** Plugin that made the attempt. */
  readonly pluginId: string;

  constructor(layerId: string, pluginId: string) {
    super(`Plugin "${pluginId}" has no access to layer "${layerId}"`);
    this.name = 'LayerAccessError';
    this.layerId = layerId;
    this.pluginId = pluginId;
  }
}
