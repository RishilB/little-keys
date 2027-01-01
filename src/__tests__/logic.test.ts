import { describe, expect, it } from 'vitest';
import { keyEventToChar } from '../lib/keys';
import { firstIndex, nextIndex, nextRandomIndex } from '../lib/sequence';

const key = (key: string, code = '', mods: Partial<KeyboardEvent> = {}) =>
  keyEventToChar({ key, code, ctrlKey: false, metaKey: false, altKey: false, ...mods } as KeyboardEvent);

describe('keyEventToChar', () => {
  it('accepts letters in either case and returns uppercase', () => {
    expect(key('a', 'KeyA')).toBe('A');
    expect(key('Z', 'KeyZ')).toBe('Z');
  });
  it('accepts number row and numeric keypad', () => {
    expect(key('5', 'Digit5')).toBe('5');
    expect(key('7', 'Numpad7')).toBe('7');
    expect(key('Home', 'Numpad7')).toBe('7');
  });
  it('ignores punctuation, modifiers and shortcuts', () => {
    expect(key('!', 'Digit1')).toBeNull();
    expect(key(',', 'Comma')).toBeNull();
    expect(key('Shift', 'ShiftLeft')).toBeNull();
    expect(key('Enter', 'Enter')).toBeNull();
    expect(key('c', 'KeyC', { ctrlKey: true })).toBeNull();
    expect(key('r', 'KeyR', { metaKey: true })).toBeNull();
    expect(key('a', 'KeyA', { altKey: true })).toBeNull();
  });
});

