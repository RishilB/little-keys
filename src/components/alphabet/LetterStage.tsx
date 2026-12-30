import { useRef, type CSSProperties } from 'react';
import type { LetterWord } from '../../data/alphabet';
import { useMouth } from '../../hooks/useMouth';
import { Creature } from '../Creature';
import { Mammal } from '../creature/Mammals';
import { Backdrop, Foreground } from '../creature/Scene';
import { Thing } from './Things';

function Art({ word }: { word: LetterWord }) {
  if (word.creature) return <Creature id={word.creature} />;
  const id = word.thing!;
  return (
    <svg viewBox="0 0 400 300" className={`creature thing-${id}`} aria-hidden="true">
      {id === 'goat' || id === 'horse' || id === 'zebra' ? <Mammal id={id} /> : <Thing id={id} />}
    </svg>
  );
}

interface Props {
  word: LetterWord;
  color: string;
  /** Counts how often the big moment has played; 0 while waiting for its sound. */
  act: number;
  calling: boolean;
  style?: CSSProperties;
  onTap: () => void;
}

/** A small living scene for one letter: its object, moving and making its sound. */
export function LetterStage({ word, color, act, calling, style, onTap }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const id = word.creature ?? word.thing!;
  useMouth(button, calling, id);

  // Highlight the letter where it appears in the word (at the end of "box").
  const label = word.word[0].toUpperCase() + word.word.slice(1);
  const at = label.toUpperCase().indexOf(word.letter);
  return (
    <div className={`scene letter-scene scene-${word.habitat} is-${id}${word.travels ? ' travelling' : ''}`} style={style}>
      <Backdrop habitat={word.habitat} />
      <button
        ref={button}
        type="button"
        className={`creature-btn move-${word.movement}${calling ? ' calling' : ''}${act ? ' act' : ''}`}
        aria-label={`Play the ${word.word} again`}
        onClick={(e) => {
          e.currentTarget.blur();
          onTap();
        }}
      >
        {/* A new key restarts an object's big moment; walking animals just carry on. */}
        <Art key={word.thing ? act : 0} word={word} />
      </button>
      {word.habitat !== 'play' && <Foreground habitat={word.habitat} />}
      <p className="letter-caption" aria-live="polite">
        {label.slice(0, at)}
        <b style={{ color }}>{label[at]}</b>
        {label.slice(at + 1)}
      </p>
    </div>
  );
}
