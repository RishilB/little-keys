import { describe, expect, it } from 'vitest';
import { keyEventToChar } from '../lib/keys';
import { firstIndex, nextIndex, nextRandomIndex } from '../lib/sequence';
import { addChar, layoutFor, stageBox, MAX_VISIBLE, type PlacedChar } from '../lib/playground';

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

describe('playground placement', () => {
  const screens = [
    { name: 'laptop', w: 1000, h: 640 },
    { name: 'wide', w: 1600, h: 600 },
    { name: 'phone', w: 360, h: 640 },
  ];

  for (const { name, w, h } of screens) {
    const layout = layoutFor(w, h);

    it(`${name}: never overlaps and keeps the visible count bounded during long play`, () => {
      let items: PlacedChar[] = [];
      for (let i = 0; i < 500; i++) {
        items = addChar(items, 'ABCDEFGHIJ0123456789'[i % 20], layout);
        const cells = items.map((it) => it.cell);
        expect(new Set(cells).size).toBe(cells.length);
        expect(items.filter((it) => !it.leaving).length).toBeLessThanOrEqual(MAX_VISIBLE);
        expect(items.length).toBeLessThanOrEqual(layout.cells.length);
        // Simulate the fade-out finishing every few presses.
        if (i % 4 === 0) items = items.filter((it) => !it.leaving);
      }
    });

    it(`${name}: resting keys stay inside the canvas and out of the center spotlight`, () => {
      expect(layout.cells.length).toBeGreaterThanOrEqual(8);
      let items: PlacedChar[] = [];
      for (let i = 0; i < 60; i++) items = addChar(items, 'W', layout);
      for (const it of items) {
        expect(it.x).toBeGreaterThan(0);
        expect(it.x).toBeLessThan(100);
        expect(it.y).toBeGreaterThan(0);
        expect(it.y).toBeLessThan(100);
        if (layout.orientation === 'sides') expect(Math.abs(it.x - 50)).toBeGreaterThan(23);
        else expect(Math.abs(it.y - 50)).toBeGreaterThan(23);
      }
      // A letter's scene fits between the resting cells.
      const box = stageBox(layout);
      for (const c of layout.cells) {
        const [cx, cy] = [(c.x / 100) * w, (c.y / 100) * h];
        const inside = cx > box.left && cx < box.left + box.width && cy > box.top && cy < box.top + box.height;
        expect(inside).toBe(false);
      }
      // The spotlight character is much bigger than a resting one.
      expect(layout.spotPx).toBeGreaterThan(layout.cellPx * 2);
    });
  }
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
