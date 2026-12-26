// Painting of the background (TLO-01, TLO-04–TLO-08). The patterns are drawn procedurally for the
// part of the board that is visible, so they never end and stay sharp at every zoom (TLO-04 K2).
// All positions are computed from the camera in double precision, also far from the origin.
import type { Bounds, CameraState, PageInfo } from '@tablica/plugin-api';
import type { Background } from './model';

/** D14: 1 cm on the board is 37.8 px at 100 %. */
export const PX_PER_MM = 3.78;
/** TLO-05: distance of the margin line from the left edge of the page (from x = 0). */
export const MARGIN_MM = 20;
/** Lines closer than this on the screen are thinned out. */
const MIN_LINE_GAP_PX = 2.5;
/** Labels of the axes are at least this far from each other. */
const MIN_LABEL_GAP_PX = 44;
const LABEL_PX = 12;
/** Opacity of the grid of the axes; the axes and the labels are opaque. */
const AXES_GRID_ALPHA = 0.35;

/** What is painted: the visible part of the board and the page (if any). */
export interface PaintTarget {
  readonly context: CanvasRenderingContext2D;
  readonly camera: CameraState;
  readonly width: number;
  readonly height: number;
  /** Canvas pixels per pixel of the view. */
  readonly ratio: number;
  readonly page: PageInfo | undefined;
}

/** A line of a pattern: its number from the origin and its position on the screen. */
export interface PatternLine {
  readonly index: number;
  readonly position: number;
}

/**
 * Lines `step` board pixels apart, visible between 0 and `length`. `every` keeps only each n-th
 * line. `origin` is the board position of line 0 and `shift` that of the board on the screen.
 */
export function visibleLines(
  step: number,
  every: number,
  origin: number,
  shift: number,
  zoom: number,
  length: number,
): PatternLine[] {
  const start = origin * zoom + shift;
  const gap = step * every * zoom;
  const lines: PatternLine[] = [];
  // One more line on each side, for lines partly visible at the edge.
  const last = Math.floor(length / gap - start / gap) + 1;
  for (let n = Math.ceil(-start / gap) - 1; n <= last; n += 1) {
    lines.push({ index: n * every, position: start + n * gap });
  }
  return lines;
}

/** How many times lines are thinned out (1, 5, 10, 50, …), so that they do not merge. */
export function thinning(gap: number, minimum: number, factors: readonly number[]): number {
  let every = 1;
  for (let n = 0; gap * every < minimum; n += 1) every *= factors[n % factors.length] ?? 10;
  return every;
}

/** Lines get thicker with the zoom, as on enlarged paper, but do not cover the board. */
function lineScale(zoom: number): number {
  return Math.min(3, Math.max(1, zoom));
}

/** Adds a straight line to the path, aligned to whole canvas pixels. */
function addLine(
  { context, width, height, ratio }: PaintTarget,
  direction: 'vertical' | 'horizontal',
  position: number,
  thickness: number,
): void {
  const start = Math.round((position - thickness / 2) * ratio) / ratio;
  if (direction === 'vertical') context.rect(start, 0, thickness, height);
  else context.rect(0, start, width, thickness);
}

type Direction = 'vertical' | 'horizontal';

function lines(
  target: PaintTarget,
  direction: Direction,
  step: number,
  every: number,
  origin = 0,
): PatternLine[] {
  const { camera, width, height } = target;
  return direction === 'vertical'
    ? visibleLines(step, every, origin, camera.x, camera.zoom, width)
    : visibleLines(step, every, origin, camera.y, camera.zoom, height);
}

/** Paints lines in one or both directions; everything is filled once, so crossings stay even. */
function paintLines(
  target: PaintTarget,
  directions: readonly Direction[],
  thickness: number,
  positions: (direction: Direction) => readonly PatternLine[],
): void {
  const { context } = target;
  context.beginPath();
  for (const direction of directions) {
    for (const { position } of positions(direction)) {
      addLine(target, direction, position, thickness);
    }
  }
  context.fill();
}

const BOTH: readonly Direction[] = ['vertical', 'horizontal'];

/** TLO-04: squares of a chosen size. */
function paintGrid(target: PaintTarget, { gridMm }: Background): void {
  const { zoom } = target.camera;
  const step = gridMm * PX_PER_MM;
  const every = thinning(step * zoom, MIN_LINE_GAP_PX, [5, 2]);
  paintLines(target, BOTH, lineScale(zoom), (direction) => lines(target, direction, step, every));
}

/** TLO-05: horizontal lines and the optional vertical margin. */
function paintRuled(target: PaintTarget, { linesMm, margin }: Background): void {
  const { camera } = target;
  const step = linesMm * PX_PER_MM;
  const every = thinning(step * camera.zoom, MIN_LINE_GAP_PX, [5, 2]);
  const thickness = lineScale(camera.zoom);
  paintLines(target, ['horizontal'], thickness, (direction) =>
    lines(target, direction, step, every),
  );
  if (!margin) return;
  const position = MARGIN_MM * PX_PER_MM * camera.zoom + camera.x;
  paintLines(target, ['vertical'], thickness * 2, () => [{ index: 0, position }]);
}

