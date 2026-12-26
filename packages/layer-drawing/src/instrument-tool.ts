// Using the drawing instruments (RYS-06–RYS-09): inserting and hiding, dragging their grips, moving
// and turning with two fingers and drawing arcs with the compass. The grips work with every tool of
// the drawing layer that edits it. Only the compass changes the lesson: its arc is a pen stroke.
import type { LayerHandle, Point, ToolGestureEvent, ToolPointerEvent } from '@tablica/plugin-api';
import { InstrumentView } from './instrument-view';
import {
  arcPoints,
  createInstrument,
  direction,
  distanceToEdge,
  type Edge,
  edgesOf,
  GRIP_PX,
  gripAt,
  type GripKind,
  insideBody,
  type Instrument,
  type InstrumentKind,
  middleOf,
  moveWithFingers,
  normalizeRadius,
  protractorValue,
  rotateTo,
  SNAP_PX,
  turn,
} from './instruments';
import { addStroke, type DrawingData, newElementId } from './model';
import type { DrawingSettings } from './settings';
import { type Stroke, strokeOutline } from './stroke';
import { type DrawingView, paintStroke } from './view';

interface Drag {
  readonly grip: GripKind;
  /** Layer of the drag: an unfinished arc is shown there. */
  readonly layerId: string;
  readonly start: Point;
  readonly before: Instrument;
  /** Direction from the middle to the pointer at the last event and the whole turn since then. */
  last: number;
  turned: number;
  /** RYS-09 K2: the part of the circle drawn so far, relative to the starting direction. */
  from: number;
  to: number;
}

export class InstrumentTool {
  /** Shown instruments, the last one on top. */
  private shown: Instrument[] = [];
  private drag: Drag | undefined;
  private gesture: { before: Instrument; points: readonly [Point, Point] } | undefined;
  private readonly listeners = new Set<() => void>();
  private readonly overlay = new InstrumentView();

  constructor(
    private readonly settings: DrawingSettings,
    private readonly viewOf: (layerId: string) => DrawingView | undefined,
    /** The instruments lie on the active layer of the plugin's type. */
    private readonly activeLayerId: () => string | undefined,
  ) {}

