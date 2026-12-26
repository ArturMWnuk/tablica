// Tools for the coordinate system (RYS-10) and the number line (RYS-11). A click on an empty place
// inserts an object with the options from the panel and selects it; the panel then edits the
// selected object. On a selected number line a click marks a point and a drag an interval (D15).
import type { LayerHandle, Point, ToolPointerEvent } from '@tablica/plugin-api';
import { HIT_TOLERANCE_PX, hitElement } from './geometry';
import {
  type AxesOptions,
  createAxes,
  createMark,
  createNumberLine,
  lineValue,
  type MathElement,
  type MathKind,
  type NumberLineElement,
  type NumberLineOptions,
  validAxes,
  validNumberLine,
} from './math';
import {
  contentOf,
  type DrawingContent,
  type DrawingData,
  EMPTY_CONTENT,
  newElementId,
  replaceContent,
} from './model';
import type { SelectionTool } from './selection';
import type { DrawingSettings } from './settings';
import type { DrawingView } from './view';

type Session =
  | { kind: 'insert' }
  /** The drag belongs to the selection: moving or scaling an object. */
  | { kind: 'edit' }
  | { kind: 'mark'; line: NumberLineElement; from: number; before: DrawingContent };

export class MathTool {
  private session: Session | undefined;

  constructor(
    private readonly settings: DrawingSettings,
    private readonly viewOf: (layerId: string) => DrawingView | undefined,
    private readonly selection: SelectionTool,
  ) {}

  /** The selected coordinate system or number line, when it is the only selected element. */
  selected<K extends MathKind>(kind: K): Extract<MathElement, { kind: K }> | undefined {
    const element = this.selection.selectedElement();
    return element?.kind === 'math' && element.item.kind === kind
      ? (element.item as Extract<MathElement, { kind: K }>)
      : undefined;
  }

  onPointer(kind: MathKind, event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    if (event.phase === 'down') {
      this.session = this.press(kind, event, layer);
      return;
    }
    const session = this.session;
    if (!session) return;
    if (session.kind === 'edit') this.selection.onPointer('rect', event, layer);
    else if (session.kind === 'mark') this.mark(session, event, layer);
    else if (event.phase === 'up') this.insert(kind, event.world, layer);
    if (event.phase === 'up' || event.phase === 'cancel') this.session = undefined;
  }

  /** The tool is no longer active: a drag in progress is dropped. */
  deactivate(): void {
    const layer = this.selection.layer;
    if (this.session?.kind === 'mark' && layer) this.viewOf(layer.id)?.setPreview(undefined);
    this.session = undefined;
    this.selection.deactivate();
  }

  /** RYS-10 K1: changes the options of new coordinate systems and of the selected one. */
  updateAxes(options: AxesOptions): boolean {
    if (!validAxes(options)) return false;
    const selected = this.selected('axes');
    this.settings.updateAxes(options);
    if (selected) this.replace(selected, { ...selected, ...options });
    return true;
  }

  /** RYS-11 K1: changes the options of new number lines and of the selected one. */
  updateNumberLine(options: NumberLineOptions): boolean {
    if (!validNumberLine(options)) return false;
    const selected = this.selected('number-line');
    this.settings.updateNumberLine(options);
    if (selected) this.replace(selected, { ...selected, ...options });
    return true;
  }

  /** RYS-11 K2: marks a point (`from` equals `to`) or an interval on the selected number line. */
  addMark(from: number, to: number): boolean {
    const line = this.selected('number-line');
    const next = line && this.withMark(line, from, to);
    if (!line || !next) return false;
    this.replace(line, next);
    return true;
  }

  removeMark(index: number): void {
    const line = this.selected('number-line');
    if (line) this.replace(line, { ...line, marks: line.marks.filter((_, i) => i !== index) });
  }

  private withMark(
    line: NumberLineElement,
    from: number,
    to: number,
  ): NumberLineElement | undefined {
    const { left, right } = this.settings.mark;
    const { color } = this.settings.style('pen');
    const mark = createMark(line, { from, to, fromClosed: left, toClosed: right, color });
    return mark && { ...line, marks: [...line.marks, mark] };
  }

  private press(kind: MathKind, event: ToolPointerEvent, layer: LayerHandle<DrawingData>): Session {
    if (this.selection.grabHandle(event, layer)) return { kind: 'edit' };
    const zoom = this.viewOf(layer.id)?.layer.camera.state.zoom ?? 1;
    const objects = layer.data.objects.filter((item) => item.kind === kind);
    const hit = hitElement({ ...EMPTY_CONTENT, objects }, event.world, HIT_TOLERANCE_PX / zoom);
    if (hit?.kind !== 'math') {
      this.selection.deactivate();
      return { kind: 'insert' };
    }
    const line = this.selected('number-line');
    if (line && line === hit.item) {
      const from = lineValue(line, event.world.x, HIT_TOLERANCE_PX / zoom);
      this.selection.hold();
      return { kind: 'mark', line, from, before: contentOf(layer.data) };
    }
    this.selection.grabElement(event, layer, hit.item.id);
    return { kind: 'edit' };
  }

  private insert(kind: MathKind, at: Point, layer: LayerHandle<DrawingData>): void {
    const { color } = this.settings.style('pen');
    const id = newElementId(kind);
    const element =
      kind === 'axes'
        ? createAxes(id, at, this.settings.axes, color)
        : createNumberLine(id, at, this.settings.numberLine, color);
    const before = contentOf(layer.data);
    layer.execute(replaceContent(before, { ...before, objects: [...before.objects, element] }));
    this.selection.select(layer, [id]);
  }

  private mark(
    session: Extract<Session, { kind: 'mark' }>,
    event: ToolPointerEvent,
    layer: LayerHandle<DrawingData>,
  ): void {
    const view = this.viewOf(layer.id);
    if (event.phase !== 'move') this.selection.letGo();
    if (event.phase === 'cancel') {
      view?.setPreview(undefined);
      return;
    }
    const { line, from, before } = session;
    const reach = HIT_TOLERANCE_PX / (view?.layer.camera.state.zoom ?? 1);
    const next = this.withMark(line, from, lineValue(line, event.world.x, reach));
    if (event.phase === 'move') {
      if (next) view?.setPreview(swap(before, line, next));
      return;
    }
    view?.setPreview(undefined);
    if (next) layer.execute(replaceContent(before, swap(before, line, next)));
  }

  private replace(element: MathElement, next: MathElement): void {
    const layer = this.selection.layer;
    if (!layer) return;
    const before = contentOf(layer.data);
    layer.execute(replaceContent(before, swap(before, element, next)));
  }
}

function swap(content: DrawingContent, element: MathElement, next: MathElement): DrawingContent {
  return {
    ...content,
    objects: content.objects.map((item) => (item.id === element.id ? next : item)),
  };
}
