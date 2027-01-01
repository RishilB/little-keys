import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Witch } from './Skyline';

/** Six merry witches, each with her own way to fly. All face right; the path turns them round. */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;
const INK = '#23162b';

interface HeadProps {
  skin: string;
  hat: string;
  band: string;
  /** Drawn behind the head. */
  hair: ReactNode;
  /** Drawn over the forehead. */
  fringe: string;
  hairColor: string;
  /** Instead of plain eyes. */
  eyes?: ReactNode;
  tilt?: number;
}

/** About 36 wide, with the middle of the face at (0, 0). */
const Head = ({ skin, hat, band, hair, fringe, hairColor, eyes, tilt = 0 }: HeadProps) => (
  <g>
    {hair}
    <circle r={19} fill={skin} />
    <path d="M17 -2Q28 2 17 8Z" fill={skin} />
    <path d={fringe} fill={hairColor} />
    {eyes ?? (
      <>
        <circle cx={1} cy={-2} r={3.400} fill={INK} />
        <circle cx={12} cy={-2} r={3.400} fill={INK} />
        <path d="M2 -3.500h.1M13 -3.500h.1" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
      </>
    )}
    <path d="M-3 7Q7 10 14 7Q11 17 5 16Q-1 15 -3 7Z" fill="#8a2347" />
    <ellipse cx={-6} cy={5} rx={4.500} ry={3} fill="#ff7e9a" opacity={0.6} />
    <g transform={`rotate(${tilt} 0 -16)`}>
      <path d="M-17 -16Q-18 -42 -44 -54Q-10 -58 17 -18Z" fill={hat} />
      <path d="M-18 -18Q0 -26 17 -19L15 -26Q0 -33 -18 -26Z" fill={band} />
      <ellipse cy={-15} rx={32} ry={6.500} fill={hat} />
    </g>
  </g>
);

const sock = (d: string, color: string) => (
  <>
    <path d={d} stroke="#fff" strokeWidth={8.500} fill="none" strokeLinecap="round" />
    <path d={d} stroke={color} strokeWidth={8.500} fill="none" strokeDasharray="5 5" />
  </>
);

const Dust = ({ x, y, colors }: { x: number; y: number; colors: [string, string] }) => (
  <>
    {[0, 1, 2].map((i) => (
      <path key={i} className="broom-dust" style={v({ '--i': i * 1.33 })} transform={`translate(${x} ${y + i * 8})`} d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill={colors[i % 2]} />
    ))}
  </>
);

/** A very small witch, still learning, on a very small broom. */
const Little = () => (
  <svg className="witch" viewBox="-90 -92 170 150">
    <ellipse cx={-4} cy={-14} rx={70} ry={58} fill="#fff" opacity={0} />
    <Dust x={-84} y={6} colors={['#9ef0ff', '#ffd1ec']} />
    <path d="M-44 14Q-74 0 -82 8L-74 13L-85 17L-74 21L-82 29Q-62 32 -42 22Z" fill="#f0c25a" />
    <path d="M-46 18Q0 20 60 6" stroke="#a56a3a" strokeWidth={6} strokeLinecap="round" fill="none" />
    <path d="M-45 12L-44 24" stroke="#5fd0e8" strokeWidth={5} strokeLinecap="round" />
    {sock('M6 14Q14 22 10 34', '#ff7eb6')}
    <path d="M4 32H16Q28 32 28 24Q34 38 24 42H5Z" fill="#7a3fa8" />
    <path d="M-8 -16Q6 -22 14 -14Q20 2 26 12Q0 30 -26 14Q-16 0 -8 -16Z" fill="#ff8fc4" />
    <path d="M-26 14Q0 30 26 12L23 6Q0 20 -21 7Z" fill="#fff" opacity={0.75} />
    <path d="M6 -8Q20 -2 32 6" stroke="#ff8fc4" strokeWidth={10} strokeLinecap="round" fill="none" />
    <circle cx={35} cy={8} r={5.500} fill="#f3c19a" />
    <g transform="translate(6 -34) scale(1.12)">
      <Head
        skin="#f3c19a"
        hat="#7a3fa8"
        band="#5fd0e8"
        hairColor="#5a3420"
        fringe="M-18 -6Q-12 -20 14 -14Q2 -10 -2 -6Q-10 -8 -18 -6Z"
        hair={
          <g className="witch-hair">
            <path d="M-15 0Q-34 -6 -36 12Q-28 18 -18 10Z" fill="#5a3420" />
            <path d="M-15 -1Q-22 -8 -20 7Z" fill="#5fd0e8" stroke="#5fd0e8" strokeWidth={4} strokeLinejoin="round" />
          </g>
        }
        eyes={
          <>
            <path d="M-4 -2H-16" stroke="#ffd84a" strokeWidth={2.500} />
            <circle cx={1} cy={-2} r={7.500} fill="#fff" stroke="#ffd84a" strokeWidth={2.500} />
            <circle cx={15} cy={-2} r={6.500} fill="#fff" stroke="#ffd84a" strokeWidth={2.500} />
            <circle cx={3} cy={-1} r={3.600} fill={INK} />
            <circle cx={16} cy={-1} r={3.400} fill={INK} />
          </>
        }
      />
    </g>
  </svg>
);

