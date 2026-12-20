/** Geometry of the ornament, the same as in public/tile.svg and public/girih.svg. */

/** An eight-pointed star of two squares, centred on cx, cy; a is half the side of a square. */
export function star(cx: number, cy: number, a: number) {
  const b = a * Math.SQRT2;
  return (
    `M${cx - a} ${cy - a}H${cx + a}V${cy + a}H${cx - a}Z` +
    `M${cx} ${cy - b}L${cx + b} ${cy}L${cx} ${cy + b}L${cx - b} ${cy}Z`
  );
}

/** A pointed arch from x0 to x1, springing at `spring` and peaking at `top`, standing on `bottom`. */
export function arch(x0: number, x1: number, top: number, spring: number, bottom: number) {
  const w = x1 - x0;
  const h = spring - top;
  const c = x0 + w / 2;
  return [
    `M${x0} ${bottom}V${spring}`,
    `C${x0} ${spring - h * 0.62} ${c - w * 0.2} ${top + h * 0.2} ${c} ${top}`,
    `C${c + w * 0.2} ${top + h * 0.2} ${x1} ${spring - h * 0.62} ${x1} ${spring}`,
    `V${bottom}Z`,
  ].join("");
}
