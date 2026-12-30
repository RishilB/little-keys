import { useEffect, useRef, useState } from 'react';
import { LetterStage } from '../components/alphabet/LetterStage';
import { OnScreenKeyboard } from '../components/OnScreenKeyboard';
import { ParentBar } from '../components/ParentBar';
import { LETTER_WORDS, wordForChar, type LetterWord } from '../data/alphabet';
import { KEYBOARD_ROWS, colorForChar, itemForChar } from '../data/characters';
import { phrases } from '../data/phrases';
import { useCharInput } from '../hooks/useCharInput';
import { soundLength } from '../lib/creatureSounds';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';

/** How long a letter fills the screen before its object takes over. */
const LETTER_MS = 750;
/** Time for the object to arrive before its big moment. */
const ARRIVE_MS = 700;
/** Pause before the object quietly does its thing again. */
const REPEAT_MS = 5000;
const ROWS = [KEYBOARD_ROWS.numbers[0], ...KEYBOARD_ROWS.letters];

/** What fills the screen: the pressed character, then (for letters) its object until the next press. */
interface Shown {
  char: string;
  /** New for every press, so pressing the same key again starts over. */
  press: number;
  word?: LetterWord;
  onStage: boolean;
  /** How often the object has had its big moment. */
  act: number;
}

interface Props {
  inputEnabled: boolean;
  onHome: () => void;
  onOpenSettings: () => void;
}

export function Playground({ inputEnabled, onHome, onOpenSettings }: Props) {
  const { settings, coarsePointer } = useApp();
  const [shown, setShown] = useState<Shown | null>(null);
  const [calling, setCalling] = useState(false);
  const presses = useRef(0);
  const stageTimer = useRef<number | undefined>(undefined);
  const actTimer = useRef<number | undefined>(undefined);

  const stopEverything = () => {
    window.clearTimeout(stageTimer.current);
    window.clearTimeout(actTimer.current);
    narrator.cancel();
    sfx.stopCreature();
  };

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    narrator.speak(phrases.playgroundIntro());
    sfx.loadSounds(LETTER_WORDS.map((w) => w.sound));
    return stopEverything;
  }, []);

  /** The object's big moment. Only the first time and taps make a sound; after that it repeats quietly. */
  const perform = (word: LetterWord, aloud: boolean) => {
    window.clearTimeout(actTimer.current);
    setShown((s) => s && { ...s, act: s.act + 1 });
    if (aloud) {
      setCalling(true);
      sfx.creature(word.sound);
    }
    actTimer.current = window.setTimeout(() => {
      setCalling(false);
      actTimer.current = window.setTimeout(() => perform(word, false), REPEAT_MS);
    }, soundLength(word.sound) * 1000 + 150);
  };

  const handleChar = (char: string) => {
    const item = itemForChar(char);
    if (!item) return;
    // Each press replaces the one before it, sound and all.
    stopEverything();
    setCalling(false);
    sfx.pop();
    const word = wordForChar(item.char);
    setShown({ char: item.char, press: ++presses.current, word, onStage: false, act: 0 });
    if (!word) {
      narrator.speak(phrases.playgroundKey(item), { tag: 'playground' });
      return;
    }
    stageTimer.current = window.setTimeout(() => setShown((s) => s && { ...s, onStage: true }), LETTER_MS);
    // "A is for apple!", and once that's said the apple does its thing.
    const pressed = performance.now();
    narrator.speak(phrases.playgroundWord(word), {
      tag: 'playground',
      onEnd: () => {
        const wait = Math.max(0, LETTER_MS + ARRIVE_MS - (performance.now() - pressed));
        actTimer.current = window.setTimeout(() => perform(word, true), wait);
      },
    });
  };

  useCharInput(handleChar, inputEnabled);

  const showKeyboard = settings.onScreenKeyboard === 'show' || (settings.onScreenKeyboard === 'auto' && coarsePointer);

  return (
    <div className="screen">
      <ParentBar title="Keyboard Playground" onHome={onHome} onOpenSettings={onOpenSettings} />
      <main className="stage playground-stage">
        {!shown && (
          <p className="playground-hint" aria-hidden="true">
            Press a letter or number
          </p>
        )}
        {shown && !shown.onStage && (
          <div key={shown.press} className="big-char" style={{ color: colorForChar(shown.char) }} aria-hidden="true">
            <span>{shown.char}</span>
          </div>
        )}
        {shown?.word && shown.onStage && (
          <LetterStage
            key={shown.press}
            word={shown.word}
            color={colorForChar(shown.char)}
            act={shown.act}
            calling={calling}
            onTap={() => {
              const { word } = shown;
              narrator.cancel();
              if (word) perform(word, true);
            }}
          />
        )}
        <div className="sr-only" aria-live="polite">
          {shown?.char}
        </div>
      </main>
      {showKeyboard && <OnScreenKeyboard rows={ROWS} onPress={handleChar} />}
    </div>
  );
}
