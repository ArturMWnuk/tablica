import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

// The File menu in the running interface (DAN-01 K4) with the Tauri file commands answered from
// memory: Save writes the archive, New clears the board, Recent files opens it again; a damaged
// file gives a message (DAN-01 K3).

const board = (page: Page) => page.getByTestId('board');

type ChangesAnswer = 'save' | 'discard' | 'cancel';

/** A question with the Save / Don't save / Cancel buttons, as the dialog mock received it. */
interface AskedQuestion {
  message: string;
  buttons: string[];
}

/**
 * Replaces the Tauri mock with one that keeps files and the recovery copy in memory. Dialogs
 * answer from `saveAnswers` (Save as and Open, in order) and `changesAnswers` (the question about
 * unsaved changes, P21 a).
 */
async function memoryFiles(
  page: Page,
  saveAnswers: string[],
  changesAnswers: ChangesAnswer[] = [],
): Promise<void> {
  await page.addInitScript(
    ({ answers, changes }: { answers: string[]; changes: ChangesAnswer[] }) => {
      const files = new Map<string, Uint8Array>();
      const questions: AskedQuestion[] = [];
      const w = window as unknown as Record<string, unknown>;
      const internals = w['__TAURI_INTERNALS__'] as Record<string, unknown>;
      const calls = w['__TAURI_MOCK_CALLS__'] as Array<{ cmd: string; args: unknown }>;
      w['__FILES__'] = files;
      w['__QUESTIONS__'] = questions;
      internals['invoke'] = (
        cmd: string,
        args: unknown,
        options?: { headers?: Record<string, string> },
      ) => {
        calls.push({ cmd, args });
        const header = (name: string) => decodeURIComponent(options?.headers?.[name] ?? '');
        switch (cmd) {
          case 'plugin:dialog|save':
          case 'plugin:dialog|open':
            return Promise.resolve(answers.shift() ?? null);
          case 'plugin:dialog|message': {
            const { message, buttons } = args as {
              message: string;
              buttons?: { YesNoCancelCustom?: [string, string, string] };
            };
            const labels = buttons?.YesNoCancelCustom;
            if (!labels) return Promise.resolve('Yes');
            questions.push({ message, buttons: [...labels] });
            // The dialog returns the text of the chosen button.
            const index = ['save', 'discard', 'cancel'].indexOf(changes.shift() ?? 'cancel');
            return Promise.resolve(labels[index]);
          }
          case 'lesson_write':
            files.set(header('path'), new Uint8Array(args as Uint8Array));
            return Promise.resolve(null);
          case 'lesson_read': {
            const bytes = files.get((args as { path: string }).path);
            return bytes ? Promise.resolve(bytes.slice()) : Promise.reject(new Error('ENOENT'));
          }
          default:
            return Promise.resolve(cmd.startsWith('plugin:dialog|') ? true : null);
        }
      };
    },
    { answers: saveAnswers, changes: changesAnswers },
  );
}

const savedPaths = (page: Page) =>
  page.evaluate(() => [
    ...(window as unknown as { __FILES__: Map<string, Uint8Array> }).__FILES__.keys(),
  ]);

const questions = (page: Page) =>
  page.evaluate(() => (window as unknown as { __QUESTIONS__: AskedQuestion[] }).__QUESTIONS__);

