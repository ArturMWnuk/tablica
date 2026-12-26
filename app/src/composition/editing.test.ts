// @vitest-environment happy-dom
// Editing of the drawing layer through the input pipeline with the real plugins: erasers
// (RYS-03, RYS-04), laser (RYS-12), text (RYS-13), selection (RYS-14), isolation of layers
// (WAR-06 K1, P16), the eraser end of the pen (WEJ-05 K3, P18 a) and the tools on a locked layer
// (WAR-03 K1). Every new kind of element is saved, read back and undone (step 1.5 rule).
import type { DrawingData, Stroke, TextElement } from '@tablica/layer-drawing';
import { defineLayerPlugin, type LayerHandle, type ToolDefinition } from '@tablica/plugin-api';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board } from '../lib/core/board';
import type { InputPointerEvent } from '../lib/core/input-router';
import { decodeLesson, encodeLesson } from '../lib/files/lesson-format';
import { builtinPlugins, configureBuiltinInput, DEFAULT_TOOL, PEN_ERASER_TOOL } from './builtin';
import { attachToBody, createTestBoard, documentOf, layerOf } from './test-support';

const TOOL = {
  pen: 'layer-drawing/pen',
  highlighter: 'layer-drawing/highlighter',
  eraser: 'layer-drawing/eraser',
  select: 'layer-drawing/select',
  lasso: 'layer-drawing/lasso',
  text: 'layer-drawing/text',
  laser: 'layer-drawing/laser',
} as const;

let time = 100_000;

function mouse(x: number, y: number, extra: Partial<InputPointerEvent> = {}): InputPointerEvent {
  time += 5;
  return {
    pointerId: 1,
    pointerType: 'mouse',
    x,
    y,
    pressure: 0.5,
    tiltX: 0,
    tiltY: 0,
    buttons: 1,
    button: 0,
    timeStamp: time,
    coalesced: [],
    predicted: [],
    ...extra,
  };
}

/** Drags the mouse through the points (screen coordinates of the board). */
function drag(
  board: Board,
  points: ReadonlyArray<readonly [number, number]>,
  extra: Partial<InputPointerEvent> = {},
): void {
  const [first = [0, 0], ...rest] = points;
  board.input.pointerDown(mouse(first[0], first[1], extra));
  for (const [x, y] of rest) board.input.pointerMove(mouse(x, y, extra));
  const last = points.at(-1) ?? first;
  board.input.pointerUp(mouse(last[0], last[1], { ...extra, buttons: 0 }));
}

function click(board: Board, x: number, y: number, extra: Partial<InputPointerEvent> = {}) {
  drag(board, [[x, y]], extra);
}

function key(board: Board, name: string): boolean {
  return board.handleKey({
    key: name,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
  });
}

async function editingBoard(): Promise<Board> {
  const board = createTestBoard(
    builtinPlugins,
    documentOf(
      layerOf('layer-background', 'bg'),
      layerOf('layer-media', 'media'),
      layerOf('layer-drawing', 'd'),
    ),
  );
  await board.loadLayers();
  attachToBody(board);
  configureBuiltinInput(board);
  return board;
}

function data(board: Board, id = 'd'): DrawingData {
  return board.document.getLayer(id)?.data as DrawingData;
}

/** Draws a straight pen stroke and returns it. */
function penLine(board: Board, from: [number, number], to: [number, number]): Stroke {
  board.tools.setActive(TOOL.pen);
  const steps = 10;
  drag(
    board,
    Array.from({ length: steps + 1 }, (_, index) => [
      from[0] + ((to[0] - from[0]) * index) / steps,
      from[1] + ((to[1] - from[1]) * index) / steps,
    ]),
  );
  const stroke = data(board).strokes.at(-1);
  if (!stroke) throw new Error('No stroke drawn');
  return stroke;
}

function editor(): HTMLTextAreaElement | null {
  return document.querySelector<HTMLTextAreaElement>('[data-testid="drawing-text-editor"]');
}

/** Types a text in the open editor and ends the editing with Escape. */
function typeText(value: string): void {
  const field = editor();
  if (!field) throw new Error('No text editor');
  field.value = value;
  field.dispatchEvent(new Event('input'));
  field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
}

function writeText(board: Board, x: number, y: number, value: string): TextElement {
  board.tools.setActive(TOOL.text);
  click(board, x, y);
  typeText(value);
  const text = data(board).texts.at(-1);
  if (!text) throw new Error('No text written');
  return text;
}

function panel(board: Board, id: string): HTMLElement {
  const element = document.createElement('div');
  document.body.append(element);
  board.mountPanel(`layer-drawing/${id}`, element);
  return element;
}

function setEraser(board: Board, mode: 'stroke' | 'fragment', size?: number): void {
  const element = panel(board, 'eraser');
  element.querySelector<HTMLButtonElement>(`[data-mode="${mode}"]`)?.click();
  if (size !== undefined)
    element.querySelector<HTMLButtonElement>(`[data-size="${size}"]`)?.click();
  element.remove();
}

beforeEach(() => {
  time += 10_000;
  document.body.replaceChildren();
});

describe('RYS-03: eraser of whole strokes', () => {
  it('RYS-03: touching a stroke removes the whole stroke; hit tolerance 8 screen pixels', async () => {
    const board = await editingBoard();
    const kept = penLine(board, [10, 10], [200, 10]);
    const touched = penLine(board, [10, 100], [200, 100]);
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'stroke');
    // Pen width 4 at nominal pressure: half width 2 + 8 px tolerance.
    click(board, 100, 100 + 10.5);
    expect(data(board).strokes).toHaveLength(2);
    click(board, 100, 100 + 9.5);
    expect(data(board).strokes).toEqual([kept]);
    expect(data(board).strokes).not.toContain(touched);
  });

  it('RYS-03: the tolerance stays 8 screen pixels at another zoom', async () => {
    const board = await editingBoard();
    board.camera.set({ x: 0, y: 0, zoom: 2 });
    penLine(board, [20, 200], [400, 200]);
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'stroke');
    // At zoom 2 the half width (2 board px) is 4 screen px: 4 + 8 = 12 screen px.
    click(board, 200, 200 + 12.5);
    expect(data(board).strokes).toHaveLength(1);
    click(board, 200, 200 + 11.5);
    expect(data(board).strokes).toHaveLength(0);
  });

  it('RYS-03: one drag across many strokes is one undo step', async () => {
    const board = await editingBoard();
    const strokes = [30, 60, 90].map((x) => penLine(board, [x, 10], [x, 200]));
    const steps = board.history.entries.length;
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'stroke');
    drag(board, [
      [0, 100],
      [40, 100],
      [80, 100],
      [120, 100],
    ]);
    expect(data(board).strokes).toEqual([]);
    expect(board.history.entries.length).toBe(steps + 1);
    expect(board.undo()).toBe(true);
    expect(data(board).strokes).toEqual(strokes);
    expect(board.redo()).toBe(true);
    expect(data(board).strokes).toEqual([]);
  });

  it('RYS-03: the eraser does not touch texts', async () => {
    const board = await editingBoard();
    writeText(board, 50, 50, 'Ala');
    board.tools.setActive(TOOL.eraser);
    drag(board, [
      [40, 60],
      [120, 60],
    ]);
    expect(data(board).texts).toHaveLength(1);
    expect(board.history.entries).toHaveLength(1);
  });
});

