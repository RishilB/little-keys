import { useEffect, useRef, useState } from 'react';
import { Creature, Sticker } from '../components/Creature';
import { Backdrop, Foreground } from '../components/creature/Scene';
import { ParentBar } from '../components/ParentBar';
import { CREATURES, creatureInfo, type CreatureId } from '../data/creatures';
import { phrases } from '../data/phrases';
import { useMouth } from '../hooks/useMouth';
import { diary } from '../lib/diary';
import { soundLength } from '../lib/creatureSounds';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';

interface Props {
  onHome: () => void;
  onOpenSettings: () => void;
}

const GROUPS = [
  { kind: 'animal', title: 'Animals' },
  { kind: 'bird', title: 'Birds' },
] as const;

export function AnimalFriends({ onHome, onOpenSettings }: Props) {
  const [current, setCurrent] = useState<CreatureId | null>(null);
  const [calling, setCalling] = useState(false);
  const [taps, setTaps] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const stage = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    sfx.loadCreatures();
    narrator.speak(phrases.animalsIntro());
    return () => {
      window.clearTimeout(timer.current);
      narrator.cancel();
      sfx.stopCreature();
    };
  }, []);

  const info = current && creatureInfo(current);

  // Move the mouth with the loudness of the call, unless the sound is hooves, a bell or a spout.
  useMouth(stage, calling && !(info && info.line), current);

  /** Sound first, straight away; then the voice names it. A new tap replaces both. */
  const play = (id: CreatureId) => {
    window.clearTimeout(timer.current);
    narrator.cancel();
    setCurrent(id);
    diary.meet(id);
    setTaps((n) => n + 1);
    setCalling(true);
    sfx.creature(id);
    timer.current = window.setTimeout(() => {
      setCalling(false);
      narrator.speak(phrases.creatureSays(creatureInfo(id)));
    }, soundLength(id) * 1000 + 150);
  };

  const habitat = info ? info.habitat : 'farm';
  const travelling = info && info.movement !== 'sit';
  const sceneClass = `scene scene-${habitat}${info ? ` is-${info.id}` : ''}${travelling ? ' travelling' : ''}`;

  return (
    <div className="screen">
      <ParentBar title="Animals & Birds" onHome={onHome} onOpenSettings={onOpenSettings} />
      <main className="stage animals-stage">
        <div className={sceneClass}>
          <Backdrop habitat={habitat} />
          {info ? (
            <>
              <button
                key={info.id}
                ref={stage}
                type="button"
                className={`creature-btn move-${info.movement}${calling ? ' calling act' : ''}`}
                aria-label={`Hear the ${info.label.toLowerCase()} again`}
                onClick={() => play(info.id)}
              >
                {/* Every tap makes the whale blow again; the others just carry on. */}
                <Creature key={info.id === 'whale' ? taps : 0} id={info.id} />
              </button>
              <Foreground habitat={habitat} />
              <p className="creature-caption" aria-live="polite">
                <span className="creature-name">{info.label}</span>
                <span className={`creature-says${calling ? ' calling' : ''}`}>{info.says}!</span>
              </p>
            </>
          ) : (
            <p className="scene-hint">Tap an animal or a bird!</p>
          )}
        </div>
      </main>
      <div className="sticker-tray">
        {GROUPS.map(({ kind, title }) => (
          <section key={kind} className={`sticker-group ${kind}`} aria-label={title}>
            <h2 className="sticker-title">{title}</h2>
            <div className="sticker-row">
              {CREATURES.filter((c) => c.kind === kind).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`sticker${c.id === current ? ' active' : ''}`}
                  aria-label={c.label}
                  onClick={() => play(c.id)}
                >
                  <Sticker id={c.id} />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
