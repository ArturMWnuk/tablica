// Text elements of the drawing layer (RYS-13): typed text with a size, colour, bold and italic.
import { isHexColor } from './stroke';

export interface TextElement {
  readonly id: string;
  /** Board position of the top-left corner of the first line. */
  readonly x: number;
  readonly y: number;
  /** Text; lines are separated by `\n`. Never empty. */
  readonly text: string;
  /** Font size in board pixels. */
  readonly size: number;
  /** Colour as `#rrggbb`. */
  readonly color: string;
  readonly bold: boolean;
  readonly italic: boolean;
}

/** RYS-13 K2: range of the font size, in board pixels. */
export const MIN_FONT_SIZE = 6;
export const MAX_FONT_SIZE = 400;
/** Height of one line as a multiple of the font size. */
export const LINE_HEIGHT = 1.25;
/** Font family of texts (the system sans-serif font; it has Polish letters on every platform). */
export const FONT_FAMILY = 'system-ui, "Segoe UI", Roboto, "Noto Sans", sans-serif';

/** Clamps a font size to the allowed range, rounded to tenths of a pixel. */
export function normalizeFontSize(size: number): number {
  const value = Number.isFinite(size) ? size : MIN_FONT_SIZE;
  return Math.round(Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, value)) * 10) / 10;
}

/** CSS font of a text at a scale (1 on the board, the zoom on the screen). */
export function fontOf(text: Pick<TextElement, 'size' | 'bold' | 'italic'>, scale = 1): string {
  return `${text.italic ? 'italic ' : ''}${text.bold ? 'bold ' : ''}${text.size * scale}px ${FONT_FAMILY}`;
}

export function linesOf(text: Pick<TextElement, 'text'>): string[] {
  return text.text.split('\n');
}

let measuring: CanvasRenderingContext2D | null | undefined;

function measuringContext(): CanvasRenderingContext2D | null {
  if (measuring === undefined) {
    try {
      measuring = globalThis.document?.createElement('canvas').getContext('2d') ?? null;
    } catch {
      measuring = null;
    }
  }
  return measuring;
}

/**
 * Width of one line in board pixels. Measured with a canvas where there is one; otherwise
 * (tests without a canvas) estimated from the number of characters.
 */
export function lineWidth(
  text: Pick<TextElement, 'size' | 'bold' | 'italic'>,
  line: string,
): number {
  const context = measuringContext();
  if (context) {
    context.font = fontOf(text);
    const width = context.measureText(line).width;
    if (Number.isFinite(width) && (width > 0 || line.length === 0)) return width;
  }
  return line.length * text.size * (text.bold ? 0.6 : 0.55);
}

/** Size of a text block in board pixels. */
export function textSize(text: TextElement): { width: number; height: number } {
  const lines = linesOf(text);
  return {
    width: Math.max(text.size * 0.3, ...lines.map((line) => lineWidth(text, line))),
    height: lines.length * text.size * LINE_HEIGHT,
  };
}

/** Reads a text from lesson data; undefined when the value is not a valid text. */
export function readText(value: unknown): TextElement | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { id, x, y, text, size, color, bold, italic } = value as Record<string, unknown>;
  if (typeof id !== 'string' || typeof text !== 'string' || text.length === 0) return undefined;
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y))
    return undefined;
  if (typeof size !== 'number' || !isHexColor(color)) return undefined;
  return {
    id,
    x,
    y,
    text,
    size: normalizeFontSize(size),
    color,
    bold: bold === true,
    italic: italic === true,
  };
}
