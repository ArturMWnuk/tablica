// Selection and editing of drawn elements (RYS-14): selection by click, rectangle or lasso
// (Shift adds), moving, scaling with the corner handles (Shift keeps proportions) and deleting
// (Delete, Backspace or the panel button). A single line, arrow or polygon also shows its vertices,
// which can be dragged (RYS-05 K4). Every operation is one undo step (RYS-14 K3).
import type { LayerHandle, Point, ToolPointerEvent } from '@tablica/plugin-api';
import {
  elementBounds,
  elementsInPolygon,
  elementsInRect,
  HIT_TOLERANCE_PX,
  hitElement,
  type Rect,
  rectFrom,
  removeElements,
  scaleElements,
  translateElements,
  unionRect,
} from './geometry';
import {
  contentOf,
  type DrawingContent,
  type DrawingData,
  type DrawingElement,
  elementsOf,
  replaceContent,
  sameContent,
} from './model';
import { moveHandle, type Shape, shapeHandles } from './shapes';
import type { TextTool } from './text-tool';
import { HANDLE_PX, type DrawingView } from './view';

export type SelectionMode = 'rect' | 'lasso';

/** Two presses on the same text within this time open it for editing (RYS-13 K3). */
export const DOUBLE_CLICK_MS = 400;
/** Smallest scale factor of a drag (elements do not collapse or flip). */
const MIN_SCALE = 0.05;
/** Scaling handles of a polygon stay this far from it (screen pixels), away from its vertices. */
const POLYGON_MARGIN_PX = 16;

type Gesture =
  | { kind: 'move'; start: Point; before: DrawingContent; moved: boolean }
  | { kind: 'scale'; anchor: Point; corner: Point; offset: Point; before: DrawingContent }
  | { kind: 'vertex'; index: number; before: DrawingContent; shape: Shape }
  | { kind: 'rect'; start: Point; end: Point; add: boolean }
  | { kind: 'lasso'; points: Point[]; add: boolean }
  /** Another tool is changing the selected element (RYS-11 K2: marking an interval). */
  | { kind: 'held' }
  | { kind: 'none' };

export class SelectionTool {
  private selection: { layer: LayerHandle<DrawingData>; ids: Set<string> } | undefined;
  private gesture: Gesture = { kind: 'none' };
  private lastPress: { id: string; time: number } | undefined;
  /** Called when the selection or the selected elements may have changed (e.g. for panels). */
  readonly changed = new Set<() => void>();

  constructor(
    private readonly viewOf: (layerId: string) => DrawingView | undefined,
    private readonly text: TextTool,
    /** Active layer of the plugin's type (WAR-06 K2: the tools work only there). */
    private readonly activeLayerId: () => string | undefined = () => undefined,
    private readonly now: () => number = () => performance.now(),
  ) {}

  /** Identifiers of the selected elements that still exist. */
  selectedIds(layerId?: string): string[] {
    const selection = this.selection;
    if (!selection || (layerId !== undefined && selection.layer.id !== layerId)) return [];
    // A broken layer has no data any more.
    const data = selection.layer.data as Readonly<DrawingData> | undefined;
    if (!data) return [];
    const present = new Set(elementsOf(data).map(({ item }) => item.id));
    return [...selection.ids].filter((id) => present.has(id));
  }

  /** The selected element when exactly one is selected. */
  selectedElement(content?: DrawingContent): DrawingElement | undefined {
    const [id, ...others] = this.selectedIds();
    const layer = this.selection?.layer;
    if (id === undefined || others.length > 0 || !layer) return undefined;
    return elementsOf(content ?? layer.data).find(({ item }) => item.id === id);
  }

  /** Layer of the current selection. */
  get layer(): LayerHandle<DrawingData> | undefined {
    return this.selection?.layer;
  }

  /** Selects elements (e.g. a shape that has just been drawn shows its handles, RYS-05 K4). */
  select(layer: LayerHandle<DrawingData>, ids: readonly string[]): void {
    if (this.selection && this.selection.layer.id !== layer.id) this.deactivate();
    this.selection = ids.length > 0 ? { layer, ids: new Set(ids) } : undefined;
    this.gesture = { kind: 'none' };
    this.refresh(layer.id);
  }