/** TLO-06: lines every 1 mm, thicker every 5 mm and the thickest every 10 mm. */
export const MILLIMETER_LEVELS = [
  { mm: 1, thickness: 0.5 },
  { mm: 5, thickness: 1 },
  { mm: 10, thickness: 2 },
] as const;

function paintMillimeter(target: PaintTarget): void {
  const { zoom } = target.camera;
  const scale = lineScale(zoom);
  MILLIMETER_LEVELS.forEach(({ mm, thickness }, level) => {
    const next = MILLIMETER_LEVELS[level + 1];
    const step = mm * PX_PER_MM;
    // Finer lines disappear when they would merge; the thickest ones are thinned out.
    if (next && step * zoom < MIN_LINE_GAP_PX) return;
    const every = next ? 1 : thinning(step * zoom, MIN_LINE_GAP_PX, [5, 2]);
    paintLines(target, BOTH, thickness * scale, (direction) =>
      lines(target, direction, step, every).filter(
        // A line of a thicker level is painted only there.
        ({ index }) => !next || (index * mm) % next.mm !== 0,
      ),
    );
  });
}

/** Board position of the point (0, 0) of the axes: the middle of a page or a chosen point. */
export function axesOrigin(background: Background, page: PageInfo | undefined) {
  return page ? { x: page.width / 2, y: page.height / 2 } : background.origin;
}

