import { useEffect, useRef } from 'react';
import type { ActivityId } from '../data/activities';
import { diary } from '../lib/diary';
import type { ChildProfile } from '../lib/family';
import { narrator } from '../lib/narrator';
import { GRACE_S, playTime } from '../lib/playTime';

const TICK_MS = 1000;
/** A tablet left lying on the sofa isn't playing. */
const IDLE_MS = 2 * 60 * 1000;
/** A pause this long between taps counts as a quiet moment. */
const QUIET_MS = 1500;

interface Options {
  child: ChildProfile | null;
  /** Where the child is playing, or null when nobody is. */
  where: ActivityId | 'home' | null;
  /** Nearly time to stop. */
  onNudge: () => void;
  /** Time to stop. */
  onOver: () => void;
}

/** Counts playing time, for the diary and for the limit a grown-up has set. */
export function usePlayClock(options: Options) {
  const latest = useRef(options);
  latest.current = options;
  const touched = useRef(performance.now());

  useEffect(() => {
    const touch = () => (touched.current = performance.now());
    const on = ['pointerdown', 'pointermove', 'keydown'] as const;
    on.forEach((e) => window.addEventListener(e, touch));
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      // After the device has been asleep, the missing time isn't playing time.
      const seconds = Math.min(now - last, TICK_MS * 2) / 1000;
      last = now;
      const { child, where, onNudge, onOver } = latest.current;
      if (!child || !where || document.hidden || now - touched.current > IDLE_MS) return;
      diary.played(where, seconds);
      const left = playTime.spend(child, seconds);
      // Bedtime is already the way to stop: it puts the whole app to sleep by itself.
      if (left === null || where === 'bedtime') return;
      const quiet = now - touched.current > QUIET_MS && !narrator.isSpeaking();
      if (left <= 0 && (quiet || where === 'home' || left < -GRACE_S)) onOver();
      else if (playTime.nudge(child)) onNudge();
    }, TICK_MS);
    return () => {
      window.clearInterval(timer);
      on.forEach((e) => window.removeEventListener(e, touch));
    };
  }, []);
}
