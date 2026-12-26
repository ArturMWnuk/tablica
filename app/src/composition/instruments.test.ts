// @vitest-environment happy-dom
// Drawing instruments through the input pipeline: ruler (RYS-06), set squares (RYS-07),
// protractor (RYS-08) and compass (RYS-09). The board has no size in these tests, so an instrument
// is inserted with its middle at the origin of the view.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board } from '../lib/core/board';
import {
  CM,
  data,
  drag,
  drawingBoard,
  find,
  key,
  panel,
  path,
  type Place,
  pointer,
  saveAndRead,
  useTool,
  wait,
} from './drawing-support';

type Kind = 'ruler' | 'square45' | 'square30' | 'protractor' | 'compass';

function toggle(board: Board, kind: Kind): void {
  const element = panel(board, 'instruments');
  find<HTMLButtonElement>(element, `button[data-instrument="${kind}"]`).click();
  element.remove();
}

async function withInstrument(kind: Kind, tool = 'pen'): Promise<Board> {
  const board = await drawingBoard();
  useTool(board, tool);
  toggle(board, kind);
  return board;
}

const shown = (kind: Kind) => document.querySelector(`.layer g[data-instrument="${kind}"]`);

/** Screen position, rotation in degrees (counterclockwise) and scale of a shown instrument. */
function placeOf(kind: Kind) {
  const group = shown(kind);
  if (!group) throw new Error(`${kind} is not shown`);
  const numbers = group.getAttribute('transform')?.match(/-?[\d.]+(e-?\d+)?/g) ?? [];
  const [x = NaN, y = NaN, degrees = NaN, scale = NaN] = numbers.map(Number);
  return { x, y, degrees, scale, angle: Number(group.getAttribute('data-angle')) };
}

/** Screen position of a grip of a shown instrument. */
function gripOf(kind: Kind, name: string): Place {
  const { x, y, degrees, scale } = placeOf(kind);
  const grip = shown(kind)?.querySelector(`[data-grip="${name}"]`);
  const [gx = NaN, gy = NaN] = (
    grip?.getAttribute('transform')?.match(/-?[\d.]+(e-?\d+)?/g) ?? []
  ).map(Number);
  const angle = (degrees * Math.PI) / 180;
  return [
    x + (gx * Math.cos(angle) - gy * Math.sin(angle)) * scale,
    y + (gx * Math.sin(angle) + gy * Math.cos(angle)) * scale,
  ];
}

const readout = (kind: Kind, name: string) =>
  shown(kind)?.querySelector(`[data-readout="${name}"]`)?.textContent;

/** Moves a point around a centre by an angle in degrees (counterclockwise on the screen). */
function around([cx, cy]: Place, [x, y]: Place, degrees: number): Place {
  const angle = (-degrees * Math.PI) / 180;
  return [
    cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle),
    cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle),
  ];
}

/** Drags a grip around a centre through the given angle in steps of 5°. */
function turn(board: Board, centre: Place, from: Place, degrees: number, extra = {}): void {
  const steps = Math.ceil(Math.abs(degrees) / 5);
  drag(
    board,
    Array.from({ length: steps + 1 }, (_, index) =>
      around(centre, from, (degrees * index) / steps),
    ),
    extra,
  );
}

function lastStroke(board: Board) {
  const stroke = data(board).strokes.at(-1);
  if (!stroke) throw new Error('No stroke');
  return stroke;
}

beforeEach(() => {
  wait(10_000);
  document.body.replaceChildren();
});