/** Edges between which the labels stay visible. */
function visibleArea({ camera, width, height, page }: PaintTarget) {
  if (!page) return { left: 0, top: 0, right: width, bottom: height };
  return {
    left: Math.max(0, camera.x),
    top: Math.max(0, camera.y),
    right: Math.min(width, camera.x + page.width * camera.zoom),
    bottom: Math.min(height, camera.y + page.height * camera.zoom),
  };
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** TLO-07: a grid of units, the axes through (0, 0), tick marks and their labels. */
function paintAxes(target: PaintTarget, background: Background): void {
  const { context, camera } = target;
  const { zoom } = camera;
  const origin = axesOrigin(background, target.page);
  const step = background.unitMm * PX_PER_MM;
  const scale = lineScale(zoom);
  const from = (direction: Direction) => (direction === 'vertical' ? origin.x : origin.y);
  const spaced = (every: number) => (direction: Direction) =>
    lines(target, direction, step, every, from(direction));

  const gridEvery = thinning(step * zoom, 2 * MIN_LINE_GAP_PX, [2, 2.5, 2]);
  context.globalAlpha = AXES_GRID_ALPHA;
  paintLines(target, BOTH, scale, spaced(gridEvery));
  context.globalAlpha = 1;
  const axis = { x: origin.x * zoom + camera.x, y: origin.y * zoom + camera.y };
  paintLines(target, BOTH, 2 * scale, (direction) => [
    { index: 0, position: direction === 'vertical' ? axis.x : axis.y },
  ]);

  const labelEvery = thinning(step * zoom, MIN_LABEL_GAP_PX, [2, 2.5, 2]);
  const area = visibleArea(target);
  const tick = 5 * scale;
  // The labels stay at the edge when their axis is out of the view.
  const labelY = clamp(axis.y + tick + 2, area.top + 2, area.bottom - LABEL_PX - 2);
  const labelX = clamp(axis.x - tick - 3, area.left + 34, area.right - 3);
  context.font = `${LABEL_PX}px system-ui, sans-serif`;
  const labels = (direction: Direction) => spaced(labelEvery)(direction).filter((l) => l.index);
  context.beginPath();
  for (const { position } of labels('vertical')) {
    context.rect(position - scale / 2, axis.y - tick, scale, 2 * tick);
  }
  for (const { position } of labels('horizontal')) {
    context.rect(axis.x - tick, position - scale / 2, 2 * tick, scale);
  }
  context.fill();
  context.textAlign = 'center';
  context.textBaseline = 'top';
  for (const { index, position } of labels('vertical')) {
    context.fillText(axisLabel(index), position, labelY);
  }
  context.textAlign = 'right';
  context.fillText('0', axis.x - tick - 3, axis.y + tick + 2);
  context.textBaseline = 'middle';
  // The y axis points up, as in mathematics; the board has y pointing down.
  for (const { index, position } of labels('horizontal')) {
    context.fillText(axisLabel(-index), labelX, position);
  }
}

/** A label with the real minus sign. */
export function axisLabel(value: number): string {
  return value < 0 ? `−${-value}` : String(value);
}

/**
 * TLO-08 K1: place of the image in its area. `stretch` fills the area without keeping the
 * proportions, `fit` shows the whole image, `fill` covers the area (the rest is cut off), `center`
 * keeps the natural size in the middle and `tile` repeats it from the corner of the area.
 */
export function imageRect({ image, imageMode }: Background, area: Bounds): Bounds | undefined {
  if (!image) return undefined;
  if (imageMode === 'stretch') return area;
  if (imageMode === 'tile')
    return { x: area.x, y: area.y, width: image.width, height: image.height };
  const ratios = [area.width / image.width, area.height / image.height];
  const scale =
    imageMode === 'fit' ? Math.min(...ratios) : imageMode === 'fill' ? Math.max(...ratios) : 1;
  const [width, height] = [image.width * scale, image.height * scale];
  return {
    x: area.x + (area.width - width) / 2,
    y: area.y + (area.height - height) / 2,
    width,
    height,
  };
}

/** P30: on a page the image refers to the page, on an infinite canvas to its own area. */
export function imageAreaOf(background: Background, page: PageInfo | undefined): Bounds {
  return page ? { x: 0, y: 0, width: page.width, height: page.height } : background.imageArea;
}

/** Longest side of a tile prepared for a pattern. */
const MAX_TILE_PX = 4096;

interface Tile {
  readonly source: CanvasImageSource;
  /** Pixels of `source` per pixel of the image. */
  readonly density: number;
}

const svgTiles = new WeakMap<object, Tile>();

/**
 * Picture to repeat. WebKit does not allow reading a canvas after `createPattern` with an SVG
 * (the board could not be exported), so an SVG is first drawn on a canvas, dense enough to stay
 * sharp at the current zoom.
 */
function tileOf(
  { asset, width, height }: NonNullable<Background['image']>,
  picture: CanvasImageSource,
  zoom: number,
): Tile {
  if (!asset.endsWith('.svg')) return { source: picture, density: 1 };
  let density = 1;
  while (density < zoom && Math.max(width, height) * density * 2 <= MAX_TILE_PX) density *= 2;
  const known = svgTiles.get(picture);
  if (known?.density === density) return known;
  const source = document.createElement('canvas');
  source.width = width * density;
  source.height = height * density;
  source.getContext('2d')?.drawImage(picture, 0, 0, source.width, source.height);
  const tile = { source, density };
  svgTiles.set(picture, tile);
  return tile;
}

function paintImage(target: PaintTarget, background: Background, picture: CanvasImageSource): void {
  const { context, camera, width, height } = target;
  const { image } = background;
  if (!image) return;
  const area = imageAreaOf(background, target.page);
  const rect = imageRect(background, area);
  if (!rect) return;
  const screen = ({ x, y, width: w, height: h }: Bounds) =>
    [
      x * camera.zoom + camera.x,
      y * camera.zoom + camera.y,
      w * camera.zoom,
      h * camera.zoom,
    ] as const;
  const [x, y, w, h] = screen(rect);
  if (background.imageMode === 'tile') {
    const { source, density } = tileOf(image, picture, camera.zoom * target.ratio);
    const pattern = context.createPattern(source, 'repeat');
    if (!pattern) return;
    // The nearest repetition to the corner of the view, so the numbers stay small far away.
    const [left, top] = [x - Math.ceil(x / w) * w, y - Math.ceil(y / h) * h];
    context.save();
    context.translate(left, top);
    const scale = camera.zoom / density;
    context.scale(scale, scale);
    context.fillStyle = pattern;
    context.fillRect(0, 0, (width - left) / scale, (height - top) / scale);
    context.restore();
    return;
  }
  context.save();
  if (background.imageMode === 'fill') {
    context.beginPath();
    context.rect(...screen(area));
    context.clip();
  }
  context.drawImage(picture, x, y, w, h);
  context.restore();
}

/** Paints a background on an empty canvas. `picture` is its loaded image (TLO-08). */
export function paintBackground(
  target: PaintTarget,
  background: Background,
  picture?: CanvasImageSource,
): void {
  const { context, camera, width, height, page } = target;
  if (background.color !== null) {
    context.fillStyle = background.color;
    context.fillRect(0, 0, width, height);
  }
  context.save();
  if (page) {
    // The pattern belongs to the page; around it there is only the (darkened) colour.
    context.beginPath();
    context.rect(camera.x, camera.y, page.width * camera.zoom, page.height * camera.zoom);
    context.clip();
  }
  context.fillStyle = background.lineColor;
  switch (background.kind) {
    case 'grid':
      paintGrid(target, background);
      break;
    case 'lines':
      paintRuled(target, background);
      break;
    case 'millimeter':
      paintMillimeter(target);
      break;
    case 'axes':
      paintAxes(target, background);
      break;
    case 'image':
      if (picture) paintImage(target, background, picture);
      break;
    case 'color':
      break;
  }
  context.restore();
}
