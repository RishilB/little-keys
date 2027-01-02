import { describe, expect, it } from 'vitest';
import { CHARACTERS, THEME_FRIENDS, friendsFor } from '../data/friends';
import { THEMES } from '../data/themes';
import { ACTIVITIES, AGE_BANDS, ALL_OPEN, FIRST_GAMES, accessAtNewAge, accessChanges, suggestedFor } from '../data/activities';
import { MAX_CHILDREN, NO_FAMILY, bandForYears, isPin, makeSum, readFamily, withChild, withoutChild, type ChildProfile } from '../lib/family';

const child = (id: string, more: Partial<ChildProfile> = {}): ChildProfile => ({
  id, name: id, age: '2', avatar: 'bear', theme: 'sunshine', friends: [], access: ALL_OPEN, minutes: 0, ...more,
});

describe('family', () => {
  it('carries over the single profile from earlier versions, without gender or exact age', () => {
    const old = { name: ' Aarav ', ageYears: 3, ageMonths: 4, gender: 'boy', avatar: 'bear', theme: 'ocean', friends: ['bear'] };
    const { children, activeId } = readFamily(null, old);
    expect(children).toEqual([{ id: 'child-1', name: 'Aarav', age: '3', avatar: 'bear', theme: 'ocean', friends: ['fish'], access: FIRST_GAMES, minutes: 0 }]);
    expect(activeId).toBe('child-1');
  });
  it('prefers the stored family to an old profile', () => {
    const family = { children: [child('a', { access: suggestedFor('under2') }), child('b')], activeId: 'b', pin: '1234' };
    expect(readFamily(family, { name: 'Old', avatar: 'bear' })).toEqual(family);
  });
  it('survives damaged data', () => {
    expect(readFamily(null, null)).toEqual(NO_FAMILY);
    expect(readFamily({ children: 'x' }, null)).toEqual(NO_FAMILY);
    const mended = readFamily({ children: [null, { name: '' }, { name: 'Zoe', avatar: 'nope', theme: 7, friends: [1], access: { find: 'x', animals: 'hide' } }], activeId: 'gone', pin: 'abcd' }, null);
    expect(mended.children).toHaveLength(1);
    expect(mended.children[0]).toMatchObject({ name: 'Zoe', avatar: 'bear', theme: 'sunshine', friends: [], access: { ...suggestedFor('2'), animals: 'hide' } });
    expect(mended.activeId).toBe(mended.children[0].id);
    expect(mended.pin).toBeNull();
  });
  it('keeps every theme, and falls back to Sunshine for one it does not know', () => {
    const themeOf = (theme: string) => readFamily({ children: [{ ...child('a'), theme }], activeId: 'a' }, null).children[0].theme;
    for (const { id } of THEMES) expect(themeOf(id)).toBe(id);
    expect(themeOf('disco')).toBe('sunshine');
  });
  it('gives every theme enough friends to choose from, and uses every character', () => {
    for (const { id } of THEMES) {
      expect(THEME_FRIENDS[id].length).toBeGreaterThan(5);
      expect(new Set(THEME_FRIENDS[id]).size).toBe(THEME_FRIENDS[id].length);
    }
    const used = new Set<string>(Object.values(THEME_FRIENDS).flat());
    expect(Object.keys(CHARACTERS).filter((c) => !used.has(c))).toEqual([]);
  });
  it('swaps friends that do not belong in the theme, keeping the rest and how many there are', () => {
    expect(friendsFor('sunshine', ['lion', 'owl'])).toEqual(['lion', 'owl']);
    expect(friendsFor('blossom', ['lion', 'owl'])).toEqual(['lion', 'owl']);
    expect(friendsFor('spooky', ['lion', 'bat', 'owl'])).toEqual(['ghost', 'bat', 'pumpkin']);
    expect(friendsFor('dino', ['bear', 'cat', 'fox', 'duck', 'owl', 'frog'])).toHaveLength(5);
    expect(friendsFor('space', ['nobody', 3])).toEqual([]);
  });
  it('sorts years into age bands', () => {
    expect([0, 1, 2, 3, 4, 6].map(bandForYears)).toEqual(['under2', 'under2', '2', '3', '4', '5to6']);
  });

  it('keeps every game an earlier version showed, and moves "4 or more" to 4', () => {
    const { children } = readFamily({ children: [{ ...child('a'), age: '4plus' }, child('b'), child('c', { access: { ...ALL_OPEN, band: 'lock' } })], activeId: 'a' }, null);
    expect(children.map((c) => c.age)).toEqual(['4', '2', '2']);
    expect(children.map((c) => c.access)).toEqual([ALL_OPEN, ALL_OPEN, { ...ALL_OPEN, band: 'lock' }]);
  });

  it('shows a newly added game only to children it suits', () => {
    const { find: _, ...older } = ALL_OPEN;
    const { children } = readFamily({ children: [{ ...child('a'), access: older }, { ...child('b', { age: '3' }), access: older }], activeId: 'a' }, null);
    expect(children.map((c) => c.access.find)).toEqual(['hide', 'show']);
  });
  it('adds, edits and removes children, up to the limit', () => {
    let family = NO_FAMILY;
    for (const id of ['a', 'b', 'c', 'd', 'e']) family = withChild(family, child(id));
    expect(family.children.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(family.children).toHaveLength(MAX_CHILDREN);
    expect(family.activeId).toBe('d');
    family = withChild(family, child('b', { name: 'Bee' }));
    expect(family.children[1].name).toBe('Bee');
    family = withoutChild(family, 'd');
    expect(family.activeId).toBe('a');
    for (const id of ['a', 'b', 'c']) family = withoutChild({ ...family, pin: '1234' }, id);
    expect(family).toEqual(NO_FAMILY);
  });
});

describe('grown-ups check', () => {
  it('asks sums that need a grown-up', () => {
    for (const r of [0, 0.5, 0.999]) {
      const easy = makeSum(false, () => r);
      expect(easy.a * easy.b).toBeGreaterThanOrEqual(12);
      const hard = makeSum(true, () => r);
      expect(hard.a * hard.b).toBeGreaterThanOrEqual(72);
    }
  });
  it('only takes four digits as a PIN', () => {
    expect(['1234', '0000'].every(isPin)).toBe(true);
    expect(['123', '12345', '12a4', ''].some(isPin)).toBe(false);
  });
});

describe('games by age', () => {
  const shown = (age: Parameters<typeof suggestedFor>[0]) => ACTIVITIES.filter((a) => suggestedFor(age)[a.id] === 'show').map((a) => a.id);

  it('gives each age between four and six games', () => {
    expect(shown('under2')).toEqual(['playground', 'animals', 'band', 'bedtime']);
    expect(shown('2')).toEqual(['playground', 'animals', 'wizards', 'band', 'bedtime']);
    for (const { value } of AGE_BANDS) {
      expect(shown(value).length).toBeGreaterThanOrEqual(4);
      expect(shown(value).length).toBeLessThanOrEqual(6);
    }
  });

  it('changes only what a grown-up had left alone', () => {
    const at2 = { ...suggestedFor('2'), band: 'lock' as const, bedtime: 'hide' as const };
    const at3 = accessAtNewAge(at2, '2', '3');
    expect(at3).toEqual({ ...at2, find: 'show' });
    expect(accessChanges(at2, at3)).toEqual({ show: ['Find the Key'], hide: [] });
    // The planets take the keyboard's place, and nothing else moves.
    expect(accessAtNewAge(at3, '3', '4')).toEqual({ ...at3, playground: 'hide', rocket: 'show' });
  });
});
