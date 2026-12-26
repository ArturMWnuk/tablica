// Colour and width of the pen and the highlighter (RYS-01 K2). Kept for the session.
import {
  type AxesOptions,
  DEFAULT_AXES,
  DEFAULT_NUMBER_LINE,
  type NumberLineOptions,
  validAxes,
  validNumberLine,
} from './math';
import type { ArrowHeads, ShapeKind } from './shapes';
import { isHexColor, normalizeWidth, type StrokeTool } from './stroke';
import { normalizeFontSize } from './text';

/** RYS-01 K2: palette of 13 colours (at least 12 required). */
export const PALETTE: readonly string[] = [
  '#000000',
  '#ffffff',
  '#757575',
  '#e53935',
  '#fb8c00',
  '#fdd835',
  '#7cb342',
  '#2e7d32',
  '#00acc1',
  '#1e88e5',
  '#3949ab',
  '#8e24aa',
  '#d81b60',
];

/** RYS-01 K2: ready widths (at least 5) in pixels; any width 1–50 px with the slider. */
export const WIDTH_PRESETS: Readonly<Record<StrokeTool, readonly number[]>> = {
  pen: [1, 2, 4, 6, 10, 16],
  highlighter: [8, 12, 16, 24, 32],
};

export interface ToolStyle {
  readonly color: string;
  readonly width: number;
}

const DEFAULTS: Readonly<Record<StrokeTool, ToolStyle>> = {
  pen: { color: '#000000', width: 4 },
  highlighter: { color: '#fdd835', width: 16 },
};

/** RYS-03, RYS-04: the eraser removes whole strokes or cuts out the part under it. */
export type EraserMode = 'stroke' | 'fragment';

/** RYS-04 K2: ready sizes (diameter) of the eraser cutting fragments, in board pixels. */
export const ERASER_SIZES: readonly number[] = [8, 16, 32, 64];

export interface EraserStyle {
  readonly mode: EraserMode;
  /** Diameter of the fragment eraser. */
  readonly size: number;
}

/** RYS-13 K2: ready font sizes, in board pixels. */
export const FONT_SIZES: readonly number[] = [16, 24, 32, 48, 72];

export interface TextStyle {
  readonly size: number;
  readonly color: string;
  readonly bold: boolean;
  readonly italic: boolean;
}

/** RYS-05 K1, K3: what the shape tool draws. */
export interface ShapeStyle {
  readonly kind: ShapeKind;
  readonly heads: ArrowHeads;
  readonly color: string;
  readonly width: number;
  /** Colour of the inside; null for none. */
  readonly fill: string | null;
}

/** RYS-11 K2, D15: which ends of a new interval are closed (a point uses the left one). */
export interface MarkStyle {
  readonly left: boolean;
  readonly right: boolean;
}

export class DrawingSettings {
  private shapeStyle: ShapeStyle = {
    kind: 'line',
    heads: 'end',
    color: '#000000',
    width: 4,
    fill: null,
  };
  private axesOptions: AxesOptions = DEFAULT_AXES;
  private lineOptions: NumberLineOptions = DEFAULT_NUMBER_LINE;
  private markStyle: MarkStyle = { left: true, right: true };
  private styles: Record<StrokeTool, ToolStyle> = { ...DEFAULTS };
  private eraserStyle: EraserStyle = { mode: 'stroke', size: 16 };
  private textStyle: TextStyle = { size: 32, color: '#000000', bold: false, italic: false };
  private readonly listeners = new Set<() => void>();

  get eraser(): EraserStyle {
    return this.eraserStyle;
  }

  get text(): TextStyle {
    return this.textStyle;
  }

  /** Changes the eraser mode and/or size; sizes outside the ready values are ignored. */
  updateEraser(change: { mode?: EraserMode; size?: number }): void {
    const next: EraserStyle = {
      mode:
        change.mode === 'stroke' || change.mode === 'fragment'
          ? change.mode
          : this.eraserStyle.mode,
      size:
        change.size !== undefined && ERASER_SIZES.includes(change.size)
          ? change.size
          : this.eraserStyle.size,
    };
    if (next.mode === this.eraserStyle.mode && next.size === this.eraserStyle.size) return;
    this.eraserStyle = next;
    this.notify();
  }

  /** Changes the style of new texts (and of the text being typed). */
  updateText(change: Partial<TextStyle>): void {
    const current = this.textStyle;
    const color = change.color?.toLowerCase();
    const next: TextStyle = {
      size: change.size !== undefined ? normalizeFontSize(change.size) : current.size,
      color: color !== undefined && isHexColor(color) ? color : current.color,
      bold: change.bold ?? current.bold,
      italic: change.italic ?? current.italic,
    };
    if (
      next.size === current.size &&
      next.color === current.color &&
      next.bold === current.bold &&
      next.italic === current.italic
    )
      return;
    this.textStyle = next;
    this.notify();
  }

  get shape(): ShapeStyle {
    return this.shapeStyle;
  }

  /** Changes what the shape tool draws next; invalid colours are ignored. */
  updateShape(change: Partial<ShapeStyle>): void {
    const current = this.shapeStyle;
    const color = change.color?.toLowerCase();
    const fill = change.fill?.toLowerCase();
    this.shapeStyle = {
      kind: change.kind ?? current.kind,
      heads: change.heads ?? current.heads,
      color: color !== undefined && isHexColor(color) ? color : current.color,
      width: change.width !== undefined ? normalizeWidth(change.width) : current.width,
      fill: change.fill === null ? null : isHexColor(fill) ? fill : current.fill,
    };
    this.notify();
  }

  /** RYS-10 K1: ranges, grid and labels of the next coordinate system. */
  get axes(): AxesOptions {
    return this.axesOptions;
  }

  /** Returns false (and changes nothing) when the options are not valid. */
  updateAxes(options: AxesOptions): boolean {
    if (!validAxes(options)) return false;
    this.axesOptions = options;
    this.notify();
    return true;
  }

  /** RYS-11 K1: range and step of the next number line. */
  get numberLine(): NumberLineOptions {
    return this.lineOptions;
  }

  /** Returns false (and changes nothing) when the options are not valid. */
  updateNumberLine(options: NumberLineOptions): boolean {
    if (!validNumberLine(options)) return false;
    this.lineOptions = options;
    this.notify();
    return true;
  }

  get mark(): MarkStyle {
    return this.markStyle;
  }

  updateMark(change: Partial<MarkStyle>): void {
    this.markStyle = { ...this.markStyle, ...change };
    this.notify();
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }

  style(tool: StrokeTool): ToolStyle {
    return this.styles[tool];
  }

  /** Changes the colour (`#rrggbb`) and/or width of a tool; invalid values are ignored. */
  update(tool: StrokeTool, change: { color?: string; width?: number }): void {
    const current = this.styles[tool];
    const color = change.color?.toLowerCase();
    const next: ToolStyle = {
      color: color !== undefined && isHexColor(color) ? color : current.color,
      width: change.width !== undefined ? normalizeWidth(change.width) : current.width,
    };
    if (next.color === current.color && next.width === current.width) return;
    this.styles = { ...this.styles, [tool]: next };
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
