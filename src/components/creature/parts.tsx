import { useId, type CSSProperties, type ReactNode } from 'react';

/** Drawing helpers for the lifelike creatures. Everything faces right; the ground is at y = GROUND. */

export const GROUND = 285;
export type Pt = [x: number, y: number];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A smooth closed outline through the points. */
export function smooth(pts: Pt[], tension = 1): string {
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n];
  let d = `M${at(0)[0]} ${at(0)[1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 6;
    d += `C${r1(p1[0] + (p2[0] - p0[0]) * k)} ${r1(p1[1] + (p2[1] - p0[1]) * k)} ${r1(p2[0] - (p3[0] - p1[0]) * k)} ${r1(p2[1] - (p3[1] - p1[1]) * k)} ${p2[0]} ${p2[1]}`;
  }
  return `${d}Z`;
}

/** Repeatable randomness, so a creature looks the same every time. */
export function rng(seed: number): () => number {
  let s = seed * 7919 + 17;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type Box = [x: number, y: number, w: number, h: number];

/** Many short hairs lying in one direction, as a single path. */
export function hairs(seed: number, [x, y, w, h]: Box, count: number, dx: number, dy: number): string {
  const rand = rng(seed);
  let d = '';
  // Fine and dense reads as fur; long and sparse reads as scratches.
  for (let i = 0; i < count * 1.5; i++) {
    const k = 0.35 + rand() * 0.6;
    const bend = (rand() - 0.5) * 2;
    d += `M${r1(x + rand() * w)} ${r1(y + rand() * h)}q${r1(dx * k * 0.5)} ${r1(dy * k * 0.5 + bend)} ${r1(dx * k)} ${r1(dy * k)}`;
  }
  return d;
}

/** Rows of overlapping feather edges, as a single path. */
export function scallops([x, y, w, h]: Box, size: number): string {
  let d = '';
  for (let row = 0, py = y; py < y + h; row++, py += size * 0.62) {
    for (let px = x + (row % 2 ? size / 2 : 0); px < x + w; px += size) {
      d += `M${r1(px)} ${r1(py)}q${r1(size / 2)} ${r1(size * 0.75)} ${r1(size)} 0`;
    }
  }
  return d;
}

/** Little curls, for wool. */
export function curls(seed: number, [x, y, w, h]: Box, count: number): string {
  const rand = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const r = 3.5 + rand() * 3;
    d += `M${r1(x + rand() * w)} ${r1(y + rand() * h)}a${r1(r)} ${r1(r)} 0 1 1 ${r1(r * 1.5)} ${r1(r)}a${r1(r * 0.5)} ${r1(r * 0.5)} 0 1 1 ${r1(-r * 0.8)} ${r1(-r * 0.4)}`;
  }
  return d;
}

interface TextureProps {
  d: string;
  dark?: string;
  opacity?: number;
  width?: number;
}

export function Texture({ d, dark = '#2b1a0c', opacity = 0.2, width = 0.8 }: TextureProps) {
  return <path d={d} stroke={dark} strokeWidth={width} strokeOpacity={opacity} strokeLinecap="round" fill="none" />;
}

interface PartProps {
  d: string;
  fill: string;
  /** Markings and texture, kept inside the outline. */
  children?: ReactNode;
  /** Strength of the light from above and the shadow below, 0..1. */
  shade?: number;
  /** For limbs: shade from front to back, so joints don't show a seam. */
  limb?: boolean;
}

/** A rounded, lit body part: base colour, markings, then light from above and shadow underneath. */
export function Part({ d, fill, children, shade = 1, limb = false }: PartProps) {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <clipPath id={`c${id}`}>
          <path d={d} />
        </clipPath>
        <linearGradient id={`g${id}`} {...(limb ? { x1: 0.9, y1: 0, x2: 0, y2: 0 } : { x1: 0.4, y1: 0, x2: 0.55, y2: 1 })}>
          <stop offset="0" stopColor="#fff" stopOpacity={0.32 * shade} />
          <stop offset="0.35" stopColor="#fff" stopOpacity={0.05 * shade} />
          <stop offset="0.6" stopColor="#1d1210" stopOpacity={0.05 * shade} />
          <stop offset="1" stopColor="#1d1210" stopOpacity={0.46 * shade} />
        </linearGradient>
      </defs>
      <path d={d} fill={fill} />
      {children && <g clipPath={`url(#c${id})`}>{children}</g>}
      <path d={d} fill={`url(#g${id})`} />
    </g>
  );
}

function taper(len: number, a: number, b: number): string {
  return `M${-a} 0C${-a} ${len * 0.5} ${-b} ${len * 0.62} ${-b} ${len}A${b} ${b} 0 0 0 ${b} ${len}C${b} ${len * 0.62} ${a} ${len * 0.5} ${a} 0A${a} ${a} 0 0 0 ${-a} 0Z`;
}

const PAW = smooth([[-9, -5], [-9, 6], [2, 9], [16, 9], [20, 4], [14, -3], [6, -8]]);
const HOOF = 'M-8 -5L-10 9L14 9L9 -5Z';
const PAD = 'M-17 -8L-19 9L20 9L17 -8Z';

