import type { Shot } from './world';

/** The opening, as plain arithmetic: where the planet and the sun are at any moment, and who is awake. */

/** Seconds. Families who already play see it every day, so theirs is brisker. */
export const FILM_S = { first: 3.6, back: 2.1 };
/** How far through the film the name starts to appear. */
export const NAME_AT = 0.5;

export type Pose = Pick<Shot, 'x' | 'y' | 'radius'>;
export type Light = Omit<Shot, 'x' | 'y' | 'radius' | 'time'>;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
};
const soft = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

export const between = (a: Pose, b: Pose, t: number): Pose => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  radius: mix(a.radius, b.radius, t),
});

/** During the film: in the middle, above the name. */
export const filmPose = (w: number, h: number): Pose =>
  w > h ? { x: w / 2, y: h * 0.395, radius: h * 0.205 } : { x: w / 2, y: h * 0.43, radius: Math.min(w * 0.31, h * 0.245) };
/** How far down the page the name is during the film: above the clouds, where white shows up. */
export const nameY = (w: number, h: number) => h * (w > h ? 0.735 : 0.83);

/** While a grown-up answers the questions: only the top of it, with all that stands there. */
export const horizonPose = (w: number, h: number): Pose => {
  const radius = Math.max(Math.min(w * 0.8, h * 0.62), h * 0.36);
  return { x: w / 2, y: h * 0.95 + radius, radius };
};

/**
 * `t` of the way through, from 0 to 1: the sun comes up from behind the planet and swings round to our side.
 * Things pop up where its light falls, and the planet wakes.
 */
export function light(t: number): Light {
  const way = clamp(t) * 0.55 + soft(t) * 0.45;
  const rise = clamp(way / 0.34);
  const over = clamp((way - 0.34) / 0.66);
  return {
    sun: way < 0.34 ? mix(-1, -0.42, rise) : mix(-0.42, 0.78, soft(over)),
    sunAt: way < 0.34 ? mix(0.7, 1.05, rise) : mix(1.05, 2.9, over ** 1.4),
    blaze: way < 0.34 ? mix(0.3, 1, rise) : 1 - soft(over * 1.2),
    dawn: soft(t / 0.8),
    grow: clamp((t - 0.22) / 0.7),
    wake: clamp((t - 0.46) / 0.46),
  };
}

/** Slowly coming closer, then still. */
export const zoom = (t: number) => mix(0.9, 1, ease(t * 0.9 + 0.1));