async function openBoard(page: Page): Promise<void> {
  await page.goto('/');
  await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(3);
  await expect(page.getByTestId('tool')).not.toHaveCount(0);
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

/** Alpha of the drawing canvas at a board point: 0 where nothing is drawn. */
async function inkAt(page: Page, x: number, y: number): Promise<number> {
  return board(page).evaluate(
    (element, [px, py]) => {
      const canvas = element.querySelector<HTMLCanvasElement>('canvas.drawing-canvas');
      const context = canvas?.getContext('2d');
      if (!canvas || !context) throw new Error('No drawing canvas');
      const ratio = canvas.width / element.clientWidth;
      return context.getImageData(Math.round(px * ratio), Math.round(py * ratio), 1, 1).data[3]!;
    },
    [x, y] as const,
  );
}

test('DAN-01: Save, New and Recent files through the File menu keep the stroke', async ({
  page,
}) => {
  await memoryFiles(page, ['C:\\Lekcje\\Żółw']);
  await openBoard(page);
  await mouseStroke(page, [
    [100, 200],
    [300, 200],
  ]);
  await expect.poll(() => inkAt(page, 200, 200)).toBeGreaterThan(0);
  await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'true');

  await page.keyboard.press('Control+s');
  await expect(page.getByTestId('lesson-title')).toHaveText('Żółw.tablica');
  await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'false');
  const saved = await page.evaluate(() => [
    ...(window as unknown as { __FILES__: Map<string, Uint8Array> }).__FILES__.keys(),
  ]);
  expect(saved).toEqual(['C:\\Lekcje\\Żółw.tablica']);

  await page.getByTestId('file-menu').click();
  await page.getByTestId('file-new').click();
  await expect(page.getByTestId('lesson-title')).not.toHaveText('Żółw.tablica');
  await expect(board(page).locator(':scope > .layer[data-status="ready"]')).toHaveCount(3);
  await expect.poll(() => inkAt(page, 200, 200)).toBe(0);

  await page.getByTestId('file-menu').click();
  await page.getByTestId('recent-file').filter({ hasText: 'Żółw.tablica' }).click();
  await expect(page.getByTestId('lesson-title')).toHaveText('Żółw.tablica');
  await expect.poll(() => inkAt(page, 200, 200)).toBeGreaterThan(0);
  // The opened lesson starts with an empty history.
  await expect(page.getByTestId('undo')).toBeDisabled();
});

test('DAN-01: Ctrl+Shift+S, Ctrl+N and Ctrl+O run Save as, New and Open', async ({ page }) => {
  // Answers of the dialogs in order: Save as, then Open.
  await memoryFiles(page, ['/lekcje/druga.tablica', '/lekcje/druga.tablica']);
  await openBoard(page);
  await mouseStroke(page, [
    [100, 250],
    [300, 250],
  ]);
  await expect.poll(() => inkAt(page, 200, 250)).toBeGreaterThan(0);
  await page.keyboard.press('Control+Shift+s');
  await expect(page.getByTestId('lesson-title')).toHaveText('druga.tablica');
  await page.keyboard.press('Control+n');
  await expect(page.getByTestId('lesson-title')).not.toHaveText('druga.tablica');
  await expect.poll(() => inkAt(page, 200, 250)).toBe(0);
  await page.keyboard.press('Control+o');
  await expect(page.getByTestId('lesson-title')).toHaveText('druga.tablica');
  await expect.poll(() => inkAt(page, 200, 250)).toBeGreaterThan(0);
});

test('DAN-01: a damaged file gives a message and the board keeps working', async ({ page }) => {
  await memoryFiles(page, []);
  await page.addInitScript(() => {
    localStorage.setItem('tablica.recentFiles', JSON.stringify(['/zepsuty.tablica']));
  });
  await openBoard(page);
  await page.evaluate(() =>
    (window as unknown as { __FILES__: Map<string, Uint8Array> }).__FILES__.set(
      '/zepsuty.tablica',
      new TextEncoder().encode('this is not a lesson'),
    ),
  );
  await page.getByTestId('file-menu').click();
  await page.getByTestId('recent-file').click();
  await expect(page.locator('[data-notice="notice.fileCorrupt"]')).toContainText('zepsuty.tablica');
  await mouseStroke(page, [
    [100, 300],
    [300, 300],
  ]);
  await expect.poll(() => inkAt(page, 200, 300)).toBeGreaterThan(0);
});

