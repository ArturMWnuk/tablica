// Settings of the background and the commands that change them (TLO-01, TLO-04–TLO-08, DAN-03).
// D16: one background for the whole lesson; a single page may have its own.
import type { Bounds, JsonValue, LayerCommand, PageChange, Point } from '@tablica/plugin-api';

export const BACKGROUND_KINDS = ['color', 'grid', 'lines', 'millimeter', 'axes', 'image'] as const;
export type BackgroundKind = (typeof BACKGROUND_KINDS)[number];

/** TLO-08 K1: how the image fills its area. */
export const IMAGE_MODES = ['stretch', 'fit', 'fill', 'tile', 'center'] as const;
export type ImageMode = (typeof IMAGE_MODES)[number];

/** An image embedded in the lesson (TLO-08 K2). */
export interface BackgroundImage {
  /** Identifier of the file in the lesson. */
  readonly asset: string;
  /** Natural size in pixels. */
  readonly width: number;
  readonly height: number;
}

/** One background. Lengths are in millimetres of the board (D14: 1 cm is 37.8 px at 100 %). */
export interface Background {
  readonly kind: BackgroundKind;
  /** Colour of the background; null is the colour of the board from the interface theme. */
  readonly color: string | null;
  /** Colour of the lines of the pattern, independent of the colour of the background. */
  readonly lineColor: string;
  /** TLO-04: size of a square of the grid. */
  readonly gridMm: number;
  /** TLO-05: distance of the lines and the vertical margin line. */
  readonly linesMm: number;
  readonly margin: boolean;
  /** TLO-07: length of one unit of the axes. */
  readonly unitMm: number;
  /** TLO-07: place of the point (0, 0) of the axes on an infinite canvas; a page has its middle. */
  readonly origin: Point;
  readonly image: BackgroundImage | null;
  readonly imageMode: ImageMode;
  /** P30: part of an infinite canvas covered by the image; on a page it is the whole page. */
  readonly imageArea: Bounds;
}

/** Layer data: the background of the lesson and those of single pages (by page identifier). */
export interface BackgroundData {
  lesson: Background;
  pages: Readonly<Record<string, Background>>;
}

/** Ranges of the lengths, in millimetres. */
export const MM_RANGES = {
  gridMm: { min: 1, max: 100 },
  linesMm: { min: 2, max: 100 },
  unitMm: { min: 2, max: 200 },
} as const;
export type MmSetting = keyof typeof MM_RANGES;

export const DEFAULT_BACKGROUND: Background = {
  kind: 'color',
  color: null,
  lineColor: '#5b8fc2',
  gridMm: 5,
  linesMm: 8,
  margin: false,
  unitMm: 10,
  origin: { x: 0, y: 0 },
  image: null,
  imageMode: 'fit',
  imageArea: { x: 0, y: 0, width: 1280, height: 720 },
};

export function createData(): BackgroundData {
  return { lesson: DEFAULT_BACKGROUND, pages: {} };
}

/** The background shown on a page (`undefined`: on an infinite canvas). */
export function backgroundOf(data: Readonly<BackgroundData>, pageId?: string): Background {
  return (hasOwnBackground(data, pageId) ? data.pages[pageId] : undefined) ?? data.lesson;
}

/** D16: the page has a background different from the one of the lesson. */
export function hasOwnBackground(
  data: Readonly<BackgroundData>,
  pageId: string | undefined,
): pageId is string {
  return pageId !== undefined && Object.hasOwn(data.pages, pageId);
}

/** Command: replaces the whole settings; they are immutable, so undo puts back the old ones. */
function replace(before: Readonly<BackgroundData>, after: BackgroundData) {
  const previous = { lesson: before.lesson, pages: before.pages };
  return {
    apply: (data) => {
      Object.assign(data, after);
    },
    revert: (data) => {
      Object.assign(data, previous);
    },
  } satisfies LayerCommand<BackgroundData>;
}

function withPage(data: Readonly<BackgroundData>, pageId: string, background: Background) {
  return { lesson: data.lesson, pages: { ...data.pages, [pageId]: background } };
}

function withoutPage(data: Readonly<BackgroundData>, pageId: string): BackgroundData {
  const pages = Object.entries(data.pages).filter(([id]) => id !== pageId);
  return { lesson: data.lesson, pages: Object.fromEntries(pages) };
}

/** Changes the background of the page when it has its own, otherwise that of the lesson. */
export function changeBackground(
  data: Readonly<BackgroundData>,
  pageId: string | undefined,
  change: Partial<Background>,
): LayerCommand<BackgroundData> {
  const next = { ...backgroundOf(data, pageId), ...change };
  return replace(
    data,
    hasOwnBackground(data, pageId)
      ? withPage(data, pageId, next)
      : { lesson: next, pages: data.pages },
  );
}

