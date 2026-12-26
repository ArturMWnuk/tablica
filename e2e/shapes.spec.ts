import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

// Shapes (RYS-05), instruments (RYS-06–RYS-09), the coordinate system (RYS-10) and the number line
// (RYS-11) in the running interface with the mouse, and undo during a drag (P28).

// Polish interface: the readouts and the decimal comma are checked in it.
test.use({ locale: 'pl-PL' });

const board = (page: Page) => page.getByTestId('board');
const panel = (page: Page, id: string) => page.locator(`[data-panel="layer-drawing/${id}"]`);
const instrument = (page: Page, kind: string) => page.locator(`g[data-instrument="${kind}"]`);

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

async function origin(page: Page): Promise<{ x: number; y: number }> {
  const box = await board(page).boundingBox();
  if (!box) throw new Error('Board not visible');
  return box;
}

async function mouseDrag(
  page: Page,
  points: ReadonlyArray<readonly [number, number]>,
): Promise<void> {
  const { x: left, y: top } = await origin(page);
  const [first = [0, 0], ...rest] = points;
  await page.mouse.move(left + first[0], top + first[1]);
  await page.mouse.down();
  for (const [x, y] of rest) await page.mouse.move(left + x, top + y, { steps: 8 });
  await page.mouse.up();
}

async function boardClick(page: Page, x: number, y: number): Promise<void> {
  const { x: left, y: top } = await origin(page);
  await page.mouse.click(left + x, top + y);
}

/** Middle of an element in board coordinates (the view is not moved in these tests). */
async function middle(page: Page, locator: Locator): Promise<[number, number]> {
  const { x: left, y: top } = await origin(page);
  const box = await locator.boundingBox();
  if (!box) throw new Error('Element not visible');
  return [box.x + box.width / 2 - left, box.y + box.height / 2 - top];
}

/** Colour (RGBA) of the drawing canvas at a board point. */
function pixel(page: Page, x: number, y: number): Promise<number[]> {
  return board(page).evaluate(
    (element, [px, py]) => {
      const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
      const context = canvas?.getContext('2d');
      if (!canvas || !context) throw new Error('No drawing canvas');
      const ratio = canvas.width / element.clientWidth;
      return [...context.getImageData(Math.round(px * ratio), Math.round(py * ratio), 1, 1).data];
    },
    [x, y] as const,
  );
}

const ink = async (page: Page, x: number, y: number) => (await pixel(page, x, y))[3] ?? 0;

/** Rows (board pixels) in which a column of the drawing canvas is painted. */
function inkRows(page: Page, x: number, from: number, to: number): Promise<number[]> {
  return board(page).evaluate(
    (element, [px, top, bottom]) => {
      const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
      const context = canvas?.getContext('2d');
      if (!canvas || !context) throw new Error('No drawing canvas');
      const ratio = canvas.width / element.clientWidth;
      const rows: number[] = [];
      for (let y = top; y < bottom; y += 1) {
        const data = context.getImageData(Math.round(px * ratio), Math.round(y * ratio), 1, 1).data;
        if ((data[3] ?? 0) > 0) rows.push(y);
      }
      return rows;
    },
    [x, from, to] as const,
  );
}

test.describe('RYS-05: shapes', () => {
  test('RYS-05: a filled rectangle is drawn, resized with its handle and undone', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'shape');
    await panel(page, 'shape').locator('[data-kind="rect"]').click();
    await panel(page, 'shape')
      .locator('[data-testid="drawing-shape-fill"][data-color="#fdd835"]')
      .click();
    await mouseDrag(page, [
      [100, 100],
      [250, 200],
    ]);
    expect(await pixel(page, 175, 150)).toEqual([0xfd, 0xd8, 0x35, 255]);
    expect(await pixel(page, 175, 100)).toEqual([0, 0, 0, 255]);
    // The corner handle of the finished shape.
    await mouseDrag(page, [
      [252, 202],
      [350, 260],
    ]);
    expect(await ink(page, 320, 230)).toBe(255);
    await page.keyboard.press('Control+z');
    expect(await ink(page, 320, 230)).toBe(0);
    expect(await ink(page, 175, 150)).toBe(255);
    await page.keyboard.press('Control+z');
    expect(await ink(page, 175, 150)).toBe(0);
  });

  test('RYS-05: a polygon is drawn with clicks and closed with a double click', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'shape');
    await panel(page, 'shape').locator('[data-kind="polygon"]').click();
    await boardClick(page, 100, 100);
    await boardClick(page, 300, 100);
    const { x, y } = await origin(page);
    await page.mouse.dblclick(x + 200, y + 250);
    // The closing side is there: the polygon has all three sides.
    expect(await ink(page, 200, 100)).toBeGreaterThan(0);
    expect(await ink(page, 150, 175)).toBeGreaterThan(0);
    expect(await ink(page, 250, 175)).toBeGreaterThan(0);
    await page.keyboard.press('Delete');
    expect(await ink(page, 200, 100)).toBe(0);
  });

  test('RYS-05: Shift draws a line at a multiple of 15°', async ({ page }) => {
    await openBoard(page);
    await selectTool(page, 'shape');
    await panel(page, 'shape').locator('[data-kind="line"]').click();
    await page.keyboard.down('Shift');
    await mouseDrag(page, [
      [100, 150],
      [400, 165],
    ]);
    await page.keyboard.up('Shift');
    expect(await ink(page, 350, 150)).toBeGreaterThan(0);
  });
});

