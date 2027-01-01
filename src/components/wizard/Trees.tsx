import { Part, smooth } from '../creature/parts';
import { Lantern } from './Lantern';
import { OWLS, type OwlNo } from './Owls';

/** Two bare, crooked old trees. Owls sit on their branches, and something watches from each hollow. */

/** A place along a limb, and half its thickness there. */
type Knot = [x: number, y: number, w: number];
type Point = [number, number];

/** Points `along` the limb's width: -1 is one edge, 1 the other. */
function side(limb: Knot[], along: number): Point[] {
  return limb.map(([x, y, w], i) => {
    const [ax, ay] = limb[Math.max(0, i - 1)];
    const [bx, by] = limb[Math.min(limb.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [Math.round(x + ((ay - by) / len) * w * along), Math.round(y + ((bx - ax) / len) * w * along)];
  });
}

/** Little smoothing, so every bend stays a sharp elbow. */
const wood = (limb: Knot[]) => smooth([...side(limb, -1), ...side(limb, 1).reverse()], 0.62);
/** A crack in the bark that follows the bends. */
const crack = (limb: Knot[], along: number, from: number, to: number) => `M${side(limb, along).slice(from, to).map((p) => p.join(' ')).join('L')}`;

interface TreeShape {
  trunk: Knot[];
  branches: Knot[][];
  /** Where each owl's feet are, and which owl. */
  owls: { no: OwlNo; x: number; y: number }[];
  lantern: [x: number, y: number];
}

const ROOTS: Knot[][] = [
  [[74, 396, 20], [44, 420, 13], [30, 430, 9], [2, 444, 3]],
  [[94, 398, 20], [122, 424, 12], [142, 426, 9], [176, 444, 3]],
];

/** Drawn for the left; the right one is turned around. Their trunks share the place of the hollow. */
const TREES: Record<'left' | 'right', TreeShape> = {
  left: {
    trunk: [[88, 446, 46], [76, 404, 34], [94, 356, 28], [66, 312, 34], [70, 268, 38], [104, 226, 25], [74, 186, 22], [98, 146, 17], [60, 108, 13], [76, 64, 9], [44, 34, 6], [54, -6, 1.5]],
    branches: [
      [[90, 212, 17], [122, 190, 13], [124, 166, 11], [158, 158, 8], [186, 160, 7], [204, 140, 6], [226, 148, 4.5], [236, 120, 3], [256, 116, 1]],
      [[88, 142, 12], [110, 116, 9], [102, 92, 7], [130, 78, 6], [152, 80, 5], [162, 56, 3.5], [182, 50, 1]],
      [[66, 110, 10], [34, 112, 7], [22, 84, 5.5], [-2, 82, 3.5], [-8, 56, 1]],
      [[78, 242, 14], [128, 244, 9], [142, 224, 6.5], [166, 232, 4], [178, 214, 1]],
      [[74, 66, 7], [98, 44, 5], [92, 22, 3.5], [112, 6, 1]],
      [[186, 160, 5], [194, 182, 3.5], [184, 196, 1]],
      [[50, 38, 5], [22, 30, 3.5], [16, 8, 1]],
      [[204, 140, 5], [202, 116, 3], [214, 100, 1]],
    ],
    owls: [
      { no: 0, x: 175, y: 153 },
      { no: 1, x: 132, y: 73 },
    ],
    lantern: [228, 150],
  },
  right: {
    trunk: [[78, 446, 48], [102, 400, 32], [70, 352, 30], [84, 310, 31], [68, 268, 38], [44, 224, 26], [88, 188, 22], [56, 150, 17], [84, 110, 13], [48, 76, 10], [64, 40, 6], [38, 14, 4], [46, -14, 1.5]],
    branches: [
      [[76, 192, 17], [112, 196, 12], [132, 168, 10], [160, 164, 8], [184, 168, 7], [200, 144, 6], [226, 150, 4.5], [234, 128, 3], [252, 134, 1]],
      [[74, 118, 12], [112, 108, 9], [118, 84, 7], [146, 82, 6], [166, 88, 4.5], [176, 64, 3], [196, 66, 1]],
      [[48, 158, 11], [20, 152, 8], [16, 124, 5.5], [-8, 116, 3.5], [-4, 92, 1]],
      [[56, 236, 15], [22, 210, 8], [-2, 216, 5], [-14, 196, 1]],
      [[54, 72, 8], [88, 62, 5.5], [92, 36, 4], [116, 30, 2.5], [114, 10, 1]],
      [[160, 164, 5], [156, 190, 3.5], [172, 204, 1]],
      [[46, 78, 7], [18, 64, 4.5], [22, 40, 1]],
      [[200, 144, 4.5], [210, 120, 3], [200, 104, 1]],
    ],
    owls: [
      { no: 2, x: 174, y: 160 },
      { no: 3, x: 140, y: 77 },
    ],
    lantern: [227, 152],
  },
};

const BARK = Object.fromEntries(
  Object.entries(TREES).map(([name, { trunk, branches }]) => [
    name,
    {
      wood: [trunk, ...ROOTS, ...branches].map(wood),
      cracks: [crack(trunk, 0.55, 1, 6), crack(trunk, -0.1, 0, 4), crack(trunk, 0.3, 5, 10), crack(branches[0], -0.3, 1, 5), crack(branches[1], -0.3, 1, 4)].join(''),
    },
  ]),
) as Record<'left' | 'right', { wood: string[]; cracks: string }>;

/** Peeks out of the hollow, seen from the front. */
const HollowOwl = () => (
  <g transform="translate(68 270)">
    <Part d={smooth([[-19, -12], [-22, -32], [-10, -26], [0, -28], [10, -26], [22, -32], [19, -12], [22, 14], [12, 34], [-12, 34], [-22, 14]])} fill="#a9764a">
      <path d="M-9 8q4 5 8 0M1 8q4 5 8 0M-4 16q4 5 8 0M-12 16q4 5 8 0M4 16q4 5 8 0" stroke="#5f3b1e" strokeWidth={2} fill="none" />
    </Part>
    <circle cx={-9} cy={-10} r={9.5} fill="#fff3d6" />
    <circle cx={9} cy={-10} r={9.5} fill="#fff3d6" />
    <circle cx={-8} cy={-10} r={5} fill="#23162b" />
    <circle cx={8} cy={-10} r={5} fill="#23162b" />
    <circle cx={-6.5} cy={-12} r={1.7} fill="#fff" />
    <circle cx={9.5} cy={-12} r={1.7} fill="#fff" />
    <path d="M-4 -4H4L0 5Z" fill="#ff9d3c" />
  </g>
);

interface Props {
  side: 'left' | 'right';
  /** How often the tree itself has been tapped, and each owl. */
  poked: number;
  owlPokes: (no: OwlNo) => number;
}

export function Tree({ side: name, poked, owlPokes }: Props) {
  const { owls, lantern } = TREES[name];
  return (
    <svg className={`spooky-tree ${name}`} data-spot={`tree-${name}`} viewBox="0 0 260 440" preserveAspectRatio="xMidYMax meet">
      <defs>
        <radialGradient id="lantern-glow">
          <stop offset="0" stopColor="#ffc34d" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffc34d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="#140d2a">
        {BARK[name].wood.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={BARK[name].cracks} stroke="#2b2050" strokeWidth={3} strokeDasharray="34 16 12 20" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={68} cy={272} rx={25} ry={31} fill="none" stroke="#2a1e4e" strokeWidth={5} />
      <ellipse cx={68} cy={272} rx={19} ry={25} fill="#05030d" />
      <clipPath id={`hollow-${name}`}>
        <path d="M-20 180H160V272A24 27 0 0 1 49 272H-20Z" />
      </clipPath>
      {poked ? (
        <g clipPath={`url(#hollow-${name})`}>
          <g key={poked} className="owl-out">
            <HollowOwl />
          </g>
        </g>
      ) : null}
      <g className="tree-eyes" key={`e${poked}`} style={poked ? { animation: 'eyes-away 3s' } : undefined}>
        <ellipse cx={61} cy={270} rx={5.5} ry={7} fill="#d8ff5c" />
        <ellipse cx={76} cy={270} rx={5.5} ry={7} fill="#d8ff5c" />
        <path d="M62 271h.1M77 271h.1" stroke="#05030d" strokeWidth={5} strokeLinecap="round" />
      </g>
      <Lantern x={lantern[0]} y={lantern[1]} len={22} i={name === 'left' ? 0 : 1} />
      {owls.map(({ no, x, y }) => {
        const pokes = owlPokes(no);
        return (
          <g key={no} transform={`translate(${x} ${y})`} data-spot={`owl-${no}`}>
            {/* Easier to hit than the owl itself. */}
            <circle cy={-28} r={35} fill="transparent" />
            <g key={pokes} className={`perched owl-${no}${pokes ? ' poked' : ''}`}>
              {OWLS[no]}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
