// Mathematical objects of the drawing layer: a coordinate system (RYS-10) and a number line with
// marked points and intervals (RYS-11, D15). They are elements of the layer: saved, undoable and
// editable with the selection (RYS-14 K4).
import type { Point } from '@tablica/plugin-api';
import { isFar, paintAround } from './precision';
import { isHexColor } from './stroke';

export interface AxesElement {
  readonly id: string;
  readonly kind: 'axes';
  /** Frame of the object on the board. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
  readonly grid: boolean;
  /** Names of the axes; may be empty. */
  readonly labelX: string;
  readonly labelY: string;
  readonly color: string;
}

/** D15: a point (`from` equals `to`) or an interval; a closed end is a full circle. */
export interface NumberLineMark {
  readonly from: number;
  readonly to: number;
  readonly fromClosed: boolean;
  readonly toClosed: boolean;
  readonly color: string;
}

export interface NumberLineElement {
  readonly id: string;
  readonly kind: 'number-line';
  /** Frame of the object on the board; the height is always {@link NUMBER_LINE_HEIGHT}. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly marks: readonly NumberLineMark[];
  readonly color: string;
}

export type MathElement = AxesElement | NumberLineElement;
export type MathKind = MathElement['kind'];
export type AxesOptions = Pick<
  AxesElement,
  'xMin' | 'xMax' | 'yMin' | 'yMax' | 'grid' | 'labelX' | 'labelY'
>;
export type NumberLineOptions = Pick<NumberLineElement, 'min' | 'max' | 'step'>;

/** D14: 1 cm on the board at zoom 100 %. */
export const CM = 37.8;
/** Sizes of new objects. */
export const AXES_SIZE = 12 * CM;
export const NUMBER_LINE_WIDTH = 16 * CM;
export const NUMBER_LINE_HEIGHT = 64;
/** The line runs this far below the top of the frame of a number line. */
const NUMBER_LINE_AXIS = 26;
/** Smallest width and height of an object. */
const MIN_SIZE = 80;
export const MAX_LABEL_LENGTH = 40;
/** Largest absolute value of a range and largest number of scale steps. */
export const MAX_VALUE = 1_000_000;
const MIN_SPAN = 0.001;
export const MAX_STEPS = 200;

/** RYS-10 K1: the default range is −10…10. */
export const DEFAULT_AXES: AxesOptions = {
  xMin: -10,
  xMax: 10,
  yMin: -10,
  yMax: 10,
  grid: false,
  labelX: 'x',
  labelY: 'y',
};
export const DEFAULT_NUMBER_LINE: NumberLineOptions = { min: -10, max: 10, step: 1 };

const FONT_SIZE = 12;
const FONT = `${FONT_SIZE}px system-ui, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
const TICK = 4;
const ARROW = 9;
const MARK_RADIUS = 6;
/** Space inside the frame of a coordinate system for labels and arrows. */
const PAD = { left: 26, right: 20, top: 20, bottom: 24 } as const;
const LINE_PAD = { left: 14, right: 24 } as const;

const round = (value: number) => Math.round(value * 100) / 100 + 0;
/** Removes the noise of binary fractions (0.1 + 0.2). */
const clean = (value: number) => Number(value.toPrecision(12));

function validRange(min: number, max: number): boolean {
  return (
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    Math.abs(min) <= MAX_VALUE &&
    Math.abs(max) <= MAX_VALUE &&
    max - min >= MIN_SPAN
  );
}

export function validAxes(options: AxesOptions): boolean {
  return validRange(options.xMin, options.xMax) && validRange(options.yMin, options.yMax);
}

export function validNumberLine({ min, max, step }: NumberLineOptions): boolean {
  return (
    validRange(min, max) &&
    Number.isFinite(step) &&
    step > 0 &&
    step <= max - min &&
    (max - min) / step <= MAX_STEPS
  );
}

/** A new coordinate system centred at a point. */
export function createAxes(
  id: string,
  center: Point,
  options: AxesOptions,
  color: string,
): AxesElement {
  return {
    id,
    kind: 'axes',
    x: round(center.x - AXES_SIZE / 2),
    y: round(center.y - AXES_SIZE / 2),
    width: AXES_SIZE,
    height: AXES_SIZE,
    ...options,
    color,
  };
}

/** A new number line centred at a point. */
export function createNumberLine(
  id: string,
  center: Point,
  options: NumberLineOptions,
  color: string,
): NumberLineElement {
  return {
    id,
    kind: 'number-line',
    x: round(center.x - NUMBER_LINE_WIDTH / 2),
    y: round(center.y - NUMBER_LINE_AXIS),
    width: NUMBER_LINE_WIDTH,
    ...options,
    marks: [],
    color,
  };
}

/** Smallest of 1, 2, 5, 10, 20… × a power of ten that is not smaller than `value`. */
export function niceStep(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  const factor = [1, 2, 5, 10].find((item) => item * power >= value * (1 - 1e-9)) ?? 10;
  return clean(factor * power);
}

/** RYS-10 K1: step of the scale of a coordinate system: 1 for the default range. */
export function axisStep(min: number, max: number): number {
  return niceStep((max - min) / 20);
}

/** Values of the scale of a coordinate system: multiples of the step within the range. */
export function axisTicks(min: number, max: number): number[] {
  const step = axisStep(min, max);
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  return Array.from({ length: last - first + 1 }, (_, index) => clean((first + index) * step) + 0);
}

/** RYS-11 K1: values of the scale of a number line, counted from its beginning. */
export function lineTicks({ min, max, step }: NumberLineOptions): number[] {
  const count = Math.floor((max - min) / step + 1e-9);
  return Array.from({ length: count + 1 }, (_, index) => clean(min + index * step) + 0);
}

/** A number as text with a real minus sign and the decimal separator of the language. */
export function formatNumber(value: number, decimal: string): string {
  return String(clean(value) + 0)
    .replace('-', '−')
    .replace('.', decimal);
}

/** Part of the frame that the ranges are spread over. */
function plotArea(axes: AxesElement) {
  const left = axes.x + PAD.left;
  const top = axes.y + PAD.top;
  return {
    left,
    top,
    width: Math.max(1, axes.width - PAD.left - PAD.right),
    height: Math.max(1, axes.height - PAD.top - PAD.bottom),
  };
}

/** Board position of a point given by its coordinates. */
export function axesPoint(axes: AxesElement, x: number, y: number): Point {
  const area = plotArea(axes);
  return {
    x: area.left + ((x - axes.xMin) / (axes.xMax - axes.xMin)) * area.width,
    y: area.top + ((axes.yMax - y) / (axes.yMax - axes.yMin)) * area.height,
  };
}

/** Where the axes cross; when 0 is out of the range, the axis runs along the nearer edge. */
function axesOrigin(axes: AxesElement): { x: number; y: number } {
  return {
    x: Math.min(axes.xMax, Math.max(axes.xMin, 0)),
    y: Math.min(axes.yMax, Math.max(axes.yMin, 0)),
  };
}

/** The lines by which an object can be grabbed. */
export function mathLines(element: MathElement): Array<readonly [Point, Point]> {
  if (element.kind === 'number-line') {
    const y = element.y + NUMBER_LINE_AXIS;
    return [
      [
        { x: element.x, y },
        { x: element.x + element.width, y },
      ],
    ];
  }
  const origin = axesOrigin(element);
  const cross = axesPoint(element, origin.x, origin.y);
  return [
    [
      { x: element.x, y: cross.y },
      { x: element.x + element.width, y: cross.y },
    ],
    [
      { x: cross.x, y: element.y },
      { x: cross.x, y: element.y + element.height },
    ],
  ];
}

export function mathHeight(element: MathElement): number {
  return element.kind === 'axes' ? element.height : NUMBER_LINE_HEIGHT;
}

/**
 * An object scaled from an anchor point (RYS-14 K2). The labels keep their size; a number line has
 * a constant height, so only its place changes vertically.
 */
export function scaleMath(
  element: MathElement,
  anchor: Point,
  sx: number,
  sy: number,
): MathElement {
  const x = round(anchor.x + (element.x - anchor.x) * sx);
  const width = Math.max(MIN_SIZE, round(element.width * sx));
  if (element.kind === 'number-line') {
    const line = element.y + NUMBER_LINE_AXIS;
    return {
      ...element,
      x,
      y: round(anchor.y + (line - anchor.y) * sy - NUMBER_LINE_AXIS),
      width,
    };
  }
  const height = Math.max(MIN_SIZE, round(element.height * sy));
  return { ...element, x, y: round(anchor.y + (element.y - anchor.y) * sy), width, height };
}

/** Board x of a value of a number line. */
export function linePosition(line: NumberLineElement, value: number): number {
  const width = Math.max(1, line.width - LINE_PAD.left - LINE_PAD.right);
  return line.x + LINE_PAD.left + ((value - line.min) / (line.max - line.min)) * width;
}

/**
 * RYS-11 K2: the value of a number line under a board x: the nearest tick within `reach` (board
 * pixels), otherwise a tenth of the step; never out of the range.
 */
export function lineValue(line: NumberLineElement, x: number, reach: number): number {
  const width = Math.max(1, line.width - LINE_PAD.left - LINE_PAD.right);
  const raw = line.min + ((x - line.x - LINE_PAD.left) / width) * (line.max - line.min);
  const value = Math.min(line.max, Math.max(line.min, raw));
  const tick = clean(line.min + Math.round((value - line.min) / line.step) * line.step);
  if (tick <= line.max && Math.abs(linePosition(line, tick) - linePosition(line, value)) <= reach) {
    return tick + 0;
  }
  const tenth = line.step / 10;
  const fine = clean(line.min + Math.round((value - line.min) / tenth) * tenth);
  return Math.min(line.max, fine) + 0;
}

/**
 * A mark with its ends in order (`fromClosed` always describes the left one); undefined when an end
 * is out of the range of the line.
 */
export function createMark(
  line: NumberLineOptions,
  mark: NumberLineMark,
): NumberLineMark | undefined {
  const { from, to, fromClosed } = mark;
  const inside = (value: number) =>
    Number.isFinite(value) && value >= line.min && value <= line.max;
  if (!inside(from) || !inside(to)) return undefined;
  if (from === to) return { ...mark, toClosed: fromClosed };
  return { ...mark, from: Math.min(from, to), to: Math.max(from, to) };
}

/** Every how many ticks a label fits. */
function labelStride(tickDistance: number, size: number): number {
  return [1, 2, 5, 10, 20, 50, 100].find((stride) => stride * tickDistance >= size) ?? 200;
}

function arrow(context: CanvasRenderingContext2D, tip: Point, dx: number, dy: number): void {
  context.beginPath();
  context.moveTo(tip.x, tip.y);
  context.lineTo(tip.x - dx * ARROW - dy * ARROW * 0.45, tip.y - dy * ARROW - dx * ARROW * 0.45);
  context.lineTo(tip.x - dx * ARROW + dy * ARROW * 0.45, tip.y - dy * ARROW + dx * ARROW * 0.45);
  context.closePath();
  context.fill();
}

function segment(context: CanvasRenderingContext2D, a: Point, b: Point): void {
  context.beginPath();
  context.moveTo(a.x, a.y);
  context.lineTo(b.x, b.y);
  context.stroke();
}

const labelWidth = (texts: readonly string[]) =>
  Math.max(...texts.map((text) => text.length)) * FONT_SIZE * 0.6 + 6;

function paintAxes(context: CanvasRenderingContext2D, axes: AxesElement, decimal: string): void {
  const origin = axesOrigin(axes);
  const cross = axesPoint(axes, origin.x, origin.y);
  const xTicks = axisTicks(axes.xMin, axes.xMax);
  const yTicks = axisTicks(axes.yMin, axes.yMax);
  const position = (x: number, y: number) => axesPoint(axes, x, y);
  if (axes.grid) {
    context.save();
    context.globalAlpha = 0.25;
    for (const x of xTicks) segment(context, position(x, axes.yMin), position(x, axes.yMax));
    for (const y of yTicks) segment(context, position(axes.xMin, y), position(axes.xMax, y));
    context.restore();
  }
  context.lineWidth = 1.5;
  const right = { x: axes.x + axes.width, y: cross.y };
  const top = { x: cross.x, y: axes.y };
  segment(context, { x: axes.x, y: cross.y }, { x: right.x - ARROW, y: cross.y });
  segment(context, { x: cross.x, y: axes.y + axes.height }, { x: cross.x, y: top.y + ARROW });
  arrow(context, right, 1, 0);
  arrow(context, top, 0, -1);

  const text = (value: number) => formatNumber(value, decimal);
  const spacing = (ticks: readonly number[], place: (value: number) => number) =>
    ticks.length > 1 ? Math.abs(place(ticks[1] ?? 0) - place(ticks[0] ?? 0)) : FONT_SIZE * 10;
  const xStep = axisStep(axes.xMin, axes.xMax);
  const yStep = axisStep(axes.yMin, axes.yMax);
  const xStride = labelStride(
    spacing(xTicks, (x) => position(x, 0).x),
    labelWidth(xTicks.map(text)),
  );
  const yStride = labelStride(
    spacing(yTicks, (y) => position(0, y).y),
    FONT_SIZE + 4,
  );
  context.textAlign = 'center';
  context.textBaseline = 'top';
  for (const x of xTicks) {
    const point = position(x, origin.y);
    segment(context, { x: point.x, y: point.y - TICK }, { x: point.x, y: point.y + TICK });
    // The label of the crossing point is written once, beside both axes.
    if (x === origin.x || Math.round(x / xStep) % xStride !== 0) continue;
    context.fillText(text(x), point.x, point.y + TICK + 2);
  }
  context.textAlign = 'right';
  context.textBaseline = 'middle';
  for (const y of yTicks) {
    const point = position(origin.x, y);
    segment(context, { x: point.x - TICK, y: point.y }, { x: point.x + TICK, y: point.y });
    if (y === origin.y || Math.round(y / yStep) % yStride !== 0) continue;
    context.fillText(text(y), point.x - TICK - 2, point.y);
  }
  context.textBaseline = 'top';
  const crossing = origin.x === origin.y ? text(origin.x) : `${text(origin.x)}; ${text(origin.y)}`;
  context.fillText(crossing, cross.x - TICK, cross.y + TICK);

  context.font = `italic ${FONT_SIZE + 3}px ${FONT.slice(FONT.indexOf(' ') + 1)}`;
  context.textAlign = 'right';
  context.textBaseline = 'bottom';
  context.fillText(axes.labelX, right.x, right.y - ARROW * 0.6);
  context.textAlign = 'left';
  context.textBaseline = 'top';
  context.fillText(axes.labelY, top.x + ARROW, top.y);
}

function paintNumberLine(
  context: CanvasRenderingContext2D,
  line: NumberLineElement,
  decimal: string,
): void {
  const y = line.y + NUMBER_LINE_AXIS;
  const end = line.x + line.width;
  context.lineWidth = 1.5;
  segment(context, { x: line.x, y }, { x: end - ARROW, y });
  arrow(context, { x: end, y }, 1, 0);
  const ticks = lineTicks(line);
  const texts = ticks.map((value) => formatNumber(value, decimal));
  const distance = linePosition(line, line.min + line.step) - linePosition(line, line.min);
  const stride = labelStride(distance, labelWidth(texts));
  // Labels stay at round places: they are counted from 0 when it is on the scale.
  const zero = Math.max(0, ticks.indexOf(0));
  context.textAlign = 'center';
  context.textBaseline = 'top';
  ticks.forEach((value, index) => {
    const x = linePosition(line, value);
    segment(context, { x, y: y - TICK - 1 }, { x, y: y + TICK + 1 });
    if ((index - zero) % stride === 0) context.fillText(texts[index] ?? '', x, y + MARK_RADIUS + 5);
  });
  for (const mark of line.marks) paintMark(context, line, mark, y);
}

/** D15: a thick line of an interval with full (closed) or empty (open) circles at its ends. */
function paintMark(
  context: CanvasRenderingContext2D,
  line: NumberLineElement,
  mark: NumberLineMark,
  y: number,
): void {
  // The range may have been changed later: only the part of the mark within it is shown.
  const from = Math.max(line.min, mark.from);
  const to = Math.min(line.max, mark.to);
  if (from > to) return;
  context.save();
  context.strokeStyle = mark.color;
  context.fillStyle = mark.color;
  if (from < to) {
    context.lineWidth = 4;
    segment(context, { x: linePosition(line, from), y }, { x: linePosition(line, to), y });
  }
  const circle = (value: number, closed: boolean) => {
    if (value < line.min || value > line.max) return;
    const x = linePosition(line, value);
    // An open end is really empty: the line under it is removed.
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.beginPath();
    context.arc(x, y, MARK_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.restore();
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, MARK_RADIUS - 1, 0, Math.PI * 2);
    if (closed) context.fill();
    context.stroke();
  };
  circle(mark.from, mark.fromClosed);
  if (mark.to !== mark.from) circle(mark.to, mark.toClosed);
  context.restore();
}

/** Paints a mathematical object; the context is in board coordinates. */
export function paintMath(
  context: CanvasRenderingContext2D,
  element: MathElement,
  decimal: string,
): void {
  if (isFar(element.x, element.y)) {
    paintAround(context, element.x, element.y, (dx, dy) =>
      paintMath(context, { ...element, x: element.x - dx, y: element.y - dy }, decimal),
    );
    return;
  }
  context.save();
  context.strokeStyle = element.color;
  context.fillStyle = element.color;
  context.lineWidth = 1;
  context.font = FONT;
  if (element.kind === 'axes') paintAxes(context, element, decimal);
  else paintNumberLine(context, element, decimal);
  context.restore();
}

function numbers(item: Record<string, unknown>, ...names: string[]): boolean {
  return names.every((name) => typeof item[name] === 'number' && Number.isFinite(item[name]));
}

function readMark(value: unknown): NumberLineMark[] {
  if (typeof value !== 'object' || value === null) return [];
  const item = value as Record<string, unknown>;
  if (!numbers(item, 'from', 'to') || !isHexColor(item['color'])) return [];
  const [from, to] = [item['from'] as number, item['to'] as number];
  if (from > to) return [];
  return [
    {
      from,
      to,
      fromClosed: item['fromClosed'] === true,
      toClosed: item['toClosed'] === true,
      color: item['color'],
    },
  ];
}

/** Reads an object from lesson data; undefined when the value is not a valid object. */
export function readMath(value: unknown): MathElement | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const item = value as Record<string, unknown>;
  const { id, color } = item;
  if (typeof id !== 'string' || !isHexColor(color) || !numbers(item, 'x', 'y', 'width')) {
    return undefined;
  }
  const frame = { x: item['x'] as number, y: item['y'] as number, width: item['width'] as number };
  if (frame.width <= 0) return undefined;
  if (item['kind'] === 'axes') {
    if (!numbers(item, 'height', 'xMin', 'xMax', 'yMin', 'yMax')) return undefined;
    const text = (label: unknown) =>
      typeof label === 'string' ? label.slice(0, MAX_LABEL_LENGTH) : '';
    const axes: AxesElement = {
      id,
      kind: 'axes',
      ...frame,
      height: item['height'] as number,
      xMin: item['xMin'] as number,
      xMax: item['xMax'] as number,
      yMin: item['yMin'] as number,
      yMax: item['yMax'] as number,
      grid: item['grid'] === true,
      labelX: text(item['labelX']),
      labelY: text(item['labelY']),
      color,
    };
    return axes.height > 0 && validAxes(axes) ? axes : undefined;
  }
  if (item['kind'] !== 'number-line' || !numbers(item, 'min', 'max', 'step')) return undefined;
  const line: NumberLineElement = {
    id,
    kind: 'number-line',
    ...frame,
    min: item['min'] as number,
    max: item['max'] as number,
    step: item['step'] as number,
    marks: Array.isArray(item['marks']) ? (item['marks'] as unknown[]).flatMap(readMark) : [],
    color,
  };
  return validNumberLine(line) ? line : undefined;
}
