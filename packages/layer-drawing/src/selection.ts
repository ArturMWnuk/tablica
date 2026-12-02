// Selection and editing of drawn elements (RYS-14): selection by click, rectangle or lasso
// (Shift adds), moving, scaling with the corner handles (Shift keeps proportions) and deleting
// (Delete, Backspace or the panel button). Every operation is one undo step (RYS-14 K3).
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
  elementsOf,
  replaceContent,
  sameContent,
} from './model';
import type { TextTool } from './text-tool';
import { HANDLE_PX, type DrawingView } from './view';

export type SelectionMode = 'rect' | 'lasso';

/** Two presses on the same text within this time open it for editing (RYS-13 K3). */
export const DOUBLE_CLICK_MS = 400;
/** Smallest scale factor of a drag (elements do not collapse or flip). */
const MIN_SCALE = 0.05;

type Gesture =
  | { kind: 'move'; start: Point; before: DrawingContent; moved: boolean }
  | { kind: 'scale'; anchor: Point; corner: Point; before: DrawingContent }
  | { kind: 'rect'; start: Point; end: Point; add: boolean }
  | { kind: 'lasso'; points: Point[]; add: boolean }
  | { kind: 'none' };

export class SelectionTool {
  private selection: { layer: LayerHandle<DrawingData>; ids: Set<string> } | undefined;
  private gesture: Gesture = { kind: 'none' };
  private lastPress: { id: string; time: number } | undefined;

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
    if (ids.size === 0) return false;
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
    if (gesture.kind === 'move' || gesture.kind === 'scale') view?.setPreview(undefined);
    view?.setOverlay(undefined);
  }

  /** Redraws the selection frame of a layer (after undo, a camera change and so on). */
  refresh(layerId: string): void {
    const view = this.viewOf(layerId);
    if (!view) return;
    const gesture = this.gesture;
    const bounds = this.selection?.layer.id === layerId ? this.bounds(view.content) : undefined;
    view.setOverlay({
      selection: bounds,
      handles: bounds !== undefined && gesture.kind !== 'move',
      marquee: gesture.kind === 'rect' ? rectFrom(gesture.start, gesture.end) : undefined,
      lasso: gesture.kind === 'lasso' ? gesture.points : undefined,
    });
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

    // RYS-14 K2: a corner handle scales the selection from the opposite corner.
    if (bounds && view) {
      const corner = this.handleAt(bounds, event.screen, view);
      if (corner) {
        this.gesture = {
          kind: 'scale',
          anchor: corner.anchor,
          corner: corner.corner,
          before: content,
        };
        return;
      }
    }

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
          event.world,
          event.shiftKey,
        );
        view?.setPreview(scaleElements(gesture.before, ids, gesture.anchor, sx, sy));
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
      case 'none':
        return;
    }
  }

  private up(layer: LayerHandle<DrawingData>, view: DrawingView | undefined): void {
    const gesture = this.gesture;
    this.gesture = { kind: 'none' };
    switch (gesture.kind) {
      case 'move':
      case 'scale': {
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
      case 'none':
        break;
    }
    this.refresh(layer.id);
  }

  /** The corner handle under a screen point and the opposite corner (anchor of the scaling). */
  private handleAt(
    bounds: Rect,
    screen: Point,
    view: DrawingView,
  ): { corner: Point; anchor: Point } | undefined {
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
    const reach = HANDLE_PX / 2 + 4;
    for (const [corner, anchor] of corners) {
      const point = view.layer.camera.worldToScreen(corner);
      if (Math.abs(point.x - screen.x) <= reach && Math.abs(point.y - screen.y) <= reach) {
        return { corner, anchor };
      }
    }
    return undefined;
  }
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
