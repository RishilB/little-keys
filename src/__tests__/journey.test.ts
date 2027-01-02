import { describe, expect, it } from 'vitest';
import { AHEAD, journey, journeyTime } from '../components/space/journey';

const frames = (passes: number) => Array.from({ length: Math.ceil(journeyTime(passes) * 60) + 1 }, (_, i) => journey(i / 60, passes));

describe('the flight between planets', () => {
  it('takes about six seconds to the next planet, and never more than ten', () => {
    expect(journeyTime(0)).toBeGreaterThan(5);
    expect(journeyTime(0)).toBeLessThan(7);
    for (let n = 1; n <= 7; n++) expect(journeyTime(n)).toBeLessThan(10);
  });

  it('starts with the old planet whole, and ends with the next one whole and the rocket on its circle', () => {
    const [first, last] = [journey(0), journey(journeyTime(0) + 0.001)];
    expect([first.behind, first.turned, first.circling, first.there]).toEqual([1, 0, 1, false]);
    expect([last.ahead, last.turned, last.circling, last.there, last.burn, last.speed]).toEqual([1, 1, 1, true, 0, 0]);
  });

  it('never jumps: nothing changes much from one frame to the next', () => {
    for (const passes of [0, 2, 7]) {
      const all = frames(passes);
      for (let i = 1; i < all.length; i++) {
        const [a, b] = [all[i - 1], all[i]];
        expect(Math.abs(Math.log(b.ahead / a.ahead))).toBeLessThan(0.07);
        expect(Math.abs(Math.log(b.behind / a.behind))).toBeLessThan(0.07);
        for (const k of ['turned', 'circling', 'burn', 'speed'] as const) expect(Math.abs(a[k] - b[k])).toBeLessThan(0.06);
      }
    }
  });

  it('only brings the next planet closer', () => {
    const all = frames(2);
    for (let i = 1; i < all.length; i++) expect(all[i].ahead).toBeLessThanOrEqual(all[i - 1].ahead);
  });

  it('can wait for a question once it looks ahead', () => {
    const then = journey(AHEAD, 3);
    expect(then.turned).toBe(1);
    expect(then.circling).toBe(0);
    expect(then.passing.every((p) => p.clear === 0)).toBe(true);
  });

  it('goes past every planet on the way before it arrives', () => {
    expect(journey(journeyTime(3), 3).passing.every((p) => p.near === 0)).toBe(true);
    for (const i of [0, 1, 2]) expect(Math.max(...frames(3).map((m) => m.passing[i].near))).toBeGreaterThan(1.5);
  });
});
