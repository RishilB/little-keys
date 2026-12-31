import type { CSSProperties, ReactNode } from 'react';
import { Eye, GROUND, hairs, Head, Part, scallops, smooth, Texture, type Pt } from './parts';

/** One long feather hanging down from the origin. */
function plume(len: number, w: number): string {
  return `M0 0C${w} ${len * 0.2} ${w} ${len * 0.8} 0 ${len}C${-w} ${len * 0.8} ${-w} ${len * 0.2} 0 0Z`;
}

interface FanProps {
  count: number;
  /** Where the first and last feathers grow from. */
  from: Pt;
  to: Pt;
  /** Direction of the first and last feathers, in degrees from straight down (positive = backwards). */
  angle: [number, number];
  len: [number, number];
  w: number;
  color: (i: number) => string;
  edge?: string;
}

/** A row of overlapping feathers. */
function Fan({ count, from, to, angle, len, w, color, edge = '#1a120c' }: FanProps) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const t = count > 1 ? i / (count - 1) : 0;
        const mix = (a: number, b: number) => a + (b - a) * t;
        const l = mix(len[0], len[1]);
        return (
          <g key={i} transform={`translate(${mix(from[0], to[0]).toFixed(1)} ${mix(from[1], to[1]).toFixed(1)}) rotate(${mix(angle[0], angle[1]).toFixed(1)})`}>
            <path d={plume(l, w)} fill={color(i)} stroke={edge} strokeOpacity={0.35} strokeWidth={0.8} />
            <path d={`M0 4V${(l * 0.92).toFixed(1)}`} stroke={edge} strokeOpacity={0.3} strokeWidth={0.8} />
          </g>
        );
      })}
    </>
  );
}

