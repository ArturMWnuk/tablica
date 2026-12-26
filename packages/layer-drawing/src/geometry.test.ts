// Geometry of erasing, selecting and transforming (RYS-03, RYS-04, RYS-14), the laser trail
// (RYS-12) and reading of texts (RYS-13).
import { describe, expect, it } from 'vitest';
import {
  distanceToStroke,
  elementsInPolygon,
  elementsInRect,
  eraseFragments,
  hitElement,
  inPolygon,
  scaleElements,
  strokesTouched,
  translateElements,
} from './geometry';
import { LASER_FADE_MS, laserAlpha, LaserTrail } from './laser';
import { replaceContent, type DrawingData } from './model';
import { scaleFactors } from './selection';
import type { Stroke } from './stroke';
import { normalizeFontSize, readText, type TextElement } from './text';

function line(id: string, from: [number, number], to: [number, number], width = 4): Stroke {
  return {
    id,
    tool: 'pen',
    color: '#000000',
    width,
    points: [
      [from[0], from[1], 0.5, 0],
      [to[0], to[1], 0.5, 0],
    ],
  };
}

const text: TextElement = {
  id: 't',
  x: 100,
  y: 100,
  text: 'Ala',
  size: 20,
  color: '#000000',
  bold: false,
  italic: false,
};

describe('RYS-03: eraser of whole strokes', () => {
  it('RYS-03: a stroke is touched within half its width plus the tolerance', () => {
    const stroke = line('a', [0, 0], [100, 0], 4);
    // 2 px half width + 8 px tolerance.
    expect(strokesTouched([stroke], { x: 50, y: 10 }, { x: 50, y: 10 }, 8).has('a')).toBe(true);
    expect(strokesTouched([stroke], { x: 50, y: 10.5 }, { x: 50, y: 10.5 }, 8).has('a')).toBe(
      false,
    );
  });

  it('RYS-03: a fast eraser path crossing a stroke between samples still touches it', () => {
    const stroke = line('a', [50, 0], [50, 100]);
    expect(strokesTouched([stroke], { x: 0, y: 50 }, { x: 100, y: 50 }, 0).has('a')).toBe(true);
    expect(distanceToStroke({ x: 0, y: 50 }, stroke)).toBe(50);
  });
});

describe('RYS-04: eraser of fragments', () => {
  it('RYS-04: cutting the middle of a stroke leaves two independent strokes', () => {
    const stroke = line('a', [0, 0], [100, 0], 2);
    const result = eraseFragments([stroke], { x: 50, y: -20 }, { x: 50, y: 20 }, 5);
    expect(result).toHaveLength(2);
    const [left, right] = result;
    expect(new Set(result.map((item) => item.id)).size).toBe(2);
    expect(result.every((item) => item.id !== 'a')).toBe(true);
    // Points within radius + half width (6 px) of the cut are gone.
    expect(Math.max(...(left?.points.map(([x]) => x) ?? []))).toBeLessThan(44.5);
    expect(Math.min(...(right?.points.map(([x]) => x) ?? []))).toBeGreaterThan(55.5);
    expect(left?.points[0]).toEqual([0, 0, 0.5, 0]);
    expect(right?.points.at(-1)).toEqual([100, 0, 0.5, 0]);
    expect(left).toMatchObject({ tool: 'pen', color: '#000000', width: 2 });
  });

  it('RYS-04: strokes out of reach stay the same objects; a stroke fully covered disappears', () => {
    const far = line('far', [0, 100], [100, 100]);
    const dot: Stroke = { ...line('dot', [50, 0], [50, 0]), points: [[50, 0, 0.5, 0]] };
    const result = eraseFragments([far, dot], { x: 45, y: 0 }, { x: 55, y: 0 }, 5);
    expect(result).toEqual([far]);
    expect(result[0]).toBe(far);
  });
});

