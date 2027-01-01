import { dayKey } from './day';
import { loadJSON, saveJSON } from './storage';

/** How long each child may play in a day, and how much of today is left. Kept on this device only. */

/** Minutes a day; 0 is no limit. */
export const PLAY_MINUTES = [0, 10, 15, 20, 30] as const;
export type PlayMinutes = (typeof PLAY_MINUTES)[number];

/** "One more game", this many seconds before the end. */
export const NUDGE_S = 120;
/** Nobody is cut off in the middle of something, but this is as long as we wait for a quiet moment. */
export const GRACE_S = 30;

interface Today {
  day: string;
  /** Seconds. Goes below zero while waiting for a quiet moment. */
  left: number;
  nudged?: boolean;
  /** A grown-up said no limit, just for today. */
  free?: boolean;
}

interface Timed {
  id: string;
  minutes: PlayMinutes;
}

const KEY = 'planet-of-tots.playtime.v1';

export class PlayTime {
  private days: Record<string, Today>;

  constructor(
    stored: Record<string, Today> | null,
    private save: (days: Record<string, Today>) => void,
  ) {
    this.days = stored && typeof stored === 'object' ? stored : {};
  }

  private today(child: Timed, day: string): Today {
    const t = this.days[child.id];
    return t && t.day === day && Number.isFinite(t.left) ? t : { day, left: child.minutes * 60 };
  }

  /** Seconds left today, or null when there is no limit. */
  left(child: Timed, day = dayKey()): number | null {
    if (!child.minutes) return null;
    const t = this.today(child, day);
    return t.free ? null : t.left;
  }

  spend(child: Timed, seconds: number, day = dayKey()): number | null {
    if (this.left(child, day) === null) return null;
    const t = this.today(child, day);
    return this.put(child.id, { ...t, left: t.left - seconds }).left;
  }

  /** True once for each go: time to say "one more game". */
  nudge(child: Timed, day = dayKey()): boolean {
    const left = this.left(child, day);
    const t = this.today(child, day);
    // With only a few seconds left it would be no warning at all.
    if (left === null || t.nudged || left > NUDGE_S || left < 20) return false;
    this.put(child.id, { ...t, nudged: true });
    return true;
  }

  /** More time from a grown-up, in minutes, or null for the rest of the day. */
  give(id: string, minutes: number | null, day = dayKey()) {
    this.put(id, minutes === null ? { day, left: 0, free: true } : { day, left: minutes * 60 });
  }

  /** Starts today afresh, as when the limit has just been changed. */
  forget(id: string) {
    delete this.days[id];
    this.save(this.days);
  }

  private put(id: string, t: Today): Today {
    this.days[id] = t;
    this.save(this.days);
    return t;
  }
}

export const playTime = new PlayTime(loadJSON(KEY), (days) => saveJSON(KEY, days));
