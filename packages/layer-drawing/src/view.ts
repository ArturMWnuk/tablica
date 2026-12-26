// Display of a drawing layer (ADR-007). Three canvases with low-latency contexts
// (`desynchronized`, NF-04):
// - finished strokes,
// - the stroke being drawn, extended piece by piece (the cost of a move does not grow with the
//   length of the stroke),
// - the predicted tail of that stroke, cleared at every move.
// Two more canvases show what is not part of the document: the overlay (selection, selection
// area, eraser; RYS-03, RYS-04, RYS-14) and the laser trail (RYS-12).
import type { CameraState, LayerContext, Point } from '@tablica/plugin-api';
import type { Rect } from './geometry';
import { LASER_COLOR, LASER_WIDTH_PX, laserAlpha, LaserTrail } from './laser';
import { paintMath } from './math';
import type { DrawingContent, DrawingData } from './model';
import { isFar, paintAround } from './precision';
import { paintShape } from './shapes';
import { HIGHLIGHTER_OPACITY, type Stroke, type StrokePoint, strokeOutline } from './stroke';
import { fontOf, LINE_HEIGHT, linesOf, type TextElement } from './text';

/** What the overlay canvas shows, in board coordinates. */
export interface Overlay {
  /** Bounds of the selected elements. */
  readonly selection?: Rect | undefined;
  /** Corner handles for scaling (RYS-14 K2). */
  readonly handles?: boolean | undefined;
  /** Distance of the frame and its handles from the selected elements, in screen pixels. */
  readonly margin?: number | undefined;
  /** Vertices of the selected shape that can be dragged (RYS-05 K4). */
  readonly points?: readonly Point[] | undefined;
  /** Rectangle being dragged to select (RYS-14 K1). */
  readonly marquee?: Rect | undefined;
  /** Lasso being drawn (RYS-14 K1). */
  readonly lasso?: readonly Point[] | undefined;
  /** The eraser cutting fragments (RYS-04). */
  readonly eraser?: { readonly center: Point; readonly radius: number } | undefined;
}

/** RYS-14 K2: size of a scaling handle, in screen pixels. */
export const HANDLE_PX = 10;
const SELECTION_COLOR = '#1e88e5';

/** Paints a text element (RYS-13); the context is in board coordinates. */
export function paintText(context: Context2D, text: TextElement): void {
  if (isFar(text.x, text.y)) {
    paintAround(context, text.x, text.y, (dx, dy) =>
      paintText(context, { ...text, x: text.x - dx, y: text.y - dy }),
    );
    return;
  }
  context.save();
  context.fillStyle = text.color;
  context.font = fontOf(text);
  context.textBaseline = 'top';
  linesOf(text).forEach((line, index) => {
    context.fillText(line, text.x, text.y + index * text.size * LINE_HEIGHT);
  });
  context.restore();
}

/** Outlines of finished strokes, computed once (strokes do not change after drawing). */
const outlines = new WeakMap<Stroke, number[][]>();

function outlineOf(stroke: Stroke): number[][] {
  let outline = outlines.get(stroke);
  if (!outline) {
    outline = strokeOutline(stroke);
    outlines.set(stroke, outline);
  }
  return outline;
}

type Context2D = CanvasRenderingContext2D;

/** Paints finished elements in their order; the context is in board coordinates. */
export function paintContent(
  context: Context2D,
  content: DrawingContent,
  decimal: string,
  hidden: ReadonlySet<string> = new Set(),
): void {
  for (const object of content.objects) {
    if (!hidden.has(object.id)) paintMath(context, object, decimal);
  }
  for (const shape of content.shapes) if (!hidden.has(shape.id)) paintShape(context, shape);
  for (const stroke of content.strokes) {
    if (!hidden.has(stroke.id)) paintStroke(context, stroke, outlineOf(stroke));
  }
  for (const text of content.texts) if (!hidden.has(text.id)) paintText(context, text);
}

/**
 * Paints something that is being created (a shape, an arc); the context is in board coordinates,
 * `zoom` is the current zoom.
 */
export type Draft = (context: Context2D, zoom: number) => void;

/**
 * Paints a stroke outline. The outline is filled once, so the overlapping parts of one
 * highlighter stroke do not get darker; the highlighter multiplies the colours under it, so text
 * and strokes below stay readable (RYS-02). `opaque` paints without the highlighter's opacity
 * and blending (the live canvases apply them to the whole canvas).
 */
