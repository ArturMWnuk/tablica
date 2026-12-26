// Painting far from the origin of the board (OBS-01 K1). Canvas paths have 32-bit coordinates: at
// 1 000 000 px their step is 0.06 px, which the zoom multiplies into a visible distortion. So
// something far away is painted around its own point, and only the transform holds the distance.

/** Distance from which the painting is moved to the origin, in board pixels. */
const FAR = 4096;

export function isFar(x: number, y: number): boolean {
  return Math.abs(x) > FAR || Math.abs(y) > FAR;
}

/** Runs `paint` with the origin moved to (about) the given point; it gets the shift. */
export function paintAround(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  paint: (dx: number, dy: number) => void,
): void {
  const [dx, dy] = [Math.round(x), Math.round(y)];
  context.save();
  context.translate(dx, dy);
  paint(dx, dy);
  context.restore();
}
