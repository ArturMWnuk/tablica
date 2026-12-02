// Geometry of the drawing layer: hit testing, selection areas, erasing and transforms
// (RYS-03, RYS-04, RYS-14). All coordinates are board coordinates.
import type { Point } from '@tablica/plugin-api';
import { type DrawingContent, type DrawingElement, elementsOf, newElementId } from './model';
import { type Stroke, type StrokePoint, widthFactor } from './stroke';
import { normalizeFontSize, type TextElement, textSize } from './text';

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** RYS-03 K1: hit tolerance of the eraser and of the selection, in screen pixels. */
export const HIT_TOLERANCE_PX = 8;

/** Rectangle spanned by two corners. */
export function rectFrom(a: Point, b: Point): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}

export function inRect(point: Point, rect: Rect, margin = 0): boolean {
  return (
    point.x >= rect.x - margin &&
    point.x <= rect.x + rect.width + margin &&
    point.y >= rect.y - margin &&
    point.y <= rect.y + rect.height + margin
  );
}

/** Distance from a point to the segment a–b. */
export function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  const t =
    length === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Ray casting: tells whether a point lies inside a polygon (RYS-14 K1, lasso). */
export function inPolygon(point: Point, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i];
    const b = polygon[j];
    if (!a || !b) continue;
    if (a.y > point.y !== b.y > point.y) {
      const x = ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
      if (point.x < x) inside = !inside;
    }
  }
  return inside;
}

const toPoint = ([x, y]: StrokePoint): Point => ({ x, y });

/**
 * Largest half width of the drawn outline of a stroke: the nominal width grows with the pressure
 * and the tilt of its points (WEJ-05), so hit tests measure from the visible edge.
 */
export function strokeRadius(stroke: Stroke): number {
  const factor = Math.max(
    ...stroke.points.map(([, , pressure, tilt]) => widthFactor(stroke.tool, pressure, tilt)),
  );
  return (stroke.width * (Number.isFinite(factor) ? factor : 1)) / 2;
}

/** Bounding box of a stroke's centre line, widened by half of its width. */
export function strokeBounds(stroke: Stroke): Rect {
  const xs = stroke.points.map(([x]) => x);
  const ys = stroke.points.map(([, y]) => y);
  const half = strokeRadius(stroke);
  const left = Math.min(...xs) - half;
  const top = Math.min(...ys) - half;
  return {
    x: left,
    y: top,
    width: Math.max(...xs) + half - left,
    height: Math.max(...ys) + half - top,
  };
}

export function textBounds(text: TextElement): Rect {
  const { width, height } = textSize(text);
  return { x: text.x, y: text.y, width, height };
}

export function elementBounds(element: DrawingElement): Rect {
  return element.kind === 'stroke' ? strokeBounds(element.item) : textBounds(element.item);
}

/** Union of rectangles; undefined for none. */
export function unionRect(rects: readonly Rect[]): Rect | undefined {
  if (rects.length === 0) return undefined;
  const left = Math.min(...rects.map((rect) => rect.x));
  const top = Math.min(...rects.map((rect) => rect.y));
  const right = Math.max(...rects.map((rect) => rect.x + rect.width));
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** Distance from a point to the centre line of a stroke. */
export function distanceToStroke(point: Point, stroke: Stroke): number {
  const points = stroke.points.map(toPoint);
  const [first] = points;
  if (!first) return Number.POSITIVE_INFINITY;
  if (points.length === 1) return Math.hypot(point.x - first.x, point.y - first.y);
  let best = Number.POSITIVE_INFINITY;
  for (let index = 1; index < points.length; index += 1) {
    const a = points[index - 1];
    const b = points[index];
    if (a && b) best = Math.min(best, distanceToSegment(point, a, b));
  }
  return best;
}

/**
 * Distance between the segment p–q (the path of the eraser) and the centre line of a stroke.
 * Exact for crossing segments (0) and for the nearest end points otherwise.
 */
export function segmentToStroke(p: Point, q: Point, stroke: Stroke): number {
  const points = stroke.points.map(toPoint);
  let best = Math.min(distanceToStroke(p, stroke), distanceToStroke(q, stroke));
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    if (!a) continue;
    best = Math.min(best, distanceToSegment(a, p, q));
    const b = points[index + 1];
    if (b && segmentsCross(p, q, a, b)) return 0;
  }
  return best;
}