  get instruments(): readonly Instrument[] {
    return this.shown;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Inserts an instrument in the middle of the view or hides it (RYS-06 K4). */
  toggle(kind: InstrumentKind): void {
    if (this.shown.some((item) => item.kind === kind)) {
      this.shown = this.shown.filter((item) => item.kind !== kind);
      this.drop();
    } else {
      const layer = this.activeView()?.layer;
      const centre = layer?.camera.screenToWorld({
        x: layer.container.clientWidth / 2,
        y: layer.container.clientHeight / 2,
      });
      this.shown = [...this.shown, createInstrument(kind, centre ?? { x: 0, y: 0 })];
    }
    this.refresh();
    for (const listener of this.listeners) listener();
  }

  /** Draws the instruments on the active layer (after a change, or when the camera moved). */
  refresh(): void {
    this.overlay.show(this.activeView()?.layer, this.shown);
  }

  /** Edges closer than 20 screen pixels to a point, the nearest first (RYS-06 K3). */
  edgesNear(point: Point, layerId: string): Edge[] {
    const reach = SNAP_PX / this.zoomOf(layerId);
    return this.shown
      .flatMap(edgesOf)
      .map((edge) => ({ edge, distance: distanceToEdge(edge, point) }))
      .filter(({ distance }) => distance < reach)
      .sort((a, b) => a.distance - b.distance)
      .map(({ edge }) => edge);
  }

  /** Handles a pointer event; returns true when it belongs to an instrument, not to the tool. */
  onPointer(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): boolean {
    if (event.phase === 'down') {
      this.drag = this.grab(event.world, layer.id);
      if (this.drag) this.refresh();
      return this.drag !== undefined;
    }
    const drag = this.drag;
    if (!drag) return false;
    if (event.phase === 'cancel') {
      this.release();
      this.replace(drag.before);
      return true;
    }
    this.move(drag, event);
    if (event.phase === 'up') {
      const arc = drag.grip === 'draw' ? this.arc(drag) : undefined;
      this.release();
      if (arc) layer.execute(addStroke(arc));
    }
    return true;
  }

  /** RYS-06 K2: two fingers put on the body of an instrument move and turn it. */
  onGesture(event: ToolGestureEvent): boolean {
    const points = [event.points[0].world, event.points[1].world] as const;
    if (event.phase === 'start') {
      const before = [...this.shown]
        .reverse()
        .find((item) => points.every((point) => insideBody(item, point)));
      this.gesture = before && { before, points };
      if (before) this.raise(before);
      return before !== undefined;
    }
    const gesture = this.gesture;
    if (!gesture) return false;
    if (event.phase === 'cancel') this.replace(gesture.before);
    else this.replace(moveWithFingers(gesture.before, gesture.points, points));
    if (event.phase !== 'move') this.gesture = undefined;
    return true;
  }

  /**
   * A drag in progress is dropped, an unfinished arc too: the active tool ends its work (maybe
   * because another layer has become the active one) or an instrument is hidden.
   */
  drop(): void {
    this.release();
    this.gesture = undefined;
  }

  private activeView(): DrawingView | undefined {
    const id = this.activeLayerId();
    return id === undefined ? undefined : this.viewOf(id);
  }

  private zoomOf(layerId: string): number {
    return this.viewOf(layerId)?.layer.camera.state.zoom ?? 1;
  }

  private grab(point: Point, layerId: string): Drag | undefined {
    const reach = GRIP_PX / this.zoomOf(layerId);
    for (const before of [...this.shown].reverse()) {
      const grip = gripAt(before, point, reach);
      if (!grip) continue;
      this.raise(before);
      const last = direction(middleOf(before), point);
      return { grip, layerId, start: point, before, last, turned: 0, from: 0, to: 0 };
    }
    return undefined;
  }

  private raise(instrument: Instrument): void {
    this.shown = [...this.shown.filter((item) => item !== instrument), instrument];
  }

  private replace(instrument: Instrument): void {
    this.shown = this.shown.map((item) => (item.kind === instrument.kind ? instrument : item));
    this.refresh();
  }

  private move(drag: Drag, event: ToolPointerEvent): void {
    const { before, grip, layerId, start } = drag;
    const point = event.world;
    const now = direction(middleOf(before), point);
    drag.turned += turn(drag.last, now);
    drag.last = now;
    switch (grip) {
      case 'move':
        this.replace({
          ...before,
          x: before.x + point.x - start.x,
          y: before.y + point.y - start.y,
        });
        return;
      case 'rotate':
        this.replace(rotateTo(before, before.angle + drag.turned, event.shiftKey));
        return;
      case 'arm-0':
        this.replace({ ...before, arms: [protractorValue(before, point), before.arms[1]] });
        return;
      case 'arm-1':
        this.replace({ ...before, arms: [before.arms[0], protractorValue(before, point)] });
        return;
      case 'radius':
        // The pencil follows the pointer: both the opening and the direction change.
        this.replace({
          ...before,
          angle: now,
          radius: normalizeRadius(Math.hypot(point.x - before.x, point.y - before.y)),
        });
        return;
      case 'draw': {
        // RYS-09 K2: turning back does not shorten the arc; a full turn closes the circle.
        const full = Math.PI * 2;
        if (drag.to - drag.from < full) {
          drag.from = Math.min(drag.from, Math.max(drag.turned, drag.to - full));
          drag.to = Math.max(drag.to, Math.min(drag.turned, drag.from + full));
        }
        this.replace({ ...before, angle: before.angle + drag.turned });
        const arc = this.arc(drag);
        this.viewOf(layerId)?.setDraft(
          arc && ((context) => paintStroke(context, arc, strokeOutline(arc))),
        );
        return;
      }
    }
  }

  /** The arc drawn by the compass as a pen stroke of the current colour and width (RYS-09 K2). */
  private arc({ before, from, to }: Drag): Stroke | undefined {
    if (to - from < 1e-3) return undefined;
    const { color, width } = this.settings.style('pen');
    const points = arcPoints(before, before.radius, before.angle + from, before.angle + to);
    return { id: newElementId('stroke'), tool: 'pen', color, width, points };
  }

  private release(): void {
    if (this.drag?.grip === 'draw') this.viewOf(this.drag.layerId)?.setDraft(undefined);
    this.drag = undefined;
  }
}
