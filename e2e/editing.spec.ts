import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// Editing of the drawing layer in the running interface, with the mouse and the keyboard alone:
// erasers (RYS-03, RYS-04), text (RYS-13), selection (RYS-14), laser (RYS-12) and the eraser end
// of the pen (WEJ-05 K3).

const board = (page: Page) => page.getByTestId('board');

async function openBoard(page: Page): Promise<void> {
  await page.goto('/');
  await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(3);
  await expect(page.getByTestId('tool')).not.toHaveCount(0);
}

async function selectTool(page: Page, id: string): Promise<void> {
  const button = page.locator(`[data-testid="tool"][data-tool="layer-drawing/${id}"]`);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
}

async function mouseDrag(page: Page, points: ReadonlyArray<readonly [number, number]>) {
  const box = await board(page).boundingBox();
  if (!box) throw new Error('Board not visible');
  const [first = [0, 0], ...rest] = points;
  await page.mouse.move(box.x + first[0], box.y + first[1]);
  await page.mouse.down();
  for (const [x, y] of rest) await page.mouse.move(box.x + x, box.y + y, { steps: 8 });
  await page.mouse.up();
}

async function boardClick(page: Page, x: number, y: number): Promise<void> {
  const box = await board(page).boundingBox();
  if (!box) throw new Error('Board not visible');
  await page.mouse.click(box.x + x, box.y + y);
}

/** Alpha of the drawing canvas at a board point (CSS pixels). */
async function ink(page: Page, x: number, y: number): Promise<number> {
  return board(page).evaluate(
    (element, [px, py]) => {
      const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
      const context = canvas?.getContext('2d');
      if (!canvas || !context) throw new Error('No drawing canvas');
      const ratio = canvas.width / element.clientWidth;
      return (
        context.getImageData(Math.round(px * ratio), Math.round(py * ratio), 1, 1).data[3] ?? 0
      );
    },
    [x, y] as const,
  );
}

/**
 * Opens the board with the clock of the page (also of its animation frames) in the hands of the
 * test, so nothing in the test depends on the speed of the computer. The clock runs until
 * `stopClock`; then only `page.clock` moves it.
 */
async function openBoardWithClock(page: Page): Promise<void> {
  await page.clock.install({ time: 0 });
  await openBoard(page);
}
const stopClock = (page: Page) => page.clock.pauseAt(60_000);

/** Number of painted pixels of the laser canvas. */
function laserTrail(page: Page): Promise<number> {
  return board(page).evaluate((element) => {
    const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-laser');
    const context = canvas?.getContext('2d');
    if (!canvas || !context) throw new Error('No laser canvas');
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let index = 3; index < data.length; index += 4) if ((data[index] ?? 0) > 0) count += 1;
    return count;
  });
}

/** Opacity (0–255) of the laser trail at a board point: the strongest pixel within 3 px. */
function laserAt(page: Page, x: number, y: number): Promise<number> {
  return board(page).evaluate(
    (element, [px, py]) => {
      const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-laser');
      const context = canvas?.getContext('2d');
      if (!canvas || !context) throw new Error('No laser canvas');
      const ratio = canvas.width / element.clientWidth;
      const size = Math.round(6 * ratio);
      const left = Math.round((px - 3) * ratio);
      const top = Math.round((py - 3) * ratio);
      const { data } = context.getImageData(left, top, size, size);
      let strongest = 0;
      for (let index = 3; index < data.length; index += 4) {
        strongest = Math.max(strongest, data[index] ?? 0);
      }
      return strongest;
    },
    [x, y] as const,
  );
}

