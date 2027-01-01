import type { BuddyId } from './buddies';

/** Songs and parts for Animal Band. The tunes are traditional and free to use. */

export type SongId = 'farm' | 'star' | 'lamb' | 'boat' | 'spider' | 'bridge' | 'sleeping' | 'oldman' | 'jingle';

export interface Note {
  /** In eighth notes from the start. */
  step: number;
  length: number;
  midi: number;
}

export interface Song {
  id: SongId;
  name: string;
  /** Beats a minute. A beat is two eighths, or three in a song that sways. */
  bpm: number;
  /** Eighth notes in a bar: eight, or six for a song that sways. */
  bar: 8 | 6;
  /** Length in eighth notes. */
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

function song(id: SongId, name: string, bpm: number, tune: string, chords: string, bar: Song['bar'] = 8): Song {
  const { notes, steps } = readTune(tune);
  return { id, name, bpm, bar, steps, tune: notes, chords: chords.split(/[\s|]+/).filter(Boolean) as ChordName[] };
}

const FARM = 'G4*2 G4*2 G4*2 D4*2 | E4*2 E4*2 D4*4 | B4*2 B4*2 A4*2 A4*2 | G4*6';
const STAR = 'C4*2 C4*2 G4*2 G4*2 | A4*2 A4*2 G4*4 | F4*2 F4*2 E4*2 E4*2 | D4*2 D4*2 C4*4';
const STAR_MIDDLE = 'G4*2 G4*2 F4*2 F4*2 | E4*2 E4*2 D4*4';

const SPIDER = 'C4*2 C4 C4*2 D4 | E4*3 E4*2 E4 | D4*2 C4 D4*2 E4 | C4*3';
const BRIDGE = 'G4*3 A4 G4*2 F4*2 | E4*2 F4*2 G4*4';
const JINGLE = 'E4*2 E4*2 E4*4 | E4*2 E4*2 E4*4 | E4*2 G4*2 C4*3 D4 | E4*8 | F4*2 F4*2 F4*3 F4 | F4*2 E4*2 E4*2 E4 E4';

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
  song(
    'boat',
    'Row Your Boat',
    92,
    'C4*3 C4*3 | C4*2 D4 E4*3 | E4*2 D4 E4*2 F4 | G4*6 | C5 C5 C5 G4 G4 G4 | E4 E4 E4 C4 C4 C4 | G4*2 F4 E4*2 D4 | C4*5 -',
    'C C | C C | C C | C C | C C | C C | G G | C C',
    6,
  ),
  song(
    'spider',
    'Incy Wincy Spider',
    88,
    `${SPIDER} -*3 | E4*3 E4*2 F4 | G4*5 G4 | F4*2 E4 F4*2 G4 | E4*5 - | C4*3 C4*2 D4 | E4*5 E4 | D4*2 C4 D4*2 E4 | C4*3 -*2 G3 | ${SPIDER} -*2 G3`,
    'C C | C C | G G | C C | C C | C C | G G | C C | C C | C C | G G | C C | C C | C C | G G | C C',
    6,
  ),
  song(
    'bridge',
    'London Bridge',
    112,
    `${BRIDGE} | D4*2 E4*2 F4*4 | E4*2 F4*2 G4*4 | ${BRIDGE} | D4*4 G4*4 | E4*2 C4*4 -*2`,
    'C C | C C | G G | C C | C C | C C | G G | C C',
  ),
  song(
    'sleeping',
    'Are You Sleeping?',
    104,
    'C4*2 D4*2 E4*2 C4*2 | C4*2 D4*2 E4*2 C4*2 | E4*2 F4*2 G4*4 | E4*2 F4*2 G4*4 | G4 A4 G4 F4 E4*2 C4*2 | G4 A4 G4 F4 E4*2 C4*2 | C4*2 G3*2 C4*4 | C4*2 G3*2 C4*4',
    'C C | C C | C C | C C | C C | C C | C C | C C',
  ),
  song(
    'oldman',
    'This Old Man',
    116,
    'G4*2 E4*2 G4*4 | G4*2 E4*2 G4*4 | A4*2 G4*2 F4*2 E4*2 | D4*2 E4*2 F4*2 E4 F4 | G4*2 C4*2 C4 C4 C4*2 | C4 D4 E4 F4 G4*4 | G4*2 D4*2 D4*2 F4*2 | E4*2 D4*2 C4*4',
    'C C | C C | F C | G G | C C | C C | G G | C C',
  ),
  song(
    'jingle',
    'Jingle Bells',
    126,
    `${JINGLE} | E4*2 D4*2 D4*2 E4*2 | D4*4 G4*4 | ${JINGLE} | G4*2 G4*2 F4*2 D4*2 | C4*6 -*2`,
    'C C | C C | C C | C C | F F | C C | D D | G G | C C | C C | C C | C C | F F | C C | G G | C C',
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