/** D16: gives the page its own background (a copy of the current one) or takes it away. */
export function setOwnBackground(
  data: Readonly<BackgroundData>,
  pageId: string,
  own: boolean,
): LayerCommand<BackgroundData> | undefined {
  if (hasOwnBackground(data, pageId) === own) return undefined;
  return replace(data, own ? withPage(data, pageId, data.lesson) : withoutPage(data, pageId));
}

/** D16: a copy of a page has the same background; a removed page leaves no settings behind. */
export function pageCommand(
  data: Readonly<BackgroundData>,
  change: PageChange,
): LayerCommand<BackgroundData> | undefined {
  const from = change.kind === 'duplicate' ? change.from : change.page;
  if (!hasOwnBackground(data, from)) return undefined;
  if (change.kind === 'remove') return replace(data, withoutPage(data, from));
  return replace(data, withPage(data, change.to, backgroundOf(data, from)));
}

const HEX_COLOR = /^#[0-9a-f]{6}$/;

/** Reads a colour typed by the user (`#RGB`, `#RRGGBB`, with or without `#`). */
export function parseHexColor(text: string): string | undefined {
  const digits = text.trim().toLowerCase().replace(/^#/, '');
  const value = `#${/^[0-9a-f]{3}$/.test(digits) ? digits.replace(/./g, '$&$&') : digits}`;
  return HEX_COLOR.test(value) ? value : undefined;
}

/** Brings a length into its range, in steps of 0.5 mm. */
export function normalizeMm(setting: MmSetting, value: number): number {
  const { min, max } = MM_RANGES[setting];
  if (!Number.isFinite(value)) return DEFAULT_BACKGROUND[setting];
  return Math.min(max, Math.max(min, Math.round(value * 2) / 2));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Reads finite numbers; undefined when any is missing. */
function readNumbers<K extends string>(value: unknown, ...names: readonly K[]) {
  if (!isRecord(value) || !names.every((name) => Number.isFinite(value[name]))) return undefined;
  return Object.fromEntries(names.map((name) => [name, value[name]])) as Record<K, number>;
}

function readImage(value: unknown): BackgroundImage | null {
  const size = readNumbers(value, 'width', 'height');
  if (!size || !isRecord(value) || typeof value['asset'] !== 'string') return null;
  return size.width > 0 && size.height > 0 ? { asset: value['asset'], ...size } : null;
}

/** Reads one background; anything missing or invalid gets the default value. */
function readBackground(value: unknown): Background {
  const base = DEFAULT_BACKGROUND;
  if (!isRecord(value)) return base;
  const color = (item: unknown) =>
    typeof item === 'string' && HEX_COLOR.test(item) ? item : undefined;
  const mm = (setting: MmSetting) =>
    typeof value[setting] === 'number' ? normalizeMm(setting, value[setting]) : base[setting];
  const area = readNumbers(value['imageArea'], 'x', 'y', 'width', 'height');
  return {
    kind: BACKGROUND_KINDS.find((kind) => kind === value['kind']) ?? base.kind,
    color: color(value['color']) ?? base.color,
    lineColor: color(value['lineColor']) ?? base.lineColor,
    gridMm: mm('gridMm'),
    linesMm: mm('linesMm'),
    margin: value['margin'] === true,
    unitMm: mm('unitMm'),
    origin: readNumbers(value['origin'], 'x', 'y') ?? base.origin,
    image: readImage(value['image']),
    imageMode: IMAGE_MODES.find((mode) => mode === value['imageMode']) ?? base.imageMode,
    imageArea: area && area.width > 0 && area.height > 0 ? area : base.imageArea,
  };
}

function writeBackground(background: Background): JsonValue {
  const { image, origin, imageArea, ...rest } = background;
  return {
    ...rest,
    origin: { x: origin.x, y: origin.y },
    image: image && { ...image },
    imageArea: { ...imageArea },
  };
}

export function serialize({ lesson, pages }: Readonly<BackgroundData>): JsonValue {
  return {
    lesson: writeBackground(lesson),
    pages: Object.fromEntries(
      Object.entries(pages).map(([id, background]) => [id, writeBackground(background)]),
    ),
  };
}

/** Version 1 (step 1.2) had no settings: such a lesson gets the default background. */
export function deserialize(json: JsonValue, schemaVersion: number): BackgroundData {
  if (schemaVersion < 2 || !isRecord(json)) return createData();
  const pages = isRecord(json['pages']) ? Object.entries(json['pages']) : [];
  return {
    lesson: readBackground(json['lesson']),
    pages: Object.fromEntries(pages.map(([id, value]) => [id, readBackground(value)])),
  };
}
