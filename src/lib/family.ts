import { ACTIVITIES, AGE_BANDS, FIRST_GAMES, suggestedFor, type AccessMap, type AgeBand } from '../data/activities';
import { AVATARS, type AvatarId } from '../data/avatars';
import { friendsFor, type FriendId } from '../data/friends';
import { THEMES, type ThemeId } from '../data/themes';
import { PLAY_MINUTES, type PlayMinutes } from './playTime';
import { loadJSON, removeKey, saveJSON } from './storage';

/** The children who play on this device. Nothing here ever leaves it. */

export interface ChildProfile {
  id: string;
  name: string;
  age: AgeBand;
  avatar: AvatarId;
  theme: ThemeId;
  /** Up to MAX_FRIENDS characters from the theme that float around the screens. */
  friends: FriendId[];
  /** Which activities this child sees. */
  access: AccessMap;
  /** How long they may play in a day; 0 is no limit. */
  minutes: PlayMinutes;
}

export interface Family {
  children: ChildProfile[];
  /** Who is playing now; null only when there are no children. */
  activeId: string | null;
  /**
   * Four digits, or null to use a multiplication. It keeps small children out of the settings and
   * protects nothing secret, so it is stored as it is.
   */
  pin: string | null;
}

export const MAX_CHILDREN = 4;
export const NO_FAMILY: Family = { children: [], activeId: null, pin: null };

const FAMILY_KEY = 'planet-of-tots.family.v1';
/** One child, with a gender and an exact age. Turned into a family, then removed. */
const OLD_PROFILE_KEY = 'planet-of-tots.profile.v1';

const isAvatar = (v: unknown): v is AvatarId => AVATARS.some((a) => a.id === v);

export function bandForYears(years: unknown): AgeBand {
  if (typeof years !== 'number') return '2';
  if (years < 2) return 'under2';
  if (years >= 5) return '5to6';
  if (years >= 4) return '4';
  return years >= 3 ? '3' : '2';
}

/** Games that wait for a grown-up to add them for a child who was here before. */
const later = Object.fromEntries(ACTIVITIES.filter((a) => a.later).map((a) => [a.id, 'hide'])) as Partial<AccessMap>;

/** Makes a safe child out of anything that was stored, or null when there is no name to go by. */
function readChild(value: unknown, fallbackId: string): ChildProfile | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (typeof v.name !== 'string' || !v.name.trim()) return null;
  // The oldest group used to be "4 or more".
  const stored = v.age === '4plus' ? '4' : v.age;
  const age = AGE_BANDS.some((b) => b.value === stored) ? (stored as AgeBand) : bandForYears(v.ageYears);
  const theme = THEMES.some((t) => t.id === v.theme) ? (v.theme as ThemeId) : 'sunshine';
  const access = (v.access ?? {}) as Partial<AccessMap>;
  // A game added since this was saved appears if it suits the child, unless it would be one too many. Profiles from
  // before there were choices had everything.
  const unset = v.access ? { ...suggestedFor(age), ...later } : FIRST_GAMES;
  return {
    id: typeof v.id === 'string' && v.id ? v.id : fallbackId,
    name: v.name.trim(),
    age,
    avatar: isAvatar(v.avatar) ? v.avatar : 'bear',
    theme,
    friends: friendsFor(theme, Array.isArray(v.friends) ? v.friends : []),
    access: Object.fromEntries(
      ACTIVITIES.map(({ id }) => [id, ['show', 'lock', 'hide'].includes(access[id]!) ? access[id] : unset[id]]),
    ) as AccessMap,
    minutes: PLAY_MINUTES.find((m) => m === v.minutes) ?? 0,
  };
}

/** The stored family, or one made from the single profile that earlier versions kept. */
export function readFamily(stored: unknown, oldProfile: unknown): Family {
  const s = stored as Partial<Family> | null;
  if (s && Array.isArray(s.children)) {
    const children: ChildProfile[] = [];
    s.children.forEach((c, i) => {
      const child = readChild(c, `child-${i + 1}`);
      if (child && !children.some((other) => other.id === child.id)) children.push(child);
    });
    return {
      children: children.slice(0, MAX_CHILDREN),
      activeId: children.some((c) => c.id === s.activeId) ? s.activeId! : (children[0]?.id ?? null),
      pin: typeof s.pin === 'string' && isPin(s.pin) ? s.pin : null,
    };
  }
  const child = readChild(oldProfile, 'child-1');
  return child ? { ...NO_FAMILY, children: [child], activeId: child.id } : NO_FAMILY;
}

export function loadFamily(): Family {
  const stored = loadJSON<Family>(FAMILY_KEY);
  const family = readFamily(stored, loadJSON(OLD_PROFILE_KEY));
  if (!stored && family.children.length) {
    saveFamily(family);
    // Only forget the old profile once the new one is safely there.
    if (loadJSON(FAMILY_KEY)) removeKey(OLD_PROFILE_KEY);
  }
  return family;
}

export function saveFamily(family: Family): void {
  if (family.children.length || family.pin) saveJSON(FAMILY_KEY, family);
  else removeKey(FAMILY_KEY);
}

/** Adds a child, or replaces the one with the same id. A new child becomes the one playing. */
export function withChild(family: Family, child: ChildProfile): Family {
  if (family.children.some((c) => c.id === child.id)) {
    return { ...family, children: family.children.map((c) => (c.id === child.id ? child : c)) };
  }
  if (family.children.length >= MAX_CHILDREN) return family;
  return { ...family, children: [...family.children, child], activeId: child.id };
}

export function withoutChild(family: Family, id: string): Family {
  const children = family.children.filter((c) => c.id !== id);
  if (!children.length) return NO_FAMILY;
  return { ...family, children, activeId: family.activeId === id ? children[0].id : family.activeId };
}

/* ---------- The grown-ups check ---------- */

export const isPin = (text: string) => /^\d{4}$/.test(text);

export interface Sum {
  a: number;
  b: number;
}

/** Easy for a grown-up, too hard for a four-year-old. `hard` stands in for a forgotten PIN. */
export function makeSum(hard = false, random: () => number = Math.random): Sum {
  const pick = (from: number, to: number) => from + Math.floor(random() * (to - from + 1));
  return hard ? { a: pick(12, 19), b: pick(6, 9) } : { a: pick(4, 9), b: pick(3, 9) };
}
