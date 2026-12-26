// Painting of the backgrounds on a recording canvas (TLO-01, TLO-04–TLO-08).
import { describe, expect, it } from 'vitest';
import { type Background, DEFAULT_BACKGROUND, type ImageMode } from './model';
import { axisLabel, imageRect, paintBackground, PX_PER_MM, thinning, visibleLines } from './paint';

interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  alpha: number;
}

/** Records what is filled, written and drawn, in the coordinates of the view. */
class Recorder {
  readonly rects: Rectangle[] = [];
  readonly texts: { text: string; x: number; y: number }[] = [];
  readonly images: Rectangle[] = [];
  readonly clips: Rectangle[] = [];
  readonly patterns: { x: number; y: number; scale: number }[] = [];
  fillStyle: unknown = '#000000';
  globalAlpha = 1;
  private path: Rectangle[] = [];
  private shift = { x: 0, y: 0, scale: 1 };
  private readonly stack: (typeof this.shift)[] = [];

  save(): void {
    this.stack.push({ ...this.shift });
  }
  restore(): void {
    this.shift = this.stack.pop() ?? this.shift;
  }
  translate(x: number, y: number): void {
    this.shift = { ...this.shift, x: this.shift.x + x, y: this.shift.y + y };
  }
  scale(value: number): void {
    this.shift = { ...this.shift, scale: value };
  }
  beginPath(): void {
    this.path = [];
  }
  private box(x: number, y: number, width: number, height: number): Rectangle {
    return { x, y, width, height, color: String(this.fillStyle), alpha: this.globalAlpha };
  }
  rect(x: number, y: number, width: number, height: number): void {
    this.path.push(this.box(x, y, width, height));
  }
  fill(): void {
    this.rects.push(...this.path);
  }
  clip(): void {
    this.clips.push(...this.path);
  }
  fillRect(x: number, y: number, width: number, height: number): void {
    if (this.fillStyle === 'pattern') this.patterns.push({ ...this.shift });
    else this.rects.push(this.box(x, y, width, height));
  }
  fillText(text: string, x: number, y: number): void {
    this.texts.push({ text, x, y });
  }
  createPattern(): string {
    return 'pattern';
  }
  drawImage(_image: unknown, x: number, y: number, width: number, height: number): void {
    this.images.push(this.box(x, y, width, height));
  }
}

const VIEW = { width: 800, height: 600 };

function paint(
  settings: Partial<Background>,
  { camera = { x: 0, y: 0, zoom: 1 }, page = false } = {},
): Recorder {
  const recorder = new Recorder();
  paintBackground(
    {
      context: recorder as unknown as CanvasRenderingContext2D,
      camera,
      ...VIEW,
      ratio: 1,
      page: page ? { id: 'p', width: 400, height: 300 } : undefined,
    },
    { ...DEFAULT_BACKGROUND, ...settings },
    {} as CanvasImageSource,
  );
  return recorder;
}

/** Visible lines over the whole view, from the left (or from the top). */
const vertical = ({ rects }: Recorder) =>
  rects
    .filter(({ x, width, height }) => height === VIEW.height && x + width > 0 && x < VIEW.width)
    .sort((a, b) => a.x - b.x);
const horizontal = ({ rects }: Recorder) =>
  rects
    .filter(({ y, width, height }) => width === VIEW.width && y + height > 0 && y < VIEW.height)
    .sort((a, b) => a.y - b.y);

const middle = (line: Rectangle, side: 'x' | 'y') =>
  side === 'x' ? line.x + line.width / 2 : line.y + line.height / 2;

/** Every line is at a multiple of `step` from `start`, to one pixel, and none is missing. */
function expectSpacing(lines: Rectangle[], side: 'x' | 'y', step: number, start = 0): void {
  expect(lines.length).toBeGreaterThan(3);
  lines.forEach((line, index) => {
    const first = Math.round((middle(lines[0]!, side) - start) / step);
    const expected = start + (first + index) * step;
    expect(Math.abs(middle(line, side) - expected)).toBeLessThanOrEqual(1);
  });
}

describe('TLO-01: colour of the background', () => {
  it('TLO-01: the chosen colour fills the view; the default one leaves the colour of the board', () => {
    const [fill] = paint({ color: '#1f4d3a' }).rects;
    expect(fill).toMatchObject({ x: 0, y: 0, ...VIEW, color: '#1f4d3a' });
    expect(paint({ color: null }).rects).toEqual([]);
  });

  it('TLO-01: the colour of the lines does not depend on the colour of the background', () => {
    const { rects } = paint({ kind: 'grid', color: '#212121', lineColor: '#7cb342' });
    expect(rects[0]?.color).toBe('#212121');
    expect(new Set(rects.slice(1).map(({ color }) => color))).toEqual(new Set(['#7cb342']));
  });
});

