import { memo, type ReactNode } from 'react';
import type { WizardId } from '../../data/wizards';
import { hairs, Part, rng, smooth, Texture, type Pt } from '../creature/parts';

/**
 * The wizards. Feet at (0, 0), about 290 tall with the hat, turned a little to the right;
 * the grumpy ones are mirrored so they face the friendly ones.
 */

export type Mood = 'smile' | 'grumpy' | 'oh' | 'laugh' | 'sleep';

const INK = '#23162b';

/* ---------- Hats: the middle of the brim is at (0, 0) ---------- */

const star = (x: number, y: number, r: number) =>
  `${Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 - 90) * (Math.PI / 180);
    const k = i % 2 ? r * 0.45 : r;
    return `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`;
  }).join('')}Z`;

const moon = (x: number, y: number, r: number) =>
  `M${x} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * 0.35}A${r * 0.8} ${r * 0.8} 0 0 1 ${x} ${y - r}Z`;

function Brim({ w, color, under }: { w: number; color: string; under: string }) {
  return (
    <>
      <ellipse cy={5} rx={w} ry={13} fill={under} />
      <Part d={smooth([[-w, 0], [-w * 0.55, -11], [0, -14], [w * 0.55, -11], [w, 0], [w * 0.55, 10], [0, 13], [-w * 0.55, 10]])} fill={color} shade={0.8} />
    </>
  );
}

const HATS: Record<WizardId, ReactNode> = {
  pip: (
    <>
      <Brim w={60} color="#2596a8" under="#0f4f5e" />
      <Part d="M-39 -4C-34 -34 -24 -62 -6 -84C-16 -92 -36 -92 -56 -78C-44 -106 -12 -116 8 -100C24 -86 34 -40 39 -4Q0 12 -39 -4Z" fill="#2fb0c0">
        <path d="M-12 -78Q-4 -62 -2 -40M14 -92Q22 -60 22 -34" stroke="#0f4f5e" strokeOpacity={0.35} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`${star(-14, -40, 8)}${star(18, -56, 7)}${star(4, -88, 5)}`} fill="#ffe27a" />
      </Part>
      <path d="M-39 -10Q0 8 39 -10L41 2Q0 20 -41 2Z" fill="#ff9d3c" />
      <path d={star(-60, -72, 12)} fill="#ffd23f" stroke="#e09a1a" strokeWidth={1.5} strokeLinejoin="round" />
    </>
  ),
  mimi: (
    <>
      <Brim w={64} color="#e8577e" under="#8a2347" />
      <Part d="M-40 -4C-36 -40 -20 -78 8 -106C20 -116 38 -112 46 -96C34 -100 26 -92 26 -80C32 -56 38 -30 40 -4Q0 12 -40 -4Z" fill="#f2698f">
        <path d={`${moon(-10, -44, 10)}${moon(12, -78, 7)}`} fill="#fff1c9" />
        <path d="M22 -42h.1M-22 -24h.1M2 -62h.1M28 -22h.1" stroke="#fff1c9" strokeWidth={6} strokeLinecap="round" />
      </Part>
      <path d="M-40 -10Q0 8 40 -10L42 2Q0 20 -42 2Z" fill="#7b4bc0" />
      <g transform="translate(-28 0)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy={-8} rx={5.5} ry={8} fill="#fff" transform={`rotate(${a})`} />
        ))}
        <circle r={5} fill="#ffc83d" />
      </g>
    </>
  ),
  grumble: (
    <>
      <Brim w={68} color="#4f3569" under="#241531" />
      <Part d="M-44 -4C-44 -26 -36 -38 -34 -52C-32 -64 -18 -66 -14 -78C-8 -96 18 -98 44 -76C34 -78 24 -74 24 -62C38 -48 42 -26 44 -4Q0 12 -44 -4Z" fill="#5d3f7c">
        <path d="M-34 -48Q-6 -34 28 -54M-16 -74Q4 -62 24 -68" stroke="#241531" strokeOpacity={0.5} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M4 -40L30 -44L34 -20L8 -16Z" fill="#8a5a3c" />
        <path d="M4 -40L30 -44L34 -20L8 -16Z" fill="none" stroke="#f0d9a8" strokeWidth={2.4} strokeDasharray="5 4" />
      </Part>
      <path d="M-44 -10Q0 8 44 -10L46 2Q0 20 -46 2Z" fill="#241531" />
      <rect x={-12} y={-6} width={22} height={17} rx={3} fill="none" stroke="#c9a24a" strokeWidth={4} />
    </>
  ),
  crabby: (
    <>
      <Brim w={62} color="#2c5a48" under="#10291f" />
      <Part d="M-36 -4C-32 -40 -28 -66 -12 -92C-4 -108 -14 -116 -30 -116C-14 -136 18 -128 18 -102C18 -86 14 -76 22 -58C30 -40 34 -20 36 -4Q0 12 -36 -4Z" fill="#357058">
        <path d="M36 -4L-8 -46M36 -4L6 -58M36 -4L-20 -22M10 -8Q14 -18 22 -22Q26 -28 34 -30M-6 -12Q0 -28 12 -36Q20 -44 32 -46" stroke="#d8f0e2" strokeOpacity={0.65} strokeWidth={1.8} fill="none" />
      </Part>
      <path d="M-36 -10Q0 8 36 -10L38 2Q0 20 -38 2Z" fill="#c64b2f" />
      <g className="wz-spider">
        <path d="M-48 4V34" stroke="#e8e4f0" strokeWidth={1.4} />
        <path d="M-58 32q-6 2 -6 9M-58 38q-4 4 -2 10M-38 32q6 2 6 9M-38 38q4 4 2 10" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
        <circle cx={-48} cy={39} r={9} fill={INK} />
        <circle cx={-51} cy={38} r={2.8} fill="#fff" />
        <circle cx={-44} cy={38} r={2.8} fill="#fff" />
        <path d="M-51 38h.1M-44 38h.1" stroke="#000" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    </>
  ),
};

