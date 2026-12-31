import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Musician } from '../components/buddies/Musician';
import '../components/buddies/band.css';
import { ParentBar } from '../components/ParentBar';
import { PLAYERS, SONGS, type Song, type SongId } from '../data/band';
import type { BuddyId } from '../data/buddies';
import { phrases } from '../data/phrases';
import { useCharInput } from '../hooks/useCharInput';
import { band } from '../lib/music';
import { narrator } from '../lib/narrator';

interface Props {
  inputEnabled: boolean;
  onHome: () => void;
  onOpenSettings: () => void;
}

const LIGHTS = ['#ffd84d', '#ff8fa3', '#7de0c0', '#8fb8ff', '#ffb168', '#c9a2ff'];

const SONG_ART: Record<SongId, JSX.Element> = {
  farm: (
    <>
      <path d="M6 22L20 8L34 22V36H6Z" fill="#e0523f" />
      <path d="M3 23L20 6L37 23" fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M14 36V24H26V36M14 24L26 36M26 24L14 36" fill="#b53a2a" stroke="#fff" strokeWidth={2} />
    </>
  ),
  star: <path d="M20 4L25 15L37 16.5L28 24.5L30.5 36.5L20 30.5L9.5 36.5L12 24.500L3 16.5L15 15Z" fill="#ffd23f" stroke="#e6a817" strokeWidth={2} strokeLinejoin="round" />,
  lamb: (
    <>
      <path d="M13 28V36M27 28V36" stroke="#4a4458" strokeWidth={4} strokeLinecap="round" />
      {[[11, 18], [18, 13], [26, 14], [31, 21], [26, 27], [17, 28], [10, 25], [20, 21]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={7} fill="#fff" stroke="#dfe3ee" strokeWidth={1} />
      ))}
      <circle cx={20} cy={21} r={9} fill="#fff" />
      <ellipse cx={10} cy={18} rx={6} ry={7.5} fill="#4a4458" />
      <circle cx={8.5} cy={17} r={1.4} fill="#fff" />
    </>
  ),
};

export function AnimalBand({ inputEnabled, onHome, onOpenSettings }: Props) {
  const [song, setSong] = useState<Song>(SONGS[0]);
  /** Who is playing, and how far into the beat their dance has to start, in ms. */
  const [playing, setPlaying] = useState<Partial<Record<BuddyId, number>>>({});
  /** Goes up with each song, so every dance starts again with it. */
  const [run, setRun] = useState(0);
  const [lit, setLit] = useState<{ i: number; n: number } | null>(null);
  const cheered = useRef(false);

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    band.load();
    narrator.speak(phrases.bandIntro());
    return () => {
      narrator.cancel();
      band.stop();
    };
  }, []);

  const beat = 60000 / song.bpm;
  const offset = (bpm: number) => (band.start - performance.now()) % (240000 / bpm);

  const toggle = (id: BuddyId) => {
    if (id in playing) {
      band.leave(id);
      const rest = { ...playing };
      delete rest[id];
      setPlaying(rest);
      return;
    }
    if (!cheered.current) narrator.cancel();
    band.join(id);
    if (!Object.keys(playing).length) band.play(song);
    const next = { ...playing, [id]: offset(song.bpm) };
    setPlaying(next);
    if (Object.keys(next).length === PLAYERS.length && !cheered.current) {
      cheered.current = true;
      narrator.speak(phrases.bandTogether());
    }
  };

  const choose = (next: Song) => {
    setSong(next);
    const ids = Object.keys(playing) as BuddyId[];
    if (!ids.length) return;
    band.play(next);
    setPlaying(Object.fromEntries(ids.map((id) => [id, offset(next.bpm)])));
    setRun((n) => n + 1);
  };

  const light = (i: number) => {
    band.bell(i);
    setLit((l) => ({ i, n: (l?.n ?? 0) + 1 }));
  };

  // On a keyboard, each key brings in another animal; once all are playing, the lights ring.
  useCharInput((char) => {
    const waiting = PLAYERS.find(({ id }) => !(id in playing));
    if (waiting) toggle(waiting.id);
    else light(char.toUpperCase().charCodeAt(0) % LIGHTS.length);
  }, inputEnabled);

  const count = Object.keys(playing).length;

  return (
    <div className="screen band-screen">
      <ParentBar title="Animal Band" onHome={onHome} onOpenSettings={onOpenSettings} />
      <main className="stage band-stage" style={{ '--beat': `${beat}ms` } as CSSProperties}>
        <div className={`band-show${count ? ' on' : ''}${count === PLAYERS.length ? ' full' : ''}`}>
          <div className="band-curtain left" aria-hidden="true" />
          <div className="band-curtain right" aria-hidden="true" />
          <div className="band-lights">
            {LIGHTS.map((color, i) => (
              <button
                key={color}
                type="button"
                className="band-light"
                aria-label={`Ring light ${i + 1}`}
                style={{ '--light': color, '--i': i } as CSSProperties}
                onClick={() => light(i)}
              >
                <span key={lit?.i === i ? lit.n : 0} className={lit?.i === i ? 'bulb lit' : 'bulb'} />
              </button>
            ))}
          </div>
          <div className="buddy-grid band-grid">
            {PLAYERS.map(({ id, plays }, i) => {
              const on = id in playing;
              return (
                <button
                  key={`${id}-${run}`}
                  type="button"
                  className={`band-spot${on ? ' playing' : ''}`}
                  aria-pressed={on}
                  aria-label={`${id[0].toUpperCase()}${id.slice(1)}, ${plays}`}
                  style={{ '--at': `${playing[id] ?? 0}ms`, '--i': i } as CSSProperties}
                  onClick={() => toggle(id)}
                >
                  <span className="band-beam" aria-hidden="true" />
                  <Musician id={id} />
                  {on && (
                    <span className="band-notes" aria-hidden="true">
                      <i>♪</i>
                      <i>♫</i>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="band-songs" role="group" aria-label="Choose a song">
          {SONGS.map((s) => (
            <button key={s.id} type="button" className={s.id === song.id ? 'band-song active' : 'band-song'} aria-pressed={s.id === song.id} onClick={() => choose(s)}>
              <svg viewBox="0 0 40 40" aria-hidden="true">
                {SONG_ART[s.id]}
              </svg>
              <span>{s.name}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