describe('RYS-14: selection geometry', () => {
  const content = {
    objects: [],
    shapes: [],
    strokes: [line('a', [0, 0], [10, 10]), line('b', [50, 50], [90, 60])],
    texts: [text],
  };

  it('RYS-14: click hits the topmost element within the tolerance', () => {
    expect(hitElement(content, { x: 5, y: 5 }, 8)?.item.id).toBe('a');
    expect(hitElement(content, { x: 105, y: 105 }, 8)?.item.id).toBe('t');
    expect(hitElement(content, { x: 300, y: 300 }, 8)).toBeUndefined();
  });

  it('RYS-14: rectangle and lasso select elements lying entirely inside', () => {
    expect(
      elementsInRect(content, { x: -1, y: -1, width: 95, height: 65 }).map(({ item }) => item.id),
    ).toEqual(['a', 'b']);
    expect(
      elementsInRect(content, { x: -1, y: -1, width: 60, height: 60 }).map(({ item }) => item.id),
    ).toEqual(['a']);
    const triangle = [
      { x: -10, y: -10 },
      { x: 20, y: -10 },
      { x: -10, y: 20 },
    ];
    expect(inPolygon({ x: 1, y: 1 }, triangle)).toBe(true);
    expect(inPolygon({ x: 30, y: 30 }, triangle)).toBe(false);
    expect(elementsInPolygon(content, triangle).map(({ item }) => item.id)).toEqual([]);
    const square = [
      { x: -5, y: -5 },
      { x: 20, y: -5 },
      { x: 20, y: 20 },
      { x: -5, y: 20 },
    ];
    expect(elementsInPolygon(content, square).map(({ item }) => item.id)).toEqual(['a']);
  });

  it('RYS-14: moving and scaling keep identifiers; texts scale their font size', () => {
    const ids = new Set(['b', 't']);
    const moved = translateElements(content, ids, 10, -5);
    expect(moved.strokes[0]).toBe(content.strokes[0]);
    expect(moved.strokes[1]?.points.map(([x, y]) => [x, y])).toEqual([
      [60, 45],
      [100, 55],
    ]);
    expect(moved.texts[0]).toMatchObject({ id: 't', x: 110, y: 95 });
    const scaled = scaleElements(content, ids, { x: 50, y: 50 }, 2, 2);
    expect(scaled.strokes[1]?.points.map(([x, y]) => [x, y])).toEqual([
      [50, 50],
      [130, 70],
    ]);
    expect(scaled.strokes[1]?.width).toBe(4);
    expect(scaled.texts[0]).toMatchObject({ x: 150, y: 150, size: 40 });
  });

  it('RYS-14: corner scaling, with Shift proportional', () => {
    const anchor = { x: 0, y: 0 };
    const corner = { x: 100, y: 50 };
    expect(scaleFactors(anchor, corner, { x: 200, y: 75 }, false)).toEqual({ sx: 2, sy: 1.5 });
    expect(scaleFactors(anchor, corner, { x: 200, y: 75 }, true)).toEqual({ sx: 2, sy: 2 });
    // Elements do not flip or collapse.
    expect(scaleFactors(anchor, corner, { x: -50, y: -50 }, false)).toEqual({
      sx: 0.05,
      sy: 0.05,
    });
  });

  it('RYS-14: a replacement command restores exactly the previous elements', () => {
    const data: DrawingData = {
      objects: [],
      shapes: [],
      strokes: [...content.strokes],
      texts: [...content.texts],
    };
    const after = translateElements(content, new Set(['a']), 1, 1);
    const command = replaceContent(content, after);
    command.apply(data);
    expect(data.strokes[0]).toBe(after.strokes[0]);
    command.revert(data);
    expect(data.strokes[0]).toBe(content.strokes[0]);
    expect(data.texts[0]).toBe(text);
  });
});

describe('RYS-12: laser trail', () => {
  it('RYS-12: the trail fades out linearly within D1 (2 s)', () => {
    expect(LASER_FADE_MS).toBe(2000);
    expect(laserAlpha(0)).toBe(1);
    expect(laserAlpha(1000)).toBe(0.5);
    expect(laserAlpha(1500)).toBe(0.25);
    expect(laserAlpha(2000)).toBe(0);
    expect(laserAlpha(5000)).toBe(0);
  });

  it('RYS-12: faded points are dropped and the trail disappears after 2 s', () => {
    let now = 0;
    const trail = new LaserTrail(() => now);
    trail.start({ x: 0, y: 0 });
    now = 500;
    trail.extend({ x: 10, y: 0 });
    now = 1000;
    trail.extend({ x: 20, y: 0 });
    trail.end();
    expect(trail.prune()).toBe(true);
    expect(trail.paths[0]).toHaveLength(3);
    now = 2400;
    // The first point is gone; one point before the visible part is kept for its segment.
    expect(trail.prune()).toBe(true);
    expect(trail.paths[0]?.map(({ x }) => x)).toEqual([0, 10, 20]);
    now = 2600;
    trail.prune();
    expect(trail.paths[0]?.map(({ x }) => x)).toEqual([10, 20]);
    now = 3001;
    expect(trail.prune()).toBe(false);
    expect(trail.paths).toEqual([]);
  });
});

describe('RYS-13: reading texts', () => {
  it('RYS-13: a valid text is read with its style; invalid values are rejected', () => {
    expect(readText({ ...text, text: 'Zażółć\ngęślą jaźń', bold: true })).toEqual({
      ...text,
      text: 'Zażółć\ngęślą jaźń',
      bold: true,
    });
    expect(readText({ ...text, text: '' })).toBeUndefined();
    expect(readText({ ...text, color: 'red' })).toBeUndefined();
    expect(readText({ ...text, x: Number.NaN })).toBeUndefined();
    expect(readText({ ...text, size: 9999 })?.size).toBe(400);
    expect(normalizeFontSize(1)).toBe(6);
  });
});
