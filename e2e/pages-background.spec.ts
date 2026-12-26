import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// The area of the board and the backgrounds in the running interface: what is really painted, the
// page panel, the view buttons and the file with an own image (OBS-01, OBS-02, TLO-01, TLO-04–08).

const board = (page: Page) => page.getByTestId('board');

async function openBoard(page: Page): Promise<void> {
  await page.goto('/');
  await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(3);
  await expect(page.getByTestId('tool')).not.toHaveCount(0);
}

async function newPages(page: Page, format: '16-9' | 'a4-landscape' | 'a4-portrait') {
  await page.getByTestId('file-menu').click();
  await page.getByTestId(`file-new-${format}`).click();
  await expect(page.getByTestId('pages')).toBeVisible();
  await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(3);
}

async function chooseKind(page: Page, kind: string): Promise<void> {
  const button = page.locator(`[data-testid="background-kind"][data-kind="${kind}"]`);
  if (!(await button.isVisible())) await page.getByTestId('background-toggle').click();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
}

async function mouseStroke(page: Page, points: ReadonlyArray<readonly [number, number]>) {
  const box = await board(page).boundingBox();
  if (!box) throw new Error('Board not visible');
  const [first = [0, 0], ...rest] = points;
  await page.mouse.move(box.x + first[0], box.y + first[1]);
  await page.mouse.down();
  for (const [x, y] of rest) await page.mouse.move(box.x + x, box.y + y, { steps: 8 });
  await page.mouse.up();
}

/** Painted pixels of a canvas of the board: their number and the box around them (CSS pixels). */
async function painted(page: Page, canvasClass: string) {
  // The layers paint in an animation frame.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  return board(page).evaluate((element, name) => {
    const canvas = element.querySelector<HTMLCanvasElement>(`canvas.${name}`);
    const context = canvas?.getContext('2d');
    if (!canvas || !context) throw new Error(`No canvas ${name}`);
    const { width, height } = canvas;
    const { data } = context.getImageData(0, 0, width, height);
    const ratio = width / element.clientWidth;
    let count = 0;
    let [left, top, right, bottom] = [width, height, -1, -1];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (data[(y * width + x) * 4 + 3]! < 100) continue;
        count += 1;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    return {
      count,
      left: left / ratio,
      top: top / ratio,
      right: right / ratio,
      bottom: bottom / ratio,
      width: element.clientWidth,
      height: element.clientHeight,
    };
  }, canvasClass);
}

const ink = (page: Page) => painted(page, 'drawing-canvas');
const pattern = (page: Page) => painted(page, 'background-canvas');

/** Moves the view with the wheel by many pixels at once. */
async function scrollBy(page: Page, x: number, y: number): Promise<void> {
  await board(page).evaluate(
    (element, [deltaX, deltaY]) => {
      const box = element.getBoundingClientRect();
      element.dispatchEvent(
        new WheelEvent('wheel', {
          bubbles: true,
          cancelable: true,
          clientX: box.left + 200,
          clientY: box.top + 200,
          deltaX,
          deltaY,
        }),
      );
    },
    [x, y] as const,
  );
}

async function zoomBy(page: Page, deltaY: number): Promise<void> {
  await board(page).hover({ position: { x: 300, y: 300 } });
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, deltaY);
  await page.keyboard.up('Control');
}

/**
 * Compares the drawing canvas with its picture remembered by the previous call: the part of the
 * painted pixels that differ clearly. The first call returns 0.
 */
async function inkDifference(page: Page): Promise<number> {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  return board(page).evaluate((element) => {
    const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
    const context = canvas?.getContext('2d');
    if (!canvas || !context) throw new Error('No drawing canvas');
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const store = window as unknown as { rememberedInk?: Uint8ClampedArray };
    const before = store.rememberedInk ?? data;
    store.rememberedInk = data;
    let [painted, different] = [0, 0];
    for (let at = 3; at < data.length; at += 4) {
      if (data[at]! > 0 || before[at]! > 0) painted += 1;
      if (Math.abs(data[at]! - before[at]!) > 64) different += 1;
    }
    if (painted < 100) throw new Error('Nothing painted');
    return different / painted;
  });
}

/** Middle rows of the horizontal strokes crossing a column `shift` px from the board's middle. */
async function strokeRows(page: Page, shift = 0): Promise<number[]> {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  return board(page).evaluate((element, offset) => {
    const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
    const context = canvas?.getContext('2d');
    if (!canvas || !context) throw new Error('No drawing canvas');
    const column = canvas.width / 2 + (offset * canvas.width) / element.clientWidth;
    const { data } = context.getImageData(Math.round(column), 0, 1, canvas.height);
    const rows: number[] = [];
    let start = -1;
    for (let y = 0; y <= canvas.height; y += 1) {
      const painted = y < canvas.height && data[y * 4 + 3]! > 0;
      if (painted && start < 0) start = y;
      if (!painted && start >= 0) {
        rows.push((start + y - 1) / 2);
        start = -1;
      }
    }
    return rows;
  }, shift);
}

