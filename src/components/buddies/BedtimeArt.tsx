import { memo } from 'react';
import type { SleeperId } from '../../data/buddies';
import type { AskId, ToyId } from '../../data/bedtime';
import { Wizard } from '../wizard/Wizards';
import { BuddyBody, BuddyDefs, BuddyHead, Lit } from './Buddies';

/** Things for the bath, for teeth and for bed. Each is drawn around 0,0. */

const INK = '#2f2a3a';
const SPARK = 'M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10Z';

export const Spark = ({ x, y, s = 1, i = 0 }: { x: number; y: number; s?: number; i?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="bt-spark" style={{ animationDelay: `${i * 0.12}s` }} d={SPARK} fill="#fff6c9" />
  </g>
);

/** Where each face's mouth is, measured from the middle of the head. */
const MOUTHS: Record<SleeperId, [number, number]> = { dog: [0, 26], cow: [0, 28], elephant: [-9, 26], cat: [0, 24], duck: [0, 26], pip: [3, 26] };

/** Standing up, feet on y = 0. Heads are all 128 up. */
const Figure = memo(function Figure({ id }: { id: SleeperId }) {
  if (id === 'pip')
    return (
      <g transform="translate(0 8) scale(0.86)">
        <Wizard id="pip" mood="smile" hat={false} />
      </g>
    );
  return (
    <>
      <g transform="translate(0 4) scale(0.9)">
        <BuddyBody id={id} />
      </g>
      <g transform="translate(0 -128) scale(0.92)">
        <g className="bed-head">
          <BuddyHead id={id} trumpeting={id === 'elephant'} />
        </g>
      </g>
    </>
  );
});

const MUD: [number, number, number][] = [[-27, -146, 1], [24, -152, 0.9], [34, -116, 0.85], [-36, -108, 0.9], [-12, -84, 1.1], [22, -80, 1]];
export const MUD_SPOTS = MUD.length;
export const mudAt = (i: number): [number, number] => [MUD[i][0], MUD[i][1]];

export const BUBBLES: [number, number, number][] = [[-80, -118, 15], [-60, -166, 17], [-18, -192, 13], [30, -186, 16], [70, -156, 18], [86, -108, 14], [4, -84, 16]];

/** Somebody in the bath. `mud` and `bubbles` say how much of each spot is left. */
export function InTheBath({ id, mud, bubbles }: { id: SleeperId; mud: number[]; bubbles: boolean[] }) {
  const washed = mud.filter((m) => m <= 0).length;
  return (
    <>
      <BuddyDefs />
      <ellipse cy={10} rx={100} ry={8} fill="#123" opacity={0.25} />
      <clipPath id="bt-tub">
        <rect x={-140} y={-320} width={280} height={290} />
      </clipPath>
      <g clipPath="url(#bt-tub)">
        <Figure id={id} />
        {MUD.map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path className="bt-mud" style={{ opacity: mud[i] <= 0 ? 0 : 0.45 + mud[i] * 0.5, transform: `scale(${mud[i] <= 0 ? 0 : 0.6 + mud[i] * 0.4})` }} d="M-13 -3C-13 -12 -4 -11 0 -13C6 -14 13 -8 12 -1C17 5 9 12 3 10C-2 15 -12 11 -11 5C-16 4 -16 -1 -13 -3Z" fill="#7a5230" />
          </g>
        ))}
      </g>
      <g className="bt-foam" fill="#fff" style={{ transform: `scaleY(${0.55 + (washed / MUD.length) * 0.45})` }}>
        {[-74, -52, -31, -10, 12, 33, 54, 75].map((x, i) => (
          <circle key={x} cx={x} cy={-54 - (i % 2) * 5} r={13 + (i % 3) * 2} opacity={0.94} />
        ))}
      </g>
      <path d="M-70 -2l-8 14h14ZM70 -2l8 14h-14Z" fill="#e3b04b" />
      <Lit d="M-94 -54H94Q96 2 58 4H-58Q-96 2 -94 -54Z" fill="#f4fbff" />
      <Lit d="M-102 -62H102A6 6 0 0 1 102 -48H-102A6 6 0 0 1 -102 -62Z" fill="#8fd0e6" />
      {BUBBLES.map(([x, y, r], i) =>
        bubbles[i] ? (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="bt-bubble" style={{ animationDelay: `${i * -0.5}s` }}>
              <circle r={r} fill="#cdefff" fillOpacity={0.5} stroke="#fff" strokeWidth={2} />
              <path d={`M${-r * 0.55} ${-r * 0.1}Q${-r * 0.5} ${-r * 0.55} ${-r * 0.05} ${-r * 0.6}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
            </g>
          </g>
        ) : null,
      )}
    </>
  );
}

const Sponge = () => (
  <>
    <rect x={-20} y={-14} width={40} height={28} rx={9} fill="#ffd257" stroke="#e5aa2b" strokeWidth={2} />
    <g fill="#e5aa2b">
      <circle cx={-9} cy={-4} r={3} />
      <circle cx={6} cy={-6} r={2.2} />
      <circle cx={10} cy={5} r={3} />
      <circle cx={-4} cy={6} r={2.2} />
    </g>
  </>
);

const STAINS: [number, number][] = [[-14.5, -4], [-7, 5.5], [0, -4.5], [7.5, 5.5], [14.5, -4]];
export const STAIN_SPOTS = STAINS.length;
const ZOOM = 1.72;
const GRIN = 0.84 * ZOOM;

/** In the picture's own measure, so a finger can find the nearest one. */
export function stainAt(id: SleeperId, i: number): [number, number] {
  const [x, y] = mouthAt(id);
  return [x + STAINS[i][0] * GRIN, y + STAINS[i][1] * GRIN];
}
export function mouthAt(id: SleeperId): [number, number] {
  const s = id === 'pip' ? 0.86 : 0.92;
  return [MOUTHS[id][0] * s * ZOOM, -108 + MOUTHS[id][1] * s * ZOOM];
}

/** A close look at a big toothy grin, over the basin. */
export function AtTheBasin({ id, stains }: { id: SleeperId; stains: number[] }) {
  const clean = stains.every((s) => s <= 0);
  const [mx, my] = mouthAt(id);
  return (
    <>
      <BuddyDefs />
      <clipPath id="bt-basin">
        <path d="M-150 -330H150V-36H90V-10H-90V-36H-150Z" />
      </clipPath>
      <g clipPath="url(#bt-basin)">
        <g transform={`translate(0 ${-108 + 128 * ZOOM}) scale(${ZOOM})`}>
          <Figure id={id} />
        </g>
        <g transform={`translate(${mx} ${my}) scale(${GRIN})`}>
          <rect x={-21} y={-11} width={42} height={23} rx={10} fill="#7a2436" stroke={INK} strokeWidth={1.4} />
          <g fill="#fff">
            {[-15.5, -7.8, 0, 7.8, 15.5].map((x, i) => (
              <rect key={x} x={x - 3.5} y={-9} width={7} height={i % 4 ? 9 : 7.5} rx={2} />
            ))}
            {[-11.5, -3.8, 3.8, 11.5].map((x, i) => (
              <rect key={x} x={x - 3.4} y={2} width={6.8} height={i % 3 ? 8 : 6.5} rx={2} />
            ))}
          </g>
          {STAINS.map(([x, y], i) => (
            <circle key={x} cx={x} cy={y} r={3.6} fill="#8cbf3f" className="bt-mud" style={{ opacity: stains[i] <= 0 ? 0 : 0.35 + stains[i] * 0.6 }} />
          ))}
          {!clean &&
            STAINS.map(([x, y], i) =>
              stains[i] <= 0 ? (
                <g key={x} fill="#fff">
                  <circle cx={x - 2} cy={y + 1} r={3.2} />
                  <circle cx={x + 2.5} cy={y - 1} r={2.5} />
                </g>
              ) : null,
            )}
        </g>
        {clean && (
          <>
            <Spark x={mx - 26} y={my - 14} s={1.5} />
            <Spark x={mx + 28} y={my + 8} s={1.2} i={2} />
            <Spark x={mx + 8} y={my - 22} i={4} />
          </>
        )}
      </g>
      <Lit d="M-98 -32H98Q92 8 44 10H-44Q-92 8 -98 -32Z" fill="#f4fbff" />
      <Lit d="M-106 -40H106A6 6 0 0 1 106 -26H-106A6 6 0 0 1 -106 -40Z" fill="#f2a7b5" />
    </>
  );
}

/** The brushing end is at 0,0. */
const Toothbrush = () => (
  <g transform="rotate(14)">
    <rect x={-4} y={3} width={104} height={9} rx={4.5} fill="#4f8fe0" />
    <rect x={-20} y={2} width={40} height={11} rx={5.5} fill="#6fa8f0" />
    <path d="M-17 2V-9Q0 -13 17 -9V2Z" fill="#fff" stroke="#c9dcf2" strokeWidth={1.5} />
    <path d="M-12 -9Q-6 -17 0 -11Q7 -17 12 -9Z" fill="#8fe0cd" />
  </g>
);

export const Tool = ({ kind }: { kind: 'sponge' | 'brush' }) => (kind === 'sponge' ? <Sponge /> : <Toothbrush />);

const face = (y: number, spread = 5) => (
  <>
    <circle cx={-spread} cy={y} r={1.9} fill={INK} />
    <circle cx={spread} cy={y} r={1.9} fill={INK} />
    <path d={`M-2.8 ${y + 4.5}q2.8 2.8 5.6 0`} stroke={INK} strokeWidth={1.5} fill="none" strokeLinecap="round" />
  </>
);

/** About 50 by 60, sitting on y = 30. */
const TOY_ART: Record<ToyId, JSX.Element> = {
  teddy: (
    <>
      <path d="M-15 26a8 6 0 1 0 1 0ZM14 26a8 6 0 1 0 1 0Z" fill="#a8703f" />
      <ellipse cy={14} rx={17} ry={16} fill="#c98a52" />
      <ellipse cy={16} rx={9} ry={9} fill="#f0d0a5" />
      <circle cx={-12} cy={-24} r={7} fill="#c98a52" />
      <circle cx={12} cy={-24} r={7} fill="#c98a52" />
      <circle cy={-12} r={17} fill="#c98a52" />
      <ellipse cy={-7} rx={8} ry={6.5} fill="#f0d0a5" />
      {face(-14, 6.5)}
      <path d="M0 4l-9 -4v8ZM0 4l9 -4v8Z" fill="#e8434e" />
    </>
  ),
  rabbit: (
    <>
      <ellipse cx={-7} cy={-32} rx={5} ry={14} fill="#f5b6c8" />
      <ellipse cx={8} cy={-30} rx={5} ry={14} fill="#f5b6c8" transform="rotate(18 8 -30)" />
      <ellipse cy={15} rx={15} ry={15} fill="#f5b6c8" />
      <ellipse cy={17} rx={8} ry={9} fill="#fff0f4" />
      <circle cy={-9} r={16} fill="#f5b6c8" />
      {face(-11, 6)}
    </>
  ),
  star: (
    <>
      <path d="M0 -26L8 -8L27 -6L13 7L17 26L0 16L-17 26L-13 7L-27 -6L-8 -8Z" fill="#ffd84d" stroke="#ffd84d" strokeWidth={9} strokeLinejoin="round" />
      {face(0, 6)}
    </>
  ),
  dino: (
    <>
      <path d="M-4 -30l8 -5l1 9ZM8 -22l9 -2l-3 9ZM13 -8l10 1l-6 8Z" fill="#ffb02e" />
      <path d="M-12 30Q-20 4 -4 -2Q-22 0 -23 -13Q-21 -30 -4 -29Q14 -27 13 -6Q20 16 30 22Q22 32 10 30Z" fill="#63c27a" />
      <ellipse cx={-3} cy={17} rx={7} ry={10} fill="#d8f2c0" />
      <g transform="translate(-8 -4)">{face(-14, 5)}</g>
    </>
  ),
  sheep: (
    <>
      <path d="M-9 18V30M9 18V30" stroke="#5b5168" strokeWidth={6} strokeLinecap="round" />
      <g fill="#fffaf2">
        {[[-16, 4], [-10, -9], [4, -12], [16, -4], [17, 9], [6, 16], [-8, 16]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={11} />
        ))}
        <circle cy={2} r={16} />
      </g>
      <ellipse cy={-4} rx={12} ry={13} fill="#7b6f8c" />
      <g stroke="#fff" strokeWidth={0}>
        <circle cx={-4.5} cy={-6} r={2.2} fill="#fff" />
        <circle cx={4.5} cy={-6} r={2.2} fill="#fff" />
      </g>
      <path d="M-3 1q3 3 6 0" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </>
  ),
  rocket: (
    <>
      <path d="M-10 18L-22 30L-9 27ZM10 18L22 30L9 27Z" fill="#e8434e" />
      <path d="M0 -38Q20 -18 13 26H-13Q-20 -18 0 -38Z" fill="#eef1ff" />
      <path d="M0 -38Q9 -29 12.5 -17H-12.500Q-9 -29 0 -38Z" fill="#e8434e" />
      <path d="M-13 26H13L12 31H-12Z" fill="#6d7fd6" />
      {face(-4, 5)}
    </>
  ),
};

export const Toy = ({ id }: { id: ToyId }) => TOY_ART[id];

/** What is wanted, inside a thought bubble. */
const ASK_ART: Record<AskId, JSX.Element> = {
  thirsty: (
    <>
      <path d="M-13 -20H13L9 20H-9Z" fill="#e8f6ff" stroke="#9cc9e6" strokeWidth={2} />
      <path d="M-11.5 -8Q-5 -12 0 -8T11.5 -8L8.5 18H-8.500Z" fill="#6cc0f2" />
      <path d="M3 -30L-1 6" stroke="#f2708a" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  hug: <path d="M0 20Q-24 4 -22 -9Q-20 -21 -9 -20Q-2 -18 0 -11Q2 -18 9 -20Q20 -21 22 -9Q24 4 0 20Z" fill="#ff6f91" />,
  sock: (
    <>
      <path d="M-10 -22H8V4L18 9Q24 20 13 21L-2 19Q-10 16 -10 6Z" fill="#7bcf9a" stroke="#7bcf9a" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-10 -12H8M-10 -2H8" stroke="#fff" strokeWidth={4} />
      <rect x={-13} y={-26} width={24} height={9} rx={4} fill="#f2708a" />
    </>
  ),
  story: (
    <>
      <path d="M-26 -15Q-12 -20 0 -12Q12 -20 26 -15V15Q12 10 0 17Q-12 10 -26 15Z" fill="#fffaf0" stroke="#8b78d0" strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -12V16" stroke="#8b78d0" strokeWidth={2.5} />
      <circle cx={-13} cy={-1} r={5.5} fill="#ffb02e" />
      <path d="M7 -6h12M7 1h12M7 8h8" stroke="#b9add9" strokeWidth={2.5} strokeLinecap="round" />
    </>
  ),
};

export const Wanted = ({ id }: { id: AskId }) => ASK_ART[id];

/** Stands on y = 12. */
export const Lamp = ({ on }: { on: boolean }) => (
  <>
    <Lit d="M-22 -38H22V12H-22Z" fill="#b07a4c" />
    <path d="M-16 -28H16V-12H-16Z" fill="#8f5f38" />
    <circle cy={-20} r={2.5} fill="#f3d38a" />
    {on && <circle cy={-82} r={44} fill="#ffe9a8" opacity={0.38} className="bt-glow" />}
    <path d="M-3.5 -42V-70H3.500V-42ZM-12 -38Q0 -48 12 -38Z" fill="#e8c27a" />
    <path d="M-14 -102H14L24 -66H-24Z" fill={on ? '#ffe08a' : '#8c88ad'} stroke={on ? '#ffe08a' : '#8c88ad'} strokeWidth={4} strokeLinejoin="round" />
    <path d="M12 -64V-52" stroke="#e8c27a" strokeWidth={2} />
    <circle cx={12} cy={-50} r={3.5} fill="#e8c27a" />
  </>
);
