import { useId, type CSSProperties } from 'react';
import type { SpellId } from '../../data/wizards';
import { Frog } from '../creature/Birds';
import { Part, smooth } from '../creature/parts';
import { Egg, NapCloud, Snowman, Zzz } from './Magic';
import { Hat } from './Wizards';

/** Things the spells work on. The middle of the bottom is at (0, 0). */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** What the cauldron can brew: [soup, light, bubbles]. */
export const BREWS = [
  ['#8be04e', '#d6ff9e', '#b6f57c'],
  ['#ff7eb6', '#ffd3e6', '#ffacd0'],
  ['#5fc8ff', '#cdf0ff', '#9fe0ff'],
  ['#ffb03b', '#ffe6b0', '#ffce80'],
];

export function Cauldron({ brew = 0 }: { brew?: number }) {
  const [soup, light, bubble] = BREWS[brew % BREWS.length];
  return (
    <g>
      <ellipse cy={2} rx={58} ry={9} fill="#0a0614" opacity={0.45} />
      <path d="M-34 0L-20 -16L-8 0ZM8 0L20 -16L34 0Z" fill="#ff8a2b" className="fire" />
      <path d="M-26 0L-18 -9L-10 0ZM12 0L20 -10L28 0Z" fill="#ffe27a" className="fire" />
      <ellipse cy={-72} rx={64} ry={26} fill={soup} opacity={0.25} className="brew-glow" />
      <Part d={smooth([[-46, -66], [-54, -40], [-40, -14], [0, -6], [40, -14], [54, -40], [46, -66], [0, -60]])} fill="#3a3550" />
      <ellipse cy={-66} rx={50} ry={12} fill="#221d36" />
      <ellipse cy={-66} rx={43} ry={8.500} fill={soup} />
      <path d="M-28 -66q8 -4 16 0M6 -64q10 -4 20 0" stroke={light} strokeWidth={3} fill="none" strokeLinecap="round" />
      {[[-22, 7], [4, 9], [22, 6], [-6, 5]].map(([x, r], i) => (
        <circle key={i} className="brew-bubble" style={v({ '--i': i })} cx={x} cy={-70} r={r} fill={bubble} stroke={light} strokeWidth={1.500} />
      ))}
    </g>
  );
}

const CRACK = 'L4 -96L-8 -78L8 -62L-6 -44L6 -28L0 0';

function TeapotBody() {
  return (
    <>
      <Part d={smooth([[0, -74], [34, -66], [48, -38], [36, -10], [0, -3], [-36, -10], [-48, -38], [-34, -66]])} fill="#5fb7e8">
        <path d="M-50 -30Q0 -16 50 -30V-22Q0 -8 -50 -22Z" fill="#fff" opacity={0.8} />
        {[-28, 0, 28].map((x) => (
          <g key={x} transform={`translate(${x} ${-46 + Math.abs(x) * 0.1})`}>
            <path d="M0 -8a4 4 0 0 1 0 8a4 4 0 0 1 0 8a4 4 0 0 1 0 -8a4 4 0 0 1 0 -8M-8 0a4 4 0 0 1 8 0a4 4 0 0 1 8 0a4 4 0 0 1 -8 0a4 4 0 0 1 -8 0" fill="#ffd9e8" />
            <circle r={3.500} fill="#ff7eb6" />
          </g>
        ))}
      </Part>
      <path d="M-18 -7H18" stroke="#2f7fb0" strokeWidth={6} strokeLinecap="round" />
    </>
  );
}

/** In four pieces until `fixed`. */
export function Teapot({ fixed }: { fixed: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <g className={`teapot${fixed ? ' fixed' : ''}`}>
      <clipPath id={`l${id}`}>
        <path d={`M-90 -110L0 -110${CRACK}L-90 10Z`} />
      </clipPath>
      <clipPath id={`r${id}`}>
        <path d={`M90 -110L0 -110${CRACK}L90 10Z`} />
      </clipPath>
      <g className="piece handle">
        <path d="M-40 -58C-78 -66 -82 -18 -42 -20" stroke="#3d94c8" strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      <g className="piece spout">
        <Part d={smooth([[36, -34], [58, -44], [66, -64], [80, -66], [76, -44], [62, -22], [38, -14]])} fill="#5fb7e8" />
      </g>
      <g className="piece left">
        <g clipPath={`url(#l${id})`}>
          <TeapotBody />
        </g>
      </g>
      <g className="piece right">
        <g clipPath={`url(#r${id})`}>
          <TeapotBody />
        </g>
      </g>
      <g className="piece lid">
        <Part d="M-32 -70Q-26 -90 0 -91Q26 -90 32 -70Q0 -62 -32 -70Z" fill="#7cc8f0" />
        <circle cy={-96} r={7.500} fill="#ff7eb6" />
      </g>
      <path className="steam" d="M80 -76q-10 -12 0 -24t0 -24" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0} />
    </g>
  );
}

