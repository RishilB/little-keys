import { describe, expect, it } from 'vitest';
import { ALL_OPEN, SUGGESTED } from '../data/activities';
import { MAX_CHILDREN, NO_FAMILY, bandForYears, isPin, makeSum, readFamily, withChild, withoutChild, type ChildProfile } from '../lib/family';

const child = (id: string, more: Partial<ChildProfile> = {}): ChildProfile => ({
  id, name: id, age: '2', avatar: 'bear', theme: 'sunshine', friends: [], access: ALL_OPEN, ...more,
});

describe('family', () => {
  it('carries over the single profile from earlier versions, without gender or exact age', () => {
    const old = { name: ' Aarav ', ageYears: 3, ageMonths: 4, gender: 'boy', avatar: 'bear', theme: 'ocean', friends: ['bear'] };
    const { children, activeId } = readFamily(null, old);
    expect(children).toEqual([{ id: 'child-1', name: 'Aarav', age: '3', avatar: 'bear', theme: 'ocean', friends: ['bear'], access: ALL_OPEN }]);
    expect(activeId).toBe('child-1');
  });
  it('prefers the stored family to an old profile', () => {
    const family = { children: [child('a', { access: SUGGESTED.under2 }), child('b')], activeId: 'b', pin: '1234' };
    expect(readFamily(family, { name: 'Old', avatar: 'bear' })).toEqual(family);
  });
  it('survives damaged data', () => {
    expect(readFamily(null, null)).toEqual(NO_FAMILY);
    expect(readFamily({ children: 'x' }, null)).toEqual(NO_FAMILY);
    const mended = readFamily({ children: [null, { name: '' }, { name: 'Zoe', avatar: 'nope', theme: 7, friends: [1], access: { find: 'x', animals: 'hide' } }], activeId: 'gone', pin: 'abcd' }, null);
    expect(mended.children).toHaveLength(1);
    expect(mended.children[0]).toMatchObject({ name: 'Zoe', avatar: 'bear', theme: 'sunshine', friends: [], access: { ...ALL_OPEN, animals: 'hide' } });
    expect(mended.activeId).toBe(mended.children[0].id);
    expect(mended.pin).toBeNull();
  });
  it('sorts years into age bands', () => {
    expect([0, 1, 2, 3, 4, 6].map(bandForYears)).toEqual(['under2', 'under2', '2', '3', '4plus', '4plus']);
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
