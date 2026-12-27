// @vitest-environment happy-dom
// The background layer on the board: its panel, undo, the lesson file and embedded images
// (TLO-01, TLO-04–TLO-08, D16; DAN-01 K1, DAN-03, WAR-06 K1).
import type { Background, BackgroundData } from '@tablica/layer-background';
import { strToU8 } from 'fflate';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AssetStore } from '../lib/core/assets';
import type { Board } from '../lib/core/board';
import type { PageFormat } from '../lib/core/document';
import { decodeLesson, encodeLesson } from '../lib/files/lesson-format';
import { builtinPlugins } from './builtin';
import { data, drag, fill, find, path, useTool } from './drawing-support';
import { attachToBody, createTestBoard, documentOf, layerOf } from './test-support';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 4, 5, 6]);
const SVG = strToU8('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="8"/>');

/** happy-dom decodes no images: every address but those listed as damaged loads as 320 × 200. */
class FakeImage extends EventTarget {
  static damaged = false;
  /** Set to hold the loading until it is called. */
  static finish: (() => void) | undefined;
  static slow = false;
  naturalWidth = 320;
  naturalHeight = 200;
  set src(_url: string) {
    const type = FakeImage.damaged ? 'error' : 'load';
    const finish = () => this.dispatchEvent(new Event(type));
    if (FakeImage.slow) FakeImage.finish = finish;
    else queueMicrotask(finish);
  }
}

async function openBoard(format?: PageFormat): Promise<{ board: Board; panel: HTMLElement }> {
  const board = createTestBoard(builtinPlugins, {
    ...documentOf(layerOf('layer-background', 'bg'), layerOf('layer-drawing', 'd')),
    ...(format ? { pages: { format, items: [{ id: 'p1' }] } } : {}),
  });
  await board.loadLayers();
  const root = attachToBody(board);
  for (const [name, value] of [
    ['clientWidth', 1000],
    ['clientHeight', 600],
  ] as const) {
    Object.defineProperty(root, name, { value });
    Object.defineProperty(root.firstElementChild, name, { value });
  }
  const panel = document.createElement('div');
  document.body.append(panel);
  board.mountPanel('layer-background/background', panel);
  return { board, panel };
}

const settings = (board: Board) => board.document.getLayer('bg')?.data as BackgroundData;

/** The background of the lesson and, when it has one, of the page. */
function shown(board: Board): Background {
  const { lesson, pages } = settings(board);
  return pages[board.pages.currentId ?? ''] ?? lesson;
}

const press = (panel: HTMLElement, selector: string) => find(panel, selector).click();
const chooseKind = (panel: HTMLElement, kind: string) =>
  press(panel, `[data-testid="background-kind"][data-kind="${kind}"]`);

async function chooseFile(panel: HTMLElement, bytes: Uint8Array, name: string): Promise<void> {
  const input = find<HTMLInputElement>(panel, '[data-testid="background-image-file"]');
  const file = new File([bytes.slice()], name);
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new Event('change'));
  await new Promise((resolve) => setTimeout(resolve, 20));
}

/** Chooses a file and runs `meanwhile` before the image is loaded. */
async function chooseSlowly(panel: HTMLElement, meanwhile: () => void): Promise<void> {
  FakeImage.slow = true;
  await chooseFile(panel, PNG, 'a.png');
  expect(FakeImage.finish).toBeDefined();
  meanwhile();
  FakeImage.finish?.();
  await new Promise((resolve) => setTimeout(resolve, 20));
}

async function throughFile(board: Board): Promise<Board> {
  const document = board.serialize();
  const bytes = encodeLesson({ document, files: board.assets.filesFor(document) });
  const lesson = decodeLesson(bytes);
  const copy = createTestBoard(builtinPlugins);
  await copy.openDocument(lesson.document, lesson.files);
  return copy;
}

