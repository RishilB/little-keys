import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { SoundId } from '../../data/alphabet';
import { Part, smooth } from '../creature/parts';
import { CastleArt, Lake, Mountains, StarField, Witch } from './Skyline';

/** A spooky-but-friendly night. Everything in it answers a tap; anywhere else, magic sparkles follow the finger. */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

function Lantern({ x, y, len, i }: { x: number; y: number; len: number; i: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="lantern" style={v({ '--i': i })}>
        <path d={`M0 0V${len}`} stroke="#0f0a20" strokeWidth={2.500} />
        <g transform={`translate(0 ${len})`}>
          <circle cy={18} r={38} fill="url(#lantern-glow)" />
          <path d="M-8 4H8L12 10V28L8 34H-8L-12 28V10Z" fill="#ffd56b" />
          <path d="M0 28Q-7 20 0 11Q7 20 0 28Z" fill="#ff8a2b" />
          <path d="M-10 4H10L5 -4H-5ZM-10 34H10M-12 10V28M12 10V28M0 4V34" stroke="#0f0a20" strokeWidth={3} fill="#0f0a20" fillOpacity={0} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
}

/** Peeks out of the hollow, seen from the front. */
const Owl = () => (
  <g transform="translate(68 270)">
    <Part d={smooth([[-19, -12], [-22, -32], [-10, -26], [0, -28], [10, -26], [22, -32], [19, -12], [22, 14], [12, 34], [-12, 34], [-22, 14]])} fill="#a9764a">
      <path d="M-9 8q4 5 8 0M1 8q4 5 8 0M-4 16q4 5 8 0M-12 16q4 5 8 0M4 16q4 5 8 0" stroke="#5f3b1e" strokeWidth={2} fill="none" />
    </Part>
    <circle cx={-9} cy={-10} r={9.500} fill="#fff3d6" />
    <circle cx={9} cy={-10} r={9.500} fill="#fff3d6" />
    <circle cx={-8} cy={-10} r={5} fill="#23162b" />
    <circle cx={8} cy={-10} r={5} fill="#23162b" />
    <circle cx={-6.500} cy={-12} r={1.700} fill="#fff" />
    <circle cx={9.500} cy={-12} r={1.700} fill="#fff" />
    <path d="M-4 -4H4L0 5Z" fill="#ff9d3c" />
  </g>
);

/** A bare, twisty tree with something watching from its hollow. */
function Tree({ side, poked }: { side: 'left' | 'right'; poked: number }) {
  return (
    <svg className={`spooky-tree ${side}`} data-spot={`tree-${side}`} viewBox="0 0 260 440" preserveAspectRatio="xMidYMax meet">
      <defs>
        <radialGradient id="lantern-glow">
          <stop offset="0" stopColor="#ffc34d" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffc34d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M28 440C52 390 44 330 36 280C28 220 30 180 14 120L28 116C34 146 44 164 54 176C58 130 48 90 62 40L72 44C66 90 76 128 74 168C100 146 128 140 150 112C164 96 170 78 190 66L194 74C180 90 176 108 164 124C190 122 210 130 238 122L238 131C206 142 178 138 150 144C122 164 98 184 92 214C86 270 92 330 108 372C116 398 130 420 152 440Z"
        fill="#140d2a"
      />
      <path d="M60 230C62 280 68 330 72 420M48 300C54 340 60 380 58 430" stroke="#2c2050" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={68} cy={272} rx={19} ry={25} fill="#05030d" />
      <clipPath id={`hollow-${side}`}>
        <path d="M-20 180H160V272A24 27 0 0 1 49 272H-20Z" />
      </clipPath>
      {poked ? (
        <g clipPath={`url(#hollow-${side})`}>
          <g key={poked} className="owl-out">
            <Owl />
          </g>
        </g>
      ) : null}
      <g className="tree-eyes" key={`e${poked}`} style={poked ? { animation: 'eyes-away 3s' } : undefined}>
        <ellipse cx={61} cy={270} rx={5.500} ry={7} fill="#d8ff5c" />
        <ellipse cx={76} cy={270} rx={5.500} ry={7} fill="#d8ff5c" />
        <path d="M62 271h.1M77 271h.1" stroke="#05030d" strokeWidth={5} strokeLinecap="round" />
      </g>
      <Lantern x={196} y={130} len={40} i={side === 'left' ? 0 : 1} />
    </svg>
  );
}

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

type Spot = 'moon' | 'castle' | 'tree-left' | 'tree-right' | 'pumpkin-one' | 'pumpkin-two' | 'witch-0' | 'witch-1';

const SOUNDS: Record<Spot, SoundId> = {
  moon: 'moon',
  castle: 'spellghost',
  'tree-left': 'owl',
  'tree-right': 'owl',
  'pumpkin-one': 'box',
  'pumpkin-two': 'box',
  'witch-0': 'spellcackle',
  'witch-1': 'spellcackle',
};

interface Spark {
  id: number;
  x: number;
  y: number;
  sky: boolean;
}

/** `onSound` gets the sound of whatever was tapped, or null for plain sparkles. */
export const Castle = memo(function Castle({ onSound }: { onSound: (sound: SoundId | null) => void }) {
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

  // Near things shift more than far things as the finger or mouse moves.
  useEffect(() => {
    const look = (e: globalThis.PointerEvent) => {
      root.current?.style.setProperty('--look', (0.5 - e.clientX / window.innerWidth).toFixed(3));
    };
    window.addEventListener('pointermove', look, { passive: true });
    return () => window.removeEventListener('pointermove', look);
  }, []);

  const tap = (e: PointerEvent<HTMLDivElement>) => {
    const spot = (e.target as Element).closest('[data-spot]')?.getAttribute('data-spot') as Spot | null | undefined;
    const box = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - box.top;
    const id = nextId.current++;
    setSparks((all) => [...all.slice(-5), { id, x: e.clientX - box.left, y, sky: !spot && y < box.height * 0.5 }]);
    if (spot === 'castle') setGhosts((n) => n + 1);
    else if (spot) setPokes((p) => ({ ...p, [spot]: (p[spot] ?? 0) + 1 }));
    onSound(spot ? SOUNDS[spot] : null);
  };

  return (
    <div className="castle-backdrop" aria-hidden="true" ref={root} onPointerDown={tap}>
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
      {ghosts > 0 && (
        <span key={ghosts} className={`ghost-path${ghosts % 2 ? '' : ' other-way'}`}>
          <Ghost />
        </span>
      )}
      {[0, 1].map((n) => (
        <Bat key={n} n={n} />
      ))}
      {([0, 1] as const).map((n) => (
        <span key={n} className={`witch-path w${n}`} data-spot={`witch-${n}`}>
          <span key={pokes[`witch-${n}`] ?? 0} className={`witch-loop${pokes[`witch-${n}`] ? ' poked' : ''}`}>
            <Witch n={n} />
          </span>
        </span>
      ))}
      <span className="castle-ground" />
      <Tree side="left" poked={pokes['tree-left'] ?? 0} />
      <Tree side="right" poked={pokes['tree-right'] ?? 0} />
      <Pumpkin name="one" poked={pokes['pumpkin-one'] ?? 0} />
      <Pumpkin name="two" poked={pokes['pumpkin-two'] ?? 0} />
      <span className="mist" />
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="wisp" style={v({ '--i': i })} />
      ))}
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
