import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MOST_VISITS, tips } from '../lib/tips';

describe('the tip for grown-ups', () => {
  let kept: Record<string, string>;
  beforeEach(() => {
    kept = {};
    vi.stubGlobal('window', { localStorage: { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => void (kept[k] = v) } });
  });

  it('comes back for a few visits if nobody answers it, then stops', () => {
    for (let i = 0; i < MOST_VISITS; i++) {
      expect(tips.due()).toBe(true);
      tips.shown();
    }
    expect(tips.due()).toBe(false);
  });

  it('never comes back once a grown-up has answered it', () => {
    tips.done();
    expect(tips.due()).toBe(false);
  });

  it('copes with something odd in storage', () => {
    kept['planet-of-tots.tips.v1'] = '{"grownUps":"lots"}';
    expect(tips.due()).toBe(true);
  });
});
