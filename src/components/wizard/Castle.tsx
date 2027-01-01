import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { SoundId } from '../../data/alphabet';
import { sfx } from '../../lib/sfx';
import { Part, smooth } from '../creature/parts';
import { OWL_PITCH, type OwlNo } from './Owls';
import { LakeMonster } from './Potion';
import { CastleArt, Lake, Mountains, StarField } from './Skyline';
import { Tree } from './Trees';
import { WITCHES } from './Witches';

/** A spooky-but-friendly night. Everything in it answers a tap; anywhere else, magic sparkles follow the finger. */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function Pumpkin({ name, poked }: { name: 'one' | 'two'; poked: number }) {
  return (
    <svg key={poked} className={`pumpkin ${name}${poked ? ' poked' : ''}`} data-spot={`pumpkin-${name}`} viewBox="0 0 160 140">
      <ellipse cx={80} cy={128} rx={74} ry={12} fill="#ff9d3c" opacity={0.28} />
      <path d="M78 30Q72 10 90 6L98 14Q90 18 92 32Z" fill="#4f7a34" />
      <Part d={smooth([[80, 26], [118, 28], [148, 52], [150, 90], [122, 124], [80, 128], [38, 124], [10, 90], [12, 52], [42, 28]])} fill="#ee7d1e">
        <path d="M80 24Q50 70 78 130M80 24Q110 70 82 130M56 24Q16 74 50 130M104 24Q144 74 110 130" stroke="#a34a0c" strokeOpacity={0.6} strokeWidth={4} fill="none" />
      </Part>
      <path className="pumpkin-face" d="M42 62Q54 44 64 66ZM96 66Q106 44 118 62ZM74 80L80 70L86 80ZM36 86Q80 104 124 86Q116 116 92 114L88 106L78 115L70 106L60 113Q42 106 36 86Z" fill="#ffe27a" />
    </svg>
  );
}

const Bat = ({ n }: { n: number }) => (
  <span className="bat" style={v({ '--n': n })}>
    <svg viewBox="-50 -30 100 60">
      <path className="bat-wing" d="M0 -4C-14 -24 -34 -24 -48 -10C-38 -10 -34 -2 -32 8C-24 0 -18 4 -14 12C-10 6 -4 6 0 10Z" fill="#120b28" />
      <path className="bat-wing" d="M0 -4C14 -24 34 -24 48 -10C38 -10 34 -2 32 8C24 0 18 4 14 12C10 6 4 6 0 10Z" fill="#120b28" />
      <path d="M-7 -8L-6 -17L-1 -11H1L6 -17L7 -8Q9 12 0 16Q-9 12 -7 -8Z" fill="#1d1338" />
      <path d="M-3 -4h.1M3 -4h.1" stroke="#ffe27a" strokeWidth={3} strokeLinecap="round" />
    </svg>
  </span>
);

/** A shy, friendly ghost that floats out of the castle and waves. */
const Ghost = () => (
  <svg className="ghost" viewBox="-60 -70 120 150">
    <g className="ghost-wave">
      <path d="M34 -4Q56 -14 54 -34Q44 -30 30 -18Z" fill="#f4f0ff" />
    </g>
    <path d="M0 -62C32 -62 40 -34 40 -4C40 26 44 48 50 66Q38 74 28 60Q18 76 4 62Q-8 78 -20 62Q-32 74 -48 64C-42 46 -40 26 -40 -4C-40 -34 -32 -62 0 -62Z" fill="#f4f0ff" />
    <path d="M-40 -4Q-58 2 -56 20Q-46 16 -36 12Z" fill="#e2dafa" />
    <ellipse cx={-13} cy={-22} rx={6} ry={8.500} fill="#23162b" />
    <ellipse cx={15} cy={-22} rx={6} ry={8.500} fill="#23162b" />
    <path d="M-11 -25h.1M17 -25h.1" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    <path d="M-10 -5Q1 10 12 -5Z" fill="#8a2347" />
    <ellipse cx={-25} cy={-9} rx={6} ry={4} fill="#ff9ec0" opacity={0.7} />
    <ellipse cx={27} cy={-9} rx={6} ry={4} fill="#ff9ec0" opacity={0.7} />
  </svg>
);