/** A cosy granny who would rather sit down: she flies her cauldron and paddles with a spoon. */
const Granny = () => (
  <svg className="witch" viewBox="-95 -125 190 200">
    <ellipse cy={-16} rx={74} ry={82} fill="#fff" opacity={0} />
    {[-16, 2, 20].map((x, i) => (
      <circle key={x} className="pot-puff" style={v({ '--i': i })} cx={x} cy={56} r={8} fill={i % 2 ? '#d8ccff' : '#b6f57c'} />
    ))}
    <path d="M-30 -20Q-34 -50 -8 -54Q24 -54 28 -20L30 6H-32Z" fill="#5e8f4a" />
    <path d="M-34 -14Q-34 -52 -6 -54Q26 -54 32 -16Q16 -4 6 -22Q-8 -2 -34 -14Z" fill="#e8809a" />
    <path d="M-24 -20h.1M-10 -34h.1M14 -38h.1M20 -20h.1" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    <g transform="translate(2 -68) scale(1.06)">
      <Head
        skin="#e9b58f"
        hat="#3f5a34"
        band="#e8809a"
        tilt={-8}
        hairColor="#e6e2f0"
        fringe="M-19 -4Q-16 -20 16 -15Q4 -8 -4 -8Q-12 -8 -19 -4Z"
        hair={<circle cx={-20} cy={5} r={11} fill="#d2cde2" />}
        eyes={
          <>
            <path d="M-3 -3Q1 -8 5 -3M9 -3Q13 -8 17 -3" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M-4 3A5.500 5.500 0 0 0 7 3ZM8 3A5.500 5.500 0 0 0 19 3Z" fill="#dff6ff" fillOpacity={0.5} stroke="#c79a4a" strokeWidth={2} />
          </>
        }
      />
    </g>
    <g className="granny-spoon">
      <path d="M36 -34L62 34" stroke="#b9814a" strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={65} cy={42} rx={10} ry={14} transform="rotate(-20 65 42)" fill="#d09a60" />
      <path d="M22 -34Q32 -32 42 -18" stroke="#e8809a" strokeWidth={13} strokeLinecap="round" fill="none" />
      <circle cx={43} cy={-16} r={7} fill="#e9b58f" />
    </g>
    <path d="M-52 -8Q-64 28 -36 46H36Q64 28 52 -8Z" fill="#3a3550" />
    <path d="M-44 4Q-50 26 -32 38" stroke="#6b6490" strokeWidth={6} strokeLinecap="round" fill="none" />
    <ellipse cy={-8} rx={56} ry={9} fill="none" stroke="#55507a" strokeWidth={8} />
    <path d="M-56 -8A56 9 0 0 0 56 -8" stroke="#6b6490" strokeWidth={8} fill="none" strokeLinecap="round" />
  </svg>
);