/**
 * Draws a wide horizontal stroke in the middle of each of the given screens of the lesson. All
 * events are sent at once: separate mouse commands take WebKit over 20 s on a busy computer.
 */
async function strokeOnScreens(page: Page, screens: readonly number[]): Promise<void> {
  await board(page).evaluate((element, list) => {
    const box = element.getBoundingClientRect();
    const place = { bubbles: true, cancelable: true, clientY: box.top + box.height / 2 };
    const send = (type: string, x: number, buttons: number) =>
      element.dispatchEvent(
        new PointerEvent(type, {
          ...place,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true,
          clientX: box.left + x,
          pressure: buttons ? 0.5 : 0,
          buttons,
          button: type === 'pointermove' ? -1 : 0,
        }),
      );
    let shown = 0;
    for (const screen of list) {
      const deltaY = (screen - shown) * box.height;
      element.dispatchEvent(new WheelEvent('wheel', { ...place, clientX: box.left, deltaY }));
      shown = screen;
      send('pointerdown', 100, 1);
      send('pointermove', box.width - 100, 1);
      send('pointerup', box.width - 100, 0);
    }
  }, screens);
}

test.describe('OBS-01: infinite canvas', () => {
  for (const [name, prepare, points] of [
    [
      'a stroke',
      async () => {},
      [
        [200, 200],
        [420, 330],
        [600, 180],
      ],
    ],
    [
      'an ellipse',
      async (page: Page) => {
        await page.locator('[data-testid="tool"][data-tool="layer-drawing/shape"]').click();
        await page.locator('[data-panel="layer-drawing/shape"] [data-kind="ellipse"]').click();
      },
      [
        [200, 150],
        [600, 400],
      ],
    ],
    [
      'the axes',
      async (page: Page) => {
        await page.locator('[data-testid="tool"][data-tool="layer-drawing/axes"]').click();
      },
      [[400, 300]],
    ],
  ] as const) {
    for (const wheel of [0, -5000]) {
      const zoom = wheel ? '1000 %' : '100 %';
      test(`OBS-01: ${name}: the same shape 1 000 000 px away at ${zoom}`, async ({ page }) => {
        await openBoard(page);
        await prepare(page);
        if (wheel) await zoomBy(page, wheel);
        await mouseStroke(page, points);
        expect(await inkDifference(page)).toBe(0);
        const distance = wheel ? 10_000_000 : 1_000_000;
        for (const shift of [distance, -2 * distance]) {
          await scrollBy(page, shift, shift);
          expect((await ink(page)).count).toBe(0);
          await mouseStroke(page, points);
          // Measured: nothing differs; painted without precision.ts at 1000 %, at least 1.7 %.
          expect(await inkDifference(page)).toBeLessThan(0.005);
        }
      });
    }
  }

  for (const [name, screens] of [
    ['content on 16 screens', Array.from({ length: 16 }, (_, screen) => screen)],
    ['two drawings 12 screens apart', [0, 12]],
  ] as const) {
    test(`OBS-01: "show all" shows the whole lesson under 10 % too: ${name} (P31)`, async ({
      page,
    }) => {
      await openBoard(page);
      await strokeOnScreens(page, screens);
      await page.getByTestId('view-all').click();
      const rows = await strokeRows(page);
      expect(rows).toHaveLength(screens.length);
      const gaps = rows.slice(1).map((row, index) => row - rows[index]!);
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(3);
    });
  }

  test('OBS-01: the board paints the same 1 000 000 px away in every direction', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await openBoard(page);
    await chooseKind(page, 'grid');
    const near = await pattern(page);
    expect(near.count).toBeGreaterThan(1000);
    const stroke = [
      [200, 200],
      [320, 260],
    ] as const;
    await mouseStroke(page, stroke);
    const first = await ink(page);
    for (const [x, y] of [
      [1_000_000, 1_000_000],
      [-2_000_000, -2_000_000],
    ] as const) {
      await scrollBy(page, x, y);
      expect((await ink(page)).count).toBe(0);
      await mouseStroke(page, stroke);
      const far = await ink(page);
      for (const side of ['left', 'top', 'right', 'bottom'] as const) {
        expect(Math.abs(far[side] - first[side]), side).toBeLessThanOrEqual(1);
      }
      expect(Math.abs(far.count - first.count) / first.count).toBeLessThan(0.05);
      const grid = await pattern(page);
      expect(Math.abs(grid.count - near.count) / near.count).toBeLessThan(0.1);
    }
    expect(errors).toEqual([]);
  });

  test('OBS-01: the buttons "100 %" and "show all" bring the view back', async ({ page }) => {
    await openBoard(page);
    await mouseStroke(page, [
      [100, 100],
      [400, 300],
    ]);
    await scrollBy(page, 30_000, 20_000);
    expect((await ink(page)).count).toBe(0);
    await page.getByTestId('view-all').click();
    const all = await ink(page);
    expect(all.count).toBeGreaterThan(100);
    expect(Math.abs((all.left + all.right) / 2 - all.width / 2)).toBeLessThan(3);
    const box = (await board(page).boundingBox())!;
    await page.mouse.move(box.x + all.width / 2, box.y + all.height / 2);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, 300);
    await page.keyboard.up('Control');
    await expect
      .poll(async () => {
        const small = await ink(page);
        return small.right - small.left;
      })
      .toBeLessThan(all.right - all.left - 20);
    await page.getByTestId('view-100').click();
    const normal = await ink(page);
    expect(Math.abs(normal.right - normal.left - (all.right - all.left))).toBeLessThan(3);
  });
});

