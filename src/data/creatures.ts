export type CreatureId =
  | 'lion'
  | 'dog'
  | 'cat'
  | 'cow'
  | 'sheep'
  | 'pig'
  | 'goat'
  | 'horse'
  | 'elephant'
  | 'zebra'
  | 'frog'
  | 'fish'
  | 'whale'
  | 'duck'
  | 'rooster'
  | 'chick'
  | 'owl'
  | 'parrot'
  | 'crow'
  | 'penguin';

/** How the creature gets around once it is on the stage. */
export type Movement = 'walk' | 'sit' | 'fly' | 'swim' | 'waddle';

export type Habitat = 'farm' | 'savanna' | 'jungle' | 'pond' | 'night' | 'ice' | 'sea' | 'rain' | 'play' | 'underwater';

export interface CreatureInfo {
  id: CreatureId;
  label: string;
  kind: 'animal' | 'bird';
  /** The sound as a word, shown on screen and spoken. */
  says: string;
  /** Spoken instead of "The cow says moo!" when the sound isn't its voice; its mouth stays shut. */
  line?: string;
  movement: Movement;
  habitat: Habitat;
  /** Sticker background. */
  bg: string;
}

export const CREATURES: CreatureInfo[] = [
  { id: 'lion', label: 'Lion', kind: 'animal', says: 'Roar', movement: 'walk', habitat: 'savanna', bg: '#FFE2B3' },
  { id: 'dog', label: 'Dog', kind: 'animal', says: 'Woof woof', movement: 'walk', habitat: 'farm', bg: '#FBE6CF' },
  { id: 'cat', label: 'Cat', kind: 'animal', says: 'Meow', movement: 'walk', habitat: 'farm', bg: '#E6E0FA' },
  { id: 'cow', label: 'Cow', kind: 'animal', says: 'Moo', movement: 'walk', habitat: 'farm', bg: '#DDF0D6' },
  { id: 'sheep', label: 'Sheep', kind: 'animal', says: 'Baa', movement: 'walk', habitat: 'farm', bg: '#D8ECF8' },
  { id: 'pig', label: 'Pig', kind: 'animal', says: 'Oink oink', movement: 'walk', habitat: 'farm', bg: '#FFE3EA' },
  { id: 'goat', label: 'Goat', kind: 'animal', says: 'Ting-a-ling', line: "The goat's bell goes ting-a-ling!", movement: 'walk', habitat: 'farm', bg: '#E4F0D0' },
  { id: 'horse', label: 'Horse', kind: 'animal', says: 'Clip clop', line: 'The horse goes clip clop!', movement: 'walk', habitat: 'farm', bg: '#D6EBF5' },
  { id: 'elephant', label: 'Elephant', kind: 'animal', says: 'Toot', movement: 'walk', habitat: 'savanna', bg: '#E0EAF3' },
  { id: 'zebra', label: 'Zebra', kind: 'animal', says: 'Clip clop', line: 'The zebra goes clip clop!', movement: 'walk', habitat: 'savanna', bg: '#FFE9BF' },
  { id: 'frog', label: 'Frog', kind: 'animal', says: 'Croak croak', movement: 'sit', habitat: 'pond', bg: '#DFF3D0' },
  { id: 'fish', label: 'Fish', kind: 'animal', says: 'Blub blub', movement: 'swim', habitat: 'underwater', bg: '#CDEBF7' },
  { id: 'whale', label: 'Whale', kind: 'animal', says: 'Whoosh', line: 'The whale goes whoosh!', movement: 'swim', habitat: 'sea', bg: '#D3EDF9' },
  { id: 'duck', label: 'Duck', kind: 'bird', says: 'Quack quack', movement: 'swim', habitat: 'pond', bg: '#D9F0F5' },
  { id: 'rooster', label: 'Rooster', kind: 'bird', says: 'Cock-a-doodle-doo', movement: 'walk', habitat: 'farm', bg: '#FFE0D1' },
  { id: 'chick', label: 'Chick', kind: 'bird', says: 'Cheep cheep', movement: 'walk', habitat: 'farm', bg: '#FFF0B8' },
  { id: 'owl', label: 'Owl', kind: 'bird', says: 'Hoo hoo', movement: 'fly', habitat: 'night', bg: '#EFE3D3' },
  { id: 'parrot', label: 'Parrot', kind: 'bird', says: 'Squawk', movement: 'fly', habitat: 'jungle', bg: '#DDF3E4' },
  { id: 'crow', label: 'Crow', kind: 'bird', says: 'Caw caw', movement: 'fly', habitat: 'farm', bg: '#E3E6F2' },
  { id: 'penguin', label: 'Penguin', kind: 'bird', says: 'Honk honk', movement: 'waddle', habitat: 'ice', bg: '#DCE9F7' },
];

export function creatureInfo(id: CreatureId): CreatureInfo {
  return CREATURES.find((c) => c.id === id) ?? CREATURES[0];
}