beforeEach(() => {
  document.body.replaceChildren();
  FakeImage.damaged = false;
  FakeImage.slow = false;
  FakeImage.finish = undefined;
  vi.stubGlobal('Image', FakeImage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('TLO-01: colour of the background', () => {
  it('TLO-01: any colour from the palette, the picker or a hex code, with undo', async () => {
    const { board, panel } = await openBoard();
    expect(shown(board).color).toBeNull();
    press(panel, '[data-testid="background-color-swatch"][data-color="#1f4d3a"]');
    expect(shown(board).color).toBe('#1f4d3a');
    fill(panel, 'background-color-hex', '#ABC');
    expect(shown(board).color).toBe('#aabbcc');
    fill(panel, 'background-color-picker', '#123456');
    expect(shown(board).color).toBe('#123456');
    // Not a colour: nothing changes and the field shows the current one again.
    const field = fill(panel, 'background-color-hex', 'red');
    expect(shown(board).color).toBe('#123456');
    expect(field.value).toBe('#123456');
    press(panel, '[data-testid="background-color-theme"]');
    expect(shown(board).color).toBeNull();
    for (const color of ['#123456', '#aabbcc', '#1f4d3a', null]) {
      board.undo();
      expect(shown(board).color).toBe(color);
    }
  });

  it('TLO-01: the colour of the lines is set independently of the background', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'grid');
    press(panel, '[data-testid="background-color-swatch"][data-color="#212121"]');
    press(panel, '[data-testid="background-line-swatch"][data-color="#7cb342"]');
    expect(shown(board)).toMatchObject({ color: '#212121', lineColor: '#7cb342' });
    fill(panel, 'background-line-hex', '#ff0000');
    expect(shown(board)).toMatchObject({ color: '#212121', lineColor: '#ff0000' });
  });

  it('TLO-01: the background is for the whole lesson, with exceptions for single pages (D16)', async () => {
    const { board, panel } = await openBoard('16:9');
    const second = board.pages.add()!;
    press(panel, '[data-testid="background-color-swatch"][data-color="#fffbe6"]');
    board.pages.show('p1');
    expect(shown(board).color).toBe('#fffbe6');
    press(panel, '[data-testid="background-scope-page"]');
    chooseKind(panel, 'lines');
    expect(shown(board)).toMatchObject({ kind: 'lines', color: '#fffbe6' });
    board.pages.show(second);
    expect(shown(board).kind).toBe('color');
    chooseKind(panel, 'grid');
    board.pages.show('p1');
    expect(shown(board).kind).toBe('lines');
    press(panel, '[data-testid="background-scope-lesson"]');
    expect(shown(board).kind).toBe('grid');
    board.undo();
    expect(shown(board).kind).toBe('lines');
  });

  it('TLO-01: a copied page keeps its own background; removing a page can be undone (D16)', async () => {
    const { board, panel } = await openBoard('16:9');
    press(panel, '[data-testid="background-scope-page"]');
    chooseKind(panel, 'millimeter');
    const copy = board.pages.duplicate()!;
    expect(shown(board).kind).toBe('millimeter');
    chooseKind(panel, 'grid');
    expect(settings(board).pages['p1']?.kind).toBe('millimeter');
    board.pages.remove(copy);
    expect(Object.keys(settings(board).pages)).toEqual(['p1']);
    board.undo();
    expect(settings(board).pages[copy]?.kind).toBe('grid');
    board.undo();
    board.undo();
    expect(Object.keys(settings(board).pages)).toEqual(['p1']);
  });

  it('TLO-01: the backgrounds are saved in the lesson', async () => {
    const { board, panel } = await openBoard('a4-portrait');
    press(panel, '[data-testid="background-color-swatch"][data-color="#e3f2fd"]');
    press(panel, '[data-testid="background-scope-page"]');
    chooseKind(panel, 'lines');
    press(panel, '[data-testid="background-margin"]');
    fill(panel, 'background-linesMm', '12.5');
    const copy = await throughFile(board);
    expect(settings(copy)).toEqual(settings(board));
    expect(settings(copy).lesson.color).toBe('#e3f2fd');
    expect(settings(copy).pages['p1']).toMatchObject({
      kind: 'lines',
      margin: true,
      linesMm: 12.5,
    });
  });

  it('TLO-01: a lesson from before the backgrounds opens with the default one', async () => {
    const board = createTestBoard(
      builtinPlugins,
      documentOf({ ...layerOf('layer-background', 'bg'), schemaVersion: 1, data: {} }),
    );
    await board.loadLayers();
    expect(settings(board).lesson).toMatchObject({ kind: 'color', color: null });
  });
});

describe('TLO-04, TLO-05, TLO-07: settings of the patterns', () => {
  it.each([
    ['TLO-04', 'grid', 'gridMm', 5],
    ['TLO-05', 'lines', 'linesMm', 8],
    ['TLO-07', 'axes', 'unitMm', 10],
  ] as const)(
    '%s: the length of "%s" is adjustable in its range',
    async (_id, kind, name, base) => {
      const { board, panel } = await openBoard();
      const field = find(panel, `[data-testid="background-${name}"]`);
      expect(field.parentElement?.style.display).toBe('none');
      chooseKind(panel, kind);
      expect(field.parentElement?.style.display).toBe('flex');
      expect(shown(board)[name]).toBe(base);
      fill(panel, `background-${name}`, '7.5');
      expect(shown(board)[name]).toBe(7.5);
      fill(panel, `background-${name}`, '99999');
      expect(shown(board)[name]).toBeLessThanOrEqual(200);
      expect(fill(panel, `background-${name}`, '').value).toBe(String(shown(board)[name]));
    },
  );

  it('TLO-05: the margin is switched on and off', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'lines');
    const button = find(panel, '[data-testid="background-margin"]');
    button.click();
    expect(shown(board).margin).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    expect(shown(board).margin).toBe(false);
  });

  it('TLO-07: on an infinite canvas the axes cross in the middle of the view', async () => {
    const { board, panel } = await openBoard();
    board.camera.set({ x: -2000, y: 400, zoom: 2 });
    chooseKind(panel, 'axes');
    expect(shown(board).origin).toEqual({ x: 1250, y: -50 });
  });

  it.each([
    ['TLO-04', 'grid'],
    ['TLO-07', 'axes'],
  ] as const)('%s: choosing "%s" again changes nothing and adds no undo step', async (_, kind) => {
    const { board, panel } = await openBoard();
    chooseKind(panel, kind);
    const chosen = shown(board);
    const steps = board.history.undoCount;
    chooseKind(panel, kind);
    board.camera.set({ x: -2000, y: 400, zoom: 2 });
    chooseKind(panel, kind);
    expect(shown(board)).toEqual(chosen);
    expect(board.history.undoCount).toBe(steps);
    board.undo();
    expect(shown(board).kind).toBe('color');
  });
});