describe('TLO-04: grid', () => {
  it('TLO-04: squares are 5 mm by default and as large as chosen (D14)', () => {
    const standard = paint({ kind: 'grid' });
    expectSpacing(vertical(standard), 'x', 18.9);
    expectSpacing(horizontal(standard), 'y', 18.9);
    expectSpacing(vertical(paint({ kind: 'grid', gridMm: 12 })), 'x', 12 * PX_PER_MM);
  });

  it('TLO-04: the grid scales with the zoom and moves with the board', () => {
    const camera = { x: 33, y: -210, zoom: 2.5 };
    const grid = paint({ kind: 'grid' }, { camera });
    expectSpacing(vertical(grid), 'x', 18.9 * 2.5, 33);
    expectSpacing(horizontal(grid), 'y', 18.9 * 2.5, -210);
  });

  it('TLO-04: the grid has no end: it covers the view 1 000 000 px away', () => {
    for (const distance of [1_000_000, -1_000_000]) {
      const grid = paint({ kind: 'grid' }, { camera: { x: distance, y: distance, zoom: 1 } });
      const lines = vertical(grid);
      expectSpacing(lines, 'x', 18.9, distance);
      expect(lines[0]!.x).toBeLessThanOrEqual(19);
      expect(lines.at(-1)!.x).toBeGreaterThanOrEqual(VIEW.width - 19);
    }
  });

  it('TLO-04: at a small zoom the lines are thinned out instead of merging', () => {
    const grid = paint({ kind: 'grid' }, { camera: { x: 0, y: 0, zoom: 0.1 } });
    expectSpacing(vertical(grid), 'x', 18.9 * 0.1 * 5);
    expect(thinning(0.4, 2.5, [5, 2])).toBe(10);
    expect(thinning(3, 2.5, [5, 2])).toBe(1);
  });

  it('TLO-04: only visible lines are painted', () => {
    const lines = visibleLines(10, 1, 0, -1005, 1, 100);
    expect(lines.length).toBeLessThanOrEqual(13);
    expect(lines.find(({ index }) => index === 105)?.position).toBe(45);
  });
});

describe('TLO-05: ruled lines', () => {
  it('TLO-05: horizontal lines at the chosen distance, without a margin', () => {
    const lines = paint({ kind: 'lines', linesMm: 10 });
    expectSpacing(horizontal(lines), 'y', 37.8);
    expect(vertical(lines)).toEqual([]);
  });

  it('TLO-05: the optional margin is one vertical line 20 mm from the left edge', () => {
    const lines = paint({ kind: 'lines', margin: true }, { camera: { x: 100, y: 0, zoom: 2 } });
    const [margin, ...others] = vertical(lines);
    expect(others).toEqual([]);
    expect(Math.abs(middle(margin!, 'x') - (100 + 2 * 75.6))).toBeLessThanOrEqual(1);
  });
});

describe('TLO-06: millimetre paper', () => {
  it('TLO-06: lines every 1 mm, thicker every 5 mm and the thickest every 10 mm', () => {
    const paper = paint({ kind: 'millimeter' });
    for (const lines of [vertical(paper), horizontal(paper)]) {
      const side = lines[0]!.height === VIEW.height ? 'x' : 'y';
      const thickness = (line: Rectangle) => (side === 'x' ? line.width : line.height);
      expectSpacing(lines, side, PX_PER_MM);
      const zero = lines.findIndex((line) => Math.abs(middle(line, side)) < 1.5);
      expect(new Set(lines.map(thickness)).size).toBe(3);
      const [thin, medium, thick] = [1, 5, 10].map((mm) => thickness(lines[zero + mm]!));
      expect(thin!).toBeLessThan(medium!);
      expect(medium!).toBeLessThan(thick!);
      for (let mm = 0; mm < 60; mm += 1) {
        const expected = mm % 10 === 0 ? thick : mm % 5 === 0 ? medium : thin;
        expect(thickness(lines[zero + mm]!), `${mm} mm`).toBe(expected);
      }
    }
  });

  it('TLO-06: at a small zoom only the thicker lines stay', () => {
    const paper = paint({ kind: 'millimeter' }, { camera: { x: 0, y: 0, zoom: 0.5 } });
    expectSpacing(vertical(paper), 'x', 5 * PX_PER_MM * 0.5);
  });
});

