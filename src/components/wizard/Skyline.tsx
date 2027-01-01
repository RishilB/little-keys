import type { CSSProperties, ReactElement } from 'react';

/** The far view: mountains, and a school of magic on a cliff above a lake. Our own design, not any film's or book's. */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** The same "random" numbers every time, so the sky never jumps about. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const StarField = () => (
  <svg className="star-field" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMin slice">
    {Array.from({ length: 110 }, (_, i) => (
      <circle key={i} cx={rand(i) * 1000} cy={rand(i + 200) * 480} r={0.6 + rand(i + 400) ** 3 * 1.6} fill={i % 5 ? '#fff' : '#ffe2a8'} opacity={0.35 + rand(i + 600) * 0.6} />
    ))}
  </svg>
);

const pines = Array.from({ length: 84 }, (_, i) => {
  const x = i * 12 + rand(i) * 8 - 4;
  const h = 15 + rand(i + 50) * 17;
  const y = 192 + Math.sin(i / 7) * 5;
  return `M${x - 7} ${y}L${x} ${y - h}L${x + 7} ${y}Z`;
}).join('');

export const Mountains = () => (
  <svg className="mountains" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice">
    <path d="M0 200V120L70 60L120 96L200 18L268 92L330 54L420 130L520 70L600 122L690 34L760 98L830 44L910 108L1000 50V200Z" fill="#46398a" />
    <path d="M200 18L268 92L236 84L222 62L206 70L192 48L178 56L166 51ZM690 34L760 98L728 86L712 62L698 72L684 54L668 60L664 59ZM830 44L872 78L850 76L834 62L818 68L812 57ZM70 60L104 85L84 82L70 74L56 80L52 75Z" fill="#8f83cf" opacity={0.75} />
    <path d="M0 200V150L90 104L170 152L260 112L360 164L640 160L740 116L820 154L920 100L1000 146V200Z" fill="#352a6e" />
    <path d={`M0 200V190H1000V200Z${pines}`} fill="#241b50" />
  </svg>
);

/* ---------- The castle ---------- */

/** Stone, shaded stone, roof, shaded roof: hazier the further back. */
const FAR = ['#51448f', '#463a80', '#6a569f', '#594690'];
const MID = ['#3d3174', '#322762', '#6d4a9c', '#56387f'];
const NEAR = ['#30255c', '#251b4a', '#7d4a96', '#603675'];

interface TowerProps {
  x: number;
  base: number;
  w: number;
  h: number;
  roof: number;
  tone: string[];
  /** Which way the tip of the roof bends. */
  bend?: number;
  rows?: number;
  flag?: boolean;
}

function Tower({ x, base, w, h, roof, tone, bend = 0, rows = 2, flag }: TowerProps) {
  const [stone, shade, tile, tileShade] = tone;
  const half = w / 2;
  const eave = half + w * 0.17;
  const top = base - h;
  const lights: ReactElement[] = [];
  for (let r = 0; r < rows; r++) {
    const across = w > 54 ? [-w * 0.24, w * 0.2] : [r % 2 ? w * 0.14 : -w * 0.14];
    across.forEach((dx, c) => {
      const lit = rand(x + r * 7 + c * 3) > 0.22;
      const s = Math.min(7, w * 0.13);
      const y = top + 34 + r * 38;
      lights.push(
        <path
          key={`${r}-${c}`}
          className={lit && (r + c + Math.round(x)) % 4 === 0 ? 'castle-window' : undefined}
          style={v({ '--i': r + x / 50 })}
          d={`M${x + dx - s} ${y + s * 2.4}V${y}Q${x + dx} ${y - s * 2.2} ${x + dx + s} ${y}V${y + s * 2.4}Z`}
          fill={lit ? '#ffc95c' : '#17103a'}
        />,
      );
    });
  }
  return (
    <g>
      <path d={`M${x - half} ${base}V${top}H${x + half}V${base}Z`} fill={stone} />
      <path d={`M${x + half * 0.3} ${base}V${top}H${x + half}V${base}Z`} fill={shade} />
      <path d={`M${x - half} ${top + 13}H${x + half}`} stroke={shade} strokeWidth={4} />
      <path d={`M${x - eave} ${top + 5}Q${x - half * 0.5} ${top - roof * 0.3} ${x + bend} ${top - roof}Q${x + half * 0.5} ${top - roof * 0.3} ${x + eave} ${top + 5}Q${x} ${top + 13} ${x - eave} ${top + 5}Z`} fill={tile} />
      <path d={`M${x + bend} ${top - roof}Q${x + half * 0.5} ${top - roof * 0.3} ${x + eave} ${top + 5}Q${x + eave * 0.6} ${top + 9} ${x + half * 0.3} ${top + 9}Q${x + half * 0.2} ${top - roof * 0.35} ${x + bend} ${top - roof}Z`} fill={tileShade} />
      <circle cx={x + bend} cy={top - roof - 2} r={2.6} fill="#ffd86b" />
      {flag && <path className="castle-flag" d={`M${x + bend} ${top - roof - 2}v-24q9 -5 16 0t14 0v13q-8 4 -15 0t-15 0`} fill="#8be04e" stroke="#8be04e" strokeWidth={1.5} />}
      {lights}
    </g>
  );
}