const Moon = ({ poked }: { poked: number }) => (
  <svg key={poked} className={`castle-moon${poked ? ' poked' : ''}`} data-spot="moon" viewBox="-60 -60 120 120">
    <circle r={50} fill="#fff0bf" />
    <path d="M-28 -30h.1M30 28h.1" stroke="#e6d08c" strokeWidth={15} strokeLinecap="round" />
    <path d="M22 -36h.1M-34 18h.1" stroke="#e6d08c" strokeWidth={9} strokeLinecap="round" />
    <g className="moon-asleep">
      <path d="M-22 -4Q-14 4 -6 -4M8 -4Q16 4 24 -4M-6 16Q1 21 8 16" stroke="#8a6a2c" strokeWidth={3.500} fill="none" strokeLinecap="round" />
    </g>
    <g className="moon-awake">
      <circle cx={-14} cy={-5} r={6} fill="#5a3f14" />
      <circle cx={16} cy={-5} r={6} fill="#5a3f14" />
      <path d="M-12 -7h.1M18 -7h.1" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M-14 10Q1 32 16 10Z" fill="#8a3a2c" />
    </g>
  </svg>
);

/** In the order of WITCHES. */
type WitchNo = 0 | 1 | 2 | 3 | 4 | 5;
const WITCH_NOS: WitchNo[] = [0, 1, 2, 3, 4, 5];

type Spot = 'moon' | 'castle' | 'tree-left' | 'tree-right' | 'pumpkin-one' | 'pumpkin-two' | `witch-${WitchNo}` | `owl-${OwlNo}` | 'lake';

const SOUNDS: Record<Spot, SoundId> = {
  moon: 'moon',
  castle: 'spellghost',
  'tree-left': 'owl',
  'tree-right': 'owl',
  'pumpkin-one': 'box',
  'pumpkin-two': 'box',
  'witch-0': 'spellcackle',
  'witch-1': 'cacklelow',
  'witch-2': 'cacklelittle',
  'witch-3': 'cacklegranny',
  'witch-4': 'cacklesing',
  'witch-5': 'cacklewhoop',
  'owl-0': 'owl',
  'owl-1': 'owl',
  'owl-2': 'owl',
  'owl-3': 'owl',
  lake: 'spellmonster',
};

/** How far the finger goes between stars, in px, and how long each one lasts. */
const TRAIL_GAP = 20;
const TRAIL_MS = 1100;
const STAR = new Path2D('M0 -1L0.24 -0.24L1 0L0.24 0.24L0 1L-0.24 0.24L-1 0L-0.24 -0.24Z');

interface TrailStar {
  x: number;
  y: number;
  hue: number;
  drift: number;
  born: number;
}

interface Spark {
  id: number;
  x: number;
  y: number;
  sky: boolean;
}

