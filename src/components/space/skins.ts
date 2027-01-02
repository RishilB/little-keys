import type { SpacePicture, StopId } from '../../data/space';
import type { Ball } from './planets';

/** The painted surfaces, fetched once and kept for the visit. */

export interface Skin {
  skin: HTMLImageElement;
  /** How the ground slopes: east in the top half, north in the bottom half. */
  slope?: HTMLImageElement;
  /** The ground beneath the clouds of Venus, or the lights of Earth at night. */
  extra?: HTMLImageElement;
  /** Saturn's rings, from the inside out: colour above, thickness below. */
  ringed?: HTMLImageElement;
}

const url = (file: string) => `${import.meta.env.BASE_URL}space/${file}.webp`;
export const picture = (name: SpacePicture | 'rocket' | 'flame' | 'sky' | `${StopId}-tall`) => url(name);

const MORE: Partial<Record<Ball, Partial<Record<Exclude<keyof Skin, 'skin'>, string>>>> = {
  mercury: { slope: 'slope-mercury' },
  venus: { extra: 'skin-venusground' },
  earth: { slope: 'slope-earth', extra: 'night-earth' },
  mars: { slope: 'slope-mars' },
  saturn: { ringed: 'ring-saturn' },
  ...Object.fromEntries((['moon', 'phobos', 'deimos', 'io', 'europa', 'ganymede', 'callisto', 'enceladus', 'titania', 'triton'] as const).map((moon) => [moon, { slope: `slope-${moon}` }])),
};

const fetched = new Map<string, Promise<HTMLImageElement>>();

function load(file: string): Promise<HTMLImageElement> {
  const known = fetched.get(file);
  if (known) return known;
  const image = new Image();
  image.src = url(file);
  const ready = image.decode().then(() => image);
  fetched.set(file, ready);
  // Another try next time, for instance once there is internet again.
  ready.catch(() => fetched.delete(file));
  return ready;
}

export async function loadSkin(stop: Ball): Promise<Skin> {
  const names = Object.entries(MORE[stop] ?? {});
  const [skin, ...more] = await Promise.all([load(`skin-${stop}`), ...names.map(([, file]) => load(file))]);
  return { skin, ...Object.fromEntries(names.map(([name], i) => [name, more[i]])) };
}