describe('RYS-04: eraser of fragments', () => {
  it('RYS-04: the eraser cuts out the part under it; the rest become independent strokes', async () => {
    const board = await editingBoard();
    const original = penLine(board, [0, 100], [300, 100]);
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'fragment', 32);
    drag(board, [
      [150, 60],
      [150, 140],
    ]);
    const pieces = data(board).strokes;
    expect(pieces).toHaveLength(2);
    expect(pieces.map(({ id }) => id)).not.toContain(original.id);
    expect(new Set(pieces.map(({ id }) => id)).size).toBe(2);
    const [left, right] = pieces;
    // Radius 16 + half width 2.
    expect(Math.max(...(left?.points.map(([x]) => x) ?? []))).toBeLessThan(132);
    expect(Math.min(...(right?.points.map(([x]) => x) ?? []))).toBeGreaterThan(168);
    expect(left).toMatchObject({ tool: 'pen', color: original.color, width: original.width });
    // The pieces are strokes of their own: the whole-stroke eraser removes only one of them.
    setEraser(board, 'stroke');
    click(board, 20, 100);
    expect(data(board).strokes).toEqual([right]);
  });

  it('RYS-04: at least 3 ready eraser sizes; undo brings back the original stroke', async () => {
    const board = await editingBoard();
    const element = panel(board, 'eraser');
    expect(
      element.querySelectorAll('[data-testid="drawing-eraser-size"]').length,
    ).toBeGreaterThanOrEqual(3);
    // Texts of the panel come from the plugin catalog (UI-01).
    expect(element.querySelector('[data-mode="fragment"]')?.textContent).toBe('Part');
    element.remove();
    const original = penLine(board, [0, 100], [300, 100]);
    const before = board.serialize();
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'fragment', 16);
    drag(board, [
      [100, 80],
      [100, 120],
      [200, 120],
      [200, 80],
    ]);
    expect(data(board).strokes.length).toBeGreaterThan(1);
    expect(board.undo()).toBe(true);
    expect(data(board).strokes).toEqual([original]);
    expect(board.serialize()).toEqual(before);
  });
});

describe('RYS-12: laser pointer', () => {
  it('RYS-12: the laser leaves no trace in the document or in the history', async () => {
    const board = await editingBoard();
    penLine(board, [0, 0], [50, 50]);
    const before = board.serialize();
    const steps = board.history.entries.length;
    board.tools.setActive(TOOL.laser);
    drag(board, [
      [10, 10],
      [100, 100],
      [200, 50],
    ]);
    expect(board.serialize()).toEqual(before);
    expect(board.history.entries.length).toBe(steps);
    // The trail is painted on its own canvas of the layer.
    expect(document.querySelector('canvas.drawing-laser')).not.toBeNull();
  });

  const press = (board: Board) =>
    board.dispatchPointer({
      phase: 'down',
      world: { x: 10, y: 10 },
      screen: { x: 10, y: 10 },
      pointerType: 'mouse',
      pressure: 0.5,
      tilt: 0,
      buttons: 1,
      predicted: [],
      shiftKey: false,
    });

  it('RYS-12: the laser works on a locked layer and changes nothing; not on a hidden one', async () => {
    const board = await editingBoard();
    penLine(board, [0, 0], [50, 50]);
    board.tools.setActive(TOOL.laser);
    board.setLayerLocked('d', true);
    const before = JSON.stringify(board.serialize());
    const steps = board.history.entries.length;
    expect(press(board)).toBe(true);
    drag(board, [
      [10, 10],
      [100, 100],
    ]);
    expect(JSON.stringify(board.serialize())).toBe(before);
    expect(board.history.entries.length).toBe(steps);
    board.setLayerVisible('d', false);
    expect(press(board)).toBe(false);
    board.setLayerLocked('d', false);
    expect(press(board)).toBe(false);
  });

  it('WAR-03: the laser is the only drawing tool that gets events on a locked layer', async () => {
    const board = await editingBoard();
    board.setLayerLocked('d', true);
    const working = board.tools.list().filter(({ key: tool }) => {
      board.tools.setActive(tool);
      return press(board);
    });
    expect(working.map(({ key: tool }) => tool)).toEqual([TOOL.laser]);
  });

  it('WAR-03: a command of a read-only tool is ignored on a locked layer', async () => {
    const apply = vi.fn();
    const onPointer = vi.fn<ToolDefinition<null>['onPointer']>((_event, layer) =>
      layer.execute({ apply, revert: () => undefined }),
    );
    const plugin = defineLayerPlugin<null>({
      schemaVersion: 1,
      createData: () => null,
      serialize: () => null,
      deserialize: () => null,
      activate: (context) =>
        context.registerTool({ id: 'viewer', labelKey: 'viewer', readOnly: true, onPointer }),
      mountLayer: () => ({ render: () => undefined }),
    });
    const manifest = {
      id: 'viewer',
      version: '1.0.0',
      apiVersion: '1.3.0',
      translations: { pl: { name: 'V', description: 'V.' }, en: { name: 'V', description: 'V.' } },
    };
    const board = createTestBoard(
      [{ manifest, load: () => Promise.resolve({ default: plugin }) }],
      documentOf(layerOf('viewer', 'v')),
    );
    await board.loadLayers();
    board.tools.setActive('viewer/viewer');
    board.setLayerLocked('v', true);
    expect(press(board)).toBe(true);
    expect(onPointer).toHaveBeenCalledTimes(1);
    expect(apply).not.toHaveBeenCalled();
    expect(board.history.canUndo).toBe(false);
  });
});

