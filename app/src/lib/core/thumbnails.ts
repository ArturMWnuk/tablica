// Thumbnails of the pages (OBS-02 K2, D16). They are painted a moment after the last change, one
// page after another and never while a tool is working, so drawing stays quick (NF-04).
import type { Board } from './board';
import { PAGE_SIZES } from './document';

/** Time without changes after which the thumbnails are painted. */
export const THUMBNAIL_DELAY_MS = 300;
/** A page is painted larger and then reduced, so thin lines do not cover the small picture. */
const REDUCTION = 4;

export class Thumbnails {
  private canvases = new Map<string, HTMLCanvasElement>();
  private outdated = new Set<string>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private painting = false;
  private look: string;
  private unsubscribe: Array<() => void>;

  constructor(private readonly board: Board) {
    this.look = this.layerLook();
    this.unsubscribe = [
      board.contentChanged.subscribe((pageId) => this.markOutdated(pageId)),
      board.document.changed.subscribe(() => {
        const look = this.layerLook();
        if (look === this.look) return;
        this.look = look;
        this.markOutdated(undefined);
      }),
    ];
  }

  /** What the layers look like from the outside: their order, visibility, opacity and state. */
  private layerLook(): string {
    return JSON.stringify(
      this.board.document.layers.map(({ id, visible, opacity, status }) => [
        id,
        visible,
        opacity,
        status,
      ]),
    );
  }

  /** Keeps the picture of a page on `canvas`; returns a function that ends it. */
  show(pageId: string, canvas: HTMLCanvasElement): () => void {
    this.canvases.set(pageId, canvas);
    this.markOutdated(pageId);
    return () => {
      if (this.canvases.get(pageId) === canvas) this.canvases.delete(pageId);
    };
  }

  private markOutdated(pageId: string | undefined): void {
    for (const id of pageId === undefined ? this.canvases.keys() : [pageId]) this.outdated.add(id);
    this.schedule();
  }

  private schedule(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.paint();
    }, THUMBNAIL_DELAY_MS);
  }

  private async paint(): Promise<void> {
    if (this.painting) return this.schedule();
    this.painting = true;
    try {
      for (const pageId of [...this.outdated]) {
        if (this.board.input.toolBusy) return this.schedule();
        this.outdated.delete(pageId);
        const canvas = this.canvases.get(pageId);
        const format = this.board.document.pageFormat;
        if (!canvas || !format) continue;
        await this.paintPage(canvas, pageId, PAGE_SIZES[format].width);
      }
    } finally {
      this.painting = false;
    }
  }

  private async paintPage(
    canvas: HTMLCanvasElement,
    pageId: string,
    pageWidth: number,
  ): Promise<void> {
    const context = canvas.getContext('2d');
    if (!context) return;
    const { width, height } = canvas;
    const large = canvas.ownerDocument.createElement('canvas');
    large.width = width * REDUCTION;
    large.height = height * REDUCTION;
    await this.board.paint(large, { x: 0, y: 0, zoom: large.width / pageWidth }, pageId);
    context.clearRect(0, 0, width, height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(large, 0, 0, width, height);
  }

  destroy(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    for (const off of this.unsubscribe) off();
    this.unsubscribe = [];
    this.canvases.clear();
    this.outdated.clear();
  }
}
