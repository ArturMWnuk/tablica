// Helpers for tests that use the drawing layer through the input pipeline (not shipped: imported
// only by tests).
import type { DrawingData } from '@tablica/layer-drawing';
import type { Board } from '../lib/core/board';
import type { InputPointerEvent } from '../lib/core/input-router';
import { decodeLesson, encodeLesson } from '../lib/files/lesson-format';
import { builtinPlugins, configureBuiltinInput } from './builtin';
import { attachToBody, createTestBoard, documentOf, layerOf } from './test-support';

export type Place = readonly [x: number, y: number];

/** D14: 1 cm on the board at zoom 100 %. */
export const CM = 37.8;

let time = 100_000;

/** Moves the clock of the pointer events on (e.g. past the palm rejection window). */
export function wait(ms: number): void {
  time += ms;
}

export function pointer(
  x: number,
  y: number,
  extra: Partial<InputPointerEvent> = {},
): InputPointerEvent {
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
export function drag(
  board: Board,
  points: readonly Place[],
  extra: Partial<InputPointerEvent> = {},
): void {
  const [first = [0, 0], ...rest] = points;
  board.input.pointerDown(pointer(first[0], first[1], extra));
  for (const [x, y] of rest) board.input.pointerMove(pointer(x, y, extra));
  const last = points.at(-1) ?? first;
  board.input.pointerUp(pointer(last[0], last[1], { ...extra, buttons: 0 }));
}

export function click(
  board: Board,
  x: number,
  y: number,
  extra: Partial<InputPointerEvent> = {},
): void {
  drag(board, [[x, y]], extra);
}

/** Points of a straight movement in equal steps. */
export function path(from: Place, to: Place, steps = 10): Place[] {
  return Array.from({ length: steps + 1 }, (_, index) => [
    from[0] + ((to[0] - from[0]) * index) / steps,
    from[1] + ((to[1] - from[1]) * index) / steps,
  ]);
}

export function key(board: Board, name: string, ctrlKey = false): boolean {
  return board.handleKey({ key: name, ctrlKey, altKey: false, shiftKey: false, metaKey: false });
}

export function useTool(board: Board, id: string): void {
  board.tools.setActive(`layer-drawing/${id}`);
}

/** A board with the built-in layers; the drawing layer has the identifier `d`. */
export async function drawingBoard(): Promise<Board> {
  const board = createTestBoard(
    builtinPlugins,
    documentOf(layerOf('layer-background', 'bg'), layerOf('layer-drawing', 'd')),
  );
  await board.loadLayers();
  attachToBody(board);
  configureBuiltinInput(board);
  return board;
}

export function data(board: Board, id = 'd'): DrawingData {
  return board.document.getLayer(id)?.data as DrawingData;
}

export function panel(board: Board, id: string): HTMLElement {
  const element = document.createElement('div');
  document.body.append(element);
  board.mountPanel(`layer-drawing/${id}`, element);
  return element;
}

export function find<T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`No element ${selector}`);
  return element;
}

/** Types a value into a field of a panel and leaves it. */
export function fill(root: ParentNode, testId: string, value: string): HTMLInputElement {
  const input = find<HTMLInputElement>(root, `[data-testid="${testId}"]`);
  input.value = value;
  input.dispatchEvent(new Event('change'));
  return input;
}

/** Saves the lesson to the bytes of a file and opens it on another board. */
export async function saveAndRead(board: Board): Promise<Board> {
  const bytes = encodeLesson({ document: board.serialize(), files: new Map() });
  const copy = createTestBoard(builtinPlugins, decodeLesson(bytes).document);
  await copy.loadLayers();
  return copy;
}
