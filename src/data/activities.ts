/** Everything on the home screen, and who it suits. */

export type ActivityId = 'find' | 'playground' | 'animals' | 'wizards' | 'band' | 'bedtime';

/** What a grown-up chose for one activity: open, open after the grown-ups check, or not there at all. */
export type Access = 'show' | 'lock' | 'hide';

export type AgeBand = 'under2' | '2' | '3' | '4plus';

export interface Activity {
  id: ActivityId;
  name: string;
  /** For the child's card. */
  desc: string;
}

export const ACTIVITIES: Activity[] = [
  { id: 'find', name: 'Find the Key', desc: 'Match the one you see' },
  { id: 'playground', name: 'Keyboard Playground', desc: 'Press any key and see' },
  { id: 'animals', name: 'Animals & Birds', desc: 'Tap one and hear it' },
  { id: 'wizards', name: 'Wizard Magic', desc: 'Pick a silly spell' },
  { id: 'band', name: 'Animal Band', desc: 'Tap to start the music' },
  { id: 'bedtime', name: 'Bedtime', desc: 'Tuck everyone in' },
];

export const AGE_BANDS: { value: AgeBand; label: string }[] = [
  { value: 'under2', label: 'Under 2' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4plus', label: '4 or more' },
];

export type AccessMap = Record<ActivityId, Access>;

export const ALL_OPEN: AccessMap = { find: 'show', playground: 'show', animals: 'show', wizards: 'show', band: 'show', bedtime: 'show' };

/** Only ever a suggestion: nothing changes until a grown-up asks for it. */
export const SUGGESTED: Record<AgeBand, AccessMap> = {
  under2: { ...ALL_OPEN, find: 'hide', wizards: 'hide' },
  '2': { ...ALL_OPEN, find: 'lock' },
  '3': ALL_OPEN,
  '4plus': ALL_OPEN,
};

export const sameAccess = (a: AccessMap, b: AccessMap) => ACTIVITIES.every(({ id }) => a[id] === b[id]);
