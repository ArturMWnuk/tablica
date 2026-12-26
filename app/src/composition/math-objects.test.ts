// @vitest-environment happy-dom
// Coordinate systems (RYS-10) and number lines (RYS-11) through the input pipeline and the panels:
// inserting, editing, marking points and intervals, selecting (RYS-14 K4), saving and undo.
import type { AxesElement, NumberLineElement } from '@tablica/layer-drawing';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Board } from '../lib/core/board';
import {
  click,
  CM,
  data,
  drag,
  drawingBoard,
  fill,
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

function axes(board: Board): AxesElement {
  const element = data(board).objects.at(-1);
  if (element?.kind !== 'axes') throw new Error('No coordinate system');
  return element;
}

function line(board: Board): NumberLineElement {
  const element = data(board).objects.at(-1);
  if (element?.kind !== 'number-line') throw new Error('No number line');
  return element;
}

/** Board position of a value of the line drawn on the board (labels are at least 14 px inside). */
function at(board: Board, value: number): Place {
  const { x, y, width, min, max } = line(board);
  return [x + 14 + ((value - min) / (max - min)) * (width - 38), y + 26];
}

beforeEach(() => {
  wait(10_000);
  document.body.replaceChildren();
});

describe('RYS-10: coordinate system', () => {
  it('RYS-10: a click inserts both axes with the default range −10…10, one undo step', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    expect(axes(board)).toMatchObject({
      xMin: -10,
      xMax: 10,
      yMin: -10,
      yMax: 10,
      grid: false,
      labelX: 'x',
      labelY: 'y',
      width: 12 * CM,
      height: 12 * CM,
    });
    expect(axes(board).x + axes(board).width / 2).toBeCloseTo(400, 1);
    expect(board.history.entries).toHaveLength(1);
    board.undo();
    expect(data(board).objects).toEqual([]);
  });

  it('RYS-10: the panel sets the range, the grid and the labels of the next one', async () => {
    const board = await drawingBoard();
    const element = panel(board, 'axes');
    fill(element, 'drawing-axes-xmin', '-2,5');
    fill(element, 'drawing-axes-xmax', '4');
    fill(element, 'drawing-axes-label-x', 't [s]');
    find<HTMLInputElement>(element, '[data-testid="drawing-axes-grid"]').click();
    useTool(board, 'axes');
    click(board, 400, 300);
    expect(axes(board)).toMatchObject({ xMin: -2.5, xMax: 4, grid: true, labelX: 't [s]' });
  });

  it('RYS-10: the panel edits the selected one, every change one undo step', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    const inserted = axes(board);
    const element = panel(board, 'axes');
    fill(element, 'drawing-axes-ymax', '20');
    fill(element, 'drawing-axes-label-y', 'v [m/s]');
    find<HTMLInputElement>(element, '[data-testid="drawing-axes-grid"]').click();
    expect(data(board).objects).toHaveLength(1);
    expect(axes(board)).toEqual({ ...inserted, yMax: 20, labelY: 'v [m/s]', grid: true });
    expect(board.history.entries).toHaveLength(4);
    for (let step = 0; step < 3; step += 1) board.undo();
    expect(axes(board)).toEqual(inserted);
    // The panel follows the undone object.
    expect(find<HTMLInputElement>(element, '[data-testid="drawing-axes-ymax"]').value).toBe('10');
  });

  it('RYS-10: a range that makes no sense changes nothing and is marked', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    const inserted = axes(board);
    const element = panel(board, 'axes');
    for (const value of ['20', 'abc', '']) {
      const input = fill(element, 'drawing-axes-xmin', value);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(axes(board)).toBe(inserted);
    }
    // Both ends are read together, so the order of typing does not matter.
    fill(element, 'drawing-axes-xmin', '20');
    fill(element, 'drawing-axes-xmax', '30');
    expect(axes(board)).toMatchObject({ xMin: 20, xMax: 30 });
  });

  it('RYS-14: a coordinate system is selected, moved, scaled and deleted', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    const inserted = axes(board);
    useTool(board, 'select');
    // A press on an axis moves it (the origin lies near the middle).
    const cross: Place = [inserted.x + 60, inserted.y + 20 + (inserted.height - 44) / 2];
    drag(board, path(cross, [cross[0] + 50, cross[1] - 30]));
    expect(axes(board)).toMatchObject({
      id: inserted.id,
      x: Math.round((inserted.x + 50) * 100) / 100,
      y: Math.round((inserted.y - 30) * 100) / 100,
      width: inserted.width,
    });
    const { x, y, width, height } = axes(board);
    drag(board, path([x + width, y + height], [x + width * 1.5, y + height * 2]));
    expect(axes(board).width).toBeCloseTo(width * 1.5, 1);
    expect(axes(board).height).toBeCloseTo(height * 2, 1);
    // Shift keeps the proportions.
    const large = axes(board);
    drag(
      board,
      [
        [large.x + large.width, large.y + large.height],
        [large.x + large.width / 2, large.y + large.height / 2],
      ],
      { shiftKey: true },
    );
    expect(axes(board).width / axes(board).height).toBeCloseTo(large.width / large.height, 2);
    key(board, 'Backspace');
    expect(data(board).objects).toEqual([]);
    for (let step = 0; step < 4; step += 1) board.undo();
    expect(data(board).objects).toEqual([inserted]);
  });

  it('RYS-14: a rectangle drawn between the axes selects what is drawn there, not the axes', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    useTool(board, 'pen');
    drag(board, path([430, 200], [460, 220]));
    useTool(board, 'select');
    drag(board, [
      [420, 190],
      [480, 240],
    ]);
    key(board, 'Delete');
    expect(data(board).strokes).toEqual([]);
    expect(data(board).objects).toHaveLength(1);
  });

  it('RYS-10: a click on an existing one selects it instead of inserting another', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    const { x, y, height } = axes(board);
    useTool(board, 'pen');
    useTool(board, 'axes');
    click(board, x + 60, y + 20 + (height - 44) / 2);
    expect(data(board).objects).toHaveLength(1);
    fill(panel(board, 'axes'), 'drawing-axes-xmax', '5');
    expect(axes(board).xMax).toBe(5);
  });
});