export function Stump() {
  return (
    <g>
      <ellipse cy={1} rx={70} ry={9} fill="#0a0614" opacity={0.45} />
      <Part d="M-58 2Q-50 -10 -52 -30H52Q50 -10 58 2Q30 -4 20 6Q0 -4 -18 6Q-30 -4 -58 2Z" fill="#6d4a35" />
      <ellipse cy={-30} rx={53} ry={11} fill="#c99a6b" />
      <ellipse cy={-30} rx={35} ry={7} fill="none" stroke="#9c6d43" strokeWidth={2.500} />
      <ellipse cy={-30} rx={16} ry={3.200} fill="none" stroke="#9c6d43" strokeWidth={2.500} />
    </g>
  );
}

export function Chest({ open }: { open: boolean }) {
  return (
    <g className={`chest${open ? ' open' : ''}`}>
      <ellipse cy={2} rx={72} ry={9} fill="#0a0614" opacity={0.45} />
      <g className="chest-box">
        <defs>
          <linearGradient id="chest-light" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="-180">
            <stop offset="0" stopColor="#fff2b0" />
            <stop offset="1" stopColor="#fff2b0" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="chest-rays" d="M-34 -50L-92 -150L-48 -172ZM0 -50L-28 -190L28 -190ZM34 -50L48 -172L92 -150Z" fill="url(#chest-light)" />
        <path className="chest-back" d="M-56 -46V-84H56V-46Z" fill="#4a2a12" />
        <g className="chest-lid">
          <Part d="M-58 -46V-62Q-56 -88 -30 -90H30Q56 -88 58 -62V-46Z" fill="#8f5630" />
          <path d="M-36 -89V-46M36 -89V-46" stroke="#e0ad3c" strokeWidth={9} />
          <path d="M-58 -46V-62Q-56 -88 -30 -90H30Q56 -88 58 -62V-46Z" fill="none" stroke="#e0ad3c" strokeWidth={5} strokeLinejoin="round" />
        </g>
        <ellipse className="chest-gold" cy={-46} rx={54} ry={10} fill="#ffe27a" />
        <Part d="M-60 -48H60V-2H-60Z" fill="#a5663a">
          <path d="M-60 -32H60M-60 -17H60" stroke="#5f361b" strokeOpacity={0.55} strokeWidth={2.500} />
        </Part>
        <path d="M-37 -48V-2M37 -48V-2" stroke="#e0ad3c" strokeWidth={9} />
        <path d="M-60 -48H60V-2H-60Z" fill="none" stroke="#e0ad3c" strokeWidth={5} strokeLinejoin="round" />
        <rect x={-13} y={-53} width={26} height={25} rx={6} fill="#ffd04a" stroke="#a8741c" strokeWidth={2.500} />
        <path d="M0 -43a4 4 0 0 1 2.500 7l2 5h-9l2 -5a4 4 0 0 1 2.500 -7Z" fill="#4a2a12" />
      </g>
    </g>
  );
}

const WINGS = ['#ff7eb6', '#6fd3ff', '#ffd04a', '#c08bff', '#8be04e', '#ff9f45', '#6fd3ff', '#ff7eb6', '#ffd04a'];
/** Where each butterfly ends up, from the chest. */
const PERCHES = [[-190, -210], [-120, -270], [-50, -205], [20, -285], [80, -215], [150, -275], [205, -205], [-230, -130], [232, -128]];

export function Butterflies() {
  return (
    <>
      {PERCHES.map(([x, y], i) => (
        <g key={i} className="butterfly" style={v({ '--x': `${x}px`, '--y': `${y}px`, '--i': i })}>
          <g className="flutter">
            <g className="wing">
              <path d="M0 0C-8 -26 -32 -28 -30 -10C-29 0 -14 4 0 2C-14 4 -24 12 -18 20C-10 26 0 14 0 4Z" fill={WINGS[i]} stroke="#23162b" strokeWidth={1.500} />
              <circle cx={-18} cy={-11} r={4} fill="#fff" opacity={0.8} />
            </g>
            <g className="wing right">
              <path d="M0 0C8 -26 32 -28 30 -10C29 0 14 4 0 2C14 4 24 12 18 20C10 26 0 14 0 4Z" fill={WINGS[i]} stroke="#23162b" strokeWidth={1.500} />
              <circle cx={18} cy={-11} r={4} fill="#fff" opacity={0.8} />
            </g>
            <path d="M0 -9V13M0 -9L-5 -18M0 -9L5 -18" stroke="#23162b" strokeWidth={3.400} strokeLinecap="round" fill="none" />
          </g>
        </g>
      ))}
    </>
  );
}

