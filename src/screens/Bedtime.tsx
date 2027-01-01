import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Bed } from '../components/buddies/Bed';
import { Lamp, Toy, Wanted } from '../components/buddies/BedtimeArt';
import { BuddyDefs, BuddyHead } from '../components/buddies/Buddies';
import { Sky } from '../components/buddies/Sky';
import { Wash } from '../components/buddies/Wash';
import '../components/buddies/bedtime.css';
import '../components/wizard/wizard.css';
import { Friend } from '../components/Friend';
import { ParentBar } from '../components/ParentBar';
import { Hat } from '../components/wizard/Wizards';
import { ASKS, DREAMS, GUESTS, TOYS, planNight, type Night, type ToyId } from '../data/bedtime';
import { SLEEPERS, type SleeperId } from '../data/buddies';
import { phrases } from '../data/phrases';
import { useCharInput } from '../hooks/useCharInput';
import { lullaby } from '../lib/music';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { loadJSON, saveJSON } from '../lib/storage';
import { useApp } from '../state/AppContext';

interface Props {
  inputEnabled: boolean;
  onHome: () => void;
  onOpenSettings: () => void;
  /** A grown-up wants the app back after it has gone to sleep. */
  onWake: () => void;
}

/** Only who came last night, so tonight is different. */
const LAST_NIGHT = 'planet-of-tots.bedtime.v1';

const POP_UP_MS = 2400;
const GIVE_MS = 1700;
const SETTLE_MS = 4200;
/** After the child's own good night: time for a dream or two, then the whole app goes dark. */
const LIGHTS_OUT_MS = 13000;
const DREAM_MS = 4500;
/** The music box runs down in the dark. */
const DRIFT_S = 24;

type Step = 'bath' | 'teeth' | 'toy' | 'blanket' | 'lamp' | 'nodding' | 'ask' | 'asleep';

const nameOf = (id: SleeperId) => SLEEPERS.find((s) => s.id === id)!.name;
/** How deep a voice: bigger is deeper. */
const SIZE: Record<SleeperId, number> = { dog: 1.2, cow: 1.6, elephant: 1.9, cat: 0.9, duck: 0.8, pip: 1 };

