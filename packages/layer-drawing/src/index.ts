// Drawing layer plugin: pen with pressure and highlighter (step 1.4, RYS-01, RYS-02); eraser,
// selection, text and laser pointer (step 1.6, RYS-03, RYS-04, RYS-12–14); shapes, instruments,
// coordinate systems and number lines (step 1.7, RYS-05–RYS-11).
import {
  defineLayerPlugin,
  type JsonValue,
  type LayerHandle,
  type ToolDefinition,
  type ToolPointerEvent,
} from '@tablica/plugin-api';
import { EraserTool, LaserTool } from './editing';
import { elementBounds, unionRect } from './geometry';
import { InstrumentTool } from './instrument-tool';
import { type MathElement, type MathKind, readMath } from './math';
import { MathTool } from './math-tool';
import { type DrawingData, elementsOf } from './model';
import { mountEraserPanel, mountSelectionPanel, mountStylePanel, mountTextPanel } from './panel';
import { mountAxesPanel, mountNumberLinePanel } from './panel-math';
import { mountInstrumentPanel, mountShapePanel } from './panel-shapes';
import { type SelectionMode, SelectionTool } from './selection';
import { DrawingSettings } from './settings';
import { ShapeTool } from './shape-tool';
import { readShape, type Shape } from './shapes';
import { readStroke, type Stroke, type StrokeTool } from './stroke';
import { readText, type TextElement } from './text';
import { TextTool } from './text-tool';
import { StrokeTools } from './tools';
import { DrawingView, paintContent } from './view';

export type { DrawingContent, DrawingData } from './model';
export type { AxesElement, MathElement, NumberLineElement, NumberLineMark } from './math';
export type { ArrowHeads, Shape, ShapeKind, ShapePoint } from './shapes';
export type { Stroke, StrokePoint, StrokeTool } from './stroke';
export type { TextElement } from './text';
export { addStroke, replaceContent } from './model';
export { LASER_FADE_MS } from './laser';

/** Mounted layers of this plugin, so the tools can draw at once (NF-04). */
const views = new Map<string, DrawingView>();

const STROKE_TOOLS: readonly StrokeTool[] = ['pen', 'highlighter'];
const SELECTION_TOOLS: Readonly<Record<string, SelectionMode>> = { select: 'rect', lasso: 'lasso' };

const MATH_TOOLS: readonly MathKind[] = ['axes', 'number-line'];

/** Tools of the plugin (for the hooks of mounted layers). */
let active: { selection: SelectionTool; text: TextTool; instruments: InstrumentTool } | undefined;

function readList<T>(value: JsonValue | undefined, read: (item: unknown) => T | undefined): T[] {
  const items: unknown[] = Array.isArray(value) ? value : [];
  return items.flatMap((item) => {
    const element = read(item);
    return element ? [element] : [];
  });
}

