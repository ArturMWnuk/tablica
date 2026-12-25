// Drawing layer plugin: pen with pressure and highlighter (step 1.4, RYS-01, RYS-02); eraser,
// selection, text and laser pointer (step 1.6, RYS-03, RYS-04, RYS-12–14). Shapes and instruments
// come in step 1.7.
import { defineLayerPlugin, type JsonValue } from '@tablica/plugin-api';
import { EraserTool, LaserTool } from './editing';
import type { DrawingData } from './model';
import { mountEraserPanel, mountSelectionPanel, mountStylePanel, mountTextPanel } from './panel';
import { type SelectionMode, SelectionTool } from './selection';
import { DrawingSettings } from './settings';
import { readStroke, type Stroke, type StrokeTool } from './stroke';
import { readText, type TextElement } from './text';
import { TextTool } from './text-tool';
import { StrokeTools } from './tools';
import { DrawingView } from './view';

export type { DrawingContent, DrawingData } from './model';
export type { Stroke, StrokePoint, StrokeTool } from './stroke';
export type { TextElement } from './text';
export { addStroke, replaceContent } from './model';
export { LASER_FADE_MS } from './laser';

/** Mounted layers of this plugin, so the tools can draw at once (NF-04). */
const views = new Map<string, DrawingView>();

const STROKE_TOOLS: readonly StrokeTool[] = ['pen', 'highlighter'];
const SELECTION_TOOLS: Readonly<Record<string, SelectionMode>> = { select: 'rect', lasso: 'lasso' };

/** Tools of the plugin (for the hooks of mounted layers). */
let active: { selection: SelectionTool; text: TextTool } | undefined;

function readList<T>(value: JsonValue | undefined, read: (item: unknown) => T | undefined): T[] {
  const items: unknown[] = Array.isArray(value) ? value : [];
  return items.flatMap((item) => {
    const element = read(item);
    return element ? [element] : [];
  });
}

export default defineLayerPlugin<DrawingData>({
  // Version 1 (step 1.2) had no content; version 2 stores strokes; version 3 adds texts.
  schemaVersion: 3,

  createData: () => ({ strokes: [], texts: [] }),

  serialize: (data) => ({
    strokes: data.strokes.map((stroke) => ({
      id: stroke.id,
      tool: stroke.tool,
      color: stroke.color,
      width: stroke.width,
      points: stroke.points.map((point) => [...point]),
    })),
    texts: data.texts.map((text) => ({
      id: text.id,
      x: text.x,
      y: text.y,
      text: text.text,
      size: text.size,
      color: text.color,
      bold: text.bold,
      italic: text.italic,
    })),
  }),

  deserialize(json: JsonValue, schemaVersion: number): DrawingData {
    if (schemaVersion < 2) return { strokes: [], texts: [] };
    const value = (json ?? {}) as Record<string, JsonValue>;
    return {
      strokes: readList<Stroke>(value['strokes'], readStroke),
      // Format 2 had no texts.
      texts: schemaVersion < 3 ? [] : readList<TextElement>(value['texts'], readText),
    };
  },

  activate(context) {
    const settings = new DrawingSettings();
    const viewOf = (layerId: string) => views.get(layerId);
    const strokes = new StrokeTools(settings, viewOf);
    const eraser = new EraserTool(settings, viewOf);
    const laser = new LaserTool(viewOf);
    const alive = (layerId: string) =>
      context.document.layers().some(({ id, status }) => id === layerId && status === 'ready');
    const text = new TextTool(settings, viewOf, alive);
    const selection = new SelectionTool(viewOf, text, () => context.document.activeLayerId());
    active = { selection, text };

    for (const tool of STROKE_TOOLS) {
      context.registerTool<DrawingData>({
        id: tool,
        labelKey: `tool.${tool}`,
        onPointer: (event, layer) => strokes.onPointer(tool, event, layer),
      });
    }
    context.registerTool<DrawingData>({
      id: 'eraser',
      labelKey: 'tool.eraser',
      onPointer: (event, layer) => eraser.onPointer(event, layer),
      deactivate: () => eraser.drop(),
    });
    for (const [id, mode] of Object.entries(SELECTION_TOOLS)) {
      context.registerTool<DrawingData>({
        id,
        labelKey: `tool.${id}`,
        onPointer: (event, layer) => selection.onPointer(mode, event, layer),
        deactivate: () => {
          text.commit();
          selection.deactivate();
        },
      });
    }
    context.registerTool<DrawingData>({
      id: 'text',
      labelKey: 'tool.text',
      onPointer: (event, layer) => text.onPointer(event, layer),
      deactivate: () => text.commit(),
    });
    context.registerTool<DrawingData>({
      id: 'laser',
      labelKey: 'tool.laser',
      // The trail never reaches the lesson, so the laser also works on a locked layer (P24).
      readOnly: true,
      onPointer: (event, layer) => laser.onPointer(event, layer),
    });

    // RYS-14 K2: Delete and Backspace remove the selection (only while something is selected).
    for (const keys of ['Delete', 'Backspace']) {
      context.registerShortcut({
        id: `delete-${keys.toLowerCase()}`,
        keys,
        labelKey: 'selection.delete',
        run: () => {
          selection.deleteSelected();
        },
      });
    }

    context.registerPanel({
      id: 'style',
      titleKey: 'panel.title',
      mount: (element) => mountStylePanel(element, settings, context.t),
    });
    context.registerPanel({
      id: 'eraser',
      titleKey: 'eraser.title',
      mount: (element) => mountEraserPanel(element, settings, context.t),
    });
    context.registerPanel({
      id: 'text',
      titleKey: 'text.title',
      mount: (element) => mountTextPanel(element, settings, context.t),
    });
    context.registerPanel({
      id: 'selection',
      titleKey: 'selection.title',
      mount: (element) => mountSelectionPanel(element, () => selection.deleteSelected(), context.t),
    });
  },

  mountLayer(layer) {
    const view = new DrawingView(layer);
    views.set(layer.id, view);
    const refresh = () => active?.selection.refresh(layer.id);
    view.renderHooks.add(refresh);
    return {
      render: () => view.render(),
      unmount() {
        active?.text.cancel(layer.id);
        view.destroy();
        if (views.get(layer.id) === view) views.delete(layer.id);
      },
    };
  },
});