test.describe('RYS-06–RYS-09: instruments', () => {
  test('RYS-06: a pen stroke beside the ruler is straight; hiding it leaves only the stroke', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'pen');
    const toggle = panel(page, 'instruments').locator('[data-instrument="ruler"]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('undo')).toBeDisabled();
    // Moved so that the whole ruler is within the board.
    const grip = instrument(page, 'ruler').locator('[data-grip="move"]');
    const [gx, gy] = await middle(page, grip);
    await mouseDrag(page, [
      [gx, gy],
      [450, 250],
    ]);
    const edge = 250 - 0.6 * 37.8 - 1.5 * 37.8;
    await mouseDrag(page, [
      [150, edge - 12],
      [250, edge + 8],
      [350, edge - 15],
      [450, edge - 4],
    ]);
    await toggle.click();
    await expect(instrument(page, 'ruler')).toHaveCount(0);
    const columns = await Promise.all(
      [170, 250, 350, 430].map((x) =>
        inkRows(page, x, Math.round(edge) - 30, Math.round(edge) + 30),
      ),
    );
    for (const rows of columns) {
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) expect(Math.abs(row - edge)).toBeLessThan(4);
    }
    await page.getByTestId('undo').click();
    await expect(page.getByTestId('undo')).toBeDisabled();
  });

  test('RYS-06, RYS-07: a set square is turned with its grip; Shift gives 15° steps', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'select');
    await panel(page, 'instruments').locator('[data-instrument="square30"]').click();
    const square = instrument(page, 'square30');
    const [cx, cy] = await middle(page, square.locator('[data-grip="move"]'));
    const [rx, ry] = await middle(page, square.locator('[data-grip="rotate"]'));
    const start = Math.atan2(ry - cy, rx - cx);
    const radius = Math.hypot(rx - cx, ry - cy);
    const at = (degrees: number): [number, number] => [
      cx + Math.cos(start - (degrees * Math.PI) / 180) * radius,
      cy + Math.sin(start - (degrees * Math.PI) / 180) * radius,
    ];
    await mouseDrag(page, [at(0), at(20), at(38)]);
    await expect(square).toHaveAttribute('data-angle', /^3[789]$/);
    await expect(square.locator('[data-readout="angle"]')).toHaveText(/^Obrót 3[789]°$/);
    await page.keyboard.down('Shift');
    await mouseDrag(page, [at(38), at(45), at(50)]);
    await page.keyboard.up('Shift');
    await expect(square).toHaveAttribute('data-angle', '45');
  });

  test('RYS-08: arms of the protractor show the angle', async ({ page }) => {
    await openBoard(page);
    await selectTool(page, 'pen');
    await panel(page, 'instruments').locator('[data-instrument="protractor"]').click();
    const protractor = instrument(page, 'protractor');
    const readout = protractor.locator('[data-readout="measure"]');
    await expect(readout).toHaveText('Kąt 60°');
    const arm = await middle(page, protractor.locator('[data-grip="arm-1"]'));
    const [mx, my] = await middle(page, protractor.locator('[data-grip="move"]'));
    // The centre of the scale lies half a centimetre above the moving grip.
    await mouseDrag(page, [arm, [mx + 100, my - 150], [mx, my - 200]]);
    await expect(readout).toHaveText('Kąt 90°');
    await expect(page.getByTestId('undo')).toBeDisabled();
  });

  test('RYS-09: the compass draws an arc around its needle', async ({ page }) => {
    await openBoard(page);
    await selectTool(page, 'pen');
    const toggle = panel(page, 'instruments').locator('[data-instrument="compass"]');
    await toggle.click();
    const compass = instrument(page, 'compass');
    await expect(compass.locator('[data-readout="radius"]')).toHaveText('r = 3 cm');
    const [cx, cy] = await middle(page, compass.locator('[data-grip="move"]'));
    const [hx, hy] = await middle(page, compass.locator('[data-grip="draw"]'));
    const start = Math.atan2(hy - cy, hx - cx);
    const turned = (degrees: number): [number, number] => [
      cx + Math.cos(start + (degrees * Math.PI) / 180) * 120,
      cy + Math.sin(start + (degrees * Math.PI) / 180) * 120,
    ];
    await mouseDrag(page, [[hx, hy], turned(45), turned(90), turned(135), turned(182)]);
    await toggle.click();
    const radius = 3 * 37.8;
    // The arc goes from the right through the bottom to the left of the needle.
    expect(await ink(page, cx, cy + radius)).toBeGreaterThan(0);
    expect(await ink(page, cx - radius, cy)).toBeGreaterThan(0);
    expect(await ink(page, cx, cy - radius)).toBe(0);
    await expect(page.getByTestId('undo')).toBeEnabled();
  });
});

