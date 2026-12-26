// The `.tablica` lesson file (DAN-01, ADR-009): a ZIP archive with
//   manifest.json        what the file is and the version of its layout,
//   document.json        the lesson (layers with their settings, pages, the view) with a schema
//                        version,
//   layers/<id>.json     data of each layer, written and read only by its plugin (WAR-06),
//   layers/<id>/<page>.json  the same for one page, when the layer has data on every page,
//   assets/…             embedded files; kept as they are, also when no plugin uses them yet.
// Any other entry (written by a newer program) is carried over unchanged on the next save.
// Loaded lazily, on the first save or open (NF-03).
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';
import type { JsonValue } from '@tablica/plugin-api';
import {
  DOCUMENT_SCHEMA_VERSION,
  PAGE_FORMATS,
  type SerializedDocument,
  type SerializedLayer,
  type SerializedPages,
  type SerializedView,
} from '../core/document';

/** Layout of the archive. A file with a higher number comes from a newer program. */
export const LESSON_FORMAT_VERSION = 1;
/** Schema of `document.json`; older schemas are migrated on reading (DAN-01 K2). */
export const LESSON_SCHEMA_VERSION = 2;
export const LESSON_FORMAT = 'tablica';

const MANIFEST = 'manifest.json';
const DOCUMENT = 'document.json';
const LAYERS = 'layers/';

/** A lesson read from or written to a file. */
export interface LessonContent {
  readonly document: SerializedDocument;
  /** Entries other than the manifest, the document and the layer data (e.g. `assets/…`). */
  readonly files: ReadonlyMap<string, Uint8Array>;
}

/**
 * Why a file could not be read: `corrupt` (not a lesson, damaged or incomplete) or `newer`
 * (written by a newer version of the program). The interface shows a message instead of failing.
 */
export class LessonFormatError extends Error {
  constructor(
    readonly kind: 'corrupt' | 'newer',
    message: string,
  ) {
    super(message);
    this.name = 'LessonFormatError';
  }
}