describe('sequences', () => {
  it('runs in order and ends after the last item', () => {
    const seen = [firstIndex('order', 10)];
    let next = nextIndex('order', 10, seen[0]);
    while (next !== null) {
      seen.push(next);
      next = nextIndex('order', 10, next);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
  it('random never repeats the same item twice in a row and covers every item', () => {
    let prev = firstIndex('random', 26);
    const seen = new Set([prev]);
    for (let i = 0; i < 5000; i++) {
      const next = nextRandomIndex(26, prev);
      expect(next).not.toBe(prev);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(26);
      seen.add(next);
      prev = next;
    }
    expect(seen.size).toBe(26);
  });
  it('random never ends', () => {
    expect(nextIndex('random', 10, 9)).not.toBeNull();
  });
});

describe('narration lines', () => {
  it('has unique clip ids and covers every line the app can say', async () => {
    const { allLines, phrases, PRAISE } = await import('../data/phrases');
    const { CONTENT_SETS } = await import('../data/characters');
    const { CREATURES } = await import('../data/creatures');
    const ids = allLines().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const known = new Set(ids);
    const said = [
      ...phrases.greeting('Mia'),
      ...phrases.findIntro(),
      ...phrases.finished('Mia'),
      ...phrases.playgroundIntro(),
      ...phrases.voiceTest('Mia'),
      ...phrases.animalsIntro(),
      ...CREATURES.flatMap((c) => phrases.creatureSays(c)),
    ];
    for (const set of Object.values(CONTENT_SETS)) {
      for (const item of set.items) {
        for (let i = 0; i < 10; i++) said.push(...phrases.prompt(set, item), ...phrases.tryAgain(set, item));
        PRAISE.forEach((_, k) => said.push(...phrases.praise(item, k)));
        said.push(...phrases.repeatPrompt(set, item), ...phrases.playgroundKey(item));
      }
    }
    for (const line of said) expect(known.has(line.id), line.id).toBe(true);
  });

  it('never puts the child name in a recording', async () => {
    const { phrases } = await import('../data/phrases');
    for (const line of [...phrases.greeting('Mia'), ...phrases.finished('Mia'), ...phrases.voiceTest('Mia')]) {
      expect(line.text).toContain('Mia');
      expect(line.clip).not.toContain('Mia');
    }
  });
});

describe('wizard magic', () => {
  it('has a known line and a real sound for everything a spell does', async () => {
    const { SPELLS, WIZARDS, wizardsOf } = await import('../data/wizards');
    const { allLines, phrases } = await import('../data/phrases');
    const { soundLength } = await import('../lib/creatureSounds');
    const known = new Map(allLines().map((l) => [l.id, l.text]));
    for (const w of WIZARDS) expect(known.has(phrases.wizardName(w)[0].id)).toBe(true);
    for (const spell of SPELLS) {
      expect(known.has(phrases.spellWords(spell)[0].id)).toBe(true);
      for (const friend of wizardsOf('friendly')) {
        for (const foe of wizardsOf('grumpy')) {
          const [line] = phrases.spellResult(spell, friend.name, foe.name);
          expect(known.get(line.id), line.id).toBe(line.text);
        }
      }
      for (const [, sound] of spell.sounds) expect(soundLength(sound), sound).toBeGreaterThan(0);
    }
  });
});

describe('potions and the grumpy wizard', () => {
  it('has a known line and a real sound for everything that can happen', async () => {
    const { INGREDIENTS, MISHAPS, POTION_SIZE, SURPRISES } = await import('../data/wizards');
    const { allLines, phrases } = await import('../data/phrases');
    const { soundLength } = await import('../lib/creatureSounds');
    const known = new Map(allLines().map((l) => [l.id, l.text]));
    const lines = [
      ...INGREDIENTS.flatMap((i) => phrases.ingredient(i)),
      ...SURPRISES.flatMap((s) => phrases.surprise(s)),
      ...MISHAPS.flatMap((m) => phrases.mishap(m)),
      ...phrases.grumpyTurn(),
    ];
    for (const line of lines) expect(known.get(line.id), line.id).toBe(line.text);
    for (const { sound } of [...SURPRISES, ...MISHAPS]) expect(soundLength(sound), sound).toBeGreaterThan(0);
    for (const sound of ['spelldrop', 'spellbrew', 'spellmonster', 'cacklelow', 'cacklelittle', 'cacklegranny', 'cacklesing', 'cacklewhoop'] as const) expect(soundLength(sound), sound).toBeGreaterThan(0);
    // Whole potions, so the same things never straddle two of them.
    expect(INGREDIENTS.length % POTION_SIZE).toBe(0);
  });
});

describe('counting scenes', () => {
  it('has one for every number, with room for everything that is counted', async () => {
    const { NUMBER_SCENES } = await import('../data/numbers');
    const { CONTENT_SETS } = await import('../data/characters');
    const { allLines, phrases } = await import('../data/phrases');
    expect(NUMBER_SCENES.map((s) => s.char)).toEqual(CONTENT_SETS.numbers.items.map((it) => it.char));
    const known = new Set(allLines().map((l) => l.id));
    for (const s of NUMBER_SCENES) {
      expect(s.count).toBe(Number(s.char));
      for (const [cols, rows] of [s.grid, s.wideGrid]) expect(cols * rows, s.noun).toBeGreaterThanOrEqual(s.count);
      expect(Boolean(s.creature) !== Boolean(s.thing), s.noun).toBe(true);
      expect(known.has(phrases.playgroundCounted(s)[0].id)).toBe(true);
    }
    expect(phrases.playgroundCounted(NUMBER_SCENES[0])[0].text).toBe('Zero birds!');
    expect(phrases.playgroundCounted(NUMBER_SCENES[3])[0].text).toBe('Three ducks!');
  });
});

describe('alphabet words', () => {
  it('gives every letter a word that shows the letter, spoken from a known line', async () => {
    const { LETTER_WORDS } = await import('../data/alphabet');
    const { CONTENT_SETS } = await import('../data/characters');
    const { allLines, phrases } = await import('../data/phrases');
    expect(LETTER_WORDS.map((w) => w.letter)).toEqual(CONTENT_SETS.letters.items.map((it) => it.char));
    const known = new Set(allLines().map((l) => l.id));
    for (const w of LETTER_WORDS) {
      const letter = w.letter.toLowerCase();
      expect(w.word.startsWith(letter) || w.word.endsWith(letter), w.word).toBe(true);
      expect(Boolean(w.creature) !== Boolean(w.thing), w.word).toBe(true);
      expect(known.has(phrases.playgroundWord(w)[0].id)).toBe(true);
    }
    expect(phrases.playgroundWord(LETTER_WORDS[0])[0].text).toBe('ay is for apple!');
    expect(phrases.playgroundWord(LETTER_WORDS[23])[0].text).toBe('Box ends with X!');
  });

  it('gives every object a sound', async () => {
    const { LETTER_WORDS } = await import('../data/alphabet');
    const { soundLength } = await import('../lib/creatureSounds');
    for (const { sound, word } of LETTER_WORDS) expect(soundLength(sound), word).toBeGreaterThan(0);
  });
});

describe('creature sounds', () => {
  it('gives every creature a sound, and recordings match their stated length', async () => {
    // @ts-expect-error The app has no Node typings; only this test reads files.
    const { readFileSync } = await import('node:fs');
    const { CREATURES } = await import('../data/creatures');
    const { GENERATED, RECORDED } = await import('../lib/creatureSounds');
    for (const { id } of CREATURES) expect(RECORDED[id] ?? GENERATED[id], id).toBeDefined();
    for (const [id, seconds] of Object.entries(RECORDED)) {
      const wav = readFileSync(`public/sounds/${id}.wav`);
      const bytesPerSecond = wav.readUInt32LE(28);
      expect((wav.length - 44) / bytesPerSecond, id).toBeCloseTo(seconds, 1);
    }
  });
});