export const Hat = memo(function Hat({ id }: { id: WizardId }) {
  return <>{HATS[id]}</>;
});

/* ---------- Looks ---------- */

interface Look {
  skin: string;
  blush: string;
  iris: string;
  brow: string;
  robe: string;
  trim: string;
  dark: string;
  /** Body width; 1 is a child. */
  wide: number;
  shoe: string;
  pattern: ReactNode;
  /** Head outline, around (0, 0). */
  head: Pt[];
  /** Behind the head, and over the face. */
  back?: ReactNode;
  front?: ReactNode;
  nose: ReactNode;
  /** Under the hat, seen once it flies away. */
  crown?: ReactNode;
  /** Top of the head, where the brim sits. */
  brimY: number;
  wand: { wood: string; dark: string; tip: string };
}

const ROUND: Pt[] = [[0, -42], [28, -34], [42, -8], [38, 18], [20, 36], [0, 40], [-20, 36], [-38, 18], [-42, -8], [-28, -34]];

function puffs(seed: number, spots: [number, number, number][], color: string, light: string) {
  const rand = rng(seed);
  return spots.map(([x, y, r]) => (
    <g key={`${x} ${y}`}>
      <circle cx={x} cy={y} r={r} fill={color} />
      <path
        d={Array.from({ length: 7 }, () => {
          const a = rand() * 6.28;
          const k = rand() * r * 0.65;
          return `M${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}q3 -5 6 0`;
        }).join('')}
        stroke={light}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ));
}