export function Bedtime({ inputEnabled, onHome, onOpenSettings, onWake }: Props) {
  const { profile } = useApp();
  const [night] = useState<Night>(() => planNight(loadJSON<Night>(LAST_NIGHT)));
  // The littlest go straight to bed.
  const first: Step = profile?.age === 'under2' ? 'toy' : 'bath';
  /** 0, 1, 2 are tonight's guests; 3 is the child. */
  const [turn, setTurn] = useState(0);
  const [step, setStep] = useState<Step>(first);
  const [toys, setToys] = useState<ToyId[]>([]);
  const [given, setGiven] = useState(false);
  const [dreaming, setDreaming] = useState<SleeperId | null>(null);
  const [dark, setDark] = useState(false);
  const timers = useRef<number[]>([]);
  const lightsOut = useRef<number>();
  const dreamTimer = useRef<number>();
  const pulledFrom = useRef<number | null>(null);
  const nudge = useRef<() => void>(() => {});

  const childsTurn = turn === GUESTS;
  const guest = childsTurn ? null : night.guests[turn];
  const ask = ASKS.find((a) => a.id === night.ask)!;
  const over = childsTurn && step === 'asleep';
  const washing = step === 'bath' || step === 'teeth';
  const asleep = step === 'nodding' || step === 'asleep';
  const inBed = night.guests.slice(0, turn);

  const later = (ms: number, then: () => void) => {
    const t = window.setTimeout(then, ms);
    timers.current.push(t);
    return t;
  };

  const say = useCallback(
    (s: Step, id: SleeperId) => (s === 'bath' ? phrases.bathTime(id, nameOf(id)) : s === 'teeth' ? phrases.brushTeeth() : phrases.pickToy()),
    [],
  );

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    saveJSON(LAST_NIGHT, { guests: night.guests, ask: night.ask });
    lullaby.play();
    narrator.speak([...phrases.bedtimeIntro(), ...say(first, night.guests[0])]);
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(dreamTimer.current);
      narrator.cancel();
      lullaby.stop();
    };
    // Once, when the evening starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (s: Step) => {
    setStep(s);
    if (s === 'teeth' || s === 'toy') narrator.speak(say(s, guest!));
    if (s === 'blanket') narrator.speak(phrases.pullBlanket());
    if (s === 'lamp') narrator.speak(phrases.lampOff());
  };

  const pick = (toy: ToyId) => {
    if (step !== 'toy') return;
    sfx.pop(4);
    setToys((t) => [...t, toy]);
    go('blanket');
  };

  const goDark = (ms: number) => {
    window.clearTimeout(lightsOut.current);
    lightsOut.current = later(ms, () => {
      // Whatever button had the focus is gone now, so a stray key can't press it.
      (document.activeElement as HTMLElement | null)?.blur?.();
      setDark(true);
      lullaby.drift(DRIFT_S);
    });
  };

  const pull = () => {
    if (step !== 'blanket') return;
    sfx.blanket();
    if (!childsTurn) {
      go('lamp');
      return;
    }
    setStep('asleep');
    lullaby.calm(1);
    narrator.speak(phrases.allAsleep(profile?.name ?? 'little one'));
    goDark(LIGHTS_OUT_MS);
  };

  /** Asleep for the night, and on to the next one. */
  const settle = (id: SleeperId) => {
    setStep('asleep');
    lullaby.calm((turn + 1) / (GUESTS + 1));
    narrator.speak(phrases.tuckIn(id, nameOf(id)));
    later(1900, () => sfx.snore());
    later(SETTLE_MS, () => {
      setTurn(turn + 1);
      setGiven(false);
      if (turn + 1 < GUESTS) {
        setStep(first);
        narrator.speak(say(first, night.guests[turn + 1]));
      } else {
        setStep('blanket');
        narrator.speak(phrases.yourTurn());
      }
    });
  };

  const lampOff = () => {
    if (step !== 'lamp' || !guest) return;
    sfx.click();
    narrator.cancel();
    later(300, () => sfx.yawn(SIZE[guest]));
    if (turn !== night.asker) {
      setStep('nodding');
      later(1500, () => settle(guest));
      return;
    }
    setStep('nodding');
    later(POP_UP_MS, () => {
      sfx.pop();
      setStep('ask');
      narrator.speak(phrases.bedAsk(ask));
    });
  };

  const give = () => {
    if (step !== 'ask' || given || !guest) return;
    setGiven(true);
    sfx.given(ask.id);
    later(GIVE_MS, () => settle(guest));
  };

  const dream = (id: SleeperId) => {
    if (dark) return;
    setDreaming(id);
    sfx.star(SLEEPERS.findIndex((s) => s.id === id));
    // A dream shouldn't talk over what there is to do.
    if (over) narrator.speak(phrases.dream(id));
    window.clearTimeout(dreamTimer.current);
    dreamTimer.current = window.setTimeout(() => setDreaming(null), DREAM_MS);
  };

  const washed = () => go(step === 'bath' ? 'teeth' : 'toy');

  // On a keyboard, any key does the next thing. Once everyone is asleep, keys do nothing.
  useCharInput(() => {
    if (washing) nudge.current();
    else if (step === 'toy') pick(night.toys[turn][0]);
    else if (step === 'blanket') pull();
    else if (step === 'lamp') lampOff();
    else if (step === 'ask') give();
  }, inputEnabled && !over);

  const hold = (e: PointerEvent) => (pulledFrom.current = e.clientY);
  const drag = (e: PointerEvent) => {
    if (pulledFrom.current !== null && pulledFrom.current - e.clientY > 22) {
      pulledFrom.current = null;
      pull();
    }
  };

  const level = (turn + (step === 'asleep' ? 1 : 0)) / (GUESTS + 1);
  const lampOn = !asleep;
  const naps = useMemo(() => inBed.map((id, i) => ({ id, toy: toys[i] })), [inBed, toys]);

  return (
    <div className="screen bedtime-screen">
      {!dark && <ParentBar title="Bedtime" onHome={onHome} onOpenSettings={onOpenSettings} />}
      <main className="stage bedtime-stage" style={{ '--night': level } as CSSProperties}>
        <div className={`bedroom${washing ? ' washroom' : ''}${lampOn ? '' : ' lamp-off'}${childsTurn ? ' full' : ''}`} aria-hidden={dark}>
          <div className="bedroom-floor" aria-hidden="true" />
          <Sky />
          <div className="bedroom-lamp" aria-hidden="true" />

          {!washing &&
            naps.map(({ id, toy }, i) => (
              <button key={id} type="button" className={`nap nap-${i}`} aria-label={`${nameOf(id)} is asleep`} onClick={() => dream(id)}>
                <Bed id={id} asleep toy={toy} />
                {dreaming === id && <Dream id={id} />}
              </button>
            ))}

          {washing && guest ? (
            <div className="bed-main" key={`${turn}${step}`}>
              <Wash step={step} id={guest} nudge={nudge} onBubbles={() => narrator.speak(phrases.popBubbles())} onDone={washed} />
            </div>
          ) : (
            <div className="bed-main" key={turn} onPointerDown={hold} onPointerMove={drag} onPointerUp={() => (pulledFrom.current = null)}>
              <div className={`bed-place${childsTurn ? ' alone' : ''}`}>
                <button type="button" className="bed-btn" aria-label={step === 'blanket' ? 'Pull up the blanket' : childsTurn ? 'Your bed' : `${nameOf(guest!)}'s bed`} onClick={pull}>
                  <Bed id={guest ?? 'child'} asleep={asleep} open={step === 'toy' || step === 'blanket'} toy={toys[turn]} avatar={profile?.avatar} />
                  {step === 'blanket' && (
                    <svg className="bed-hint" viewBox="-20 -24 40 48" aria-hidden="true">
                      <path d="M0 20V-14M-13 -3L0 -17L13 -3" stroke="#3b3a66" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      <path d="M0 20V-14M-13 -3L0 -17L13 -3" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  )}
                </button>
                {!childsTurn && (
                  <button type="button" className={`lamp-btn${step === 'lamp' ? ' next' : ''}`} aria-label="Lamp" onClick={lampOff}>
                    <svg viewBox="-34 -130 68 144">
                      <BuddyDefs />
                      <Lamp on={lampOn} />
                    </svg>
                  </button>
                )}
                {step === 'ask' && (
                  <button type="button" className={`ask-btn${given ? ' given' : ''}`} aria-label={ask.give} onClick={give}>
                    <svg viewBox="-50 -46 100 104">
                      <g className="ask-cloud" fill="#fff">
                        <circle cx={-34} cy={50} r={4} />
                        <circle cx={-25} cy={38} r={7} />
                        <ellipse rx={46} ry={38} />
                      </g>
                      <Wanted id={ask.id} />
                    </svg>
                  </button>
                )}
              </div>
              {step === 'toy' && (
                <div className="toy-row">
                  {night.toys[turn].map((t) => (
                    <button key={t} type="button" aria-label={TOYS.find((x) => x.id === t)!.name} onClick={() => pick(t)}>
                      <svg viewBox="-34 -50 68 86">
                        <Toy id={t} />
                      </svg>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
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

/** What somebody is dreaming about: themselves, leaping over it. */
function Dream({ id }: { id: SleeperId }) {
  return (
    <svg className="dream" viewBox="-80 -62 160 148" aria-hidden="true">
      <g fill="#f4f6ff">
        <circle cx={6} cy={80} r={5} />
        <circle cx={14} cy={66} r={8} />
        <path d="M-48 44C-76 44 -80 12 -58 4C-68 -26 -34 -42 -18 -30C-4 -56 36 -52 40 -28C66 -36 82 -8 64 8C82 26 64 48 44 44C28 62 -28 62 -48 44Z" />
      </g>
      <g transform="translate(-24 -4)">
        <Friend id={DREAMS[id].about} size={48} />
      </g>
      <g className="dream-leap">
        {id === 'pip' ? (
          <g transform="translate(0 6) scale(0.34)">
            <Hat id="pip" />
          </g>
        ) : (
          <g transform="scale(0.4)">
            <BuddyHead id={id} />
          </g>
        )}
      </g>
    </svg>
  );
}
