import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Bed } from '../components/buddies/Bed';
import { BuddyBody, BuddyDefs, BuddyHead } from '../components/buddies/Buddies';
import '../components/buddies/bedtime.css';
import '../components/wizard/wizard.css';
import { ParentBar } from '../components/ParentBar';
import { SLEEPERS, type SleeperId } from '../data/buddies';
import { phrases } from '../data/phrases';
import { useCharInput } from '../hooks/useCharInput';
import { lullaby } from '../lib/music';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';

interface Props {
  inputEnabled: boolean;
  onHome: () => void;
  onOpenSettings: () => void;
  /** A grown-up wants the app back after it has gone to sleep. */
  onWake: () => void;
}

/** After the last friend: a last look at the room, then the whole app goes dark. */
const SAY_GOODNIGHT_MS = 2600;
const LIGHTS_OUT_MS = 9000;
/** The music box runs down in the dark. */
const DRIFT_S = 24;

const STARS = [[12, 20], [24, 52], [38, 14], [50, 38], [66, 60], [74, 12], [88, 34], [18, 78], [58, 84], [92, 72]];

export function Bedtime({ inputEnabled, onHome, onOpenSettings, onWake }: Props) {
  const { profile } = useApp();
  const [tucked, setTucked] = useState<SleeperId[]>([]);
  const [dark, setDark] = useState(false);
  const timers = useRef<number[]>([]);
  const all = tucked.length === SLEEPERS.length;

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    lullaby.play();
    narrator.speak(phrases.bedtimeIntro());
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      narrator.cancel();
      lullaby.stop();
    };
  }, []);

  const tuck = ({ id, name }: (typeof SLEEPERS)[number]) => {
    if (tucked.includes(id)) return;
    const next = [...tucked, id];
    setTucked(next);
    lullaby.calm(next.length / SLEEPERS.length);
    narrator.speak(phrases.tuckIn(id, name));
    if (next.length < SLEEPERS.length) return;
    timers.current.push(
      window.setTimeout(() => narrator.speak(phrases.allAsleep(profile?.name ?? 'little one')), SAY_GOODNIGHT_MS),
      window.setTimeout(() => {
        // Whatever button had the focus is gone now, so a stray key can't press it.
        (document.activeElement as HTMLElement | null)?.blur?.();
        setDark(true);
        lullaby.drift(DRIFT_S);
      }, LIGHTS_OUT_MS),
    );
  };

  // On a keyboard, each key tucks in the next one. Once it is dark, keys do nothing.
  useCharInput(() => {
    const next = SLEEPERS.find(({ id }) => !tucked.includes(id));
    if (next) tuck(next);
  }, inputEnabled && !all);

  return (
    <div className="screen bedtime-screen">
      {!dark && <ParentBar title="Bedtime" onHome={onHome} onOpenSettings={onOpenSettings} />}
      <main className={`stage bedtime-stage${all ? ' all-asleep' : ''}`} style={{ '--night': tucked.length / SLEEPERS.length } as CSSProperties}>
        <div className="bedroom" aria-hidden={dark}>
          <div className="bedroom-floor" aria-hidden="true" />
          <div className="bedroom-window" aria-hidden="true">
            <svg viewBox="0 0 240 150">
              <BuddyDefs />
              <rect width={240} height={150} rx={18} fill="#f3e7d6" />
              <rect x={10} y={10} width={220} height={130} rx={10} fill="#1d2759" />
              <circle cx={62} cy={52} r={25} fill="#fff3c4" />
              <circle cx={74} cy={44} r={22} fill="#1d2759" />
              {STARS.map(([x, y], i) => (
                <circle key={x} className="bedroom-star" style={{ '--i': i } as CSSProperties} cx={14 + x * 2.1} cy={14 + y * 1.1} r={i % 3 ? 1.6 : 2.6} fill="#fff" />
              ))}
              <path d="M120 10V140M10 75H230" stroke="#f3e7d6" strokeWidth={6} />
            </svg>
            <button type="button" className="bedroom-owl" aria-label="Owl" tabIndex={-1} onClick={() => !all && sfx.creature('owl')}>
              <svg viewBox="-60 -205 120 210">
                <BuddyBody id="owl" />
                <g transform="translate(0 -148)">
                  <BuddyHead id="owl" />
                </g>
              </svg>
            </button>
          </div>
          <div className="bedroom-lamp" aria-hidden="true" />
          <div className="buddy-grid bed-grid">
            {SLEEPERS.map((s) => {
              const asleep = tucked.includes(s.id);
              return (
                <button key={s.id} type="button" className="bed-btn" aria-label={asleep ? `${s.name} is asleep` : `Tuck in ${s.name}`} onClick={() => tuck(s)}>
                  <Bed id={s.id} asleep={asleep} />
                </button>
              );
            })}
          </div>
          <div className="bedroom-dark" aria-hidden="true" />
        </div>
      </main>
      {dark && (
        <div className="app-asleep">
          <svg viewBox="0 0 100 100" className="asleep-moon" aria-hidden="true">
            <path d="M62 14A38 38 0 1 0 88 66A32 32 0 0 1 62 14Z" fill="#8f8a6a" />
          </svg>
          <p>Planet of Tots is asleep</p>
          <button type="button" onClick={onWake}>
            Grown-ups: wake up
          </button>
        </div>
      )}
    </div>
  );
}
