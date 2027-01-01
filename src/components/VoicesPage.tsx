import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { FAMILY_LINES } from '../data/familyLines';
import type { ChildProfile } from '../lib/family';
import { MAX_S, familyVoice, type FamilySlot } from '../lib/familyVoice';
import { Recorder, type RecorderProblem } from '../lib/recorder';
import { useApp } from '../state/AppContext';
import { Icon } from './Icon';

const PROBLEMS: Record<RecorderProblem | 'unsaved', string> = {
  refused: 'The microphone is blocked. Allow it for this page in your browser’s settings, then try again.',
  'no-mic': 'We couldn’t reach a microphone. Check that one is connected and that no other app is using it.',
  unsupported: 'This browser can’t record. Please try a newer one.',
  silent: 'We couldn’t hear anything. Hold the device a little closer and try again.',
  unsaved: 'This device wouldn’t keep the recording. Private windows can’t save anything.',
};

/** For grown-ups: record a few lines that the app then says in their voice. */
export function VoicesPage({ child }: { child: ChildProfile }) {
  const { settings } = useApp();
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [active, setActive] = useState<{ slot: FamilySlot; state: 'asking' | 'recording' | 'playing' } | null>(null);
  const [problem, setProblem] = useState<{ slot: FamilySlot; what: keyof typeof PROBLEMS } | null>(null);
  const [level, setLevel] = useState(0);
  const recorder = useRef<Recorder | null>(null);

  useEffect(() => familyVoice.onChange(refresh), []);
  useEffect(
    () => () => {
      recorder.current?.cancel();
      familyVoice.stop();
    },
    [],
  );

  useEffect(() => {
    if (active?.state !== 'recording') return;
    const timer = window.setInterval(() => setLevel(recorder.current?.level() ?? 0), 80);
    return () => window.clearInterval(timer);
  }, [active?.state]);

  const play = (slot: FamilySlot) => {
    const clip = familyVoice.get(slot, child.id);
    if (!clip) return;
    setActive({ slot, state: 'playing' });
    familyVoice.play(clip, () => setActive(null));
  };

  const record = async (slot: FamilySlot) => {
    familyVoice.stop();
    setProblem(null);
    setActive({ slot, state: 'asking' });
    const r = new Recorder();
    recorder.current = r;
    const failed = await r.start(async (result) => {
      if (typeof result === 'string') {
        setActive(null);
        setProblem({ slot, what: result });
        return;
      }
      try {
        await familyVoice.save(child.id, slot, result);
        // So they can hear how it came out.
        play(slot);
      } catch {
        setActive(null);
        setProblem({ slot, what: 'unsaved' });
      }
    });
    if (recorder.current !== r) return;
    if (failed) {
      setActive(null);
      setProblem({ slot, what: failed });
    } else setActive({ slot, state: 'recording' });
  };

  return (
    <>
      <p className="voices-intro">
        Mum, Dad, Grandma or anyone {child.name} loves can record these, in any words they like. {child.name} then hears them instead of the app’s voice.
      </p>
      {!settings.narration && <p className="voices-off">Voice narration is off in Settings, so these won’t play yet.</p>}
      {FAMILY_LINES.map(({ slot, name, when, say }) => {
        const saved = !!familyVoice.get(slot, child.id);
        const state = active?.slot === slot ? active.state : null;
        const busy = active !== null && state === null;
        return (
          <section key={slot} className="settings-section voice-line" aria-label={name}>
            <h3>{name}</h3>
            <p className="voice-say">“{say(child.name)}”</p>
            <p className="setting-hint">{when}.</p>
            <div className="btn-row">
              {state === 'recording' ? (
                <button type="button" className="btn btn-danger rec-btn" style={{ '--level': level } as CSSProperties} onClick={() => recorder.current?.finish()}>
                  <Icon name="stop" size={18} /> Stop
                </button>
              ) : (
                <button type="button" className={saved ? 'btn btn-soft' : 'btn btn-primary'} disabled={busy || state !== null} onClick={() => void record(slot)}>
                  <Icon name="mic" size={18} /> {state === 'asking' ? 'Getting ready…' : saved ? 'Record again' : 'Record'}
                </button>
              )}
              {saved && state !== 'recording' && state !== 'asking' && (
                <>
                  <button
                    type="button"
                    className="btn btn-soft"
                    disabled={busy}
                    onClick={() => {
                      if (state !== 'playing') return play(slot);
                      familyVoice.stop();
                      setActive(null);
                    }}
                  >
                    <Icon name={state === 'playing' ? 'stop' : 'play'} size={18} /> {state === 'playing' ? 'Stop' : 'Listen'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost-danger"
                    disabled={active !== null}
                    aria-label={`Delete ${name}`}
                    onClick={() => void familyVoice.remove(child.id, slot).catch(() => {})}
                  >
                    <Icon name="trash" size={18} /> Delete
                  </button>
                </>
              )}
            </div>
            {state === 'recording' && (
              <p className="rec-now" role="status">
                Listening… up to {MAX_S} seconds.
              </p>
            )}
            {problem?.slot === slot && (
              <p className="field-error" role="alert">
                {PROBLEMS[problem.what]}
              </p>
            )}
          </section>
        );
      })}
      <p className="privacy-note">
        Recordings stay on this device. Nothing is sent anywhere. Clearing your browser’s data, or deleting {child.name}’s profile, deletes them too.
      </p>
    </>
  );
}
