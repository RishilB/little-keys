import type { ReactNode } from 'react';
import type { BuddyId } from '../../data/buddies';

/** Front-facing cartoon animals. Heads are drawn around 0,0 and about 90 wide. */

const INK = '#2f2a3a';

/** Soft light from the upper left. Every picture with buddies in it needs this once. */
export const BuddyDefs = () => (
  <defs>
    <radialGradient id="bd-light" cx="0.36" cy="0.26" r="0.85">
      <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
      <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
      <stop offset="0.7" stopColor="#1b1035" stopOpacity="0" />
      <stop offset="1" stopColor="#1b1035" stopOpacity="0.26" />
    </radialGradient>
  </defs>
);

/** A shape with the light on it. */
export const Lit = ({ d, fill }: { d: string; fill: string }) => (
  <>
    <path d={d} fill={fill} />
    <path d={d} fill="url(#bd-light)" />
  </>
);

const oval = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

interface FaceProps {
  asleep?: boolean;
  /** The elephant blows its trumpet with its trunk. */
  trumpeting?: boolean;
}

function Eyes({ asleep, x = 16, y = -6, r = 6.4 }: { asleep?: boolean; x?: number; y?: number; r?: number }) {
  return (
    <g className="bd-eyes">
      {[-x, x].map((cx) =>
        asleep ? (
          <path key={cx} d={`M${cx - r - 1} ${y + 1}q${r + 1} ${r} ${2 * r + 2} 0`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        ) : (
          <g key={cx} className="bd-eye" style={{ transformOrigin: `${cx}px ${y}px` }}>
            <ellipse cx={cx} cy={y} rx={r * 0.9} ry={r} fill={INK} />
            <circle cx={cx + r * 0.3} cy={y - r * 0.38} r={r * 0.36} fill="#fff" />
            <circle cx={cx - r * 0.3} cy={y + r * 0.42} r={r * 0.17} fill="#fff" opacity={0.8} />
          </g>
        ),
      )}
    </g>
  );
}

const Cheeks = ({ x = 29, y = 9 }: { x?: number; y?: number }) => (
  <>
    <ellipse cx={-x} cy={y} rx={7} ry={5} fill="#ff7f97" opacity={0.42} />
    <ellipse cx={x} cy={y} rx={7} ry={5} fill="#ff7f97" opacity={0.42} />
  </>
);

/** A smile, and the open mouth that takes turns with it while singing. */
const Mouth = ({ y, asleep, w = 8 }: { y: number; asleep?: boolean; w?: number }) =>
  asleep ? (
    <path d={`M-4 ${y + 1}q4 3 8 0`} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
  ) : (
    <>
      <path className="bd-smile" d={`M${-w} ${y}Q0 ${y + 8} ${w} ${y}`} fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
      <g className="bd-sing">
        <path d={`M${-w} ${y - 1}Q0 ${y + 1} ${w} ${y - 1}Q${w - 1} ${y + 13} 0 ${y + 13}Q${1 - w} ${y + 13} ${-w} ${y - 1}Z`} fill="#7a2436" />
        <ellipse cx={0} cy={y + 9.5} rx={w * 0.55} ry={3.2} fill="#ff8f9e" />
      </g>
    </>
  );

const HEADS: Record<BuddyId, (p: FaceProps) => ReactNode> = {
  dog: ({ asleep }) => (
    <>
      <Lit d={oval(0, 0, 41, 40)} fill="#e0a566" />
      <path d="M-8 -39Q0 -42 8 -39Q9 -14 5 0H-5Q-9 -14 -8 -39Z" fill="#fff3e0" />
      <path d={oval(0, 17, 21, 17)} fill="#fff3e0" />
      <Lit d="M-30 -31C-50 -34 -58 -10 -52 12C-49 24 -36 23 -34 10C-32 -6 -24 -18 -30 -31Z" fill="#9a5b2d" />
      <Lit d="M30 -31C50 -34 58 -10 52 12C49 24 36 23 34 10C32 -6 24 -18 30 -31Z" fill="#9a5b2d" />
      <Eyes asleep={asleep} />
      <Cheeks y={12} />
      <path d="M-8 5Q0 1 8 5Q8 13 0 14Q-8 13 -8 5Z" fill={INK} />
      <ellipse cx={-2} cy={6.6} rx={3} ry={1.5} fill="#fff" opacity={0.5} />
      <Mouth y={19} asleep={asleep} />
    </>
  ),
  cow: ({ asleep }) => (
    <>
      <path d="M-26 -32C-34 -38 -36 -48 -31 -54C-28 -46 -22 -42 -14 -39Z" fill="#f2dfb8" stroke="#d3b988" strokeWidth={1.5} />
      <path d="M26 -32C34 -38 36 -48 31 -54C28 -46 22 -42 14 -39Z" fill="#f2dfb8" stroke="#d3b988" strokeWidth={1.5} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Lit d="M34 -18C44 -32 62 -30 66 -20C62 -8 46 -4 36 -8Z" fill={s < 0 ? '#6b4637' : '#fffaf2'} />
          <path d="M42 -18C48 -25 57 -24 60 -20C56 -13 48 -11 42 -13Z" fill="#f7b6bf" />
        </g>
      ))}
      <Lit d="M0 -42C28 -42 40 -24 38 0C37 22 24 38 0 38C-24 38 -37 22 -38 0C-40 -24 -28 -42 0 -42Z" fill="#fffaf2" />
      <path d="M-37 -14C-34 -34 -20 -42 -4 -42C2 -26 -4 -2 -20 4C-30 7 -37 0 -37 -14Z" fill="#6b4637" />
      <Eyes asleep={asleep} y={-9} />
      {!asleep && <circle cx={-16} cy={-9} r={8.4} fill="none" stroke="#fffaf2" strokeWidth={1.8} />}
      {asleep && <path d="M-23 -8q7 6 14 0" fill="none" stroke="#fffaf2" strokeWidth={3} strokeLinecap="round" />}
      <Lit d={oval(0, 20, 29, 17)} fill="#fbb9c2" />
      <ellipse cx={-11} cy={14} rx={3.4} ry={4.2} fill="#b8606f" />
      <ellipse cx={11} cy={14} rx={3.4} ry={4.2} fill="#b8606f" />
      <Mouth y={23} asleep={asleep} w={9} />
    </>
  ),
  elephant: ({ asleep, trumpeting }) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <g className="bd-ear">
            <Lit d="M22 -28C46 -48 74 -30 72 0C70 26 48 34 30 18Z" fill="#8fa9c6" />
            <path d="M34 -20C50 -32 65 -20 63 0C61 17 48 22 38 12Z" fill="#f2b9c8" opacity={0.8} />
          </g>
        </g>
      ))}
      <Lit d="M0 -42C26 -42 39 -25 37 -2C35 20 22 32 0 32C-22 32 -35 20 -37 -2C-39 -25 -26 -42 0 -42Z" fill="#a9c0d9" />
      <path d="M-7 -38q3 -8 0 -12M1 -40q4 -8 3 -13M8 -38q5 -6 7 -10" stroke="#7d97b5" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Eyes asleep={asleep} x={18} y={-8} />
      <Cheeks x={26} y={8} />
      <Mouth y={22} asleep={asleep} w={7} />
      {trumpeting ? (
        <>
          <path d="M0 2C0 22 14 30 34 22" fill="none" stroke="#7d97b5" strokeWidth={21} strokeLinecap="round" />
          <path d="M0 0C0 20 14 28 34 20" fill="none" stroke="#a9c0d9" strokeWidth={17} strokeLinecap="round" />
          <path d="M-5 12l9 -3M1 21l7 -6M12 27l3 -8M24 27l-1 -8" stroke="#7d97b5" strokeWidth={2} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M0 2C-2 20 2 34 14 38" fill="none" stroke="#7d97b5" strokeWidth={20} strokeLinecap="round" />
          <path d="M0 0C-2 18 2 32 14 36" fill="none" stroke="#a9c0d9" strokeWidth={16} strokeLinecap="round" />
          <path d="M-7 10l12 -2M-6 19l11 -3M-1 28l9 -5" stroke="#7d97b5" strokeWidth={2} strokeLinecap="round" />
        </>
      )}
    </>
  ),
  cat: ({ asleep }) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Lit d="M10 -34C20 -46 30 -56 36 -58C42 -44 43 -28 40 -14Z" fill="#f39b4a" />
          <path d="M21 -36C26 -42 31 -47 34 -48C37 -40 37 -31 36 -24Z" fill="#ffc6bd" />
        </g>
      ))}
      <Lit d={oval(0, 0, 42, 38)} fill="#f8ae5e" />
      <path d="M0 -38V-23M-11 -36L-9 -25M11 -36L9 -25M-41 -4L-30 -2M-39 8L-30 7M41 -4L30 -2M39 8L30 7" stroke="#d9772a" strokeWidth={5} strokeLinecap="round" />
      <path d={oval(0, 17, 19, 14)} fill="#fff4e2" />
      <Eyes asleep={asleep} x={17} y={-5} r={6.8} />
      <Cheeks x={28} y={12} />
      <path d="M-5 8Q0 6 5 8Q3 14 0 14Q-3 14 -5 8Z" fill="#e8627c" />
      <path d="M-18 14L-40 10M-18 19L-39 21M18 14L40 10M18 19L39 21" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
      <Mouth y={18} asleep={asleep} w={7} />
    </>
  ),
  duck: ({ asleep }) => (
    <>
      <path d="M-4 -36C-12 -50 -4 -56 2 -48C4 -58 14 -56 12 -46C18 -48 20 -40 10 -34Z" fill="#f9c22e" />
      <Lit d={oval(0, 0, 39, 39)} fill="#ffd84d" />
      <Eyes asleep={asleep} x={16} y={-9} />
      <Cheeks x={27} y={7} />
      <path className="bd-bill-low" d="M-15 12Q0 30 15 12Q8 26 0 26Q-8 26 -15 12Z" fill="#d9731a" />
      <Lit d="M-22 9C-14 6 -8 0 0 0C8 0 14 6 22 9C24 15 12 19 0 19C-12 19 -24 15 -22 9Z" fill="#fb9a35" />
      <ellipse cx={-4} cy={6} rx={1.4} ry={1} fill="#b35c10" />
      <ellipse cx={4} cy={6} rx={1.4} ry={1} fill="#b35c10" />
    </>
  ),
  owl: ({ asleep }) => (
    <>
      <Lit d="M-36 -44C-26 -40 -12 -40 0 -36C12 -40 26 -40 36 -44C38 -34 43 -18 42 0C41 24 24 38 0 38C-24 38 -41 24 -42 0C-43 -18 -38 -34 -36 -44Z" fill="#a87650" />
      <path d="M-36 -44C-24 -40 -8 -32 0 -14C8 -32 24 -40 36 -44C30 -34 22 -28 0 -4C-22 -28 -30 -34 -36 -44Z" fill="#7c5236" />
      {[-17, 17].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-4} r={18.5} fill="#f0d9b5" />
          <circle cx={x} cy={-4} r={13} fill="#fffaf0" />
        </g>
      ))}
      <Eyes asleep={asleep} x={17} y={-4} r={8} />
      <Lit d="M-7 5Q0 1 7 5Q5 17 0 20Q-5 17 -7 5Z" fill="#f5a02f" />
    </>
  ),
};

