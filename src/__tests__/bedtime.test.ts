import { describe, expect, it } from 'vitest';
import { ASKS, DREAMS, GUESTS, planNight } from '../data/bedtime';
import { SLEEPERS } from '../data/buddies';
import { allLines } from '../data/phrases';

describe('planning a night', () => {
  it('invites three different friends, each with three different toys', () => {
    for (let i = 0; i < 50; i++) {
      const n = planNight(null);
      expect(new Set(n.guests).size).toBe(GUESTS);
      expect(n.toys).toHaveLength(GUESTS);
      for (const t of n.toys) expect(new Set(t).size).toBe(3);
      expect(n.asker).toBeGreaterThanOrEqual(0);
      expect(n.asker).toBeLessThan(GUESTS);
    }
  });
  it('never has the same friends or the same request two nights running', () => {
    let last = planNight(null);
    for (let i = 0; i < 50; i++) {
      const next = planNight(last);
      expect(next.guests.filter((g) => last.guests.includes(g))).toEqual([]);
      expect(next.ask).not.toBe(last.ask);
      last = next;
    }
  });
  it('copes with anything odd left in storage', () => {
    for (const odd of [{}, { guests: 'dog' }, { guests: ['nobody'], ask: 7 }]) expect(planNight(odd as never).guests).toHaveLength(GUESTS);
  });
});

it('has words for every friend and every request', () => {
  const ids = allLines().map((l) => l.id);
  for (const { id } of SLEEPERS) {
    expect(DREAMS[id]).toBeDefined();
    expect(ids).toEqual(expect.arrayContaining([`bath-${id}`, `night-${id}`, `dream-${id}`]));
  }
  for (const { id } of ASKS) expect(ids).toContain(`bed-ask-${id}`);
});