test.describe('WEJ-03: two fingers in a very small view', () => {
  test.use({ hasTouch: true });
  test.skip(({ browserName }) => browserName !== 'chromium', 'Real touches need the CDP session');

  test('WEJ-03: two fingers moved together under 10 % move the view and keep its zoom (OBS-01, P31)', async ({
    page,
  }) => {
    await openBoard(page);
    await strokeOnScreens(page, [0, 12]);
    await page.getByTestId('view-all').click();
    const before = await strokeRows(page);
    expect(before).toHaveLength(2);
    const { x, y } = (await board(page).boundingBox())!;
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', by = 0) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [300, 500].map((left, id) => ({ x: x + left + by, y: y + 300, id })),
      });
    await touch('touchStart');
    for (let by = 10; by <= 150; by += 10) await touch('touchMove', by);
    await touch('touchEnd');
    // The strokes are 150 px to the right and as far from each other as before.
    expect(await strokeRows(page)).toEqual([]);
    const after = await strokeRows(page, 150);
    expect(after).toHaveLength(2);
    for (const [index, row] of after.entries()) {
      expect(Math.abs(row - before[index]!)).toBeLessThanOrEqual(1);
    }
  });
});

test.describe('OBS-02: pages', () => {
  test('OBS-02: the format is chosen in the File menu; the canvas has no page panel', async ({
    page,
  }) => {
    await openBoard(page);
    await expect(page.getByTestId('pages')).toHaveCount(0);
    for (const [format, ratio] of [
      ['16-9', 16 / 9],
      ['a4-landscape', 29.7 / 21],
      ['a4-portrait', 21 / 29.7],
    ] as const) {
      await newPages(page, format);
      const box = (await page.getByTestId('page-thumbnail').locator('canvas').boundingBox())!;
      expect(Math.abs(box.width / box.height - ratio)).toBeLessThan(0.05);
    }
    await page.getByTestId('file-menu').click();
    await page.getByTestId('file-new').click();
    await expect(page.getByTestId('pages')).toHaveCount(0);
  });

  test('OBS-02: pages are managed in the panel and changed with buttons and keys', async ({
    page,
  }) => {
    await openBoard(page);
    await newPages(page, '16-9');
    const position = page.getByTestId('page-position');
    const thumbnails = page.getByTestId('page-thumbnail');
    await mouseStroke(page, [
      [200, 250],
      [400, 350],
    ]);
    await page.getByTestId('page-add').click();
    await expect(position).toHaveText('2 / 2');
    expect((await ink(page)).count).toBe(0);
    await page.keyboard.press('PageUp');
    await expect(position).toHaveText('1 / 2');
    expect((await ink(page)).count).toBeGreaterThan(100);
    await page.keyboard.press('PageDown');
    await expect(position).toHaveText('2 / 2');
    await page.getByTestId('page-previous').click();
    await expect(position).toHaveText('1 / 2');
    await page.getByTestId('page-duplicate').click();
    await expect(position).toHaveText('2 / 3');
    expect((await ink(page)).count).toBeGreaterThan(100);
    await page.getByTestId('page-moveDown').click();
    await expect(position).toHaveText('3 / 3');
    await page.getByTestId('page-moveUp').click();
    await expect(position).toHaveText('2 / 3');
    await page.getByTestId('page-remove').click();
    await expect(thumbnails).toHaveCount(2);
    await page.keyboard.press('Control+z');
    await expect(thumbnails).toHaveCount(3);
    await thumbnails.first().click();
    await expect(position).toHaveText('1 / 3');
  });

  test('OBS-02: thumbnails show the content; the surroundings of the page are darkened', async ({
    page,
  }) => {
    await openBoard(page);
    await newPages(page, '16-9');
    const thumbnail = page.getByTestId('page-thumbnail').locator('canvas');
    const dark = () =>
      thumbnail.evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
        let count = 0;
        for (let n = 0; n < data.length; n += 4) if (data[n + 3]! > 100 && data[n]! < 160) count++;
        return count;
      });
    expect(await dark()).toBe(0);
    await mouseStroke(page, [
      [150, 250],
      [450, 350],
      [150, 350],
      [450, 250],
    ]);
    await expect.poll(dark).toBeGreaterThan(10);
    const cover = board(page).locator('.page-outside');
    await expect(cover).toBeVisible();
    // The buttons of the view lie over the cover.
    await page.getByTestId('view-all').click();
    const box = (await page.getByTestId('view-all').boundingBox())!;
    const top = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.dataset['testid'],
      [box.x + 5, box.y + 5] as const,
    );
    expect(top).toBe('view-all');
    const isolation = await board(page).evaluate((element) => getComputedStyle(element).isolation);
    expect(isolation).toBe('isolate');
  });
});

