import { loadJSON, saveJSON } from './storage';

/** One tip for grown-ups: where everything is. Kept on this device only. */

const KEY = 'planet-of-tots.tips.v1';
/** A child may tap past it, so it comes back a few times, unless a grown-up has answered it. */
export const MOST_VISITS = 3;

interface Tips {
  /** Visits on which the tip has been on the screen. */
  grownUps: number;
}

const read = (): number => {
  const n = loadJSON<Partial<Tips>>(KEY)?.grownUps;
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
};

export const tips = {
  due: () => read() < MOST_VISITS,
  shown: () => saveJSON(KEY, { grownUps: read() + 1 }),
  /** "Got it", or a grown-up has opened the menu: never again. */
  done: () => saveJSON(KEY, { grownUps: MOST_VISITS }),
};
