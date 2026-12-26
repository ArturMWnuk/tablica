// Shapes of the drawing layer (RYS-05): line, arrow, rectangle, ellipse and polygon. Every shape is
// a list of points: the ends of a line, two opposite corners of a rectangle or ellipse, or the
// vertices of a polygon, so moving, scaling and editing work the same way for all of them.
import type { Point } from '@tablica/plugin-api';
import { isFar, paintAround } from './precision';
import { isHexColor, normalizeWidth } from './stroke';

export type ShapeKind = 'line' | 'arrow' | 'rect' | 'ellipse' | 'polygon';
/** RYS-05 K1: an arrow has a head at its end or at both ends. */
export type ArrowHeads = 'end' | 'both';
export type ShapePoint = readonly [x: number, y: number];

export interface Shape {
  readonly id: string;
  readonly kind: ShapeKind;
  readonly points: readonly ShapePoint[];
  /** Colour of the outline as `#rrggbb`. */
  readonly color: string;
  /** Width of the outline in board pixels. */
  readonly width: number;
  /** Colour of the inside; null for none. Always null for lines and arrows. */
  readonly fill: string | null;
  /** Heads of an arrow; `end` for the other shapes. */
  readonly heads: ArrowHeads;
}

export const SHAPE_KINDS: readonly ShapeKind[] = ['line', 'arrow', 'rect', 'ellipse', 'polygon'];
/** RYS-05 K1: a polygon has at least three vertices. */
export const MIN_POLYGON_POINTS = 3;
/** RYS-05 K2: with Shift the angles snap to multiples of 15°. */
export const ANGLE_STEP = Math.PI / 12;
/** Number of points that stand for an ellipse in hit tests and in the lasso. */
const ELLIPSE_POINTS = 72;

const round = (value: number) => Math.round(value * 100) / 100 + 0;

export function shapePoint(point: Point): ShapePoint {
  return [round(point.x), round(point.y)];
}

/** Tells whether the shape has an inside that can be filled. */
export function isClosed(kind: ShapeKind): boolean {
  return kind === 'rect' || kind === 'ellipse' || kind === 'polygon';
}

/** RYS-05 K2: the point moved so that the line from `origin` has an angle of a multiple of 15°. */
export function snapAngle(origin: Point, point: Point): Point {
  const length = Math.hypot(point.x - origin.x, point.y - origin.y);
  const angle =
    Math.round(Math.atan2(point.y - origin.y, point.x - origin.x) / ANGLE_STEP) * ANGLE_STEP;
  return { x: origin.x + Math.cos(angle) * length, y: origin.y + Math.sin(angle) * length };
}

/** RYS-05 K2: the corner moved so that the shape is a square or a circle (the larger side wins). */
export function squareCorner(origin: Point, point: Point): Point {
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  const side = Math.max(Math.abs(dx), Math.abs(dy));
  return { x: origin.x + (dx < 0 ? -side : side), y: origin.y + (dy < 0 ? -side : side) };
}

/** The dragged end or corner of a shape with the rule of the Shift key (RYS-05 K2). */
export function constrain(kind: ShapeKind, origin: Point, point: Point): Point {
  return kind === 'rect' || kind === 'ellipse'
    ? squareCorner(origin, point)
    : snapAngle(origin, point);
}

const at = (point: ShapePoint | undefined): Point => ({ x: point?.[0] ?? 0, y: point?.[1] ?? 0 });

/** Box spanned by the first two points (rectangle, ellipse). */
function box(shape: Shape): { left: number; top: number; right: number; bottom: number } {
  const a = at(shape.points[0]);
  const b = at(shape.points[1]);
  return {
    left: Math.min(a.x, b.x),
    top: Math.min(a.y, b.y),
    right: Math.max(a.x, b.x),
    bottom: Math.max(a.y, b.y),
  };
}

/** Points along the outline of a shape (closed shapes without repeating the first point). */
export function shapeOutline(shape: Shape): Point[] {
  if (shape.kind === 'rect') {
    const { left, top, right, bottom } = box(shape);
    return [
      { x: left, y: top },
      { x: right, y: top },
      { x: right, y: bottom },
      { x: left, y: bottom },
    ];
  }
  if (shape.kind === 'ellipse') {
    const { left, top, right, bottom } = box(shape);
    const rx = (right - left) / 2;
    const ry = (bottom - top) / 2;
    return Array.from({ length: ELLIPSE_POINTS }, (_, index) => {
      const angle = (index / ELLIPSE_POINTS) * Math.PI * 2;
      return { x: left + rx + Math.cos(angle) * rx, y: top + ry + Math.sin(angle) * ry };
    });
  }
  return shape.points.map(at);
}

/** Size of an arrow head: its length along the line and half of its width. */
export function headSize(shape: Shape): { length: number; half: number } {
  const a = at(shape.points[0]);
  const b = at(shape.points[1]);
  const line = Math.hypot(b.x - a.x, b.y - a.y);
  // On a short arrow the heads shrink, so they never overlap.
  const length = Math.min(Math.max(12, shape.width * 4), shape.heads === 'both' ? line / 2 : line);
  return { length, half: length * 0.45 };
}

