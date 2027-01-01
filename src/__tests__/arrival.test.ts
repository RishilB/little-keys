import { describe, expect, it } from 'vitest';
import { between, filmPose, horizonPose, light, zoom } from '../components/arrival/film';
import { newChild } from '../components/arrival/newChild';
import { TOYS } from '../components/arrival/toys';
import { AGE_BANDS, suggestedFor } from '../data/activities';
import { THEME_FRIENDS } from '../data/friends';
import { THEMES } from '../data/themes';

describe('the opening film', () => {
  const moments = Array.from({ length: 101 }, (_, i) => i / 100);

  it('brings the sun from behind the planet to our side, without ever going back', () => {
    const suns = moments.map((t) => light(t).sun);
    expect(suns[0]).toBeLessThan(-0.9);
    expect(suns[100]).toBeGreaterThan(0.7);
    suns.slice(1).forEach((s, i) => expect(s).toBeGreaterThanOrEqual(suns[i]));
  });

  it('never jumps from one frame to the next', () => {
    moments.slice(1).forEach((t, i) => {
      const [a, b] = [light(moments[i]), light(t)];
      expect(Math.abs(b.sun - a.sun)).toBeLessThan(0.06);
      expect(Math.abs(b.sunAt - a.sunAt)).toBeLessThan(0.06);
      expect(Math.abs(b.blaze - a.blaze)).toBeLessThan(0.1);
      expect(Math.abs(zoom(t) - zoom(moments[i]))).toBeLessThan(0.02);
    });
  });

  it('starts asleep at night and ends wide awake in the morning', () => {
    expect(light(0)).toMatchObject({ dawn: 0, grow: 0, wake: 0 });
    expect(light(1)).toMatchObject({ dawn: 1, grow: 1, wake: 1, blaze: 0 });
    expect(zoom(1)).toBe(1);
  });

  it('moves smoothly from one place to another', () => {
    const [far, near] = [filmPose(390, 844), horizonPose(390, 844)];
    expect(between(far, near, 0)).toEqual(far);
    expect(between(far, near, 1)).toEqual(near);
    expect(between(far, near, 0.5).y).toBeCloseTo((far.y + near.y) / 2);
  });

  it('stands every toy on the ground, and wakes the sunny side first', () => {
    for (const { place, born } of TOYS) {
      expect(Math.hypot(place[12], place[13], place[14])).toBeCloseTo(0.985);
      expect(born).toBeGreaterThanOrEqual(0);
      expect(born).toBeLessThanOrEqual(1);
    }
    const left = TOYS.filter((t) => t.place[12] < -0.5).map((t) => t.born);
    const right = TOYS.filter((t) => t.place[12] > 0.5).map((t) => t.born);
    expect(Math.max(...left)).toBeLessThan(Math.min(...right));
  });
});

describe('a child added in three questions', () => {
  it('gets the games for their age, and friends from their theme', () => {
    for (const { value: age } of AGE_BANDS) {
      for (const { id: theme } of THEMES) {
        const child = newChild('Mia', age, theme);
        expect(child).toMatchObject({ name: 'Mia', age, theme, access: suggestedFor(age), minutes: 0 });
        expect(new Set(child.friends).size).toBe(3);
        child.friends.forEach((f) => expect(THEME_FRIENDS[theme]).toContain(f));
        expect(child.friends).not.toContain(child.avatar);
      }
    }
  });

  it('can have any name', () => {
    for (const name of ['Éloïse', 'आरव', '🌟']) expect(newChild(name, '3', 'ocean').avatar).toBeTruthy();
  });
});