/** Number of painted pixels of the drawing canvas in a board region. */
async function inkArea(
  page: Page,
  [x, y, width, height]: readonly [number, number, number, number],
): Promise<number> {
  return board(page).evaluate(
    (element, region) => {
      const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
      const context = canvas?.getContext('2d');
      if (!canvas || !context) throw new Error('No drawing canvas');
      const ratio = canvas.width / element.clientWidth;
      const [rx = 0, ry = 0, rw = 0, rh = 0] = region.map((value) =>
        Math.round((value ?? 0) * ratio),
      );
      const data = context.getImageData(rx, ry, rw, rh).data;
      let count = 0;
      for (let index = 3; index < data.length; index += 4) if ((data[index] ?? 0) > 0) count += 1;
      return count;
    },
    [x, y, width, height] as const,
  );
}

async function penLine(page: Page, y: number): Promise<void> {
  await selectTool(page, 'pen');
  await mouseDrag(page, [
    [100, y],
    [400, y],
  ]);
  expect(await ink(page, 250, y)).toBeGreaterThan(0);
}

test.describe('RYS-03, RYS-04: erasers', () => {
  test('RYS-03: a click of the eraser removes a whole stroke; one undo brings it back', async ({
    page,
  }) => {
    await openBoard(page);
    await penLine(page, 150);
    await selectTool(page, 'eraser');
    await expect(
      page.locator('[data-panel="layer-drawing/eraser"] [data-mode="stroke"]'),
    ).toHaveAttribute('aria-pressed', 'true');
    // 6 px away from the line: within the 8 px tolerance.
    await boardClick(page, 120, 156);
    expect(await ink(page, 380, 150)).toBe(0);
    await page.keyboard.press('Control+z');
    expect(await ink(page, 380, 150)).toBeGreaterThan(0);
  });

  test('RYS-04: the fragment eraser cuts the middle out of a stroke', async ({ page }) => {
    await openBoard(page);
    await penLine(page, 150);
    await selectTool(page, 'eraser');
    await page.locator('[data-panel="layer-drawing/eraser"] [data-size="32"]').click();
    await mouseDrag(page, [
      [250, 100],
      [250, 200],
    ]);
    expect(await ink(page, 250, 150)).toBe(0);
    expect(await ink(page, 120, 150)).toBeGreaterThan(0);
    expect(await ink(page, 380, 150)).toBeGreaterThan(0);
    await page.getByTestId('undo').click();
    expect(await ink(page, 250, 150)).toBeGreaterThan(0);
  });
});

