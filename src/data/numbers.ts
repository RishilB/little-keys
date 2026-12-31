import type { SoundId, ThingId } from './alphabet';
import type { CreatureId, Habitat, Movement } from './creatures';

/** Things drawn just for counting. */
export type CountThingId = 'emptynest' | 'fish' | 'star' | Extract<ThingId, 'apple' | 'ball'>;

export interface NumberScene {
  char: string;
  count: number;
  /** What there are that many of, as spoken: "three ducks". */
  noun: string;
  habitat: Habitat;
  /** The scenery slides past. */
  travels?: boolean;
  /** How each one arrives. */
  arrives: 'walk' | 'fly' | 'hop' | 'drop' | 'swim' | 'shine';
  /** Rows of objects, as [columns, rows], on squarish and on wide screens. */
  grid: [number, number];
  wideGrid: [number, number];
  /** Exactly one of these says what to draw. */
  creature?: { id: CreatureId; movement: Movement };
  thing?: CountThingId;
  /** One call after counting, for those that have a voice. */
  sound?: SoundId;
}

export const NUMBER_SCENES: NumberScene[] = [
  { char: '0', count: 0, noun: 'birds', habitat: 'farm', arrives: 'shine', grid: [1, 1], wideGrid: [1, 1], thing: 'emptynest' },
  {
    char: '1', count: 1, noun: 'elephant', habitat: 'savanna', travels: true, arrives: 'walk', grid: [1, 1], wideGrid: [1, 1],
    creature: { id: 'elephant', movement: 'walk' }, sound: 'elephant',
  },
  {
    char: '2', count: 2, noun: 'owls', habitat: 'night', travels: true, arrives: 'fly', grid: [2, 1], wideGrid: [2, 1],
    creature: { id: 'owl', movement: 'fly' }, sound: 'owl',
  },
  { char: '3', count: 3, noun: 'ducks', habitat: 'pond', arrives: 'hop', grid: [2, 2], wideGrid: [3, 1], creature: { id: 'duck', movement: 'swim' }, sound: 'duck' },
  { char: '4', count: 4, noun: 'frogs', habitat: 'pond', arrives: 'hop', grid: [2, 2], wideGrid: [2, 2], creature: { id: 'frog', movement: 'sit' }, sound: 'frog' },
  { char: '5', count: 5, noun: 'apples', habitat: 'farm', arrives: 'drop', grid: [3, 2], wideGrid: [3, 2], thing: 'apple' },
  { char: '6', count: 6, noun: 'balls', habitat: 'farm', arrives: 'drop', grid: [3, 2], wideGrid: [3, 2], thing: 'ball' },
  { char: '7', count: 7, noun: 'chicks', habitat: 'farm', arrives: 'walk', grid: [3, 3], wideGrid: [4, 2], creature: { id: 'chick', movement: 'walk' }, sound: 'chick' },
  { char: '8', count: 8, noun: 'fish', habitat: 'underwater', arrives: 'swim', grid: [3, 3], wideGrid: [4, 2], thing: 'fish' },
  { char: '9', count: 9, noun: 'stars', habitat: 'night', arrives: 'shine', grid: [3, 3], wideGrid: [5, 2], thing: 'star' },
];

export function sceneForChar(char: string): NumberScene | undefined {
  return NUMBER_SCENES.find((s) => s.char === char);
}
