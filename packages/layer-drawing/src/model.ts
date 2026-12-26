// Data of a drawing layer and the commands that change it (DAN-03: every change is undoable).
import type { LayerCommand } from '@tablica/plugin-api';
import type { MathElement } from './math';
import type { Shape } from './shapes';
import type { Stroke } from './stroke';
import type { TextElement } from './text';

/**
 * Content of a drawing layer in drawing order: coordinate systems and number lines at the bottom,
 * then shapes, strokes and texts, so handwriting stays visible on filled shapes and axes.
 */
export interface DrawingData {
  objects: MathElement[];
  shapes: Shape[];
  strokes: Stroke[];
  texts: TextElement[];
}

/** A read-only view of the content, e.g. a preview of a change in progress. */
export interface DrawingContent {
  readonly objects: readonly MathElement[];
  readonly shapes: readonly Shape[];
  readonly strokes: readonly Stroke[];
  readonly texts: readonly TextElement[];
}

/** An element of the layer that can be selected (RYS-14 K4). */
export type DrawingElement =
  | { readonly kind: 'math'; readonly item: MathElement }
  | { readonly kind: 'shape'; readonly item: Shape }
  | { readonly kind: 'stroke'; readonly item: Stroke }
  | { readonly kind: 'text'; readonly item: TextElement };

/** Content without elements. */
export const EMPTY_CONTENT: DrawingContent = { objects: [], shapes: [], strokes: [], texts: [] };

let counter = 0;

/** A new identifier of an element, unique within the session and across lessons. */
export function newElementId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Command: adds a finished stroke to the layer. */
export function addStroke(stroke: Stroke): LayerCommand<DrawingData> {
  return {
    apply: (data) => {
      data.strokes.push(stroke);
    },
    revert: (data) => {
      data.strokes = data.strokes.filter((item) => item.id !== stroke.id);
    },
  };
}

/**
 * Command: replaces the whole content of the layer (erasers, moving, scaling, deleting, editing
 * a text). Elements are immutable objects, so both versions share the unchanged ones; undo puts
 * back exactly the previous elements (RYS-04 K3).
 */
export function replaceContent(
  before: DrawingContent,
  after: DrawingContent,
): LayerCommand<DrawingData> {
  return {
    apply: (data) => {
      Object.assign(data, contentOf(after));
    },
    revert: (data) => {
      Object.assign(data, contentOf(before));
    },
  };
}

/** A snapshot of the current content (arrays copied, elements shared). */
export function contentOf(data: DrawingContent): DrawingContent {
  return {
    objects: [...data.objects],
    shapes: [...data.shapes],
    strokes: [...data.strokes],
    texts: [...data.texts],
  };
}

/** Tells whether two contents hold the same elements in the same order. */
export function sameContent(a: DrawingContent, b: DrawingContent): boolean {
  const same = <T>(x: readonly T[], y: readonly T[]) =>
    x.length === y.length && x.every((item, index) => item === y[index]);
  return (
    same(a.objects, b.objects) &&
    same(a.shapes, b.shapes) &&
    same(a.strokes, b.strokes) &&
    same(a.texts, b.texts)
  );
}

/** All elements in drawing order. */
export function elementsOf(content: DrawingContent): DrawingElement[] {
  return [
    ...content.objects.map((item) => ({ kind: 'math' as const, item })),
    ...content.shapes.map((item) => ({ kind: 'shape' as const, item })),
    ...content.strokes.map((item) => ({ kind: 'stroke' as const, item })),
    ...content.texts.map((item) => ({ kind: 'text' as const, item })),
  ];
}