export function Feather({ color }: { color: string }) {
  return (
    <>
      <Part d="M0 34C-18 18 -20 -14 2 -40C20 -16 18 16 0 34Z" fill={color} shade={0.6} />
      <path d="M1 -34Q-3 0 -2 52M-1 -8L-11 -16M-1 6L-12 -2M-1 20L-9 13M0 -4L11 -13M0 10L11 1M-1 22L8 15" stroke="#fff" strokeOpacity={0.85} strokeWidth={2.500} fill="none" strokeLinecap="round" />
    </>
  );
}

/** A wobbly soap bubble. */
export function Bubble({ r }: { r: number }) {
  return (
    <>
      <circle r={r} fill="#bdeeff" fillOpacity={0.22} stroke="#dff7ff" strokeWidth={r * 0.035} />
      <path d={`M${-r * 0.78} ${-r * 0.2}A${r * 0.8} ${r * 0.8} 0 0 1 ${-r * 0.2} ${-r * 0.78}`} stroke="#fff" strokeWidth={r * 0.08} strokeLinecap="round" fill="none" />
      <path d={`M${r * 0.3} ${r * 0.76}A${r * 0.82} ${r * 0.82} 0 0 0 ${r * 0.78} ${r * 0.24}`} stroke="#ff9ec0" strokeOpacity={0.8} strokeWidth={r * 0.06} strokeLinecap="round" fill="none" />
    </>
  );
}

const ICONS: Record<SpellId, JSX.Element> = {
  giggle: (
    <>
      <circle cx={46} cy={54} r={32} fill="#ffd04a" />
      <path d="M26 48q7 -10 14 0M52 48q7 -10 14 0" stroke="#4a2a12" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M28 58H64Q62 78 46 78Q30 78 28 58Z" fill="#5a1626" />
      <path d="M36 74Q46 66 56 74Q46 80 36 74Z" fill="#ff7f8f" />
      <g transform="translate(80 34) rotate(28) scale(0.62)">
        <Feather color="#e0407e" />
      </g>
    </>
  ),
  bubble: (
    <>
      <g transform="translate(44 56)">
        <Bubble r={34} />
      </g>
      <g transform="translate(80 26)">
        <Bubble r={14} />
      </g>
      <g transform="translate(84 76)">
        <Bubble r={8} />
      </g>
    </>
  ),
  frog: (
    <svg x={4} y={6} width={92} height={88} viewBox="96 122 240 178">
      <Frog pad={false} />
    </svg>
  ),
  fix: (
    <g transform="translate(46 90) scale(0.68)">
      <Teapot fixed />
    </g>
  ),
  come: (
    <>
      <path d="M8 40H30M4 56H26M10 72H34" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(58 72) rotate(-14) scale(0.62)">
        <Hat id="grumble" />
      </g>
    </>
  ),
  open: (
    <g transform="translate(50 92) scale(0.66)">
      <Chest open />
    </g>
  ),
  dragon: (
    <g transform="translate(50 92) scale(0.52)">
      <Egg open />
    </g>
  ),
  tiny: (
    <>
      <path d="M14 14L30 30M30 14V30H14M86 14L70 30M70 14V30H86" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(50 84) scale(0.46)">
        <Hat id="grumble" />
      </g>
    </>
  ),
  dance: (
    <>
      <path d="M36 74V24L80 14V64M36 40L80 30" stroke="#5a2a86" strokeWidth={8} fill="none" strokeLinejoin="round" />
      <ellipse cx={26} cy={75} rx={14} ry={11} fill="#5a2a86" />
      <ellipse cx={70} cy={65} rx={14} ry={11} fill="#5a2a86" />
    </>
  ),
  snow: (
    <g transform="translate(50 94) scale(0.36)">
      <Snowman id="grumble" />
    </g>
  ),
  sleep: (
    <>
      <g transform="translate(46 84) scale(0.42)">
        <NapCloud />
      </g>
      <g transform="translate(20 152) scale(0.52)">
        <Zzz />
      </g>
    </>
  ),
  rainbow: (
    <>
      {['#ff5f7e', '#ffb03b', '#ffe45c', '#6fdc6a', '#5fa8ff'].map((c, i) => (
        <path key={c} d={`M${8 + i * 7} 76A${42 - i * 7} ${42 - i * 7} 0 0 1 ${92 - i * 7} 76`} stroke={c} strokeWidth={7.500} fill="none" />
      ))}
      <path d="M4 82a10 10 0 0 1 12 -14a12 12 0 0 1 20 4a8 8 0 0 1 2 14H10ZM62 86a8 8 0 0 1 2 -14a12 12 0 0 1 20 -4a10 10 0 0 1 12 14Z" fill="#fff" />
    </>
  ),
};

export function SpellIcon({ id }: { id: SpellId }) {
  return (
    <svg viewBox="0 0 100 100" className="spell-icon" aria-hidden="true">
      {ICONS[id]}
    </svg>
  );
}
