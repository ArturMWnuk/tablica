// Eraser (RYS-03, RYS-04) and laser pointer (RYS-12).
import type { LayerHandle, Point, ToolPointerEvent } from '@tablica/plugin-api';
import { eraseFragments, HIT_TOLERANCE_PX, removeElements, strokesTouched } from './geometry';
import {
  contentOf,
  type DrawingContent,
  type DrawingData,
  replaceContent,
  sameContent,
} from './model';
import type { DrawingSettings } from './settings';
import type { DrawingView } from './view';

type ViewOf = (layerId: string) => DrawingView | undefined;

function zoomOf(view: DrawingView | undefined): number {
  return view?.layer.camera.state.zoom ?? 1;
}

/**
 * The eraser. Mode "stroke" (RYS-03) removes every stroke it touches, with a hit tolerance of
 * 8 screen pixels; mode "fragment" (RYS-04) cuts out the part of the strokes under it, the rest
 * becoming independent strokes. The change is shown at once and stored when the pointer is lifted,
 * as one undo step for the whole drag (RYS-03 K2, RYS-04 K3). Only strokes are erased:
 * shapes, texts and mathematical objects are deleted with the selection.
 */
export class EraserTool {
  private session:
    { layerId: string; before: DrawingContent; current: DrawingContent; last: Point } | undefined;

  constructor(
    private readonly settings: DrawingSettings,
    private readonly viewOf: ViewOf,
  ) {}

  onPointer(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    const view = this.viewOf(layer.id);
    switch (event.phase) {
      case 'down': {
        const before = contentOf(layer.data);
        this.session = { layerId: layer.id, before, current: before, last: event.world };
        this.erase(event.world, view);
        return;
      }
      case 'move':
        if (this.session?.layerId === layer.id) this.erase(event.world, view);
        return;
      case 'up': {
        const session = this.session;
        if (session?.layerId !== layer.id) return;
        this.erase(event.world, view);
        this.session = undefined;
        view?.setOverlay(undefined);
        view?.setPreview(undefined);
        if (!sameContent(session.before, session.current)) {
          layer.execute(replaceContent(session.before, session.current));
        }
        return;
      }
      case 'cancel':
        this.drop();
        view?.setOverlay(undefined);
        view?.setPreview(undefined);
        return;
    }
  }

  /** Drops a drag in progress without changing the layer. */
  drop(): void {
    const session = this.session;
    this.session = undefined;
    if (!session) return;
    const view = this.viewOf(session.layerId);
    view?.setOverlay(undefined);
    view?.setPreview(undefined);
  }

  private erase(point: Point, view: DrawingView | undefined): void {
    const session = this.session;
    if (!session) return;
    const { mode, size } = this.settings.eraser;
    const current = session.current;
    if (mode === 'stroke') {
      const touched = strokesTouched(
        current.strokes,
        session.last,
        point,
        HIT_TOLERANCE_PX / zoomOf(view),
      );
      if (touched.size > 0) session.current = removeElements(current, touched);
    } else {
      const strokes = eraseFragments(current.strokes, session.last, point, size / 2);
      const changed =
        strokes.length !== current.strokes.length ||
        strokes.some((stroke, index) => stroke !== current.strokes[index]);
      if (changed) session.current = { ...current, strokes };
    }
    session.last = point;
    if (session.current !== current) view?.setPreview(session.current);
    view?.setOverlay(
      mode === 'fragment' ? { eraser: { center: point, radius: size / 2 } } : undefined,
    );
  }
}

/** RYS-12: the laser pointer; its trail fades out and is never stored. */
export class LaserTool {
  constructor(private readonly viewOf: ViewOf) {}

  onPointer(event: ToolPointerEvent, layer: LayerHandle<DrawingData>): void {
    const view = this.viewOf(layer.id);
    if (!view) return;
    switch (event.phase) {
      case 'down':
        view.laser.start(event.world);
        break;
      case 'move':
        view.laser.extend(event.world);
        break;
      case 'up':
      case 'cancel':
        view.laser.end();
        break;
    }
    view.animateLaser();
  }
}
