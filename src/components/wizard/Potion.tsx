import { useEffect, useState, type CSSProperties, type ReactElement } from 'react';
import { SURPRISE_MS, type IngredientId, type SurpriseId } from '../../data/wizards';
import { sfx } from '../../lib/sfx';
import { smooth } from '../creature/parts';

/** What goes into the cauldron, and what comes out. Ingredients are about 50 units across, around (0, 0). */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

const INGREDIENTS: Record<IngredientId, ReactElement> = {
  star: (
    <g>
      <path d="M0 -26L7.500 -9L26 -7L12 5L16 24L0 14L-16 24L-12 5L-26 -7L-7.500 -9Z" fill="#ffd84a" stroke="#e59a1c" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-7 -1h.1M7 -1h.1" stroke="#5a3f14" strokeWidth={5} strokeLinecap="round" />
      <path d="M-5 6Q0 11 5 6" stroke="#5a3f14" strokeWidth={2.500} fill="none" strokeLinecap="round" />
    </g>
  ),
  sock: (
    <g>
      <path d="M-14 -26H8V4Q10 8 20 9Q30 12 26 20Q22 26 8 25Q-10 25 -14 12Z" fill="#ff8fb8" stroke="#c9527f" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-13 -11H8M-13 1H8" stroke="#fff" strokeWidth={5} />
      <path d="M-14 -25H8" stroke="#6fd3ff" strokeWidth={7} strokeLinecap="round" />
      <path d="M17 -2q-5 -6 0 -11t0 -11M28 2q-5 -6 0 -11t0 -11" stroke="#a8e05a" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  ),
  mushroom: (
    <g>
      <path d="M-9 0Q-7 18 -12 24H12Q7 18 9 0Z" fill="#fff3dc" stroke="#cbb48c" strokeWidth={2.500} strokeLinejoin="round" />
      <path d="M-27 3Q-24 -25 0 -25Q24 -25 27 3Q0 10 -27 3Z" fill="#f0524f" stroke="#a92b33" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-13 -8h.1M10 -14h.1M14 -2h.1M-2 -2h.1" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </g>
  ),
  banana: (
    <g>
      <path d="M-22 -18Q-16 12 20 12Q28 12 26 18Q-6 32 -24 6Q-30 -6 -28 -18Z" fill="#ffe14d" stroke="#c99a1e" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-25 -18V-25" stroke="#7a5a22" strokeWidth={6} strokeLinecap="round" />
      <path d="M-21 -4Q-10 18 16 17" stroke="#e0b52c" strokeWidth={2.500} fill="none" strokeLinecap="round" />
    </g>
  ),
  cupcake: (
    <g>
      <path d="M-18 2H18L13 25H-13Z" fill="#6fc7ea" stroke="#3a8db4" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-8 4L-6 23M1 4V23M10 4L7 23" stroke="#3a8db4" strokeWidth={2.500} />
      <path d={smooth([[-22, 3], [-20, -8], [-12, -10], [-9, -20], [0, -24], [9, -20], [12, -10], [20, -8], [22, 3], [0, 6]])} fill="#ffb9d6" stroke="#dd6f9f" strokeWidth={2.500} />
      <circle cy={-26} r={6} fill="#ee3b52" />
      <path d="M-9 -5h.1M4 -11h.1M11 -2h.1" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  feather: (
    <g>
      <path d="M-20 26Q-18 -12 18 -27Q26 4 -10 16Z" fill="#63d6b5" stroke="#2b957a" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-22 28Q-6 0 14 -20M-8 6L-14 2M-1 -4L-8 -9M-8 6L4 7M0 -4L13 -4" stroke="#eafff8" strokeWidth={2.500} fill="none" strokeLinecap="round" />
    </g>
  ),
};

export const Ingredient = ({ id }: { id: IngredientId }) => INGREDIENTS[id];

/** Flies in an arc and lands in the pot. */
export const FallingIngredient = ({ id }: { id: IngredientId }) => (
  <g className="ingredient-in">
    <Ingredient id={id} />
  </g>
);

/* ---------- What comes out ---------- */

const BUBBLES: { x: number; y: number; size: number; inside: IngredientId }[] = [
  { x: 10, y: 24, size: 17, inside: 'star' },
  { x: 30, y: 12, size: 14, inside: 'cupcake' },
  { x: 50, y: 28, size: 18, inside: 'banana' },
  { x: 71, y: 14, size: 15, inside: 'feather' },
  { x: 90, y: 27, size: 17, inside: 'mushroom' },
  { x: 20, y: 47, size: 14, inside: 'sock' },
  { x: 62, y: 46, size: 14, inside: 'star' },
  { x: 82, y: 50, size: 15, inside: 'cupcake' },
  { x: 42, y: 52, size: 13, inside: 'mushroom' },
];

/** Floats up the sky with something inside; a tap pops it. */
function PopBubble({ i }: { i: number }) {
  const [popped, setPopped] = useState(false);
  const { x, y, size, inside } = BUBBLES[i];
  return (
    <span className={`big-bubble${popped ? ' popped' : ''}`} style={v({ '--x': `${x}cqw`, '--y': `${y}cqh`, '--size': `${size}cqmin`, '--i': i })}>
      <svg
        viewBox="-50 -50 100 100"
        onPointerDown={() => {
          if (popped) return;
          setPopped(true);
          sfx.bubblePop(i);
        }}
      >
        <g className="bubble-inside">
          <Ingredient id={inside} />
        </g>
        {popped ? (
          Array.from({ length: 8 }, (_, k) => (
            <g key={k} transform={`rotate(${k * 45})`}>
              <circle className="bubble-drop" r={5} fill={k % 2 ? '#bdeeff' : '#ffd1ec'} />
            </g>
          ))
        ) : (
          <>
            <circle r={46} fill="#bfeaff" fillOpacity={0.2} stroke="#dff6ff" strokeWidth={3} />
            <path d="M-32 -14A35 35 0 0 1 -12 -33" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" />
            <path d="M30 20A36 36 0 0 1 16 32" stroke="#ffc4ec" strokeWidth={5} strokeLinecap="round" fill="none" />
          </>
        )}
      </svg>
    </span>
  );
}

const FIREWORKS = [
  { x: 24, y: 22, color: '#ff7eb6' },
  { x: 74, y: 30, color: '#6fd3ff' },
  { x: 48, y: 16, color: '#ffd84a' },
  { x: 14, y: 42, color: '#8be04e' },
  { x: 86, y: 18, color: '#c08bff' },
  { x: 38, y: 36, color: '#ff9f45' },
  { x: 62, y: 20, color: '#7ef0d0' },
];

/** Drawn once, then only grown and faded as a whole, which even a slow phone can do smoothly. */
const Firework = ({ i }: { i: number }) => {
  const { x, y, color } = FIREWORKS[i];
  const second = FIREWORKS[(i + 3) % FIREWORKS.length].color;
  return (
    <span className="firework" style={v({ '--x': `${x}cqw`, '--y': `${y}cqh`, '--at': `${i * 0.4}s` })}>
      <svg className="firework-ring" viewBox="-100 -100 200 200">
        {Array.from({ length: 14 }, (_, k) => (
          <g key={k} transform={`rotate(${(k * 360) / 14})`}>
            <path d="M0 -50V-76" stroke={color} strokeWidth={6} strokeLinecap="round" />
            <circle cy={-91} r={5} fill={k % 2 ? '#fff' : color} />
          </g>
        ))}
      </svg>
      <svg className="firework-ring inner" viewBox="-100 -100 200 200">
        {Array.from({ length: 9 }, (_, k) => (
          <g key={k} transform={`rotate(${k * 40 + 12})`}>
            <circle cy={-52} r={6} fill={second} />
            <circle cy={-30} r={3.500} fill="#fff" />
          </g>
        ))}
      </svg>
    </span>
  );
};

const SWEETS = ['#ff7eb6', '#6fd3ff', '#ffd84a', '#8be04e', '#c08bff', '#ff9f45'];

const Sweet = ({ i }: { i: number }) => {
  const color = SWEETS[i % SWEETS.length];
  return (
    <svg
      className="sweet"
      viewBox="-30 -30 60 60"
      style={v({ '--x': `${(i * 37 + 3) % 96}cqw`, '--y': `${84 + ((i * 7) % 11)}cqh`, '--d': `${((i * 5) % 14) * 0.2}s`, '--turn': `${((i * 67) % 360) - 180}deg` })}
    >
      {i % 2 ? (
        <>
          <path d="M-14 0L-27 -11V11ZM14 0L27 -11V11Z" fill={color} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
          <circle r={15} fill={color} />
          <path d="M-7 -13Q3 0 -7 13M6 -13Q15 0 6 13" stroke="#fff" strokeWidth={4} fill="none" />
        </>
      ) : (
        <>
          <path d="M0 8V28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          <circle cy={-6} r={18} fill={color} />
          <path d="M0 -6a4 4 0 0 1 8 0a8 8 0 0 1 -16 0a12 12 0 0 1 24 0" stroke="#fff" strokeWidth={3.500} fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

/** Fills the whole scene for a while, then calls `onDone`. */
export function Surprise({ id, onDone }: { id: SurpriseId; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, SURPRISE_MS);
    return () => window.clearTimeout(timer);
  }, [onDone]);
  return (
    <div className={`surprise of-${id}`} aria-hidden="true">
      {id === 'bubbles' && BUBBLES.map((_, i) => <PopBubble key={i} i={i} />)}
      {id === 'fireworks' && FIREWORKS.map((_, i) => <Firework key={i} i={i} />)}
      {id === 'sweets' && Array.from({ length: 24 }, (_, i) => <Sweet key={i} i={i} />)}
    </div>
  );
}

/* ---------- When the grumpy wizard's magic goes wrong ---------- */

/** Pops out of the end of the wand, at (0, 0). */
export const Bouquet = () => (
  <g className="bouquet">
    <path d="M0 0L-26 -38M0 0L-3 -52M0 0L24 -40M0 0L-12 -26M0 0L12 -28" stroke="#4fa64a" strokeWidth={5} strokeLinecap="round" />
    {(
      [[-28, -42, '#ff7eb6'], [26, -44, '#6fd3ff'], [-2, -62, '#ffd84a'], [-13, -26, '#c08bff'], [13, -28, '#ff9f45']] as const
    ).map(([x, y, color]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((turn) => (
          <ellipse key={turn} transform={`rotate(${turn})`} cy={-10} rx={7.500} ry={9.500} fill={color} />
        ))}
        <circle r={6.500} fill="#fff3b8" />
      </g>
    ))}
  </g>
);

/** Sits at (0, 0), facing left. */
export const RubberDuck = () => (
  <g className="rubber-duck">
    <path d="M-34 -18Q-34 2 -6 2H14Q40 2 42 -26Q28 -14 14 -26Q-4 -36 -34 -18Z" fill="#ffd93b" stroke="#c98f14" strokeWidth={3} strokeLinejoin="round" />
    <path d="M0 -14Q14 -4 26 -16" stroke="#c98f14" strokeWidth={3.500} fill="none" strokeLinecap="round" />
    <circle cx={-18} cy={-42} r={21} fill="#ffd93b" stroke="#c98f14" strokeWidth={3} />
    <path d="M-36 -42Q-54 -44 -52 -36Q-46 -30 -34 -33Z" fill="#ff8a2b" stroke="#b85612" strokeWidth={2.500} strokeLinejoin="round" />
    <circle cx={-24} cy={-47} r={4.500} fill="#23162b" />
    <circle cx={-25.500} cy={-48.500} r={1.600} fill="#fff" />
  </g>
);

/* ---------- The lake ---------- */

/** A shy, friendly monster. The water line is at y = 0. */
export const LakeMonster = () => (
  <svg className="monster" viewBox="-110 -170 220 180">
    <path className="monster-hump" d="M36 12Q40 -52 68 -52Q96 -52 100 12Z" fill="#3fbf9b" />
    <path className="monster-hump two" d="M-98 12Q-95 -28 -78 -28Q-60 -28 -56 12Z" fill="#35a888" />
    <g className="monster-neck">
      <path d="M-38 14Q-30 -40 -34 -84Q-40 -140 8 -142Q52 -140 46 -98Q42 -74 14 -72Q16 -30 26 14Z" fill="#4fd6ae" />
      <path d="M-12 14Q-6 -30 -8 -66Q2 -70 14 -72Q16 -30 26 14Z" fill="#c9f7d8" />
      <path d="M-34 -52L-50 -60L-35 -70ZM-33 -24L-50 -31L-32 -42ZM-36 -80L-52 -92L-34 -98Z" fill="#ff9ec0" stroke="#ff9ec0" strokeWidth={4} strokeLinejoin="round" />
      <path d="M-12 -138Q-20 -156 -14 -162M18 -141Q20 -158 28 -162" stroke="#4fd6ae" strokeWidth={6} strokeLinecap="round" fill="none" />
      <circle cx={-14} cy={-163} r={6} fill="#ffd84a" />
      <circle cx={29} cy={-163} r={6} fill="#ffd84a" />
      <circle cx={-4} cy={-112} r={12} fill="#fff" />
      <circle cx={24} cy={-112} r={12} fill="#fff" />
      <circle cx={-1} cy={-111} r={6.500} fill="#23162b" />
      <circle cx={27} cy={-111} r={6.500} fill="#23162b" />
      <path d="M1 -114h.1M29 -114h.1" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M-4 -92Q14 -78 34 -92Q30 -76 14 -76Q0 -77 -4 -92Z" fill="#8a2347" />
      <ellipse cx={-19} cy={-97} rx={7} ry={4.500} fill="#ff8fa8" opacity={0.7} />
      <ellipse cx={41} cy={-97} rx={5} ry={4.500} fill="#ff8fa8" opacity={0.7} />
    </g>
  </svg>
);
