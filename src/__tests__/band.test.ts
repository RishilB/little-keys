import { describe, expect, it } from 'vitest';
import { PLAYERS, SONGS, chordNotes, readTune } from '../data/band';
import { allLines } from '../data/phrases';

describe('songs', () => {
  it('reads notes, lengths and rests', () => {
    expect(readTune('C4*2 -*2 | A4')).toEqual({ steps: 5, notes: [{ step: 0, length: 2, midi: 60 }, { step: 4, length: 1, midi: 69 }] });
  });
  it.each(SONGS)('$name fills whole bars, with a chord for each half', (song) => {
    const half = song.bar / 2;
    expect(song.steps % song.bar).toBe(0);
    expect(song.chords).toHaveLength(song.steps / half);
    expect(song.chords.every((c) => chordNotes(c)?.length === 3)).toBe(true);
    // The trumpet always has a note of the chord to play under the tune.
    for (const n of song.tune) expect(Math.min(...chordNotes(song.chords[Math.floor(n.step / half)]))).toBeLessThan(n.midi - 2);
  });
  it('starts every bar on a note, and has its own name for each song', () => {
    for (const s of SONGS) for (let bar = 0; bar < s.steps; bar += s.bar) expect(s.tune.some((n) => n.step === bar), `${s.name} ${bar / s.bar + 1}`).toBe(true);
    expect(new Set(SONGS.flatMap((s) => [s.id, s.name])).size).toBe(SONGS.length * 2);
  });
  it('has six different players', () => {
    expect(new Set(PLAYERS.map((p) => p.id)).size).toBe(6);
  });
});

it('gives every spoken line its own id', () => {
  const ids = allLines().map((l) => l.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toEqual(expect.arrayContaining(['band-intro', 'band-together', 'bedtime-intro', 'night-pip', 'all-asleep']));
});
