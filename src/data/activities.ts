/** Everything on the home screen, and who it suits. */

export type ActivityId = 'find' | 'playground' | 'animals' | 'wizards' | 'band' | 'rocket' | 'bedtime';

/** What a grown-up chose for one activity: open, open after the grown-ups check, or not there at all. */
export type Access = 'show' | 'lock' | 'hide';

export type AgeBand = 'under2' | '2' | '3' | '4' | '5to6';

/** Youngest first. */
export const AGE_BANDS: { value: AgeBand; label: string }[] = [
  { value: 'under2', label: 'Under 2' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5to6', label: '5 to 6' },
];

export interface Activity {
  id: ActivityId;
  name: string;
  /** For the child's card. */
  desc: string;
  /** The youngest and oldest it suits. Aim for six at most at any age: little ones don't scroll. */
  ages: [AgeBand, AgeBand];
  /** Came after children already had their games: theirs stay as they are, and a grown-up can add it. */
  later?: boolean;
}

export const ACTIVITIES: Activity[] = [
  { id: 'find', name: 'Find the Key', desc: 'Match the one you see', ages: ['3', '5to6'] },
  { id: 'playground', name: 'Keyboard Playground', desc: 'Press any key and see', ages: ['under2', '3'] },
  { id: 'animals', name: 'Animals & Birds', desc: 'Tap one and hear it', ages: ['under2', '5to6'] },
  { id: 'wizards', name: 'Wizard Magic', desc: 'Pick a silly spell', ages: ['2', '5to6'] },
  { id: 'band', name: 'Animal Band', desc: 'Tap to start the music', ages: ['under2', '5to6'] },
  { id: 'rocket', name: 'Rocket Ride', desc: 'Fly to the planets', ages: ['4', '5to6'], later: true },
  { id: 'bedtime', name: 'Bedtime', desc: 'Tuck everyone in', ages: ['under2', '5to6'] },
];

export type AccessMap = Record<ActivityId, Access>;

const accessFrom = (pick: (a: Activity) => Access) => Object.fromEntries(ACTIVITIES.map((a) => [a.id, pick(a)])) as AccessMap;

export const ALL_OPEN: AccessMap = accessFrom(() => 'show');
/** What every child had before there were choices. */
export const FIRST_GAMES: AccessMap = accessFrom((a) => (a.later ? 'hide' : 'show'));

const rank = (age: AgeBand) => AGE_BANDS.findIndex((b) => b.value === age);

/** The games that suit an age. New children start with these; after that, only a grown-up changes them. */
export const suggestedFor = (age: AgeBand): AccessMap =>
  accessFrom(({ ages: [from, to] }) => (rank(age) >= rank(from) && rank(age) <= rank(to) ? 'show' : 'hide'));

/** Moves to another age's games, leaving alone whatever a grown-up had chosen differently. */
export function accessAtNewAge(access: AccessMap, from: AgeBand, to: AgeBand): AccessMap {
  const before = suggestedFor(from);
  const after = suggestedFor(to);
  return accessFrom(({ id }) => (access[id] === before[id] ? after[id] : access[id]));
}

export const sameAccess = (a: AccessMap, b: AccessMap) => ACTIVITIES.every(({ id }) => a[id] === b[id]);

/** The names of the games that would be newly shown or hidden, to tell a grown-up before it happens. */
export function accessChanges(now: AccessMap, next: AccessMap) {
  const turning = (to: Access) => ACTIVITIES.filter(({ id }) => now[id] !== next[id] && next[id] === to).map((a) => a.name);
  return { show: turning('show'), hide: turning('hide') };
}