export function paintStroke(
  context: Context2D,
  stroke: Stroke,
  outline: number[][],
  opaque = false,
): void {
  if (outline.length === 0) return;
  const [[startX = 0, startY = 0] = []] = outline;
  if (isFar(startX, startY)) {
    paintAround(context, startX, startY, (dx, dy) => {
      const near = outline.map(([x = 0, y = 0]) => [x - dx, y - dy]);
      paintStroke(context, stroke, near, opaque);
    });
    return;
  }
  context.save();
  if (stroke.tool === 'highlighter' && !opaque) {
    context.globalAlpha = HIGHLIGHTER_OPACITY;
    context.globalCompositeOperation = 'multiply';
  }
  context.fillStyle = stroke.color;
  context.beginPath();
  const [first, ...rest] = outline;
  context.moveTo(first?.[0] ?? 0, first?.[1] ?? 0);
  for (const [x = 0, y = 0] of rest) context.lineTo(x, y);
  context.closePath();
  context.fill('nonzero');
  context.restore();
}

/**
 * Index of the first point of the newest piece of a stroke: the piece is long enough to overlap
 * the previously drawn one by a few widths, so the pieces join without seams.
 */
export function tailStart(points: readonly StrokePoint[], width: number): number {
  const overlap = width * 3 + 12;
  let length = 0;
  let index = points.length - 1;
  while (index > 0 && (length < overlap || points.length - index < 4)) {
    const a = points[index];
    const b = points[index - 1];
    if (a && b) length += Math.hypot(a[0] - b[0], a[1] - b[1]);
    index -= 1;
  }
  return index;
}

function createCanvas(className: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  return canvas;
}

function lowLatencyContext(canvas: HTMLCanvasElement): Context2D | null {
  try {
    return canvas.getContext('2d', { desynchronized: true });
  } catch {
    return null;
  }
}