export const BuddyHead = ({ id, ...face }: FaceProps & { id: BuddyId }) => <g className="bd-head">{HEADS[id](face)}</g>;

interface Coat {
  body: string;
  belly: string;
  /** Arms and wings. */
  limb: string;
  edge: string;
  foot: string;
}

export const COATS: Record<BuddyId, Coat> = {
  dog: { body: '#e0a566', belly: '#fff3e0', limb: '#e0a566', edge: '#b97d40', foot: '#fff3e0' },
  cow: { body: '#fffaf2', belly: '#fbd3d3', limb: '#fffaf2', edge: '#d9cdbc', foot: '#6b4637' },
  elephant: { body: '#a9c0d9', belly: '#c9d9ea', limb: '#a9c0d9', edge: '#7d97b5', foot: '#8fa9c6' },
  cat: { body: '#f8ae5e', belly: '#fff4e2', limb: '#f8ae5e', edge: '#d9812f', foot: '#fff4e2' },
  duck: { body: '#ffd84d', belly: '#ffeb9c', limb: '#f9c22e', edge: '#dda015', foot: '#fb9a35' },
  owl: { body: '#a87650', belly: '#f0d9b5', limb: '#8a5d3d', edge: '#64412a', foot: '#f5a02f' },
};

/** Round body with its feet on y = 0. */
export function BuddyBody({ id }: { id: BuddyId }) {
  const c = COATS[id];
  return (
    <g>
      <Lit d={oval(-19, -6, 17, 9)} fill={c.foot} />
      <Lit d={oval(19, -6, 17, 9)} fill={c.foot} />
      <Lit d="M0 -118C30 -118 45 -82 45 -50C45 -20 27 -6 0 -6C-27 -6 -45 -20 -45 -50C-45 -82 -30 -118 0 -118Z" fill={c.body} />
      {id === 'cow' && <path d="M44 -62C36 -72 20 -66 22 -48C24 -34 36 -32 43 -38Q46 -50 44 -62Z" fill="#6b4637" />}
      <path d={oval(0, -46, 28, 33)} fill={c.belly} />
    </g>
  );
}

/** An arm or wing from the shoulder to the hand. */
export function Arm({ id, d, hand }: { id: BuddyId; d: string; hand: [number, number] }) {
  const c = COATS[id];
  return (
    <>
      <path d={d} fill="none" stroke={c.edge} strokeWidth={18} strokeLinecap="round" />
      <path d={d} fill="none" stroke={c.limb} strokeWidth={14.5} strokeLinecap="round" />
      <circle cx={hand[0]} cy={hand[1]} r={9.5} fill={id === 'cow' ? '#6b4637' : id === 'dog' || id === 'cat' ? c.foot : c.limb} stroke={c.edge} strokeWidth={1.5} />
    </>
  );
}