test.describe('TLO: backgrounds', () => {
  test('TLO-01: the chosen colour is painted under the drawing', async ({ page }) => {
    await openBoard(page);
    await page.getByTestId('background-toggle').click();
    await page.locator('[data-testid="background-color-swatch"][data-color="#1f4d3a"]').click();
    const fill = await pattern(page);
    expect(fill.count).toBeGreaterThan(fill.width * fill.height * 0.99);
  });

  for (const [id, kind] of [
    ['TLO-04', 'grid'],
    ['TLO-05', 'lines'],
    ['TLO-06', 'millimeter'],
    ['TLO-07', 'axes'],
  ] as const) {
    test(`${id}: "${kind}" fills the view at every zoom`, async ({ page }) => {
      await openBoard(page);
      expect((await pattern(page)).count).toBe(0);
      await chooseKind(page, kind);
      for (const wheel of [0, -400, 1200]) {
        await board(page).hover({ position: { x: 300, y: 300 } });
        await page.keyboard.down('Control');
        if (wheel) await page.mouse.wheel(0, wheel);
        await page.keyboard.up('Control');
        const lines = await pattern(page);
        expect(lines.left).toBeLessThan(120);
        expect(lines.right).toBeGreaterThan(lines.width - 120);
        expect(lines.top).toBeLessThan(120);
        expect(lines.bottom).toBeGreaterThan(lines.height - 120);
      }
    });
  }

  for (const [name, type] of [
    ['PNG', 'image/png'],
    ['JPG', 'image/jpeg'],
    ['SVG', 'image/svg+xml'],
  ] as const) {
    test(`TLO-08: a ${name} image is shown in the chosen mode`, async ({ page }) => {
      await openBoard(page);
      await chooseKind(page, 'image');
      const bytes = await page.evaluate((mime) => {
        if (mime === 'image/svg+xml') {
          const svg =
            '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="#c00"/></svg>';
          return [...new TextEncoder().encode(svg)];
        }
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 100;
        const context = canvas.getContext('2d')!;
        context.fillStyle = '#c00';
        context.fillRect(0, 0, 200, 100);
        const base64 = canvas.toDataURL(mime).split(',')[1]!;
        return [...atob(base64)].map((char) => char.charCodeAt(0));
      }, type);
      await page
        .getByTestId('background-image-file')
        .setInputFiles({ name: 'picture', mimeType: type, buffer: Buffer.from(bytes) });
      const mode = async (value: string) => {
        await page.locator(`[data-testid="background-image-mode"][data-mode="${value}"]`).click();
        return pattern(page);
      };
      await expect.poll(async () => (await mode('center')).count).toBeGreaterThan(0);
      const center = await mode('center');
      expect(Math.abs(center.right - center.left - 200)).toBeLessThan(3);
      expect(Math.abs(center.bottom - center.top - 100)).toBeLessThan(3);
      const all = center.width * center.height;
      for (const value of ['stretch', 'fill', 'tile']) {
        const { count } = await mode(value);
        expect(count, value).toBeGreaterThan(all * 0.98);
      }
      const fit = await mode('fit');
      const scale = Math.min(fit.width / 200, fit.height / 100);
      expect(Math.abs(fit.right - fit.left - 200 * scale)).toBeLessThan(3);
      expect(Math.abs(fit.bottom - fit.top - 100 * scale)).toBeLessThan(3);
      // Zoomed in, an image repeated from a denser tile still covers everything.
      await mode('tile');
      await board(page).hover({ position: { x: 300, y: 300 } });
      await page.keyboard.down('Control');
      await page.mouse.wheel(0, -500);
      await page.keyboard.up('Control');
      expect((await pattern(page)).count).toBeGreaterThan(all * 0.98);
    });
  }
});