const wall = (x1: number, x2: number, top: number, base: number) => {
  let d = `M${x1} ${base}V${top}`;
  for (let x = x1; x + 18 <= x2; x += 18) d += `V${top - 9}H${x + 10}V${top}H${Math.min(x + 18, x2)}`;
  return `${d}H${x2}V${base}Z`;
};

const arches = Array.from({ length: 35 }, (_, i) => {
  const x = -1814 + i * 58;
  return `M${x} 640V540Q${x + 20} 500 ${x + 40} 540V640Z`;
}).join('');

export const CastleArt = () => (
  <svg className="castle" data-spot="castle" viewBox="0 0 900 640" preserveAspectRatio="xMidYMax meet">
    {/* A long stone bridge over the water. */}
    <path d={`M-1850 640V484H240V640Z${arches}`} fill="#2b2156" fillRule="evenodd" />
    <path d="M-1850 484H240" stroke="#5d4c9c" strokeWidth={6} />
    {Array.from({ length: 16 }, (_, i) => 82 - i * 116).map((x, i) => (
      <g key={x}>
        <path d={`M${x} 482V462`} stroke="#5d4c9c" strokeWidth={4} />
        <circle className="castle-window" style={v({ '--i': i })} cx={x} cy={457} r={6} fill="#ffc95c" />
      </g>
    ))}

    <Tower x={300} base={500} w={40} h={230} roof={92} tone={FAR} bend={-5} rows={3} />
    <Tower x={392} base={500} w={46} h={312} roof={104} tone={FAR} bend={6} rows={3} />
    <Tower x={566} base={500} w={44} h={270} roof={96} tone={FAR} bend={6} rows={3} />
    <Tower x={650} base={500} w={36} h={196} roof={84} tone={FAR} bend={-4} rows={2} />

    {/* The great tower. */}
    <Tower x={478} base={500} w={78} h={346} roof={142} tone={MID} bend={9} rows={3} flag />
    <Tower x={528} base={300} w={26} h={64} roof={58} tone={MID} bend={5} rows={1} />
    <Tower x={344} base={500} w={54} h={214} roof={92} tone={MID} bend={-7} rows={3} />
    <Tower x={612} base={500} w={56} h={222} roof={100} tone={MID} bend={8} rows={3} />

    {/* The stargazing dome, with its telescope. */}
    <path d="M680 500V352H756V500Z" fill={MID[0]} />
    <path d="M730 500V352H756V500Z" fill={MID[1]} />
    <path d="M735 312L784 270L796 283L748 326Z" fill="#c79a4a" />
    <path d="M784 270L796 283L801 278L789 265Z" fill="#ffe2a0" />
    <path d="M672 352Q674 296 718 294Q762 296 764 352Z" fill="#3f8f9c" />
    <path d="M718 294Q762 296 764 352H738Q740 310 718 294Z" fill="#2c6b7e" />
    <path d="M668 352H768" stroke="#c79a4a" strokeWidth={6} strokeLinecap="round" />
    <path className="castle-window" style={v({ '--i': 3 })} d="M698 412V390Q706 374 714 390V412ZM728 412V390Q734 376 741 390V412Z" fill="#ffc95c" />

    {/* The great hall and its star window. */}
    <path d="M384 500V372L462 306L540 372V500Z" fill={NEAR[0]} />
    <path d="M374 378L462 302L550 378L540 384L462 318L384 384Z" fill={NEAR[2]} />
    <circle cx={462} cy={386} r={34} fill="#17103a" />
    <circle className="castle-window" style={v({ '--i': 1 })} cx={462} cy={386} r={29} fill="#ffc95c" />
    <path d="M462 354L470 377L494 377L475 392L482 416L462 402L442 416L449 392L430 377L454 377Z" fill="#ff8fb8" stroke="#17103a" strokeWidth={3} strokeLinejoin="round" />

    <path d={wall(262, 384, 440, 520)} fill={NEAR[1]} />
    <path d={wall(540, 700, 440, 520)} fill={NEAR[1]} />
    <Tower x={252} base={520} w={52} h={150} roof={86} tone={NEAR} bend={-6} rows={2} />
    <Tower x={386} base={520} w={38} h={134} roof={70} tone={NEAR} bend={-4} rows={2} />
    <Tower x={540} base={520} w={38} h={134} roof={70} tone={NEAR} bend={4} rows={2} />
    <Tower x={690} base={520} w={48} h={118} roof={78} tone={NEAR} bend={6} rows={2} />
    <path d="M436 520V474Q462 432 488 474V520Z" fill="#17103a" />
    <path className="castle-window" style={v({ '--i': 2 })} d="M443 520V476Q462 444 481 476V520Z" fill="#ff9d3c" opacity={0.8} />
    <path d="M455 520V460M469 520V460M443 492H481" stroke="#17103a" strokeWidth={3} />

    {/* The cliff. */}
    <path d="M186 640L198 590L190 560L214 524L238 506L330 512L420 506L520 512L640 504L724 508L748 530L742 562L768 594L778 640Z" fill="#231a49" />
    <path d="M214 524L238 506L330 512L300 546L262 540L250 584L226 560ZM420 506L520 512L500 540L516 580L472 560L450 588L436 544ZM640 504L724 508L700 540L712 590L668 560L650 580Z" fill="#392d6c" />
    <path d="M448 512Q430 546 470 566T452 640H500Q512 590 488 562T478 512Z" fill="#5d4c9c" opacity={0.55} />
  </svg>
);

