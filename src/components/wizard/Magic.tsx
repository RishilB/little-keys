import type { CSSProperties } from 'react';
import type { WizardId } from '../../data/wizards';
import { Part, smooth } from '../creature/parts';
import { Hat } from './Wizards';

/** What the bigger spells bring along. Everything stands on (0, 0) unless it says otherwise. */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

const ZIG = 'L-34 -44L-20 -56L-6 -42L8 -56L22 -42L34 -54L46 -46';

const Spots = () => (
  <>
    <ellipse cx={-20} cy={-78} rx={9} ry={11} fill="#8f6bd8" />
    <ellipse cx={18} cy={-92} rx={7} ry={8} fill="#ff8fb8" />
    <ellipse cx={24} cy={-60} rx={8} ry={9} fill="#8f6bd8" />
    <ellipse cx={-28} cy={-34} rx={7} ry={8} fill="#ff8fb8" />
    <ellipse cx={4} cy={-24} rx={9} ry={9} fill="#8f6bd8" />
  </>
);

const Dragon = () => (
  <g className="dragon">
    {/* Wings and tail */}
    <g className="dragon-wing">
      <path d="M-22 -66C-50 -108 -84 -104 -96 -82Q-80 -82 -78 -68Q-62 -74 -58 -58Q-44 -64 -24 -48Z" fill="#ffb347" stroke="#c9741a" strokeWidth={2.5} strokeLinejoin="round" />
    </g>
    <g className="dragon-wing other">
      <path d="M22 -66C50 -108 84 -104 96 -82Q80 -82 78 -68Q62 -74 58 -58Q44 -64 24 -48Z" fill="#ffb347" stroke="#c9741a" strokeWidth={2.5} strokeLinejoin="round" />
    </g>
    <Part d={smooth([[0, -84], [26, -72], [36, -38], [28, -8], [0, -2], [-28, -8], [-36, -38], [-26, -72]])} fill="#4cc38a" />
    <path d="M-18 -58Q0 -68 18 -58Q26 -30 16 -8H-16Q-26 -30 -18 -58Z" fill="#ffefb8" />
    <path d="M-20 -46Q0 -40 20 -46M-21 -32Q0 -26 21 -32M-19 -18Q0 -12 19 -18" stroke="#e0bf72" strokeWidth={2.5} fill="none" />
    <path d="M-32 -50Q-46 -44 -44 -32M32 -50Q46 -44 44 -32" stroke="#3aa673" strokeWidth={11} strokeLinecap="round" fill="none" />
    {/* Head */}
    <g className="dragon-head">
      <path d="M-24 -136L-32 -160L-10 -144ZM24 -136L32 -160L10 -144Z" fill="#ffefb8" stroke="#d8b65e" strokeWidth={2} strokeLinejoin="round" />
      <path d="M-8 -146L0 -162L8 -146Z" fill="#ffb347" />
      <Part d={smooth([[0, -150], [30, -142], [42, -116], [34, -92], [0, -82], [-34, -92], [-42, -116], [-30, -142]])} fill="#5bd49a" />
      <ellipse cy={-98} rx={27} ry={15} fill="#8be8b8" />
      <circle cx={-9} cy={-104} r={2.4} fill="#1f6b48" />
      <circle cx={9} cy={-104} r={2.4} fill="#1f6b48" />
      {[-19, 19].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-122} r={12} fill="#fff" />
          <circle cx={x * 0.92} cy={-121} r={8} fill="#2b1a3a" />
          <circle cx={x * 0.92 + 3} cy={-125} r={3} fill="#fff" />
        </g>
      ))}
      <ellipse cx={-33} cy={-105} rx={6} ry={4} fill="#ff8fa8" opacity={0.7} />
      <ellipse cx={33} cy={-105} rx={6} ry={4} fill="#ff8fa8" opacity={0.7} />
      <path d="M-13 -96Q0 -84 13 -96Q8 -86 0 -86Q-8 -86 -13 -96Z" fill="#8a2347" />
      <g className="dragon-puff">
        <path d="M0 -90C-14 -74 -20 -60 0 -46C20 -60 14 -74 0 -90Z" fill="#ff8a2b" />
        <path d="M0 -84C-8 -72 -10 -62 0 -54C10 -62 8 -72 0 -84Z" fill="#ffe27a" />
      </g>
    </g>
  </g>
);

