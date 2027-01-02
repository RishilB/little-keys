import { loadJSON, saveJSON } from './storage';

/** What a new grown-up has been shown: the tour, and a tip saying where everything is. Kept on this device only. */

const KEY = 'planet-of-tots.tips.v1';
/** A child may tap past it, so it comes back a few times, unless a grown-up has answered it. */
export const MOST_VISITS = 3;

interface Tips {
  /** Visits on which the tip has been on the screen. */
  grownUps: number;
  /** Waiting for a new family to see it, until they have finished it or had enough. */
  tour?: 'due' | 'done';
}

const load = () => loadJSON<Partial<Tips>>(KEY) ?? {};
const save = (some: Partial<Tips>) => saveJSON(KEY, { ...load(), ...some });

const read = (): number => {
  const n = load().grownUps;
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
};

export const tips = {
  due: () => read() < MOST_VISITS,
  shown: () => save({ grownUps: read() + 1 }),
  /** "Got it", or a grown-up has opened the menu: never again. */
  done: () => save({ grownUps: MOST_VISITS }),

  tourDue: () => load().tour === 'due',
  /** The first child has been added. Nobody has to sit through it twice. */
  newFamily: () => {
    if (load().tour !== 'done') save({ tour: 'due' });
  },
  tourDone: () => save({ tour: 'done' }),
};