/** Whether anything is painted on a live canvas (elements being created) of a drawing layer. */
function liveInk(page: Page): Promise<boolean> {
  return board(page).evaluate((element) =>
    [...element.querySelectorAll<HTMLCanvasElement>('canvas.drawing-live')].some((canvas) => {
      if (canvas.width === 0 || canvas.height === 0) return false;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No live canvas');
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      return data.some((value, index) => index % 4 === 3 && value > 0);
    }),
  );
}

test.describe('RYS-09: an interrupted turn of the compass', () => {
  for (const interruption of ['hiding the compass', 'changing the active layer']) {
    test(`RYS-09: ${interruption} leaves no trace of the arc`, async ({ page }) => {
      await openBoard(page);
      await page.getByTestId('layer-add-type').selectOption('layer-drawing');
      await page.getByTestId('layer-add').click();
      await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(4);
      await selectTool(page, 'pen');
      const toggle = panel(page, 'instruments').locator('[data-instrument="compass"]');
      await toggle.click();
      const compass = instrument(page, 'compass');
      const [cx, cy] = await middle(page, compass.locator('[data-grip="move"]'));
      const [hx, hy] = await middle(page, compass.locator('[data-grip="draw"]'));
      const { x: left, y: top } = await origin(page);
      // Used with the keyboard, because the mouse is turning the compass. The added layer is the
      // active one; the first drawing layer lies below it.
      const control =
        interruption === 'hiding the compass'
          ? toggle
          : page.locator('li[data-plugin-id="layer-drawing"]').last().getByTestId('layer-select');
      await control.focus();
      await page.mouse.move(left + hx, top + hy);
      await page.mouse.down();
      await page.mouse.move(left + cx, top + cy + 120, { steps: 8 });
      expect(await liveInk(page)).toBe(true);
      await page.keyboard.press('Enter');
      expect(await liveInk(page)).toBe(false);
      await page.mouse.move(left + cx - 120, top + cy, { steps: 8 });
      await page.mouse.up();
      expect(await liveInk(page)).toBe(false);
      // Nothing was added to the lesson: the only step is the added layer.
      await page.getByTestId('undo').click();
      await expect(page.getByTestId('undo')).toBeDisabled();
    });
  }
});

/** Types into a field without leaving it: no Enter and no Tab. */
async function typeOnly(field: Locator, value: string): Promise<void> {
  await field.click();
  await field.press('ControlOrMeta+a');
  await field.pressSequentially(value);
}

