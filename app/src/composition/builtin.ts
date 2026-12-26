// Composition root: the plugins shipped with the program. This is the only place that names
// concrete layers; the core receives them as plugin sources (WAR-12). Plugin modules are loaded
// lazily, when a lesson first uses their layer type (NF-03).
import type { Board } from '../lib/core/board';
import {
  DOCUMENT_SCHEMA_VERSION,
  type PageFormat,
  type SerializedDocument,
} from '../lib/core/document';
import type { PluginSource } from '../lib/core/plugin-manager';
import backgroundManifest from '@tablica/layer-background/manifest.json';
import drawingManifest from '@tablica/layer-drawing/manifest.json';
import mediaManifest from '@tablica/layer-media/manifest.json';

export const builtinPlugins: readonly PluginSource[] = [
  { manifest: backgroundManifest, load: () => import('@tablica/layer-background') },
  { manifest: mediaManifest, load: () => import('@tablica/layer-media') },
  { manifest: drawingManifest, load: () => import('@tablica/layer-drawing') },
];

/** Tool active when the program starts: the pen of the drawing layer (RYS-01). */
export const DEFAULT_TOOL = `${drawingManifest.id}/pen`;

/** WEJ-05 K3, P18 a: the eraser end of the pen works as the eraser of the drawing layer. */
export const PEN_ERASER_TOOL = `${drawingManifest.id}/eraser`;

/** Input settings that name built-in tools (only the composition root knows them, WAR-12). */
export function configureBuiltinInput(board: Board): void {
  board.input.eraserTool = PEN_ERASER_TOOL;
}

/**
 * A new lesson: background at the bottom, multimedia above it and drawing on top (WAR-01). An
 * infinite canvas (OBS-01), or one page of the given format (OBS-02 K3).
 */
export function newLessonDocument(format?: PageFormat): SerializedDocument {
  const page = { id: `page-${globalThis.crypto.randomUUID()}` };
  return {
    schemaVersion: DOCUMENT_SCHEMA_VERSION,
    ...(format ? { pages: { format, items: [page], current: page.id } } : {}),
    layers: [backgroundManifest.id, mediaManifest.id, drawingManifest.id].map((pluginId) => ({
      id: `layer-${globalThis.crypto.randomUUID()}`,
      pluginId,
      pluginVersion: null,
      schemaVersion: null,
      data: null,
    })),
  };
}