describe('TLO-08: own image', () => {
  it.each([
    ['PNG', PNG, 'png'],
    ['JPG', JPG, 'jpg'],
    ['SVG', SVG, 'svg'],
  ] as const)(
    'TLO-08: a %s file is embedded in the lesson file',
    async (_name, bytes, extension) => {
      const { board, panel } = await openBoard();
      chooseKind(panel, 'image');
      await chooseFile(panel, bytes, 'whatever.dat');
      const { image, kind } = shown(board);
      expect(kind).toBe('image');
      expect(image).toMatchObject({ width: 320, height: 200 });
      expect(image?.asset).toMatch(new RegExp(`^assets/.+\\.${extension}$`));
      const copy = await throughFile(board);
      expect(settings(copy).lesson.image).toEqual(image);
      expect(copy.assets.filesFor(copy.serialize()).get(image!.asset)).toEqual(bytes);
      expect(copy.assets.url(image!.asset)).toMatch(/^blob:/);
    },
  );

  it('TLO-08: the modes stretch, fit, fill, tile and centre can be chosen', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'image');
    await chooseFile(panel, PNG, 'a.png');
    for (const mode of ['stretch', 'fit', 'fill', 'tile', 'center']) {
      press(panel, `[data-testid="background-image-mode"][data-mode="${mode}"]`);
      expect(shown(board).imageMode).toBe(mode);
    }
  });

  it('TLO-08: on an infinite canvas the image takes the part visible when it is set (P30)', async () => {
    const { board, panel } = await openBoard();
    board.camera.set({ x: 100, y: -300, zoom: 0.5 });
    chooseKind(panel, 'image');
    await chooseFile(panel, PNG, 'a.png');
    const area = { x: -200, y: 600, width: 2000, height: 1200 };
    expect(shown(board).imageArea).toEqual(area);
    board.camera.set({ x: 0, y: 0, zoom: 1 });
    expect(shown(board).imageArea).toEqual(area);
    // OBS-01 K2: "show all" brings the image back.
    board.showAll();
    const corner = board.camera.worldToScreen(area);
    expect(corner.x).toBeGreaterThanOrEqual(0);
    expect(corner.y).toBeGreaterThanOrEqual(0);
  });

  it('TLO-08: another file or a damaged image gives a message and changes nothing', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'image');
    const steps = board.history.undoCount;
    const message = find(panel, '[data-testid="background-image-error"]');
    await chooseFile(panel, strToU8('GIF89a...'), 'picture.png');
    expect(message.textContent).toContain('PNG');
    FakeImage.damaged = true;
    await chooseFile(panel, PNG, 'a.png');
    expect(message.textContent).toContain('PNG');
    expect(shown(board).image).toBeNull();
    expect(board.history.undoCount).toBe(steps);
    FakeImage.damaged = false;
    await chooseFile(panel, JPG, 'a.jpg');
    expect(message.textContent).toBe('');
    expect(shown(board).image).not.toBeNull();
  });

  it('TLO-08: an image loaded after its page was removed changes no other background', async () => {
    const { board, panel } = await openBoard('16:9');
    const second = board.pages.add()!;
    press(panel, '[data-testid="background-scope-page"]');
    chooseKind(panel, 'image');
    const { lesson } = settings(board);
    let steps = 0;
    await chooseSlowly(panel, () => {
      board.pages.remove(second);
      steps = board.history.undoCount;
    });
    expect(settings(board)).toEqual({ lesson, pages: {} });
    expect(board.history.undoCount).toBe(steps);
    expect(find(panel, '[data-testid="background-image-error"]').textContent).toBe('');
  });

  it('TLO-08: an image for a single page is not taken by the lesson when the page looks like it again', async () => {
    const { board, panel } = await openBoard('16:9');
    press(panel, '[data-testid="background-scope-page"]');
    chooseKind(panel, 'image');
    const { lesson } = settings(board);
    await chooseSlowly(panel, () => press(panel, '[data-testid="background-scope-lesson"]'));
    expect(settings(board)).toEqual({ lesson, pages: {} });
  });

  it('TLO-08: an image loaded while another page is shown goes to its page; undo and redo show it (DAN-03)', async () => {
    const { board, panel } = await openBoard('16:9');
    const second = board.pages.add()!;
    board.pages.show('p1');
    press(panel, '[data-testid="background-scope-page"]');
    chooseKind(panel, 'image');
    await chooseSlowly(panel, () => board.pages.show(second));
    expect(board.pages.currentId).toBe(second);
    expect(settings(board).lesson.image).toBeNull();
    expect(Object.keys(settings(board).pages)).toEqual(['p1']);
    expect(settings(board).pages['p1']?.image).not.toBeNull();
    board.undo();
    expect(board.pages.currentId).toBe('p1');
    expect(shown(board).image).toBeNull();
    board.pages.show(second);
    board.redo();
    expect(board.pages.currentId).toBe('p1');
    expect(shown(board).image).not.toBeNull();
  });

  it('TLO-08: an image chosen for the lesson stays its background when a page gets its own meanwhile', async () => {
    const { board, panel } = await openBoard('16:9');
    chooseKind(panel, 'image');
    await chooseSlowly(panel, () => press(panel, '[data-testid="background-scope-page"]'));
    expect(settings(board).lesson.image).not.toBeNull();
    expect(settings(board).pages['p1']?.image).toBeNull();
  });

  it.each([
    ['is loaded', false],
    ['cannot be loaded any more', true],
  ])(
    'TLO-08: another lesson opened meanwhile does not take the image that %s and shows no message',
    async (_, damaged) => {
      const { board, panel } = await openBoard();
      chooseKind(panel, 'image');
      // The same lesson, so also the same identifier and kind of the background.
      const other = board.serialize();
      FakeImage.damaged = damaged;
      FakeImage.slow = true;
      await chooseFile(panel, PNG, 'a.png');
      const finish = FakeImage.finish;
      expect(finish).toBeDefined();
      await board.openDocument(other);
      const before = structuredClone(settings(board));
      finish?.();
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(settings(board)).toEqual(before);
      expect(board.history.undoCount).toBe(0);
      expect(find(panel, '[data-testid="background-image-error"]').textContent).toBe('');
    },
  );

  /** Chooses a file read only when the returned function is called; it can fail then. */
  function chooseUnread(panel: HTMLElement, bytes?: Uint8Array): () => Promise<void> {
    let finish = () => {};
    const file = new File([], 'a.png');
    file.arrayBuffer = () =>
      new Promise((resolve, reject) => {
        finish = () =>
          bytes ? resolve(bytes.slice().buffer) : reject(new DOMException('', 'NotReadableError'));
      });
    const input = find<HTMLInputElement>(panel, '[data-testid="background-image-file"]');
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change'));
    return async () => {
      finish();
      await new Promise((resolve) => setTimeout(resolve, 20));
    };
  }

  it.each([
    ['the file cannot be read', undefined],
    ['the file is not an image', strToU8('GIF89a...')],
    ['the file is good', PNG],
  ])(
    'TLO-08: another lesson opened while a file is read stays as it is, without a message: %s',
    async (_, bytes) => {
      const { board, panel } = await openBoard();
      chooseKind(panel, 'image');
      const other = board.serialize();
      const read = chooseUnread(panel, bytes);
      await board.openDocument(other);
      const before = structuredClone(settings(board));
      await read();
      expect(settings(board)).toEqual(before);
      expect(board.history.undoCount).toBe(0);
      expect(find(panel, '[data-testid="background-image-error"]').textContent).toBe('');
    },
  );

  it('TLO-08: a file that cannot be read gives a message, which stays until another lesson is opened', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'image');
    const steps = board.history.undoCount;
    const message = find(panel, '[data-testid="background-image-error"]');
    await chooseUnread(panel)();
    expect(message.textContent).toContain('PNG');
    expect(shown(board).image).toBeNull();
    expect(board.history.undoCount).toBe(steps);
    // Changes in the same lesson keep it.
    useTool(board, 'pen');
    drag(board, path([100, 100], [300, 200]));
    press(panel, '[data-testid="background-color-swatch"][data-color="#1f4d3a"]');
    expect(message.textContent).toContain('PNG');
    await board.openDocument(board.serialize());
    expect(message.textContent).toBe('');
  });

  it('TLO-08: an image is not taken by a lesson where another type of layer has the same identifier', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'image');
    const background = board.serialize().layers.find(({ id }) => id === 'bg')!;
    FakeImage.slow = true;
    await chooseFile(panel, PNG, 'a.png');
    const finish = FakeImage.finish;
    expect(finish).toBeDefined();
    await board.openDocument(
      documentOf({ ...background, id: 'other' }, layerOf('layer-drawing', 'bg')),
    );
    finish?.();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect((board.document.getLayer('other')?.data as BackgroundData).lesson.image).toBeNull();
    expect(data(board, 'bg').strokes).toEqual([]);
    expect(board.history.undoCount).toBe(0);
    expect(find(panel, '[data-testid="background-image-error"]').textContent).toBe('');
  });

  it('TLO-08: an image loaded after its layer was removed changes nothing and shows no message', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'image');
    let steps = 0;
    await chooseSlowly(panel, () => {
      expect(board.removeLayer('bg')).toBe(true);
      steps = board.history.undoCount;
    });
    expect(board.history.undoCount).toBe(steps);
    expect(find(panel, '[data-testid="background-image-error"]').textContent).toBe('');
    board.undo();
    expect(shown(board).kind).toBe('image');
    expect(shown(board).image).toBeNull();
  });

  it('WAR-03: an image chosen on a locked or hidden background changes nothing and says why (TLO-08)', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'image');
    const steps = board.history.undoCount;
    const message = find(panel, '[data-testid="background-image-error"]');
    board.setLayerLocked('bg', true);
    await chooseFile(panel, PNG, 'a.png');
    expect(shown(board).image).toBeNull();
    expect(board.history.undoCount).toBe(steps);
    expect(message.textContent).toMatch(/locked/);
    // The message goes away when the layer is unlocked.
    board.setLayerLocked('bg', false);
    expect(message.textContent).toBe('');
    board.setLayerVisible('bg', false);
    await chooseFile(panel, PNG, 'a.png');
    expect(shown(board).image).toBeNull();
    expect(message.textContent).toMatch(/hidden/);
    board.setLayerVisible('bg', true);
    await chooseFile(panel, PNG, 'a.png');
    expect(message.textContent).toBe('');
    expect(shown(board).image).not.toBeNull();
  });

  it('TLO-08: an image that is not used any more leaves the file but comes back with undo', async () => {
    const { board, panel } = await openBoard();
    await chooseFile(panel, PNG, 'a.png');
    const { asset } = shown(board).image!;
    await chooseFile(panel, JPG, 'b.jpg');
    expect([...board.assets.filesFor(board.serialize()).values()]).toEqual([JPG]);
    board.undo();
    expect([...board.assets.filesFor(board.serialize()).keys()]).toEqual([asset]);
  });

  it('TLO-08: files the program does not know stay in the lesson file', () => {
    const store = new AssetStore();
    const files = new Map([
      ['assets/photo.png', PNG],
      ['notes/x.txt', SVG],
    ]);
    store.reset(files);
    expect(store.filesFor({ schemaVersion: 2, layers: [] })).toEqual(files);
    // The same content is kept once.
    expect(store.add(JPG, 'image/jpeg')).toBe(store.add(JPG, 'image/jpeg'));
    expect(store.url('../secret')).toBeUndefined();
  });
});

describe('WAR-06: background and drawing are separate', () => {
  it('WAR-06: tools of the drawing layer do not change the background and the other way round', async () => {
    const { board, panel } = await openBoard();
    chooseKind(panel, 'grid');
    const background = structuredClone(settings(board));
    useTool(board, 'pen');
    drag(board, path([100, 100], [300, 200]));
    useTool(board, 'eraser');
    drag(board, path([90, 90], [310, 210]));
    expect(settings(board)).toEqual(background);
    board.undo();
    const ink = structuredClone(data(board));
    chooseKind(panel, 'lines');
    expect(data(board)).toEqual(ink);
    // The common history takes the steps back in their order (P4).
    board.undo();
    expect(shown(board).kind).toBe('grid');
    expect(data(board)).toEqual(ink);
  });

  it('WAR-03: a locked background does not change', async () => {
    const { board, panel } = await openBoard();
    board.setLayerLocked('bg', true);
    chooseKind(panel, 'grid');
    expect(shown(board).kind).toBe('color');
  });
});