test.describe('RYS-10, RYS-11: values typed in the panel without Enter and Tab', () => {
  const fields = [
    { id: 'RYS-10', tool: 'axes', field: 'drawing-axes-xmax', values: ['5', '7'] },
    { id: 'RYS-10', tool: 'axes', field: 'drawing-axes-label-x', values: ['czas', 't'] },
    { id: 'RYS-11', tool: 'number-line', field: 'drawing-line-max', values: ['5', '6'] },
    { id: 'RYS-11', tool: 'number-line', field: 'drawing-line-step', values: ['2', '4'] },
  ] as const;
  for (const { id, tool, field, values } of fields) {
    test(`${id}: the value of ${field} counts when the board is clicked`, async ({ page }) => {
      await openBoard(page);
      await selectTool(page, tool);
      const input = panel(page, tool).getByTestId(field);
      const undo = page.getByTestId('undo');
      const [first, second] = values;
      const click = () => boardClick(page, 300, 260);
      // A column of the object, away from its labels and from the pointer.
      const column = () => inkRows(page, 205, 60, 460);
      // Before inserting: the panel then shows the values of the inserted, selected object.
      await typeOnly(input, first);
      await click();
      await expect(input).toHaveValue(first);
      await expect(input).not.toBeFocused();
      expect((await column()).length).toBeGreaterThan(0);
      // With the object selected: a press on it stores the value as one step (on a number line
      // the same click also marks a point, which is the next step).
      await typeOnly(input, second);
      await click();
      await expect(input).toHaveValue(second);
      if (tool === 'number-line') await undo.click();
      await undo.click();
      await expect(input).toHaveValue(first);
      // The field does not keep the keys: Delete removes the selected object.
      await typeOnly(input, second);
      await click();
      await page.keyboard.press('Delete');
      expect(await column()).toEqual([]);
    });
  }
});

test.describe('RYS-10, RYS-11: axes and the number line', () => {
  test('RYS-10: a click inserts the axes; the panel changes the selected ones', async ({
    page,
  }) => {
    await openBoard(page);
    await selectTool(page, 'axes');
    await boardClick(page, 300, 260);
    // The frame has 12 cm; the horizontal axis runs through its middle (moved by the labels).
    const row = 260 - 6 * 37.8 + 20 + (12 * 37.8 - 44) / 2;
    expect(await ink(page, 200, row)).toBeGreaterThan(0);
    const grid = panel(page, 'axes').getByTestId('drawing-axes-grid');
    const area = () => inkRows(page, 205, 60, 460).then((rows) => rows.length);
    const before = await area();
    await grid.check();
    expect(await area()).toBeGreaterThan(before + 10);
    await page.getByTestId('undo').click();
    await expect(grid).not.toBeChecked();
    expect(await area()).toBe(before);
    const max = panel(page, 'axes').getByTestId('drawing-axes-xmax');
    await max.fill('2,5');
    await max.press('Tab');
    await expect(max).toHaveValue('2,5');
    await expect(max).not.toHaveAttribute('aria-invalid');
  });

  test('RYS-11: an interval is marked with a drag and listed in the panel', async ({ page }) => {
    await openBoard(page);
    await selectTool(page, 'number-line');
    await boardClick(page, 350, 200);
    const line = panel(page, 'number-line');
    await line.getByTestId('drawing-line-left').click();
    const left = 350 - 8 * 37.8;
    const at = (value: number): [number, number] => [
      left + 14 + ((value + 10) / 20) * (16 * 37.8 - 38),
      200,
    ];
    await mouseDrag(page, [at(-4), at(3)]);
    const marks = line.getByTestId('drawing-line-marks').locator('li');
    await expect(marks).toHaveCount(1);
    await expect(marks).toContainText('−4; 3');
    // D15: the open end is an empty circle, the closed one a full circle.
    expect(await ink(page, ...at(-4))).toBe(0);
    expect(await ink(page, ...at(3))).toBeGreaterThan(0);
    await marks.getByTestId('drawing-line-remove').click();
    await expect(marks).toHaveCount(0);
    expect(await ink(page, ...at(-4))).toBeGreaterThan(0);
  });
});

test.describe('P28: undo during a drag', () => {
  test('RYS-03, DAN-03: Ctrl+Y during erasing changes nothing', async ({ page }) => {
    await openBoard(page);
    await selectTool(page, 'pen');
    for (const y of [120, 220]) {
      await mouseDrag(page, [
        [100, y],
        [400, y],
      ]);
    }
    await page.keyboard.press('Control+z');
    expect(await ink(page, 250, 220)).toBe(0);
    await selectTool(page, 'eraser');
    const { x, y } = await origin(page);
    await page.mouse.move(x + 250, y + 80);
    await page.mouse.down();
    await page.mouse.move(x + 250, y + 150, { steps: 8 });
    expect(await ink(page, 250, 120)).toBe(0);
    await page.keyboard.press('Control+y');
    await page.keyboard.press('Control+z');
    expect(await ink(page, 250, 220)).toBe(0);
    expect(await ink(page, 250, 120)).toBe(0);
    await page.mouse.up();
    expect(await ink(page, 250, 120)).toBe(0);
    // After the lift undo works again and brings back exactly what was erased.
    await page.keyboard.press('Control+z');
    expect(await ink(page, 250, 120)).toBeGreaterThan(0);
    expect(await ink(page, 250, 220)).toBe(0);
  });
});
