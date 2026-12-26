// Shape tool (RYS-05): a drag draws a line, an arrow, a rectangle or an ellipse; clicks place the
// vertices of a polygon, which is closed by a click on the first vertex or a double click (K1).
// Shift snaps angles to 15° and makes squares and circles (K2). A finished shape is selected, so
// its vertices and size can be corrected at once (K4).
import type { LayerHandle, Point, ToolPointerEvent } from '@tablica/plugin-api';
import { HIT_TOLERANCE_PX } from './geometry';
import { contentOf, type DrawingData, newElementId, replaceContent } from './model';
import { DOUBLE_CLICK_MS, type SelectionTool } from './selection';
import type { DrawingSettings } from './settings';
import {
  constrain,
  isClosed,
  isDrawable,
  MIN_POLYGON_POINTS,
  paintShape,
  type Shape,
  type ShapeKind,
  shapePoint,
  snapAngle,
} from './shapes';
import type { DrawingView } from './view';

type Session =
  | { kind: 'drag'; layer: LayerHandle<DrawingData>; start: Point; shape: Shape }
  | {
      kind: 'polygon';
      layer: LayerHandle<DrawingData>;
      points: Point[];
      /** Position of the vertex being placed (while pressed). */
      pressed: Point | undefined;
      lastClick: number;
    };

export class ShapeTool {
  private session: Session | undefined;
  /** The current drag moves a handle of the selected shape. */
  private editing = false;

  constructor(
    private readonly settings: DrawingSettings,
    private readonly viewOf: (layerId: string) => DrawingView | undefined,
    private readonly selection: SelectionTool,
    private readonly now: () => number = () => performance.now(),
  ) {
    // Choosing another shape in the panel ends a polygon that is being drawn.
    settings.subscribe(() => {
      if (this.session?.kind !== 'polygon') return;
      if (this.settings.shape.kind === 'polygon') this.show();
      else this.finishPolygon();
    });
  }

  onPointer(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    if (event.phase === 'down') this.editing = !this.session && this.grab(event, layer);
    if (this.editing) {
      if (event.phase !== 'down') this.selection.onPointer('rect', event, layer);
      return;
    }
    if (this.session && this.session.layer.id !== layer.id) this.deactivate();
    if (this.settings.shape.kind === 'polygon') this.polygon(event, layer);
    else this.drag(event, layer);
  }

  /** The tool is no longer active: a polygon with enough vertices is kept, the rest is dropped. */
  deactivate(): void {
    this.finishPolygon();
    this.editing = false;
    this.selection.deactivate();
  }

  private grab(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): boolean {
    if (this.selection.grabHandle(event, layer)) return true;
    this.selection.deactivate();
    return false;
  }

  private create(kind: ShapeKind, points: readonly Point[]): Shape {
    const { heads, color, width, fill } = this.settings.shape;
    return {
      id: newElementId('shape'),
      kind,
      points: points.map(shapePoint),
      color,
      width,
      fill: isClosed(kind) ? fill : null,
      heads: kind === 'arrow' ? heads : 'end',
    };
  }

  private drag(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    const view = this.viewOf(layer.id);
    if (event.phase === 'down') {
      const shape = this.create(this.settings.shape.kind, [event.world, event.world]);
      this.session = { kind: 'drag', layer, start: event.world, shape };
      return;
    }
    const session = this.session;
    if (session?.kind !== 'drag') return;
    if (event.phase === 'cancel') {
      this.session = undefined;
      view?.setDraft(undefined);
      return;
    }
    const { start, shape } = session;
    const end = event.shiftKey ? constrain(shape.kind, start, event.world) : event.world;
    const drawn: Shape = { ...shape, points: [shapePoint(start), shapePoint(end)] };
    session.shape = drawn;
    if (event.phase === 'move') {
      view?.setDraft((context) => paintShape(context, drawn));
      return;
    }
    this.session = undefined;
    view?.setDraft(undefined);
    this.store(layer, drawn);
  }

  private polygon(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    if (event.phase === 'down' && this.session?.kind !== 'polygon') {
      this.session = {
        kind: 'polygon',
        layer,
        points: [],
        pressed: undefined,
        lastClick: Number.NEGATIVE_INFINITY,
      };
    }
    const session = this.session;
    if (session?.kind !== 'polygon') return;
    if (event.phase === 'cancel') {
      session.pressed = undefined;
      if (session.points.length === 0) this.session = undefined;
      this.show(layer);
      return;
    }
    const previous = session.points.at(-1);
    const point = event.shiftKey && previous ? snapAngle(previous, event.world) : event.world;
    if (event.phase !== 'up') {
      session.pressed = point;
      this.show();
      return;
    }
    session.pressed = undefined;
    this.click(session, event.world, point);
  }

  /** One click of a polygon: a new vertex, or the end of the polygon (K1). */
  private click(
    session: Extract<Session, { kind: 'polygon' }>,
    clicked: Point,
    vertex: Point,
  ): void {
    const reach = HIT_TOLERANCE_PX / (this.viewOf(session.layer.id)?.layer.camera.state.zoom ?? 1);
    const at = (point: Point | undefined) =>
      point !== undefined &&
      [clicked, vertex].some((place) => Math.hypot(point.x - place.x, point.y - place.y) <= reach);
    const time = this.now();
    const double = at(session.points.at(-1)) && time - session.lastClick <= DOUBLE_CLICK_MS;
    session.lastClick = time;
    if (double || at(session.points[0])) {
      if (session.points.length >= MIN_POLYGON_POINTS) this.finishPolygon();
      else this.show();
      return;
    }
    if (!at(session.points.at(-1))) session.points.push(vertex);
    this.show();
  }

  /** Shows the polygon being drawn with its vertices. */
  private show(layer = this.session?.layer): void {
    const view = layer && this.viewOf(layer.id);
    const session = this.session;
    if (session?.kind !== 'polygon') {
      view?.setDraft(undefined);
      return;
    }
    const points = session.pressed ? [...session.points, session.pressed] : [...session.points];
    const { color, width } = this.settings.shape;
    view?.setDraft((context, zoom) => {
      context.strokeStyle = color;
      context.fillStyle = '#ffffff';
      context.lineWidth = width;
      context.lineJoin = 'round';
      context.beginPath();
      points.forEach(({ x, y }, index) => {
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();
      context.lineWidth = 1.5 / zoom;
      points.forEach(({ x, y }, index) => {
        context.beginPath();
        // The first vertex is larger: a click on it closes the polygon.
        context.arc(x, y, (index === 0 ? 6 : 3.5) / zoom, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      });
    });
  }

  private finishPolygon(): void {
    const session = this.session;
    if (!session) return;
    this.session = undefined;
    this.viewOf(session.layer.id)?.setDraft(undefined);
    if (session.kind === 'polygon' && session.points.length >= MIN_POLYGON_POINTS) {
      this.store(session.layer, this.create('polygon', session.points));
    }
  }

  private store(layer: LayerHandle<DrawingData>, shape: Shape): void {
    if (!isDrawable(shape.kind, shape.points)) return;
    const before = contentOf(layer.data);
    layer.execute(replaceContent(before, { ...before, shapes: [...before.shapes, shape] }));
    this.selection.select(layer, [shape.id]);
  }
}
