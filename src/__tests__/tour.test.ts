import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_OPEN, suggestedFor } from '../data/activities';
import { tourFor } from '../data/tour';
import { placeBubble, type Box } from '../lib/placeBubble';
import { MOST_VISITS, tips } from '../lib/tips';

describe('the steps of the tour', () => {
  it('starts and ends with a few words, and shows every game and the main pages between', () => {
    const steps = tourFor({ name: 'Mia', access: ALL_OPEN }, false);
    expect(steps).toHaveLength(13);
    expect([steps[0].show, steps[12].show]).toEqual([[], []]);
    expect(steps.flatMap((s) => s.show).filter((s) => s.startsWith('.activity-card'))).toHaveLength(7);
    expect(steps.flatMap((s) => s.page ?? [])).toEqual(['menu', 'games', 'playtime', 'voices', 'children', 'menu']);
  });

  it('leaves out games this child does not have', () => {
    const steps = tourFor({ name: 'Leo', access: suggestedFor('under2') }, true);
    const lit = steps.flatMap((s) => s.show).join();
    expect(lit).not.toContain('.find');
    expect(lit).not.toContain('.wizards');
    expect(steps.find((s) => s.id === 'games-1')?.title).toBe('Keyboard Playground');
    expect(lit).not.toContain('install');
    const none = tourFor({ name: 'Leo', access: { ...ALL_OPEN, animals: 'hide', band: 'hide' } }, true);
    expect(none.map((s) => s.id)).not.toContain('games-2');
  });
});

describe('where its words go', () => {
  const size = { w: 370, h: 200 };
  const phone = { w: 390, h: 844 };
  const hits = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  it('keeps clear of what it points at, and on the screen', () => {
    for (const y of [10, 200, 330, 600, 760]) {
      const hole = { x: 20, y, w: 350, h: 70 };
      const at = placeBubble([hole], size, phone);
      expect(hits({ ...at, ...size }, hole)).toBe(false);
      expect(at.x >= 0 && at.y >= 0 && at.x + size.w <= phone.w && at.y + size.h <= phone.h).toBe(true);
    }
  });

  it('goes beside something tall, and in the middle with nothing to show', () => {
    const tall = { x: 20, y: 60, w: 300, h: 320 };
    const at = placeBubble([tall], size, { w: 844, h: 390 });
    expect(hits({ ...at, ...size }, tall)).toBe(false);
    expect(placeBubble([], size, phone)).toEqual({ x: 10, y: 322 });
  });
});

describe('who sees it', () => {
  beforeEach(() => {
    const kept: Record<string, string> = {};
    vi.stubGlobal('window', { localStorage: { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => void (kept[k] = v) } });
  });

  it('a new family, once, and not one that was here before', () => {
    expect(tips.tourDue()).toBe(false);
    tips.newFamily();
    expect(tips.tourDue()).toBe(true);
    tips.shown();
    expect(tips.tourDue()).toBe(true);
    tips.tourDone();
    tips.newFamily();
    expect(tips.tourDue()).toBe(false);
  });

  it('does not use up the tip about the button', () => {
    tips.newFamily();
    tips.tourDone();
    expect(tips.due()).toBe(true);
    for (let i = 0; i < MOST_VISITS; i++) tips.shown();
    expect(tips.due()).toBe(false);
  });
});