const LOOKS: Record<WizardId, Look> = {
  pip: {
    skin: '#ffd9b8',
    blush: '#ff9c86',
    iris: '#2f8f5b',
    brow: '#c9541f',
    robe: '#2f6fc4',
    trim: '#ffd04a',
    dark: '#1c3f7a',
    wide: 1,
    shoe: '#8a4a2a',
    pattern: <path d={`${star(-34, -40, 8)}${star(28, -28, 9)}${star(-16, -78, 6)}${star(30, -80, 6)}${star(-46, -14, 5)}`} fill="#ffe27a" />,
    head: ROUND,
    back: <>{puffs(3, [[-38, 2, 15], [-42, -14, 14], [40, -6, 13], [42, -20, 11], [-32, 18, 11]], '#e8682a', '#ffab66')}</>,
    front: (
      <>
        {puffs(5, [[-26, -30, 12], [-10, -34, 11], [8, -35, 11], [25, -31, 11]], '#ee7430', '#ffb877')}
        <path d="M-14 12h.1M-20 8h.1M-10 7h.1M31 11h.1M35 7h.1M26 7h.1" stroke="#d98a5c" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
    nose: <path d="M4 6Q12 10 8 15Q3 17 0 14" stroke="#d08a62" strokeWidth={3} fill="none" strokeLinecap="round" />,
    brimY: -34,
    wand: { wood: '#a8683a', dark: '#5e3417', tip: '#ffe27a' },
  },
  mimi: {
    skin: '#8d5534',
    blush: '#c9634a',
    iris: '#4a2a18',
    brow: '#2a1712',
    robe: '#8a56cf',
    trim: '#ff9ec0',
    dark: '#4c2b80',
    wide: 1,
    shoe: '#e8577e',
    pattern: <path d={`${moon(-34, -36, 8)}${moon(30, -30, 8)}${moon(-14, -74, 6)}${moon(32, -80, 5)}`} fill="#ffe9a8" />,
    head: ROUND,
    back: <>{puffs(9, [[-48, 8, 21], [48, 8, 21], [-34, -14, 14], [36, -14, 13]], '#2a1712', '#6b4433')}</>,
    front: (
      <>
        {puffs(12, [[-24, -30, 11], [-8, -34, 10], [8, -34, 10], [24, -30, 11]], '#2f1b14', '#6b4433')}
        <path d="M-46 -8h14M34 -8h14" stroke="#ffd04a" strokeWidth={6} strokeLinecap="round" />
      </>
    ),
    nose: <path d="M2 11Q8 16 14 10" stroke="#5f331d" strokeWidth={3} fill="none" strokeLinecap="round" />,
    brimY: -34,
    wand: { wood: '#d9b98a', dark: '#8a6236', tip: '#ff9ec0' },
  },
  grumble: {
    skin: '#e9b08d',
    blush: '#d8604a',
    iris: '#6b4a1e',
    brow: '#5a4a6e',
    robe: '#5b2f55',
    trim: '#a8843c',
    dark: '#2c1430',
    wide: 1.28,
    shoe: '#2a1a16',
    pattern: (
      <>
        <path d="M-44 -44L-20 -48L-16 -22L-42 -18Z" fill="#7d6a3a" />
        <path d="M-44 -44L-20 -48L-16 -22L-42 -18Z" fill="none" stroke="#f0d9a8" strokeWidth={2.2} strokeDasharray="5 4" />
        <path d="M24 -30L46 -34L48 -12L26 -8Z" fill="#46617a" />
        <path d="M24 -30L46 -34L48 -12L26 -8Z" fill="none" stroke="#f0d9a8" strokeWidth={2.2} strokeDasharray="5 4" />
      </>
    ),
    head: [[0, -40], [30, -32], [46, -4], [42, 20], [22, 36], [0, 40], [-22, 36], [-42, 20], [-46, -4], [-30, -32]],
    back: <ellipse cx={-46} cy={4} rx={9} ry={12} fill="#d99a78" />,
    front: (
      <>
        <Part d={smooth([[-47, -4], [-36, 14], [-14, 20], [6, 18], [28, 20], [44, 12], [48, -4], [58, 24], [50, 58], [30, 84], [4, 102], [-20, 86], [-46, 62], [-58, 28]])} fill="#8f7fae" shade={0.8}>
          <Texture d={hairs(21, [-60, 0, 116, 96], 130, 5, 20)} dark="#3f3357" opacity={0.45} width={1.8} />
          <Texture d={hairs(22, [-56, 4, 108, 86], 50, -4, 18)} dark="#e6dcf6" opacity={0.6} width={1.6} />
        </Part>
      </>
    ),
    nose: (
      <>
        <Part d={smooth([[-6, 2], [4, -8], [18, -5], [24, 6], [16, 17], [0, 16], [-8, 10]])} fill="#e0705a" />
        <path d="M4 -2q6 -3 10 0" stroke="#fff" strokeOpacity={0.7} strokeWidth={3} strokeLinecap="round" fill="none" />
      </>
    ),
    crown: (
      <>
        <ellipse cx={-10} cy={-32} rx={14} ry={5} fill="#fff" opacity={0.55} transform="rotate(-16 -10 -32)" />
        <path d="M4 -39Q0 -56 10 -60M6 -39Q14 -52 22 -50M2 -39Q-10 -50 -14 -48" stroke="#8f7fae" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      </>
    ),
    brimY: -30,
    wand: { wood: '#5a4334', dark: '#22160f', tip: '#b79af0' },
  },
  crabby: {
    skin: '#b9cf9c',
    blush: '#8fb06a',
    iris: '#a86a12',
    brow: '#2a2a34',
    robe: '#29453d',
    trim: '#c64b2f',
    dark: '#122620',
    wide: 0.86,
    shoe: '#1c1420',
    pattern: (
      <>
        <path d="M-52 -2L-20 -40M-52 -2L-34 -52M-52 -2L-8 -22M-46 -24Q-34 -26 -30 -14M-42 -40Q-22 -40 -14 -18" stroke="#d8f0e2" strokeOpacity={0.55} strokeWidth={2} fill="none" />
        <path d="M22 -70h.1M30 -48h.1M22 -26h.1" stroke="#c64b2f" strokeWidth={7} strokeLinecap="round" />
      </>
    ),
    head: [[0, -44], [26, -36], [37, -10], [32, 16], [18, 38], [4, 50], [-12, 40], [-30, 18], [-37, -10], [-26, -36]],
    back: (
      <Part d={smooth([[-20, -36], [-44, -10], [-54, 28], [-60, 64], [-48, 58], [-44, 72], [-32, 58], [-24, 66], [0, 40], [26, 62], [34, 50], [46, 62], [46, 24], [40, -10], [20, -36]])} fill="#4b4a5e" shade={0.8}>
        <Texture d={hairs(31, [-58, -30, 110, 90], 90, 1, 24)} dark="#c9c6dc" opacity={0.6} width={1.8} />
      </Part>
    ),
    front: <path d="M-34 -22Q-20 -30 -18 -6M34 -22Q24 -30 24 -14" stroke="#4b4a5e" strokeWidth={8} fill="none" strokeLinecap="round" />,
    nose: (
      <>
        <Part d={smooth([[0, -4], [12, 0], [32, 14], [36, 22], [26, 22], [8, 18], [-4, 12]])} fill="#a8c088" />
        <circle cx={19} cy={8} r={3} fill="#7d9a58" />
      </>
    ),
    crown: <path d="M-24 -36Q0 -50 24 -36L16 -30H-16Z M-6 -44Q-20 -62 -26 -56M4 -45Q6 -66 14 -62M10 -42Q26 -58 32 -50" fill="#4b4a5e" stroke="#4b4a5e" strokeWidth={4} strokeLinecap="round" />,
    brimY: -36,
    wand: { wood: '#6e3226', dark: '#2c0f0b', tip: '#ff8a4c' },
  },
};

/* ---------- Faces ---------- */

function Eyes({ look, mood, grumpy }: { look: Look; mood: Mood; grumpy: boolean }) {
  if (mood === 'laugh') {
    return <path d="M-22 -4Q-13 -17 -4 -4M14 -4Q23 -17 32 -4" stroke={INK} strokeWidth={4.6} fill="none" strokeLinecap="round" />;
  }
  if (mood === 'sleep') {
    return <path d="M-23 -8Q-13 3 -3 -8M13 -8Q23 3 33 -8" stroke={INK} strokeWidth={4.6} fill="none" strokeLinecap="round" />;
  }
  const wide = mood === 'oh' ? 1.15 : 1;
  const lid = grumpy && mood === 'grumpy';
  return (
    <>
      {[-13, 23].map((x) => (
        <g key={x} transform={`translate(${x} -7) scale(${wide})`}>
          <ellipse rx={10.5} ry={12.5} fill="#fff" stroke={INK} strokeWidth={1.6} />
          <circle cx={2.5} cy={1.5} r={7} fill={look.iris} />
          <circle cx={3} cy={1.5} r={4.2} fill="#0d0810" />
          <circle cx={5.5} cy={-2} r={2.4} fill="#fff" />
          {lid ? (
            <path d="M-12 -14H12V-2Q0 -7 -12 -2Z" fill={look.skin} stroke={INK} strokeWidth={1.4} />
          ) : (
            <ellipse className="blink" rx={11.5} ry={13.5} fill={look.skin} />
          )}
        </g>
      ))}
    </>
  );
}

const BROWS: Record<Mood, string> = {
  smile: 'M-25 -26Q-14 -33 -3 -27M13 -27Q24 -33 35 -26',
  laugh: 'M-25 -27Q-14 -35 -3 -29M13 -29Q24 -35 35 -27',
  oh: 'M-25 -31Q-14 -40 -3 -32M13 -32Q24 -40 35 -31',
  sleep: 'M-25 -24Q-14 -29 -3 -25M13 -25Q24 -29 35 -24',
  grumpy: 'M-28 -28Q-12 -26 -1 -16M11 -16Q22 -26 38 -28',
};

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'smile':
      return <path d="M-10 21Q6 34 22 20" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
    case 'grumpy':
      return <path d="M-8 30Q6 20 20 30" stroke={INK} strokeWidth={4.4} fill="none" strokeLinecap="round" />;
    case 'sleep':
      return <ellipse className="snore-mouth" cx={6} cy={26} rx={6} ry={6} fill="#5a1626" stroke={INK} strokeWidth={2} />;
    case 'oh':
      return <ellipse cx={6} cy={26} rx={7} ry={8.5} fill="#5a1626" stroke={INK} strokeWidth={2} />;
    case 'laugh':
      return (
        <>
          <path d="M-14 18Q6 23 26 17Q24 41 6 41Q-12 41 -14 18Z" fill="#5a1626" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M-11 20Q6 24 23 19.500L22 25Q6 29 -9 26Z" fill="#fff" />
          <ellipse cx={6} cy={36.500} rx={9} ry={4} fill="#ff7f8f" />
        </>
      );
  }
}

