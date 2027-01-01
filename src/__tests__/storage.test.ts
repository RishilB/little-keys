import { describe, expect, it } from 'vitest';
import { adoptOldNames } from '../lib/storage';

function fakeStore(start: Record<string, string>, full = false) {
  const data = new Map(Object.entries(start));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new Error('full');
      data.set(k, v);
    },
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('moving what was saved under the old name', () => {
  it('moves the family, profile and settings', () => {
    const s = fakeStore({ 'little-keys.family.v1': 'F', 'little-keys.profile.v1': 'P', 'little-keys.settings.v1': 'S' });
    adoptOldNames(s);
    expect(Object.fromEntries(s.data)).toEqual({
      'planet-of-tots.family.v1': 'F',
      'planet-of-tots.profile.v1': 'P',
      'planet-of-tots.settings.v1': 'S',
    });
  });

  it('never replaces something newer', () => {
    const s = fakeStore({ 'little-keys.family.v1': 'old', 'planet-of-tots.family.v1': 'new' });
    adoptOldNames(s);
    expect(Object.fromEntries(s.data)).toEqual({ 'planet-of-tots.family.v1': 'new' });
  });

  it('keeps the old copy when the new one cannot be saved', () => {
    const s = fakeStore({ 'little-keys.family.v1': 'F' }, true);
    adoptOldNames(s);
    expect(Object.fromEntries(s.data)).toEqual({ 'little-keys.family.v1': 'F' });
  });
});