/** `onSound` gets the sound of whatever was tapped and how high to play it, or null for plain sparkles. */
export const Castle = memo(function Castle({ onSound }: { onSound: (sound: SoundId | null, pitch?: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [pokes, setPokes] = useState<Partial<Record<Spot, number>>>({});
  const [ghosts, setGhosts] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const nextId = useRef(0);

  // Now and then the ghost comes out by itself, quietly.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setGhosts((n) => n + 1);
    }, 17000);
    return () => window.clearInterval(timer);
  }, [ghosts]);

  // The monster has a quiet look around too, so a child finds out it is there.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setPokes((p) => ({ ...p, lake: (p.lake ?? 0) + 1 }));
    }, 23000);
    return () => window.clearInterval(timer);
  }, [pokes.lake]);

  // A finger drawn across the scene leaves a trail of stars, all on one canvas so that slow phones keep up.
  const trail = useRef<HTMLCanvasElement>(null);
  const stars = useRef<TrailStar[]>([]);
  const frame = useRef(0);
  const last = useRef<{ pointer: number; x: number; y: number; step: number } | null>(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const paint = (now: number) => {
    const canvas = trail.current;
    const pen = canvas?.getContext('2d');
    if (!canvas || !pen) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    stars.current = stars.current.filter((s) => now - s.born < TRAIL_MS);
    for (const s of stars.current) {
      const age = Math.max(0, (now - s.born) / TRAIL_MS);
      const size = 13 * (age < 0.2 ? 0.5 + age * 4 : 1.3 * (1 - (age - 0.2) * 0.85));
      const turn = age * 2.6;
      pen.setTransform(Math.cos(turn) * size, Math.sin(turn) * size, -Math.sin(turn) * size, Math.cos(turn) * size, s.x + s.drift * age, s.y + 46 * age * age);
      pen.globalAlpha = age < 0.3 ? 1 : 1 - (age - 0.3) / 0.7;
      pen.fillStyle = `hsl(${s.hue}, 95%, 78%)`;
      pen.fill(STAR);
    }
    frame.current = stars.current.length ? requestAnimationFrame(paint) : 0;
  };

  const draw = (e: PointerEvent<HTMLDivElement>) => {
    const from = last.current;
    const canvas = trail.current;
    if (!from || !canvas || e.pointerId !== from.pointer) return;
    // Let go while over a wizard, where this can't see it.
    if (!e.buttons) {
      last.current = null;
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const far = Math.hypot(x - from.x, y - from.y);
    if (far < TRAIL_GAP) return;
    // A quick swipe skips ahead, so fill in the stars between.
    const count = Math.min(16, Math.floor(far / TRAIL_GAP));
    const now = performance.now();
    const calm = document.documentElement.dataset.motion === 'reduced';
    for (let n = 1; n <= count; n++) {
      const step = ++from.step;
      if (calm) continue;
      stars.current.push({ x: from.x + ((x - from.x) * n) / count, y: from.y + ((y - from.y) * n) / count, hue: (step * 23) % 360, drift: ((step * 37) % 40) - 20, born: now });
    }
    from.x = x;
    from.y = y;
    sfx.twinkle(from.step);
    if (frame.current || calm) return;
    if (canvas.width !== Math.round(box.width) || canvas.height !== Math.round(box.height)) {
      canvas.width = Math.round(box.width);
      canvas.height = Math.round(box.height);
    }
    frame.current = requestAnimationFrame(paint);
  };
  const lift = (e: PointerEvent) => {
    if (last.current?.pointer === e.pointerId) last.current = null;
  };

  // Near things shift more than far things as the finger or mouse moves.
  useEffect(() => {
    const look = (e: globalThis.PointerEvent) => {
      // Restyles the whole scene, so not while stars are being drawn.
      if (e.buttons) return;
      root.current?.style.setProperty('--look', (0.5 - e.clientX / window.innerWidth).toFixed(3));
    };
    window.addEventListener('pointermove', look, { passive: true });
    return () => window.removeEventListener('pointermove', look);
  }, []);

  const tap = (e: PointerEvent<HTMLDivElement>) => {
    const spot = (e.target as Element).closest('[data-spot]')?.getAttribute('data-spot') as Spot | null | undefined;
    const box = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - box.top;
    last.current = { pointer: e.pointerId, x: e.clientX - box.left, y, step: 0 };
    const id = nextId.current++;
    setSparks((all) => [...all.slice(-5), { id, x: e.clientX - box.left, y, sky: !spot && y < box.height * 0.5 }]);
    if (spot === 'castle') setGhosts((n) => n + 1);
    else if (spot) setPokes((p) => ({ ...p, [spot]: (p[spot] ?? 0) + 1 }));
    onSound(spot ? SOUNDS[spot] : null, spot?.startsWith('owl-') ? OWL_PITCH[Number(spot.slice(4))] : 1);
  };

  const owlPokes = (no: OwlNo) => pokes[`owl-${no}`] ?? 0;

  return (
    <div className="castle-backdrop" aria-hidden="true" ref={root} onPointerDown={tap} onPointerMove={draw} onPointerUp={lift} onPointerCancel={lift}>
      <StarField />
      <span className="aurora" />
      <span className="castle-stars twinkle" />
      <span className="shooting-star" />
      <Moon poked={pokes.moon ?? 0} />
      <span className="night-cloud" />
      <span className="night-cloud two" />
      <Mountains />
      <Lake />
      <CastleArt />
      {pokes.lake ? (
        <span key={`m${pokes.lake}`} className="monster-path" data-spot="lake">
          <LakeMonster />
          <i className="ripple" />
          <i className="ripple two" />
        </span>
      ) : null}
      {ghosts > 0 && (
        <span key={`g${ghosts}`} className={`ghost-path${ghosts % 2 ? '' : ' other-way'}`}>
          <Ghost />
        </span>
      )}
      {[0, 1].map((n) => (
        <Bat key={n} n={n} />
      ))}
      {WITCH_NOS.map((n) => (
        <span key={n} className={`witch-path w${n}`} data-spot={`witch-${n}`}>
          <span key={pokes[`witch-${n}`] ?? 0} className={`witch-loop${pokes[`witch-${n}`] ? ' poked' : ''}`}>
            {WITCHES[n]}
          </span>
        </span>
      ))}
      <span className="castle-ground" />
      <Tree side="left" poked={pokes['tree-left'] ?? 0} owlPokes={owlPokes} />
      <Tree side="right" poked={pokes['tree-right'] ?? 0} owlPokes={owlPokes} />
      <Pumpkin name="one" poked={pokes['pumpkin-one'] ?? 0} />
      <Pumpkin name="two" poked={pokes['pumpkin-two'] ?? 0} />
      <span className="mist" />
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="wisp" style={v({ '--i': i })} />
      ))}
      <canvas className="star-trail" ref={trail} />
      {sparks.map(({ id, x, y, sky }) => (
        <span key={id} className={`spark${sky ? ' sky' : ''}`} style={{ left: x, top: y }}>
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={v({ '--i': i })} />
          ))}
        </span>
      ))}
    </div>
  );
});
