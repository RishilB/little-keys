import { describe, expect, it } from 'vitest';
import { ACTIVITIES } from '../data/activities';
import { LETTER_WORDS } from '../data/alphabet';
import { ideasFor } from '../data/ideas';
import { dayKey, lastDays } from '../lib/day';
import { Diary, weekOf } from '../lib/diary';
import { tidy } from '../lib/familyVoice';
import { PlayTime } from '../lib/playTime';

const mia = { id: 'a', minutes: 10 as const };

describe('playtime', () => {
  it('counts down, warns once, and starts afresh the next day', () => {
    const p = new PlayTime(null, () => {});
    expect(p.left(mia, 'mon')).toBe(600);
    expect(p.nudge(mia, 'mon')).toBe(false);
    p.spend(mia, 485, 'mon');
    expect(p.nudge(mia, 'mon')).toBe(true);
    expect(p.nudge(mia, 'mon')).toBe(false);
    expect(p.spend(mia, 120, 'mon')).toBe(-5);
    expect(p.left(mia, 'tue')).toBe(600);
    expect(p.left({ ...mia, minutes: 0 }, 'mon')).toBeNull();
  });

  it('lets a grown-up give more, with a new warning, or lift the limit for the day', () => {
    const p = new PlayTime(null, () => {});
    p.spend(mia, 700, 'mon');
    p.give('a', 5, 'mon');
    expect(p.left(mia, 'mon')).toBe(300);
    p.spend(mia, 200, 'mon');
    expect(p.nudge(mia, 'mon')).toBe(true);
    p.give('a', null, 'mon');
    expect(p.left(mia, 'mon')).toBeNull();
    expect(p.spend(mia, 50, 'mon')).toBeNull();
    expect(p.left(mia, 'tue')).toBe(600);
  });

  it('is remembered, and survives nonsense in storage', () => {
    let saved = {};
    new PlayTime(null, (d) => (saved = JSON.parse(JSON.stringify(d)))).spend(mia, 60, 'mon');
    expect(new PlayTime(saved, () => {}).left(mia, 'mon')).toBe(540);
    expect(new PlayTime({ a: { day: 'mon' } } as never, () => {}).left(mia, 'mon')).toBe(600);
  });
});

describe('diary', () => {
  const today = new Date(2027, 2, 2);

  it('adds up a week, and leaves older days out', () => {
    const d = new Diary(null, () => {});
    d.child = 'a';
    d.played('band', 300, '2027-03-02');
    d.played('home', 30, '2027-03-02');
    d.played('animals', 600, '2027-02-24');
    d.played('wizards', 900, '2027-02-20');
    ['D', 'D', 'B', '3', 'cow'].forEach((k) => d.meet(k, true, '2027-03-02'));
    d.meet('Q', false, '2027-03-02');
    const week = weekOf(d.read('a'), today);
    expect(week.minutes).toBe(16);
    expect(week.days.map((x) => x.minutes)).toEqual([10, 0, 0, 0, 0, 0, 6]);
    expect(week.games.map((g) => g.id)).toEqual(['animals', 'band']);
    expect(week).toMatchObject({ letter: 'D', number: '3', creature: 'cow' });
    expect(d.read('a').met).toContain('Q');
    expect(ideasFor('Mia', week).map((i) => i.why)).toEqual(['Mia keeps pressing D.', 'Mia likes the cow.', 'Mia keeps pressing 3.', 'Mia enjoys Animals & Birds.']);
    d.forget('a');
    expect(weekOf(d.read('a'), today).minutes).toBe(0);
    expect(ideasFor('Mia', weekOf(d.read('a'), today))).toEqual([]);
  });

  it('keeps children apart, writes nothing for nobody, and drops old days', () => {
    const d = new Diary(null, () => {});
    d.meet('A');
    d.child = 'a';
    for (let i = 1; i <= 20; i++) d.played('band', 60, `2027-01-${String(i).padStart(2, '0')}`);
    expect(Object.keys(d.read('a').days)).toHaveLength(14);
    expect(d.read('b').met).toEqual([]);
    d.flush();
  });

  it('has an idea for every letter, number and game', () => {
    const empty = { days: [], minutes: 1, games: [], letter: null, number: null, creature: null };
    for (const { letter } of LETTER_WORDS) expect(ideasFor('Mia', { ...empty, letter })[0].idea).toBeTruthy();
    for (const number of '0123456789') expect(ideasFor('Mia', { ...empty, number })[0].idea).toBeTruthy();
    for (const a of ACTIVITIES) expect(ideasFor('Mia', { ...empty, games: [{ ...a, minutes: 1 }] })[0].idea).toBeTruthy();
    expect(ideasFor('Mia', { ...empty, creature: 'owl' })[0].idea).toContain('an owl');
  });

  it('counts back over the end of a month', () => {
    expect(lastDays(3, today).map(dayKey)).toEqual(['2027-02-28', '2027-03-01', '2027-03-02']);
  });
});

describe('family recordings', () => {
  const rate = 8000;
  const sound = (quiet: number, loud: number, after: number, level: number) =>
    Float32Array.from({ length: (quiet + loud + after) * rate }, (_, i) => (i >= quiet * rate && i < (quiet + loud) * rate ? Math.sin(i * 0.3) * level : 0));

  it('cuts off the silence and makes a quiet voice louder', () => {
    const clip = tidy(sound(1, 1, 2, 0.03), rate)!;
    expect(clip.samples.length / rate).toBeCloseTo(1.26, 1);
    expect(Math.max(...clip.samples)).toBeGreaterThan(0.2);
    expect(Math.max(...tidy(sound(0, 1, 0, 1), rate)!.samples)).toBeLessThan(0.96);
  });

  it('refuses silence and a single bump', () => {
    expect(tidy(new Float32Array(rate), rate)).toBeNull();
    expect(tidy(sound(1, 0.05, 1, 0.8), rate)).toBeNull();
  });
});