describe('RYS-13: text', () => {
  it('RYS-13: a click creates a text field; Polish letters are kept; one undo step', async () => {
    const board = await editingBoard();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    expect(field).not.toBeNull();
    expect(document.activeElement).toBe(field);
    expect(field?.getAttribute('aria-label')).toBe('Text on the board');
    typeText('Zażółć gęślą jaźń\nŹDŹBŁO');
    expect(editor()).toBeNull();
    expect(data(board).texts).toEqual([
      expect.objectContaining({ x: 40, y: 60, text: 'Zażółć gęślą jaźń\nŹDŹBŁO' }),
    ]);
    expect(board.history.entries).toHaveLength(1);
    board.undo();
    expect(data(board).texts).toEqual([]);
    board.redo();
    expect(data(board).texts).toHaveLength(1);
  });

  it('RYS-13: an empty field leaves nothing; a click elsewhere ends the editing', async () => {
    const board = await editingBoard();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    typeText('   ');
    expect(data(board).texts).toEqual([]);
    expect(board.history.canUndo).toBe(false);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = 'Tekst';
    field.dispatchEvent(new Event('input'));
    // The press that ends the editing does not open a new field.
    click(board, 300, 300);
    expect(editor()).toBeNull();
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Tekst']);
  });

  it('RYS-13: font size, colour, bold and italic from the panel', async () => {
    const board = await editingBoard();
    const element = panel(board, 'text');
    element
      .querySelector<HTMLButtonElement>('[data-testid="drawing-text-size-preset"][data-size="48"]')
      ?.click();
    element
      .querySelector<HTMLButtonElement>('[data-testid="drawing-text-swatch"][data-color="#e53935"]')
      ?.click();
    element.querySelector<HTMLButtonElement>('[data-testid="drawing-text-bold"]')?.click();
    element.querySelector<HTMLButtonElement>('[data-testid="drawing-text-italic"]')?.click();
    expect(
      element.querySelector('[data-testid="drawing-text-bold"]')?.getAttribute('aria-pressed'),
    ).toBe('true');
    writeText(board, 10, 10, 'Duży');
    const size = element.querySelector<HTMLInputElement>('[data-testid="drawing-text-size"]');
    if (!size) throw new Error('No size field');
    size.value = '20';
    size.dispatchEvent(new Event('change'));
    element.querySelector<HTMLButtonElement>('[data-testid="drawing-text-bold"]')?.click();
    writeText(board, 10, 100, 'Mały');
    expect(
      data(board).texts.map(({ text, size: px, color, bold, italic }) => ({
        text,
        px,
        color,
        bold,
        italic,
      })),
    ).toEqual([
      { text: 'Duży', px: 48, color: '#e53935', bold: true, italic: true },
      { text: 'Mały', px: 20, color: '#e53935', bold: false, italic: true },
    ]);
  });

  it('RYS-13: a click with the text tool and a double click with the selection open a text again', async () => {
    const board = await editingBoard();
    const written = writeText(board, 40, 40, 'Pierwszy');
    // Text tool: a click on the text opens it with its content.
    click(board, 45, 50);
    expect(editor()?.value).toBe('Pierwszy');
    typeText('Poprawiony');
    expect(data(board).texts).toEqual([
      expect.objectContaining({ id: written.id, text: 'Poprawiony' }),
    ]);
    // Selection tool: a double click opens it.
    board.tools.setActive(TOOL.select);
    click(board, 45, 50);
    expect(editor()).toBeNull();
    click(board, 45, 50);
    expect(editor()?.value).toBe('Poprawiony');
    typeText('Trzeci');
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Trzeci']);
    // Each editing is one undo step.
    board.undo();
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Poprawiony']);
    board.undo();
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Pierwszy']);
    // Clearing a text removes it.
    board.tools.setActive(TOOL.text);
    click(board, 45, 50);
    typeText('');
    expect(data(board).texts).toEqual([]);
  });

  it('RYS-13: switching to another tool stores the text being typed', async () => {
    const board = await editingBoard();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = 'Przerwany';
    board.tools.setActive(TOOL.pen);
    expect(editor()).toBeNull();
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Przerwany']);
  });

  it('RYS-13: texts are saved in the lesson file and read back (round trip)', async () => {
    const board = await editingBoard();
    penLine(board, [0, 0], [30, 30]);
    writeText(board, 10, 20, 'Zażółć\ngęślą');
    const bytes = encodeLesson({ document: board.serialize(), files: new Map() });
    const reopened = createTestBoard(builtinPlugins);
    await reopened.openDocument(decodeLesson(bytes).document);
    expect(reopened.document.getLayer('d')?.data).toEqual(data(board));
    expect(reopened.serialize().layers).toEqual(board.serialize().layers);
  });

  it('RYS-13: a drawing layer of format 2 (strokes only) opens with its strokes and no texts', async () => {
    const stroke = { id: 's', tool: 'pen', color: '#000000', width: 4, points: [[1, 2, 0.5, 0]] };
    const board = createTestBoard(
      builtinPlugins,
      documentOf({
        ...layerOf('layer-drawing', 'd'),
        schemaVersion: 2,
        data: { strokes: [stroke] },
      }),
    );
    await board.loadLayers();
    expect(data(board)).toEqual({ objects: [], shapes: [], strokes: [stroke], texts: [] });
    expect(board.serialize().layers[0]?.schemaVersion).toBe(4);
  });
});