/** A big speckled egg; `open` lets the baby dragon out. */
export function Egg({ open }: { open: boolean }) {
  return (
    <g className={`egg${open ? ' open' : ''}`}>
      <ellipse cy={2} rx={72} ry={9} fill="#0a0614" opacity={0.45} />
      {open && (
        <g className="dragon-out">
          <Dragon />
        </g>
      )}
      <g className="egg-shell">
        <g className="egg-top">
          <clipPath id="egg-top">
            <path d={`M-60 -130V-48L-46 -48${ZIG}L60 -48V-130Z`} />
          </clipPath>
          <g clipPath="url(#egg-top)">
            <Part d={smooth([[0, -122], [28, -106], [44, -66], [40, -24], [0, -4], [-40, -24], [-44, -66], [-28, -106]])} fill="#f3e6ff" />
            <Spots />
          </g>
        </g>
        <clipPath id="egg-bottom">
          <path d={`M-60 10V-48L-46 -48${ZIG}L60 -48V10Z`} />
        </clipPath>
        <g clipPath="url(#egg-bottom)">
          <Part d={smooth([[0, -122], [28, -106], [44, -66], [40, -24], [0, -4], [-40, -24], [-44, -66], [-28, -106]])} fill="#f3e6ff" />
          <Spots />
        </g>
        {!open && <path className="egg-crack" d={`M-46 -48${ZIG}`} stroke="#6b4a9c" strokeWidth={3} fill="none" strokeLinejoin="round" />}
      </g>
      <path d="M-70 4L-54 -14L-40 -4L-24 -18L-8 -4L10 -18L26 -4L42 -16L56 -4L70 4Q0 14 -70 4Z" fill="#c99a4a" stroke="#8a6224" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-58 2L-30 -8M-20 4L8 -8M16 4L48 -6" stroke="#ecc67c" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** The grumpy wizard, but made of snow. Still wearing the hat. */
export const Snowman = ({ id }: { id: WizardId }) => (
  <g className="snowman">
    <ellipse cy={2} rx={74} ry={10} fill="#0a0614" opacity={0.4} />
    <path d="M-44 -96L-92 -124M-78 -116L-84 -134M44 -96L92 -118M78 -111L88 -128" stroke="#6b4527" strokeWidth={7} strokeLinecap="round" />
    <Part d={smooth([[0, -98], [44, -86], [64, -44], [46, -6], [0, 0], [-46, -6], [-64, -44], [-44, -86]])} fill="#f2f8ff" />
    <Part d={smooth([[0, -186], [34, -176], [48, -140], [34, -100], [0, -92], [-34, -100], [-48, -140], [-34, -176]])} fill="#fbfdff" />
    <path d="M0 -70h.1M0 -48h.1M0 -26h.1" stroke="#2b1a3a" strokeWidth={11} strokeLinecap="round" />
    <path d="M-42 -106Q0 -84 42 -106L38 -92Q0 -70 -38 -92Z" fill="#ff5f7e" />
    <path d="M18 -90L36 -54L20 -50L8 -86Z" fill="#e0405f" />
    <circle cx={-16} cy={-146} r={6} fill="#2b1a3a" />
    <circle cx={18} cy={-146} r={6} fill="#2b1a3a" />
    <path d="M-14 -148h.1M20 -148h.1" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
    <path d="M-2 -138L-44 -126L-2 -126Z" fill="#ff9340" />
    <path d="M-18 -116h.1M-8 -111h.1M4 -110h.1M15 -114h.1" stroke="#2b1a3a" strokeWidth={6} strokeLinecap="round" />
    <g transform="translate(0 -174) scale(-0.92 0.92)">
      <Hat id={id} />
    </g>
  </g>
);

/** A fluffy cloud to nap on. */
export const NapCloud = () => (
  <g className="nap-cloud">
    <path d="M-84 6C-112 6 -112 -28 -84 -28C-82 -52 -48 -56 -36 -38C-20 -58 18 -58 28 -38C46 -54 78 -46 78 -26C106 -28 108 6 82 6Z" fill="#e9e2ff" />
    <path d="M-84 6C-104 6 -108 -10 -100 -18Q-60 -6 0 -8Q60 -6 98 -16C104 -4 96 6 82 6Z" fill="#c3b5f0" />
  </g>
);

export const Zzz = () => (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${22 + i * 26} ${-222 - i * 44}) scale(${0.8 + i * 0.25})`}>
        <path className="zzz" style={v({ '--i': i })} d="M-13 -14H13L-13 14H13" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
  </>
);

const RAINBOW = ['#ff5f7e', '#ff9f45', '#ffd84a', '#6fdc6a', '#5fc3ff', '#a98bff'];

/** Springs up over both wizards; its feet are 540 apart. */
export const Rainbow = () => (
  <g className="rainbow">
    {RAINBOW.map((color, i) => {
      const r = 272 - i * 13;
      return <path key={color} className="rainbow-band" style={v({ '--i': i })} pathLength={100} d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`} stroke={color} strokeWidth={13.5} fill="none" />;
    })}
  </g>
);

/** Coloured spotlights and music notes. The floor is at (0, 0). */
export const Disco = () => (
  <g className="disco">
    {['#ff5fa8', '#5fc3ff', '#ffd84a', '#8be04e'].map((color, i) => (
      <g key={color} transform={`translate(${-210 + i * 140} -330)`}>
        <linearGradient id={`beam-${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.25" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <path className="disco-beam" style={v({ '--i': i })} d="M-7 0L-62 336H62L7 0Z" fill={`url(#beam-${i})`} />
      </g>
    ))}
    {[-230, -140, -50, 50, 140, 230].map((x, i) => (
      <g key={x} transform={`translate(${x} -170)`}>
        <path className="note" style={v({ '--i': i })} d={i % 2 ? 'M-6 12V-16L16 -21V7M-6 -8L16 -13' : 'M4 12V-18Q8 -8 16 -6'} stroke={RAINBOW[i]} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path className="note" style={v({ '--i': i })} d={i % 2 ? 'M-10 12h.1M12 7h.1' : 'M0 12h.1'} stroke={RAINBOW[i]} strokeWidth={14} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

/** Falls over the whole screen, not just the wizards. */
export const Snowfall = () => (
  <div className="snowfall" aria-hidden="true">
    {Array.from({ length: 34 }, (_, i) => (
      <i key={i} style={v({ '--x': `${(i * 37) % 100}cqw`, '--y': `${(i * 53) % 90}cqh`, '--s': `${6 + ((i * 7) % 9)}px`, '--t': `${2.6 + ((i * 5) % 7) * 0.32}s`, '--d': `${-((i * 11) % 13) * 0.05 + ((i * 3) % 10) * 0.16}s` })} />
    ))}
  </div>
);