describe('RYS-11: number line', () => {
  async function withLine(): Promise<Board> {
    const board = await drawingBoard();
    useTool(board, 'number-line');
    click(board, 400, 300);
    return board;
  }

  it('RYS-11: range and tick step are set in the panel, before and after inserting', async () => {
    const board = await drawingBoard();
    const element = panel(board, 'number-line');
    fill(element, 'drawing-line-max', '5');
    fill(element, 'drawing-line-step', '0,5');
    useTool(board, 'number-line');
    click(board, 400, 300);
    expect(line(board)).toMatchObject({ min: -10, max: 5, step: 0.5, marks: [] });
    fill(element, 'drawing-line-min', '0');
    expect(line(board)).toMatchObject({ min: 0, max: 5, step: 0.5 });
    // A step of zero or a scale with too many lines is refused.
    for (const step of ['0', '-1', '0.0001']) {
      expect(fill(element, 'drawing-line-step', step).getAttribute('aria-invalid')).toBe('true');
    }
    expect(line(board).step).toBe(0.5);
    board.undo();
    expect(line(board).min).toBe(-10);
  });

  it('RYS-11: a click marks a point and a drag an interval with chosen ends (D15)', async () => {
    const board = await withLine();
    // 5 px beside the value 3: the mark snaps to the scale line.
    const [x, y] = at(board, 3);
    click(board, x + 5, y);
    expect(line(board).marks).toMatchObject([{ from: 3, to: 3, fromClosed: true, toClosed: true }]);
    const element = panel(board, 'number-line');
    find<HTMLButtonElement>(element, '[data-testid="drawing-line-left"]').click();
    // Dragged from right to left: the left end is the open one all the same.
    drag(board, path(at(board, 7), at(board, -4)));
    expect(line(board).marks[1]).toMatchObject({
      from: -4,
      to: 7,
      fromClosed: false,
      toClosed: true,
    });
    expect(data(board).objects).toHaveLength(1);
    expect(board.history.entries).toHaveLength(3);
    expect(element.querySelectorAll('[data-testid="drawing-line-marks"] li')).toHaveLength(2);
    board.undo();
    expect(line(board).marks).toHaveLength(1);
  });

  it('RYS-11: marks are typed in the panel, listed and removed', async () => {
    const board = await withLine();
    const element = panel(board, 'number-line');
    const add = find<HTMLButtonElement>(element, '[data-testid="drawing-line-add"]');
    const type = (from: string, to: string) => {
      find<HTMLInputElement>(element, '[data-testid="drawing-line-from"]').value = from;
      find<HTMLInputElement>(element, '[data-testid="drawing-line-to"]').value = to;
      add.click();
    };
    type('-1,25', '2.5');
    type('4', '');
    // Out of the range: nothing is added.
    type('4', '40');
    expect(line(board).marks).toMatchObject([
      { from: -1.25, to: 2.5 },
      { from: 4, to: 4 },
    ]);
    const items = [...element.querySelectorAll('[data-testid="drawing-line-marks"] li')];
    expect(items).toHaveLength(2);
    items[0]?.querySelector('button')?.click();
    expect(line(board).marks).toMatchObject([{ from: 4, to: 4 }]);
    // Without a selected line there is nothing to mark.
    useTool(board, 'pen');
    expect(add.disabled).toBe(true);
  });

  it('RYS-11: a cancelled drag marks nothing', async () => {
    const board = await withLine();
    board.input.pointerDown(pointer(...at(board, 1)));
    board.input.pointerMove(pointer(...at(board, 5)));
    board.input.pointerCancel(pointer(...at(board, 5)));
    expect(line(board).marks).toEqual([]);
    expect(board.history.entries).toHaveLength(1);
  });

  it('RYS-11, RYS-14: Delete while an interval is dragged does nothing; the interval is one step', async () => {
    const board = await withLine();
    const remove = find<HTMLButtonElement>(panel(board, 'selection'), 'button');
    board.input.pointerDown(pointer(...at(board, 1)));
    board.input.pointerMove(pointer(...at(board, 5)));
    key(board, 'Delete');
    key(board, 'Backspace');
    remove.click();
    expect(data(board).objects).toHaveLength(1);
    expect(board.history.entries).toHaveLength(1);
    board.input.pointerUp(pointer(...at(board, 5), { buttons: 0 }));
    expect(line(board).marks).toMatchObject([{ from: 1, to: 5 }]);
    expect(board.history.entries).toHaveLength(2);
    board.undo();
    expect(line(board).marks).toEqual([]);
    // After the drag, also a cancelled one, Delete works again.
    board.input.pointerDown(pointer(...at(board, 1)));
    board.input.pointerCancel(pointer(...at(board, 5)));
    key(board, 'Delete');
    expect(data(board).objects).toEqual([]);
  });

  it('RYS-14: a number line is selected, moved, scaled and deleted', async () => {
    const board = await withLine();
    const inserted = line(board);
    useTool(board, 'select');
    const [x, y] = at(board, 0);
    drag(board, path([x, y], [x + 40, y + 60]));
    expect(line(board)).toMatchObject({ id: inserted.id, y: inserted.y + 60 });
    const moved = line(board);
    drag(board, path([moved.x + moved.width, moved.y], [moved.x + moved.width * 2, moved.y]));
    expect(line(board).width).toBeCloseTo(moved.width * 2, 1);
    expect(line(board).y).toBe(moved.y);
    key(board, 'Delete');
    expect(data(board).objects).toEqual([]);
    for (let step = 0; step < 3; step += 1) board.undo();
    expect(data(board).objects).toEqual([inserted]);
  });
});

