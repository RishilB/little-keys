import type { CSSProperties, ReactNode } from 'react';
import { curls, Eye, hairs, Head, Leg, Part, rng, smooth, Texture, type LegShape, type Pt } from './parts';

interface Build {
  coat: string;
  /** Colour of the legs on the far side, in shadow. */
  far: string;
  lower?: string;
  farLower?: string;
  foot: { kind: 'paw' | 'hoof' | 'pad'; color: string };
  fore: LegShape;
  hind: LegShape;
  foreX: number;
  hindX: number;
  body: Pt[];
  markings?: ReactNode;
  tail: ReactNode;
  head: ReactNode;
  /** Colour of stripes around the legs. */
  bands?: string;
  /** Drawn over the shoulder, behind the head (a mane). */
  ruff?: ReactNode;
}

/** Four-legged walk: each hind foot is followed by the fore foot on the same side. */
function Quadruped({ b }: { b: Build }) {
  const farLeg = { bands: b.bands, color: b.far, lower: b.farLower ?? b.far, foot: { ...b.foot, color: b.farLower ?? b.far } };
  const nearLeg = { bands: b.bands, color: b.coat, lower: b.lower, foot: b.foot };
  return (
    <>
      <Leg x={b.hindX + 16} hind shape={b.hind} phase={0.5} {...farLeg} />
      <Leg x={b.foreX + 14} shape={b.fore} phase={0.75} {...farLeg} />
      <g className="bob">
        {b.tail}
        <Part d={smooth(b.body)} fill={b.coat}>
          {b.markings}
        </Part>
      </g>
      <Leg x={b.hindX} hind shape={b.hind} phase={0} {...nearLeg} />
      <Leg x={b.foreX} shape={b.fore} phase={0.25} {...nearLeg} />
      <g className="bob">
        {b.ruff}
        {b.head}
      </g>
    </>
  );
}

function Tail({ at, children }: { at: Pt; children: ReactNode }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <g className="tail">{children}</g>
    </g>
  );
}

const BODY_BOX: [number, number, number, number] = [60, 90, 260, 130];

const MOUTH = '#7a2430';

/* ---------- Lion ---------- */

