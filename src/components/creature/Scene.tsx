import { memo, type CSSProperties, type ReactNode } from 'react';
import type { Habitat } from '../../data/creatures';
import { rng } from './parts';

/** Enough copies of a tile to fill the widest stage while one scrolls out of view. */
const COPIES = 8;

function tufts(seed: number, count: number, height: number, lean = 6): string {
  const rand = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = rand() * 400;
    for (let b = 0; b < 5; b++) {
      const h = height * (0.5 + rand() * 0.5);
      const dx = (b - 2) * lean * 0.6;
      d += `M${(x + b * 2).toFixed(1)} 100q${(dx * 0.2).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${dx.toFixed(1)} ${(-h).toFixed(1)}`;
    }
  }
  return d;
}

const HILLS = 'M0 100V52C50 20 90 26 140 48C190 68 230 22 290 28C340 33 370 56 400 52V100Z';
const PEAKS = 'M0 100V70L40 38L70 62L120 14L170 66L210 44L250 72L310 26L360 64L400 70V100Z';

function Tree({ x, s, trunk, leaf, leaf2 }: { x: number; s: number; trunk: string; leaf: string; leaf2: string }) {
  return (
    <g transform={`translate(${x} 100) scale(${s})`}>
      <path d="M-4 0L-2 -34L3 -34L5 0Z" fill={trunk} />
      <path d="M-30 -42C-38 -62 -20 -74 -12 -76C-4 -92 20 -90 22 -74C38 -70 38 -48 26 -40C12 -30 -20 -30 -30 -42Z" fill={leaf} />
      <path d="M-20 -54C-22 -68 -8 -74 -4 -78C6 -86 16 -80 16 -70C4 -66 -8 -62 -20 -54Z" fill={leaf2} />
    </g>
  );
}

function Acacia({ x, s }: { x: number; s: number }) {
  return (
    <g transform={`translate(${x} 100) scale(${s})`}>
      <path d="M-3 0C-1 -30 -8 -46 -28 -62M0 0C2 -34 8 -48 30 -64M-1 -30L2 -66" stroke="#6b4a2a" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M-62 -62C-50 -80 -20 -86 4 -86C32 -86 56 -78 64 -62C40 -56 -40 -56 -62 -62Z" fill="#8c8b3c" />
      <path d="M-46 -70C-30 -82 10 -86 34 -78C10 -76 -20 -74 -46 -70Z" fill="#aaa650" />
    </g>
  );
}

function Pine({ x, s, color }: { x: number; s: number; color: string }) {
  return <path transform={`translate(${x} 100) scale(${s})`} d="M0 -96L16 -66H9L24 -38H13L30 0H-30L-13 -38H-24L-9 -66H-16Z" fill={color} />;
}