describe('RYS-14: selection and editing', () => {
  it('RYS-14: click selects, Shift adds, Delete removes as one undo step', async () => {
    const board = await editingBoard();
    const a = penLine(board, [10, 10], [100, 10]);
    const b = penLine(board, [10, 100], [100, 100]);
    const text = writeText(board, 10, 200, 'Ala');
    board.tools.setActive(TOOL.select);
    click(board, 50, 10);
    click(board, 20, 210, { shiftKey: true });
    const steps = board.history.entries.length;
    expect(key(board, 'Delete')).toBe(true);
    expect(data(board).strokes).toEqual([b]);
    expect(data(board).texts).toEqual([]);
    expect(board.history.entries.length).toBe(steps + 1);
    board.undo();
    expect(data(board).strokes).toEqual([a, b]);
    expect(data(board).texts).toEqual([text]);
    // A click on an empty place ends the selection: Backspace removes nothing.
    click(board, 50, 10);
    click(board, 400, 400);
    key(board, 'Backspace');
    expect(data(board).strokes).toHaveLength(2);
  });

  it('RYS-14: the rectangle and the lasso select the elements inside; Shift adds', async () => {
    const board = await editingBoard();
    const a = penLine(board, [10, 10], [50, 10]);
    const b = penLine(board, [100, 10], [150, 10]);
    const c = penLine(board, [10, 200], [50, 250]);
    board.tools.setActive(TOOL.select);
    drag(board, [
      [0, 0],
      [60, 30],
    ]);
    drag(
      board,
      [
        [90, 0],
        [160, 30],
      ],
      { shiftKey: true },
    );
    panel(board, 'selection')
      .querySelector<HTMLButtonElement>('[data-testid="drawing-delete-selection"]')
      ?.click();
    expect(data(board).strokes).toEqual([c]);
    board.undo();
    expect(data(board).strokes).toEqual([a, b, c]);
    board.tools.setActive(TOOL.lasso);
    drag(board, [
      [0, 190],
      [70, 190],
      [70, 260],
      [0, 260],
    ]);
    key(board, 'Delete');
    expect(data(board).strokes).toEqual([a, b]);
  });

  it('RYS-14: dragging moves the selection; one undo step; texts move too', async () => {
    const board = await editingBoard();
    const stroke = penLine(board, [10, 10], [100, 10]);
    const text = writeText(board, 10, 100, 'Ala');
    board.tools.setActive(TOOL.select);
    drag(board, [
      [0, 0],
      [300, 200],
    ]);
    const steps = board.history.entries.length;
    drag(board, [
      [50, 10],
      [60, 30],
      [80, 60],
    ]);
    expect(board.history.entries.length).toBe(steps + 1);
    const [moved] = data(board).strokes;
    expect(moved?.id).toBe(stroke.id);
    expect(moved?.points[0]?.slice(0, 2)).toEqual([40, 60]);
    expect(data(board).texts[0]).toMatchObject({ id: text.id, x: 40, y: 150 });
    board.undo();
    expect(data(board).strokes).toEqual([stroke]);
    expect(data(board).texts).toEqual([text]);
  });

  it('RYS-14: a corner handle scales the selection; Shift keeps proportions', async () => {
    const board = await editingBoard();
    const stroke = penLine(board, [100, 100], [200, 150]);
    board.tools.setActive(TOOL.select);
    click(board, 150, 125);
    // Bounds (half width 2): 98,98 – 202,152; drag the bottom-right handle.
    drag(board, [
      [202, 152],
      [306, 179],
    ]);
    const [scaled] = data(board).strokes;
    expect(scaled?.id).toBe(stroke.id);
    // Anchor: the opposite corner 98,98; factors 2 and 1.5.
    expect(scaled?.points[0]?.slice(0, 2)).toEqual([102, 101]);
    expect(scaled?.points.at(-1)?.slice(0, 2)).toEqual([302, 176]);
    board.undo();
    expect(data(board).strokes).toEqual([stroke]);
    drag(
      board,
      [
        [202, 152],
        [306, 160],
      ],
      { shiftKey: true },
    );
    const [proportional] = data(board).strokes;
    expect(proportional?.points.at(-1)?.slice(0, 2)).toEqual([302, 202]);
  });

  it('RYS-14: switching to another tool ends the selection', async () => {
    const board = await editingBoard();
    penLine(board, [10, 10], [100, 10]);
    board.tools.setActive(TOOL.select);
    click(board, 50, 10);
    board.tools.setActive(TOOL.pen);
    key(board, 'Delete');
    expect(data(board).strokes).toHaveLength(1);
  });
});

describe('WAR-06: erasers and selection do not change other layers (K1, P16)', () => {
  it('WAR-06: both erasers and every selection operation leave background and media unchanged', async () => {
    const board = await editingBoard();
    const layers = (id: string) => board.serialize().layers.find((layer) => layer.id === id);
    const before = { bg: layers('bg'), media: layers('media') };
    expect(before.bg?.data).not.toBeUndefined();
    penLine(board, [0, 50], [300, 50]);
    penLine(board, [0, 150], [300, 150]);
    writeText(board, 20, 250, 'Ala');
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'fragment', 32);
    drag(board, [
      [150, 0],
      [150, 100],
    ]);
    setEraser(board, 'stroke');
    click(board, 10, 150);
    board.tools.setActive(TOOL.select);
    drag(board, [
      [0, 0],
      [400, 400],
    ]);
    drag(board, [
      [20, 50],
      [40, 70],
    ]);
    board.tools.setActive(TOOL.lasso);
    drag(board, [
      [0, 0],
      [500, 0],
      [500, 500],
      [0, 500],
    ]);
    key(board, 'Delete');
    expect(data(board)).toEqual({ objects: [], shapes: [], strokes: [], texts: [] });
    for (const id of ['bg', 'media'] as const) {
      expect(JSON.stringify(layers(id))).toBe(JSON.stringify(before[id]));
    }
    while (board.undo()) {
      for (const id of ['bg', 'media'] as const) {
        expect(JSON.stringify(layers(id))).toBe(JSON.stringify(before[id]));
      }
    }
  });
});