describe('RYS-06: ruler', () => {
  it('RYS-06: a scale in centimetres and millimetres, 1 cm = 37.8 px, growing with the zoom', async () => {
    const board = await withInstrument('ruler');
    const cm = shown('ruler')?.querySelector('[data-scale="cm"]')?.getAttribute('d') ?? '';
    const mm = shown('ruler')?.querySelector('[data-scale="mm"]')?.getAttribute('d') ?? '';
    const starts = [...cm.matchAll(/M(-?[\d.]+)/g)].map((match) => Number(match[1]));
    expect(starts).toHaveLength(21);
    for (let index = 1; index < starts.length; index += 1) {
      expect((starts[index] ?? 0) - (starts[index - 1] ?? 0)).toBeCloseTo(CM, 6);
    }
    // 200 mm lines without the 21 full centimetres.
    expect([...mm.matchAll(/M/g)]).toHaveLength(180);
    const labels = [...(shown('ruler')?.querySelectorAll('text') ?? [])].map(
      (item) => item.textContent,
    );
    expect(labels).toEqual(expect.arrayContaining(['0', '1', '10', '20']));
    expect(placeOf('ruler').scale).toBe(1);
    board.camera.set({ x: 100, y: 50, zoom: 2 });
    expect(placeOf('ruler')).toMatchObject({ x: 100, y: 50, scale: 2 });
  });

  it('RYS-06: moved and rotated with its grips; the angle is shown; Shift turns by 15°', async () => {
    const board = await withInstrument('ruler', 'eraser');
    const move = gripOf('ruler', 'move');
    drag(board, path(move, [move[0] + 120, move[1] + 40]));
    expect(placeOf('ruler').x).toBeCloseTo(120, 6);
    expect(placeOf('ruler').y).toBeCloseTo(40, 6);
    turn(board, [120, 40], gripOf('ruler', 'rotate'), 37);
    expect(placeOf('ruler')).toMatchObject({ angle: 37 });
    expect(readout('ruler', 'angle')).toBe('Rotation 37°');
    turn(board, [120, 40], gripOf('ruler', 'rotate'), 10, { shiftKey: true });
    expect(placeOf('ruler').angle).toBe(45);
    // The middle stays in place while turning.
    expect(placeOf('ruler').x).toBeCloseTo(120, 6);
    expect(data(board).strokes).toEqual([]);
  });

  it('RYS-06: two fingers on the ruler move and turn it; the view stays still', async () => {
    const board = await withInstrument('ruler');
    const finger = (id: number, x: number, y: number, buttons = 1) =>
      pointer(x, y, { pointerId: id, pointerType: 'touch', buttons });
    board.input.pointerDown(finger(11, -100, 0));
    board.input.pointerDown(finger(12, 100, 0));
    // The fingers turn by 90° (clockwise on the screen) around a point 50 px lower.
    for (const step of [30, 60, 90]) {
      const angle = (step * Math.PI) / 180;
      const [dx, dy] = [Math.cos(angle) * 100, Math.sin(angle) * 100];
      board.input.pointerMove(finger(11, -dx, 50 - dy));
      board.input.pointerMove(finger(12, dx, 50 + dy));
    }
    // P28: the document waits while the fingers hold the instrument.
    expect(board.input.toolBusy).toBe(true);
    board.input.pointerUp(finger(11, 0, -50, 0));
    // The finger left on the board does not move the view.
    board.input.pointerMove(finger(12, 80, 200));
    board.input.pointerUp(finger(12, 80, 200, 0));
    expect(board.camera.state).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(placeOf('ruler').angle).toBe(-90);
    expect(placeOf('ruler').x).toBeCloseTo(0, 6);
    expect(placeOf('ruler').y).toBeCloseTo(50, 6);
    expect(board.input.toolBusy).toBe(false);
    expect(data(board).strokes).toEqual([]);
    // Two fingers beside the ruler still move the view.
    board.input.pointerDown(finger(13, 300, 300));
    board.input.pointerDown(finger(14, 400, 300));
    board.input.pointerMove(finger(13, 320, 300));
    board.input.pointerMove(finger(14, 420, 300));
    expect(board.camera.state.x).toBeCloseTo(20, 6);
  });

  it('RYS-06: a third finger puts the ruler back', async () => {
    const board = await withInstrument('ruler');
    const finger = (id: number, x: number, y: number) =>
      pointer(x, y, { pointerId: id, pointerType: 'touch' });
    board.input.pointerDown(finger(11, -100, 0));
    board.input.pointerDown(finger(12, 100, 0));
    board.input.pointerMove(finger(12, 100, 40));
    expect(placeOf('ruler').angle).not.toBe(0);
    board.input.pointerDown(finger(13, 0, 300));
    expect(placeOf('ruler')).toMatchObject({ x: 0, y: 0, angle: 0 });
  });

  const TOP = -1.5 * CM;

  it('RYS-06: a pen stroke led closer than 20 px to an edge is straight and lies on the edge', async () => {
    const board = await withInstrument('ruler');
    drag(board, [
      [-200, TOP - 19],
      [-150, TOP - 5],
      [-60, TOP + 12],
      [100, TOP - 15],
      [200, TOP - 8],
    ]);
    const { points } = lastStroke(board);
    expect(points.length).toBeGreaterThanOrEqual(5);
    for (const [, y] of points) expect(y).toBeCloseTo(TOP, 5);
    expect(points[0]?.[0]).toBe(-200);
    expect(points.at(-1)?.[0]).toBe(200);
    // The other long edge works too.
    drag(board, path([-200, -TOP + 10], [200, -TOP + 4]));
    for (const [, y] of lastStroke(board).points) expect(y).toBeCloseTo(-TOP, 5);
  });

  it('RYS-06: a stroke started 20 px from the edge or farther, or led across it, stays free', async () => {
    const board = await withInstrument('ruler');
    drag(board, path([-200, TOP - 21], [200, TOP - 30]));
    expect(lastStroke(board).points[0]).toEqual([-200, Math.round((TOP - 21) * 100) / 100, 0.5, 0]);
    expect(new Set(lastStroke(board).points.map(([, y]) => y)).size).toBeGreaterThan(5);
    drag(board, path([50, TOP - 10], [50, TOP - 200], 20));
    const ys = lastStroke(board).points.map(([, y]) => y);
    expect(ys[0]).toBeCloseTo(TOP - 10, 1);
    expect(ys.at(-1)).toBeCloseTo(TOP - 200, 1);
  });

  it('RYS-06: the distance of 20 px is measured on the screen; a turned edge works too', async () => {
    const board = await withInstrument('ruler');
    board.camera.set({ x: 0, y: 0, zoom: 2 });
    drag(board, path([-300, TOP * 2 - 25], [300, TOP * 2 - 25]));
    expect(lastStroke(board).points[0]?.[1]).toBeCloseTo((TOP * 2 - 25) / 2, 1);
    drag(board, path([-300, TOP * 2 - 15], [300, TOP * 2 - 15]));
    expect(lastStroke(board).points[0]?.[1]).toBeCloseTo(TOP, 1);
    board.camera.set({ x: 0, y: 0, zoom: 1 });
    turn(board, [0, 0], gripOf('ruler', 'rotate'), 30, { shiftKey: true });
    expect(placeOf('ruler').angle).toBe(30);
    const from = around([0, 0], [-200, TOP - 10], 30);
    const to = around([0, 0], [200, TOP - 3], 30);
    drag(board, path(from, to));
    const { points } = lastStroke(board);
    const [a = [0, 0], b = [0, 0]] = [points[0], points.at(-1)];
    expect((-Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI).toBeCloseTo(30, 1);
  });

  it('RYS-06: the highlighter and the eraser do not follow the edges', async () => {
    const board = await withInstrument('ruler', 'highlighter');
    drag(board, path([-200, TOP - 10], [200, TOP - 4]));
    expect(lastStroke(board).points[0]?.[1]).toBeCloseTo(TOP - 10, 1);
  });

  it('RYS-06: inserting, moving and hiding an instrument do not change the document', async () => {
    const board = await drawingBoard();
    useTool(board, 'pen');
    drag(board, path([0, 300], [100, 300]));
    const before = JSON.stringify(board.serialize());
    const { revision } = board;
    for (const kind of ['ruler', 'square45', 'square30', 'protractor', 'compass'] as const) {
      toggle(board, kind);
      expect(shown(kind)).not.toBeNull();
      const move = gripOf(kind, 'move');
      drag(board, path(move, [move[0] + 30, move[1] + 10]));
      toggle(board, kind);
      expect(shown(kind)).toBeNull();
    }
    expect(board.revision).toBe(revision);
    expect(JSON.stringify(board.serialize())).toBe(before);
  });

  it('RYS-06: the grips work in every editing tool of the layer and draw nothing', async () => {
    const board = await drawingBoard();
    toggle(board, 'ruler');
    const tools = [
      'pen',
      'highlighter',
      'eraser',
      'select',
      'lasso',
      'shape',
      'axes',
      'number-line',
    ];
    for (const [index, tool] of [...tools, 'text'].entries()) {
      useTool(board, tool);
      const move = gripOf('ruler', 'move');
      drag(board, path(move, [move[0] + 10, move[1]]));
      expect(placeOf('ruler').x).toBeCloseTo((index + 1) * 10, 6);
    }
    expect(board.history.entries).toHaveLength(0);
    expect(document.querySelector('[data-testid="drawing-text-editor"]')).toBeNull();
  });

  it('RYS-06: the instrument moves to another drawing layer that becomes active', async () => {
    const board = await withInstrument('ruler');
    const added = await board.addLayer('layer-drawing');
    const layerOfRuler = () => shown('ruler')?.closest<HTMLElement>('.layer')?.dataset['layerId'];
    expect(layerOfRuler()).toBe(added);
    board.document.setActiveLayer('d');
    expect(layerOfRuler()).toBe('d');
  });
});

describe('RYS-07: set squares', () => {
  const LEGS = { square45: [12, 12], square30: [14, 14 / Math.sqrt(3)] } as const;

  for (const kind of ['square45', 'square30'] as const) {
    const [a, b] = [LEGS[kind][0] * CM, LEGS[kind][1] * CM];
    // The middle of the triangle is inserted at the origin, so its right angle lies here:
    const corner: Place = [-a / 3, b / 3];

    it(`RYS-07: ${kind}: proper angles and scales along both legs`, async () => {
      await withInstrument(kind);
      const outline = shown(kind)?.querySelector('path')?.getAttribute('d') ?? '';
      const points = [...outline.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((match): Place => [
        Number(match[1]),
        Number(match[2]),
      ]);
      expect(points).toHaveLength(3);
      const angles = points.map((point, index) => {
        const [p, q] = [points[(index + 1) % 3] ?? point, points[(index + 2) % 3] ?? point];
        const [u, v] = [p, q].map(([x, y]): Place => [x - point[0], y - point[1]]) as [
          Place,
          Place,
        ];
        const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
        return Math.round((Math.acos(cos) * 180) / Math.PI);
      });
      expect(angles.sort((x, y) => x - y)).toEqual(
        kind === 'square45' ? [45, 45, 90] : [30, 60, 90],
      );
      const scales = [...(shown(kind)?.querySelectorAll('[data-scale="cm"]') ?? [])];
      expect(scales).toHaveLength(2);
      for (const [index, scale] of scales.entries()) {
        const marks = [...(scale.getAttribute('d') ?? '').matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)];
        const along = marks.map((match) => Math.abs(Number(match[index + 1])));
        expect(along.length).toBeGreaterThan(5);
        expect((along[5] ?? 0) - (along[4] ?? 0)).toBeCloseTo(CM, 6);
      }
    });

    it(`RYS-07: ${kind}: moved, rotated and drawn along every edge`, async () => {
      const board = await withInstrument(kind);
      // Along both legs and the hypotenuse, 10 px outside.
      const edges: ReadonlyArray<readonly [Place, Place, (point: Place) => number]> = [
        [
          [corner[0] + 50, corner[1] + 10],
          [corner[0] + a - 80, corner[1] + 6],
          ([, y]) => y - corner[1],
        ],
        [
          [corner[0] - 10, corner[1] - 50],
          [corner[0] - 6, corner[1] - b + 80],
          ([x]) => x - corner[0],
        ],
        [
          [corner[0] + 60, corner[1] - b * (1 - 60 / a) - 8],
          [corner[0] + a - 60, corner[1] - b * (60 / a) - 8],
          ([x, y]) => (x - corner[0]) / a + (corner[1] - y) / b - 1,
        ],
      ];
      for (const [from, to, distance] of edges) {
        drag(board, path(from, to));
        const { points } = lastStroke(board);
        for (const [x, y] of points) expect(Math.abs(distance([x, y]))).toBeLessThan(0.02);
      }
      expect(data(board).strokes).toHaveLength(3);
      const move = gripOf(kind, 'move');
      drag(board, path(move, [move[0] + 25, move[1] - 15]));
      expect(placeOf(kind).x).toBeCloseTo(corner[0] + 25, 6);
      turn(board, [25, -15], gripOf(kind, 'rotate'), 50, { shiftKey: true });
      expect(placeOf(kind).angle).toBe(45);
      expect(readout(kind, 'angle')).toBe('Rotation 45°');
    });
  }
});

describe('RYS-07, RYS-08: two fingers', () => {
  for (const [kind, id] of [
    ['square45', 'RYS-07'],
    ['square30', 'RYS-07'],
    ['protractor', 'RYS-08'],
  ] as const) {
    it(`${id}: ${kind}: two fingers on it move and turn it, the view stays still`, async () => {
      const board = await withInstrument(kind);
      const y = kind === 'protractor' ? -80 : 10;
      const finger = (pointerId: number, at: Place, buttons = 1) =>
        pointer(at[0], at[1], { pointerId, pointerType: 'touch', buttons });
      const left = (degrees: number) => around([0, y], [-50, y], degrees);
      const right = (degrees: number) => around([0, y], [50, y], degrees);
      board.input.pointerDown(finger(11, left(0)));
      board.input.pointerDown(finger(12, right(0)));
      for (const degrees of [10, 20, 30]) {
        board.input.pointerMove(finger(11, left(degrees)));
        board.input.pointerMove(finger(12, right(degrees)));
      }
      board.input.pointerUp(finger(11, left(30), 0));
      board.input.pointerUp(finger(12, right(30), 0));
      expect(placeOf(kind).angle).toBe(30);
      expect(board.camera.state).toEqual({ x: 0, y: 0, zoom: 1 });
      expect(board.history.entries).toHaveLength(0);
    });
  }
});

describe('RYS-08: protractor', () => {
  it('RYS-08: 180° with a line for every degree; moved and rotated', async () => {
    const board = await withInstrument('protractor');
    const count = (name: string) =>
      (shown('protractor')?.querySelector(`[data-scale="${name}"]`)?.getAttribute('d') ?? '').split(
        'M',
      ).length - 1;
    // 181 lines: 19 full tens (drawn with the base line and the centre mark) and 162 others.
    expect(count('1-degree')).toBe(162);
    expect(count('10-degrees')).toBe(19 + 2);
    const labels = [...(shown('protractor')?.querySelectorAll('text') ?? [])].map(
      (item) => item.textContent,
    );
    expect(labels).toEqual(expect.arrayContaining(['0', '90', '180']));
    const move = gripOf('protractor', 'move');
    drag(board, path(move, [move[0] + 10, move[1] + 20]));
    turn(board, [10, 20], gripOf('protractor', 'rotate'), -28);
    expect(placeOf('protractor')).toMatchObject({ angle: -28 });
    expect(placeOf('protractor').x).toBeCloseTo(10, 6);
  });

  it('RYS-08: two arms measure an angle to 1°, also on a turned protractor', async () => {
    const board = await withInstrument('protractor');
    const to = (degrees: number): Place => around([0, 0], [300, 0], degrees);
    drag(board, [gripOf('protractor', 'arm-1'), to(100), to(127.3)]);
    expect(readout('protractor', 'measure')).toBe('Angle 127°');
    drag(board, [gripOf('protractor', 'arm-0'), to(40)]);
    expect(readout('protractor', 'measure')).toBe('Angle 87°');
    // Below the base line the arm stops at the end of the scale.
    drag(board, [gripOf('protractor', 'arm-0'), to(-20)]);
    expect(readout('protractor', 'measure')).toBe('Angle 127°');
    turn(board, [0, 0], gripOf('protractor', 'rotate'), 30, { shiftKey: true });
    expect(readout('protractor', 'measure')).toBe('Angle 127°');
    drag(board, [gripOf('protractor', 'arm-1'), to(120)]);
    expect(readout('protractor', 'measure')).toBe('Angle 90°');
    expect(board.history.entries).toHaveLength(0);
  });

  it('RYS-08: a pen stroke along the edge draws an arc', async () => {
    const board = await withInstrument('protractor');
    const radius = 7 * CM;
    // A fast movement: few positions, up to 15 px beside the edge.
    drag(
      board,
      [80, 82, 85, 110, 140, 165].map((degrees, index) =>
        around([0, 0], [radius + (index % 2 ? 15 : 3), 0], degrees),
      ),
    );
    const { points } = lastStroke(board);
    expect(points.length).toBeGreaterThan(20);
    for (const [x, y] of points) expect(Math.hypot(x, y)).toBeCloseTo(radius, 1);
    const angles = points.map(([x, y]) => (Math.atan2(-y, x) * 180) / Math.PI);
    expect(angles[0]).toBeCloseTo(80, 1);
    expect(angles.at(-1)).toBeCloseTo(165, 1);
  });
});

describe('RYS-09: compass', () => {
  it('RYS-09: the needle and the opening are set; the radius is shown in centimetres', async () => {
    const board = await withInstrument('compass');
    expect(readout('compass', 'radius')).toBe('r = 3 cm');
    drag(board, [gripOf('compass', 'move'), [200, 150]]);
    expect(placeOf('compass')).toMatchObject({ x: 200, y: 150 });
    drag(board, [gripOf('compass', 'radius'), [200 + 4.52 * CM, 150]]);
    expect(readout('compass', 'radius')).toBe('r = 4.5 cm');
    expect(board.history.entries).toHaveLength(0);
  });

  it('RYS-09: turning draws an arc with the pen colour and width, one undo step', async () => {
    const board = await withInstrument('compass');
    const style = panel(board, 'style');
    const pen = find(style, '[data-tool="pen"]');
    find<HTMLButtonElement>(pen, '[data-color="#e53935"]').click();
    find<HTMLButtonElement>(pen, '[data-width="6"]').click();
    turn(board, [0, 0], gripOf('compass', 'draw'), 90);
    const arc = lastStroke(board);
    expect(arc).toMatchObject({ tool: 'pen', color: '#e53935', width: 6 });
    for (const [x, y] of arc.points) expect(Math.hypot(x, y)).toBeCloseTo(3 * CM, 1);
    const [first, end] = [arc.points[0], arc.points.at(-1)];
    const angles = [first, end].map((point) =>
      Math.abs(Math.round((Math.atan2(point?.[1] ?? 0, point?.[0] ?? 0) * 180) / Math.PI)),
    );
    expect(angles.sort((a, b) => a - b)).toEqual([0, 90]);
    expect(board.history.entries).toHaveLength(1);
    board.undo();
    expect(data(board).strokes).toEqual([]);
  });

  it('RYS-09: a full turn draws a closed circle, also when turned further', async () => {
    const board = await withInstrument('compass');
    turn(board, [0, 0], gripOf('compass', 'draw'), 400);
    const { points } = lastStroke(board);
    expect(points[0]).toEqual(points.at(-1));
    expect(points.length).toBeGreaterThanOrEqual(121);
    const sweep = points.slice(1).reduce((sum, point, index) => {
      const [a, b] = [points[index] ?? point, point];
      return sum + Math.hypot(b[0] - a[0], b[1] - a[1]);
    }, 0);
    expect(sweep).toBeCloseTo(2 * Math.PI * 3 * CM, -1);
  });

  it('RYS-09: a cancelled turn and a change of the tool draw nothing', async () => {
    const board = await withInstrument('compass');
    const start = gripOf('compass', 'draw');
    board.input.pointerDown(pointer(...start));
    board.input.pointerMove(pointer(...around([0, 0], start, 40)));
    board.input.pointerCancel(pointer(...around([0, 0], start, 40)));
    expect(placeOf('compass').angle).toBe(0);
    board.input.pointerDown(pointer(...start));
    board.input.pointerMove(pointer(...around([0, 0], start, 40)));
    useTool(board, 'select');
    board.input.pointerUp(pointer(...around([0, 0], start, 40), { buttons: 0 }));
    expect(data(board).strokes).toEqual([]);
  });

  /** Live canvases (elements being created) with something painted on them. */
  function watchLiveCanvases(): Set<HTMLCanvasElement> {
    const painted = new Set<HTMLCanvasElement>();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
      this: HTMLCanvasElement,
    ) {
      const marks: Record<string, () => unknown> = {
        fill: () => painted.add(this),
        clearRect: () => painted.delete(this),
      };
      const get = (_: object, name: string) =>
        (this.className === 'drawing-live' && marks[name]) || (() => ({ width: 0 }));
      return new Proxy({}, { get, set: () => true }) as never;
    });
    return painted;
  }

  it.each(['hiding the compass', 'changing the active layer'])(
    'RYS-09: %s during a turn leaves no trace of the arc',
    async (interruption) => {
      const painted = watchLiveCanvases();
      try {
        const board = await withInstrument('compass');
        const second = await board.addLayer('layer-drawing');
        board.document.setActiveLayer('d');
        const steps = board.history.entries.length;
        const start = gripOf('compass', 'draw');
        board.input.pointerDown(pointer(...start));
        board.input.pointerMove(pointer(...around([0, 0], start, 40)));
        expect(painted.size).toBe(1);
        if (interruption === 'hiding the compass') toggle(board, 'compass');
        else board.document.setActiveLayer(second);
        expect(painted.size).toBe(0);
        // The rest of the same drag draws nothing either.
        board.input.pointerMove(pointer(...around([0, 0], start, 80)));
        board.input.pointerUp(pointer(...around([0, 0], start, 80), { buttons: 0 }));
        expect(painted.size).toBe(0);
        expect(data(board).strokes).toEqual([]);
        expect(data(board, second).strokes).toEqual([]);
        expect(board.history.entries).toHaveLength(steps);
      } finally {
        vi.restoreAllMocks();
      }
    },
  );

  it('RYS-14: an arc of the compass is saved, selected, moved and deleted like a stroke', async () => {
    const board = await withInstrument('compass');
    turn(board, [0, 0], gripOf('compass', 'draw'), 180);
    expect(data(await saveAndRead(board))).toEqual(data(board));
    toggle(board, 'compass');
    const arc = lastStroke(board);
    const [x, y] = arc.points[Math.floor(arc.points.length / 2)] ?? [0, 0];
    useTool(board, 'select');
    drag(board, path([x, y], [x + 50, y]));
    expect(lastStroke(board).points[0]?.[0]).toBeCloseTo((arc.points[0]?.[0] ?? 0) + 50, 1);
    key(board, 'Delete');
    expect(data(board).strokes).toEqual([]);
  });
});