test.describe('in Polish', () => {
  test.use({ locale: 'pl-PL' });

  test("DAN-01, P21 a: unsaved changes are asked about with Save, Don't save and Cancel", async ({
    page,
  }) => {
    // New: Cancel, then Save (a lesson without a file: Save as), then Open: Don't save.
    await memoryFiles(page, ['/lekcje/p21', '/lekcje/p21.tablica'], ['cancel', 'save', 'discard']);
    await openBoard(page);
    await mouseStroke(page, [
      [100, 200],
      [300, 200],
    ]);
    await expect.poll(() => inkAt(page, 200, 200)).toBeGreaterThan(0);

    await page.keyboard.press('Control+n');
    await expect.poll(async () => (await questions(page)).length).toBe(1);
    const [first] = await questions(page);
    expect(first?.buttons).toEqual(['Zapisz', 'Nie zapisuj', 'Anuluj']);
    expect(first?.message).toContain('Lekcja bez nazwy');
    // Cancel: the stroke stays.
    await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'true');
    expect(await inkAt(page, 200, 200)).toBeGreaterThan(0);

    // Save: Save as writes the file, then New clears the board.
    await page.getByTestId('file-menu').click();
    await page.getByTestId('file-new').click();
    await expect.poll(() => inkAt(page, 200, 200)).toBe(0);
    expect(await savedPaths(page)).toEqual(['/lekcje/p21.tablica']);
    await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'false');

    // Don't save: Open goes on and the new stroke is not written anywhere.
    await mouseStroke(page, [
      [100, 300],
      [300, 300],
    ]);
    await expect.poll(() => inkAt(page, 200, 300)).toBeGreaterThan(0);
    await page.keyboard.press('Control+o');
    await expect(page.getByTestId('lesson-title')).toHaveText('p21.tablica');
    await expect.poll(() => inkAt(page, 200, 200)).toBeGreaterThan(0);
    expect(await inkAt(page, 200, 300)).toBe(0);
    expect(await questions(page)).toHaveLength(3);
    expect(await savedPaths(page)).toEqual(['/lekcje/p21.tablica']);
  });
});

test('DAN-01 K4: Save as, Save and Open clicked in the File menu', async ({ page }) => {
  // Dialog answers in order: Save as, then Open.
  await memoryFiles(page, ['/lekcje/menu', '/lekcje/menu.tablica'], ['discard']);
  await openBoard(page);
  await mouseStroke(page, [
    [100, 200],
    [300, 200],
  ]);
  await page.getByTestId('file-menu').click();
  await page.getByTestId('file-save-as').click();
  await expect(page.getByTestId('lesson-title')).toHaveText('menu.tablica');
  await expect(page.getByTestId('file-menu-list')).toBeHidden();
  const firstSave = await page.evaluate(() =>
    (window as unknown as { __FILES__: Map<string, Uint8Array> }).__FILES__
      .get('/lekcje/menu.tablica')!
      .slice(),
  );

  await mouseStroke(page, [
    [100, 300],
    [300, 300],
  ]);
  await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'true');
  await page.getByTestId('file-menu').click();
  await page.getByTestId('file-save').click();
  // Saved in place, without a dialog: the file changed and the lesson is clean.
  await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'false');
  const secondSave = await page.evaluate(
    () =>
      (window as unknown as { __FILES__: Map<string, Uint8Array> }).__FILES__.get(
        '/lekcje/menu.tablica',
      )!.length,
  );
  expect(secondSave).not.toBe(firstSave.length);
  expect(await savedPaths(page)).toEqual(['/lekcje/menu.tablica']);

  // New, a stroke, then Open from the menu (Don't save): the saved lesson with both strokes.
  await page.keyboard.press('Control+n');
  await expect.poll(() => inkAt(page, 200, 300)).toBe(0);
  await mouseStroke(page, [
    [100, 100],
    [300, 100],
  ]);
  await page.getByTestId('file-menu').click();
  await page.getByTestId('file-open').click();
  await expect(page.getByTestId('lesson-title')).toHaveText('menu.tablica');
  await expect.poll(() => inkAt(page, 200, 300)).toBeGreaterThan(0);
  expect(await inkAt(page, 200, 200)).toBeGreaterThan(0);
  expect(await inkAt(page, 200, 100)).toBe(0);
});

