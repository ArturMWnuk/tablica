// Pen and highlighter tools (RYS-01, RYS-02). The stroke being drawn is shown at once on the
// live canvas (NF-04); when the pointer is lifted it becomes one undoable command (DAN-03).
import type { LayerHandle, ToolPointerEvent, ToolPointerSample } from '@tablica/plugin-api';
import type { InstrumentTool } from './instrument-tool';
import { alignment, type Edge, follow } from './instruments';
import { addStroke, type DrawingData, newElementId } from './model';
import type { DrawingSettings } from './settings';
import { roundPoint, type Stroke, type StrokePoint, type StrokeTool } from './stroke';
import type { DrawingView } from './view';

function pointOf(sample: ToolPointerSample): StrokePoint {
  return roundPoint([sample.world.x, sample.world.y, sample.pressure, sample.tilt]);
}

function samePosition(a: StrokePoint | undefined, b: StrokePoint): boolean {
  return a !== undefined && a[0] === b[0] && a[1] === b[1];
}

/** Movement (screen pixels) after which the edge that a stroke follows is chosen for good. */
const DECIDE_PX = 8;
/** A stroke led more across an edge than along it (over 60°) is left free. */
const MIN_ALIGNMENT = 0.5;

/** A stroke being drawn. */
interface DraftStroke {
  readonly stroke: Stroke;
  /** RYS-06 K3: the edge the stroke follows. */
  edge: Edge | undefined;
  /** Until the direction of the stroke is known: edges in reach and the points as drawn. */
  choice: { readonly edges: readonly Edge[]; readonly raw: StrokePoint[] } | undefined;
}

/** Handles the pointer for the pen and highlighter tools of one plugin activation. */
export class StrokeTools {
  /** Strokes being drawn, by layer id. */
  private readonly drafts = new Map<string, DraftStroke>();

  constructor(
    private readonly settings: DrawingSettings,
    private readonly viewOf: (layerId: string) => DrawingView | undefined,
    private readonly instruments?: Pick<InstrumentTool, 'edgesNear'>,
  ) {}

  onPointer(tool: StrokeTool, event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    const view = this.viewOf(layer.id);
    switch (event.phase) {
      case 'down': {
        const { color, width } = this.settings.style(tool);
        const stroke: Stroke = {
          id: newElementId('stroke'),
          tool,
          color,
          width,
          points: [],
        };
        const point = pointOf(event);
        // RYS-06 K3, RYS-07 K2, RYS-08 K3: only the pen follows the edges of the instruments.
        const edges =
          tool === 'pen' ? (this.instruments?.edgesNear(event.world, layer.id) ?? []) : [];
        const [edge] = edges;
        stroke.points.push(...(edge ? follow(edge, undefined, point) : [point]));
        const choice = edge ? { edges, raw: [point] } : undefined;
        this.drafts.set(layer.id, { stroke, edge, choice });
        view?.beginLive(stroke);
        return;
      }
      case 'move': {
        const draft = this.drafts.get(layer.id);
        if (!draft) return;
        const { stroke } = draft;
        const point = pointOf(event);
        if (draft.choice && this.choose(draft, point, view)) view?.beginLive(stroke);
        extend(draft, point);
        const last = stroke.points.at(-1);
        const { edge } = draft;
        view?.extendLive(
          stroke,
          event.predicted
            .map(pointOf)
            .flatMap((next) => (edge ? follow(edge, last, next).slice(-1) : [next])),
        );
        return;
      }
      case 'up': {
        const draft = this.drafts.get(layer.id);
        if (!draft) return;
        const { stroke } = draft;
        this.drafts.delete(layer.id);
        // A lifted pen reports no pressure: the last point keeps the pressure of the previous one.
        const last = stroke.points.at(-1);
        const [x, y] = pointOf(event);
        if (last) extend(draft, [x, y, last[2], last[3]]);
        view?.clearLive();
        layer.execute(addStroke(stroke));
        return;
      }
      case 'cancel':
        this.drafts.delete(layer.id);
        view?.clearLive();
        return;
    }
  }

  /**
   * Chooses the edge for a stroke started near an instrument once its direction is known: the one
   * the stroke goes along (near a corner two edges are in reach), or none when it goes across all
   * of them. Returns true when the points drawn so far have changed.
   */
  private choose(draft: DraftStroke, point: StrokePoint, view: DrawingView | undefined): boolean {
    const { choice, stroke } = draft;
    const [first] = choice?.raw ?? [];
    if (!choice || !first) return false;
    const at = ([x, y]: StrokePoint) => ({ x, y });
    const zoom = view?.layer.camera.state.zoom ?? 1;
    if (Math.hypot(point[0] - first[0], point[1] - first[1]) * zoom < DECIDE_PX) {
      choice.raw.push(point);
      return false;
    }
    draft.choice = undefined;
    const previous = draft.edge;
    const fit = (edge: Edge) => alignment(edge, at(first), at(point));
    const best = choice.edges.reduce((a, b) => (fit(b) > fit(a) ? b : a));
    draft.edge = fit(best) >= MIN_ALIGNMENT ? best : undefined;
    if (draft.edge === previous) return false;
    stroke.points.length = 0;
    for (const raw of choice.raw) extend(draft, raw);
    return true;
  }
}

/** Adds the next position of the pointer to a stroke (on the edge that the stroke follows). */
function extend({ stroke, edge }: DraftStroke, point: StrokePoint): void {
  const { points } = stroke;
  for (const next of edge ? follow(edge, points.at(-1), point) : [point]) {
    if (samePosition(points.at(-1), next)) points[points.length - 1] = next;
    else points.push(next);
  }
}