/** Triangles of the heads of an arrow (tip first). */
export function arrowHeads(shape: Shape): Array<readonly [Point, Point, Point]> {
  if (shape.kind !== 'arrow') return [];
  const a = at(shape.points[0]);
  const b = at(shape.points[1]);
  const { length, half } = headSize(shape);
  if (length === 0) return [];
  const head = (tip: Point, from: Point): readonly [Point, Point, Point] => {
    const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const base = { x: tip.x - cos * length, y: tip.y - sin * length };
    return [
      tip,
      { x: base.x - sin * half, y: base.y + cos * half },
      { x: base.x + sin * half, y: base.y - cos * half },
    ];
  };
  return shape.heads === 'both' ? [head(b, a), head(a, b)] : [head(b, a)];
}

/** Distance from the points of the shape to its visible edge. */
export function shapeMargin(shape: Shape): number {
  return shape.kind === 'arrow' ? Math.max(shape.width / 2, headSize(shape).half) : shape.width / 2;
}

/**
 * RYS-05 K4: vertices of a finished shape that can be dragged. A rectangle and an ellipse have
 * none: their size is changed with the corner handles of the selection (RYS-14 K2).
 */
export function shapeHandles(shape: Shape): Point[] {
  return shape.kind === 'rect' || shape.kind === 'ellipse' ? [] : shape.points.map(at);
}

/** RYS-05 K4: the shape with one vertex moved to a point (Shift as when drawing, K2). */
export function moveHandle(shape: Shape, index: number, point: Point, shift: boolean): Shape {
  const handles = shapeHandles(shape);
  if (!handles[index]) return shape;
  // A line turns around its other end; a vertex of a polygon around the previous vertex.
  const origin = handles[(index + handles.length - 1) % handles.length] ?? point;
  const target = shapePoint(shift ? snapAngle(origin, point) : point);
  return { ...shape, points: shape.points.map((item, i) => (i === index ? target : item)) };
}

/** Tells whether the points make a visible shape (a click without a drag makes none). */
export function isDrawable(kind: ShapeKind, points: readonly ShapePoint[]): boolean {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  if (kind === 'polygon') return points.length >= MIN_POLYGON_POINTS && width + height > 0;
  return points.length === 2 && (isClosed(kind) ? width > 0 && height > 0 : width + height > 0);
}

/** Paints a shape; the context is in board coordinates. */
export function paintShape(context: CanvasRenderingContext2D, shape: Shape): void {
  const [[startX = 0, startY = 0] = []] = shape.points;
  if (isFar(startX, startY)) {
    paintAround(context, startX, startY, (dx, dy) => {
      const points = shape.points.map(([x, y]): ShapePoint => [x - dx, y - dy]);
      paintShape(context, { ...shape, points });
    });
    return;
  }
  const outline = shapeOutline(shape);
  const [first] = outline;
  if (!first) return;
  context.save();
  context.strokeStyle = shape.color;
  context.lineWidth = shape.width;
  context.lineJoin = shape.kind === 'rect' ? 'miter' : 'round';
  context.lineCap = 'round';
  context.beginPath();
  if (shape.kind === 'ellipse') {
    const { left, top, right, bottom } = box(shape);
    const rx = (right - left) / 2;
    const ry = (bottom - top) / 2;
    context.ellipse(left + rx, top + ry, rx, ry, 0, 0, Math.PI * 2);
  } else if (shape.kind === 'arrow') {
    // The line ends inside the heads, so its round end does not stick out of the tip.
    const [a, b] = [first, outline[1] ?? first];
    const { length } = headSize(shape);
    const line = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const cut = { x: ((b.x - a.x) / line) * length * 0.7, y: ((b.y - a.y) / line) * length * 0.7 };
    const start = shape.heads === 'both' ? { x: a.x + cut.x, y: a.y + cut.y } : a;
    context.lineCap = 'butt';
    context.moveTo(start.x, start.y);
    context.lineTo(b.x - cut.x, b.y - cut.y);
  } else {
    context.moveTo(first.x, first.y);
    for (const { x, y } of outline.slice(1)) context.lineTo(x, y);
    if (isClosed(shape.kind)) context.closePath();
  }
  if (shape.fill !== null && isClosed(shape.kind)) {
    context.fillStyle = shape.fill;
    context.fill();
  }
  context.stroke();
  context.fillStyle = shape.color;
  for (const [tip, left, right] of arrowHeads(shape)) {
    context.beginPath();
    context.moveTo(tip.x, tip.y);
    context.lineTo(left.x, left.y);
    context.lineTo(right.x, right.y);
    context.closePath();
    context.fill();
  }
  context.restore();
}

/** Reads a shape from lesson data; undefined when the value is not a valid shape. */
export function readShape(value: unknown): Shape | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { id, kind, points, color, width, fill, heads } = value as Record<string, unknown>;
  const known = SHAPE_KINDS.find((item) => item === kind);
  if (typeof id !== 'string' || !known || !isHexColor(color) || typeof width !== 'number') {
    return undefined;
  }
  if (!Array.isArray(points)) return undefined;
  const read = (points as unknown[]).flatMap((point): ShapePoint[] => {
    if (!Array.isArray(point) || point.length !== 2) return [];
    const [x, y] = point as unknown[];
    return typeof x === 'number' && typeof y === 'number' && Number.isFinite(x + y) ? [[x, y]] : [];
  });
  const enough = known === 'polygon' ? read.length >= MIN_POLYGON_POINTS : read.length === 2;
  if (read.length !== points.length || !enough) return undefined;
  return {
    id,
    kind: known,
    points: read,
    color,
    width: normalizeWidth(width),
    fill: isClosed(known) && isHexColor(fill) ? fill : null,
    heads: known === 'arrow' && heads === 'both' ? 'both' : 'end',
  };
}
