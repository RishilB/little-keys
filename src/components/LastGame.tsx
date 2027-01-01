import { useEffect, useRef } from 'react';
import { friendsFor, type FriendId } from '../data/friends';
import { phrases } from '../data/phrases';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';
import { Asleep } from './Avatar';
import { Friend } from './Friend';
import './playtime.css';

const SHOW_MS = 7500;
const GIVE_UP_MS = 25000;

/** Whoever floats around for this child, or the theme's first when none were picked. */
export function useSleepyFriends(): FriendId[] {
  const { profile } = useApp();
  const theme = profile?.theme ?? 'sunshine';
  return profile?.friends.length ? profile.friends : friendsFor(theme, []).length ? friendsFor(theme, []) : ['bear', 'bunny', 'cat'];
}

/** A yawning friend peeks in: "One more game, then it's time to rest." */
export function LastGame({ onDone }: { onDone: () => void }) {
  const [friend] = useSleepyFriends();
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let heard = false;
    let hide = window.setTimeout(() => done.current(), GIVE_UP_MS);
    sfx.yawn(1.1);
    // Never over the game's own voice, as some games wait for it to finish. Cut off by a tap, it tries once more.
    let tries = 0;
    const timer = window.setInterval(() => {
      if (heard || narrator.isSpeaking()) return;
      if (++tries > 2) {
        window.clearInterval(timer);
        done.current();
        return;
      }
      narrator.speak(phrases.lastGame(), {
        onEnd: () => {
          heard = true;
          window.clearTimeout(hide);
          hide = window.setTimeout(() => done.current(), SHOW_MS / 3);
        },
      });
    }, 1200);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(hide);
    };
  }, []);

  return (
    <div className="last-game" role="status">
      <span className="last-game-friend" aria-hidden="true">
        <Asleep.Provider value>
          <Friend id={friend} size="100%" />
        </Asleep.Provider>
        <i>z</i>
        <i>z</i>
      </span>
      <span>One more game!</span>
    </div>
  );
}