function maneHair(seed: number, count: number, r0: number, r1: number): string {
  const rand = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    // Leave the front (the face) free. Hair springs outwards, then falls under its own weight.
    const a = (62 + rand() * 250) * (Math.PI / 180);
    const from = r0 * (0.4 + rand() * 0.6);
    const to = from + (r1 - r0) * (0.55 + rand() * 0.45);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const x = c * from;
    const y = s * from * 1.1;
    const dx = c * (to - from) - 7;
    const dy = s * (to - from) * 0.8 + 15;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(dx * 0.75).toFixed(1)} ${(dy * 0.15 + s * 6).toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)}`;
  }
  return d;
}

const LION: Build = {
  coat: '#c9995c',
  far: '#97703f',
  foot: { kind: 'paw', color: '#d4a86d' },
  fore: { len: [50, 48, 24], w: [19, 12, 9, 8], bend: [12, -14, 4] },
  hind: { len: [50, 46, 34], w: [24, 14, 8, 8], bend: [-22, 52, -32] },
  foreX: 254,
  hindX: 114,
  body: [[262, 112], [215, 122], [165, 124], [118, 120], [88, 138], [82, 170], [98, 198], [140, 203], [185, 212], [232, 214], [272, 204], [296, 172], [296, 130]],
  markings: <Texture d={hairs(3, BODY_BOX, 420, -11, 4)} />,
  tail: (
    <Tail at={[90, 138]}>
      <path d="M2 -2C-24 6 -34 34 -34 62C-34 80 -42 88 -50 90" stroke="#b78850" strokeWidth={8} strokeLinecap="round" fill="none" />
      <Part d={smooth([[-44, 82], [-58, 84], [-72, 96], [-62, 100], [-46, 98]])} fill="#54321a" />
    </Tail>
  ),
  ruff: (
    <g transform="translate(286 126)">
      <Part
        d={smooth([[8, -66], [-26, -62], [-54, -38], [-64, 0], [-58, 40], [-36, 70], [-4, 86], [26, 72], [38, 40], [40, -20], [30, -52]])}
        fill="#6d4222"
      />
      <path d={maneHair(5, 420, 58, 92)} stroke="#54301a" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d={maneHair(9, 380, 46, 78)} stroke="#7d4c27" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <path d={maneHair(12, 260, 32, 62)} stroke="#a87038" strokeWidth={1.9} strokeLinecap="round" fill="none" />
    </g>
  ),
  head: (
    <Head
      at={[288, 122]}
      jawAt={[22, 16]}
      open={27}
      jaw={
        <>
          <path d="M-6 -10L46 -12L44 4L0 10Z" fill={MOUTH} />
          <path d="M8 0Q24 -6 40 0L36 6L10 8Z" fill="#d97c84" />
          <Part d={smooth([[-8, 0], [18, 4], [44, 0], [48, 5], [40, 15], [16, 18], [-8, 12]])} fill="#e9d3ab" />
          <path d="M41 2l2 -9l3 9z" fill="#fffbef" />
        </>
      }
    >
      <Part d={smooth([[-6, -14], [6, -34], [26, -40], [42, -33], [60, -24], [74, -17], [78, -8], [72, 6], [56, 16], [30, 20], [6, 18], [-8, 6]])} fill="#cf9f61">
        <ellipse cx={60} cy={8} rx={22} ry={13} fill="#efdfc0" />
        <Texture d={hairs(8, [-10, -40, 70, 60], 90, -8, 4)} />
      </Part>
      <path d="M66 -20Q80 -20 80 -10Q74 -4 68 -8Z" fill="#5b3a30" />
      <path d="M74 -5Q72 6 58 11" stroke="#3b2015" strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M56 1h.1M61 4h.1M55 7h.1M50 3h.1" stroke="#3b2015" strokeWidth={2} strokeLinecap="round" />
      <path d="M58 4Q44 10 34 20M60 7Q50 14 42 24" stroke="#fff" strokeOpacity={0.8} strokeWidth={0.9} fill="none" />
      <Eye x={40} y={-18} r={4} iris="#c98a1e" lid="#b98a4f" />
      <path d="M32 -25Q42 -28 49 -20" stroke="#4a2c17" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <g className="ear">
        <Part d={smooth([[2, -30], [-4, -48], [8, -56], [20, -48], [18, -34]])} fill="#b98a4f">
          <ellipse cx={9} cy={-42} rx={6} ry={9} fill="#5c3a20" />
        </Part>
      </g>
    </Head>
  ),
};

/* ---------- Dog ---------- */

const DOG: Build = {
  coat: '#c98d4b',
  far: '#94632f',
  foot: { kind: 'paw', color: '#dba868' },
  fore: { len: [46, 48, 26], w: [16, 9, 7, 6.5], bend: [14, -17, 5] },
  hind: { len: [46, 46, 36], w: [21, 11, 6.5, 6.5], bend: [-24, 58, -36] },
  foreX: 250,
  hindX: 124,
  body: [[262, 112], [220, 128], [170, 130], [124, 128], [100, 144], [98, 172], [116, 192], [152, 190], [190, 204], [232, 212], [268, 204], [290, 172], [298, 132], [290, 106]],
  markings: (
    <>
      <path d={smooth([[262, 130], [250, 170], [256, 214], [300, 210], [310, 150], [290, 120]])} fill="#e9c891" />
      <path d={smooth([[120, 186], [180, 192], [240, 206], [240, 230], [120, 230]])} fill="#e3bc80" />
      <Texture d={hairs(11, BODY_BOX, 420, -14, 6)} dark="#5a3310" opacity={0.28} />
    </>
  ),
  tail: (
    <Tail at={[104, 142]}>
      <Part d={smooth([[4, 6], [-16, -10], [-38, -34], [-62, -44], [-70, -34], [-60, -10], [-40, 10], [-14, 18]])} fill="#c98d4b">
        <Texture d={hairs(4, [-72, -46, 80, 66], 110, -10, 9)} dark="#5a3310" opacity={0.35} />
        <path d={smooth([[-62, -20], [-44, 4], [-14, 14], [-10, 24], [-50, 24]])} fill="#ecd2a2" opacity={0.7} />
      </Part>
    </Tail>
  ),
  head: (
    <Head
      at={[280, 112]}
      jawAt={[26, 6]}
      open={24}
      behind={
        <Part d={smooth([[-30, 0], [-12, -26], [14, -30], [26, 0], [18, 34], [-4, 50], [-26, 36]])} fill="#c98d4b">
          <Texture d={hairs(14, [-34, -30, 64, 84], 110, -7, 12)} dark="#5a3310" opacity={0.3} />
        </Part>
      }
      jaw={
        <>
          <path d="M-4 -8L46 -12L42 4L0 8Z" fill={MOUTH} />
          <path d="M8 -1Q26 -7 44 -3Q46 3 40 5L10 6Z" fill="#e58a92" />
          <Part d={smooth([[-8, -2], [16, 2], [42, -1], [47, 3], [40, 9], [14, 13], [-8, 10]])} fill="#e3bc80" />
        </>
      }
    >
      <Part d={smooth([[-14, -12], [-2, -34], [20, -40], [36, -30], [48, -20], [70, -15], [79, -8], [77, 2], [60, 7], [36, 12], [10, 16], [-10, 8]])} fill="#cd9350">
        <ellipse cx={62} cy={2} rx={22} ry={10} fill="#ecd2a2" />
        <Texture d={hairs(17, [-16, -40, 70, 56], 80, -8, 4)} dark="#5a3310" opacity={0.28} />
      </Part>
      <path d={smooth([[70, -17], [79, -17], [84, -10], [80, -4], [72, -7]])} fill="#1f1716" />
      <path d="M75 -14q3 -1 5 1" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <path d="M78 0Q66 5 46 5Q38 5 32 9" stroke="#4a2913" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Eye x={36} y={-19} r={4.2} iris="#5b3212" lid="#bb8242" />
      <g className="ear">
        <Part d={smooth([[-6, -30], [10, -32], [16, -14], [14, 12], [4, 24], [-10, 16], [-16, -8]])} fill="#a86c33">
          <Texture d={hairs(19, [-18, -34, 36, 60], 50, -2, 13)} dark="#4a2708" opacity={0.35} />
        </Part>
      </g>
    </Head>
  ),
};

/* ---------- Cat ---------- */

const tabby = 'M112 112q-10 22 2 44M132 116q-10 26 2 50M154 120q-8 26 0 52M176 122q-6 28 2 52M198 122q-6 28 2 50M220 120q-6 24 2 46M240 116q-4 20 2 40';

const CAT: Build = {
  coat: '#8d8478',
  far: '#625b52',
  foot: { kind: 'paw', color: '#efebe4' },
  fore: { len: [42, 42, 22], w: [15, 9, 7, 6.5], bend: [14, -18, 6] },
  hind: { len: [44, 40, 32], w: [22, 11, 6.5, 6.5], bend: [-28, 62, -36] },
  foreX: 246,
  hindX: 128,
  body: [[256, 132], [215, 140], [170, 138], [128, 134], [102, 152], [100, 180], [118, 202], [150, 204], [190, 212], [230, 216], [264, 210], [284, 184], [288, 148], [276, 130]],
  markings: (
    <g transform="translate(0 14)">
      <path d={tabby} stroke="#4c453d" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.75} />
      <path d={smooth([[256, 150], [250, 200], [280, 210], [300, 170], [290, 130]])} fill="#ece7de" />
      <Texture d={hairs(21, BODY_BOX, 420, -9, 4)} dark="#1f1a15" opacity={0.25} />
    </g>
  ),
  tail: (
    <Tail at={[108, 152]}>
      <path d="M2 2C-26 0 -44 -14 -52 -42C-58 -66 -46 -84 -34 -84" stroke="#8d8478" strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M-14 0l-3 -1M-30 -9l-2 -2M-43 -24l-2 -3M-51 -44l0 -3M-51 -63l1 -3" stroke="#4c453d" strokeWidth={13} fill="none" />
      <path d="M-44 -80Q-40 -84 -34 -84" stroke="#4c453d" strokeWidth={13} strokeLinecap="round" fill="none" />
    </Tail>
  ),
  head: (
    <Head
      at={[272, 134]}
      jawAt={[22, 10]}
      open={26}
      behind={<Part d={smooth([[-26, 8], [-10, -18], [16, -20], [24, 6], [14, 34], [-10, 42]])} fill="#8d8478" />}
      jaw={
        <>
          <path d="M-4 -8L28 -9L26 3L0 6Z" fill={MOUTH} />
          <path d="M6 0Q16 -4 25 -1L22 4L8 5Z" fill="#e58a92" />
          <Part d={smooth([[-6, -1], [10, 2], [27, -1], [30, 4], [22, 9], [4, 10], [-8, 7]])} fill="#efebe4" />
        </>
      }
    >
      <Part d={smooth([[-12, -10], [-4, -32], [16, -40], [34, -34], [44, -22], [52, -14], [56, -5], [50, 5], [36, 11], [12, 16], [-8, 8]])} fill="#91887c">
        <ellipse cx={46} cy={4} rx={16} ry={11} fill="#f3efe8" />
        <path d="M2 -36l4 14M12 -40l3 15M22 -39l1 14M-8 -10l16 4M-8 0l16 2M30 -8l-14 6" stroke="#4c453d" strokeWidth={3.4} strokeLinecap="round" />
        <Texture d={hairs(23, [-14, -40, 60, 56], 70, -7, 3)} dark="#1f1a15" opacity={0.2} />
      </Part>
      <path d="M50 -14L58 -12L55 -6Z" fill="#d98a8c" stroke="#a65f63" strokeWidth={1} strokeLinejoin="round" />
      <path d="M55 -5Q54 3 44 5" stroke="#3a322b" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <path d="M46 0L18 -2M46 2L16 6M46 4L20 14M52 0L72 -4M52 2L72 4" stroke="#fff" strokeOpacity={0.85} strokeWidth={0.9} />
      <Eye x={34} y={-17} r={5} iris="#a9b83a" lid="#8d8478" />
      <ellipse cx={34.6} cy={-17} rx={1.4} ry={4} fill="#0b0705" />
      <g className="ear">
        <path d="M10 -36L22 -64L32 -34Z" fill="#6f675d" stroke="#6f675d" strokeWidth={3} strokeLinejoin="round" />
        <Part d="M-8 -28Q-8 -48 -2 -62Q14 -52 20 -38Z" fill="#8d8478">
          <path d="M-3 -32Q-3 -46 0 -54Q9 -47 12 -39Z" fill="#dba9a2" />
        </Part>
      </g>
    </Head>
  ),
};

/* ---------- Cow ---------- */

const COW: Build = {
  coat: '#f4f0e8',
  far: '#b9b3a8',
  farLower: '#a39c90',
  foot: { kind: 'hoof', color: '#3b322b' },
  fore: { len: [44, 40, 32], w: [19, 12, 8, 8], bend: [10, -12, 2] },
  hind: { len: [46, 42, 38], w: [27, 13, 8, 8], bend: [-18, 40, -24] },
  foreX: 252,
  hindX: 106,
  body: [[262, 92], [215, 100], [160, 98], [104, 94], [76, 108], [70, 150], [84, 186], [120, 200], [170, 220], [222, 218], [264, 206], [292, 172], [306, 128], [294, 94]],
  markings: (
    <>
      <path d={smooth([[70, 90], [112, 86], [128, 104], [110, 124], [84, 128], [66, 118]])} fill="#231d1c" />
      <path d={smooth([[150, 88], [206, 88], [224, 116], [212, 152], [176, 170], [148, 150], [138, 116]])} fill="#231d1c" />
      <path d={smooth([[196, 196], [216, 188], [228, 206], [208, 226]])} fill="#231d1c" />
      <Texture d={hairs(31, BODY_BOX, 260, -8, 4)} opacity={0.12} />
    </>
  ),
  tail: (
    <Tail at={[78, 106]}>
      <path d="M2 -2C-14 4 -16 40 -14 92" stroke="#e4ded3" strokeWidth={6} strokeLinecap="round" fill="none" />
      <Part d={smooth([[-18, 84], [-9, 84], [-6, 108], [-12, 124], [-22, 112]])} fill="#231d1c" />
    </Tail>
  ),
  ruff: (
    <g>
      <Part d={smooth([[132, 196], [168, 206], [166, 224], [148, 232], [130, 220]])} fill="#e9b3ab" />
      <path d="M140 226v9M154 229v8" stroke="#d99a92" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  head: (
    <Head
      at={[296, 104]}
      jawAt={[20, 28]}
      open={17}
      behind={
        <Part d={smooth([[-42, -16], [-10, -24], [18, -16], [20, 14], [4, 40], [-20, 62], [-40, 40]])} fill="#f4f0e8">
          <path d={smooth([[-46, -20], [-14, -28], [2, -8], [-14, 26], [-44, 34]])} fill="#231d1c" />
        </Part>
      }
      jaw={
        <>
          <path d="M0 -8L38 6L34 16L0 6Z" fill={MOUTH} />
          <Part d={smooth([[-10, -4], [12, 4], [38, 10], [43, 16], [34, 23], [10, 17], [-10, 8]])} fill="#e3b0a8" />
        </>
      }
    >
      <g className="ear">
        <Part d={smooth([[-2, -20], [-22, -24], [-40, -14], [-36, -4], [-18, -4], [0, -10]])} fill="#231d1c">
          <ellipse cx={-22} cy={-13} rx={12} ry={4} fill="#c58f88" />
        </Part>
      </g>
      <Part d={smooth([[-6, -16], [6, -34], [24, -36], [40, -20], [56, 6], [70, 24], [72, 36], [62, 44], [46, 42], [24, 32], [4, 16]])} fill="#231d1c">
        <path d={smooth([[22, -40], [38, -26], [54, 4], [66, 20], [50, 24], [32, -4], [16, -26]])} fill="#f8f5ee" />
        <path d={smooth([[44, 18], [62, 10], [80, 28], [70, 50], [44, 46], [36, 32]])} fill="#e3b0a8" />
      </Part>
      <ellipse cx={64} cy={27} rx={4} ry={3} fill="#6b3a36" transform="rotate(40 64 27)" />
      <path d="M70 38Q56 38 40 32" stroke="#7d4a45" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Eye x={26} y={-11} r={4.6} iris="#3a2112" lid="#3a3230" />
      <path d="M8 -32Q2 -50 16 -58Q12 -44 20 -36Z" fill="#e6d8b8" stroke="#9c8a66" strokeWidth={1} />
    </Head>
  ),
};

/* ---------- Sheep ---------- */

function fleece(cx: number, cy: number, rx: number, ry: number, bumps: number, depth: number): Pt[] {
  return Array.from({ length: bumps * 2 }, (_, i) => {
    const a = (i / (bumps * 2)) * Math.PI * 2;
    const k = i % 2 ? 1 : 1 - depth;
    return [Math.round(cx + Math.cos(a) * rx * k), Math.round(cy + Math.sin(a) * ry * k)];
  });
}

const SHEEP: Build = {
  coat: '#e9e1d0',
  far: '#3c332e',
  lower: '#4b403a',
  farLower: '#332b27',
  foot: { kind: 'hoof', color: '#241d1a' },
  fore: { len: [38, 34, 26], w: [15, 9, 6.5, 6.5], bend: [10, -12, 2] },
  hind: { len: [38, 34, 30], w: [17, 9, 6.5, 6.5], bend: [-20, 44, -24] },
  foreX: 240,
  hindX: 126,
  body: fleece(184, 158, 108, 66, 17, 0.07),
  markings: (
    <>
      <Texture d={curls(41, [70, 86, 230, 140], 210)} dark="#8d7f66" opacity={0.55} width={1.6} />
      <Texture d={curls(47, [70, 80, 220, 70], 80)} dark="#ffffff" opacity={0.75} width={1.6} />
    </>
  ),
  tail: (
    <Tail at={[84, 138]}>
      <Part d={smooth([[6, -8], [-10, -4], [-16, 18], [-8, 34], [4, 22]])} fill="#e0d7c4" />
    </Tail>
  ),
  head: (
    <Head
      at={[284, 122]}
      jawAt={[14, 24]}
      open={20}
      behind={
        <Part d={smooth(fleece(-10, 14, 34, 42, 9, 0.09))} fill="#e9e1d0">
          <Texture d={curls(43, [-46, -30, 72, 90], 40)} dark="#8d7f66" opacity={0.5} width={1.6} />
        </Part>
      }
      jaw={
        <>
          <path d="M0 -8L30 2L28 11L0 4Z" fill={MOUTH} />
          <Part d={smooth([[-8, -4], [10, 2], [30, 6], [34, 11], [26, 17], [8, 13], [-8, 6]])} fill="#4b403a" />
        </>
      }
    >
      <g className="ear">
        <Part d={smooth([[0, -16], [-20, -14], [-34, 0], [-26, 6], [-10, 2], [2, -4]])} fill="#4b403a">
          <ellipse cx={-18} cy={-4} rx={10} ry={4} fill="#9b756c" transform="rotate(-25 -18 -4)" />
        </Part>
      </g>
      <Part d={smooth([[-6, -12], [4, -28], [18, -28], [30, -12], [44, 8], [53, 20], [52, 30], [42, 35], [24, 30], [4, 18]])} fill="#54473f">
        <Texture d={hairs(44, [-6, -30, 60, 66], 60, -5, -6)} dark="#000" opacity={0.2} />
      </Part>
      <Part d={smooth(fleece(4, -24, 20, 14, 6, 0.14))} fill="#eee7d8">
        <Texture d={curls(45, [-16, -38, 36, 24], 12)} dark="#8d7f66" opacity={0.5} width={1.5} />
      </Part>
      <path d="M46 17q4 0 5 5" stroke="#1d1512" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M51 29Q40 31 28 27" stroke="#1d1512" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Eye x={23} y={-4} r={4.2} iris="#c49a3a" lid="#54473f" />
      <rect x={20.6} y={-5} width={5} height={2} rx={1} fill="#0b0705" />
    </Head>
  ),
};

/* ---------- Pig ---------- */

const PIG: Build = {
  coat: '#e6a99b',
  far: '#b57a6e',
  foot: { kind: 'hoof', color: '#6e4a42' },
  fore: { len: [32, 30, 20], w: [18, 11, 8, 7.5], bend: [10, -12, 2] },
  hind: { len: [36, 30, 24], w: [25, 12, 8, 7.5], bend: [-18, 42, -26] },
  foreX: 246,
  hindX: 108,
  body: [[256, 112], [210, 100], [160, 100], [108, 108], [78, 132], [72, 168], [88, 204], [130, 226], [185, 234], [235, 228], [272, 206], [294, 172], [290, 132]],
  markings: (
    <>
      <ellipse cx={180} cy={226} rx={90} ry={26} fill="#f3c6ba" />
      <Texture d={hairs(51, BODY_BOX, 200, -9, 3)} dark="#fff4ec" opacity={0.6} />
      <path d="M262 128q14 30 2 66M250 134q10 26 0 50" stroke="#a9675b" strokeOpacity={0.35} strokeWidth={3} fill="none" strokeLinecap="round" />
    </>
  ),
  tail: (
    <Tail at={[76, 138]}>
      <path d="M2 0C-10 2 -20 -6 -14 -14C-8 -20 0 -10 -8 -4C-16 2 -28 -2 -28 -14" stroke="#d99586" strokeWidth={5} strokeLinecap="round" fill="none" />
    </Tail>
  ),
  head: (
    <Head
      at={[272, 146]}
      jawAt={[18, 28]}
      open={18}
      behind={<Part d={smooth([[-40, -26], [-6, -38], [20, -28], [24, 10], [8, 44], [-24, 56], [-44, 26]])} fill="#e6a99b" />}
      jaw={
        <>
          <path d="M0 -10L44 -4L40 8L0 6Z" fill={MOUTH} />
          <path d="M8 0Q24 -5 38 0L34 6L8 6Z" fill="#dd7f86" />
          <Part d={smooth([[-12, -4], [14, 3], [40, 0], [46, 5], [36, 13], [10, 16], [-12, 10]])} fill="#e0a090" />
        </>
      }
    >
      <Part d={smooth([[-8, -20], [6, -38], [24, -38], [38, -22], [54, -8], [72, -4], [77, 8], [74, 22], [56, 25], [34, 30], [10, 30], [-8, 12]])} fill="#eab1a3">
        <Texture d={hairs(53, [-10, -40, 70, 70], 50, -8, 3)} dark="#fff4ec" opacity={0.6} />
        <path d="M52 -6q-4 10 0 24M58 -5q-4 12 0 26" stroke="#a9675b" strokeOpacity={0.5} strokeWidth={1.8} fill="none" />
      </Part>
      <Part d={smooth([[70, -8], [79, -7], [83, 8], [79, 24], [70, 24], [68, 8]])} fill="#db8d80" shade={0.7} />
      <ellipse cx={77} cy={4} rx={2.2} ry={3.6} fill="#6e332c" />
      <ellipse cx={77} cy={14} rx={2.2} ry={3.6} fill="#6e332c" />
      <path d="M68 25Q50 24 34 29Q28 31 25 27" stroke="#92564b" strokeWidth={1.9} fill="none" strokeLinecap="round" />
      <Eye x={34} y={-11} r={3.8} iris="#5b3a26" lid="#e0a090" />
      <g className="ear">
        <Part d={smooth([[-4, -32], [6, -54], [24, -58], [34, -40], [30, -20], [14, -24]])} fill="#dc998b">
          <path d={smooth([[8, -32], [14, -46], [24, -48], [27, -34], [20, -28]])} fill="#c17a6d" opacity={0.7} />
        </Part>
      </g>
    </Head>
  ),
};

/* ---------- Elephant ---------- */

/** The trunk is a chain of short segments, each turning a little on the last. */
function Trunk({ n = 0, count = 9 }: { n?: number; count?: number }) {
  const w0 = 14 - n * 1.05;
  const w1 = 14 - (n + 1) * 1.05;
  const len = 14.5;
  return (
    <g className="trunk" style={{ '--n': n } as CSSProperties}>
      {n < count - 1 && (
        <g transform={`translate(0 ${len})`}>
          <Trunk n={n + 1} count={count} />
        </g>
      )}
      <path d={`M${-w0} 0A${w0} ${w0} 0 0 1 ${w0} 0L${w1} ${len}A${w1} ${w1} 0 0 1 ${-w1} ${len}Z`} fill="#8b8580" />
      <path d={`M${-w0} 0L${-w1} ${len}L${-w1 * 0.3} ${len}L${-w0 * 0.3} 0Z`} fill="#3b3531" opacity={0.22} />
      <path d={`M${-w0 * 0.9} ${len * 0.3}Q0 ${len * 0.55} ${w0 * 0.9} ${len * 0.3}M${-w1} ${len * 0.8}Q0 ${len * 1.05} ${w1} ${len * 0.8}`} stroke="#4b4541" strokeOpacity={0.45} strokeWidth={1.2} fill="none" />
    </g>
  );
}

const wrinkles = 'M110 80q-14 40 0 80M140 66q-10 30 -2 60M176 62q-8 36 2 70M210 64q-10 34 0 60M240 72q-12 40 2 84M92 120q20 10 40 4M150 170q30 12 70 4M110 180q30 14 60 12M190 140q24 8 44 0';

const ELEPHANT: Build = {
  coat: '#8f8984',
  far: '#625d59',
  foot: { kind: 'pad', color: '#7f7974' },
  fore: { len: [48, 44, 26], w: [25, 18, 16, 16], bend: [6, -8, 2] },
  hind: { len: [50, 40, 26], w: [30, 19, 16, 16], bend: [-10, 18, -8] },
  foreX: 238,
  hindX: 112,
  body: [[250, 58], [205, 56], [150, 54], [100, 70], [72, 108], [68, 154], [84, 194], [130, 208], [185, 218], [236, 210], [272, 186], [290, 140], [284, 86]],
  markings: (
    <>
      <path d={wrinkles} stroke="#3f3935" strokeOpacity={0.3} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Texture d={hairs(61, [60, 50, 240, 170], 260, 5, 6)} opacity={0.16} />
    </>
  ),
  tail: (
    <Tail at={[74, 100]}>
      <path d="M2 0C-14 10 -14 50 -12 84" stroke="#7a746f" strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M-14 80l-4 18M-12 82l0 20M-10 80l4 18" stroke="#2f2a27" strokeWidth={2.4} strokeLinecap="round" />
    </Tail>
  ),
  head: (
    <Head
      at={[282, 96]}
      jawAt={[24, 48]}
      open={16}
      jaw={
        <>
          <path d="M-6 -12L26 -8L22 6L-4 6Z" fill={MOUTH} />
          <Part d={smooth([[-14, -4], [6, 2], [24, 0], [28, 7], [16, 16], [-6, 14]])} fill="#857f7a" />
        </>
      }
    >
      <Part d={smooth([[-30, -18], [-10, -46], [18, -52], [44, -36], [56, -8], [60, 18], [52, 40], [30, 54], [4, 52], [-20, 34]])} fill="#959089">
        <Texture d={hairs(63, [-30, -50, 90, 100], 90, 4, 5)} opacity={0.18} />
      </Part>
      <g transform="translate(48 22) rotate(-16)">
        <Trunk />
      </g>
      <path d="M36 42Q44 66 68 68Q76 68 82 62Q66 60 52 38Z" fill="#f3ead2" stroke="#b9ab86" strokeWidth={1} />
      <Eye x={36} y={-4} r={4.2} iris="#7a5220" lid="#857f7a" />
      <path d="M26 -14q12 -5 20 4M28 8q8 5 16 1" stroke="#4b4541" strokeWidth={1.6} strokeOpacity={0.6} fill="none" strokeLinecap="round" />
      <g className="ear big">
        <Part d={smooth([[14, -36], [-14, -50], [-46, -40], [-62, -8], [-54, 30], [-34, 62], [-14, 54], [2, 28], [14, 0]])} fill="#86807b">
          <path d={smooth([[4, -26], [-20, -36], [-44, -24], [-50, 4], [-40, 34], [-28, 46], [-14, 32], [-2, 6]])} fill="#b99b91" opacity={0.45} />
          <path d="M8 -20Q-20 -20 -46 -4M6 -10Q-18 0 -42 26M4 0Q-10 20 -28 46" stroke="#4b4541" strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
        </Part>
      </g>
    </Head>
  ),
};

/* ---------- Goat ---------- */

const GOAT: Build = {
  coat: '#ece4d6',
  far: '#b5a996',
  farLower: '#8d7f6d',
  lower: '#d9cdb9',
  foot: { kind: 'hoof', color: '#3a302a' },
  fore: { len: [42, 40, 28], w: [15, 9, 6, 6], bend: [10, -13, 3] },
  hind: { len: [44, 40, 34], w: [20, 10, 6, 6], bend: [-22, 50, -30] },
  foreX: 244,
  hindX: 122,
  body: [[258, 112], [214, 122], [168, 120], [122, 114], [96, 128], [92, 160], [108, 188], [150, 206], [196, 214], [238, 208], [272, 190], [286, 152], [280, 120]],
  markings: (
    <>
      <path d={smooth([[88, 110], [140, 106], [176, 122], [166, 156], [128, 172], [92, 160]])} fill="#a8733f" />
      <Texture d={hairs(71, BODY_BOX, 420, -7, 12)} dark="#6b5237" opacity={0.3} />
    </>
  ),
  tail: (
    <Tail at={[100, 124]}>
      <Part d={smooth([[6, 6], [-6, -8], [-16, -28], [-24, -26], [-20, -6], [-8, 12]])} fill="#a8733f" />
    </Tail>
  ),
  head: (
    <Head
      at={[272, 116]}
      jawAt={[24, -4]}
      open={22}
      behind={
        <>
          <Part d={smooth([[-30, 0], [-12, -24], [6, -48], [28, -46], [32, -16], [22, 22], [2, 50], [-24, 38]])} fill="#ece4d6">
            <Texture d={hairs(72, [-30, -50, 64, 100], 110, -5, 12)} dark="#6b5237" opacity={0.3} />
            <path d="M-34 -4Q-6 24 34 10" stroke="#b8322f" strokeWidth={9} fill="none" />
          </Part>
          <g transform="translate(14 17)">
            <g className="goat-bell">
              <circle cy={25} r={4.5} fill="#7a5410" />
              <path d="M-5 2Q0 -3 5 2C10 6 9 15 14 22Q0 27 -14 22C-9 15 -10 6 -5 2Z" fill="#f2b832" stroke="#a87412" strokeWidth={1.4} />
              <path d="M-5 7Q-7 13 -8 18" stroke="#fff3c4" strokeWidth={2.6} strokeLinecap="round" fill="none" />
            </g>
          </g>
        </>
      }
      jaw={
        <>
          <path d="M-2 -10L36 4L32 12L0 6Z" fill={MOUTH} />
          <Part d={smooth([[-8, -4], [10, 4], [34, 12], [37, 18], [28, 22], [8, 14], [-8, 6]])} fill="#d9cdb9" />
          <path d="M14 14Q14 32 22 44Q30 32 30 20Z" fill="#f6f1e6" stroke="#b9ab93" strokeWidth={1} />
        </>
      }
    >
      <path d="M8 -50Q0 -78 -22 -88Q-2 -92 12 -74Q20 -62 20 -48Z" fill="#8b7a64" stroke="#5f523f" strokeWidth={1} />
      <path d="M-14 -87l5 4M-6 -84l3 6M2 -76l0 7M8 -66l-2 7" stroke="#5f523f" strokeWidth={1.6} />
      <Part d={smooth([[-2, -34], [6, -54], [24, -56], [38, -40], [52, -20], [64, -4], [64, 6], [54, 10], [38, 2], [18, -8], [2, -18]])} fill="#ece4d6">
        <path d={smooth([[0, -60], [22, -60], [34, -42], [26, -28], [6, -22], [-6, -36]])} fill="#a8733f" />
        <Texture d={hairs(73, [-4, -56, 60, 60], 60, -6, -5)} dark="#6b5237" opacity={0.25} />
      </Part>
      <path d="M58 -6q4 1 5 5" stroke="#5b3a30" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M62 5Q50 5 38 -2" stroke="#5b4433" strokeWidth={1.7} fill="none" strokeLinecap="round" />
      <Eye x={26} y={-34} r={4.4} iris="#d2a23a" lid="#a8733f" />
      <rect x={23.4} y={-35} width={5.4} height={2.2} rx={1} fill="#0b0705" />
      <g className="ear">
        <Part d={smooth([[8, -44], [-10, -48], [-30, -34], [-28, -26], [-10, -28], [6, -34]])} fill="#8c5d31">
          <ellipse cx={-14} cy={-36} rx={11} ry={4} fill="#d8a79a" transform="rotate(-22 -14 -36)" />
        </Part>
      </g>
    </Head>
  ),
};

/* ---------- Horse and zebra ---------- */

/** Hair along the crest of the neck, falling back (horse) or standing up (zebra). */
function crest(seed: number, count: number, dx: number, dy: number): string {
  const rand = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const t = rand();
    const x = 34 - t * 62 + (rand() - 0.5) * 6;
    const y = -82 + t * 70 + (rand() - 0.5) * 6;
    const k = 0.6 + rand() * 0.5;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(dx * k * 0.7).toFixed(1)} ${(dy * k * 0.2).toFixed(1)} ${(dx * k).toFixed(1)} ${(dy * k).toFixed(1)}`;
  }
  return d;
}