describe('WEJ-05: eraser end of the pen (K3, P18 a)', () => {
  function pen(x: number, y: number, buttons: number): InputPointerEvent {
    return {
      ...mouse(x, y),
      pointerId: 9,
      pointerType: 'pen',
      pressure: buttons ? 0.6 : 0,
      buttons,
    };
  }

  it('WEJ-05: the composition root points the eraser end at the eraser of the drawing layer', async () => {
    const board = await editingBoard();
    expect(board.input.eraserTool).toBe(PEN_ERASER_TOOL);
    expect(board.tools.get(PEN_ERASER_TOOL)?.definition.labelKey).toBe('tool.eraser');
  });

  it('WEJ-05: the eraser end erases a stroke, as one undo step, and gives the pen back', async () => {
    const board = await editingBoard();
    const kept = penLine(board, [10, 10], [200, 10]);
    penLine(board, [10, 100], [200, 100]);
    board.tools.setActive(DEFAULT_TOOL);
    const steps = board.history.entries.length;
    board.input.pointerDown(pen(100, 80, 32));
    expect(board.tools.active?.key).toBe(PEN_ERASER_TOOL);
    board.input.pointerMove(pen(100, 120, 32));
    board.input.pointerUp(pen(100, 120, 0));
    expect(data(board).strokes).toEqual([kept]);
    expect(board.history.entries.length).toBe(steps + 1);
    expect(board.tools.active?.key).toBe(DEFAULT_TOOL);
    // The pen tip draws again.
    board.input.pointerDown(pen(10, 300, 1));
    board.input.pointerMove(pen(50, 300, 1));
    board.input.pointerUp(pen(50, 300, 0));
    expect(data(board).strokes).toHaveLength(2);
  });
});

describe('WAR-03: the new tools on a locked layer (K1)', () => {
  it.each([TOOL.eraser, TOOL.select, TOOL.lasso, TOOL.text, TOOL.laser])(
    'WAR-03: %s does not change a locked layer and records nothing',
    async (tool) => {
      const board = await editingBoard();
      penLine(board, [10, 10], [200, 10]);
      writeText(board, 20, 100, 'Ala');
      board.tools.setActive(TOOL.select);
      click(board, 100, 10);
      board.tools.setActive(tool);
      board.setLayerLocked('d', true);
      const before = JSON.stringify(board.serialize());
      const steps = board.history.entries.length;
      drag(board, [
        [0, 0],
        [100, 10],
        [300, 300],
      ]);
      click(board, 25, 110);
      key(board, 'Delete');
      expect(editor()).toBeNull();
      expect(JSON.stringify(board.serialize())).toBe(before);
      expect(board.history.entries.length).toBe(steps);
    },
  );

  it('WAR-03: a selection made before locking cannot be deleted or moved', async () => {
    const board = await editingBoard();
    penLine(board, [10, 10], [200, 10]);
    board.tools.setActive(TOOL.select);
    click(board, 100, 10);
    board.setLayerLocked('d', true);
    const before = JSON.stringify(board.serialize());
    key(board, 'Delete');
    expect(JSON.stringify(board.serialize())).toBe(before);
    board.setLayerLocked('d', false);
    board.setLayerVisible('d', false);
    key(board, 'Delete');
    expect(data(board).strokes).toHaveLength(1);
    expect(board.history.entries).toHaveLength(1);
  });
});

describe('WAR-06: tools work only on the active layer of their type (K2, 1.6-poprawka)', () => {
  async function twoDrawingLayers(): Promise<Board> {
    const board = createTestBoard(
      builtinPlugins,
      documentOf(layerOf('layer-drawing', 'd1'), layerOf('layer-drawing', 'd2')),
    );
    await board.loadLayers();
    attachToBody(board);
    configureBuiltinInput(board);
    board.document.setActiveLayer('d1');
    return board;
  }

  it('WAR-06: a selection on a layer that is no longer active is not deleted', async () => {
    const board = await twoDrawingLayers();
    board.tools.setActive(TOOL.pen);
    drag(board, [
      [10, 10],
      [100, 10],
    ]);
    const before = JSON.stringify(board.serialize());
    board.tools.setActive(TOOL.select);
    click(board, 50, 10);
    board.document.setActiveLayer('d2');
    expect(key(board, 'Delete')).toBe(true);
    panel(board, 'selection')
      .querySelector<HTMLButtonElement>('[data-testid="drawing-delete-selection"]')
      ?.click();
    expect(JSON.stringify(board.serialize())).toBe(before);
    expect(data(board, 'd1').strokes).toHaveLength(1);
    // Back on the first layer, the old selection is gone: nothing is deleted without a new one.
    board.document.setActiveLayer('d1');
    key(board, 'Delete');
    expect(data(board, 'd1').strokes).toHaveLength(1);
  });

  it('WAR-06: a text being typed is stored on its own layer when another layer becomes active', async () => {
    const board = await twoDrawingLayers();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = 'Na pierwszej';
    board.document.setActiveLayer('d2');
    expect(editor()).toBeNull();
    expect(data(board, 'd1').texts.map(({ text }) => text)).toEqual(['Na pierwszej']);
    expect(data(board, 'd2').texts).toEqual([]);
  });

  it.each(['lock', 'hide'] as const)(
    'RYS-13: a text being typed is kept when the layer is going to %s',
    async (change) => {
      const board = await editingBoard();
      board.tools.setActive(TOOL.text);
      click(board, 40, 60);
      const field = editor();
      if (!field) throw new Error('No editor');
      field.value = 'Zachowany';
      if (change === 'lock') board.setLayerLocked('d', true);
      else board.setLayerVisible('d', false);
      expect(editor()).toBeNull();
      expect(data(board).texts.map(({ text }) => text)).toEqual(['Zachowany']);
    },
  );

  it('WAR-06: the deactivate hook runs on a tool change, a change of the active layer, lock and hide', async () => {
    const deactivate = vi.fn();
    const tool: ToolDefinition<null> = {
      id: 'probe',
      labelKey: 'probe',
      onPointer: () => undefined,
      deactivate,
    };
    const plugin = defineLayerPlugin<null>({
      schemaVersion: 1,
      createData: () => null,
      serialize: () => null,
      deserialize: () => null,
      activate: (context) => context.registerTool(tool),
      mountLayer: () => ({ render: () => undefined }),
    });
    const manifest = {
      id: 'probe',
      version: '1.0.0',
      apiVersion: '1.2.0',
      translations: { pl: { name: 'P', description: 'P.' }, en: { name: 'P', description: 'P.' } },
    };
    const board = createTestBoard(
      [...builtinPlugins, { manifest, load: () => Promise.resolve({ default: plugin }) }],
      documentOf(layerOf('probe', 'p1'), layerOf('probe', 'p2'), layerOf('layer-drawing', 'd')),
    );
    await board.loadLayers();
    board.document.setActiveLayer('p1');
    board.tools.setActive('probe/probe');
    // Activating a layer of another type does not change the layer of the tool.
    board.document.setActiveLayer('d');
    expect(deactivate).not.toHaveBeenCalled();
    board.document.setActiveLayer('p2');
    expect(deactivate).toHaveBeenCalledTimes(1);
    // Locking or hiding another layer of the type does not stop the tool.
    board.setLayerLocked('p1', true);
    expect(deactivate).toHaveBeenCalledTimes(1);
    board.setLayerLocked('p2', true);
    expect(deactivate).toHaveBeenCalledTimes(2);
    board.setLayerLocked('p2', false);
    board.setLayerVisible('p2', false);
    expect(deactivate).toHaveBeenCalledTimes(3);
    board.tools.setActive(TOOL.pen);
    expect(deactivate).toHaveBeenCalledTimes(4);
  });

  it('WAR-06: an error in deactivate marks the plugin as broken; the program keeps working', async () => {
    const plugin = defineLayerPlugin<null>({
      schemaVersion: 1,
      createData: () => null,
      serialize: () => null,
      deserialize: () => null,
      activate: (context) =>
        context.registerTool({
          id: 'faulty',
          labelKey: 'faulty',
          onPointer: () => undefined,
          deactivate: () => {
            throw new Error('deactivate failed');
          },
        }),
      mountLayer: () => ({ render: () => undefined }),
    });
    const manifest = {
      id: 'faulty',
      version: '1.0.0',
      apiVersion: '1.2.0',
      translations: { pl: { name: 'F', description: 'F.' }, en: { name: 'F', description: 'F.' } },
    };
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const board = createTestBoard(
      [...builtinPlugins, { manifest, load: () => Promise.resolve({ default: plugin }) }],
      documentOf(layerOf('faulty', 'f'), layerOf('layer-drawing', 'd')),
    );
    await board.loadLayers();
    attachToBody(board);
    board.tools.setActive('faulty/faulty');
    board.tools.setActive(TOOL.pen);
    expect(board.plugins.get('faulty')?.state).toBe('broken');
    expect(board.document.getLayer('f')?.status).toBe('broken');
    expect(board.notices.list.map(({ key: name }) => name)).toContain('notice.pluginFailed');
    expect(board.tools.active?.key).toBe(TOOL.pen);
    drag(board, [
      [0, 0],
      [20, 20],
    ]);
    expect(data(board).strokes).toHaveLength(1);
    vi.restoreAllMocks();
  });
});

