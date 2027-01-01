import { SLEEPERS, type SleeperId } from './buddies';
import type { FriendId } from './friends';

/** One evening in Bedtime: three friends to get ready, and one of them who isn't quite done yet. */

export const TOYS = [
  { id: 'teddy', name: 'Teddy' },
  { id: 'rabbit', name: 'Rabbit' },
  { id: 'star', name: 'Star cushion' },
  { id: 'dino', name: 'Dinosaur' },
  { id: 'sheep', name: 'Sheep' },
  { id: 'rocket', name: 'Rocket' },
] as const;
export type ToyId = (typeof TOYS)[number]['id'];

/** Popping back up for one more thing. */
export const ASKS = [
  { id: 'thirsty', says: "I'm thirsty!", give: 'Give a drink of water' },
  { id: 'hug', says: 'One more hug!', give: 'Give a hug' },
  { id: 'sock', says: 'My foot is cold!', give: 'Give a sock' },
  { id: 'story', says: 'One more story!', give: 'Read a story' },
] as const;
export type AskId = (typeof ASKS)[number]['id'];

export const DREAMS: Record<SleeperId, { about: FriendId; says: string }> = {
  dog: { about: 'butterfly', says: 'Dog is dreaming about a butterfly.' },
  cow: { about: 'moon', says: 'Cow is dreaming about the moon.' },
  elephant: { about: 'balloon', says: 'Elephant is dreaming about a balloon.' },
  cat: { about: 'fish', says: 'Cat is dreaming about a fish.' },
  duck: { about: 'rainbow', says: 'Duck is dreaming about a rainbow.' },
  pip: { about: 'unicorn', says: 'Pip is dreaming about a unicorn.' },
};

export const GUESTS = 3;

export interface Night {
  guests: SleeperId[];
  /** Three toys for each guest to choose from. */
  toys: ToyId[][];
  ask: AskId;
  /** Which guest pops back up. */
  asker: number;
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Whoever came last night stays home tonight, and nobody asks for the same thing twice running. */
export function planNight(last: Partial<Night> | null, random: () => number = Math.random): Night {
  const before: readonly string[] = Array.isArray(last?.guests) ? last.guests : [];
  const order = shuffled(SLEEPERS.map((s) => s.id), random);
  const guests = [...order.filter((id) => !before.includes(id)), ...order.filter((id) => before.includes(id))].slice(0, GUESTS);
  return {
    guests,
    toys: guests.map(() => shuffled(TOYS.map((t) => t.id), random).slice(0, 3)),
    ask: shuffled(ASKS.map((a) => a.id).filter((id) => id !== last?.ask), random)[0],
    asker: Math.floor(random() * GUESTS),
  };
}
