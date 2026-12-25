import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

interface TauriConfig {
  app: { security: { csp: string } };
}

const config = JSON.parse(
  readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8'),
) as TauriConfig;

function directive(name: string): string[] {
  const entry = config.app.security.csp
    .split(';')
    .map((part) => part.trim().split(/\s+/))
    .find(([key]) => key === name);
  return entry?.slice(1) ?? [];
}

test('DAN-01, DAN-02: the content security policy lets the interface reach the file commands', () => {
  // Without these sources the web view blocks the raw IPC channel (http://ipc.localhost on
  // Windows and Android, ipc: on Linux).
  expect(directive('connect-src')).toEqual(["'self'", 'ipc:', 'http://ipc.localhost']);
});

test('NF-05: the content security policy allows no internet sources', () => {
  expect(directive('default-src')).toEqual(["'self'"]);
  const hosts = config.app.security.csp.match(/\b(?:https?|wss?):[^\s;]*/g);
  expect(hosts).toEqual(['http://ipc.localhost']);
});
