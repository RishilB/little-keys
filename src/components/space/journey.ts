/**
 * The flight from one planet to the next, as one unbroken shot: the rocket leaves its circle and we
 * follow it, the old planet shrinks behind, we swing round to look ahead, and the next one grows out
 * of a dot until the rocket curves into a circle round it. All times are in seconds.
 */

export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
export const ease = (t: number) => {
  const c = clamp(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const LEAVE = 1.5;
const TURN_FROM = 0.9;
const TURN = 1.8;
/** Looking ahead now, with the next planet a dot: a question can wait here for as long as it likes. */
export const AHEAD = 2.8;
const COAST = 0.3;
const APPROACH = 3.1;
/** How many times further away a planet is when it is only a dot. */
const FAR = 80;
/** Between one planet on the way and the next, and the most they may add altogether. */
const PASS_EVERY = 0.75;
const PASSES_MOST = 3.2;

const gap = (passes: number) => (passes ? Math.min(PASS_EVERY, PASSES_MOST / passes) : 0);
const nearing = (passes: number) => AHEAD + COAST + passes * gap(passes);
export const journeyTime = (passes: number) => nearing(passes) + APPROACH;

export interface Moment {
  /** How far off the old planet and the next one are, counted from where each is seen whole. */
  behind: number;
  ahead: number;
  /** How far round we have turned, from looking back to looking ahead. */
  turned: number;
  /** The rocket: 1 on its circle, 0 on its way. */
  circling: number;
  /** It is the new planet's circle. */
  there: boolean;
  /** The engine, and how fast dust goes by. */
  burn: number;
  speed: number;
  /** Planets on the way: how many times nearer than a planet seen whole, and how clearly it shows. */
  passing: { near: number; clear: number }[];
}

export function journey(s: number, passes = 0): Moment {
  const from = nearing(passes);
  const p = clamp((s - from) / APPROACH);
  const out = ease(s / LEAVE);
  const into = ease((p - 0.42) / 0.58);
  return {
    behind: FAR ** clamp(s / 2.4) ** 2,
    ahead: FAR ** ((1 - p) ** 2.2),
    turned: ease((s - TURN_FROM) / TURN),
    circling: s < from ? 1 - out : into,
    there: s >= from,
    burn: Math.min(1, 0.35 + s * 1.6) * mix(1, 0.55, ease((s - 1.6) / 1.4)) * (1 - ease((p - 0.35) / 0.6)),
    speed: ease((s - 0.1) / 1.7) * (1 - p) ** 1.4,
    passing: Array.from({ length: passes }, (_, i) => {
      const left = AHEAD + 1.25 + i * gap(passes) - s;
      return { near: left > 0.03 ? 0.17 / left : 0, clear: clamp((s - AHEAD) / 0.35) };
    }),
  };
}