function Foot({ kind, color }: { kind: 'paw' | 'hoof' | 'pad'; color: string }) {
  if (kind === 'hoof') return <Part d={HOOF} fill={color} shade={0.6} />;
  if (kind === 'pad') {
    return (
      <>
        <Part d={PAD} fill={color} shade={0.5} />
        <path d="M4 9a4 5 0 0 1 8 0M12 9a4 5 0 0 1 7 0M-5 9a4 5 0 0 1 8 0" fill="#e9e2d3" />
      </>
    );
  }
  return (
    <>
      <Part d={PAW} fill={color} shade={0.6} />
      <path d="M8 8q1 -5 4 -6M13 8q1 -4 4 -5" stroke="#2b1a0c" strokeOpacity={0.5} strokeWidth={1.3} fill="none" strokeLinecap="round" />
    </>
  );
}

export interface LegShape {
  /** Segment lengths from the top down. */
  len: [number, number, number];
  /** Half-widths at the top joint, middle joint, lower joint and above the foot. */
  w: [number, number, number, number];
  /** Resting bend at each joint in degrees; positive swings the lower end backwards. */
  bend: [number, number, number];
}

/** Upper leg: melts into the body at the top so the shoulder and hip look like muscle, not a joint. */
function Haunch({ d, len, top, color }: { d: string; len: number; top: number; color: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`h${id}`} gradientUnits="userSpaceOnUse" x1="0" y1={-top} x2="0" y2={len * 0.75}>
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="0.75" stopColor={color} />
        </linearGradient>
        <linearGradient id={`s${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={len}>
          <stop offset="0" stopColor="#1d1210" stopOpacity="0" />
          <stop offset="0.6" stopColor="#1d1210" stopOpacity="0.08" />
          <stop offset="1" stopColor="#1d1210" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#h${id})`} />
      <path d={d} fill={`url(#s${id})`} />
    </g>
  );
}

interface LegProps {
  x: number;
  hind?: boolean;
  shape: LegShape;
  /** When in the stride this foot lands, 0..1. */
  phase: number;
  color: string;
  lower?: string;
  foot: { kind: 'paw' | 'hoof' | 'pad'; color: string };
  /** Colour of stripes around the leg. */
  bands?: string;
}

/** Stripes across a limb segment, a little narrower than the limb. */
function Bands({ len, a, b, color }: { len: number; a: number; b: number; color: string }) {
  let d = '';
  for (let y = 5; y < len - 2; y += 9) {
    const w = (a + (b - a) * Math.min(1, (y / len) * 1.4)) * 0.92;
    d += `M${r1(-w)} ${r1(y)}Q0 ${r1(y + 4)} ${r1(w)} ${r1(y)}`;
  }
  return <path d={d} stroke={color} strokeWidth={3.6} fill="none" />;
}

/** A three-jointed leg. CSS swings each joint in turn, so the foot plants, pushes back, folds and reaches. */
export function Leg({ x, hind = false, shape, phase, color, lower = color, foot, bands }: LegProps) {
  const { len, w, bend } = shape;
  const rad = Math.PI / 180;
  const abs = [bend[0], bend[0] + bend[1], bend[0] + bend[1] + bend[2]];
  const height = len.reduce((sum, l, i) => sum + l * Math.cos(abs[i] * rad), 0) + 9;
  const joint = (i: number) => ({ '--rest': `${bend[i]}deg`, '--phase': 1 - phase }) as CSSProperties;
  const side = hind ? 'hind' : 'fore';
  return (
    <g transform={`translate(${x} ${r1(GROUND - height)})`}>
      <g className={`leg ${side}-1`} style={joint(0)}>
        <Haunch d={taper(len[0], w[0], w[1] * 0.92)} len={len[0]} top={w[0]} color={color} />
        <g transform={`translate(0 ${len[0]})`}>
          <g className={`leg ${side}-2`} style={joint(1)}>
            <g transform={`translate(0 ${len[1]})`}>
              <g className={`leg ${side}-3`} style={joint(2)}>
                <g transform={`translate(0 ${len[2]})`}>
                  <g style={{ transform: `rotate(${-abs[2]}deg)` }}>
                    <Foot {...foot} />
                  </g>
                </g>
                <Part d={taper(len[2], w[2], w[3])} fill={lower} shade={0.5} limb />
                {bands && <Bands len={len[2]} a={w[2]} b={w[3]} color={bands} />}
              </g>
            </g>
            <Part d={taper(len[1], w[1], w[2])} fill={color} shade={0.5} limb />
            {bands && <Bands len={len[1]} a={w[1]} b={w[2]} color={bands} />}
          </g>
        </g>
      </g>
    </g>
  );
}

/** An eye seen from the side, with a lid that blinks now and then. */
export function Eye({ x, y, r = 4, iris = '#5a3414', lid }: { x: number; y: number; r?: number; iris?: string; lid: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={r * 1.35} ry={r * 1.12} fill="#1a100b" />
      <circle r={r * 0.92} fill={iris} />
      <circle r={r * 0.55} fill="#0b0705" />
      <circle cx={r * 0.35} cy={-r * 0.38} r={r * 0.28} fill="#fff" />
      <ellipse className="blink" rx={r * 1.5} ry={r * 1.25} fill={lid} />
    </g>
  );
}

/** Head group that turns at the neck; `jaw` opens with the sound. */
export function Head({ at, jaw, jawAt, open = 20, behind, children }: {
  at: Pt;
  jaw: ReactNode;
  jawAt: Pt;
  /** How far the mouth opens at full loudness, in degrees. */
  open?: number;
  behind?: ReactNode;
  children: ReactNode;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g className="head">
        {behind}
        <g transform={`translate(${jawAt[0]} ${jawAt[1]})`}>
          <g className="jaw" style={{ '--open': `${open}deg` } as CSSProperties}>
            {jaw}
          </g>
        </g>
        {children}
      </g>
    </g>
  );
}