export default defineLayerPlugin<DrawingData>({
  // Version 1 (step 1.2) had no content; version 2 stores strokes; version 3 adds texts; version 4
  // adds shapes and mathematical objects.
  schemaVersion: 4,

  createData: () => ({ objects: [], shapes: [], strokes: [], texts: [] }),

  serialize: (data) => ({
    objects: data.objects.map((object) =>
      object.kind === 'axes'
        ? { ...object }
        : { ...object, marks: object.marks.map((mark) => ({ ...mark })) },
    ),
    shapes: data.shapes.map((shape) => ({
      ...shape,
      points: shape.points.map((point) => [...point]),
    })),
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
    if (schemaVersion < 2) return { objects: [], shapes: [], strokes: [], texts: [] };
    const value = (json ?? {}) as Record<string, JsonValue>;
    return {
      // Formats 2 and 3 had no shapes and mathematical objects.
      objects: readList<MathElement>(value['objects'], readMath),
      shapes: readList<Shape>(value['shapes'], readShape),
      strokes: readList<Stroke>(value['strokes'], readStroke),
      // Format 2 had no texts.
      texts: schemaVersion < 3 ? [] : readList<TextElement>(value['texts'], readText),
    };
  },

  activate(context) {
    const settings = new DrawingSettings();
    const viewOf = (layerId: string) => views.get(layerId);
    const activeLayerId = () => context.document.activeLayerId();
    const instruments = new InstrumentTool(settings, viewOf, activeLayerId);
    const strokes = new StrokeTools(settings, viewOf, instruments);
    const eraser = new EraserTool(settings, viewOf);
    const laser = new LaserTool(viewOf);
    const alive = (layerId: string) =>
      context.document.layers().some(({ id, status }) => id === layerId && status === 'ready');
    const text = new TextTool(settings, viewOf, alive);
    const selection = new SelectionTool(viewOf, text, activeLayerId);
    const shapes = new ShapeTool(settings, viewOf, selection);
    const math = new MathTool(settings, viewOf, selection);
    active = { selection, text, instruments };

    /**
     * Registers a tool that edits the layer: a press on a grip of an instrument and two fingers on
     * its body belong to the instrument (RYS-06 K2), the rest to the tool.
     */
    const register = (
      id: string,
      onPointer: (event: ToolPointerEvent, layer: LayerHandle<DrawingData>) => void,
      deactivate?: () => void,
    ) => {
      const tool: ToolDefinition<DrawingData> = {
        id,
        labelKey: `tool.${id}`,
        onPointer: (event, layer) => {
          if (!instruments.onPointer(event, layer)) onPointer(event, layer);
        },
        onGesture: (event) => instruments.onGesture(event),
        deactivate: () => {
          instruments.drop();
          deactivate?.();
          // Another layer may have become the active one: the instruments move there.
          instruments.refresh();
        },
      };
      context.registerTool(tool);
    };

    for (const tool of STROKE_TOOLS) {
      register(tool, (event, layer) => strokes.onPointer(tool, event, layer));
    }
    register(
      'eraser',
      (event, layer) => eraser.onPointer(event, layer),
      () => eraser.drop(),
    );
    for (const [id, mode] of Object.entries(SELECTION_TOOLS)) {
      register(
        id,
        (event, layer) => selection.onPointer(mode, event, layer),
        () => {
          text.commit();
          selection.deactivate();
        },
      );
    }
    register(
      'shape',
      (event, layer) => shapes.onPointer(event, layer),
      () => shapes.deactivate(),
    );
    for (const kind of MATH_TOOLS) {
      register(
        kind,
        (event, layer) => math.onPointer(kind, event, layer),
        () => math.deactivate(),
      );
    }
    register(
      'text',
      (event, layer) => text.onPointer(event, layer),
      () => text.commit(),
    );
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
      id: 'shape',
      titleKey: 'shape.title',
      mount: (element) => mountShapePanel(element, settings, context.t),
    });
    context.registerPanel({
      id: 'instruments',
      titleKey: 'instrument.title',
      mount: (element) => mountInstrumentPanel(element, instruments, context.t),
    });
    context.registerPanel({
      id: 'axes',
      titleKey: 'axes.title',
      mount: (element) => mountAxesPanel(element, math, settings, selection, context.t),
    });
    context.registerPanel({
      id: 'number-line',
      titleKey: 'line.title',
      mount: (element) => mountNumberLinePanel(element, math, settings, selection, context.t),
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

  // OBS-01 K2: "show all" fits every element in the window.
  bounds: (data) => unionRect(elementsOf(data).map(elementBounds)),

  // D16: thumbnails of the pages.
  paint({ data, context, camera, t }) {
    context.translate(camera.x, camera.y);
    context.scale(camera.zoom, camera.zoom);
    paintContent(context, data, t('math.decimal'));
  },

  mountLayer(layer) {
    const view = new DrawingView(layer);
    views.set(layer.id, view);
    const refresh = () => {
      active?.selection.refresh(layer.id);
      active?.instruments.refresh();
    };
    view.renderHooks.add(refresh);
    return {
      render: () => view.render(),
      unmount() {
        active?.text.cancel(layer.id);
        view.destroy();
        if (views.get(layer.id) === view) views.delete(layer.id);
        active?.instruments.refresh();
      },
    };
  },
});