describe('RYS-03, RYS-14: tolerance from the drawn outline (1.6-poprawka)', () => {
  it('RYS-03: a stroke drawn with full pressure is hit 8 px from its visible edge', async () => {
    const board = await editingBoard();
    board.tools.setActive(TOOL.pen);
    const pen = (x: number, y: number, buttons = 1): InputPointerEvent => ({
      ...mouse(x, y),
      pointerId: 4,
      pointerType: 'pen',
      pressure: buttons ? 1 : 0,
      buttons,
    });
    board.input.pointerDown(pen(10, 100));
    board.input.pointerMove(pen(200, 100));
    board.input.pointerUp(pen(200, 100, 0));
    // Width 4 at pressure 1: factor 1.6, half width 3.2; 3.2 + 8 = 11.2.
    board.tools.setActive(TOOL.eraser);
    click(board, 100, 100 + 11.5);
    expect(data(board).strokes).toHaveLength(1);
    click(board, 100, 100 + 11);
    expect(data(board).strokes).toHaveLength(0);
  });
});

describe('WAR-06: scaling a selection leaves background and media unchanged (K1)', () => {
  it('WAR-06: scaling with a corner handle does not change other layers', async () => {
    const board = await editingBoard();
    const layers = (id: string) =>
      JSON.stringify(board.serialize().layers.find((l) => l.id === id));
    const before = { bg: layers('bg'), media: layers('media') };
    penLine(board, [100, 100], [200, 150]);
    board.tools.setActive(TOOL.select);
    click(board, 150, 125);
    drag(board, [
      [202, 152],
      [306, 179],
    ]);
    expect(data(board).strokes[0]?.points.at(-1)?.slice(0, 2)).toEqual([302, 176]);
    expect({ bg: layers('bg'), media: layers('media') }).toEqual(before);
    board.undo();
    expect({ bg: layers('bg'), media: layers('media') }).toEqual(before);
  });
});

describe('WAR-06: a new lesson and changes of layers end the work of the tool (1.6-poprawka-2)', () => {
  it('WAR-06: a selection does not survive opening a lesson with the same layer identifiers', async () => {
    const board = await editingBoard();
    penLine(board, [10, 10], [100, 10]);
    penLine(board, [10, 100], [100, 100]);
    const saved = board.serialize();
    board.tools.setActive(TOOL.select);
    click(board, 50, 10);
    await board.openDocument(structuredClone(saved));
    const before = JSON.stringify(board.serialize());
    key(board, 'Delete');
    panel(board, 'selection')
      .querySelector<HTMLButtonElement>('[data-testid="drawing-delete-selection"]')
      ?.click();
    expect(JSON.stringify(board.serialize())).toBe(before);
    expect(data(board).strokes).toHaveLength(2);
    expect(board.history.canUndo).toBe(false);
  });

  it('WAR-06: a text being typed ends when another lesson is opened; nothing reaches the new one', async () => {
    const board = await editingBoard();
    const saved = board.serialize();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = 'Stara lekcja';
    await board.openDocument(structuredClone(saved));
    expect(editor()).toBeNull();
    expect(data(board).texts).toEqual([]);
    expect(board.history.canUndo).toBe(false);
  });

  it('WAR-06: a layer handle kept from a replaced lesson changes nothing', async () => {
    let handle: { execute: (command: unknown) => void } | undefined;
    const tool: ToolDefinition<null> = {
      id: 'keeper',
      labelKey: 'keeper',
      onPointer: (_event, layer) => {
        handle = layer as never;
      },
    };
    const plugin = defineLayerPlugin<null>({
      schemaVersion: 1,
      createData: () => null,
      serialize: () => null,
      deserialize: () => null,
      activate: (context) => context.registerTool(tool),
      mountLayer: () => ({ render: () => undefined }),
    });
    const manifest = {
      id: 'keeper',
      version: '1.0.0',
      apiVersion: '1.2.0',
      translations: { pl: { name: 'K', description: 'K.' }, en: { name: 'K', description: 'K.' } },
    };
    const lesson = documentOf(layerOf('keeper', 'k'));
    const board = createTestBoard(
      [{ manifest, load: () => Promise.resolve({ default: plugin }) }],
      structuredClone(lesson),
    );
    await board.loadLayers();
    board.tools.setActive('keeper/keeper');
    board.dispatchPointer({
      phase: 'down',
      world: { x: 0, y: 0 },
      screen: { x: 0, y: 0 },
      pointerType: 'mouse',
      pressure: 0.5,
      tilt: 0,
      buttons: 1,
      predicted: [],
      shiftKey: false,
    });
    await board.openDocument(structuredClone(lesson));
    const apply = vi.fn();
    handle?.execute({ apply, revert: () => undefined });
    expect(apply).not.toHaveBeenCalled();
    expect(board.history.canUndo).toBe(false);
  });

  it('RYS-13: a text being typed is undone before the layer added after it', async () => {
    const board = await editingBoard();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = 'Przed warstwą';
    const added = await board.addLayer('layer-drawing');
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Przed warstwą']);
    // The newest step is the addition: undo removes the layer first, then the text.
    board.undo();
    expect(board.document.getLayer(added)).toBeUndefined();
    expect(data(board).texts).toHaveLength(1);
    board.undo();
    expect(data(board).texts).toEqual([]);
  });

  it('RYS-13: a text being typed on a removed layer comes back when the removal is undone', async () => {
    const board = await editingBoard();
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = 'Na usuniętej';
    expect(board.removeLayer('d')).toBe(true);
    expect(editor()).toBeNull();
    board.undo();
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Na usuniętej']);
  });
});

