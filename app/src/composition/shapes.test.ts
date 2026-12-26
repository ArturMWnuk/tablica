// @vitest-environment happy-dom
// Shapes of the drawing layer (RYS-05), their selection and handles (RYS-14 K4), saving and undo,
// and undo held back during a drag (P28: DAN-03, RYS-03, RYS-14).
import type { Shape } from '@tablica/layer-drawing';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Board } from '../lib/core/board';
import {
  click,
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

const SHIFT = { shiftKey: true } as const;

interface Style {
  readonly heads?: 'end' | 'both';
  readonly color?: string;
  readonly width?: number;
  readonly fill?: string | null;
}

/** Chooses the shape tool, the kind and the style in the panel. */
function choose(board: Board, kind: Shape['kind'], style: Style = {}): void {
  // Another tool in between ends the selection, so a new shape can start on the previous one.
  useTool(board, 'pen');
  useTool(board, 'shape');
  const element = panel(board, 'shape');
  const press = (selector: string) => find<HTMLButtonElement>(element, selector).click();
  press(`[data-kind="${kind}"]`);
  if (style.heads) press(`[data-heads="${style.heads}"]`);
  if (style.color) press(`[data-testid="drawing-shape-color"][data-color="${style.color}"]`);
  if (style.width) press(`[data-width="${style.width}"]`);
  if (style.fill === null) press('[data-testid="drawing-shape-fill-none"]');
  else if (style.fill) press(`[data-testid="drawing-shape-fill"][data-color="${style.fill}"]`);
  element.remove();
}

function last(board: Board): Shape {
  const shape = data(board).shapes.at(-1);
  if (!shape) throw new Error('No shape drawn');
  return shape;
}

function draw(board: Board, kind: Shape['kind'], from: Place, to: Place, style?: Style): Shape {
  choose(board, kind, style);
  drag(board, path(from, to));
  return last(board);
}

function polygon(board: Board, vertices: readonly Place[], style?: Style): Shape {
  choose(board, 'polygon', style);
  for (const [x, y] of vertices) {
    wait(1000);
    click(board, x, y);
  }
  const [first = [0, 0]] = vertices;
  click(board, first[0], first[1]);
  return last(board);
}

const TRIANGLE: readonly Place[] = [
  [100, 100],
  [300, 100],
  [200, 250],
];

beforeEach(() => {
  wait(10_000);
  document.body.replaceChildren();
});

describe('RYS-05: shapes', () => {
  it('RYS-05: a drag draws a line, an arrow, a rectangle and an ellipse, one undo step each', async () => {
    const board = await drawingBoard();
    for (const kind of ['line', 'arrow', 'rect', 'ellipse'] as const) {
      const steps = board.history.entries.length;
      const shape = draw(board, kind, [20, 30], [220, 130]);
      expect(shape).toMatchObject({
        kind,
        points: [
          [20, 30],
          [220, 130],
        ],
      });
      expect(board.history.entries.length).toBe(steps + 1);
    }
    expect(board.undo()).toBe(true);
    expect(data(board).shapes.map(({ kind }) => kind)).toEqual(['line', 'arrow', 'rect']);
    expect(board.redo()).toBe(true);
    expect(last(board).kind).toBe('ellipse');
  });

  it('RYS-05: an arrow has a head at its end or at both ends', async () => {
    const board = await drawingBoard();
    expect(draw(board, 'arrow', [0, 0], [100, 0], { heads: 'end' }).heads).toBe('end');
    expect(draw(board, 'arrow', [0, 50], [100, 50], { heads: 'both' }).heads).toBe('both');
  });

  it('RYS-05: a click without a drag and a cancelled drag draw nothing', async () => {
    const board = await drawingBoard();
    choose(board, 'rect');
    click(board, 50, 50);
    board.input.pointerDown(pointer(10, 10));
    board.input.pointerMove(pointer(100, 100));
    board.input.pointerCancel(pointer(100, 100));
    expect(data(board).shapes).toEqual([]);
    expect(board.history.entries).toHaveLength(0);
  });

  it('RYS-05: a polygon is closed by a click on its first vertex', async () => {
    const board = await drawingBoard();
    choose(board, 'polygon');
    for (const [x, y] of TRIANGLE) {
      wait(1000);
      click(board, x, y);
    }
    expect(data(board).shapes).toEqual([]);
    wait(1000);
    // 5 px from the first vertex: within the tolerance of 8 screen pixels.
    click(board, 104, 103);
    expect(last(board)).toMatchObject({ kind: 'polygon', points: TRIANGLE });
    expect(board.history.entries).toHaveLength(1);
  });

  it('RYS-05: a polygon is closed by a double click; two vertices are not enough', async () => {
    const board = await drawingBoard();
    choose(board, 'polygon');
    wait(1000);
    click(board, 100, 100);
    wait(1000);
    click(board, 300, 100);
    click(board, 300, 100);
    expect(data(board).shapes).toEqual([]);
    wait(1000);
    click(board, 200, 250);
    click(board, 200, 250);
    expect(last(board)).toMatchObject({ kind: 'polygon', points: TRIANGLE });
  });

  it('RYS-05: changing the tool keeps a polygon with 3 vertices and drops a shorter one', async () => {
    const board = await drawingBoard();
    choose(board, 'polygon');
    for (const [x, y] of TRIANGLE) {
      wait(1000);
      click(board, x, y);
    }
    useTool(board, 'pen');
    expect(last(board).points).toEqual(TRIANGLE);
    choose(board, 'polygon');
    wait(1000);
    click(board, 500, 500);
    useTool(board, 'pen');
    expect(data(board).shapes).toHaveLength(1);
  });

  it('RYS-05: Shift snaps angles to 15° and makes a square and a circle', async () => {
    const board = await drawingBoard();
    for (const kind of ['line', 'arrow'] as const) {
      choose(board, kind);
      drag(
        board,
        [
          [100, 100],
          [200, 160],
        ],
        SHIFT,
      );
      const [a = [0, 0], b = [0, 0]] = last(board).points;
      const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      expect(angle).toBeCloseTo(30, 1);
    }
    for (const kind of ['rect', 'ellipse'] as const) {
      choose(board, kind);
      drag(
        board,
        [
          [100, 100],
          [200, 40],
        ],
        SHIFT,
      );
      expect(last(board).points).toEqual([
        [100, 100],
        [200, 0],
      ]);
    }
    choose(board, 'polygon');
    wait(1000);
    click(board, 0, 0);
    wait(1000);
    click(board, 100, 4, SHIFT);
    wait(1000);
    click(board, 100, 100);
    wait(1000);
    click(board, 0, 0);
    const [, second = [0, 1]] = last(board).points;
    expect(second[1]).toBe(0);
  });

  it('RYS-05: outline colour and width and the fill come from the panel', async () => {
    const board = await drawingBoard();
    const filled = draw(board, 'rect', [0, 0], [50, 50], {
      color: '#e53935',
      width: 10,
      fill: '#fdd835',
    });
    expect(filled).toMatchObject({ color: '#e53935', width: 10, fill: '#fdd835' });
    expect(draw(board, 'ellipse', [100, 0], [150, 50], { fill: null }).fill).toBeNull();
    // A line has no inside.
    expect(draw(board, 'line', [0, 100], [50, 100], { fill: '#fdd835' }).fill).toBeNull();
  });

  it('RYS-05: a drawn line shows its ends; dragging one edits it in the same tool', async () => {
    const board = await drawingBoard();
    draw(board, 'line', [100, 100], [300, 100]);
    const steps = board.history.entries.length;
    drag(board, path([300, 100], [300, 200]));
    expect(data(board).shapes).toHaveLength(1);
    expect(last(board).points).toEqual([
      [100, 100],
      [300, 200],
    ]);
    expect(board.history.entries.length).toBe(steps + 1);
    // With Shift the edited line keeps to multiples of 15°.
    drag(board, path([300, 200], [300, 110]), SHIFT);
    const [, end = [0, 0]] = last(board).points;
    expect(end[1]).toBeCloseTo(100, 5);
    board.undo();
    board.undo();
    expect(last(board).points).toEqual([
      [100, 100],
      [300, 100],
    ]);
  });

  it('RYS-05: a vertex of a polygon and the corner of a rectangle can be dragged', async () => {
    const board = await drawingBoard();
    polygon(board, TRIANGLE);
    drag(board, path([200, 250], [220, 300]));
    expect(last(board).points).toEqual([TRIANGLE[0], TRIANGLE[1], [220, 300]]);
    draw(board, 'rect', [400, 100], [500, 200], { width: 4 });
    // The corner handle lies on the outer edge of the outline (2 px from the corner).
    drag(board, path([502, 202], [604, 253]));
    const [a = [0, 0], b = [0, 0]] = last(board).points;
    expect(b[0] - a[0]).toBeGreaterThan(195);
    expect(b[1] - a[1]).toBeGreaterThan(145);
    expect(b[1] - a[1]).toBeLessThan(155);
  });
});

describe('RYS-14: selection of shapes', () => {
  const kinds: ReadonlyArray<readonly [Shape['kind'], (board: Board) => Shape, Place]> = [
    ['line', (board) => draw(board, 'line', [100, 100], [300, 200]), [200, 150]],
    ['arrow', (board) => draw(board, 'arrow', [100, 100], [300, 200]), [200, 150]],
    ['rect', (board) => draw(board, 'rect', [100, 100], [300, 200]), [200, 100]],
    ['ellipse', (board) => draw(board, 'ellipse', [100, 100], [300, 200]), [200, 100]],
    ['polygon', (board) => polygon(board, TRIANGLE), [200, 100]],
  ];

  for (const [kind, make, edge] of kinds) {
    it(`RYS-14: ${kind}: select by click, move, delete; undo step by step`, async () => {
      const board = await drawingBoard();
      const shape = make(board);
      useTool(board, 'select');
      drag(board, path(edge, [edge[0] + 40, edge[1] + 30]));
      expect(last(board).points).toEqual(shape.points.map(([x, y]) => [x + 40, y + 30]));
      expect(last(board).id).toBe(shape.id);
      expect(key(board, 'Delete')).toBe(true);
      expect(data(board).shapes).toEqual([]);
      board.undo();
      board.undo();
      expect(data(board).shapes).toEqual([shape]);
    });

    it(`RYS-14: ${kind}: scaled with a corner handle of a selection`, async () => {
      const board = await drawingBoard();
      const shape = make(board);
      // A second element: every kind then has the corner handles of the common frame.
      useTool(board, 'pen');
      drag(board, path([100, 100], [100, 300]));
      useTool(board, 'select');
      drag(board, [
        [50, 50],
        [400, 400],
      ]);
      const xs = shape.points.map(([x]) => x);
      const width = Math.max(...xs) - Math.min(...xs);
      const margin = kind === 'arrow' ? Math.max(2, 16 * 0.45) : 2;
      const bottom = 302;
      drag(board, [
        [300 + margin, bottom],
        [500 + margin, bottom],
      ]);
      const scaled = last(board).points.map(([x]) => x);
      const ratio = (Math.max(...scaled) - Math.min(...scaled)) / width;
      expect(ratio).toBeGreaterThan(1.9);
      expect(ratio).toBeLessThan(2.1);
      expect(last(board).width).toBe(shape.width);
      board.undo();
      expect(last(board)).toEqual(shape);
    });

    it(`RYS-14: ${kind}: selected by a rectangle and a lasso lying around it`, async () => {
      const board = await drawingBoard();
      make(board);
      for (const [tool, area] of [
        [
          'select',
          [
            [60, 60],
            [400, 400],
          ],
        ],
        [
          'lasso',
          [
            [60, 60],
            [400, 60],
            [400, 400],
            [60, 400],
          ],
        ],
      ] as const) {
        useTool(board, tool);
        drag(board, area);
        key(board, 'Delete');
        expect(data(board).shapes).toEqual([]);
        board.undo();
      }
    });
  }

  it('RYS-14: a polygon alone is scaled with handles around it', async () => {
    const board = await drawingBoard();
    const shape = polygon(board, TRIANGLE);
    useTool(board, 'select');
    click(board, 200, 100);
    // Bottom right corner of the frame (302, 252) with the margin of 16 px.
    drag(board, path([318, 268], [522, 420]));
    const [, right = [0, 0], bottom = [0, 0]] = last(board).points;
    expect(right[0]).toBeGreaterThan(490);
    expect(bottom[1]).toBeGreaterThan(390);
    board.undo();
    expect(last(board)).toEqual(shape);
  });

  it('RYS-14: the inside of a shape is hit only when it is filled', async () => {
    const board = await drawingBoard();
    draw(board, 'rect', [100, 100], [300, 300], { fill: null });
    useTool(board, 'select');
    click(board, 200, 200);
    key(board, 'Delete');
    expect(data(board).shapes).toHaveLength(1);
    draw(board, 'rect', [100, 100], [300, 300], { fill: '#fdd835' });
    useTool(board, 'select');
    click(board, 200, 200);
    key(board, 'Delete');
    expect(data(board).shapes).toHaveLength(1);
  });

  it('RYS-14: Delete during a drag does nothing; the drag ends normally', async () => {
    const board = await drawingBoard();
    draw(board, 'rect', [100, 100], [300, 200]);
    useTool(board, 'select');
    board.input.pointerDown(pointer(200, 100));
    board.input.pointerMove(pointer(210, 110));
    key(board, 'Delete');
    board.input.pointerUp(pointer(210, 110, { buttons: 0 }));
    expect(data(board).shapes).toHaveLength(1);
    expect(last(board).points[0]).toEqual([110, 110]);
    key(board, 'Delete');
    expect(data(board).shapes).toEqual([]);
  });
});

describe('DAN-01: shapes in the lesson file', () => {
  it('RYS-05: every shape is saved and read back unchanged', async () => {
    const board = await drawingBoard();
    draw(board, 'line', [0, 0], [100, 50]);
    draw(board, 'arrow', [0, 0], [100, 50], { heads: 'both' });
    draw(board, 'rect', [0, 0], [100, 50], { fill: '#fdd835', color: '#e53935', width: 6 });
    draw(board, 'ellipse', [10.25, 0], [100, 50]);
    polygon(board, TRIANGLE);
    const copy = await saveAndRead(board);
    expect(data(copy)).toEqual(data(board));
    expect(copy.serialize()).toEqual(board.serialize());
  });
});

describe('P28: undo and redo wait until a drag ends', () => {
  const undoKey = (board: Board) => key(board, 'z', true);
  const redoKey = (board: Board) => key(board, 'y', true);

  async function twoLines(): Promise<Board> {
    const board = await drawingBoard();
    useTool(board, 'pen');
    for (const y of [50, 100]) drag(board, path([10, y], [200, y]));
    return board;
  }

  it('RYS-03: redo during erasing changes nothing; the erasing is one step', async () => {
    const board = await twoLines();
    const [first] = data(board).strokes;
    board.undo();
    useTool(board, 'eraser');
    board.input.pointerDown(pointer(100, 20));
    board.input.pointerMove(pointer(100, 60));
    redoKey(board);
    expect(board.redo()).toBe(false);
    expect(data(board).strokes).toEqual([first]);
    expect(board.history.canRedo).toBe(true);
    board.input.pointerUp(pointer(100, 60, { buttons: 0 }));
    expect(data(board).strokes).toEqual([]);
    expect(board.undo()).toBe(true);
    expect(data(board).strokes).toEqual([first]);
  });

  it('RYS-14: undo during moving and scaling changes nothing; it works after the lift', async () => {
    const board = await twoLines();
    const strokes = [...data(board).strokes];
    const steps = board.history.entries.length;
    useTool(board, 'select');
    // Moving.
    board.input.pointerDown(pointer(100, 100));
    board.input.pointerMove(pointer(100, 130));
    undoKey(board);
    expect(board.undo()).toBe(false);
    expect(data(board).strokes).toEqual(strokes);
    board.input.pointerMove(pointer(100, 150));
    board.input.pointerUp(pointer(100, 150, { buttons: 0 }));
    expect(data(board).strokes[1]?.points[0]?.[1]).toBe(150);
    expect(board.history.entries.length).toBe(steps + 1);
    // Scaling with the bottom right handle (the line has a half width of 2).
    board.input.pointerDown(pointer(202, 152));
    board.input.pointerMove(pointer(300, 152));
    undoKey(board);
    board.input.pointerUp(pointer(398, 152, { buttons: 0 }));
    expect(data(board).strokes[1]?.points.at(-1)?.[0]).toBeGreaterThan(380);
    expect(board.history.entries.length).toBe(steps + 2);
    undoKey(board);
    undoKey(board);
    expect(data(board).strokes).toEqual(strokes);
  });

  it('RYS-14: undo during moving a shape and one of its vertices changes nothing', async () => {
    const board = await drawingBoard();
    const shape = draw(board, 'line', [100, 100], [300, 100]);
    useTool(board, 'select');
    board.input.pointerDown(pointer(200, 100));
    board.input.pointerMove(pointer(200, 140));
    undoKey(board);
    expect(data(board).shapes).toEqual([shape]);
    board.input.pointerUp(pointer(200, 140, { buttons: 0 }));
    board.input.pointerDown(pointer(300, 140));
    board.input.pointerMove(pointer(300, 200));
    undoKey(board);
    board.input.pointerUp(pointer(300, 200, { buttons: 0 }));
    expect(last(board).points).toEqual([
      [100, 140],
      [300, 200],
    ]);
    expect(board.history.entries).toHaveLength(3);
  });

  it('DAN-03: undo works again after a cancelled drag', async () => {
    const board = await twoLines();
    useTool(board, 'select');
    board.input.pointerDown(pointer(100, 100));
    board.input.pointerMove(pointer(100, 130));
    expect(board.undo()).toBe(false);
    board.input.pointerCancel(pointer(100, 130));
    expect(data(board).strokes).toHaveLength(2);
    expect(board.undo()).toBe(true);
    expect(data(board).strokes).toHaveLength(1);
  });

  it('DAN-03: moving the view does not hold back undo', async () => {
    const board = await twoLines();
    board.input.pointerDown(pointer(10, 10, { button: 1, buttons: 4 }));
    board.input.pointerMove(pointer(30, 30, { buttons: 4 }));
    expect(board.undo()).toBe(true);
    expect(data(board).strokes).toHaveLength(1);
  });
});
