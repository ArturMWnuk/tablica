// Data of a drawing layer and the commands that change it (DAN-03: every change is undoable).
import type { LayerCommand } from '@tablica/plugin-api';
import type { Stroke } from './stroke';
import type { TextElement } from './text';

/** Content of a drawing layer: strokes (drawn first) and texts (drawn above the strokes). */
export interface DrawingData {
  strokes: Stroke[];
  texts: TextElement[];
}

/** A read-only view of the content, e.g. a preview of a change in progress. */
export interface DrawingContent {
  readonly strokes: readonly Stroke[];
  readonly texts: readonly TextElement[];
}

/** An element of the layer that can be selected (RYS-14 K4). */
export type DrawingElement =
  | { readonly kind: 'stroke'; readonly item: Stroke }
  | { readonly kind: 'text'; readonly item: TextElement };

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
      data.strokes = [...after.strokes];
      data.texts = [...after.texts];
    },
    revert: (data) => {
      data.strokes = [...before.strokes];
      data.texts = [...before.texts];
    },
  };
}

/** A snapshot of the current content (arrays copied, elements shared). */
export function contentOf(data: Readonly<DrawingData>): DrawingContent {
  return { strokes: [...data.strokes], texts: [...data.texts] };
}

/** Tells whether two contents hold the same elements in the same order. */
export function sameContent(a: DrawingContent, b: DrawingContent): boolean {
  const same = <T>(x: readonly T[], y: readonly T[]) =>
    x.length === y.length && x.every((item, index) => item === y[index]);
  return same(a.strokes, b.strokes) && same(a.texts, b.texts);
}

/** All elements in drawing order (strokes, then texts). */
export function elementsOf(content: DrawingContent): DrawingElement[] {
  return [
    ...content.strokes.map((item) => ({ kind: 'stroke' as const, item })),
    ...content.texts.map((item) => ({ kind: 'text' as const, item })),
  ];
}