describe('RYS-13, DAN-03: undo and redo that take away the layer being typed on (1.6-poprawka-6)', () => {
  /** Opens a text field on the active drawing layer and types, without ending the editing. */
  function typing(board: Board, value: string): void {
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    const field = editor();
    if (!field) throw new Error('No editor');
    field.value = value;
  }

  const textsOf = (board: Board, id: string) => data(board, id).texts.map(({ text }) => text);

  it('RYS-13: undo takes the text typed on an added layer first, then the layer', async () => {
    const board = await editingBoard();
    const added = await board.addLayer('layer-drawing');
    typing(board, 'Na nowej');
    expect(board.undo()).toBe(true);
    expect(editor()).toBeNull();
    expect(board.document.getLayer(added)).toBeDefined();
    expect(textsOf(board, added)).toEqual([]);
    // Redo brings the text back; it is not lost.
    expect(board.redo()).toBe(true);
    expect(textsOf(board, added)).toEqual(['Na nowej']);
    board.undo();
    expect(board.undo()).toBe(true);
    expect(board.document.getLayer(added)).toBeUndefined();
    // The whole way forward: the layer and then its text.
    board.redo();
    board.redo();
    expect(textsOf(board, added)).toEqual(['Na nowej']);
  });

  it('RYS-13: redo of a removal keeps the layer with the text typed on it', async () => {
    const board = await editingBoard();
    expect(board.removeLayer('d')).toBe(true);
    board.undo();
    typing(board, 'Po cofnięciu');
    // The stored text is a new change, so there is nothing left to redo (DAN-03).
    expect(board.redo()).toBe(false);
    expect(editor()).toBeNull();
    expect(textsOf(board, 'd')).toEqual(['Po cofnięciu']);
    expect(board.history.canRedo).toBe(false);
    board.undo();
    expect(textsOf(board, 'd')).toEqual([]);
  });

  it('DAN-03: with nothing typed, undo and redo change the layers in one step', async () => {
    const board = await editingBoard();
    const added = await board.addLayer('layer-drawing');
    typing(board, '');
    expect(board.undo()).toBe(true);
    expect(editor()).toBeNull();
    expect(board.document.getLayer(added)).toBeUndefined();
    board.redo();
    expect(board.document.getLayer(added)).toBeDefined();
    expect(board.removeLayer(added)).toBe(true);
    board.undo();
    typing(board, '');
    expect(board.redo()).toBe(true);
    expect(board.document.getLayer(added)).toBeUndefined();
  });

  it('DAN-03: undoing the addition of another layer does not end the typing', async () => {
    const board = await editingBoard();
    const media = await board.addLayer('layer-media');
    typing(board, 'Dalej piszę');
    expect(board.undo()).toBe(true);
    expect(board.document.getLayer(media)).toBeUndefined();
    expect(editor()?.value).toBe('Dalej piszę');
    expect(textsOf(board, 'd')).toEqual([]);
  });

  it('WAR-12: a command from deactivate is stored when undo or redo takes the layer away', async () => {
    let layer: LayerHandle<string[]> | undefined;
    const plugin = defineLayerPlugin<string[]>({
      schemaVersion: 1,
      createData: () => [],
      serialize: (list) => [...list],
      deserialize: (json) => json as string[],
      activate: (context) =>
        context.registerTool<string[]>({
          id: 'probe',
          labelKey: 'probe',
          onPointer: (_event, handle) => {
            layer = handle;
          },
          deactivate: () => {
            layer?.execute({
              apply: (list) => void list.push('done'),
              revert: (list) => void list.pop(),
            });
            layer = undefined;
          },
        }),
      mountLayer: () => ({ render: () => undefined }),
    });
    const manifest = {
      id: 'probe',
      version: '1.0.0',
      apiVersion: '1.2.0',
      translations: { pl: { name: 'P', description: 'P.' }, en: { name: 'P', description: 'P.' } },
    };
    const board = createTestBoard(
      [...builtinPlugins, { manifest, load: () => Promise.resolve({ default: plugin }) }],
      documentOf(layerOf('probe', 'p'), layerOf('layer-drawing', 'd')),
    );
    await board.loadLayers();
    attachToBody(board);
    board.tools.setActive('probe/probe');
    const added = await board.addLayer('probe');
    const stored = () => board.document.getLayer(added)?.data;
    click(board, 10, 10);
    board.undo();
    expect(stored()).toEqual([]);
    board.redo();
    expect(stored()).toEqual(['done']);
    expect(board.removeLayer(added)).toBe(true);
    board.undo();
    board.document.setActiveLayer(added);
    click(board, 10, 10);
    board.redo();
    expect(stored()).toEqual(['done', 'done']);
  });
});

