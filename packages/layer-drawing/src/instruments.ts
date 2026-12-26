// Geometry of the drawing instruments (RYS-06 ruler, RYS-07 set squares, RYS-08 protractor,
// RYS-09 compass). Instruments are aids lying on the board: they are kept for the session and never
// stored in the lesson (RYS-06 K4). All sizes follow D14: 1 cm is 37.8 px at zoom 100 %.
import type { Point } from '@tablica/plugin-api';
import { distanceToSegment, inPolygon } from './geometry';
import { CM } from './math';
import { ANGLE_STEP } from './shapes';
import { NOMINAL_PRESSURE, roundPoint, type StrokePoint } from './stroke';

export type InstrumentKind = 'ruler' | 'square45' | 'square30' | 'protractor' | 'compass';
export const INSTRUMENT_KINDS: readonly InstrumentKind[] = [
  'ruler',
  'square45',
  'square30',
  'protractor',
  'compass',
];

/** Place of an instrument: a point of the board and the rotation in radians (clockwise). */
export interface Instrument {
  readonly kind: InstrumentKind;
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  /** RYS-08 K2: directions of the arms of the protractor, in degrees 0–180 on its scale. */
  readonly arms: readonly [number, number];
  /** RYS-09 K1: opening of the compass in board pixels. */
  readonly radius: number;
}

/** Something of an instrument that can be dragged. */
export type GripKind = 'move' | 'rotate' | 'arm-0' | 'arm-1' | 'radius' | 'draw';

/** RYS-06 K3: a stroke started closer than this to an edge (screen pixels) follows the edge. */
export const SNAP_PX = 20;
/** Radius of a grip on the screen, in pixels. */
export const GRIP_PX = 12;
/** RYS-06 K1: length of the scale of the ruler. */
export const RULER_CM = 20;
/** Part of the ruler before 0 and after the end of the scale. */
export const RULER_END = 0.5 * CM;
export const RULER_HEIGHT = 3 * CM;
/** RYS-08: radius of the protractor and the strip under its base line. */
export const PROTRACTOR_RADIUS = 7 * CM;
export const PROTRACTOR_STRIP = CM;
/** Distance of the grips of the arms from the arc. */
const ARM_LENGTH = PROTRACTOR_RADIUS + 1.2 * CM;
/** RYS-09 K1: limits of the opening of the compass. */
export const MIN_RADIUS = 0.5 * CM;
export const MAX_RADIUS = 60 * CM;
const COMPASS_LEG = 5.5 * CM;
/** Largest angle between the points of a drawn arc. */
const ARC_STEP = Math.PI / 60;

/** RYS-07 K1: legs of the set squares: 45-45-90 and 30-60-90 (the shorter one is 14/√3 cm). */
export const SQUARE_LEGS: Readonly<Record<'square45' | 'square30', readonly [number, number]>> = {
  square45: [12 * CM, 12 * CM],
  square30: [14 * CM, (14 / Math.sqrt(3)) * CM],
};

export function createInstrument(kind: InstrumentKind, at: Point): Instrument {
  const centre = pivot(kind);
  return {
    kind,
    x: at.x - centre.x,
    y: at.y - centre.y,
    angle: 0,
    arms: [0, 60],
    radius: 3 * CM,
  };
}