test.describe('RYS-13: text', () => {
  test('RYS-13: a click opens a field; typed Polish text is drawn and undone in one step', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'text');
    await boardClick(page, 120, 120);
    const field = page.getByTestId('drawing-text-editor');
    await expect(field).toBeFocused();
    // Space and Ctrl+Z belong to the field while typing (WEJ-04).
    await page.keyboard.type('Zażółć gęślą jaźń');
    await expect(field).toHaveValue('Zażółć gęślą jaźń');
    await page.keyboard.press('Escape');
    await expect(field).toHaveCount(0);
    expect(await inkArea(page, [115, 115, 250, 50])).toBeGreaterThan(50);
    await page.getByTestId('undo').click();
    expect(await inkArea(page, [115, 115, 250, 50])).toBe(0);
    await expect(page.getByTestId('undo')).toBeDisabled();
  });

  test('RYS-13: a double click with the selection tool opens the text again', async ({ page }) => {
    await openBoard(page);
    await selectTool(page, 'text');
    await boardClick(page, 120, 120);
    await page.keyboard.type('Ala');
    await page.keyboard.press('Escape');
    await selectTool(page, 'select');
    const box = await board(page).boundingBox();
    if (!box) throw new Error('Board not visible');
    await page.mouse.dblclick(box.x + 130, box.y + 135);
    const field = page.getByTestId('drawing-text-editor');
    await expect(field).toHaveValue('Ala');
    await page.keyboard.press('End');
    await page.keyboard.type(' ma kota');
    await page.keyboard.press('Escape');
    await expect(field).toHaveCount(0);
    expect(await inkArea(page, [200, 115, 150, 50])).toBeGreaterThan(20);
  });

  test('RYS-13: undo while typing on an added layer takes the text, redo brings it back', async ({
    page,
  }) => {
    await openBoard(page);
    const layers = board(page).locator(':scope > .layer');
    await page.getByTestId('layer-add-type').selectOption('layer-drawing');
    await page.getByTestId('layer-add').click();
    await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(4);
    await selectTool(page, 'text');
    await boardClick(page, 120, 120);
    const field = page.getByTestId('drawing-text-editor');
    await expect(field).toBeFocused();
    await page.keyboard.type('Nowa');
    await page.getByTestId('undo').click();
    await expect(field).toHaveCount(0);
    await expect(layers).toHaveCount(4);
    await page.getByTestId('redo').click();
    // The text is back on the added layer: the text tool opens it.
    await boardClick(page, 130, 135);
    await expect(field).toHaveValue('Nowa');
    await page.keyboard.press('Escape');
    await page.getByTestId('undo').click();
    await expect(layers).toHaveCount(4);
    await page.getByTestId('undo').click();
    await expect(layers).toHaveCount(3);
  });

  test('RYS-13: a correction is kept when undo takes the text away while editing', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'text');
    await boardClick(page, 120, 120);
    await page.keyboard.type('Stary');
    await page.keyboard.press('Escape');
    await boardClick(page, 130, 135);
    const field = page.getByTestId('drawing-text-editor');
    await expect(field).toHaveValue('Stary');
    await page.keyboard.press('End');
    await page.keyboard.type(' i nowy');
    await page.getByTestId('undo').click();
    await expect(field).toHaveValue('Stary i nowy');
    await field.press('Escape');
    await expect(field).toHaveCount(0);
    expect(await inkArea(page, [115, 115, 250, 50])).toBeGreaterThan(50);
    await expect(page.getByTestId('redo')).toBeDisabled();
    await boardClick(page, 130, 135);
    await expect(field).toHaveValue('Stary i nowy');
    await page.keyboard.press('Escape');
    // One undo takes the whole text.
    await page.getByTestId('undo').click();
    expect(await inkArea(page, [115, 115, 250, 50])).toBe(0);
    await expect(page.getByTestId('undo')).toBeDisabled();
  });
});

test.describe('RYS-14: selection', () => {
  test('RYS-14: a stroke selected with a click is moved by dragging and removed with Delete', async ({
    page,
  }) => {
    await openBoard(page);
    await penLine(page, 150);
    await selectTool(page, 'select');
    await boardClick(page, 250, 150);
    await mouseDrag(page, [
      [250, 150],
      [250, 250],
    ]);
    expect(await ink(page, 250, 150)).toBe(0);
    expect(await ink(page, 250, 250)).toBeGreaterThan(0);
    await page.keyboard.press('Delete');
    expect(await ink(page, 250, 250)).toBe(0);
    // Delete and move are one undo step each.
    await page.getByTestId('undo').click();
    expect(await ink(page, 250, 250)).toBeGreaterThan(0);
    await page.getByTestId('undo').click();
    expect(await ink(page, 250, 150)).toBeGreaterThan(0);
  });

  test('RYS-14: the lasso selects a stroke and the panel button deletes it', async ({ page }) => {
    await openBoard(page);
    await penLine(page, 150);
    await selectTool(page, 'lasso');
    await mouseDrag(page, [
      [80, 120],
      [420, 120],
      [420, 180],
      [80, 180],
    ]);
    await page.getByTestId('drawing-delete-selection').click();
    expect(await ink(page, 250, 150)).toBe(0);
  });
});