const NECK: Pt[] = [[-46, 0], [-22, -26], [4, -56], [26, -80], [46, -72], [44, -44], [32, -10], [18, 28], [-8, 50], [-36, 34]];
const FACE: Pt[] = [[20, -62], [28, -84], [46, -84], [60, -68], [74, -42], [84, -22], [82, -8], [70, -6], [58, -18], [44, -34], [28, -42]];

function equineHead(o: { coat: string; dark: string; muzzle: string; mane: ReactNode; neckMarks: ReactNode; faceMarks: ReactNode; jaw: string }) {
  return (
    <Head
      at={[276, 122]}
      jawAt={[48, -34]}
      open={18}
      behind={
        <>
          <Part d={smooth(NECK)} fill={o.coat}>
            {o.neckMarks}
          </Part>
          {o.mane}
        </>
      }
      jaw={
        <>
          <path d="M-4 -8L30 14L26 24L-2 6Z" fill={MOUTH} />
          <Part d={smooth([[-10, -6], [4, 2], [22, 18], [30, 26], [24, 33], [10, 24], [-8, 8]])} fill={o.jaw} />
        </>
      }
    >
      <Part d="M24 -76Q20 -96 30 -108Q42 -96 42 -80Z" fill={o.dark} />
      <Part d={smooth(FACE)} fill={o.coat}>
        {o.faceMarks}
        <path d={smooth([[66, -34], [84, -30], [92, -10], [76, 2], [60, -8], [60, -22]])} fill={o.muzzle} />
      </Part>
      <ellipse cx={78} cy={-18} rx={2.8} ry={4.4} fill="#1d1210" transform="rotate(-24 78 -18)" />
      <path d="M80 -8Q70 -8 60 -17" stroke="#1d1210" strokeOpacity={0.7} strokeWidth={1.7} fill="none" strokeLinecap="round" />
      <Eye x={46} y={-64} r={4.6} iris="#3a2112" lid={o.coat} />
      <g className="ear">
        <Part d="M30 -78Q30 -98 42 -110Q52 -96 48 -78Z" fill={o.coat}>
          <path d="M36 -82Q36 -94 42 -101Q46 -92 44 -82Z" fill="#6b4a40" />
        </Part>
      </g>
    </Head>
  );
}

