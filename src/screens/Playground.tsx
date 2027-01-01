import { useEffect, useRef, useState } from 'react';
import { LetterStage } from '../components/alphabet/LetterStage';
import { BigKeys, useOnPhone } from '../components/BigKeys';
import { CountStage } from '../components/numbers/CountStage';
import { OnScreenKeyboard } from '../components/OnScreenKeyboard';
import { ParentBar } from '../components/ParentBar';
import { LETTER_WORDS, wordForChar, type LetterWord } from '../data/alphabet';
import { KEYBOARD_ROWS, colorForChar, itemForChar } from '../data/characters';
import { NUMBER_SCENES, sceneForChar, type NumberScene } from '../data/numbers';
import { phrases } from '../data/phrases';
import { useCharInput } from '../hooks/useCharInput';
import { diary } from '../lib/diary';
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
/** The shortest and longest time given to each number, so a slow voice doesn't drag out the count. */
const COUNT_MS = 700;
const COUNT_MAX_MS = 950;
const ROWS = [KEYBOARD_ROWS.numbers[0], ...KEYBOARD_ROWS.letters];
const BIG_KEYS = [...KEYBOARD_ROWS.numbers[0], ...[...KEYBOARD_ROWS.letters.join('')].sort()];

/** What fills the screen: the pressed character, then its object (or that many of them) until the next press. */
interface Shown {
  char: string;
  /** New for every press, so pressing the same key again starts over. */
  press: number;
  word?: LetterWord;
  number?: NumberScene;
  onStage: boolean;
  /** How often the letter's object has had its big moment. */
  act: number;
  /** How many of the number's objects have arrived, and whether they are all named. */
  counted: number;
  done: boolean;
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
    sfx.loadSounds([...LETTER_WORDS, ...NUMBER_SCENES].flatMap((w) => w.sound ?? []));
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

  /** "One, two, three. Three ducks!": the next one arrives as its number is said. */
  const count = (scene: NumberScene, n: number) => {
    const said = performance.now();
    if (n > scene.count) {
      setShown((s) => s && { ...s, done: true });
      narrator.speak(phrases.playgroundCounted(scene), {
        tag: 'playground',
        onEnd: () => {
          if (!scene.sound) return;
          setCalling(true);
          sfx.creature(scene.sound);
          actTimer.current = window.setTimeout(() => setCalling(false), soundLength(scene.sound) * 1000 + 150);
        },
      });
      return;
    }
    setShown((s) => s && { ...s, counted: n });
    sfx.pop(n);
    const nextIn = (ms: number) => {
      window.clearTimeout(actTimer.current);
      actTimer.current = window.setTimeout(() => count(scene, n + 1), Math.max(0, ms - (performance.now() - said)));
    };
    narrator.speak(phrases.playgroundKey(itemForChar(String(n))!), { tag: 'playground', onEnd: () => nextIn(COUNT_MS) });
    nextIn(COUNT_MAX_MS);
  };

  const handleChar = (char: string) => {
    const item = itemForChar(char);
    if (!item) return;
    diary.meet(item.char);
    // Each press replaces the one before it, sound and all.
    stopEverything();
    setCalling(false);
    sfx.pop();
    const word = wordForChar(item.char);
    const number = sceneForChar(item.char);
    setShown({ char: item.char, press: ++presses.current, word, number, onStage: false, act: 0, counted: 0, done: false });
    stageTimer.current = window.setTimeout(() => setShown((s) => s && { ...s, onStage: true }), LETTER_MS);
    const pressed = performance.now();
    if (number) {
      narrator.speak(phrases.playgroundKey(item), {
        tag: 'playground',
        onEnd: () => {
          const wait = Math.max(0, LETTER_MS + ARRIVE_MS / 2 - (performance.now() - pressed));
          actTimer.current = window.setTimeout(() => count(number, 1), wait);
        },
      });
      return;
    }
    if (!word) return;
    // "A is for apple!", and once that's said the apple does its thing.
    narrator.speak(phrases.playgroundWord(word), {
      tag: 'playground',
      onEnd: () => {
        const wait = Math.max(0, LETTER_MS + ARRIVE_MS - (performance.now() - pressed));
        actTimer.current = window.setTimeout(() => perform(word, true), wait);
      },
    });
  };

  useCharInput(handleChar, inputEnabled);

  const onPhone = useOnPhone();
  const showKeyboard = settings.onScreenKeyboard === 'show' || (settings.onScreenKeyboard === 'auto' && coarsePointer);

  return (
    <div className={`screen${showKeyboard && onPhone ? ' with-big-keys' : ''}`}>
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
        {shown?.number && shown.onStage && (
          <CountStage
            key={shown.press}
            scene={shown.number}
            color={colorForChar(shown.char)}
            counted={shown.counted}
            done={shown.done}
            calling={calling}
            onTap={() => {
              const { number } = shown;
              if (!number) return;
              stopEverything();
              setCalling(false);
              setShown((s) => s && { ...s, counted: 0, done: false });
              actTimer.current = window.setTimeout(() => count(number, 1), 300);
            }}
          />
        )}
        <div className="sr-only" aria-live="polite">
          {shown?.char}
        </div>
      </main>
      {showKeyboard && (onPhone ? <BigKeys chars={BIG_KEYS} across={[6, 8]} onPress={handleChar} /> : <OnScreenKeyboard rows={ROWS} onPress={handleChar} />)}
    </div>
  );
}
