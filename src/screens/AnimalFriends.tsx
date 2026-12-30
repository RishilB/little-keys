import { useEffect, useRef, useState } from 'react';
import { Creature, Sticker } from '../components/Creature';
import { Backdrop, Foreground } from '../components/creature/Scene';
import { ParentBar } from '../components/ParentBar';
import { CREATURES, creatureInfo, type CreatureId } from '../data/creatures';
import { phrases } from '../data/phrases';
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

  // Move the mouth with the loudness of the call.
  useEffect(() => {
    const el = stage.current;
    if (!calling || !el) return;
    let mouth = 0;
    let frame = requestAnimationFrame(function follow(now) {
      const target = sfx.enabled ? sfx.creatureLevel() : 0.4 + 0.4 * Math.sin(now / 90);
      mouth += (target - mouth) * 0.35;
      el.style.setProperty('--mouth', mouth.toFixed(3));
      frame = requestAnimationFrame(follow);
    });
    return () => {
      cancelAnimationFrame(frame);
      el.style.setProperty('--mouth', '0');
    };
  }, [calling, current]);

  /** Sound first, straight away; then the voice names it. A new tap replaces both. */
  const play = (id: CreatureId) => {
    window.clearTimeout(timer.current);
    narrator.cancel();
    setCurrent(id);
    setCalling(true);
    sfx.creature(id);
    timer.current = window.setTimeout(() => {
      setCalling(false);
      narrator.speak(phrases.creatureSays(creatureInfo(id)));
    }, soundLength(id) * 1000 + 150);
  };

  const info = current && creatureInfo(current);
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
                className={`creature-btn move-${info.movement}${calling ? ' calling' : ''}`}
                aria-label={`Hear the ${info.label.toLowerCase()} again`}
                onClick={() => play(info.id)}
              >
                <Creature id={info.id} />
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