describe('DAN-01: mathematical objects in the lesson file', () => {
  it('RYS-10, RYS-11: both kinds are saved and read back unchanged', async () => {
    const board = await drawingBoard();
    fill(panel(board, 'axes'), 'drawing-axes-label-x', 'czas „t”');
    useTool(board, 'axes');
    click(board, 400, 300);
    useTool(board, 'number-line');
    click(board, 400, 700);
    drag(board, path(at(board, -3), at(board, 2)));
    const copy = await saveAndRead(board);
    expect(data(copy)).toEqual(data(board));
    expect(copy.serialize()).toEqual(board.serialize());
  });

  it('DAN-01: damaged shapes and objects are left out, the rest of the layer is read', async () => {
    const board = await drawingBoard();
    useTool(board, 'axes');
    click(board, 400, 300);
    const document = board.serialize();
    const layer = document.layers.find(({ id }) => id === 'd');
    const stored = layer?.data as { objects: unknown[]; shapes: unknown[] };
    stored.objects.push({ ...axes(board), id: 'bad', xMin: 5, xMax: 5 }, null, { kind: 'cone' });
    stored.shapes.push({ id: 's', kind: 'rect', points: [[0, 0]], color: '#000000', width: 2 }, 7);
    await board.openDocument(document);
    expect(data(board).objects).toHaveLength(1);
    expect(data(board).shapes).toEqual([]);
    expect(board.document.getLayer('d')?.status).toBe('ready');
  });
});
