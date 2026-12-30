import { useEffect, type RefObject } from 'react';
import { sfx } from '../lib/sfx';

/** While `calling`, keeps `--mouth` on the element in step with the loudness of the sound. */
export function useMouth(ref: RefObject<HTMLElement>, calling: boolean, id: string | null): void {
  useEffect(() => {
    const el = ref.current;
    if (!calling || !el) return;
    let mouth = 0;
    let frame = requestAnimationFrame(function follow(now) {
      const target = sfx.enabled ? sfx.creatureLevel() : 0.4 + 0.4 * Math.sin(now / 90);
      mouth += (target - mouth) * 0.35;
      el.style.setProperty('--mouth', mouth.toFixed(3));
      frame = requestAnimationFrame(follow);
    });
    return () => {
      cancelAnimationFrame(frame);
      el.style.setProperty('--mouth', '0');
    };
  }, [ref, calling, id]);
}