describe('TLO-07: coordinate system', () => {
  const axes = { kind: 'axes', origin: { x: 400, y: 300 } } as const;

  it('TLO-07: the axes cross at (0, 0), over a lighter grid of units', () => {
    const picture = paint(axes);
    const strong = picture.rects.filter(({ alpha }) => alpha === 1);
    expect(middle(vertical({ ...picture, rects: strong } as Recorder)[0]!, 'x')).toBe(400);
    expect(middle(horizontal({ ...picture, rects: strong } as Recorder)[0]!, 'y')).toBe(300);
    const grid = picture.rects.filter(({ alpha }) => alpha < 1);
    expectSpacing(vertical({ ...picture, rects: grid } as Recorder), 'x', 37.8, 400);
  });

  it('TLO-07: ticks have labels; the y axis points up', () => {
    const { texts } = paint({ ...axes, unitMm: 20 });
    const at = (text: string) => texts.filter((label) => label.text === text);
    expect(at('0')).toHaveLength(1);
    const [x2] = at('2').filter(({ x }) => Math.abs(x - (400 + 2 * 75.6)) < 0.01);
    expect(x2?.y).toBeGreaterThan(300);
    const [y2] = at('2').filter(({ y }) => Math.abs(y - (300 - 2 * 75.6)) < 0.01);
    expect(y2?.x).toBeLessThan(400);
    expect(at('−2')).toHaveLength(2);
    expect(axisLabel(-3)).toBe('−3');
  });

  it('TLO-07: the unit of the scale is adjustable', () => {
    for (const unitMm of [15, 30]) {
      const { texts } = paint({ ...axes, unitMm });
      const ones = texts.filter(({ text, x }) => text === '1' && x > 400);
      expect(ones).toHaveLength(1);
      expect(ones[0]!.x - 400).toBeCloseTo(unitMm * PX_PER_MM, 6);
    }
  });

  it('TLO-07: labels stay readable at every zoom and on the edge when the axes are out of view', () => {
    for (const zoom of [0.1, 0.5, 1, 4, 10]) {
      const { texts } = paint(axes, { camera: { x: 400 - 400 * zoom, y: 300 - 300 * zoom, zoom } });
      const row = texts.filter(({ x, y }) => y > 300 && y < 330 && x > 400).map(({ x }) => x);
      row.sort((a, b) => a - b);
      row.slice(1).forEach((x, index) => expect(x - row[index]!).toBeGreaterThanOrEqual(44));
    }
    const away = paint(axes, { camera: { x: 0, y: -2000, zoom: 1 } });
    expect(away.texts.filter(({ y }) => y >= 0 && y < 20).length).toBeGreaterThan(3);
  });

  it('TLO-07: on a page the axes cross in its middle', () => {
    const { texts, clips } = paint(axes, { page: true, camera: { x: 50, y: 20, zoom: 1 } });
    const zero = texts.find(({ text }) => text === '0')!;
    expect(Math.abs(zero.x - 250)).toBeLessThan(15);
    expect(Math.abs(zero.y - 170)).toBeLessThan(15);
    // The pattern belongs to the page.
    expect(clips[0]).toMatchObject({ x: 50, y: 20, width: 400, height: 300 });
  });
});

describe('TLO-08: own image', () => {
  const image = { asset: 'assets/a.png', width: 200, height: 100 };
  const area = { x: 10, y: 20, width: 400, height: 400 };
  const place = (imageMode: ImageMode) =>
    imageRect({ ...DEFAULT_BACKGROUND, kind: 'image', image, imageMode }, area);

  it('TLO-08: stretch, fit, fill and centre place the image in its area', () => {
    expect(place('stretch')).toEqual(area);
    expect(place('fit')).toEqual({ x: 10, y: 120, width: 400, height: 200 });
    expect(place('fill')).toEqual({ x: -190, y: 20, width: 800, height: 400 });
    expect(place('center')).toEqual({ x: 110, y: 170, width: 200, height: 100 });
  });

  it('TLO-08: the image lies on the board: it moves and scales with the drawings (P30)', () => {
    const settings = { kind: 'image', image, imageMode: 'fit', imageArea: area } as const;
    const camera = { x: 5, y: -7, zoom: 2 };
    const { images } = paint(settings, { camera });
    expect(images).toHaveLength(1);
    expect(images[0]).toMatchObject({ x: 25, y: 233, width: 800, height: 400 });
  });

  it('TLO-08: fill cuts off what is outside the area; on a page the area is the page', () => {
    const settings = { kind: 'image', image, imageMode: 'fill', imageArea: area } as const;
    expect(paint(settings).clips).toHaveLength(1);
    expect(paint(settings).clips[0]).toMatchObject(area);
    const { images } = paint({ ...settings, imageMode: 'stretch' }, { page: true });
    expect(images[0]).toMatchObject({ x: 0, y: 0, width: 400, height: 300 });
  });

  it('TLO-08: tiles cover the whole view, also far away, and keep their place on the board', () => {
    const settings = { kind: 'image', image, imageMode: 'tile', imageArea: area } as const;
    for (const shift of [0, 1_000_000, -1_000_000]) {
      const { patterns } = paint(settings, { camera: { x: shift, y: shift, zoom: 0.5 } });
      expect(patterns).toHaveLength(1);
      const [{ x, y, scale }] = patterns as [{ x: number; y: number; scale: number }];
      expect(scale).toBe(0.5);
      expect(x).toBeLessThanOrEqual(0);
      expect(x).toBeGreaterThan(-100);
      expect(y).toBeLessThanOrEqual(0);
      expect(y).toBeGreaterThan(-50);
      // A whole number of tiles from the corner of the area.
      const tiles = (area.x * 0.5 + shift - x) / 100;
      expect(tiles).toBeCloseTo(Math.round(tiles), 6);
    }
  });
});
