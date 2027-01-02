import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Musician } from '../components/buddies/Musician';
import '../components/buddies/band.css';
import { ParentBar } from '../components/ParentBar';
import { usePhoneBar } from '../components/Sky';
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
  boat: (
    <>
      <path d="M3 32Q8 28 13 32T23 32T33 32T38 31" stroke="#7cc4f5" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d="M19 5V21" stroke="#8a5a34" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M21 5L33 19H21Z" fill="#fff" />
      <path d="M17 8L8 19H17Z" fill="#ffd23f" />
      <path d="M4 21H36L31 30H9Z" fill="#e0523f" />
    </>
  ),
  spider: (
    <>
      <path d="M20 2V14" stroke="#fff" strokeWidth={1.5} />
      <path d="M12 20L4 14M11 24L3 24M13 28L6 34M28 20L36 14M29 24L37 24M27 28L34 34" stroke="#b79be8" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={20} cy={24} r={11} fill="#8f6fd6" />
      <circle cx={16} cy={22} r={3.6} fill="#fff" />
      <circle cx={24} cy={22} r={3.6} fill="#fff" />
      <circle cx={16.5} cy={22.5} r={1.8} fill="#2f2a3a" />
      <circle cx={23.5} cy={22.5} r={1.8} fill="#2f2a3a" />
      <path d="M16 28.5Q20 31.5 24 28.5" stroke="#2f2a3a" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </>
  ),
  bridge: (
    <>
      <path d="M3 34H37" stroke="#7cc4f5" strokeWidth={4} strokeLinecap="round" />
      <path d="M2 17Q7 20 11 12M29 12Q33 20 38 17M15 13H25" stroke="#8fd0f0" strokeWidth={2} fill="none" />
      <path d="M2 25H38" stroke="#f2b84b" strokeWidth={4} />
      <path d="M8 33V13L11.5 5L15 13V33ZM25 33V13L28.5 5L32 13V33Z" fill="#d9c7a3" />
      <path d="M10 17H13V21H10ZM27 17H30V21H27Z" fill="#6d5a8c" />
    </>
  ),
  sleeping: (
    <>
      <path d="M20 6Q31 7 31 20Q31 27 35 30H5Q9 27 9 20Q9 7 20 6Z" fill="#ffc63d" />
      <circle cx={20} cy={5.5} r={2.5} fill="#e6a817" />
      <circle cx={20} cy={32.5} r={3.5} fill="#e6a817" />
      <path d="M13 18Q15.5 20.5 18 18M22 18Q24.5 20.5 27 18M18 24Q20 25.5 22 24" stroke="#6b4a10" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </>
  ),
  oldman: (
    <>
      <circle cx={20} cy={20} r={12} fill="#f6c9a0" />
      <path d="M8 21Q8 37 20 37Q32 37 32 21Q28 27 20 25Q12 27 8 21Z" fill="#fff" />
      <path d="M7 14Q8 4 20 4Q32 4 33 14Z" fill="#4f8fe0" />
      <path d="M5 14.500H35" stroke="#2f6cc0" strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={15.5} cy={19.5} r={1.7} fill="#2f2a3a" />
      <circle cx={24.5} cy={19.5} r={1.7} fill="#2f2a3a" />
      <path d="M17 28.5Q20 31 23 28.5" stroke="#d2605a" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  jingle: (
    <>
      <path d="M20 9Q11 1 7 8Q9 14 20 9Q31 1 33 8Q31 14 20 9Z" fill="#e0523f" />
      <circle cx={20} cy={23} r={13} fill="#ffd23f" />
      <path d="M7.5 21H32.5" stroke="#e6a817" strokeWidth={2.5} />
      <circle cx={20} cy={27} r={2.8} fill="#6b4a10" />
      <path d="M20 28V35.5" stroke="#6b4a10" strokeWidth={2.2} />
    </>
  ),
};

const SongArt = ({ id }: { id: SongId }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    {SONG_ART[id]}
  </svg>
);

export function AnimalBand({ inputEnabled, onHome, onOpenSettings }: Props) {
  const [song, setSong] = useState<Song>(SONGS[0]);
  /** Who is playing, and how far into the beat their dance has to start, in ms. */
  const [playing, setPlaying] = useState<Partial<Record<BuddyId, number>>>({});
  /** Goes up with each song, so every dance starts again with it. */
  const [run, setRun] = useState(0);
  const [lit, setLit] = useState<{ i: number; n: number } | null>(null);
  const cheered = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    band.load();
    narrator.speak(phrases.bandIntro());
    return () => {
      narrator.cancel();
      band.stop();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const away = (e: PointerEvent) => {
      if (!picker.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', escape);
    };
  }, [menuOpen]);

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
    setMenuOpen(false);
    const ids = Object.keys(playing) as BuddyId[];
    if (!ids.length) {
      // Nobody is playing yet: the owl's flute has the tune, so the song can be heard.
      narrator.cancel();
      band.join('owl');
      ids.push('owl');
    }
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

  usePhoneBar('#3a1c58');

  return (
    <div className="screen full-scene band-screen">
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
        <div className="band-songs" ref={picker}>
          {menuOpen && (
            <div className="song-menu" role="listbox" aria-label="Songs">
              {SONGS.map((s) => (
                <button key={s.id} type="button" role="option" aria-selected={s.id === song.id} className="song-option" onClick={() => choose(s)}>
                  <SongArt id={s.id} />
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className="song-select"
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            aria-label={`Choose a song. Now: ${song.name}`}
            onClick={(e) => {
              e.currentTarget.blur();
              setMenuOpen((open) => !open);
            }}
          >
            <SongArt id={song.id} />
            <span>{song.name}</span>
            <svg viewBox="0 0 20 20" className={`song-chevron${menuOpen ? ' open' : ''}`} aria-hidden="true">
              <path d="M4 13L10 7L16 13" stroke="currentColor" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </main>
    </div>
  );
}