  /**
   * Starts dragging a handle of the selection when the press hits one; the caller passes the rest
   * of the drag to {@link SelectionTool.onPointer}.
   */
  grabHandle(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): boolean {
    const view = this.viewOf(layer.id);
    const selection = this.selection;
    if (!view || selection?.layer.id !== layer.id) return false;
    const content = contentOf(layer.data);
    const bounds = this.bounds(content);
    if (!bounds) return false;
    const single = this.selectedElement();
    if (single?.kind === 'shape') {
      const index = shapeHandles(single.item).findIndex((handle) =>
        near(view.layer.camera.worldToScreen(handle), event.screen),
      );
      if (index >= 0) {
        this.gesture = { kind: 'vertex', index, before: content, shape: single.item };
        return true;
      }
    }
    if (!hasCorners(single)) return false;
    // RYS-14 K2: a corner handle scales the selection from the opposite corner.
    const corner = this.handleAt(bounds, marginOf(single), event.screen, view);
    if (!corner) return false;
    this.gesture = { kind: 'scale', ...corner, before: content };
    return true;
  }

  /** Selects an element and starts moving it. */
  grabElement(event: ToolPointerEvent, layer: LayerHandle<DrawingData>, id: string): void {
    this.select(layer, [id]);
    this.gesture = {
      kind: 'move',
      start: event.world,
      before: contentOf(layer.data),
      moved: false,
    };
    this.refresh(layer.id);
  }

  /**
   * Another tool starts changing the selected element in a drag. As in the drags of this tool, the
   * element is not deleted until {@link SelectionTool.letGo}: lifting would bring it back.
   */
  hold(): void {
    this.gesture = { kind: 'held' };
  }

  /** The drag of the other tool has ended. */
  letGo(): void {
    if (this.gesture.kind === 'held') this.gesture = { kind: 'none' };
  }

  onPointer(mode: SelectionMode, event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    const view = this.viewOf(layer.id);
    switch (event.phase) {
      case 'down':
        this.text.commit();
        this.down(mode, event, layer, view);
        return;
      case 'move':
        this.move(event, layer, view);
        return;
      case 'up':
        this.move(event, layer, view);
        this.up(layer, view);
        return;
      case 'cancel':
        this.gesture = { kind: 'none' };
        view?.setPreview(undefined);
        this.refresh(layer.id);
        return;
    }
  }

  /** RYS-14 K2: deletes the selected elements as one undo step. Returns true when something went. */
  deleteSelected(): boolean {
    const selection = this.selection;
    if (!selection) return false;
    // WAR-06 K2: a selection left on a layer that is no longer active is not changed.
    if (selection.layer.id !== this.activeLayerId()) {
      this.deactivate();
      return false;
    }
    const ids = new Set(this.selectedIds());
    // An element being dragged is not deleted: the drag would bring it back when lifted.
    if (ids.size === 0 || this.gesture.kind !== 'none') return false;
    const before = contentOf(selection.layer.data);
    const after = removeElements(before, ids);
    selection.layer.execute(replaceContent(before, after));
    // A locked or hidden layer keeps its elements (the command was ignored), and the selection.
    if (!sameContent(contentOf(selection.layer.data), before)) {
      this.selection = undefined;
    }
    this.refresh(selection.layer.id);
    return true;
  }

  /** The tool is no longer active: the selection ends (API 1.2.0, `deactivate`). */
  deactivate(): void {
    const layerId = this.selection?.layer.id;
    const gesture = this.gesture;
    this.selection = undefined;
    this.gesture = { kind: 'none' };
    this.lastPress = undefined;
    if (layerId === undefined) return;
    const view = this.viewOf(layerId);
    if (isEdit(gesture)) view?.setPreview(undefined);
    view?.setOverlay(undefined);
    this.notify();
  }

  private notify(): void {
    for (const listener of this.changed) listener();
  }

  /** Redraws the selection frame of a layer (after undo, a camera change and so on). */
  refresh(layerId: string): void {
    const view = this.viewOf(layerId);
    if (!view) return;
    const gesture = this.gesture;
    const own = this.selection?.layer.id === layerId;
    const bounds = own ? this.bounds(view.content) : undefined;
    const single = own ? this.selectedElement(view.content) : undefined;
    const still = bounds !== undefined && gesture.kind !== 'move';
    view.setOverlay({
      selection: bounds,
      handles: still && hasCorners(single),
      margin: marginOf(single),
      points: still && single?.kind === 'shape' ? shapeHandles(single.item) : undefined,
      marquee: gesture.kind === 'rect' ? rectFrom(gesture.start, gesture.end) : undefined,
      lasso: gesture.kind === 'lasso' ? gesture.points : undefined,
    });
    this.notify();
  }

