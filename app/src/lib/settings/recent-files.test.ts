// @vitest-environment happy-dom
// The autosave interval setting (DAN-02 K1, D7) and the recent files list (DAN-01 K4).
import { beforeEach, describe, expect, it } from 'vitest';
import {
  clampAutosaveMinutes,
  DEFAULT_AUTOSAVE_MINUTES,
  isAutosaveMinutes,
  loadAutosaveMinutes,
  loadRecentFiles,
  MAX_AUTOSAVE_MINUTES,
  MIN_AUTOSAVE_MINUTES,
  saveAutosaveMinutes,
  saveRecentFiles,
} from './recent-files';

const KEY = 'tablica.autosaveMinutes';

beforeEach(() => {
  localStorage.clear();
});

describe('DAN-02 K1, D7: autosave interval', () => {
  it('DAN-02 K1, D7: the range is 1–60 minutes and the default is 2', () => {
    expect(MIN_AUTOSAVE_MINUTES).toBe(1);
    expect(MAX_AUTOSAVE_MINUTES).toBe(60);
    expect(DEFAULT_AUTOSAVE_MINUTES).toBe(2);
  });

  it.each([
    [0, 1],
    [-5, 1],
    [1, 1],
    [61, 60],
    [75, 60],
    [60, 60],
    [1.4, 1],
    [2.5, 3],
    [59.6, 60],
    [0.4, 1],
  ])('DAN-02 K1, D7: clampAutosaveMinutes(%s) gives %s', (value, expected) => {
    expect(clampAutosaveMinutes(value)).toBe(expected);
  });

  it('DAN-02 K1, D7: a value that is not a number gives the default interval', () => {
    expect(clampAutosaveMinutes(Number.NaN)).toBe(DEFAULT_AUTOSAVE_MINUTES);
    expect(clampAutosaveMinutes(Number.POSITIVE_INFINITY)).toBe(DEFAULT_AUTOSAVE_MINUTES);
    expect(clampAutosaveMinutes(Number(''))).toBe(1);
  });

  it('DAN-02 K1, D7: isAutosaveMinutes accepts whole minutes 1–60 and null (off) only', () => {
    for (const value of [null, 1, 2, 30, 60]) expect(isAutosaveMinutes(value)).toBe(true);
    for (const value of [0, 61, 1.5, -1, Number.NaN, '5', undefined, true, {}]) {
      expect(isAutosaveMinutes(value)).toBe(false);
    }
  });

  it('DAN-02 K1: without a remembered value the interval is the default 2 minutes', () => {
    expect(loadAutosaveMinutes()).toBe(DEFAULT_AUTOSAVE_MINUTES);
  });

  it('DAN-02 K1, D7: the interval and the switched-off state are remembered on the device', () => {
    saveAutosaveMinutes(15);
    expect(localStorage.getItem(KEY)).toBe('15');
    expect(loadAutosaveMinutes()).toBe(15);
    saveAutosaveMinutes(null);
    expect(loadAutosaveMinutes()).toBeNull();
    saveAutosaveMinutes(60);
    expect(loadAutosaveMinutes()).toBe(60);
  });

  it('DAN-02 K1, D7: a remembered value outside the range or damaged gives the default', () => {
    for (const raw of ['0', '61', '1.5', '"10"', 'not json', '[]']) {
      localStorage.setItem(KEY, raw);
      expect(loadAutosaveMinutes()).toBe(DEFAULT_AUTOSAVE_MINUTES);
    }
  });
});

describe('DAN-01 K4: recent files', () => {
  it('DAN-01 K4: the list is remembered on the device, at most 10 paths', () => {
    expect(loadRecentFiles()).toEqual([]);
    const paths = Array.from({ length: 12 }, (_, index) => `/l/${index}.tablica`);
    saveRecentFiles(paths);
    expect(loadRecentFiles()).toEqual(paths.slice(0, 10));
    localStorage.setItem('tablica.recentFiles', '[1, ""]');
    expect(loadRecentFiles()).toEqual([]);
  });
});
