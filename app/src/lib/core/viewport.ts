// Placing the view (OBS-01 K2): "show all" and fitting a page in the window.
import type { Bounds, CameraState } from '@tablica/plugin-api';

export interface ViewSize {
  readonly width: number;
  readonly height: number;
}

/** Space left around what is fitted, in screen pixels. */
export const FIT_MARGIN_PX = 16;

/** Camera that shows `bounds` in the middle of the view, as large as the zoom range allows. */
export function fitCamera(
  bounds: Bounds,
  view: ViewSize,
  zoomRange: { readonly min: number; readonly max: number },
): CameraState {
  const space = (length: number) => Math.max(1, length - 2 * FIT_MARGIN_PX);
  const wanted = Math.min(
    space(view.width) / Math.max(bounds.width, 1e-9),
    space(view.height) / Math.max(bounds.height, 1e-9),
  );
  const zoom = Math.min(zoomRange.max, Math.max(zoomRange.min, wanted));
  return {
    x: view.width / 2 - (bounds.x + bounds.width / 2) * zoom,
    y: view.height / 2 - (bounds.y + bounds.height / 2) * zoom,
    zoom,
  };
}

/** Union of bounds; undefined for none. */
export function unionBounds(all: readonly Bounds[]): Bounds | undefined {
  const [first, ...rest] = all;
  if (!first) return undefined;
  return rest.reduce<Bounds>((union, next) => {
    const x = Math.min(union.x, next.x);
    const y = Math.min(union.y, next.y);
    return {
      x,
      y,
      width: Math.max(union.x + union.width, next.x + next.width) - x,
      height: Math.max(union.y + union.height, next.y + next.height) - y,
    };
  }, first);
}