describe('RYS-13, DAN-03: undo of a text that is open for editing (1.6-poprawka-7)', () => {
  /** Opens the text written at (40, 60) again and types, without ending the editing. */
  function retyping(board: Board, value: string): void {
    board.tools.setActive(TOOL.text);
    click(board, 45, 70);
    const field = editor();
    if (!field?.value) throw new Error('The text did not open');
    field.value = value;
  }

  function endEditing(): void {
    editor()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(editor()).toBeNull();
  }

  const textsOf = (board: Board, id = 'd') => data(board, id).texts.map(({ text }) => text);

  it('RYS-13: a changed text is stored as a new one when undo took it away while editing', async () => {
    const board = await editingBoard();
    writeText(board, 40, 60, 'Stary');
    retyping(board, 'Stary i nowy');
    expect(board.undo()).toBe(true);
    expect(textsOf(board)).toEqual([]);
    expect(editor()?.value).toBe('Stary i nowy');
    endEditing();
    expect(data(board).texts).toEqual([
      expect.objectContaining({ x: 40, y: 60, text: 'Stary i nowy' }),
    ]);
    // Storing it is a new change: nothing is left to redo, and one undo takes the whole text.
    expect(board.history.canRedo).toBe(false);
    board.undo();
    expect(textsOf(board)).toEqual([]);
    expect(board.history.canUndo).toBe(false);
    board.redo();
    expect(textsOf(board)).toEqual(['Stary i nowy']);
  });

  it('RYS-13: on an added layer undo takes the changed text first, then the layer', async () => {
    const board = await editingBoard();
    const added = await board.addLayer('layer-drawing');
    board.tools.setActive(TOOL.text);
    click(board, 40, 60);
    typeText('Stary');
    retyping(board, 'Stary i nowy');
    board.undo();
    expect(textsOf(board, added)).toEqual([]);
    // The next step takes the layer away, so the text is stored and undone first.
    expect(board.undo()).toBe(true);
    expect(editor()).toBeNull();
    expect(board.document.getLayer(added)).toBeDefined();
    expect(textsOf(board, added)).toEqual([]);
    board.redo();
    expect(textsOf(board, added)).toEqual(['Stary i nowy']);
    board.undo();
    expect(board.undo()).toBe(true);
    expect(board.document.getLayer(added)).toBeUndefined();
    board.redo();
    board.redo();
    expect(textsOf(board, added)).toEqual(['Stary i nowy']);
  });

  it('RYS-13: a changed text is stored when redo removed it while editing', async () => {
    const board = await editingBoard();
    writeText(board, 40, 60, 'Stary');
    retyping(board, '');
    endEditing();
    expect(textsOf(board)).toEqual([]);
    board.undo();
    retyping(board, 'Stary i nowy');
    expect(board.redo()).toBe(true);
    expect(textsOf(board)).toEqual([]);
    endEditing();
    expect(textsOf(board)).toEqual(['Stary i nowy']);
  });

  it.each(['Stary', ''])(
    'DAN-03: an unchanged text or an empty field (%j) stores nothing, so the undo holds',
    async (value) => {
      const board = await editingBoard();
      writeText(board, 40, 60, 'Stary');
      retyping(board, value);
      board.undo();
      endEditing();
      expect(textsOf(board)).toEqual([]);
      expect(board.redo()).toBe(true);
      expect(textsOf(board)).toEqual(['Stary']);
      // On an added layer the second undo takes the layer at once.
      const added = await board.addLayer('layer-drawing');
      board.tools.setActive(TOOL.text);
      click(board, 40, 60);
      typeText('Stary');
      retyping(board, value);
      board.undo();
      expect(board.undo()).toBe(true);
      expect(board.document.getLayer(added)).toBeUndefined();
      expect(textsOf(board)).toEqual(['Stary']);
    },
  );

  it('RYS-13: undo of an earlier correction does not duplicate the text being edited', async () => {
    const board = await editingBoard();
    const { id } = writeText(board, 40, 60, 'Pierwszy');
    retyping(board, 'Drugi');
    endEditing();
    retyping(board, 'Trzeci');
    board.undo();
    expect(textsOf(board)).toEqual(['Pierwszy']);
    endEditing();
    expect(data(board).texts).toEqual([expect.objectContaining({ id, text: 'Trzeci' })]);
    board.undo();
    expect(textsOf(board)).toEqual(['Pierwszy']);
  });
});

describe('RYS-04, RYS-14: tolerance from the drawn outline at full pressure (1.6-poprawka-2)', () => {
  function pressedLine(board: Board): void {
    board.tools.setActive(TOOL.pen);
    const pen = (x: number, y: number, buttons = 1): InputPointerEvent => ({
      ...mouse(x, y),
      pointerId: 4,
      pointerType: 'pen',
      pressure: buttons ? 1 : 0,
      buttons,
    });
    board.input.pointerDown(pen(10, 100));
    board.input.pointerMove(pen(200, 100));
    board.input.pointerUp(pen(200, 100, 0));
  }

  it('RYS-14: a click selects a stroke drawn with full pressure 8 px from its visible edge', async () => {
    const board = await editingBoard();
    pressedLine(board);
    board.tools.setActive(TOOL.select);
    // Half width at pressure 1: 4 × 1.6 / 2 = 3.2; 3.2 + 8 = 11.2.
    click(board, 100, 100 + 11.5);
    expect(key(board, 'Delete')).toBe(true);
    expect(data(board).strokes).toHaveLength(1);
    click(board, 100, 100 + 11);
    key(board, 'Delete');
    expect(data(board).strokes).toHaveLength(0);
  });

  it('RYS-04: the fragment eraser reaches a stroke drawn with full pressure from its visible edge', async () => {
    const board = await editingBoard();
    pressedLine(board);
    board.tools.setActive(TOOL.eraser);
    setEraser(board, 'fragment', 8);
    // Eraser radius 4 + half width 3.2 = 7.2 from the centre line.
    drag(board, [
      [100, 100 + 7.5],
      [110, 100 + 7.5],
    ]);
    expect(data(board).strokes).toHaveLength(1);
    expect(board.history.entries).toHaveLength(1);
    drag(board, [
      [100, 100 + 7],
      [110, 100 + 7],
    ]);
    expect(data(board).strokes).toHaveLength(2);
  });
});