  private bounds(content: DrawingContent): Rect | undefined {
    const ids = new Set(this.selectedIds());
    return unionRect(
      elementsOf(content)
        .filter(({ item }) => ids.has(item.id))
        .map(elementBounds),
    );
  }

  private down(
    mode: SelectionMode,
    event: ToolPointerEvent,
    layer: LayerHandle<DrawingData>,
    view: DrawingView | undefined,
  ): void {
    if (this.selection && this.selection.layer.id !== layer.id) this.deactivate();
    const zoom = view?.layer.camera.state.zoom ?? 1;
    const tolerance = HIT_TOLERANCE_PX / zoom;
    const content = contentOf(layer.data);
    const selected = new Set(this.selectedIds(layer.id));
    const bounds = selected.size > 0 ? this.bounds(content) : undefined;

    if (this.grabHandle(event, layer)) return;

    const hit = hitElement(content, event.world, tolerance);
    if (hit) {
      const time = this.now();
      const again =
        this.lastPress?.id === hit.item.id && time - this.lastPress.time <= DOUBLE_CLICK_MS;
      this.lastPress = { id: hit.item.id, time };
      // RYS-13 K3: a double click on a text opens it for editing.
      if (again && hit.kind === 'text' && !event.shiftKey) {
        this.gesture = { kind: 'none' };
        this.selection = undefined;
        this.refresh(layer.id);
        this.text.edit(layer, hit.item);
        return;
      }
      if (event.shiftKey) {
        // RYS-14 K1: Shift adds the element (or takes it away when it was selected).
        if (selected.has(hit.item.id)) selected.delete(hit.item.id);
        else selected.add(hit.item.id);
        this.selection = { layer, ids: selected };
        this.gesture = { kind: 'none' };
      } else {
        if (!selected.has(hit.item.id)) this.selection = { layer, ids: new Set([hit.item.id]) };
        this.gesture = { kind: 'move', start: event.world, before: content, moved: false };
      }
      this.refresh(layer.id);
      return;
    }
    this.lastPress = undefined;

    if (bounds && !event.shiftKey && pointIn(event.world, bounds, tolerance)) {
      this.gesture = { kind: 'move', start: event.world, before: content, moved: false };
      return;
    }

    if (!event.shiftKey) this.selection = undefined;
    this.gesture =
      mode === 'rect'
        ? { kind: 'rect', start: event.world, end: event.world, add: event.shiftKey }
        : { kind: 'lasso', points: [event.world], add: event.shiftKey };
    this.refresh(layer.id);
  }

  private move(
    event: ToolPointerEvent,
    layer: LayerHandle<DrawingData>,
    view: DrawingView | undefined,
  ): void {
    const gesture = this.gesture;
    const ids = new Set(this.selectedIds(layer.id));
    switch (gesture.kind) {
      case 'move': {
        const dx = event.world.x - gesture.start.x;
        const dy = event.world.y - gesture.start.y;
        if (dx === 0 && dy === 0 && !gesture.moved) return;
        gesture.moved = true;
        view?.setPreview(translateElements(gesture.before, ids, dx, dy));
        return;
      }
      case 'scale': {
        const { sx, sy } = scaleFactors(
          gesture.anchor,
          gesture.corner,
          { x: event.world.x - gesture.offset.x, y: event.world.y - gesture.offset.y },
          event.shiftKey,
        );
        const single = this.selectedElement(gesture.before);
        // A number line has a constant height: dragging a corner changes only its length.
        const flat = single?.kind === 'math' && single.item.kind === 'number-line';
        view?.setPreview(scaleElements(gesture.before, ids, gesture.anchor, sx, flat ? 1 : sy));
        return;
      }
      case 'vertex': {
        // RYS-05 K4: one vertex follows the pointer.
        const { shape, index, before } = gesture;
        const changed = moveHandle(shape, index, event.world, event.shiftKey);
        view?.setPreview({
          ...before,
          shapes: before.shapes.map((item) => (item === shape ? changed : item)),
        });
        return;
      }
      case 'rect':
        gesture.end = event.world;
        this.refresh(layer.id);
        return;
      case 'lasso': {
        const last = gesture.points.at(-1);
        if (!last || last.x !== event.world.x || last.y !== event.world.y) {
          gesture.points.push(event.world);
        }
        this.refresh(layer.id);
        return;
      }
      case 'held':
      case 'none':
        return;
    }
  }