/* ---------- Wands ---------- */

/** A carved wooden wand along +x: a turned handle held in the hand, then a long, thin, slightly uneven shaft. */
function Wand({ look }: { look: Look }) {
  const { wood, dark, tip } = look.wand;
  return (
    <g className="wz-wand">
      <Part d="M22 -3.600C40 -4.400 52 -2.400 66 -2.900C78 -3.200 90 -1.400 100 -0.900Q102 0 100 0.900C90 1.600 78 2 66 2.500C52 3 40 3.200 22 3.600Z" fill={wood} />
      <path d="M32 -1.500Q50 0.500 70 -1M44 1.600Q60 0.200 84 0.600" stroke={dark} strokeOpacity={0.6} strokeWidth={1} fill="none" strokeLinecap="round" />
      <Part d="M-22 0C-24 -6 -16 -7.500 -13 -4C-8 -7 2 -7 8 -4.500C13 -7 19 -7 23 -4.500Q26 0 23 4.500C19 7 13 7 8 4.500C2 7 -8 7 -13 4C-16 7.500 -24 6 -22 0Z" fill={dark} />
      <path d="M-13 -4V4M-2 -6Q1 0 -4 6M4 -5.500Q7 0 2 5.800M12 -5.500V5.500M17 -6V6" stroke={wood} strokeWidth={1.800} fill="none" strokeLinecap="round" />
      <circle className="wand-glow" cx={101} r={9} fill={tip} opacity={0.5} />
      <circle cx={101} r={2.600} fill="#fffbe0" />
    </g>
  );
}

