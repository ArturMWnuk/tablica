// Laser pointer (RYS-12): a trail that fades out smoothly and never reaches the document or the
// undo history. The trail lives only in the view of the layer.
import type { Point } from '@tablica/plugin-api';

/** D1: the trail fades out within 2 s. */
export const LASER_FADE_MS = 2000;
export const LASER_COLOR = '#ff1744';
/** Width of the trail in screen pixels (it does not depend on the zoom). */
export const LASER_WIDTH_PX = 6;

export interface LaserPoint {
  readonly x: number;
  readonly y: number;
  /** Time of the point on the clock of the trail, in milliseconds. */
  readonly time: number;
}

/**
 * RYS-12 K1: opacity of a point of the trail of a given age: 1 when new, falling linearly to 0 at
 * {@link LASER_FADE_MS}.
 */
export function laserAlpha(age: number): number {
  if (!Number.isFinite(age) || age <= 0) return 1;
  return Math.max(0, 1 - age / LASER_FADE_MS);
}

export class LaserTrail {
  private trails: LaserPoint[][] = [];
  private drawing = false;

  constructor(readonly now: () => number = () => performance.now()) {}

  /** Paths of the trail (oldest first); points of every path oldest first. */
  get paths(): readonly (readonly LaserPoint[])[] {
    return this.trails;
  }

  /** The pointer is pressed: the newest point is shown as a bright dot. */
  get active(): boolean {
    return this.drawing;
  }

  start(point: Point): void {
    this.drawing = true;
    this.trails.push([{ x: point.x, y: point.y, time: this.now() }]);
  }

  extend(point: Point): void {
    const path = this.trails.at(-1);
    if (!this.drawing || !path) return this.start(point);
    path.push({ x: point.x, y: point.y, time: this.now() });
  }

  end(): void {
    this.drawing = false;
  }

  /** Drops the faded points; returns true while something is left to draw. */
  prune(): boolean {
    const now = this.now();
    this.trails = this.trails
      .map((path, index) => {
        const last = index === this.trails.length - 1 && this.drawing;
        // Keep one point before the first visible one, so the visible part starts at its segment.
        const first = path.findIndex((point) => laserAlpha(now - point.time) > 0);
        if (first < 0) return last ? path.slice(-1) : [];
        return path.slice(Math.max(0, first - 1));
      })
      .filter((path) => path.length > 0);
    return this.trails.length > 0;
  }

  clear(): void {
    this.trails = [];
    this.drawing = false;
  }
}
