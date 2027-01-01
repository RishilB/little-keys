import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { phrases } from '../data/phrases';
import { lullaby } from '../lib/music';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';
import { AppAsleep } from './AppAsleep';
import { Asleep } from './Avatar';
import { Bed } from './buddies/Bed';
import './buddies/bedtime.css';
import { Friend } from './Friend';
import { useSleepyFriends } from './LastGame';
import './playtime.css';

/** Everybody yawns, then nods off, then the lights go out. */
const NOD_MS = 3800;
const DARK_MS = 15000;
const DRIFT_S = 20;

const isEvening = (hour: number) => hour >= 17 || hour < 5;

/** The end of today's playtime: the child's friends fall asleep, and so does the app. */
export function PlaytimeOver({ onWake }: { onWake: () => void }) {
  const { profile } = useApp();
  const friends = useSleepyFriends();
  const [asleep, setAsleep] = useState(false);
  const [dark, setDark] = useState(false);
  const snored = useRef(0);

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    const name = profile?.name ?? 'little one';
    const goodbye = isEvening(new Date().getHours()) ? phrases.allAsleep(name) : phrases.seeYouSoon(name);
    narrator.cancel();
    lullaby.play();
    lullaby.calm(0.4);
    const timers = [
      window.setTimeout(() => sfx.yawn(1), 400),
      window.setTimeout(() => sfx.yawn(1.5), 1500),
      window.setTimeout(() => narrator.speak([...phrases.friendsSleepy(), ...goodbye]), 2900),
      window.setTimeout(() => setAsleep(true), NOD_MS),
      window.setTimeout(() => {
        (document.activeElement as HTMLElement | null)?.blur?.();
        setDark(true);
        lullaby.drift(DRIFT_S);
      }, DARK_MS),
    ];
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      narrator.cancel();
      lullaby.stop();
    };
    // Once, when playtime ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (dark) return <AppAsleep onWake={onWake} />;

  const snore = () => {
    const now = performance.now();
    if (now - snored.current < 1800) return;
    snored.current = now;
    sfx.snore();
  };

  return (
    <div className={`playtime-over${asleep ? ' asleep' : ''}`}>
      <div className="over-sky" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37 + 6) % 97}%`, top: `${(i * 23 + 5) % 42}%`, animationDelay: `${-i * 0.7}s` }} />
        ))}
        <svg viewBox="0 0 100 100" className="over-moon">
          <path d="M62 14A38 38 0 1 0 88 66A32 32 0 0 1 62 14Z" fill="#fff0b8" />
        </svg>
      </div>
      <Asleep.Provider value={asleep}>
        <div className="over-friends">
          {friends.map((id, i) => (
            <button key={id} type="button" aria-label="A sleepy friend" style={{ '--i': i } as CSSProperties} onClick={snore}>
              <span className="over-friend">
                <Friend id={id} size="100%" />
              </span>
              <span className="over-zzz" aria-hidden="true">
                <i>z</i>
                <i>z</i>
              </span>
            </button>
          ))}
        </div>
      </Asleep.Provider>
      <div className="over-bed" aria-hidden="true">
        <Bed id="child" asleep={asleep} avatar={profile?.avatar} />
      </div>
      <p className="sr-only" role="status">
        Playtime is over for now.
      </p>
      <button type="button" className="over-wake" onClick={onWake}>
        Grown-ups
      </button>
    </div>
  );
}