function segmentsCross(p: Point, q: Point, a: Point, b: Point): boolean {
  const cross = (o: Point, u: Point, v: Point) =>
    (u.x - o.x) * (v.y - o.y) - (u.y - o.y) * (v.x - o.x);
  const d1 = cross(a, b, p);
  const d2 = cross(a, b, q);
  const d3 = cross(p, q, a);
  const d4 = cross(p, q, b);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

/**
 * The topmost element under a point (RYS-14 K1: selection by click). `tolerance` is in board
 * units (the screen tolerance divided by the zoom).
 */
export function hitElement(
  content: DrawingContent,
  point: Point,
  tolerance: number,
): DrawingElement | undefined {
  const elements = elementsOf(content);
  for (let index = elements.length - 1; index >= 0; index -= 1) {
    const element = elements[index];
    if (!element) continue;
    if (element.kind === 'text') {
      if (inRect(point, textBounds(element.item), tolerance)) return element;
    } else if (distanceToStroke(point, element.item) <= strokeRadius(element.item) + tolerance) {
      return element;
    }
  }
  return undefined;
}

/** Points that decide whether an element lies inside a selection area. */
function outlinePoints(element: DrawingElement): Point[] {
  if (element.kind === 'stroke') return element.item.points.map(toPoint);
  const { x, y, width, height } = textBounds(element.item);
  return [
    { x, y },
    { x: x + width, y },
    { x, y: y + height },
    { x: x + width, y: y + height },
  ];
}

/** RYS-14 K1: elements lying entirely inside a rectangle. */
export function elementsInRect(content: DrawingContent, rect: Rect): DrawingElement[] {
  return elementsOf(content).filter((element) =>
    outlinePoints(element).every((point) => inRect(point, rect)),
  );
}

/** RYS-14 K1: elements lying entirely inside a lasso. */
export function elementsInPolygon(
  content: DrawingContent,
  polygon: readonly Point[],
): DrawingElement[] {
  if (polygon.length < 3) return [];
  return elementsOf(content).filter((element) =>
    outlinePoints(element).every((point) => inPolygon(point, polygon)),
  );
}

/**
 * RYS-03: strokes touched by the eraser moving from `p` to `q` (a whole stroke goes away).
 * A stroke is touched when its outline comes within `tolerance` of the eraser path.
 */
export function strokesTouched(
  strokes: readonly Stroke[],
  p: Point,
  q: Point,
  tolerance: number,
): Set<string> {
  const touched = new Set<string>();
  for (const stroke of strokes) {
    if (segmentToStroke(p, q, stroke) <= strokeRadius(stroke) + tolerance) touched.add(stroke.id);
  }
  return touched;
}

/** Inserts points so that no segment of the stroke is longer than `step`. */
function densify(points: readonly StrokePoint[], step: number): StrokePoint[] {
  const [first] = points;
  if (!first) return [];
  const result: StrokePoint[] = [first];
  for (let index = 1; index < points.length; index += 1) {
    const a = points[index - 1];
    const b = points[index];
    if (!a || !b) continue;
    const pieces = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    for (let piece = 1; piece < pieces; piece += 1) {
      const t = piece / pieces;
      const mix = (from: number, to: number) => Math.round((from + (to - from) * t) * 100) / 100;
      result.push([mix(a[0], b[0]), mix(a[1], b[1]), mix(a[2], b[2]), mix(a[3], b[3])]);
    }
    result.push(b);
  }
  return result;
}

/**
 * RYS-04 K1: cuts out the parts of strokes under the eraser (a circle of `radius` moving from `p`
 * to `q`). A cut stroke is replaced by its remaining pieces, each an independent stroke with its
 * own identifier; strokes the eraser does not reach stay the same objects.
 */
export function eraseFragments(
  strokes: readonly Stroke[],
  p: Point,
  q: Point,
  radius: number,
): Stroke[] {
  const path = rectFrom(p, q);
  return strokes.flatMap((stroke) => {
    const reach = radius + strokeRadius(stroke);
    const bounds = strokeBounds(stroke);
    const near =
      bounds.x <= path.x + path.width + reach &&
      bounds.x + bounds.width >= path.x - reach &&
      bounds.y <= path.y + path.height + reach &&
      bounds.y + bounds.height >= path.y - reach;
    if (!near || segmentToStroke(p, q, stroke) > reach) return [stroke];
    const points = densify(stroke.points, Math.max(0.5, Math.min(reach, radius) / 2));
    const pieces: StrokePoint[][] = [];
    let current: StrokePoint[] = [];
    for (const point of points) {
      if (distanceToSegment(toPoint(point), p, q) <= reach) {
        if (current.length > 0) pieces.push(current);
        current = [];
      } else {
        current.push(point);
      }
    }
    if (current.length > 0) pieces.push(current);
    return pieces.map((piece) => ({ ...stroke, id: newElementId('stroke'), points: piece }));
  });
}

/** Moves elements by a vector; identifiers stay, so the selection stays (RYS-14 K2). */
export function translateElements(
  content: DrawingContent,
  ids: ReadonlySet<string>,
  dx: number,
  dy: number,
): DrawingContent {
  const round = (value: number) => Math.round(value * 100) / 100;
  return {
    strokes: content.strokes.map((stroke) =>
      ids.has(stroke.id)
        ? {
            ...stroke,
            points: stroke.points.map(([x, y, pressure, tilt]): StrokePoint => [
              round(x + dx),
              round(y + dy),
              pressure,
              tilt,
            ]),
          }
        : stroke,
    ),
    texts: content.texts.map((text) =>
      ids.has(text.id) ? { ...text, x: round(text.x + dx), y: round(text.y + dy) } : text,
    ),
  };
}

/**
 * Scales elements from an anchor point (RYS-14 K2). Strokes keep their width; texts scale their
 * font size by the mean of both factors.
 */
export function scaleElements(
  content: DrawingContent,
  ids: ReadonlySet<string>,
  anchor: Point,
  sx: number,
  sy: number,
): DrawingContent {
  const round = (value: number) => Math.round(value * 100) / 100;
  const map = (x: number, y: number) => ({
    x: round(anchor.x + (x - anchor.x) * sx),
    y: round(anchor.y + (y - anchor.y) * sy),
  });
  return {
    strokes: content.strokes.map((stroke) =>
      ids.has(stroke.id)
        ? {
            ...stroke,
            points: stroke.points.map(([x, y, pressure, tilt]): StrokePoint => {
              const point = map(x, y);
              return [point.x, point.y, pressure, tilt];
            }),
          }
        : stroke,
    ),
    texts: content.texts.map((text) => {
      if (!ids.has(text.id)) return text;
      const { x, y } = map(text.x, text.y);
      return { ...text, x, y, size: normalizeFontSize(text.size * Math.sqrt(sx * sy)) };
    }),
  };
}

/** Removes elements (RYS-14 K2). */
export function removeElements(content: DrawingContent, ids: ReadonlySet<string>): DrawingContent {
  return {
    strokes: content.strokes.filter((stroke) => !ids.has(stroke.id)),
    texts: content.texts.filter((text) => !ids.has(text.id)),
  };
}
