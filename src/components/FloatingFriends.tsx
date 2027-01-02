import type { CSSProperties } from 'react';
import { useApp, useMediaQuery } from '../state/AppContext';
import { Friend } from './Friend';

interface Slot {
  x: number;
  y: number;
  /** Exact place from the top, where a percentage isn't safe; `y` is then only roughly right. */
  top?: string;
}

type Variant = 'roam' | 'home' | 'homeWide' | 'homeLow' | 'edges';

/** In the row kept free for them under the top bar: see `.on-home` in styles.css. */
const row = (x: number, lower = 0): Slot => ({ x, y: 13, top: `calc(var(--friends-row) + ${lower}px)` });

/** Spots around the edges, so friends never sit on top of the main activity. */
const SLOTS: Record<Variant, Slot[]> = {
  roam: [
    { x: 8, y: 22 },
    { x: 91, y: 28 },
    { x: 10, y: 80 },
    { x: 89, y: 78 },
    { x: 50, y: 93 },
  ],
  // The cards fill an upright screen.
  home: [row(9, 5), row(91, 5), row(29.5), row(70.5), row(50, 5)],
  homeWide: [
    { x: 5, y: 22 },
    { x: 95, y: 25 },
    { x: 21, y: 16 },
    { x: 79, y: 16 },
    { x: 4.5, y: 54 },
  ],
  // A phone held sideways.
  homeLow: [
    { x: 5, y: 26 },
    { x: 95, y: 26 },
    { x: 17, y: 25 },
    { x: 83, y: 25 },
    { x: 29, y: 26 },
  ],
  edges: [
    { x: 7, y: 80 },
    { x: 93, y: 76 },
    { x: 8, y: 26 },
    { x: 92, y: 28 },
    { x: 6, y: 53 },
  ],
};

/** The home screen's spots depend on which way up it is. */
export function useFriendSlots(variant: 'roam' | 'home' | 'edges'): Slot[] {
  const wide = useMediaQuery('(orientation: landscape)');
  const low = useMediaQuery('(orientation: landscape) and (max-height: 500px)');
  return SLOTS[variant !== 'home' ? variant : low ? 'homeLow' : wide ? 'homeWide' : 'home'];
}

interface Props {
  variant?: 'roam' | 'home' | 'edges';
  /** Changes on every correct answer; each change makes the friends hop. */
  cheer?: number;
}

/** The child's chosen friends, drifting gently behind the content. */
export function FloatingFriends({ variant = 'roam', cheer = 0 }: Props) {
  const { profile } = useApp();
  const slots = useFriendSlots(variant);
  const friends = profile?.friends ?? [];
  if (friends.length === 0) return null;

  return (
    <div className={`friends-layer ${variant === 'home' ? 'on-home' : variant}`} aria-hidden="true">
      {friends.map((id, i) => {
        const slot = slots[i % slots.length];
        return (
          <div
            key={id}
            className="friend"
            style={
              {
                left: `${slot.x}%`,
                top: slot.top ?? `${slot.y}%`,
                '--dur': `${7 + i * 1.3}s`,
                '--delay': `${-i * 1.7}s`,
                '--hop-delay': `${i * 0.08}s`,
              } as CSSProperties
            }
          >
            <div key={cheer} className={cheer ? 'friend-body hop' : 'friend-body'}>
              <Friend id={id} size="100%" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