function rotate({ x, y }: Point, angle: number): Point {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

/** Board position of a point given in the instrument's own coordinates (before rotation). */
export function toBoard(instrument: Instrument, local: Point): Point {
  const { x, y } = rotate(local, instrument.angle);
  return { x: x + instrument.x, y: y + instrument.y };
}

export function toLocal(instrument: Instrument, point: Point): Point {
  return rotate({ x: point.x - instrument.x, y: point.y - instrument.y }, -instrument.angle);
}

/** The point around which the rotation grip turns the instrument (own coordinates). */
function pivot(kind: InstrumentKind): Point {
  if (kind !== 'square45' && kind !== 'square30') return { x: 0, y: 0 };
  const [a, b] = SQUARE_LEGS[kind];
  return { x: a / 3, y: -b / 3 };
}

/** Points around the body of an instrument in its own coordinates; none for the compass. */
export function bodyOutline(kind: InstrumentKind): Point[] {
  switch (kind) {
    case 'ruler': {
      const x = (RULER_CM * CM) / 2 + RULER_END;
      const y = RULER_HEIGHT / 2;
      return [
        { x: -x, y: -y },
        { x, y: -y },
        { x, y },
        { x: -x, y },
      ];
    }
    case 'square45':
    case 'square30': {
      // The right angle lies at the origin.
      const [a, b] = SQUARE_LEGS[kind];
      return [
        { x: 0, y: 0 },
        { x: a, y: 0 },
        { x: 0, y: -b },
      ];
    }
    case 'protractor': {
      const arc = Array.from({ length: 61 }, (_, index) => {
        const angle = (index / 60) * Math.PI;
        return {
          x: Math.cos(angle) * PROTRACTOR_RADIUS,
          y: -Math.sin(angle) * PROTRACTOR_RADIUS,
        };
      });
      return [
        ...arc,
        { x: -PROTRACTOR_RADIUS, y: PROTRACTOR_STRIP },
        { x: PROTRACTOR_RADIUS, y: PROTRACTOR_STRIP },
      ];
    }
    case 'compass':
      return [];
  }
}

export function insideBody(instrument: Instrument, point: Point): boolean {
  return inPolygon(toLocal(instrument, point), bodyOutline(instrument.kind));
}

/** The hinge of the compass, above the middle of the opening (own coordinates). */
export function hinge(radius: number): Point {
  const half = radius / 2;
  return {
    x: half,
    y: -Math.max(2 * CM, Math.sqrt(Math.max(0, COMPASS_LEG * COMPASS_LEG - half * half))),
  };
}

/** Position of the grip of an arm of the protractor (own coordinates). */
export function armEnd(degrees: number): Point {
  const angle = (degrees * Math.PI) / 180;
  return { x: Math.cos(angle) * ARM_LENGTH, y: -Math.sin(angle) * ARM_LENGTH };
}

/** Grips of an instrument in its own coordinates. */
export function gripsOf(instrument: Instrument): Array<{ grip: GripKind; at: Point }> {
  const { kind } = instrument;
  switch (kind) {
    case 'ruler':
      return [
        { grip: 'move', at: { x: 0, y: 0.6 * CM } },
        { grip: 'rotate', at: { x: 8 * CM, y: 0.6 * CM } },
      ];
    case 'square45':
    case 'square30': {
      const [a, b] = SQUARE_LEGS[kind];
      return [
        { grip: 'move', at: pivot(kind) },
        { grip: 'rotate', at: { x: a * 0.58, y: -b * 0.2 } },
      ];
    }
    case 'protractor':
      return [
        { grip: 'arm-0', at: armEnd(instrument.arms[0]) },
        { grip: 'arm-1', at: armEnd(instrument.arms[1]) },
        { grip: 'move', at: { x: 0, y: PROTRACTOR_STRIP / 2 } },
        { grip: 'rotate', at: { x: 5 * CM, y: PROTRACTOR_STRIP / 2 } },
      ];
    case 'compass':
      return [
        { grip: 'radius', at: { x: instrument.radius, y: 0 } },
        { grip: 'draw', at: hinge(instrument.radius) },
        { grip: 'move', at: { x: 0, y: 0 } },
      ];
  }
}

/** The grip under a board point; `reach` is in board pixels. */
export function gripAt(instrument: Instrument, point: Point, reach: number): GripKind | undefined {
  const local = toLocal(instrument, point);
  return gripsOf(instrument).find(({ at }) => Math.hypot(at.x - local.x, at.y - local.y) <= reach)
    ?.grip;
}

/** Shown rotation: whole degrees, counterclockwise, from −179° to 180° (RYS-06 K2). */
export function displayAngle(angle: number): number {
  const degrees = Math.round((-angle * 180) / Math.PI) % 360;
  const value = degrees > 180 ? degrees - 360 : degrees <= -180 ? degrees + 360 : degrees;
  return value + 0;
}

/** RYS-08 K2: the angle between the arms, to 1°. */
export function measuredAngle(instrument: Instrument): number {
  return Math.round(Math.abs(instrument.arms[0] - instrument.arms[1]));
}

/** Angle of the line from one point to another. */
export function direction(from: Point, to: Point): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

/** Difference of two directions, from −π to π. */
export function turn(from: number, to: number): number {
  const full = Math.PI * 2;
  const value = (((to - from) % full) + full) % full;
  return value > Math.PI ? value - full : value;
}

/** RYS-06 K2: the instrument rotated around its middle; with Shift to multiples of 15°. */
export function rotateTo(instrument: Instrument, angle: number, shift: boolean): Instrument {
  const next = shift ? Math.round(angle / ANGLE_STEP) * ANGLE_STEP : angle;
  const middle = pivot(instrument.kind);
  const fixed = toBoard(instrument, middle);
  const moved = rotate(middle, next);
  return { ...instrument, angle: next, x: fixed.x - moved.x, y: fixed.y - moved.y };
}

/** Board position of the middle of the instrument (the rotation grip turns around it). */
export function middleOf(instrument: Instrument): Point {
  return toBoard(instrument, pivot(instrument.kind));
}

/** RYS-06 K2: the instrument moved and turned with two fingers, as if they held it. */
export function moveWithFingers(
  instrument: Instrument,
  from: readonly [Point, Point],
  to: readonly [Point, Point],
): Instrument {
  const angle = turn(direction(from[0], from[1]), direction(to[0], to[1]));
  const middle = ([a, b]: readonly [Point, Point]) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = middle(from);
  const end = middle(to);
  const arm = rotate({ x: instrument.x - start.x, y: instrument.y - start.y }, angle);
  return { ...instrument, x: end.x + arm.x, y: end.y + arm.y, angle: instrument.angle + angle };
}

/** RYS-08 K2: scale value (0–180°) of the protractor under a board point. */
export function protractorValue(instrument: Instrument, point: Point): number {
  const local = toLocal(instrument, point);
  if (local.y > 0) return local.x >= 0 ? 0 : 180;
  return (Math.atan2(-local.y, local.x) * 180) / Math.PI;
}

/** An edge that a stroke can follow: a straight one or the arc of the protractor. */
export type Edge =
  | { readonly kind: 'line'; readonly a: Point; readonly b: Point }
  | {
      readonly kind: 'arc';
      readonly centre: Point;
      readonly radius: number;
      /** Direction of the middle of the arc; it reaches 90° to both sides. */
      readonly middle: number;
    };

/** Edges of an instrument for drawing along them (RYS-06 K3, RYS-07 K2, RYS-08 K3). */
export function edgesOf(instrument: Instrument): Edge[] {
  if (instrument.kind === 'compass') return [];
  if (instrument.kind === 'protractor') {
    return [
      {
        kind: 'arc',
        centre: { x: instrument.x, y: instrument.y },
        radius: PROTRACTOR_RADIUS,
        middle: instrument.angle - Math.PI / 2,
      },
    ];
  }
  const corners = bodyOutline(instrument.kind).map((point) => toBoard(instrument, point));
  return corners.map((a, index) => ({
    kind: 'line',
    a,
    b: corners[(index + 1) % corners.length] ?? a,
  }));
}

function arcAngle(edge: Extract<Edge, { kind: 'arc' }>, point: Point): number {
  const offset = turn(edge.middle, direction(edge.centre, point));
  return Math.max(-Math.PI / 2, Math.min(Math.PI / 2, offset));
}

function arcPoint(edge: Extract<Edge, { kind: 'arc' }>, offset: number): Point {
  const angle = edge.middle + offset;
  return {
    x: edge.centre.x + Math.cos(angle) * edge.radius,
    y: edge.centre.y + Math.sin(angle) * edge.radius,
  };
}

/** The nearest point of an edge. */
export function project(edge: Edge, point: Point): Point {
  if (edge.kind === 'arc') return arcPoint(edge, arcAngle(edge, point));
  const dx = edge.b.x - edge.a.x;
  const dy = edge.b.y - edge.a.y;
  const t = ((point.x - edge.a.x) * dx + (point.y - edge.a.y) * dy) / (dx * dx + dy * dy);
  const place = Math.max(0, Math.min(1, t));
  return { x: edge.a.x + dx * place, y: edge.a.y + dy * place };
}

export function distanceToEdge(edge: Edge, point: Point): number {
  if (edge.kind === 'line') return distanceToSegment(point, edge.a, edge.b);
  const nearest = project(edge, point);
  return Math.hypot(point.x - nearest.x, point.y - nearest.y);
}

/** How well a movement goes along the edge: 1 along it, 0 across it. */
export function alignment(edge: Edge, from: Point, to: Point): number {
  const along =
    edge.kind === 'line'
      ? direction(edge.a, edge.b)
      : direction(edge.centre, project(edge, from)) + Math.PI / 2;
  return Math.abs(Math.cos(direction(from, to) - along));
}

/**
 * Points of a stroke led along an edge from the previous point (already on the edge) to the
 * pointer. On an arc points are added, so a fast movement does not cut the arc.
 */
export function follow(
  edge: Edge,
  previous: StrokePoint | undefined,
  [x, y, pressure, tilt]: StrokePoint,
): StrokePoint[] {
  const target = project(edge, { x, y });
  const end = roundPoint([target.x, target.y, pressure, tilt]);
  if (edge.kind === 'line' || !previous) return [end];
  const from = arcAngle(edge, { x: previous[0], y: previous[1] });
  const to = arcAngle(edge, { x, y });
  const pieces = Math.ceil(Math.abs(to - from) / ARC_STEP);
  return Array.from({ length: Math.max(1, pieces) }, (_, index) => {
    if (index + 1 >= pieces) return end;
    const point = arcPoint(edge, from + ((to - from) * (index + 1)) / pieces);
    return roundPoint([point.x, point.y, pressure, tilt]);
  });
}

/** RYS-09 K1: an opening of the compass: whole tenths of a centimetre within the limits. */
export function normalizeRadius(radius: number): number {
  const tenth = CM / 10;
  return Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, Math.round(radius / tenth) * tenth));
}

/** RYS-09 K2: points of an arc drawn by the compass; a full circle ends where it began. */
export function arcPoints(centre: Point, radius: number, from: number, to: number): StrokePoint[] {
  const pieces = Math.max(1, Math.ceil(Math.abs(to - from) / ARC_STEP));
  return Array.from({ length: pieces + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / pieces;
    return roundPoint([
      centre.x + Math.cos(angle) * radius,
      centre.y + Math.sin(angle) * radius,
      NOMINAL_PRESSURE,
      0,
    ]);
  });
}