/** A bird's leg: feathered thigh, thin scaly shank and three toes. */
function BirdLeg({ x, y, phase, thigh, color, w = 3.4, claw = 1 }: {
  x: number;
  y: number;
  phase: number;
  thigh: string;
  color: string;
  w?: number;
  claw?: number;
}) {
  const upper = (GROUND - y) * 0.45;
  const lower = GROUND - y - upper * Math.cos(0.35) - 3;
  const joint = (deg: number) => ({ '--rest': `${deg}deg`, '--phase': 1 - phase }) as CSSProperties;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="leg bird-1" style={joint(20)}>
        <g transform={`translate(0 ${upper})`}>
          <g className="leg bird-2" style={joint(-20)}>
            <path d={`M0 -2V${lower}`} stroke={color} strokeWidth={w * 2} strokeLinecap="round" />
            <path d={`M${-w * 0.4} 4V${lower}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={w * 0.6} />
            <g transform={`translate(0 ${lower}) scale(${claw})`}>
              <g className="leg toes" style={joint(0)}>
                <path d="M0 0L22 3M0 0L16 5M0 0L-11 4" stroke={color} strokeWidth={5} strokeLinecap="round" />
                <path d="M22 3l5 1M16 5l5 0M-11 4l-4 0" stroke="#3b2a1a" strokeWidth={2.4} strokeLinecap="round" />
              </g>
            </g>
          </g>
        </g>
        <path d={`M-13 -10C-14 ${upper * 0.6} ${-w} ${upper * 0.8} ${-w} ${upper + 2}H${w}C${w} ${upper * 0.8} 14 ${upper * 0.6} 13 -10Z`} fill={thigh} />
      </g>
    </g>
  );
}

/* ---------- Duck (mallard) ---------- */

function Duck() {
  return (
    <g className="bob">
      <g transform="translate(92 196)">
        <g className="tail">
          <Fan count={5} from={[4, 10]} to={[10, -6]} angle={[78, 108]} len={[44, 40]} w={7} color={(i) => (i % 2 ? '#d9d2c4' : '#efe9dc')} />
          <path d="M8 -8C-6 -14 -10 -28 4 -30C12 -30 12 -20 6 -20" stroke="#15181a" strokeWidth={6} strokeLinecap="round" fill="none" />
        </g>
      </g>
      <Part d={smooth([[262, 172], [215, 164], [165, 160], [115, 172], [82, 194], [98, 222], [145, 246], [205, 250], [255, 238], [282, 208], [280, 184]])} fill="#c9c4ba">
        <path d={smooth([[236, 150], [228, 196], [246, 252], [300, 240], [300, 160]])} fill="#6b3d25" />
        <path d={smooth([[70, 180], [116, 170], [126, 210], [110, 236], [70, 220]])} fill="#1d2022" />
        <Texture d={hairs(71, [110, 160, 130, 90], 260, -12, 1)} dark="#6b665d" opacity={0.4} />
        <Texture d={scallops([232, 160, 60, 90], 11)} dark="#2b140a" opacity={0.35} />
      </Part>
      <g className="wing-fold">
        <g transform="translate(222 180)">
          <Fan count={7} from={[-50, 24]} to={[-20, 4]} angle={[74, 88]} len={[62, 84]} w={8} color={(i) => (i < 2 ? '#4a3f36' : '#8f8579')} />
          <Fan count={4} from={[-52, 18]} to={[-42, 6]} angle={[80, 88]} len={[34, 34]} w={6} color={() => '#2b56b8'} edge="#fff" />
          <Part d={smooth([[8, -8], [-30, -16], [-62, -8], [-72, 6], [-48, 22], [-14, 26], [10, 14]])} fill="#a59b8d">
            <Texture d={scallops([-76, -18, 90, 46], 13)} dark="#4a3f36" opacity={0.5} />
          </Part>
        </g>
      </g>
      <Head
        at={[266, 178]}
        jawAt={[46, -52]}
        open={24}
        behind={
          <>
            <Part d={smooth([[-26, 16], [-16, -18], [-6, -50], [12, -62], [24, -40], [22, -8], [18, 18], [-4, 28]])} fill="#1f5b42" />
            <path d="M-21 0Q0 14 21 0L21 8Q0 23 -24 9Z" fill="#fbf8f0" />
          </>
        }
        jaw={
          <>
            <path d="M-6 -3L30 -1L28 4L-4 5Z" fill={MOUTH_DARK} />
            <Part d={smooth([[-8, 0], [12, 3], [30, 2], [34, 5], [26, 9], [4, 8]])} fill="#c99a24" />
          </>
        }
      >
        <Part d={smooth([[-6, -56], [2, -78], [22, -88], [42, -80], [52, -64], [46, -48], [26, -40], [6, -42]])} fill="#1f6b4a">
          <ellipse cx={18} cy={-72} rx={20} ry={9} fill="#49b07f" opacity={0.55} transform="rotate(-18 18 -72)" />
          <path d={smooth([[0, -60], [10, -44], [34, -42], [30, -36], [0, -38]])} fill="#26406e" opacity={0.5} />
        </Part>
        <Part d={smooth([[44, -68], [58, -61], [76, -57], [84, -52], [78, -47], [58, -47], [44, -50]])} fill="#e0b22f" shade={0.7} />
        <path d="M80 -53q5 0 4 4" stroke="#2b2412" strokeWidth={3} strokeLinecap="round" fill="none" />
        <ellipse cx={57} cy={-58} rx={2.6} ry={1.2} fill="#5c450f" transform="rotate(18 57 -58)" />
        <Eye x={34} y={-68} r={3.8} iris="#3a2112" lid="#1c5e42" />
      </Head>
    </g>
  );
}

const MOUTH_DARK = '#7a2430';

/* ---------- Rooster ---------- */

function Rooster() {
  return (
    <>
      <BirdLeg x={200} y={206} phase={0.5} thigh="#5a2412" color="#b98a2a" />
      <g className="bob">
        <g transform="translate(130 158)">
          <g className="tail">
            <Fan count={5} from={[4, 16]} to={[14, 0]} angle={[112, 150]} len={[78, 92]} w={9} color={(i) => ['#142a2a', '#1b3d38'][i % 2]} />
            {[
              ['M8 14C-30 -10 -66 0 -84 40', '#16302f', 13],
              ['M8 8C-26 -34 -70 -30 -96 12', '#1f4f46', 13],
              ['M10 2C-14 -56 -62 -68 -98 -30', '#17383a', 13],
              ['M14 -2C6 -70 -40 -98 -80 -72', '#24604f', 12],
              ['M8 10C-24 -20 -60 -18 -84 14', '#3f9a7a', 3],
              ['M12 0C0 -58 -42 -82 -78 -60', '#4bb18c', 3],
            ].map(([d, c, w]) => (
              <path key={d as string} d={d as string} stroke={c as string} strokeWidth={w as number} strokeLinecap="round" fill="none" />
            ))}
          </g>
        </g>
        <Part d={smooth([[246, 132], [205, 146], [165, 148], [132, 146], [118, 164], [134, 196], [172, 222], [214, 224], [248, 204], [266, 170], [264, 142]])} fill="#6e2a14">
          <path d={smooth([[220, 170], [200, 230], [270, 230], [280, 160], [256, 130]])} fill="#1f1714" />
          <Texture d={scallops([116, 140, 156, 90], 13)} dark="#1b0a04" opacity={0.5} width={1.5} />
        </Part>
        <g className="wing-fold">
          <g transform="translate(226 164)">
            <Fan count={8} from={[-56, 28]} to={[-26, 6]} angle={[72, 92]} len={[34, 54]} w={7} color={(i) => (i % 2 ? '#a5511c' : '#8c4015')} />
            <Fan count={5} from={[-50, 18]} to={[-34, 4]} angle={[72, 88]} len={[26, 26]} w={6} color={() => '#1c4a42'} />
            <Part d={smooth([[6, -8], [-26, -16], [-56, -8], [-62, 8], [-40, 22], [-10, 24], [8, 12]])} fill="#b4441c">
              <Texture d={scallops([-66, -18, 80, 46], 11)} dark="#3a1005" opacity={0.5} />
            </Part>
          </g>
        </g>
        <Fan count={9} from={[128, 160]} to={[168, 146]} angle={[38, 66]} len={[46, 40]} w={4} color={(i) => (i % 2 ? '#e0912c' : '#c8701c')} />
      </g>
      <BirdLeg x={184} y={206} phase={0} thigh="#74301a" color="#d9a537" />
      <g className="bob">
        <Head
          at={[250, 154]}
          jawAt={[34, -66]}
          open={30}
          behind={
            <>
              <Part d={smooth([[-28, 12], [-18, -26], [0, -66], [20, -80], [34, -62], [30, -28], [22, 10], [0, 34]])} fill="#cf7a1e" />
              <Fan count={12} from={[4, -66]} to={[22, -54]} angle={[34, -6]} len={[88, 78]} w={5} color={(i) => ['#e59a30', '#d17c1f', '#f0b24a'][i % 3]} edge="#5a2a08" />
              <Fan count={9} from={[4, -74]} to={[26, -66]} angle={[40, -8]} len={[56, 52]} w={5} color={(i) => ['#f0b24a', '#dd8c27'][i % 2]} edge="#5a2a08" />
            </>
          }
          jaw={
            <>
              <path d="M-6 -4L22 -1L18 3L-4 4Z" fill={MOUTH_DARK} />
              <path d={smooth([[-4, -1], [12, 1], [22, 1], [14, 6], [-4, 6]])} fill="#c98f2a" />
              <Part d={smooth([[-8, 3], [6, 5], [10, 20], [2, 32], [-8, 26], [-12, 12]])} fill="#c4242a" />
            </>
          }
        >
          <Part d={smooth([[-2, -76], [12, -94], [30, -92], [40, -80], [40, -68], [28, -62], [8, -64]])} fill="#d98a2a">
            <path d={smooth([[14, -88], [34, -92], [48, -76], [34, -60], [16, -66]])} fill="#cf2f31" />
          </Part>
          <Part d={smooth([[36, -80], [50, -78], [61, -69], [58, -66], [38, -67]])} fill="#dcae45" shade={0.7} />
          <Part
            d="M-2 -84C-12 -98 -14 -110 -8 -114C-4 -112 -1 -106 2 -104C0 -116 2 -124 8 -126C13 -122 13 -112 15 -107C17 -118 21 -124 26 -123C31 -118 28 -108 29 -103C34 -110 39 -112 42 -108C44 -100 40 -90 38 -84C26 -92 10 -92 -2 -84Z"
            fill="#cf2429"
          />
          <Eye x={27} y={-80} r={3.6} iris="#e08a1e" lid="#c22a2d" />
        </Head>
      </g>
    </>
  );
}

/* ---------- Chick ---------- */

function Chick() {
  const down = { dark: '#a86a08', opacity: 0.35 };
  return (
    <>
      <BirdLeg x={206} y={224} phase={0.5} thigh="#d9a42e" color="#c97f3a" w={3} claw={0.9} />
      <g className="bob">
        <Part d={smooth([[236, 160], [196, 164], [152, 172], [122, 176], [116, 186], [128, 212], [160, 238], [204, 244], [240, 228], [258, 196], [254, 170]])} fill="#f3cb4e">
          <path d={smooth([[150, 220], [200, 226], [250, 214], [240, 250], [160, 250]])} fill="#fbe9a8" />
          <Texture d={hairs(81, [110, 156, 150, 92], 420, -8, 5)} {...down} />
        </Part>
        <g className="wing-fold">
          <Part d={smooth([[222, 184], [192, 178], [164, 188], [150, 206], [172, 212], [202, 210], [222, 200]])} fill="#e9b638">
            <Texture d={hairs(83, [146, 176, 80, 40], 110, -10, 4)} {...down} />
          </Part>
        </g>
      </g>
      <BirdLeg x={190} y={224} phase={0} thigh="#efc548" color="#e09a4e" w={3} claw={0.9} />
      <g className="bob peck">
        <Head
          at={[234, 176]}
          jawAt={[44, -26]}
          open={30}
          jaw={
            <>
              <path d="M-6 -4L14 -1L10 3L-4 4Z" fill={MOUTH_DARK} />
              <path d={smooth([[-4, 0], [8, 1], [15, 1], [8, 6], [-4, 6]])} fill="#c9803a" />
            </>
          }
        >
          <Part d={smooth([[-26, 8], [-22, -26], [-4, -56], [22, -64], [44, -52], [52, -32], [46, -12], [28, 6], [2, 20]])} fill="#f7d35c">
            <ellipse cx={34} cy={-14} rx={18} ry={14} fill="#fbe9a8" />
            <Texture d={hairs(85, [-26, -64, 80, 84], 260, -6, 6)} {...down} />
          </Part>
          <path d="M6 -61q-2 -8 -8 -10M12 -63q0 -8 -3 -12M18 -64q2 -7 1 -11" stroke="#f3cb4e" strokeWidth={2} strokeLinecap="round" fill="none" />
          <Part d={smooth([[45, -40], [56, -34], [64, -27], [54, -25], [45, -26]])} fill="#e09a4e" shade={0.6} />
          <Eye x={29} y={-37} r={4.6} iris="#1d120b" lid="#f0c64c" />
        </Head>
      </g>
    </>
  );
}

/* ---------- Penguin ---------- */

function Penguin() {
  return (
    <>
      {[0.5, 0].map((phase, i) => (
        <g key={phase} transform={`translate(${i ? 196 : 216} 262)`}>
          <g className="leg pfoot" style={{ '--phase': 1 - phase } as CSSProperties}>
            <Part d={smooth([[-12, -8], [-12, 12], [4, 22], [32, 22], [38, 17], [18, 6], [10, -8]])} fill={i ? '#e8914a' : '#b96a2c'} shade={0.6} />
            <path d="M32 21l6 0M24 22l6 1" stroke="#33251a" strokeWidth={3} strokeLinecap="round" />
          </g>
        </g>
      ))}
      <g className="sway">
        <Part d={smooth([[164, 238], [146, 258], [138, 270], [158, 268], [182, 260]])} fill="#1d2330" />
        <Part d={smooth([[214, 84], [186, 104], [166, 144], [156, 194], [160, 240], [182, 266], [218, 270], [246, 250], [256, 208], [252, 160], [246, 118], [234, 92]])} fill="#262d3c">
          <path d={smooth([[238, 100], [226, 136], [204, 180], [196, 230], [210, 280], [270, 270], [280, 180], [262, 110]])} fill="#faf8f2" />
          <path d={smooth([[236, 98], [232, 122], [250, 140], [262, 116]])} fill="#f4c64b" opacity={0.85} />
          <Texture d={hairs(91, [150, 90, 90, 180], 260, -3, 9)} dark="#8fa0c0" opacity={0.3} />
          <Texture d={hairs(93, [200, 130, 70, 140], 90, -2, 8)} dark="#8d8b84" opacity={0.25} />
        </Part>
        <g transform="translate(204 134)">
          <g className="flipper">
            <Part d={smooth([[-12, -6], [12, -8], [16, 24], [8, 62], [-6, 92], [-16, 84], [-20, 44]])} fill="#2e3648">
              <Texture d={hairs(95, [-22, -8, 40, 100], 90, -2, 9)} dark="#9fb0d0" opacity={0.35} />
            </Part>
          </g>
        </g>
        <Head
          at={[222, 100]}
          jawAt={[32, -20]}
          open={24}
          jaw={
            <>
              <path d="M-6 -4L28 0L24 3L-4 4Z" fill={MOUTH_DARK} />
              <path d={smooth([[-6, -1], [14, 1], [32, 4], [14, 6], [-6, 6]])} fill="#d9763a" />
            </>
          }
        >
          <Part d={smooth([[-26, 10], [-26, -20], [-10, -42], [14, -46], [32, -36], [40, -22], [32, -6], [24, 10], [0, 20]])} fill="#1c212d">
            <path d={smooth([[-14, -22], [2, -20], [12, -4], [8, 14], [-10, 14], [-20, -4]])} fill="#f0b63a" />
            <Texture d={hairs(97, [-28, -46, 66, 66], 90, -4, 6)} dark="#8fa0c0" opacity={0.3} />
          </Part>
          <Part d={smooth([[30, -32], [46, -27], [62, -20], [70, -13], [58, -15], [34, -18]])} fill="#20242e" />
          <Eye x={18} y={-28} r={3.6} iris="#5b3416" lid="#1c212d" />
        </Head>
      </g>
    </>
  );
}

/* ---------- Birds in flight ---------- */

interface FlyerLook {
  body: string;
  primary: (i: number) => string;
  secondary: (i: number) => string;
  covert: string;
  covertEdge: string;
  bars?: string;
  /** Far wing: tip and inner colours. */
  shadow: [string, string];
  band?: string;
}

/** A raised wing. CSS beats it down through the body line and folds it on the way back up. */
function Wing({ look, far = false }: { look: FlyerLook; far?: boolean }) {
  // The far wing is mostly hidden and in shadow: flat, darker shapes are enough.
  if (far) {
    return (
      <g className="wing">
        <g transform="translate(-10 -62)">
          <g className="wing-tip">
            <path d={smooth([[4, 8], [-40, 6], [-84, -14], [-66, -52], [-30, -90], [16, -114], [22, -60], [18, -8]])} fill={look.shadow[0]} />
          </g>
        </g>
        <path d={smooth([[20, 8], [14, -72], [-24, -70], [-92, -56], [-104, -6], [-46, 12]])} fill={look.shadow[1]} />
      </g>
    );
  }
  return (
    <g className="wing">
      <g transform="translate(-10 -62)">
        <g className="wing-tip">
          <Fan count={9} from={[-4, 6]} to={[14, -10]} angle={[112, 172]} len={[86, 104]} w={9} color={look.primary} />
          {look.bars && <path d="M-46 0Q-26 -40 6 -58M-62 -2Q-36 -56 6 -76" stroke={look.bars} strokeWidth={5} strokeOpacity={0.45} fill="none" />}
        </g>
      </g>
      <Fan count={9} from={[-42, 4]} to={[-10, -54]} angle={[84, 108]} len={[62, 86]} w={9} color={look.secondary} />
      {look.band && <Fan count={8} from={[-34, 4]} to={[-8, -52]} angle={[80, 104]} len={[44, 52]} w={8} color={() => look.band!} />}
      <Part d={smooth([[20, 8], [18, -30], [12, -72], [0, -80], [-22, -66], [-38, -36], [-46, 0], [-24, 14]])} fill={look.covert}>
        <Texture d={scallops([-50, -84, 76, 104], 12)} dark={look.covertEdge} opacity={0.6} width={1.5} />
      </Part>
    </g>
  );
}

function Flyer({ look, body, tail, head, markings, feet }: {
  look: FlyerLook;
  body: Pt[];
  tail: ReactNode;
  head: ReactNode;
  markings: ReactNode;
  feet: string;
}) {
  return (
    <>
      <g transform="translate(222 150)">
        <Wing look={look} far />
      </g>
      <g className="tail">{tail}</g>
      <path d="M150 196q-14 8 -26 6M162 200q-12 9 -26 9" stroke={feet} strokeWidth={6} strokeLinecap="round" fill="none" />
      <Part d={smooth(body)} fill={look.body}>
        {markings}
      </Part>
      {head}
      <g transform="translate(206 160)">
        <Wing look={look} />
      </g>
    </>
  );
}

const FLYING_BODY: Pt[] = [[262, 132], [225, 138], [180, 152], [136, 172], [118, 188], [136, 200], [176, 206], [220, 200], [256, 184], [276, 160], [276, 140]];

const PARROT: FlyerLook = {
  body: '#c8242c',
  primary: (i) => ['#1f4fb0', '#2a63c8'][i % 2],
  secondary: (i) => ['#2360bd', '#2f7ad0'][i % 2],
  covert: '#c8242c',
  covertEdge: '#5a0a10',
  shadow: ['#173a80', '#7d141c'],
  band: '#f2bf33',
};

function Parrot() {
  return (
    <Flyer
      look={PARROT}
      body={FLYING_BODY}
      feet="#5d5a5a"
      markings={<Texture d={scallops([110, 126, 170, 84], 12)} dark="#5a0a10" opacity={0.45} width={1.4} />}
      tail={
        <g transform="translate(136 184)">
          <Fan count={5} from={[4, 8]} to={[4, -8]} angle={[70, 80]} len={[92, 128]} w={7} color={(i) => ['#1f4fb0', '#c8242c', '#a3151d'][i % 3]} />
        </g>
      }
      head={
        <Head
          at={[262, 154]}
          jawAt={[34, -8]}
          open={26}
          jaw={
            <>
              <path d="M-6 -6L16 -6L14 4L-4 6Z" fill="#3a2a2c" />
              <Part d={smooth([[-6, -4], [8, -2], [16, 0], [12, 9], [0, 12], [-8, 6]])} fill="#26211f" />
            </>
          }
        >
          <Part d={smooth([[-22, 6], [-18, -22], [0, -42], [24, -46], [42, -34], [46, -16], [36, 2], [18, 18], [-6, 22]])} fill="#cf2931">
            <path d={smooth([[16, -36], [36, -36], [44, -16], [34, 2], [18, -2], [10, -20]])} fill="#f7efe6" />
            <path d="M20 -8q10 4 16 0M18 -14q10 4 20 0M22 -2q6 3 10 1" stroke="#c8242c" strokeWidth={1.2} fill="none" />
          </Part>
          <Part d={smooth([[36, -38], [56, -36], [68, -20], [68, 0], [62, 10], [58, -4], [48, -12], [36, -12]])} fill="#f0e4cb" />
          <path d="M68 -10Q70 4 62 10Q62 0 58 -6Z" fill="#2b2422" />
          <Eye x={28} y={-25} r={3.8} iris="#e9d58a" lid="#f0e6da" />
        </Head>
      }
    />
  );
}

const OWL: FlyerLook = {
  body: '#a27a4e',
  primary: (i) => ['#7d5a37', '#9a7449'][i % 2],
  secondary: (i) => ['#8a653f', '#a88354'][i % 2],
  covert: '#8f6a42',
  covertEdge: '#33210f',
  shadow: ['#5a4128', '#664a2d'],
  bars: '#38250f',
};

function Owl() {
  return (
    <Flyer
      look={OWL}
      body={FLYING_BODY}
      feet="#cbb083"
      markings={
        <>
          <path d={smooth([[130, 196], [180, 190], [240, 176], [290, 150], [280, 220], [140, 220]])} fill="#ddc7a0" />
          <Texture d={hairs(99, [116, 130, 160, 80], 130, -9, 5)} dark="#3a2510" opacity={0.6} width={2.4} />
        </>
      }
      tail={
        <g transform="translate(138 186)">
          <Fan count={7} from={[4, 8]} to={[4, -10]} angle={[62, 96]} len={[58, 62]} w={9} color={(i) => ['#8a653f', '#a88354'][i % 2]} />
          <path d="M-22 -6q-4 12 2 22M-36 -8q-5 14 2 28" stroke="#38250f" strokeOpacity={0.5} strokeWidth={4} fill="none" />
        </g>
      }
      head={
        <Head
          at={[268, 150]}
          jawAt={[22, 6]}
          open={14}
          jaw={<path d={smooth([[-6, -4], [6, -4], [5, 6], [0, 10], [-5, 6]])} fill="#3a2a20" />}
        >
          <Part d={smooth([[-26, 6], [-28, -24], [-10, -48], [22, -54], [48, -42], [56, -14], [46, 14], [22, 26], [-6, 24]])} fill="#94703f">
            <Texture d={hairs(103, [-30, -56, 90, 84], 130, -5, 7)} dark="#33210f" opacity={0.6} width={2} />
          </Part>
          <path d={smooth([[22, -30], [8, -42], [-10, -32], [-14, -8], [0, 14], [22, 20], [42, 14], [52, -8], [48, -32], [34, -42]])} fill="#e3cda6" stroke="#4a3118" strokeWidth={2.4} />
          <path d={hairs(105, [-8, -34, 54, 46], 70, 1, 7)} stroke="#8a6a42" strokeOpacity={0.45} strokeWidth={1.2} fill="none" />
          {[6, 37].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-15} r={12} fill="#5c3f22" opacity={0.55} />
              <Eye x={x} y={-15} r={8} iris="#e8a21e" lid="#c9ad7d" />
            </g>
          ))}
          <path d="M22 -36Q18 -24 14 -22M22 -36Q26 -24 30 -22" stroke="#fbf2de" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Part d={smooth([[17, -12], [27, -12], [28, 0], [22, 11], [16, 0]])} fill="#5a4632" />
          <path d="M-10 -38L-22 -66L4 -46ZM34 -46L62 -64L50 -34Z" fill="#7a5833" stroke="#7a5833" strokeWidth={3} strokeLinejoin="round" />
        </Head>
      }
    />
  );
}

const CROW: FlyerLook = {
  body: '#2b2e3b',
  primary: (i) => ['#1b1d27', '#262a38'][i % 2],
  secondary: (i) => ['#222532', '#30364a'][i % 2],
  covert: '#2c3042',
  covertEdge: '#0b0c12',
  shadow: ['#14161e', '#1b1e29'],
};

function Crow() {
  return (
    <Flyer
      look={CROW}
      body={FLYING_BODY}
      feet="#1a1b21"
      markings={
        <>
          <Texture d={scallops([110, 126, 170, 84], 12)} dark="#0b0c12" opacity={0.55} width={1.4} />
          {/* Blue-violet gloss along the back. */}
          <path d="M140 172Q196 146 262 140" stroke="#6f7fc0" strokeOpacity={0.35} strokeWidth={9} strokeLinecap="round" fill="none" />
        </>
      }
      tail={
        <g transform="translate(138 186)">
          <Fan count={7} from={[4, 8]} to={[4, -10]} angle={[66, 92]} len={[72, 78]} w={9} color={(i) => ['#1b1d27', '#2a2e3d'][i % 2]} />
        </g>
      }
      head={
        <Head
          at={[266, 152]}
          jawAt={[34, -12]}
          open={24}
          jaw={
            <>
              <path d="M-8 -5L20 -4L18 2L-6 5Z" fill="#8d3b40" />
              <Part d={smooth([[-8, -2], [10, 0], [32, 1], [20, 7], [2, 10], [-10, 7]])} fill="#1d1e25" />
            </>
          }
        >
          <Part d={smooth([[-22, 8], [-20, -20], [-4, -38], [18, -42], [36, -32], [40, -16], [32, 2], [16, 18], [-6, 22]])} fill="#2b2e3b">
            <Texture d={hairs(121, [-26, -44, 72, 70], 120, -6, 5)} dark="#0b0c12" opacity={0.55} width={1.4} />
            <path d="M-10 -26Q8 -40 28 -32" stroke="#7f8fd0" strokeOpacity={0.4} strokeWidth={6} strokeLinecap="round" fill="none" />
          </Part>
          {/* A long, stout beak with a gently hooked tip and bristles over the nostril. */}
          <Part d={smooth([[32, -31], [46, -32], [62, -26], [76, -13], [78, -6], [66, -10], [48, -12], [32, -12]])} fill="#30323c" />
          <path d="M30 -25L48 -24M30 -22L46 -20M31 -28L44 -28" stroke="#0f1016" strokeWidth={1.8} strokeLinecap="round" />
          <Eye x={22} y={-22} r={4.2} iris="#6b452a" lid="#3d4154" />
        </Head>
      }
    />
  );
}

/* ---------- Frog (an honorary guest: it sits and hops rather than walks) ---------- */

/** Sits on a lily pad unless `pad` is off. */
export function Frog({ pad = true }: { pad?: boolean }) {
  return (
    <>
      {pad && (
        <>
      <ellipse cx={200} cy={278} rx={150} ry={17} fill="#2f7a3f" />
      <ellipse cx={200} cy={274} rx={148} ry={15} fill="#4f9f4c" />
      <path d="M200 274L120 263M200 274L90 278M200 274L150 287M200 274L300 265M200 274L292 283M200 274L210 260" stroke="#2f7a3f" strokeWidth={2} strokeOpacity={0.6} />
        </>
      )}
      <g className="leap">
        <g transform="translate(262 226)">
          <path d="M0 0L14 24L12 44" stroke="#4d7a2a" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12 46l20 2M12 46l14 6M12 46l-8 5" stroke="#4d7a2a" strokeWidth={5} strokeLinecap="round" />
        </g>
        <g transform="translate(272 214)">
          <g className="throat">
            <Part d={smooth([[-18, -20], [6, -24], [26, -8], [26, 14], [6, 28], [-18, 18]])} fill="#dfe3a4" />
          </g>
        </g>
        <Part d={smooth([[318, 178], [296, 158], [262, 152], [226, 164], [180, 186], [138, 216], [112, 246], [124, 264], [170, 268], [226, 262], [262, 246], [292, 222], [320, 200]])} fill="#6d9f35">
          <path d={smooth([[330, 194], [290, 206], [250, 222], [200, 250], [140, 262], [160, 290], [280, 270], [330, 220]])} fill="#e6e6b4" />
          <path d="M296 166Q230 172 124 240" stroke="#a9c95a" strokeWidth={6} fill="none" strokeLinecap="round" />
          {[[214, 190, 9], [184, 206, 11], [160, 228, 8], [236, 178, 6], [206, 216, 7], [140, 240, 6]].map(([x, y, r]) => (
            <ellipse key={`${x}`} cx={x} cy={y} rx={r} ry={r * 0.75} fill="#2f5214" opacity={0.75} />
          ))}
          <path d={hairs(111, [120, 156, 200, 100], 160, 1, 1)} stroke="#2f5214" strokeOpacity={0.35} strokeWidth={2} strokeLinecap="round" />
        </Part>
        <path d="M321 190Q296 204 262 200" stroke="#33501a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M313 178h.1" stroke="#22350f" strokeWidth={3.4} strokeLinecap="round" />
        <ellipse cx={252} cy={190} rx={9} ry={10} fill="#8a7a3a" stroke="#4a5a1c" strokeWidth={2} />
        <Part d={smooth([[262, 164], [268, 146], [284, 140], [299, 148], [302, 164], [284, 174]])} fill="#78aa3b" />
        <g>
          <circle cx={285} cy={157} r={10.5} fill="#d9a92c" stroke="#2b2a10" strokeWidth={1.6} />
          <ellipse cx={286} cy={157} rx={7} ry={3.8} fill="#0c0a06" />
          <circle cx={289} cy={153} r={2.2} fill="#fff" />
          <ellipse className="blink" cx={285} cy={157} rx={12} ry={11.5} fill="#78aa3b" />
        </g>
        <path d="M240 228L252 254L240 270" stroke="#5f9030" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M240 271l24 3M240 271l16 8M240 271l-10 6" stroke="#5f9030" strokeWidth={5.5} strokeLinecap="round" />
        <g transform="translate(132 246)">
          <g className="haunch">
            <Part d={smooth([[-14, 10], [-8, -18], [20, -32], [56, -30], [76, -14], [66, 6], [34, 18], [4, 22]])} fill="#6d9f35">
              <path d="M8 -14q8 14 4 28M28 -26q10 18 6 38M50 -28q8 16 4 32" stroke="#2f5214" strokeWidth={7} strokeOpacity={0.7} fill="none" />
            </Part>
            <path d="M68 -8Q40 26 6 26" stroke="#5f9030" strokeWidth={13} strokeLinecap="round" fill="none" />
            <path d="M4 26L58 30M4 26L50 36M4 26L38 40" stroke="#5f9030" strokeWidth={6.5} strokeLinecap="round" />
          </g>
        </g>
      </g>
    </>
  );
}

const BIRDS = { duck: Duck, rooster: Rooster, chick: Chick, penguin: Penguin, parrot: Parrot, owl: Owl, crow: Crow };
export type BirdId = keyof typeof BIRDS;

export function Bird({ id }: { id: BirdId }) {
  const Drawing = BIRDS[id];
  return <Drawing />;
}
