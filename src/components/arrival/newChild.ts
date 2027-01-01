import { suggestedFor, type AgeBand } from '../../data/activities';
import { AVATARS } from '../../data/avatars';
import { THEME_FRIENDS } from '../../data/friends';
import type { ThemeId } from '../../data/themes';
import type { ChildProfile } from '../../lib/family';

const FRIENDS = 3;

/** Everything we didn't ask: a picture and some friends, which a grown-up can change later. */
export function newChild(name: string, age: AgeBand, theme: ThemeId, now = Date.now()): ChildProfile {
  const letters = [...name].reduce((sum, c) => sum + c.codePointAt(0)!, 0);
  const avatar = AVATARS[letters % AVATARS.length].id;
  return {
    id: `child-${now.toString(36)}`,
    name,
    age,
    avatar,
    theme,
    friends: THEME_FRIENDS[theme].filter((f) => f !== avatar).slice(0, FRIENDS),
    access: suggestedFor(age),
    minutes: 0,
  };
}