/** Upgrades `document.json` from schema `n` to `n + 1`. */
export type LessonMigration = (document: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations of `document.json`, by the schema they start from; each schema change adds one step
 * here, with a test. Schema 2 adds the pages (OBS-02): a lesson without them is an infinite
 * canvas, as every lesson of schema 1 was, so nothing has to be changed.
 */
export const LESSON_MIGRATIONS: Readonly<Record<number, LessonMigration>> = {
  1: (document) => document,
};

/** Layer and page ids become file names, so only safe characters are accepted. */
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

function corrupt(message: string): never {
  throw new LessonFormatError('corrupt', message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseJson(bytes: Uint8Array | undefined, name: string): unknown {
  if (!bytes) corrupt(`Missing ${name}`);
  try {
    return JSON.parse(strFromU8(bytes)) as unknown;
  } catch {
    return corrupt(`Invalid JSON in ${name}`);
  }
}

function json(value: unknown): Uint8Array {
  return strToU8(JSON.stringify(value));
}

function pageFile(layerId: string, pageId: string): string {
  return `${LAYERS}${layerId}/${pageId}.json`;
}

/** Builds the archive of a lesson. */
export function encodeLesson(content: LessonContent): Uint8Array {
  const { document } = content;
  const entries: Zippable = {};
  // Unknown entries first, so the lesson's own entries always win.
  for (const [name, bytes] of content.files) {
    if (name === MANIFEST || name === DOCUMENT || name.startsWith(LAYERS)) continue;
    entries[name] = [bytes, { level: 0 }];
  }
  entries[MANIFEST] = json({ format: LESSON_FORMAT, formatVersion: LESSON_FORMAT_VERSION });
  const store = (file: string, data: JsonValue | null): string | null => {
    if (data === null) return null;
    entries[file] = json(data);
    return file;
  };
  const storePage = (layerId: string, pageId: string, data: JsonValue | null) => {
    if (!SAFE_ID.test(pageId)) throw new Error(`Unsafe page id ${pageId}`);
    return [pageId, store(pageFile(layerId, pageId), data)];
  };
  const layers = document.layers.map(({ data, pages, ...layer }) => {
    if (!SAFE_ID.test(layer.id)) throw new Error(`Unsafe layer id ${layer.id}`);
    const pageFiles =
      pages && Object.entries(pages).map(([id, page]) => storePage(layer.id, id, page));
    return {
      ...layer,
      data: store(`${LAYERS}${layer.id}.json`, data),
      ...(pageFiles ? { pages: Object.fromEntries(pageFiles) as Record<string, unknown> } : {}),
    };
  });
  entries[DOCUMENT] = json({
    schemaVersion: LESSON_SCHEMA_VERSION,
    ...(document.pages ? { pages: document.pages } : {}),
    ...(document.view ? { view: document.view } : {}),
    layers,
  });
  return zipSync(entries, { level: 6 });
}

function checkVersion(value: unknown, supported: number, name: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    corrupt(`Invalid version in ${name}`);
  }
  if (value > supported) {
    throw new LessonFormatError('newer', `${name} version ${value} is newer than ${supported}`);
  }
  return value;
}

function migrate(
  document: Record<string, unknown>,
  migrations: Readonly<Record<number, LessonMigration>>,
  current: number,
): Record<string, unknown> {
  let version = checkVersion(document['schemaVersion'], current, DOCUMENT);
  let result = document;
  while (version < current) {
    const step = migrations[version];
    if (!step) corrupt(`No migration from schema ${version}`);
    result = { ...step(result), schemaVersion: version + 1 };
    version += 1;
  }
  return result;
}

function readView(value: unknown): SerializedView | undefined {
  if (value === undefined) return undefined;
  if (
    !isRecord(value) ||
    typeof value['x'] !== 'number' ||
    typeof value['y'] !== 'number' ||
    typeof value['zoom'] !== 'number' ||
    !Number.isFinite(value['x']) ||
    !Number.isFinite(value['y']) ||
    !(value['zoom'] > 0) ||
    !Number.isFinite(value['zoom'])
  ) {
    return corrupt('Invalid view');
  }
  return { x: value['x'], y: value['y'], zoom: value['zoom'] };
}

function optional<T>(value: unknown, check: (value: unknown) => value is T): T | undefined {
  if (value === undefined) return undefined;
  if (!check(value)) corrupt('Invalid layer setting');
  return value;
}

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const isVersion = (value: unknown): value is number | null =>
  value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 1);

/** OBS-02: format and list of the pages; undefined for an infinite canvas. */
function readPages(value: unknown): SerializedPages | undefined {
  if (value === undefined) return undefined;
  if (!isRecord(value) || !Array.isArray(value['items'])) corrupt('Invalid pages');
  const format = PAGE_FORMATS.find((item) => item === value['format']);
  if (!format) corrupt('Unknown page format');
  const items = value['items'].map((item: unknown) => {
    if (!isRecord(item) || typeof item['id'] !== 'string' || !SAFE_ID.test(item['id'])) {
      return corrupt('Invalid page');
    }
    return { id: item['id'] };
  });
  if (items.length === 0) corrupt('No pages');
  if (new Set(items.map(({ id }) => id)).size !== items.length) corrupt('Duplicate page id');
  const current = items.find(({ id }) => id === value['current'])?.id;
  return { format, items, ...(current === undefined ? {} : { current }) };
}

function readPageData(
  value: unknown,
  layerId: string,
  pages: SerializedPages | undefined,
  entries: Record<string, Uint8Array>,
): Record<string, JsonValue | null> {
  if (!isRecord(value) || !pages) corrupt('Invalid layer pages');
  const known = new Set(pages.items.map(({ id }) => id));
  const read = (pageId: string, file: unknown): JsonValue | null => {
    if (!known.has(pageId)) corrupt('Data of an unknown page');
    if (file === null) return null;
    if (file !== pageFile(layerId, pageId)) return corrupt('Invalid layer data entry');
    return parseJson(entries[file as string], file as string) as JsonValue;
  };
  return Object.fromEntries(
    Object.entries(value).map(([pageId, file]) => [pageId, read(pageId, file)]),
  );
}

function readLayer(
  value: unknown,
  pages: SerializedPages | undefined,
  entries: Record<string, Uint8Array>,
): SerializedLayer {
  if (!isRecord(value)) corrupt('Invalid layer');
  const { id, pluginId, pluginVersion, schemaVersion, data } = value;
  if (typeof id !== 'string' || !SAFE_ID.test(id)) corrupt('Invalid layer id');
  if (typeof pluginId !== 'string' || pluginId === '') corrupt('Invalid plugin id');
  if (pluginVersion !== null && typeof pluginVersion !== 'string') corrupt('Invalid version');
  if (!isVersion(schemaVersion)) corrupt('Invalid layer schema version');
  let layerData: JsonValue | null = null;
  if (data !== null) {
    if (data !== `${LAYERS}${id}.json`) corrupt('Invalid layer data entry');
    layerData = parseJson(entries[data], data) as JsonValue;
  }
  const layer: SerializedLayer = { id, pluginId, pluginVersion, schemaVersion, data: layerData };
  if (value['pages'] !== undefined) layer.pages = readPageData(value['pages'], id, pages, entries);
  const number = optional(value['number'], isNumber);
  const visible = optional(value['visible'], isBoolean);
  const locked = optional(value['locked'], isBoolean);
  const opacity = optional(value['opacity'], isNumber);
  if (number !== undefined) layer.number = number;
  if (visible !== undefined) layer.visible = visible;
  if (locked !== undefined) layer.locked = locked;
  if (opacity !== undefined) layer.opacity = opacity;
  return layer;
}

export interface DecodeOptions {
  /** For tests of the migration mechanism. */
  readonly migrations?: Readonly<Record<number, LessonMigration>>;
  readonly schemaVersion?: number;
}

/** Reads a lesson archive; throws {@link LessonFormatError} for a damaged or newer file. */
export function decodeLesson(bytes: Uint8Array, options: DecodeOptions = {}): LessonContent {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(bytes);
  } catch {
    return corrupt('Not a ZIP archive');
  }
  const manifest = parseJson(entries[MANIFEST], MANIFEST);
  if (!isRecord(manifest) || manifest['format'] !== LESSON_FORMAT) corrupt('Not a lesson file');
  checkVersion(manifest['formatVersion'], LESSON_FORMAT_VERSION, MANIFEST);

  const raw = parseJson(entries[DOCUMENT], DOCUMENT);
  if (!isRecord(raw)) corrupt('Invalid document');
  const document = migrate(
    raw,
    options.migrations ?? LESSON_MIGRATIONS,
    options.schemaVersion ?? LESSON_SCHEMA_VERSION,
  );
  if (!Array.isArray(document['layers'])) corrupt('Invalid layer list');
  const pages = readPages(document['pages']);
  const layers = document['layers'].map((layer) => readLayer(layer, pages, entries));
  if (new Set(layers.map((layer) => layer.id)).size !== layers.length) {
    corrupt('Duplicate layer id');
  }
  const view = readView(document['view']);

  const files = new Map<string, Uint8Array>();
  for (const [name, content] of Object.entries(entries)) {
    if (name === MANIFEST || name === DOCUMENT || name.startsWith(LAYERS)) continue;
    // Folder entries carry no data.
    if (name.endsWith('/')) continue;
    files.set(name, content);
  }
  return {
    document: {
      schemaVersion: DOCUMENT_SCHEMA_VERSION,
      layers,
      ...(pages ? { pages } : {}),
      ...(view ? { view } : {}),
    },
    files,
  };
}
