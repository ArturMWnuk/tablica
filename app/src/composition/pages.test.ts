// @vitest-environment happy-dom
// The infinite canvas and the lessons with pages, with the real plugins (OBS-01, OBS-02, P6, P7,
// D5, D16, P30; DAN-01 K1 and DAN-03 for the pages).
import type { BackgroundData } from '@tablica/layer-background';
import fixtureManifest from '@tablica/test-fixture-layer/manifest.json';
import type { FixtureData } from '@tablica/test-fixture-layer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board } from '../lib/core/board';
import { PAGE_FORMATS, PAGE_SIZES, type PageFormat } from '../lib/core/document';
import type { PluginSource } from '../lib/core/plugin-manager';
import { decodeLesson, encodeLesson, LessonFormatError } from '../lib/files/lesson-format';
import { LessonSession } from '../lib/files/session';
import { builtinPlugins, newLessonDocument } from './builtin';
import { click, data, drag, key, path, pointer, useTool } from './drawing-support';
import { attachToBody, createTestBoard, documentOf, layerOf, MemoryPlatform } from './test-support';

const fixtureSource: PluginSource = {
  manifest: fixtureManifest,
  load: () => import('@tablica/test-fixture-layer'),
};
const sources = [...builtinPlugins, fixtureSource];
const VIEW = { width: 1000, height: 700 };

/** happy-dom lays nothing out, so the size of the board is given. */
function sized(root: HTMLElement, { width, height } = VIEW): HTMLElement {
  Object.defineProperty(root, 'clientWidth', { value: width, configurable: true });
  Object.defineProperty(root, 'clientHeight', { value: height, configurable: true });
  return root;
}

async function openBoard(format?: PageFormat, withSources = sources) {
  const board = createTestBoard(withSources, {
    ...documentOf(
      layerOf('layer-background', 'bg'),
      layerOf('test-fixture-layer', 'boxes'),
      layerOf('layer-drawing', 'd'),
    ),
    ...(format ? { pages: { format, items: [{ id: 'p1' }] } } : {}),
  });
  await board.loadLayers();
  const root = sized(attachToBody(board));
  board.showAll();
  useTool(board, 'pen');
  return { board, root };
}

const strokes = (board: Board) => data(board).strokes.length;
const strokesOn = (board: Board, pageId: string) =>
  (board.document.getLayer('d')?.live.of(pageId) as ReturnType<typeof data>).strokes.length;
const draw = (board: Board) => drag(board, path([400, 300], [500, 350]));

async function throughFile(board: Board): Promise<Board> {
  const bytes = encodeLesson({ document: board.serialize(), files: new Map() });
  const copy = createTestBoard(sources);
  await copy.openDocument(decodeLesson(bytes).document);
  return copy;
}