/** Bounds of a painted outline in canvas pixels, to clear only what was painted. */
interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class DrawingView {
  private readonly canvas = createCanvas('drawing-canvas');
  private readonly live = createCanvas('drawing-live');
  private readonly prediction = createCanvas('drawing-prediction');
  private readonly overlayCanvas = createCanvas('drawing-overlay');
  private readonly laserCanvas = createCanvas('drawing-laser');
  private readonly context: Context2D | null;
  private readonly liveContext: Context2D | null;
  private readonly predictionContext: Context2D | null;
  private readonly overlayContext: Context2D | null;
  private readonly laserContext: Context2D | null;
  private ratio = 1;
  private predicted: Bounds | undefined;
  private previewContent: DrawingContent | undefined;
  private hidden: ReadonlySet<string> = new Set();
  private overlayState: Overlay | undefined;
  private draft: Draft | undefined;
  private laserFrame: number | undefined;
  /** RYS-12: the laser trail of this layer (never stored). */
  readonly laser: LaserTrail;
  /** Called after every redraw (e.g. the text editor follows the camera). */
  readonly renderHooks = new Set<() => void>();

  constructor(
    readonly layer: LayerContext<DrawingData>,
    now?: () => number,
  ) {
    layer.container.append(
      this.canvas,
      this.live,
      this.prediction,
      this.overlayCanvas,
      this.laserCanvas,
    );
    this.context = lowLatencyContext(this.canvas);
    this.liveContext = lowLatencyContext(this.live);
    this.predictionContext = lowLatencyContext(this.prediction);
    this.overlayContext = lowLatencyContext(this.overlayCanvas);
    this.laserContext = lowLatencyContext(this.laserCanvas);
    this.laser = new LaserTrail(now);
  }

  /** What is shown: a change in progress (preview) or the layer data. */
  get content(): DrawingContent {
    return this.previewContent ?? this.layer.data;
  }

  /**
   * Shows a change in progress instead of the layer data (erasers, moving, scaling); undefined
   * goes back to the data.
   */
  setPreview(content: DrawingContent | undefined): void {
    this.previewContent = content;
    this.render();
  }

  /** Elements not painted (a text being edited is shown by its editor). */
  setHidden(ids: ReadonlySet<string>): void {
    this.hidden = ids;
    this.render();
  }

  setOverlay(overlay: Overlay | undefined): void {
    this.overlayState = overlay;
    this.paintOverlay();
  }

  /** Shows an element being created on the live canvas; undefined removes it (RYS-05). */
  setDraft(draft: Draft | undefined): void {
    this.draft = draft;
    this.paintDraft();
  }

  private paintDraft(): void {
    const context = this.liveContext;
    if (!context) return;
    this.clearLive();
    if (!this.draft) return;
    this.live.style.opacity = '';
    this.live.style.mixBlendMode = '';
    const camera = this.layer.camera.state;
    this.applyCamera(context, camera);
    this.draft(context, camera.zoom);
  }

  /** Redraws all finished elements and the overlay. */
  render(): void {
    this.resize();
    const context = this.context;
    if (context) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.applyCamera(context, this.layer.camera.state);
      paintContent(context, this.content, this.layer.t('math.decimal'), this.hidden);
    }
    if (this.draft) this.paintDraft();
    this.paintOverlay();
    this.paintLaser();
    for (const hook of this.renderHooks) hook();
  }

  /** RYS-12: shows the laser trail and keeps it fading until it is gone. */
  animateLaser(): void {
    if (this.laserFrame !== undefined) return;
    const step = () => {
      this.laserFrame = undefined;
      const left = this.paintLaser();
      if (left && typeof requestAnimationFrame === 'function') {
        this.laserFrame = requestAnimationFrame(step);
      }
    };
    step();
  }

  private paintLaser(): boolean {
    const left = this.laser.prune();
    const context = this.laserContext;
    if (!context) return left;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, this.laserCanvas.width, this.laserCanvas.height);
    if (!left) return false;
    const camera = this.layer.camera.state;
    const now = this.laser.now();
    const screen = (point: Point) => ({
      x: (point.x * camera.zoom + camera.x) * this.ratio,
      y: (point.y * camera.zoom + camera.y) * this.ratio,
    });
    context.save();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = LASER_COLOR;
    context.fillStyle = LASER_COLOR;
    context.lineWidth = LASER_WIDTH_PX * this.ratio;
    for (const path of this.laser.paths) {
      for (let index = 1; index < path.length; index += 1) {
        const a = path[index - 1];
        const b = path[index];
        if (!a || !b) continue;
        context.globalAlpha = laserAlpha(now - b.time);
        const from = screen(a);
        const to = screen(b);
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      }
    }
    const tip = this.laser.paths.at(-1)?.at(-1);
    if (this.laser.active && tip) {
      const { x, y } = screen(tip);
      context.globalAlpha = 1;
      context.shadowColor = LASER_COLOR;
      context.shadowBlur = 12 * this.ratio;
      context.beginPath();
      context.arc(x, y, LASER_WIDTH_PX * this.ratio, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    return true;
  }

  private paintOverlay(): void {
    const context = this.overlayContext;
    if (!context) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);
    const overlay = this.overlayState;
    if (!overlay) return;
    const camera = this.layer.camera.state;
    const ratio = this.ratio;
    const screen = (point: Point) => ({
      x: (point.x * camera.zoom + camera.x) * ratio,
      y: (point.y * camera.zoom + camera.y) * ratio,
    });
    const screenRect = (rect: Rect) => {
      const a = screen(rect);
      return {
        x: a.x,
        y: a.y,
        width: rect.width * camera.zoom * ratio,
        height: rect.height * camera.zoom * ratio,
      };
    };
    context.save();
    context.strokeStyle = SELECTION_COLOR;
    context.lineWidth = ratio;
    if (overlay.selection) {
      const bounds = screenRect(overlay.selection);
      const margin = (overlay.margin ?? 0) * ratio;
      const [x, y] = [bounds.x - margin, bounds.y - margin];
      const [width, height] = [bounds.width + 2 * margin, bounds.height + 2 * margin];
      context.setLineDash([4 * ratio, 3 * ratio]);
      context.strokeRect(x, y, width, height);
      context.setLineDash([]);
      if (overlay.handles) {
        const size = HANDLE_PX * ratio;
        context.fillStyle = '#ffffff';
        for (const [hx, hy] of [
          [x, y],
          [x + width, y],
          [x, y + height],
          [x + width, y + height],
        ] as const) {
          context.fillRect(hx - size / 2, hy - size / 2, size, size);
          context.strokeRect(hx - size / 2, hy - size / 2, size, size);
        }
      }
    }
    context.fillStyle = '#ffffff';
    for (const point of overlay.points ?? []) {
      const { x, y } = screen(point);
      context.beginPath();
      context.arc(x, y, (HANDLE_PX / 2) * ratio, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }
    context.fillStyle = 'rgba(30, 136, 229, 0.08)';
    if (overlay.marquee) {
      const { x, y, width, height } = screenRect(overlay.marquee);
      context.fillRect(x, y, width, height);
      context.strokeRect(x, y, width, height);
    }
    if (overlay.lasso && overlay.lasso.length > 1) {
      context.setLineDash([4 * ratio, 3 * ratio]);
      context.beginPath();
      overlay.lasso.forEach((point, index) => {
        const { x, y } = screen(point);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.closePath();
      context.fill();
      context.stroke();
    }
    if (overlay.eraser) {
      const { x, y } = screen(overlay.eraser.center);
      context.setLineDash([]);
      context.strokeStyle = '#757575';
      context.beginPath();
      context.arc(x, y, overlay.eraser.radius * camera.zoom * ratio, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }

  /** Starts showing a stroke being drawn (or shows it anew when its points changed). */
  beginLive(stroke: Stroke): void {
    this.clearLive();
    // The live canvases are painted opaque; the highlighter's opacity and multiplication are
    // applied to the whole canvas, so overlapping pieces do not get darker (RYS-02 K1).
    const highlighter = stroke.tool === 'highlighter';
    for (const canvas of [this.live, this.prediction]) {
      canvas.style.opacity = highlighter ? String(HIGHLIGHTER_OPACITY) : '';
      canvas.style.mixBlendMode = highlighter ? 'multiply' : '';
    }
    this.extendLive(stroke, [], 0);
  }

  /** Draws the newest piece of the stroke and the predicted tail (NF-04). */
  extendLive(
    stroke: Stroke,
    predicted: readonly StrokePoint[],
    start = tailStart(stroke.points, stroke.width),
  ): void {
    const live = this.liveContext;
    if (!live) return;
    const camera = this.layer.camera.state;
    const piece = { ...stroke, points: stroke.points.slice(start) };
    this.applyCamera(live, camera);
    paintStroke(live, piece, strokeOutline(piece), true);
    const prediction = this.predictionContext;
    if (!prediction) return;
    if (this.predicted) {
      prediction.setTransform(1, 0, 0, 1, 0, 0);
      const { x, y, width, height } = this.predicted;
      prediction.clearRect(x, y, width, height);
      this.predicted = undefined;
    }
    if (predicted.length === 0) return;
    const tail = { ...stroke, points: [...stroke.points.slice(-2), ...predicted] };
    const outline = strokeOutline(tail);
    this.applyCamera(prediction, camera);
    paintStroke(prediction, tail, outline, true);
    this.predicted = this.boundsOf(outline, camera);
  }

  clearLive(): void {
    for (const [canvas, context] of [
      [this.live, this.liveContext],
      [this.prediction, this.predictionContext],
    ] as const) {
      if (!context) continue;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    this.predicted = undefined;
  }

  destroy(): void {
    if (this.laserFrame !== undefined && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.laserFrame);
    }
    this.laserFrame = undefined;
    this.renderHooks.clear();
    for (const canvas of [
      this.canvas,
      this.live,
      this.prediction,
      this.overlayCanvas,
      this.laserCanvas,
    ]) {
      canvas.remove();
    }
  }

  private resize(): void {
    this.ratio = globalThis.devicePixelRatio || 1;
    const width = Math.round(this.layer.container.clientWidth * this.ratio);
    const height = Math.round(this.layer.container.clientHeight * this.ratio);
    for (const canvas of [
      this.canvas,
      this.live,
      this.prediction,
      this.overlayCanvas,
      this.laserCanvas,
    ]) {
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    }
  }

  private applyCamera(context: Context2D, camera: CameraState): void {
    const scale = this.ratio * camera.zoom;
    context.setTransform(scale, 0, 0, scale, this.ratio * camera.x, this.ratio * camera.y);
  }

  private boundsOf(outline: number[][], camera: CameraState): Bounds {
    const scale = this.ratio * camera.zoom;
    const xs = outline.map(([x = 0]) => x * scale + this.ratio * camera.x);
    const ys = outline.map(([, y = 0]) => y * scale + this.ratio * camera.y);
    const left = Math.floor(Math.min(...xs)) - 2;
    const top = Math.floor(Math.min(...ys)) - 2;
    return {
      x: left,
      y: top,
      width: Math.ceil(Math.max(...xs)) + 2 - left,
      height: Math.ceil(Math.max(...ys)) + 2 - top,
    };
  }
}