const HORSE: Build = {
  coat: '#a9683a',
  far: '#6f4021',
  lower: '#3d2618',
  farLower: '#2c1b11',
  foot: { kind: 'hoof', color: '#2a211d' },
  fore: { len: [52, 52, 36], w: [19, 12, 7.5, 7], bend: [12, -14, 3] },
  hind: { len: [54, 50, 44], w: [26, 13, 7.5, 7], bend: [-22, 48, -28] },
  foreX: 248,
  hindX: 114,
  body: [[256, 98], [212, 106], [164, 102], [116, 94], [86, 108], [78, 142], [94, 172], [140, 184], [190, 192], [238, 194], [274, 180], [294, 146], [288, 108]],
  markings: <Texture d={hairs(81, [60, 80, 260, 130], 420, -9, 4)} dark="#3a1d0b" opacity={0.22} />,
  tail: (
    <Tail at={[84, 108]}>
      <path d={smooth([[6, -4], [-18, -4], [-38, 26], [-44, 74], [-38, 112], [-24, 116], [-18, 70], [-6, 24]])} fill="#2b1a12" />
      <Texture d={hairs(82, [-42, 4, 30, 80], 60, -4, 30)} dark="#7a5137" opacity={0.5} width={1.4} />
    </Tail>
  ),
  head: equineHead({
    coat: '#a9683a',
    dark: '#7d4926',
    muzzle: '#4c2f22',
    jaw: '#955a32',
    mane: (
      <>
        <path d={crest(83, 220, -12, 34)} stroke="#24150e" strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d={crest(84, 90, -12, 32)} stroke="#5a3a28" strokeWidth={1.6} strokeLinecap="round" fill="none" />
      </>
    ),
    neckMarks: <Texture d={hairs(85, [-46, -80, 96, 130], 160, -8, 10)} dark="#3a1d0b" opacity={0.22} />,
    faceMarks: <path d={smooth([[44, -86], [54, -78], [74, -46], [80, -32], [72, -34], [58, -58]])} fill="#f3ebe0" />,
  }),
};