test.describe('RYS-12: laser', () => {
  test('RYS-12: the laser draws nothing on the board and records no undo step', async ({
    page,
  }) => {
    await openBoardWithClock(page);
    await selectTool(page, 'laser');
    await stopClock(page);
    const box = await board(page).boundingBox();
    if (!box) throw new Error('Board not visible');
    await page.mouse.move(box.x + 100, box.y + 100);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 200, { steps: 8 });
    await page.clock.runFor(20);
    // While the button is held, the trail is visible also far from the tip under the pointer.
    expect(await laserAt(page, 200, 150)).toBeGreaterThan(0);
    await page.mouse.up();
    await page.clock.runFor(20);
    expect(await inkArea(page, [90, 90, 220, 120])).toBe(0);
    await expect(page.getByTestId('undo')).toBeDisabled();
    // The trail is still there before the time of D1 (2 s) passes, and gone after it.
    await page.clock.fastForward(1800);
    expect(await laserTrail(page)).toBeGreaterThan(0);
    await page.clock.fastForward(200);
    expect(await laserTrail(page)).toBe(0);
  });

  test('RYS-12: the trail away from the pointer fades out smoothly', async ({ page }) => {
    await openBoardWithClock(page);
    await selectTool(page, 'laser');
    await stopClock(page);
    await mouseDrag(page, [
      [100, 100],
      [300, 200],
    ]);
    // D1: the opacity falls evenly to nothing in 2 s: the trail fades, it does not vanish. The
    // place is in the middle of a piece of the trail, away from the overlapping ends of pieces.
    const at = [212, 156] as const;
    await page.clock.runFor(20);
    expect(await laserAt(page, ...at)).toBeGreaterThan(245);
    // Uneven times: a trail changing in equal jumps cannot meet the line at all of them.
    let age = 20;
    for (const step of [170, 290, 130, 250, 210, 190, 270, 160, 230, 90]) {
      await page.clock.fastForward(step);
      age += step;
      const expected = 255 * Math.max(0, 1 - age / 2000);
      const alpha = await laserAt(page, ...at);
      // A frame is up to 16 ms old, which is 2 of 255.
      expect(Math.abs(alpha - expected), `after ${age} ms`).toBeLessThan(5);
    }
    expect(await laserAt(page, ...at)).toBe(0);
  });

  test('RYS-12: the laser works on a locked drawing layer, the pen does not', async ({ page }) => {
    await openBoardWithClock(page);
    const lock = page
      .getByTestId('layers-panel')
      .locator('li[data-plugin-id="layer-drawing"]')
      .getByTestId('layer-locked');
    await lock.click();
    await expect(lock).toHaveAttribute('aria-pressed', 'true');
    const box = await board(page).boundingBox();
    if (!box) throw new Error('Board not visible');
    await selectTool(page, 'pen');
    await mouseDrag(page, [
      [100, 100],
      [300, 200],
    ]);
    await selectTool(page, 'laser');
    await stopClock(page);
    await page.mouse.move(box.x + 100, box.y + 100);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 200, { steps: 8 });
    await page.clock.runFor(20);
    expect(await laserAt(page, 200, 150)).toBeGreaterThan(0);
    await page.mouse.up();
    await page.clock.runFor(20);
    expect(await inkArea(page, [90, 90, 220, 120])).toBe(0);
    await expect(page.getByTestId('undo')).toBeDisabled();
  });
});

test.describe('WEJ-05: eraser end of the pen', () => {
  test('WEJ-05: the eraser end of a pen erases a stroke and the pen draws again', async ({
    page,
  }) => {
    await openBoard(page);
    await penLine(page, 150);
    await board(page).evaluate((element) => {
      const box = element.getBoundingClientRect();
      const send = (type: string, x: number, y: number, buttons: number) =>
        element.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 52,
            pointerType: 'pen',
            isPrimary: true,
            clientX: box.left + x,
            clientY: box.top + y,
            pressure: buttons ? 0.5 : 0,
            tiltX: 0,
            tiltY: 0,
            buttons,
            // The eraser end reports button 5 (`buttons` 32).
            button: type === 'pointermove' ? -1 : 5,
          }),
        );
      send('pointerdown', 250, 120, 32);
      send('pointermove', 250, 180, 32);
      send('pointerup', 250, 180, 0);
    });
    expect(await ink(page, 250, 150)).toBe(0);
    await expect(page.locator('[data-tool="layer-drawing/pen"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
