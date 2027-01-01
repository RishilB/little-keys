import { ACTIVITIES, type ActivityId } from '../data/activities';
import { CREATURES } from '../data/creatures';
import { dayKey, lastDays } from './day';
import { loadJSON, saveJSON } from './storage';

/**
 * What each child played and explored, for their grown-ups. Only on this device. It never
 * keeps right or wrong answers.
 */

interface Day {
  /** Seconds in each game, and on the home screen. */
  secs: Record<string, number>;
  /** How often each letter, number, animal or bird was chosen. */
  chose: Record<string, number>;
}

export interface ChildDiary {
  days: Record<string, Day>;
  /** Everything ever explored: 'A', '3', 'cow'. */
  met: string[];
}

const KEY = 'planet-of-tots.diary.v1';
/** A week is shown; a little more is kept. */
const KEEP_DAYS = 14;
const SAVE_MS = 4000;

const empty = (): ChildDiary => ({ days: {}, met: [] });

export class Diary {
  private children: Record<string, ChildDiary>;
  /** Whoever is playing now. */
  child: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    stored: Record<string, ChildDiary> | null,
    private save: (children: Record<string, ChildDiary>) => void,
  ) {
    this.children = stored && typeof stored === 'object' ? stored : {};
  }

  read(id: string): ChildDiary {
    const d = this.children[id];
    return d && d.days && Array.isArray(d.met) ? d : empty();
  }

  private write(id: string, day: string, change: (today: Day, diary: ChildDiary) => void) {
    const diary = (this.children[id] = this.read(id));
    const today = (diary.days[day] ??= { secs: {}, chose: {} });
    change(today, diary);
    const old = Object.keys(diary.days).sort().slice(0, -KEEP_DAYS);
    for (const d of old) delete diary.days[d];
    this.timer ??= setTimeout(() => this.flush(), SAVE_MS);
  }

  played(where: ActivityId | 'home', seconds: number, day = dayKey()) {
    if (this.child) this.write(this.child, day, ({ secs }) => (secs[where] = (secs[where] ?? 0) + seconds));
  }

  /** The child met a letter, number, animal or bird; `chosen` when they picked it themselves. */
  meet(key: string, chosen = true, day = dayKey()) {
    if (!this.child) return;
    this.write(this.child, day, ({ chose }, diary) => {
      if (chosen) chose[key] = (chose[key] ?? 0) + 1;
      if (!diary.met.includes(key)) diary.met.push(key);
    });
  }

  forget(id: string) {
    delete this.children[id];
    this.flush();
  }

  flush() {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.save(this.children);
  }
}

export const diary = new Diary(loadJSON(KEY), (children) => saveJSON(KEY, children));

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => diary.flush());
  document.addEventListener('visibilitychange', () => document.hidden && diary.flush());
}

/* ---------- What the grown-up sees ---------- */

export interface Week {
  days: { key: string; date: Date; minutes: number }[];
  minutes: number;
  /** Most played first. */
  games: { id: ActivityId; name: string; minutes: number }[];
  /** What they chose most this week, or null. */
  letter: string | null;
  number: string | null;
  creature: string | null;
}

/** Anything at all counts as a minute. */
const toMinutes = (seconds: number) => (seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0);

export function weekOf(diary: ChildDiary, today = new Date()): Week {
  const games: Record<string, number> = {};
  const chose: Record<string, number> = {};
  let total = 0;
  const days = lastDays(7, today).map((date) => {
    const key = dayKey(date);
    const day = diary.days[key];
    let seconds = 0;
    for (const [id, s] of Object.entries(day?.secs ?? {})) {
      seconds += s;
      games[id] = (games[id] ?? 0) + s;
    }
    for (const [id, n] of Object.entries(day?.chose ?? {})) chose[id] = (chose[id] ?? 0) + n;
    total += seconds;
    return { key, date, minutes: toMinutes(seconds) };
  });
  const most = (fits: (key: string) => boolean) =>
    Object.keys(chose).filter(fits).sort((a, b) => chose[b] - chose[a])[0] ?? null;
  return {
    days,
    minutes: toMinutes(total),
    games: ACTIVITIES.filter((a) => games[a.id] > 0)
      .map((a) => ({ id: a.id, name: a.name, minutes: toMinutes(games[a.id]) }))
      .sort((a, b) => games[b.id] - games[a.id]),
    letter: most((k) => /^[A-Z]$/.test(k)),
    number: most((k) => /^\d$/.test(k)),
    creature: most((k) => CREATURES.some((c) => c.id === k)),
  };
}
