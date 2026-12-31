import type { BuddyId } from './buddies';

/** Songs and parts for Animal Band. The tunes are traditional and free to use. */

export type SongId = 'farm' | 'star' | 'lamb';

export interface Note {
  /** In eighth notes from the start. */
  step: number;
  length: number;
  midi: number;
}

export interface Song {
  id: SongId;
  name: string;
  bpm: number;
  /** Length in eighth notes, eight to a bar. */
  steps: number;
  tune: Note[];
  /** One chord for each half bar. */
  chords: ChordName[];
}

const CHORDS = {
  C: [48, 52, 55],
  D: [50, 54, 57],
  F: [53, 57, 60],
  G: [55, 59, 62],
};
export type ChordName = keyof typeof CHORDS;
export const chordNotes = (name: ChordName): number[] => CHORDS[name];

const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "G4*2 D4 -*2": a note or a rest, and how many eighths it lasts (one, if left out). */
export function readTune(text: string): { notes: Note[]; steps: number } {
  const notes: Note[] = [];
  let step = 0;
  for (const token of text.split(/[\s|]+/).filter(Boolean)) {
    const [name, times] = token.split('*');
    const length = Number(times ?? 1);
    if (name !== '-') notes.push({ step, length, midi: SEMITONE[name[0]] + 12 * (Number(name[1]) + 1) });
    step += length;
  }
  return { notes, steps: step };
}

function song(id: SongId, name: string, bpm: number, tune: string, chords: string): Song {
  const { notes, steps } = readTune(tune);
  return { id, name, bpm, steps, tune: notes, chords: chords.split(/[\s|]+/).filter(Boolean) as ChordName[] };
}

const FARM = 'G4*2 G4*2 G4*2 D4*2 | E4*2 E4*2 D4*4 | B4*2 B4*2 A4*2 A4*2 | G4*6';
const STAR = 'C4*2 C4*2 G4*2 G4*2 | A4*2 A4*2 G4*4 | F4*2 F4*2 E4*2 E4*2 | D4*2 D4*2 C4*4';
const STAR_MIDDLE = 'G4*2 G4*2 F4*2 F4*2 | E4*2 E4*2 D4*4';

export const SONGS: Song[] = [
  song(
    'farm',
    'Old MacDonald',
    116,
    `${FARM} D4*2 | ${FARM} D4 D4 | G4*2 G4*2 G4*2 D4 D4 | G4*2 G4*2 G4*2 -*2 | G4 G4 G4*2 G4 G4 G4*2 | G4 G4 G4 G4 G4*2 G4*2 | ${FARM} -*2`,
    'G G | C G | G D | G G | G G | C G | G D | G G | G G | G G | G G | G G | G G | C G | G D | G G',
  ),
  song(
    'star',
    'Twinkle Twinkle',
    96,
    `${STAR} | ${STAR_MIDDLE} | ${STAR_MIDDLE} | ${STAR}`,
    'C C | F C | F C | G C | C F | C G | C F | C G | C C | F C | F C | G C',
  ),
  song(
    'lamb',
    "Mary's Lamb",
    108,
    'E4*2 D4*2 C4*2 D4*2 | E4*2 E4*2 E4*4 | D4*2 D4*2 D4*4 | E4*2 G4*2 G4*4 | E4*2 D4*2 C4*2 D4*2 | E4*2 E4*2 E4*2 E4*2 | D4*2 D4*2 E4*2 D4*2 | C4*6 -*2',
    'C C | C C | G G | C C | C C | C C | G G | C C',
  ),
];

/** Who plays what, back row first. */
export const PLAYERS: { id: BuddyId; plays: string }[] = [
  { id: 'dog', plays: 'drums' },
  { id: 'elephant', plays: 'trumpet' },
  { id: 'cow', plays: 'bass' },
  { id: 'cat', plays: 'piano' },
  { id: 'owl', plays: 'flute' },
  { id: 'duck', plays: 'shakers' },
];