beforeEach(() => {
  document.body.replaceChildren();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('OBS-01: infinite canvas', () => {
  it('OBS-01: the view moves ±1 000 000 px and strokes drawn there keep their place and shape', async () => {
    const { board } = await openBoard();
    const shapes = [0, 1_000_000, -1_000_000].map((distance) => {
      board.camera.set({ x: -distance, y: -distance, zoom: 1 });
      draw(board);
      const { points } = data(board).strokes.at(-1)!;
      expect(points[0]!.slice(0, 2)).toEqual([400 + distance, 300 + distance]);
      return points.map(([x, y]) => [
        Number((x - distance).toFixed(2)),
        Number((y - distance).toFixed(2)),
      ]);
    });
    expect(shapes[1]).toEqual(shapes[0]);
    expect(shapes[2]).toEqual(shapes[0]);
    expect(board.document.getLayer('d')?.status).toBe('ready');
  });

  it('OBS-01: the zoom stays between 10 % and 1000 % (D5)', async () => {
    const { board } = await openBoard();
    const wheel = (deltaY: number) =>
      board.input.wheel({ x: 500, y: 350, deltaX: 0, deltaY, deltaMode: 0, ctrlKey: true });
    for (let n = 0; n < 100; n += 1) wheel(-200);
    expect(board.camera.state.zoom).toBe(10);
    for (let n = 0; n < 200; n += 1) wheel(200);
    expect(board.camera.state.zoom).toBe(0.1);
  });

  it('OBS-01: "100 %" restores the zoom and keeps the middle of the view', async () => {
    const { board } = await openBoard();
    board.camera.set({ x: -300, y: 120, zoom: 2.5 });
    const middle = { x: VIEW.width / 2, y: VIEW.height / 2 };
    const before = board.camera.screenToWorld(middle);
    board.resetZoom();
    expect(board.camera.state.zoom).toBe(1);
    expect(board.camera.screenToWorld(middle)).toEqual(before);
  });

  it('OBS-01: "show all" fits the content of the visible layers in the window', async () => {
    const { board } = await openBoard();
    board.camera.set({ x: 0, y: 0, zoom: 0.1 });
    drag(board, path([100, 100], [900, 600]));
    board.camera.set({ x: -5000, y: 9000, zoom: 4 });
    board.showAll();
    // The stroke spans 8000 × 5000 board pixels.
    const start = board.camera.worldToScreen({ x: 1000, y: 1000 });
    const end = board.camera.worldToScreen({ x: 9000, y: 6000 });
    for (const [near, far, size] of [
      [start.x, end.x, VIEW.width],
      [start.y, end.y, VIEW.height],
    ] as const) {
      expect(near).toBeGreaterThanOrEqual(0);
      expect(far).toBeLessThanOrEqual(size);
      expect((near + far) / 2).toBeCloseTo(size / 2, 1);
    }
    expect(end.x - start.x).toBeGreaterThan(VIEW.width * 0.9);
  });

  it('OBS-01: "show all" does not magnify small content; without any it shows the starting view', async () => {
    const { board } = await openBoard();
    board.camera.set({ x: 77, y: 5, zoom: 3 });
    board.showAll();
    expect(board.camera.state).toEqual({ x: 0, y: 0, zoom: 1 });
    draw(board);
    board.showAll();
    expect(board.camera.state.zoom).toBe(1);
    expect(board.camera.worldToScreen({ x: 450, y: 325 }).x).toBeCloseTo(VIEW.width / 2, 0);
    // A hidden layer shows nothing, so it is left out.
    board.setLayerVisible('d', false);
    board.showAll();
    expect(board.camera.state).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it.each([
    ['content on 16 screens', Array.from({ length: 16 }, (_, screen) => screen)],
    ['two drawings 12 screens apart', [0, 12]],
    ['two drawings 1 000 000 px apart', [0, 1_000_000 / VIEW.height]],
  ])(
    'OBS-01: "show all" goes under the lowest zoom of D5 to show the whole content: %s (P31)',
    async (_, screens) => {
      const { board } = await openBoard();
      for (const screen of screens) {
        board.camera.set({ x: 0, y: -screen * VIEW.height, zoom: 1 });
        draw(board);
      }
      board.showAll();
      expect(board.camera.state.zoom).toBeLessThan(0.1);
      for (const { points } of data(board).strokes) {
        for (const [x, y] of points) {
          const at = board.camera.worldToScreen({ x, y });
          expect(at.x).toBeGreaterThanOrEqual(0);
          expect(at.x).toBeLessThanOrEqual(VIEW.width);
          expect(at.y).toBeGreaterThanOrEqual(0);
          expect(at.y).toBeLessThanOrEqual(VIEW.height);
        }
      }
    },
  );

  it('OBS-01: a view under 10 % is moved as it is, gets no smaller and is magnified without a jump (P31, D5)', async () => {
    const { board } = await openBoard();
    const wheel = (deltaX: number, deltaY: number, ctrlKey: boolean) =>
      board.input.wheel({ x: 500, y: 350, deltaX, deltaY, deltaMode: 0, ctrlKey });
    const small = { x: 40, y: 30, zoom: 0.04 };
    board.camera.set(small);
    wheel(0, 100, false);
    expect(board.camera.state).toMatchObject({ x: 40, zoom: 0.04 });
    expect(board.camera.state.y).not.toBe(30);
    board.camera.set(small);
    wheel(0, 200, true);
    expect(board.camera.state).toEqual(small);
    wheel(0, -10, true);
    const { zoom } = board.camera.state;
    expect(zoom).toBeGreaterThan(0.04);
    expect(zoom).toBeLessThan(0.05);
    // Back in the range of D5, its lower end holds again.
    for (let n = 0; n < 20; n += 1) wheel(0, -200, true);
    expect(board.camera.state.zoom).toBeGreaterThan(0.1);
    for (let n = 0; n < 200; n += 1) wheel(0, 200, true);
    expect(board.camera.state.zoom).toBe(0.1);
  });

  it('OBS-01: a view under 10 % is saved and opened with the lesson (P31, DAN-01)', async () => {
    const { board } = await openBoard();
    draw(board);
    board.camera.set({ x: 0, y: -20 * VIEW.height, zoom: 1 });
    draw(board);
    board.showAll();
    const view = board.camera.state;
    expect(view.zoom).toBeLessThan(0.1);
    const copy = await throughFile(board);
    expect(copy.camera.state).toEqual(view);
  });

  it('OBS-01: an infinite canvas has no pages: page commands and keys do nothing (P6)', async () => {
    const { board, root } = await openBoard();
    expect(board.pages.format).toBeUndefined();
    expect(board.pages.add()).toBeUndefined();
    expect(board.pages.duplicate()).toBeUndefined();
    expect(board.pages.remove()).toBe(false);
    expect(key(board, 'PageDown')).toBe(false);
    expect(board.history.canUndo).toBe(false);
    expect(root.querySelector('.page-outside')).toBeNull();
    expect(board.serialize().pages).toBeUndefined();
  });
});

describe('OBS-02: pages', () => {
  it('OBS-02: pages are 16:9, A4 landscape or A4 portrait (P7)', () => {
    expect(PAGE_FORMATS).toEqual(['16:9', 'a4-landscape', 'a4-portrait']);
    const { width, height } = PAGE_SIZES['16:9'];
    expect(width / height).toBeCloseTo(16 / 9, 10);
    // D14: 1 cm is 37.8 px.
    expect(PAGE_SIZES['a4-landscape'].width / 37.8).toBeCloseTo(29.7, 10);
    expect(PAGE_SIZES['a4-landscape'].height / 37.8).toBeCloseTo(21, 10);
    expect(PAGE_SIZES['a4-portrait'].width / 37.8).toBeCloseTo(21, 10);
    expect(PAGE_SIZES['a4-portrait'].height / 37.8).toBeCloseTo(29.7, 10);
  });

  it('OBS-02: the mode is chosen when the lesson is created', async () => {
    const board = createTestBoard(builtinPlugins, newLessonDocument());
    const session = new LessonSession({
      board,
      platform: new MemoryPlatform(),
      newDocument: newLessonDocument,
      translate: (name) => name,
      autosaveMinutes: null,
    });
    await board.loadLayers();
    expect(board.pages.format).toBeUndefined();
    for (const format of PAGE_FORMATS) {
      expect(await session.newLesson(format)).toBe(true);
      expect(board.pages.format).toBe(format);
      expect(board.pages.ids).toHaveLength(1);
      expect(session.dirty).toBe(false);
    }
    await session.newLesson();
    expect(board.pages.format).toBeUndefined();
    session.dispose();
  });

  it('OBS-02: a new lesson shows the whole page and follows the window until the view is moved', async () => {
    const { board, root } = await openBoard('16:9');
    const fitted = (width: number) => (width - 32) / 1280;
    expect(board.camera.state.zoom).toBeCloseTo(fitted(1000), 10);
    sized(root, { width: 800, height: 700 });
    board.resized();
    expect(board.camera.state.zoom).toBeCloseTo(fitted(800), 10);
    board.camera.panBy(10, 0);
    const moved = board.camera.state;
    sized(root, { width: 600, height: 700 });
    board.resized();
    expect(board.camera.state).toEqual(moved);
  });

  it('OBS-02: PageDown and PageUp and the commands change the page; the ends stop', async () => {
    const { board } = await openBoard('16:9');
    board.pages.add();
    board.pages.add();
    expect(board.pages.index).toBe(2);
    expect(key(board, 'PageDown')).toBe(true);
    expect(board.pages.index).toBe(2);
    key(board, 'PageUp');
    expect(board.pages.index).toBe(1);
    expect(board.pages.previous()).toBe(true);
    expect(board.pages.index).toBe(0);
    expect(board.pages.previous()).toBe(false);
    key(board, 'PageDown');
    expect(board.pages.index).toBe(1);
    expect(board.pages.next()).toBe(true);
    expect(board.pages.index).toBe(2);
  });

  it('OBS-02: every page has its own content; showing a page is not a change of the lesson', async () => {
    const { board } = await openBoard('a4-landscape');
    draw(board);
    const second = board.pages.add()!;
    expect(strokes(board)).toBe(0);
    draw(board);
    draw(board);
    const { revision } = board;
    const steps = board.history.undoCount;
    board.pages.show('p1');
    expect(strokes(board)).toBe(1);
    board.pages.show(second);
    expect(strokes(board)).toBe(2);
    expect(board.revision).toBe(revision);
    expect(board.history.undoCount).toBe(steps);
  });

  it('OBS-02: a page is added right after the current one, also in the middle (D16)', async () => {
    const { board } = await openBoard('16:9');
    const last = board.pages.add()!;
    board.pages.show('p1');
    const middle = board.pages.add()!;
    expect(board.pages.ids).toEqual(['p1', middle, last]);
    expect(board.pages.currentId).toBe(middle);
    board.undo();
    expect(board.pages.ids).toEqual(['p1', last]);
    board.redo();
    expect(board.pages.ids).toEqual(['p1', middle, last]);
  });

  it.each([
    ['a page the lesson does not have', 'bg', 'missing'],
    ['a page, given by a layer with separate data on every page', 'd', 'p1'],
  ])(
    'WAR-12: the page of a command is ignored when it is %s (API 1.6.0)',
    async (_, layerId, named) => {
      const { board } = await openBoard('16:9');
      const second = board.pages.add()!;
      const dataOf = (pageId: string) => board.document.getLayer(layerId)?.live.of(pageId);
      const calls: Array<[string, unknown]> = [];
      board.execute(layerId, {
        page: named,
        apply: (target) => calls.push(['apply', target]),
        revert: (target) => calls.push(['revert', target]),
      });
      // The change is about the page shown now: undo and redo show it and get its data.
      for (const run of [() => board.undo(), () => board.redo()]) {
        board.pages.show('p1');
        expect(run()).toBe(true);
        expect(board.pages.currentId).toBe(second);
      }
      expect(calls.map(([name]) => name)).toEqual(['apply', 'revert', 'apply']);
      for (const [, target] of calls) expect(target).toBe(dataOf(second));
    },
  );

  it('OBS-02: pages are added after the current one, duplicated, moved and removed (D16)', async () => {
    const { board } = await openBoard('16:9');
    draw(board);
    const added = board.pages.add()!;
    board.pages.show('p1');
    const copy = board.pages.duplicate()!;
    expect(board.pages.ids).toEqual(['p1', copy, added]);
    expect(board.pages.currentId).toBe(copy);
    expect(strokes(board)).toBe(1);
    // The copy is independent.
    draw(board);
    expect(strokesOn(board, 'p1')).toBe(1);
    expect(strokesOn(board, copy)).toBe(2);
    expect(board.pages.move(copy, 0)).toBe(true);
    expect(board.pages.ids).toEqual([copy, 'p1', added]);
    expect(board.pages.move(copy, 0)).toBe(false);
    expect(board.pages.remove(copy)).toBe(true);
    expect(board.pages.ids).toEqual(['p1', added]);
    expect(board.pages.currentId).toBe('p1');
    board.pages.remove(added);
    // The last page stays.
    expect(board.pages.canRemove).toBe(false);
    expect(board.pages.remove()).toBe(false);
    expect(board.pages.ids).toEqual(['p1']);
  });

  it('OBS-02: a page with content on a locked layer can be removed and brought back (P30)', async () => {
    const { board } = await openBoard('16:9');
    draw(board);
    board.pages.add();
    board.setLayerLocked('d', true);
    expect(board.pages.remove('p1')).toBe(true);
    expect(board.undo()).toBe(true);
    expect(board.pages.currentId).toBe('p1');
    expect(strokes(board)).toBe(1);
  });

  it('OBS-02: the surroundings of the page are covered; the cover takes no input (P30)', async () => {
    const { board, root } = await openBoard('16:9');
    const cover = root.lastElementChild as HTMLElement;
    expect(cover.className).toBe('page-outside');
    expect(cover.style.pointerEvents).toBe('none');
    board.camera.set({ x: 100, y: 50, zoom: 0.5 });
    expect(cover.style.clipPath).toContain('evenodd');
    // The hole is the page: from (100, 50) to (740, 410).
    expect(cover.style.clipPath).toContain('100.00px 50.00px, 740.00px 50.00px, 740.00px 410.00px');
    await board.addLayer('layer-drawing');
    expect(root.lastElementChild).toBe(cover);
  });

  it('OBS-02: pages do not change while a tool is working (P28)', async () => {
    const { board } = await openBoard('16:9');
    board.pages.add();
    board.input.pointerDown(pointer(400, 300));
    board.input.pointerMove(pointer(450, 320));
    key(board, 'PageUp');
    expect(board.pages.index).toBe(1);
    expect(board.pages.add()).toBeUndefined();
    expect(board.pages.duplicate()).toBeUndefined();
    expect(board.pages.remove()).toBe(false);
    expect(board.pages.move('p1', 1)).toBe(false);
    board.input.pointerUp(pointer(450, 320, { buttons: 0 }));
    expect(strokes(board)).toBe(1);
    key(board, 'PageUp');
    expect(board.pages.index).toBe(0);
  });

  it('OBS-02: a text being typed and a selection stay on their page', async () => {
    const { board, root } = await openBoard('16:9');
    board.pages.add();
    board.pages.show('p1');
    useTool(board, 'text');
    click(board, 400, 300);
    const editor = root.querySelector('textarea')!;
    editor.value = 'Ala';
    editor.dispatchEvent(new Event('input'));
    key(board, 'PageDown');
    expect(root.querySelector('textarea')).toBeNull();
    expect(data(board).texts).toHaveLength(0);
    key(board, 'PageUp');
    expect(data(board).texts.map(({ text }) => text)).toEqual(['Ala']);
    useTool(board, 'select');
    click(board, 405, 305);
    key(board, 'PageDown');
    key(board, 'Delete');
    key(board, 'PageUp');
    key(board, 'Delete');
    expect(data(board).texts).toHaveLength(1);
  });
});

describe('DAN-03: undo of changes of the pages', () => {
  it('DAN-03: adding, duplicating, moving and removing a page are undone and redone', async () => {
    const { board } = await openBoard('16:9');
    draw(board);
    const added = board.pages.add()!;
    board.pages.show('p1');
    const copy = board.pages.duplicate()!;
    draw(board);
    board.pages.move(copy, 2);
    board.pages.remove(copy);
    const steps = [
      { ids: ['p1', added, copy], shown: copy },
      { ids: ['p1', copy, added], shown: copy },
      { ids: ['p1', copy, added], shown: copy },
      { ids: ['p1', added], shown: 'p1' },
      { ids: ['p1'], shown: 'p1' },
    ];
    for (const { ids, shown } of steps) {
      expect(board.undo()).toBe(true);
      expect(board.pages.ids).toEqual(ids);
      expect(board.pages.currentId).toBe(shown);
    }
    expect(strokes(board)).toBe(1);
    for (let n = 0; n < 4; n += 1) board.redo();
    expect(board.pages.ids).toEqual(['p1', added, copy]);
    expect(strokesOn(board, copy)).toBe(2);
    board.redo();
    expect(board.pages.ids).toEqual(['p1', added]);
  });

  it('DAN-03: undo of a change on another page shows that page', async () => {
    const { board } = await openBoard('16:9');
    const second = board.pages.add()!;
    board.pages.show('p1');
    draw(board);
    board.pages.show(second);
    board.undo();
    expect(board.pages.currentId).toBe('p1');
    expect(strokes(board)).toBe(0);
    board.pages.show(second);
    board.redo();
    expect(board.pages.currentId).toBe('p1');
    expect(strokes(board)).toBe(1);
  });

  it('DAN-03: a text being typed is the first thing undone, also after a change elsewhere', async () => {
    const { board, root } = await openBoard('16:9');
    draw(board);
    const second = board.pages.add()!;
    useTool(board, 'text');
    click(board, 400, 300);
    const editor = root.querySelector('textarea')!;
    editor.value = 'Ola';
    editor.dispatchEvent(new Event('input'));
    // The next step is the addition of the page, but the text comes first.
    board.undo();
    expect(board.pages.currentId).toBe(second);
    expect(data(board).texts).toHaveLength(0);
    board.redo();
    expect(data(board).texts).toHaveLength(1);
  });
});

describe('DAN-01: pages in the lesson file', () => {
  it('DAN-01: pages, their content, order and the page shown survive saving and opening', async () => {
    const { board } = await openBoard('a4-portrait');
    draw(board);
    const second = board.pages.add()!;
    draw(board);
    draw(board);
    const third = board.pages.add()!;
    board.pages.move(third, 0);
    board.pages.show(second);
    board.camera.set({ x: 12, y: 34, zoom: 1.5 });
    const copy = await throughFile(board);
    expect(copy.pages.format).toBe('a4-portrait');
    expect(copy.pages.ids).toEqual([third, 'p1', second]);
    expect(copy.pages.currentId).toBe(second);
    expect(copy.camera.state).toEqual({ x: 12, y: 34, zoom: 1.5 });
    for (const id of copy.pages.ids) {
      expect(copy.document.getLayer('d')?.live.of(id)).toEqual(
        board.document.getLayer('d')?.live.of(id),
      );
    }
    expect(copy.serialize()).toEqual(board.serialize());
  });

  it('DAN-01: a removed page is not written to the file', async () => {
    const { board } = await openBoard('16:9');
    draw(board);
    board.pages.add();
    board.pages.remove('p1');
    expect(JSON.stringify(board.serialize())).not.toContain('p1');
    // It is still there for undo.
    board.undo();
    expect(strokesOn(board, 'p1')).toBe(1);
  });

  it('DAN-01: pages of a layer without its plugin are kept, also when copied', async () => {
    const { board } = await openBoard('16:9');
    const boxes = board.document.getLayer('boxes')!;
    (boxes.live.of('p1') as FixtureData).boxes.push({ id: 'b', x: 1, y: 2, size: 20 });
    const saved = board.serialize();
    const without = createTestBoard(builtinPlugins, saved);
    await without.loadLayers();
    expect(without.document.getLayer('boxes')?.status).toBe('missing');
    const copyId = without.pages.duplicate()!;
    const again = createTestBoard(sources, without.serialize());
    await again.loadLayers();
    const live = again.document.getLayer('boxes')!.live;
    expect(live.of('p1')).toEqual({ boxes: [{ id: 'b', x: 1, y: 2, size: 20 }] });
    expect(live.of(copyId)).toEqual(live.of('p1'));
  });

  it('DAN-01: a layer that breaks keeps the data of all its pages', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { board } = await openBoard('16:9');
    draw(board);
    const second = board.pages.add()!;
    draw(board);
    board.breakPlugin('layer-drawing', new Error('test'));
    const copy = await throughFile(board);
    expect(strokesOn(copy, 'p1')).toBe(1);
    expect(strokesOn(copy, second)).toBe(1);
  });

  it('DAN-01: damaged information about the pages gives a message, not a crash', async () => {
    const { board } = await openBoard('16:9');
    const good = board.serialize();
    const [page] = good.pages!.items;
    const damaged = [
      { ...good.pages!, items: [] },
      { ...good.pages!, items: [page!, page!] },
      { ...good.pages!, format: 'square' as PageFormat },
      { ...good.pages!, items: [{ id: 'other' }] },
    ];
    for (const pages of damaged) {
      const bytes = encodeLesson({ document: { ...good, pages }, files: new Map() });
      expect(() => decodeLesson(bytes)).toThrow(LessonFormatError);
    }
    const unsafe = { ...good, pages: { ...good.pages!, items: [{ id: '../evil' }] } };
    const bytes = encodeLesson({ document: unsafe, files: new Map() });
    expect(() => decodeLesson(bytes)).toThrow(LessonFormatError);
  });
});

describe('WAR-12: plugins and the pages', () => {
  it('WAR-12: a plugin written for API 1.0 has its own data on every page without any change', async () => {
    expect(fixtureManifest.apiVersion).toBe('1.0.0');
    const { board } = await openBoard('16:9');
    const boxes = () => (board.document.getLayer('boxes')?.data as FixtureData).boxes;
    board.tools.setActive('test-fixture-layer/box');
    click(board, 300, 300);
    expect(boxes()).toHaveLength(1);
    board.pages.add();
    expect(boxes()).toHaveLength(0);
    click(board, 300, 300);
    click(board, 400, 300);
    board.pages.show('p1');
    expect(boxes()).toHaveLength(1);
    board.pages.duplicate();
    expect(boxes()).toHaveLength(1);
  });
});

describe('WAR-06: layers stay separate on the pages', () => {
  it('WAR-06: drawing, pages and undo leave the data of the background unchanged', async () => {
    const { board } = await openBoard('16:9');
    const background = () => board.document.getLayer('bg')?.data as BackgroundData;
    const before = structuredClone(background());
    draw(board);
    board.pages.add();
    draw(board);
    board.undo();
    board.pages.remove();
    expect(background()).toEqual(before);
  });
});