test('DAN-02 K1, D7: the autosave field keeps 1–60 minutes, switches off and is remembered', async ({
  page,
}) => {
  await openBoard(page);
  const enabled = page.getByTestId('autosave-enabled');
  const minutes = page.getByTestId('autosave-minutes');
  const stored = () => page.evaluate(() => localStorage.getItem('tablica.autosaveMinutes'));
  await expect(enabled).toBeChecked();
  await expect(minutes).toHaveValue('2');

  await minutes.fill('0');
  await minutes.blur();
  await expect(minutes).toHaveValue('1');
  expect(await stored()).toBe('1');
  await minutes.fill('75');
  await minutes.blur();
  await expect(minutes).toHaveValue('60');
  expect(await stored()).toBe('60');
  await minutes.fill('7');
  await minutes.blur();
  await expect(minutes).toHaveValue('7');

  await enabled.uncheck();
  await expect(minutes).toBeDisabled();
  expect(await stored()).toBe('null');
  await page.reload();
  await expect(page.getByTestId('autosave-enabled')).not.toBeChecked();
  await expect(page.getByTestId('autosave-minutes')).toBeDisabled();

  await page.getByTestId('autosave-enabled').check();
  await expect(page.getByTestId('autosave-minutes')).toBeEnabled();
  await page.getByTestId('autosave-minutes').fill('45');
  await page.getByTestId('autosave-minutes').blur();
  await page.reload();
  await expect(page.getByTestId('autosave-enabled')).toBeChecked();
  await expect(page.getByTestId('autosave-minutes')).toHaveValue('45');
});

test('RYS-13, DAN-01 K4: Ctrl+S in the text field saves the text being typed', async ({ page }) => {
  await memoryFiles(page, ['/lekcje/tekst', '/lekcje/tekst.tablica']);
  await openBoard(page);
  await page.locator('[data-testid="tool"][data-tool="layer-drawing/text"]').click();
  const box = await board(page).boundingBox();
  if (!box) throw new Error('Board not visible');
  await page.mouse.click(box.x + 120, box.y + 120);
  const field = page.getByTestId('drawing-text-editor');
  await expect(field).toBeFocused();
  await page.keyboard.type('Zażółć');
  await page.keyboard.press('Control+s');
  await expect(page.getByTestId('lesson-title')).toHaveText('tekst.tablica');
  await expect(page.getByTestId('lesson-title')).toHaveAttribute('data-dirty', 'false');

  // The text is in the file: a new lesson, then the saved one opened again.
  await page.keyboard.press('Control+n');
  await expect(page.getByTestId('lesson-title')).not.toHaveText('tekst.tablica');
  await page.keyboard.press('Control+o');
  await expect(page.getByTestId('lesson-title')).toHaveText('tekst.tablica');
  await page.locator('[data-testid="tool"][data-tool="layer-drawing/text"]').click();
  await page.mouse.click(box.x + 130, box.y + 135);
  await expect(field).toHaveValue('Zażółć');
});

test('DAN-01 K4: a held Ctrl+S opens only one Save dialog', async ({ page }) => {
  await memoryFiles(page, []);
  await openBoard(page);
  await mouseStroke(page, [
    [100, 200],
    [300, 200],
  ]);
  await page.evaluate(() => {
    for (const repeat of [false, true, true, true]) {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 's', code: 'KeyS', ctrlKey: true, repeat }),
      );
    }
  });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as unknown as { __TAURI_MOCK_CALLS__: Array<{ cmd: string }> }
          ).__TAURI_MOCK_CALLS__.filter((call) => call.cmd === 'plugin:dialog|save').length,
      ),
    )
    .toBe(1);
  await page.waitForTimeout(300);
  const dialogs = await page.evaluate(
    () =>
      (
        window as unknown as { __TAURI_MOCK_CALLS__: Array<{ cmd: string }> }
      ).__TAURI_MOCK_CALLS__.filter((call) => call.cmd === 'plugin:dialog|save').length,
  );
  expect(dialogs).toBe(1);
});