  private up(layer: LayerHandle<DrawingData>, view: DrawingView | undefined): void {
    const gesture = this.gesture;
    this.gesture = { kind: 'none' };
    switch (gesture.kind) {
      case 'move':
      case 'scale':
      case 'vertex': {
        const preview = view?.content;
        view?.setPreview(undefined);
        if (gesture.kind === 'move' && !gesture.moved) break;
        if (preview && !sameContent(gesture.before, preview)) {
          layer.execute(replaceContent(gesture.before, preview));
        }
        break;
      }
      case 'rect':
      case 'lasso': {
        const content = contentOf(layer.data);
        const found =
          gesture.kind === 'rect'
            ? elementsInRect(content, rectFrom(gesture.start, gesture.end))
            : elementsInPolygon(content, gesture.points);
        const ids = new Set(gesture.add ? this.selectedIds(layer.id) : []);
        for (const { item } of found) ids.add(item.id);
        this.selection = ids.size > 0 ? { layer, ids } : undefined;
        break;
      }
      case 'held':
      case 'none':
        break;
    }
    this.refresh(layer.id);
  }

  /** The corner handle under a screen point and the opposite corner (anchor of the scaling). */
  private handleAt(
    bounds: Rect,
    margin: number,
    screen: Point,
    view: DrawingView,
  ): { corner: Point; anchor: Point; offset: Point } | undefined {
    const corners: Array<[Point, Point]> = [
      [
        { x: bounds.x, y: bounds.y },
        { x: bounds.x + bounds.width, y: bounds.y + bounds.height },
      ],
      [
        { x: bounds.x + bounds.width, y: bounds.y },
        { x: bounds.x, y: bounds.y + bounds.height },
      ],
      [
        { x: bounds.x, y: bounds.y + bounds.height },
        { x: bounds.x + bounds.width, y: bounds.y },
      ],
      [
        { x: bounds.x + bounds.width, y: bounds.y + bounds.height },
        { x: bounds.x, y: bounds.y },
      ],
    ];
    const { camera } = view.layer;
    for (const [corner, anchor] of corners) {
      const point = camera.worldToScreen(corner);
      const dx = corner.x === bounds.x ? -margin : margin;
      const dy = corner.y === bounds.y ? -margin : margin;
      if (near({ x: point.x + dx, y: point.y + dy }, screen)) {
        const { zoom } = camera.state;
        return { corner, anchor, offset: { x: dx / zoom, y: dy / zoom } };
      }
    }
    return undefined;
  }
}

/** Tells whether a press (screen position) hits a handle drawn at a screen position. */
function near(handle: Point, screen: Point): boolean {
  const reach = HANDLE_PX / 2 + 4;
  return Math.abs(handle.x - screen.x) <= reach && Math.abs(handle.y - screen.y) <= reach;
}

/** A single line or arrow is resized with its ends, so it has no corner handles. */
function hasCorners(single: DrawingElement | undefined): boolean {
  return single?.kind !== 'shape' || (single.item.kind !== 'line' && single.item.kind !== 'arrow');
}

/** Distance of the corner handles from the selected elements, in screen pixels. */
function marginOf(single: DrawingElement | undefined): number {
  return single?.kind === 'shape' && single.item.kind === 'polygon' ? POLYGON_MARGIN_PX : 0;
}

/** Tells whether a drag shows changed elements (a preview). */
function isEdit(gesture: Gesture): boolean {
  return gesture.kind === 'move' || gesture.kind === 'scale' || gesture.kind === 'vertex';
}

function pointIn(point: Point, rect: Rect, margin: number): boolean {
  return (
    point.x >= rect.x - margin &&
    point.x <= rect.x + rect.width + margin &&
    point.y >= rect.y - margin &&
    point.y <= rect.y + rect.height + margin
  );
}

/**
 * Scale factors of a corner dragged from `corner` to `point` around `anchor`. With Shift both
 * factors are equal (proportional scaling, RYS-14 K2).
 */
export function scaleFactors(
  anchor: Point,
  corner: Point,
  point: Point,
  proportional: boolean,
): { sx: number; sy: number } {
  const factor = (to: number, from: number, origin: number) => {
    const span = from - origin;
    if (span === 0) return 1;
    return Math.max(MIN_SCALE, (to - origin) / span);
  };
  let sx = factor(point.x, corner.x, anchor.x);
  let sy = factor(point.y, corner.y, anchor.y);
  if (corner.x === anchor.x) sx = sy;
  if (corner.y === anchor.y) sy = sx;
  if (proportional) {
    const uniform = Math.max(sx, sy);
    sx = uniform;
    sy = uniform;
  }
  return { sx, sy };
}
