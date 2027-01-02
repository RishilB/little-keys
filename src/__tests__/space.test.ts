import { describe, expect, it } from 'vitest';
import { ACTIVITIES, FIRST_GAMES, suggestedFor } from '../data/activities';
import { allLines, phrases } from '../data/phrases';
import { QUESTIONS, STOPS, askAbout, nextStop } from '../data/space';
import { readFamily } from '../lib/family';

const files = Object.keys(import.meta.glob('/public/space/*.webp'));
const order = STOPS.map((s) => s.id);

describe('the trip', () => {
  it('goes from the Sun to Neptune, and ends there', () => {
    expect(order).toEqual(['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
    expect(order.map(nextStop)).toEqual([...order.slice(1), null]);
  });

  it('has six short facts at every stop, and a file for every picture', () => {
    for (const { facts, moons } of STOPS) {
      expect(facts).toHaveLength(6);
      for (const m of moons) expect(m.facts.length, m.id).toBeGreaterThanOrEqual(3);
      const all = [...facts, ...moons.flatMap((m) => m.facts)];
      for (const f of all) expect(f.says.length, f.says).toBeLessThanOrEqual(52);
      const pictures = [...moons.flatMap((m) => [m.id, `skin-${m.id}`]), ...all.flatMap((f) => (typeof f.shows === 'string' ? [f.shows] : f.shows.map((t) => t.picture)))];
      for (const p of pictures) expect(files, p).toContain(`/public/space/${p}.webp`);
    }
  });

  it('never tells the same thing twice in one place', () => {
    for (const { facts, moons } of STOPS) {
      for (const told of [facts, ...moons.map((m) => m.facts)]) expect(new Set(told.map((f) => f.id)).size).toBe(told.length);
    }
  });

  it('gives every line it says a name of its own, for the recorded voice', () => {
    const lines = allLines().filter((l) => l.id.startsWith('space-'));
    const said = new Map<string, string>();
    for (const { id, text } of lines) {
      expect(said.get(id) ?? text, id).toBe(text);
      said.set(id, text);
    }
    expect(said.size).toBe(2 + 9 * (3 + 6 + 2) + STOPS.flatMap((s) => s.moons.flatMap((m) => m.facts)).length + QUESTIONS.length * 2 + 1);
    expect(phrases.thisIs(STOPS[0]).text).toBe('This is the Sun!');
  });
});

describe('questions', () => {
  it('asks about every stop, always with the answer among three', () => {
    for (const id of order) {
      const q = askAbout([id], [])!;
      expect(q.answer).toBe(id);
      expect(new Set(q.choices).size).toBe(3);
      expect(q.choices).toContain(id);
    }
  });

  it('never offers another answer that would be fair', () => {
    for (let i = 0; i < 400; i++) {
      const q = askAbout(order, [])!;
      expect(q.choices.filter((c) => q.never.includes(c))).toEqual([]);
    }
  });

  it('asks something new while it can', () => {
    expect(askAbout(['jupiter'], ['big'])!.id).toBe('spot');
    expect(askAbout(['jupiter'], ['big', 'spot'])).not.toBeNull();
    expect(askAbout([], [])).toBeNull();
  });
});

describe('who sees Rocket Ride', () => {
  it('new children from four, instead of the keyboard', () => {
    expect(['2', '3', '4', '5to6'].map((age) => suggestedFor(age as '2').rocket)).toEqual(['hide', 'hide', 'show', 'show']);
    expect(['2', '3', '4', '5to6'].map((age) => suggestedFor(age as '2').playground)).toEqual(['show', 'show', 'hide', 'hide']);
  });

  it('children who were here before keep exactly the games they had', () => {
    const { rocket: _, ...before } = FIRST_GAMES;
    const { children } = readFamily({ children: [{ id: 'a', name: 'Mia', age: '4', access: before }, { id: 'b', name: 'Leo', age: '5to6' }], activeId: 'a' }, null);
    for (const c of children) {
      expect(ACTIVITIES.filter((a) => c.access[a.id] === 'show').map((a) => a.id)).toEqual(['find', 'playground', 'animals', 'wizards', 'band', 'bedtime']);
    }
  });
});
