import { STOPS, type StopId } from '../data/space';
import { loadJSON, saveJSON } from './storage';

/** Where each child has been in Rocket Ride. Only on this device. */

const KEY = 'planet-of-tots.space.v1';

const read = (): Record<string, unknown> => {
  const all = loadJSON<Record<string, unknown>>(KEY);
  return all && typeof all === 'object' && !Array.isArray(all) ? all : {};
};

export const passport = {
  /** In order from the Sun. */
  of(child: string): StopId[] {
    const been = read()[child];
    return Array.isArray(been) ? STOPS.map((s) => s.id).filter((id) => been.includes(id)) : [];
  },
  stamp(child: string, stop: StopId): StopId[] {
    const been = passport.of(child);
    if (!been.includes(stop)) saveJSON(KEY, { ...read(), [child]: [...been, stop] });
    return passport.of(child);
  },
  forget(child: string) {
    const { [child]: _, ...rest } = read();
    saveJSON(KEY, rest);
  },
};
