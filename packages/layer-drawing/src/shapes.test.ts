// Geometry of shapes (RYS-05), mathematical objects (RYS-10, RYS-11) and instruments (RYS-06–09)
// without the board, and what they paint.
import { describe, expect, it } from 'vitest';
import { elementBounds, hitElement } from './geometry';
import {
  alignment,
  createInstrument,
  displayAngle,
  distanceToEdge,
  edgesOf,
  INSTRUMENT_KINDS,
  normalizeRadius,
  rotateTo,
  toBoard,
} from './instruments';
import {
  type AxesElement,
  axesPoint,
  axisStep,
  axisTicks,
  CM,
  createAxes,
  createMark,
  createNumberLine,
  DEFAULT_AXES,
  DEFAULT_NUMBER_LINE,
  formatNumber,
  lineTicks,
  type NumberLineElement,
  paintMath,
  validNumberLine,
} from './math';
import { EMPTY_CONTENT } from './model';
import { parseNumber } from './panel-math';
import { arrowHeads, paintShape, type Shape } from './shapes';

type Call = readonly [name: string, ...args: unknown[]];

/** A canvas context that records calls together with the current styles. */
function recorder() {
  const calls: Call[] = [];
  const state: Record<string, unknown> = {};
  const context = new Proxy(state, {
    get: (target, name) =>
      name in target
        ? target[name as string]
        : (...args: unknown[]) => {
            calls.push([String(name), ...args]);
          },
    set: (target, name, value) => {
      target[name as string] = value;
      calls.push([`${String(name)}=`, value]);
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  const texts = () => calls.filter(([name]) => name === 'fillText').map(([, text]) => text);
  const count = (name: string) => calls.filter(([call]) => call === name).length;
  return { context, calls, texts, count };
}

const arrow: Shape = {
  id: 'a',
  kind: 'arrow',
  points: [
    [0, 0],
    [100, 0],
  ],
  color: '#000000',
  width: 4,
  fill: null,
  heads: 'end',
};

describe('RYS-05: shapes', () => {
  it('RYS-05: heads of an arrow point outwards and shrink on a short arrow', () => {
    expect(arrowHeads(arrow)).toHaveLength(1);
    expect(arrowHeads(arrow)[0]?.[0]).toEqual({ x: 100, y: 0 });
    const both = arrowHeads({ ...arrow, heads: 'both' });
    expect(both.map(([tip]) => tip.x)).toEqual([100, 0]);
    expect(both[1]?.[1].x).toBeGreaterThan(0);
    const short = arrowHeads({
      ...arrow,
      heads: 'both',
      points: [
        [0, 0],
        [10, 0],
      ],
    });
    expect(short[0]?.[1].x).toBeCloseTo(5);
    expect(short[1]?.[1].x).toBeCloseTo(5);
  });

  it('RYS-05: a closed shape is filled with its colour, one without a fill is not', () => {
    const rect: Shape = { ...arrow, kind: 'rect', points: [[0, 0], [10, 20]] }; // prettier-ignore
    const filled = recorder();
    paintShape(filled.context, { ...rect, fill: '#fdd835' });
    expect(filled.calls).toContainEqual(['fillStyle=', '#fdd835']);
    expect(filled.count('fill')).toBe(1);
    expect(filled.count('stroke')).toBe(1);
    const empty = recorder();
    paintShape(empty.context, rect);
    expect(empty.count('fill')).toBe(0);
  });
});

describe('RYS-10: coordinate system', () => {
  const axes = createAxes('x', { x: 0, y: 0 }, DEFAULT_AXES, '#000000');

  it('RYS-10: the scale has round steps that suit the range', () => {
    expect(axisStep(-10, 10)).toBe(1);
    expect(axisTicks(-10, 10)).toHaveLength(21);
    expect(axisStep(0, 1)).toBe(0.05);
    expect(axisTicks(-100, 100)).toHaveLength(21);
    expect(axisTicks(0.5, 3)).toContain(1);
    expect(axisTicks(-1, 1)).toContain(0);
    expect(axisTicks(0, 1).every((value) => String(value).length <= 4)).toBe(true);
  });

  it('RYS-10: coordinates grow to the right and upwards, evenly', () => {
    const at = (x: number, y: number) => axesPoint(axes, x, y);
    expect(at(1, 0).x - at(0, 0).x).toBeCloseTo(at(10, 0).x - at(9, 0).x);
    expect(at(0, 1).y).toBeLessThan(at(0, 0).y);
  });

  it('RYS-10: paints both axes, tick labels, axis names and the grid when asked for', () => {
    const plain = recorder();
    paintMath(plain.context, axes, ',');
    expect(plain.texts()).toEqual(expect.arrayContaining(['x', 'y', '0', '−10', '10', '2']));
    // Two arrow heads.
    expect(plain.count('closePath')).toBe(2);
    const grid = recorder();
    paintMath(grid.context, { ...axes, grid: true, labelX: 'czas' }, ',');
    expect(grid.count('lineTo') - plain.count('lineTo')).toBe(42);
    expect(grid.texts()).toContain('czas');
  });

  it('RYS-10: with 0 out of the range the axes cross at the edge', () => {
    const shifted: AxesElement = { ...axes, xMin: 5, xMax: 15 };
    const painted = recorder();
    paintMath(painted.context, shifted, ',');
    expect(painted.texts()).toContain('5; 0');
  });

  it('RYS-14: hit only near an axis; the frame is its bounds', () => {
    const content = { ...EMPTY_CONTENT, objects: [axes] };
    const { x, y } = axesPoint(axes, 5, 0);
    expect(hitElement(content, { x, y: y + 6 }, 8)?.item.id).toBe('x');
    expect(hitElement(content, { x, y: y + 60 }, 8)).toBeUndefined();
    expect(elementBounds({ kind: 'math', item: axes })).toMatchObject({ width: 12 * CM });
  });
});

describe('RYS-11: number line', () => {
  const line = createNumberLine('l', { x: 0, y: 0 }, DEFAULT_NUMBER_LINE, '#000000');

  it('RYS-11: ticks follow the range and the step without rounding noise', () => {
    expect(lineTicks({ min: 0, max: 1, step: 0.1 })).toEqual([
      0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1,
    ]);
    expect(lineTicks({ min: -1, max: 2, step: 2 })).toEqual([-1, 1]);
    expect(validNumberLine({ min: 1, max: 1, step: 1 })).toBe(false);
    expect(validNumberLine({ min: 0, max: 5, step: 10 })).toBe(false);
  });

  it('RYS-11: numbers use the decimal separator of the language and a real minus', () => {
    expect(formatNumber(-0.5, ',')).toBe('−0,5');
    expect(formatNumber(0.1 + 0.2, '.')).toBe('0.3');
    expect(parseNumber('−1,5')).toBe(-1.5);
    expect(parseNumber(' .5 ')).toBe(0.5);
    for (const text of ['', '-', '1,2,3', '1e3', 'x']) expect(parseNumber(text)).toBeUndefined();
  });

  it('RYS-11: ends of a mark are put in order and must lie within the range', () => {
    const mark = { from: 4, to: -2, fromClosed: false, toClosed: true, color: '#e53935' };
    expect(createMark(line, mark)).toEqual({ ...mark, from: -2, to: 4 });
    expect(createMark(line, { ...mark, to: 40 })).toBeUndefined();
    expect(createMark(line, { ...mark, to: 4 })).toMatchObject({ toClosed: false });
  });

  it('RYS-11: an open end is an empty circle, a closed one a full circle (D15)', () => {
    const paint = (marks: NumberLineElement['marks']) => {
      const painted = recorder();
      paintMath(painted.context, { ...line, marks }, ',');
      return painted;
    };
    const mark = { from: -2, to: 4, fromClosed: false, toClosed: false, color: '#e53935' };
    const base = paint([]);
    const open = paint([mark]);
    const closed = paint([{ ...mark, fromClosed: true, toClosed: true }]);
    // Two circles: each one clears its place (a fill that erases) and is outlined.
    expect(open.count('arc') - base.count('arc')).toBe(4);
    expect(open.count('fill') - base.count('fill')).toBe(2);
    expect(closed.count('fill') - open.count('fill')).toBe(2);
    expect(open.calls).toContainEqual(['strokeStyle=', '#e53935']);
    // A mark out of a range changed later is not painted.
    const cut = recorder();
    paintMath(cut.context, { ...line, min: 5, marks: [mark] }, ',');
    expect(cut.count('arc')).toBe(0);
  });
});

describe('RYS-06–RYS-09: geometry of the instruments', () => {
  it('RYS-06: the shown angle is counterclockwise, from −179° to 180°', () => {
    const at = (degrees: number) => displayAngle((-degrees * Math.PI) / 180);
    expect([0, 45, 180, 190, 350, -30, -180, 725].map(at)).toEqual([
      0, 45, 180, -170, -10, -30, 180, 5,
    ]);
  });

  it('RYS-06: turning keeps the shape: every corner stays as far from the middle', () => {
    for (const kind of INSTRUMENT_KINDS) {
      const before = createInstrument(kind, { x: 50, y: 60 });
      const after = rotateTo(before, 1, false);
      const distance = (item: typeof before, x: number, y: number) => {
        const point = toBoard(item, { x, y });
        return Math.hypot(point.x - 50, point.y - 60);
      };
      expect(distance(after, 30, 40)).toBeCloseTo(distance(before, 30, 40));
    }
  });

  it('RYS-06: a movement along an edge fits it, a movement across does not', () => {
    const ruler = createInstrument('ruler', { x: 0, y: 0 });
    const [top] = edgesOf(ruler);
    if (!top) throw new Error('No edge');
    expect(distanceToEdge(top, { x: 0, y: -1.5 * CM - 7 })).toBeCloseTo(7);
    expect(alignment(top, { x: 0, y: 0 }, { x: -10, y: 0 })).toBeCloseTo(1);
    expect(alignment(top, { x: 0, y: 0 }, { x: 0, y: 10 })).toBeCloseTo(0);
  });

  it('RYS-09: the opening has whole tenths of a centimetre and a smallest value', () => {
    expect(normalizeRadius(4.52 * CM) / CM).toBeCloseTo(4.5);
    expect(normalizeRadius(0) / CM).toBeCloseTo(0.5);
  });
});
