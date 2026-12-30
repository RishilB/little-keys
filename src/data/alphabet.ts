import { creatureInfo, type CreatureId, type Habitat, type Movement } from './creatures';

/** Things drawn just for the alphabet. The other letters borrow a creature from Animals & Birds. */
export type ThingId =
  | 'apple'
  | 'ball'
  | 'goat'
  | 'horse'
  | 'icecream'
  | 'juice'
  | 'kite'
  | 'moon'
  | 'nest'
  | 'queen'
  | 'rain'
  | 'sun'
  | 'train'
  | 'umbrella'
  | 'van'
  | 'whale'
  | 'box'
  | 'yoyo'
  | 'zebra';

export type SoundId = CreatureId | ThingId;

/** How a letter's object behaves: like a creature, or `still` / `ride` for things. */
type LetterMovement = Movement | 'still' | 'ride';

export interface LetterWord {
  letter: string;
  /** Lowercase, as it is spoken after "A is for". */
  word: string;
  movement: LetterMovement;
  habitat: Habitat;
  /** The scenery slides past. */
  travels: boolean;
  sound: SoundId;
  /** Exactly one of these says what to draw. */
  creature?: CreatureId;
  thing?: ThingId;
}

function creature(letter: string, id: CreatureId): LetterWord {
  const { label, movement, habitat } = creatureInfo(id);
  return { letter, word: label.toLowerCase(), movement, habitat, travels: movement !== 'sit', sound: id, creature: id };
}

function thing(
  letter: string,
  id: ThingId,
  habitat: Habitat,
  movement: LetterMovement = 'still',
  { word = id as string, sound = id as SoundId, travels = movement !== 'still' } = {},
): LetterWord {
  return { letter, word, movement, habitat, travels, sound, thing: id };
}

export const LETTER_WORDS: LetterWord[] = [
  thing('A', 'apple', 'farm'),
  thing('B', 'ball', 'farm', 'still', { travels: true }),
  creature('C', 'cat'),
  creature('D', 'dog'),
  creature('E', 'elephant'),
  creature('F', 'frog'),
  thing('G', 'goat', 'farm', 'walk'),
  thing('H', 'horse', 'farm', 'walk'),
  thing('I', 'icecream', 'play', 'still', { word: 'ice cream' }),
  thing('J', 'juice', 'play'),
  thing('K', 'kite', 'farm', 'still', { travels: true }),
  creature('L', 'lion'),
  thing('M', 'moon', 'night'),
  thing('N', 'nest', 'farm', 'still', { sound: 'chick' }),
  creature('O', 'owl'),
  creature('P', 'pig'),
  thing('Q', 'queen', 'play'),
  thing('R', 'rain', 'rain'),
  thing('S', 'sun', 'farm'),
  thing('T', 'train', 'farm', 'ride'),
  thing('U', 'umbrella', 'rain'),
  thing('V', 'van', 'farm', 'ride'),
  thing('W', 'whale', 'sea', 'still', { travels: true }),
  thing('X', 'box', 'play'),
  thing('Y', 'yoyo', 'play', 'still', { word: 'yo-yo' }),
  thing('Z', 'zebra', 'savanna', 'walk'),
];

const BY_LETTER = new Map(LETTER_WORDS.map((w) => [w.letter, w]));

export function wordForChar(char: string): LetterWord | undefined {
  return BY_LETTER.get(char.toUpperCase());
}
