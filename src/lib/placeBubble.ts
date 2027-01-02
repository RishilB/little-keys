/** Where the words of the tour go, so that they don't cover what they are about. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const GAP = 14;
const EDGE = 10;

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(n, Math.max(low, high)));

const covered = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Below if it fits, or else the spot that hides the least. With nothing to point at, the middle. */
export function placeBubble(holes: Box[], size: { w: number; h: number }, view: { w: number; h: number }): { x: number; y: number } {
  const fit = (x: number, y: number) => ({ x: Math.round(clamp(x, EDGE, view.w - size.w - EDGE)), y: Math.round(clamp(y, EDGE, view.h - size.h - EDGE)) });
  const middle = fit((view.w - size.w) / 2, (view.h - size.h) / 2);
  if (!holes.length) return middle;

  const left = Math.min(...holes.map((h) => h.x));
  const top = Math.min(...holes.map((h) => h.y));
  const right = Math.max(...holes.map((h) => h.x + h.w));
  const bottom = Math.max(...holes.map((h) => h.y + h.h));
  const x = (left + right - size.w) / 2;
  const y = (top + bottom - size.h) / 2;

  const spots = [
    fit(x, bottom + GAP),
    fit(x, top - GAP - size.h),
    fit(right + GAP, y),
    fit(left - GAP - size.w, y),
    // Things far apart leave room between them.
    middle,
    fit(0, view.h),
    fit(view.w, view.h),
    fit(0, 0),
    fit(view.w, 0),
  ];
  const hides = (at: { x: number; y: number }) => holes.reduce((sum, h) => sum + covered({ ...at, ...size }, h), 0);
  return spots.reduce((best, at) => (hides(at) < hides(best) ? at : best));
}