/** Lets the wind do the work. */
const Floaty = () => (
  <svg className="witch" viewBox="-80 -152 160 240">
    <ellipse cy={-30} rx={66} ry={112} fill="#fff" opacity={0} />
    <g className="umbrella">
      <path d="M0 -146V-62" stroke="#8a5528" strokeWidth={5} strokeLinecap="round" />
      <path d="M-70 -92Q-62 -142 0 -142Q62 -142 70 -92Q52 -104 35 -92Q18 -104 0 -92Q-18 -104 -35 -92Q-52 -104 -70 -92Z" fill="#ff9d3c" />
      <path d="M-35 -92Q-32 -130 0 -142Q32 -130 35 -92Q18 -104 0 -92Q-18 -104 -35 -92Z" fill="#8b3fc0" />
      <circle cy={-145} r={4.500} fill="#ffd84a" />
    </g>
    {sock('M-7 34Q-10 48 -4 60', '#ff9d3c')}
    {sock('M9 34Q14 46 22 54', '#ff9d3c')}
    <path d="M-10 58H2Q12 58 13 51Q18 65 8 69H-9Z" fill={INK} />
    <path d="M16 50L26 57Q34 62 39 57Q38 71 27 68L12 58Z" fill={INK} />
    <path d="M-12 -18Q0 -24 12 -18Q20 12 34 34Q0 48 -32 34Q-18 10 -12 -18Z" fill="#4b62d6" />
    <path d="M-32 34Q0 48 34 34L30 27Q0 40 -28 27Z" fill="#ffd84a" />
    <path d="M-10 20h.1M8 8h.1M14 24h.1M-4 0h.1" stroke="#ffd84a" strokeWidth={6} strokeLinecap="round" />
    <path d="M-8 -12Q-26 -2 -32 10" stroke="#4b62d6" strokeWidth={11} strokeLinecap="round" fill="none" />
    <circle cx={-34} cy={13} r={6} fill="#7a4a2c" />
    <path d="M-50 20Q-34 8 -20 20L-22 38H-48Z" fill="#c0392f" />
    <path d="M-42 20Q-35 8 -28 20" stroke="#7d1f1a" strokeWidth={3} fill="none" />
    <g transform="translate(-2 -38)">
      <Head
        skin="#7a4a2c"
        hat="#27357f"
        band="#ff9d3c"
        hairColor="#1d1226"
        fringe="M-19 -4Q-14 -20 14 -15Q4 -10 0 -7Q-10 -10 -19 -4Z"
        hair={
          <g fill="#1d1226">
            {[[-16, -8, 11], [-22, 4, 11], [-16, 15, 10], [16, -8, 8]].map(([x, y, r]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r={r} />
            ))}
          </g>
        }
      />
    </g>
    <path d="M10 -12Q18 -36 2 -58" stroke="#4b62d6" strokeWidth={11} strokeLinecap="round" fill="none" />
    <circle cx={1} cy={-62} r={7} fill="#7a4a2c" />
  </svg>
);

/** Stands up on her broom like a surfboard. */
const Surfer = () => (
  <svg className="witch" viewBox="-120 -142 220 200">
    <ellipse cx={-8} cy={-42} rx={84} ry={88} fill="#fff" opacity={0} />
    <Dust x={-112} y={14} colors={['#8be04e', '#ffe27a']} />
    <path d="M-62 24Q-96 8 -110 16L-101 22L-114 27L-101 31L-110 40Q-88 43 -60 32Z" fill="#e0a848" />
    <path d="M-64 28Q0 32 88 12" stroke="#6b3d20" strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d="M-64 21L-62 35" stroke="#ff5f7a" strokeWidth={6} strokeLinecap="round" />
    {sock('M-8 -20Q-30 -8 -28 14', '#6fd3ff')}
    {sock('M6 -20Q28 -12 26 10', '#6fd3ff')}
    <path d="M-36 12H-22Q-10 14 -9 24H-36Z" fill="#ff5f7a" />
    <path d="M18 8L32 5Q44 6 46 14L20 20Z" fill="#ff5f7a" />
    <path d="M-10 -60Q4 -66 14 -58Q20 -38 26 -20Q0 -6 -26 -18Q-14 -38 -10 -60Z" fill="#2fb5a0" />
    <path d="M-22 -26Q0 -14 24 -28L26 -20Q0 -6 -26 -18Z" fill="#177a6c" />
    <path className="witch-cape surfer-scarf" d="M-4 -60Q-30 -66 -44 -56Q-58 -48 -72 -56Q-62 -40 -44 -44Q-26 -46 -4 -50Z" fill="#ff5f7a" />
    <path d="M-4 -54Q-26 -52 -42 -34" stroke="#2fb5a0" strokeWidth={11} strokeLinecap="round" fill="none" />
    <circle cx={-45} cy={-31} r={6} fill="#ffdcc2" />
    <path d="M10 -54Q34 -56 50 -70" stroke="#2fb5a0" strokeWidth={11} strokeLinecap="round" fill="none" />
    <circle cx={53} cy={-73} r={6} fill="#ffdcc2" />
    <g transform="translate(4 -80)">
      <Head
        skin="#ffdcc2"
        hat="#1f2c52"
        band="#8be04e"
        hairColor="#ffe08a"
        fringe="M-19 -2Q-16 -20 16 -14Q2 -12 -4 -6Q-12 -6 -19 -2Z"
        hair={<path className="witch-hair" d="M-6 -16C-26 -14 -34 2 -56 0C-46 8 -40 8 -36 14C-22 20 -10 16 0 14Z" fill="#ffe08a" />}
        eyes={<path d="M-8 -7H21Q22 5 13 5Q7 5 6 -2Q4 5 -2 5Q-8 4 -8 -7Z" fill={INK} stroke="#ff5f7a" strokeWidth={1.500} />}
      />
    </g>
  </svg>
);

export const WITCHES: ReactElement[] = [<Witch n={0} />, <Witch n={1} />, <Little />, <Granny />, <Floaty />, <Surfer />];