const STRIPE = '#241f20';

const ZEBRA: Build = {
  ...HORSE,
  coat: '#f3efe8',
  far: '#b9b3aa',
  lower: '#f3efe8',
  farLower: '#b0aaa1',
  bands: STRIPE,
  fore: { len: [50, 48, 32], w: [18, 12, 8, 7], bend: [12, -14, 3] },
  hind: { len: [52, 46, 40], w: [26, 13, 8, 7], bend: [-22, 48, -28] },
  markings: (
    <g stroke={STRIPE} fill="none" strokeLinecap="round">
      <path d="M272 92Q262 140 276 188M250 92Q236 140 248 196M228 96Q214 144 222 196M206 98Q194 142 200 192M184 98Q176 138 178 186" strokeWidth={9} />
      <path d="M164 96Q160 128 146 150Q130 168 96 176M144 92Q138 120 120 136Q104 148 78 154M122 88Q114 110 98 120Q88 126 74 128" strokeWidth={8.5} />
      <path d="M160 186Q160 166 168 150" strokeWidth={6} />
    </g>
  ),
  tail: (
    <Tail at={[84, 112]}>
      <path d="M2 -2C-16 6 -20 30 -22 66" stroke="#e7e1d7" strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M-10 8l-8 -4M-14 22l-9 -3M-17 36l-9 -2" stroke={STRIPE} strokeWidth={3.4} />
      <Part d={smooth([[-27, 58], [-16, 58], [-14, 88], [-22, 106], [-32, 90]])} fill={STRIPE} />
    </Tail>
  ),
  head: equineHead({
    coat: '#f3efe8',
    dark: '#c9c3b9',
    muzzle: '#2b2627',
    jaw: '#e4dfd6',
    mane: (
      <>
        <path d={crest(86, 200, -9, -15)} stroke={STRIPE} strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d="M22 -78l-6 -8M4 -58l-8 -8M-14 -36l-8 -8" stroke="#f3efe8" strokeWidth={6} />
      </>
    ),
    neckMarks: (
      <path
        d="M20 -84Q30 -66 48 -58M6 -68Q18 -46 42 -36M-8 -50Q6 -26 36 -14M-24 -32Q-8 -6 26 10M-40 -12Q-22 18 12 34"
        stroke={STRIPE}
        strokeWidth={8}
        fill="none"
      />
    ),
    faceMarks: (
      <path
        d="M24 -52L42 -46M26 -62L38 -58M34 -84Q40 -78 38 -72M46 -88Q50 -80 58 -76M54 -78Q58 -66 52 -52M62 -68Q66 -54 58 -42M70 -54Q72 -44 64 -32M48 -50L46 -38"
        stroke={STRIPE}
        strokeWidth={3.6}
        fill="none"
        strokeLinecap="round"
      />
    ),
  }),
};

const BUILDS = { lion: LION, dog: DOG, cat: CAT, cow: COW, sheep: SHEEP, pig: PIG, elephant: ELEPHANT, goat: GOAT, horse: HORSE, zebra: ZEBRA };
export type MammalId = keyof typeof BUILDS;

export function Mammal({ id }: { id: MammalId }) {
  return <Quadruped b={BUILDS[id]} />;
}