/** Window light on the water. */
export const Lake = () => (
  <span className="lake" data-spot="lake">
    {Array.from({ length: 22 }, (_, i) => (
      <i key={i} style={v({ '--i': i, '--x': `${(rand(i + 9) * 130 - 65).toFixed(1)}`, '--y': `${(42 + rand(i + 70) * 46).toFixed(0)}%`, '--w': `${(3 + rand(i + 30) * 7).toFixed(1)}` })} />
    ))}
  </span>
);

/* ---------- Witches ---------- */

const LOOKS = [
  { dress: '#8b3fc0', dark: '#5f2790', hat: '#3a1c66', band: '#ff9d3c', hair: '#ff7a3c', skin: '#ffd9b8', sock: '#8be04e' },
  { dress: '#1f9a8a', dark: '#12695f', hat: '#163f56', band: '#ff7eb6', hair: '#efe6ff', skin: '#a8693f', sock: '#ffd34d' },
];

/** Flies to the right, with a cat on the back of the broom for company. */
export const Witch = ({ n }: { n: 0 | 1 }) => {
  const c = LOOKS[n];
  return (
    <svg className="witch" viewBox="-120 -100 220 170">
      <ellipse cx={-10} cy={-10} rx={92} ry={64} fill="#fff" opacity={0} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} className="broom-dust" style={v({ '--i': i })} transform={`translate(-112 ${16 + (i % 3) * 9})`} d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill={i % 2 ? '#ffe27a' : '#ffb3d4'} />
      ))}
      <path className="witch-cape" d="M-2 -22C-24 -24 -46 -14 -66 -20C-60 -8 -64 2 -72 10C-46 14 -26 8 -6 12Z" fill={c.dark} />
      {/* Broom */}
      <path d="M-66 20Q-100 4 -112 12L-104 18L-116 22L-104 27L-113 35Q-92 38 -64 28Z" fill="#e0a848" />
      <path d="M-70 21L-104 16M-70 24L-106 24M-70 26L-102 32" stroke="#a87424" strokeWidth={2} strokeLinecap="round" />
      <path d="M-66 24Q0 26 84 8" stroke="#8a5528" strokeWidth={6.500} strokeLinecap="round" fill="none" />
      <path d="M-68 17L-66 31" stroke={c.band} strokeWidth={6} strokeLinecap="round" />
      {/* Cat */}
      <path className="cat-tail" d="M-60 12Q-78 6 -72 -10" stroke="#1a1230" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M-62 20Q-62 -2 -48 -2Q-36 0 -36 20Z" fill="#1a1230" />
      <path d="M-56 -8L-57 -24L-48 -18H-42L-34 -24L-34 -8Q-36 2 -45 2Q-55 2 -56 -8Z" fill="#1a1230" />
      <circle cx={-49} cy={-10} r={3.200} fill="#d8ff5c" />
      <circle cx={-39} cy={-10} r={3.200} fill="#d8ff5c" />
      <path d="M-48.500 -10h.1M-38.500 -10h.1" stroke="#1a1230" strokeWidth={2.600} strokeLinecap="round" />
      {/* Legs */}
      <path d="M10 18Q26 24 26 42" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M10 18Q26 24 26 42" stroke={c.sock} strokeWidth={9} fill="none" strokeDasharray="5 5" />
      <path d="M20 40H31L33 47Q46 46 48 38Q54 52 42 56H20Z" fill="#1a1230" />
      {/* Dress and arm */}
      <path d="M-4 -26Q10 -32 18 -22Q22 -4 28 16Q4 32 -28 20Q-12 2 -4 -26Z" fill={c.dress} />
      <path d="M-28 20Q4 32 28 16L25 8Q2 22 -20 11Z" fill={c.dark} opacity={0.7} />
      <path d="M8 -18Q24 -8 42 6" stroke={c.dress} strokeWidth={12} strokeLinecap="round" fill="none" />
      <circle cx={46} cy={10} r={6} fill={c.skin} />
      {/* Head */}
      <path className="witch-hair" d="M-2 -58C-18 -56 -20 -40 -38 -36C-30 -32 -26 -32 -24 -28C-16 -20 0 -22 8 -30Z" fill={c.hair} />
      <circle cx={12} cy={-42} r={18} fill={c.skin} />
      <path d="M29 -44Q39 -40 29 -35Z" fill={c.skin} />
      <path d="M-5 -46Q0 -58 16 -58Q4 -50 0 -36Z" fill={c.hair} />
      <circle cx={13} cy={-44} r={3.200} fill="#23162b" />
      <circle cx={24} cy={-44} r={3.200} fill="#23162b" />
      <path d="M14 -45.500h.1M25 -45.500h.1" stroke="#fff" strokeWidth={1.800} strokeLinecap="round" />
      <path d="M10 -36Q19 -33 26 -36Q23 -26 17 -27Q12 -28 10 -36Z" fill="#8a2347" />
      <ellipse cx={8} cy={-37} rx={4} ry={2.600} fill="#ff7e9a" opacity={0.55} />
      {/* Hat */}
      <path d="M-4 -58Q-6 -82 -34 -94Q0 -98 28 -60Z" fill={c.hat} />
      <path d="M-5 -60Q12 -68 28 -61L26 -68Q12 -75 -6 -68Z" fill={c.band} />
      <ellipse cx={12} cy={-57} rx={31} ry={6} transform="rotate(-3 12 -57)" fill={c.hat} />
    </svg>
  );
};