function Fern({ x, s, color }: { x: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} 100) scale(${s})`} fill={color}>
      {[-70, -42, -14, 14, 42, 70].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0 0C-16 -30 -12 -66 0 -92C12 -66 16 -30 0 0Z" />
      ))}
    </g>
  );
}

function far(h: Habitat) {
  switch (h) {
    case 'ice':
      return (
        <>
          <path d={PEAKS} fill="#c3dcec" />
          <path d="M120 14L170 66L140 58L124 44L106 54L92 38ZM310 26L360 64L326 54L304 58L286 42Z" fill="#f4fbff" />
        </>
      );
    case 'night':
      return <path d={PEAKS} fill="#3a4672" />;
    case 'savanna':
      return <path d={HILLS} fill="#d8b878" />;
    case 'jungle':
      return <path d={PEAKS} fill="#8cc3a0" />;
    case 'sea':
      return null;
    case 'rain':
      return <path d={HILLS} fill="#8fb09a" />;
    default:
      return <path d={HILLS} fill="#a9cfa0" />;
  }
}

function near(h: Habitat) {
  switch (h) {
    case 'rain':
    case 'farm':
      return (
        <>
          <Tree x={60} s={1} trunk="#7a5637" leaf="#5f9a4a" leaf2="#7fb863" />
          <Tree x={128} s={0.7} trunk="#7a5637" leaf="#6aa552" leaf2="#8bc26d" />
          <path d="M190 100V72M230 100V72M270 100V72M310 100V72M350 100V72M186 80H354M186 91H354" stroke="#b08a5e" strokeWidth={5} strokeLinecap="round" />
        </>
      );
    case 'savanna':
      return (
        <>
          <Acacia x={90} s={0.95} />
          <Acacia x={300} s={0.62} />
        </>
      );
    case 'jungle':
      return (
        <>
          <Tree x={50} s={1.05} trunk="#5b4630" leaf="#2f7f4d" leaf2="#4b9c62" />
          <Fern x={150} s={0.7} color="#3b8f56" />
          <Tree x={230} s={0.85} trunk="#5b4630" leaf="#38895a" leaf2="#55a86f" />
          <Fern x={330} s={0.85} color="#2f7f4d" />
        </>
      );
    case 'night':
      return (
        <>
          <Pine x={50} s={1} color="#222b4e" />
          <Pine x={110} s={0.7} color="#28325a" />
          <Pine x={230} s={0.9} color="#222b4e" />
          <Pine x={330} s={0.65} color="#28325a" />
        </>
      );
    case 'ice':
      return (
        <>
          <path d="M20 100L48 58L84 50L112 78L130 100Z" fill="#dceefa" />
          <path d="M48 58L84 50L80 100H52Z" fill="#b9d8ec" />
          <path d="M240 100L262 74L300 70L322 100Z" fill="#dceefa" />
          <path d="M262 74L300 70L296 100H266Z" fill="#b9d8ec" />
        </>
      );
    case 'pond':
      return (
        <>
          <path d={tufts(4, 16, 74, 8)} stroke="#5f9348" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M80 100V34M96 100V46M286 100V30M306 100V44" stroke="#5f8040" strokeWidth={3} />
          <path d="M80 44V26M96 56V40M286 40V22M306 54V38" stroke="#7a4b28" strokeWidth={9} strokeLinecap="round" />
        </>
      );
  }
}

function ground(h: Habitat, seed: number) {
  switch (h) {
    case 'play':
    case 'underwater':
      return null;
    case 'sea':
    case 'pond':
      return (
        <path
          d={seed % 2 ? 'M20 60q30 -8 60 0M150 84q36 -8 70 0M280 54q30 -8 62 0' : 'M60 70q34 -9 70 0M200 40q26 -7 50 0M320 80q26 -7 50 0'}
          stroke="#fff"
          strokeOpacity={0.6}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      );
    case 'ice':
      return <path d="M20 90q40 -14 90 0M170 70q30 -10 60 0M270 92q40 -14 90 0" stroke="#bcd9ea" strokeWidth={5} strokeLinecap="round" fill="none" />;
    default: {
      const [a, b] = { savanna: ['#b38a3e', '#cfa856'], night: ['#26315a', '#4a5788'], jungle: ['#2c7443', '#66b377'], farm: ['#4f8a3c', '#83bf66'], rain: ['#4c7f49', '#79a96b'] }[h];
      return (
        <>
          <path d={tufts(seed, 9, 46)} stroke={a} strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d={tufts(seed + 5, 9, 36)} stroke={b} strokeWidth={3.4} strokeLinecap="round" fill="none" />
        </>
      );
    }
  }
}

function Strip({ layer, children }: { layer: string; children: ReactNode }) {
  return (
    <div className={`strip ${layer}`}>
      {Array.from({ length: COPIES }, (_, i) => (
        <svg key={i} viewBox="0 0 400 100" preserveAspectRatio="none">
          {children}
        </svg>
      ))}
    </div>
  );
}

/** Landscape layers that slide past at different speeds, as if a camera follows the creature. */
export const Backdrop = memo(function Backdrop({ habitat }: { habitat: Habitat }) {
  // A plain, softly lit room: nothing competes with the object.
  if (habitat === 'play') {
    return (
      <div className="backdrop" aria-hidden="true">
        <span className="scene-ground" />
      </div>
    );
  }
  if (habitat === 'underwater') {
    return (
      <div className="backdrop" aria-hidden="true">
        <svg className="sea-plants" viewBox="0 0 400 100" preserveAspectRatio="none">
          <path d="M30 100C10 70 44 50 26 8C56 40 30 66 46 100Z" fill="#2f9c74" />
          <path d="M52 100C44 76 66 60 56 36C78 60 58 78 66 100Z" fill="#3fb586" />
          <path d="M336 100C324 74 350 58 338 26C362 52 342 74 352 100Z" fill="#3fb586" />
          <path d="M360 100C342 66 378 48 362 4C394 40 366 68 380 100Z" fill="#2f9c74" />
        </svg>
        <span className="scene-ground" />
        {[0, 1, 2, 3, 4, 5].map((b) => (
          <span key={b} className="sea-bubble" style={{ '--b': b } as CSSProperties} />
        ))}
      </div>
    );
  }
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="scene-sun" />
      {habitat === 'night' && <span className="scene-stars" />}
      <Strip layer="clouds">
        <path d="M40 60c-14 0 -16 -18 0 -19c4 -16 28 -16 32 -4c16 -4 22 22 4 23zM250 84c-10 0 -12 -14 0 -15c3 -12 21 -12 24 -3c12 -3 17 17 3 18z" fill="var(--cloud)" />
      </Strip>
      <Strip layer="far">{far(habitat)}</Strip>
      <span className="scene-ground" />
      <Strip layer="near">{near(habitat)}</Strip>
      <Strip layer="path">{ground(habitat, 3)}</Strip>
    </div>
  );
});

/** Grass or ripples nearer than the creature. */
export const Foreground = memo(function Foreground({ habitat }: { habitat: Habitat }) {
  return (
    <div className="foreground" aria-hidden="true">
      <Strip layer="front">{ground(habitat, 8)}</Strip>
    </div>
  );
});
