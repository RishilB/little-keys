import type { FamilySlot } from '../lib/familyVoice';

/** What a family can say in their own voices, and when the app plays it. */
export const FAMILY_LINES: { slot: FamilySlot; name: string; when: string; say: (name: string) => string }[] = [
  { slot: 'hello', name: 'Hello', when: 'When they start playing', say: (n) => `Hi ${n}! Let’s play!` },
  { slot: 'praise', name: 'Well done', when: 'After finding keys, and when the whole band plays', say: (n) => `Well done, ${n}!` },
  { slot: 'last', name: 'One more game', when: 'Two minutes before playtime ends', say: (n) => `One more game, ${n}, then it’s time to rest.` },
  { slot: 'night', name: 'Good night', when: 'At the end of Bedtime, and when playtime ends in the evening', say: (n) => `Good night, ${n}. Sleep tight.` },
];
