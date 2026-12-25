// Smoke test of the built desktop application through tauri-driver (WebDriver).
// Requires: a debug build (`pnpm tauri build --debug --no-bundle`), `tauri-driver` on PATH and
// the platform WebDriver (msedgedriver on Windows, WebKitWebDriver on Linux).
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { Builder, By, Capabilities, Key, Origin, until } from 'selenium-webdriver';

/** The ZIP library of the program itself. */
const { strFromU8, strToU8, unzipSync, zipSync } = createRequire(
  new URL('../app/package.json', import.meta.url),
)('fflate');

const binary = fileURLToPath(
  new URL(
    `../src-tauri/target/debug/tablica${process.platform === 'win32' ? '.exe' : ''}`,
    import.meta.url,
  ),
);

/** @type {import('node:child_process').ChildProcess | undefined} */
let driverProcess;
/** @type {import('selenium-webdriver').WebDriver | undefined} */
let driver;

const DRIVER_URL = 'http://127.0.0.1:4444/';

/** Waits until tauri-driver accepts connections. */
async function waitForDriver(timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      await fetch(`${DRIVER_URL}status`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error('tauri-driver did not start');
}

before(async () => {
  assert.ok(existsSync(binary), `Application binary not found: ${binary}`);
  driverProcess = spawn('tauri-driver', [], { stdio: [null, process.stdout, process.stderr] });
  await waitForDriver();
  const capabilities = new Capabilities();
  capabilities.set('tauri:options', { application: binary });
  capabilities.setBrowserName('wry');
  driver = await new Builder().withCapabilities(capabilities).usingServer(DRIVER_URL).build();
});

after(async () => {
  await driver?.quit();
  driverProcess?.kill();
});

test('PLAT-01, PLAT-02: application starts and shows an empty board', async () => {
  assert.ok(driver);
  const board = await driver.wait(until.elementLocated(By.css('[data-testid="board"]')), 15000);
  assert.ok(await board.isDisplayed());
  assert.equal(await driver.getTitle(), 'Tablica');
  assert.equal(await board.getText(), '');
});

// The frontend tests replace the file commands with a mock, so only this test shows that the built
// program (its security policy, the IPC channel and the Rust commands) really writes a lesson.
// The lesson is opened from "Recent files", because WebDriver cannot operate system dialogs.
test('DAN-01: the built application opens a lesson and saves changes to its file', async () => {
  assert.ok(driver);
  const current = driver;
  const folder = mkdtempSync(join(tmpdir(), 'tablica-'));
  const file = join(folder, 'Próba żółw.tablica');
  const layer = { id: 'smoke', pluginId: 'layer-drawing', pluginVersion: null };
  const json = (/** @type {unknown} */ value) => strToU8(JSON.stringify(value));
  writeFileSync(
    file,
    zipSync({
      'manifest.json': json({ format: 'tablica', formatVersion: 1 }),
      'document.json': json({
        schemaVersion: 1,
        layers: [{ ...layer, schemaVersion: null, data: null }],
      }),
    }),
  );
  const recentKey = 'tablica.recentFiles';
  const previous = await current.executeScript(
    'return localStorage.getItem(arguments[0])',
    recentKey,
  );
  try {
    await current.executeScript(
      'localStorage.setItem(arguments[0], arguments[1])',
      recentKey,
      JSON.stringify([file]),
    );
    await current.navigate().refresh();
    const menu = By.css('[data-testid="file-menu"]');
    await (await current.wait(until.elementLocated(menu), 15000)).click();
    await (
      await current.wait(until.elementLocated(By.css('[data-testid="recent-file"]')), 5000)
    ).click();
    const title = await current.findElement(By.css('[data-testid="lesson-title"]'));
    // The title is read from the page: on WebKitGTK the driver's own getText() did not return it,
    // although the lesson was open. The log keeps both, with the time of opening.
    const started = Date.now();
    const shown = () => current.executeScript('return arguments[0].textContent', title);
    await current.wait(
      async () => String(await shown()).includes('Próba żółw'),
      10000,
      'the lesson was not opened',
    );
    console.log(
      `Lesson opened in ${Date.now() - started} ms, getText: ${JSON.stringify(await title.getText())}`,
    );
    await current.wait(
      until.elementLocated(By.css('.layer[data-plugin-id="layer-drawing"][data-status="ready"]')),
      10000,
    );
    await current.findElement(By.css('[data-tool="layer-drawing/pen"]')).click();
    const board = await current.findElement(By.css('[data-testid="board"]'));
    await current
      .actions()
      .move({ origin: Origin.VIEWPORT, ...(await center(board)) })
      .press()
      .move({ origin: Origin.POINTER, x: 60, y: 30 })
      .release()
      .perform();
    const dirty = async () => (await title.getAttribute('data-dirty')) === 'true';
    await current.wait(dirty, 5000, 'the stroke did not change the lesson');
    await current.actions().keyDown(Key.CONTROL).sendKeys('s').keyUp(Key.CONTROL).perform();
    await current.wait(async () => !(await dirty()), 10000, 'the lesson was not saved');

    const entries = unzipSync(readFileSync(file));
    const saved = JSON.parse(strFromU8(entries['document.json']));
    assert.equal(saved.layers.length, 1);
    assert.equal(saved.layers[0].data, 'layers/smoke.json');
    assert.match(strFromU8(entries['layers/smoke.json']), /"points"/);
  } catch (error) {
    console.error('State of the program:', await programState(current, file));
    throw error;
  } finally {
    await current.executeScript(
      'if (arguments[1] === null) localStorage.removeItem(arguments[0]); else localStorage.setItem(arguments[0], arguments[1])',
      recentKey,
      previous,
    );
    rmSync(folder, { recursive: true, force: true });
  }
});

/** What the program shows and how its IPC channel answers, to explain a failure in the CI log. */
async function programState(
  /** @type {import('selenium-webdriver').WebDriver} */ current,
  /** @type {string} */ file,
) {
  try {
    await current.manage().setTimeouts({ script: 10000 });
    return await current.executeAsyncScript(
      `const [path, done] = arguments;
      const text = (id) => document.querySelector('[data-testid="' + id + '"]')?.textContent.trim();
      const state = { title: text('lesson-title'), notices: text('notices'), agent: navigator.userAgent };
      const blocked = [];
      document.addEventListener('securitypolicyviolation', (event) => blocked.push(event.blockedURI));
      const finish = (read) => done(JSON.stringify({ ...state, blocked, read }));
      setTimeout(() => finish('no answer in 5 s'), 5000);
      window.__TAURI_INTERNALS__.invoke('lesson_read', { path }).then(
        (value) => finish(Object.prototype.toString.call(value) + ' ' + (value.byteLength ?? value.length)),
        (error) => finish('error: ' + error),
      );`,
      file,
    );
  } catch (error) {
    return `unknown (${String(error)})`;
  }
}

/** Centre of an element in window coordinates. */
async function center(/** @type {import('selenium-webdriver').WebElement} */ element) {
  const { x, y, width, height } = await element.getRect();
  return { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
}
