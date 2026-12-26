// Pages of a lesson (OBS-02, P6, P7, D16): adding, duplicating, removing, moving and showing them.
// Every change of the pages is one undo step (DAN-03); showing a page is a change of the view only.
import type { LayerCommand, PageChange } from '@tablica/plugin-api';
import type { BoardDocument, LayerRecord, PageFormat } from './document';
import type { History, HistoryEntry } from './history';

/** OBS-02 K1: keys of the previous and the next page. */
export const PAGE_KEYS = { previous: 'PageUp', next: 'PageDown' } as const;

/** A change of the data of a lesson-wide layer that goes with a change of the pages. */
export interface PageLayerCommand {
  readonly record: LayerRecord;
  readonly command: LayerCommand<unknown>;
}

/** History entry of a change of the pages; every step of it shows the page it is about. */
export abstract class PageEntry implements HistoryEntry {
  abstract apply(): void;
  abstract revert(): void;
}

type RunCommand = (item: PageLayerCommand, direction: 'apply' | 'revert') => void;

/**
 * Adding or removing a page. The data of a removed page stay in the layer records, so undo
 * restores the page without losses.
 */
class PageStructureEntry extends PageEntry {
  constructor(
    private readonly document: BoardDocument,
    private readonly pageId: string,
    private readonly index: number,
    private readonly kind: 'add' | 'remove',
    /** Page shown before the change. */
    private readonly before: string | undefined,
    private readonly commands: readonly PageLayerCommand[],
    private readonly run: RunCommand,
  ) {
    super();
  }

  apply(): void {
    for (const item of this.commands) this.run(item, 'apply');
    if (this.kind === 'add') this.insert();
    else this.take();
  }

  revert(): void {
    for (const item of this.commands) this.run(item, 'revert');
    if (this.kind === 'add') this.take();
    else this.insert();
  }

  private insert(): void {
    this.document.insertPage(this.pageId, this.index);
    this.document.showPage(this.pageId);
  }

  private take(): void {
    // Undoing an addition goes back to the page shown before it.
    if (this.kind === 'add' && this.before !== undefined) this.document.showPage(this.before);
    this.document.takePage(this.pageId);
  }
}

class PageMoveEntry extends PageEntry {
  constructor(
    private readonly document: BoardDocument,
    private readonly pageId: string,
    private readonly from: number,
    private readonly to: number,
  ) {
    super();
  }

  apply(): void {
    this.move(this.to);
  }

  revert(): void {
    this.move(this.from);
  }

  private move(index: number): void {
    this.document.movePage(this.pageId, index);
    this.document.showPage(this.pageId);
  }
}

/** What the pages need from the board. */
export interface PagesHost {
  readonly document: BoardDocument;
  readonly history: History;
  /** A tool is working on the board (from the press to the lift, P28). */
  isBusy(): boolean;
  /** The active tool finishes its work on the page shown now. */
  finishTool(): void;
  /** Copies the data of the layers with separate data on every page to a new page. */
  copyPage(from: string, to: string): void;
  /** Changes of the lesson-wide layers that go with a change of the pages. */
  pageCommands(change: PageChange): PageLayerCommand[];
  runPageCommand(item: PageLayerCommand, direction: 'apply' | 'revert'): void;
}

function newPageId(): string {
  return `page-${globalThis.crypto.randomUUID()}`;
}

export class Pages {
  constructor(private readonly host: PagesHost) {}

  /** Format of the pages; undefined when the lesson is an infinite canvas (P6). */
  get format(): PageFormat | undefined {
    return this.host.document.pageFormat;
  }

  /** Identifiers of the pages in their order; empty for an infinite canvas. */
  get ids(): readonly string[] {
    return this.host.document.pageIds;
  }

  get currentId(): string | undefined {
    return this.host.document.currentPageId;
  }

  /** Position of the page shown now, from 0; -1 for an infinite canvas. */
  get index(): number {
    return this.currentId === undefined ? -1 : this.ids.indexOf(this.currentId);
  }

  /** Nothing changes in an infinite canvas (P6) and while a tool is working (P28). */
  private get ready(): boolean {
    return this.format !== undefined && !this.host.isBusy();
  }

  /** OBS-02 K1: shows a page. Not a change of the lesson, as moving the view. */
  show(id: string): boolean {
    if (!this.ready || !this.ids.includes(id)) return false;
    if (id === this.currentId) return true;
    this.host.finishTool();
    this.host.document.showPage(id);
    return true;
  }

  next(): boolean {
    const id = this.ids[this.index + 1];
    return id !== undefined && this.show(id);
  }

  previous(): boolean {
    const id = this.ids[this.index - 1];
    return id !== undefined && this.show(id);
  }

  /** OBS-02 K2: adds an empty page after the current one and shows it. */
  add(): string | undefined {
    if (!this.ready) return undefined;
    this.host.finishTool();
    const id = newPageId();
    this.execute(id, this.index + 1, 'add', []);
    return id;
  }

  /** D16: adds a copy of a page after it and shows the copy. */
  duplicate(id = this.currentId): string | undefined {
    if (!this.ready || id === undefined || !this.ids.includes(id)) return undefined;
    // A text being typed becomes part of the page first, so the copy has it.
    this.host.finishTool();
    const to = newPageId();
    this.host.copyPage(id, to);
    const commands = this.host.pageCommands({ kind: 'duplicate', from: id, to });
    this.execute(to, this.ids.indexOf(id) + 1, 'add', commands);
    return to;
  }

  /** A lesson with pages always has at least one. */
  get canRemove(): boolean {
    return this.ids.length > 1;
  }

  /**
   * D16: removes a page with everything on it. A locked layer does not stop it (P30): the lock
   * protects against the tools, and undo brings the page back.
   */
  remove(id = this.currentId): boolean {
    if (!this.ready || !this.canRemove || id === undefined || !this.ids.includes(id)) return false;
    this.host.finishTool();
    const commands = this.host.pageCommands({ kind: 'remove', page: id });
    this.execute(id, this.ids.indexOf(id), 'remove', commands);
    return true;
  }

  private execute(
    id: string,
    index: number,
    kind: 'add' | 'remove',
    commands: readonly PageLayerCommand[],
  ): void {
    const { document, history } = this.host;
    const run: RunCommand = (item, direction) => this.host.runPageCommand(item, direction);
    history.execute(
      new PageStructureEntry(document, id, index, kind, this.currentId, commands, run),
    );
  }

  /** D16: moves a page to `index`, shifting the pages in between. */
  move(id: string, index: number): boolean {
    const from = this.ids.indexOf(id);
    if (!this.ready || from < 0) return false;
    const to = Math.max(0, Math.min(Math.trunc(index), this.ids.length - 1));
    if (from === to) return false;
    this.host.finishTool();
    this.host.history.execute(new PageMoveEntry(this.host.document, id, from, to));
    return true;
  }
}