/* ---------- The whole wizard ---------- */

/** A sleeve along +x from the shoulder, with a hand at the end. */
function Sleeve({ look, children }: { look: Look; children?: ReactNode }) {
  return (
    <>
      {children}
      <circle cx={60} cy={1} r={10} fill={look.skin} />
      <path d="M57 -7q8 1 11 6M58 6q5 1 8 -1" stroke={INK} strokeOpacity={0.35} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Part d="M-10 -10Q24 -16 54 -19Q61 0 54 20Q22 16 -8 13Q-20 0 -10 -10Z" fill={look.robe} limb />
      <path d="M52 -19Q61 0 52 20" stroke={look.trim} strokeWidth={6} fill="none" strokeLinecap="round" />
    </>
  );
}

interface Props {
  id: WizardId;
  mood: Mood;
  /** Off while the hat is somewhere else. */
  hat?: boolean;
  /** A borrowed hat, worn on top of its own. */
  extraHat?: WizardId;
}

export const Wizard = memo(function Wizard({ id, mood, hat = true, extraHat }: Props) {
  const look = LOOKS[id];
  const grumpy = id === 'grumble' || id === 'crabby';
  return (
    <g className={`wizard wz-${id}`}>
      <ellipse cy={2} rx={66 * look.wide} ry={9} fill="#0a0614" opacity={0.4} />
      <g className="wz-body">
        <g transform={`translate(${-30 * look.wide} -112)`}>
          <g className="wz-arm-far">
            <Sleeve look={look} />
          </g>
        </g>
        <g transform={`scale(${look.wide} 1)`}>
          <Part d="M-38 -10Q-40 2 -24 2H-4Q-2 -12 -20 -16Z" fill={look.shoe} />
          <Part d="M4 -10Q2 2 16 2H40Q44 -8 26 -14Z" fill={look.shoe} />
          <Part d="M-24 -130C-44 -120 -48 -62 -62 -10Q-32 2 0 2Q32 2 62 -10C48 -62 44 -120 24 -130Q0 -138 -24 -130Z" fill={look.robe}>
            {look.pattern}
            <path d="M-26 -90Q-30 -40 -40 -6M26 -92Q30 -44 38 -6M0 -56Q-3 -28 -2 2" stroke={look.dark} strokeOpacity={0.45} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M-64 -12Q-32 -1 0 -1Q32 -1 64 -12L64 8H-64Z" fill={look.trim} />
            <path d="M-50 -66Q0 -50 50 -66L51 -53Q0 -38 -51 -53Z" fill={look.dark} />
          </Part>
          <rect x={-10} y={-60} width={20} height={17} rx={4} fill="none" stroke={look.trim} strokeWidth={5} />
        </g>
        <g transform="translate(0 -158)">
          <g className="wz-head">
            {look.back}
            <Part d={smooth(look.head)} fill={look.skin} shade={0.55} />
            <ellipse cx={-26} cy={14} rx={8} ry={5} fill={look.blush} opacity={0.5} />
            <ellipse cx={34} cy={13} rx={7} ry={5} fill={look.blush} opacity={0.5} />
            {!hat && look.crown}
            {id !== 'grumble' && look.front}
            <Eyes look={look} mood={mood} grumpy={grumpy} />
            {id === 'grumble' && look.front}
            <Mouth mood={mood} />
            {id === 'grumble' && (
              <Part d={smooth([[6, 13], [22, 11], [40, 22], [50, 18], [40, 32], [22, 28], [6, 21], [-10, 28], [-28, 32], [-38, 18], [-28, 22], [-10, 11]])} fill="#a99ac6" shade={0.5} />
            )}
            {look.nose}
            <path d={BROWS[mood]} stroke={look.brow} strokeWidth={grumpy ? 8 : 5} fill="none" strokeLinecap="round" />
            {hat && (
              <g transform={`translate(0 ${look.brimY})`}>
                <g className="wz-hat">
                  <Hat id={id} />
                </g>
              </g>
            )}
            {extraHat && (
              <g className="wz-extra-hat" transform={`translate(4 ${look.brimY - 62}) rotate(9) scale(0.9)`}>
                <Hat id={extraHat} />
              </g>
            )}
          </g>
        </g>
        <g transform={`translate(${28 * look.wide} -110)`}>
          <g className="wz-arm">
            <Sleeve look={look}>
              <g transform="translate(62 1)">
                <Wand look={look} />
              </g>
            </Sleeve>
          </g>
        </g>
      </g>
    </g>
  );
});
