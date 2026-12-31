import type { CSSProperties, ReactNode } from 'react';
import type { ThingId } from '../../data/alphabet';
import { colorForChar } from '../../data/characters';
import { hairs, Part, rng, smooth, Texture, type Pt } from '../creature/parts';
import './things.css';

/**
 * Objects for the letters that don't borrow an animal. Same canvas as the
 * creatures: 400 x 300 with the ground at y = 285. Each has a gentle idle
 * motion; its big moment runs while `.act` is set (see things.css).
 */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Moves the origin, so CSS turns and scales the children around this point. */
function At({ x, y, className, style, children }: { x: number; y: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={style}>
        {children}
      </g>
    </g>
  );
}

function Shadow({ x = 200, w = 90 }: { x?: number; w?: number }) {
  return <ellipse className="ground-shadow" cx={x} cy={284} rx={w} ry={9} fill="#1e140a" opacity={0.2} />;
}

/* ---------- A: apple ---------- */

const APPLE = 'M200 112C168 84 100 94 102 170C104 234 150 284 178 284C190 284 194 278 200 278C206 278 210 284 222 284C250 284 296 234 298 170C300 94 232 84 200 112Z';
const BITE = 'M283 122A25 25 0 0 0 256 152A24 24 0 0 0 250 192A25 25 0 0 0 278 226';
const BITTEN = `M200 112C168 84 100 94 102 170C104 234 150 284 178 284C190 284 194 278 200 278C206 278 210 284 222 284C242 284 266 258 278 226A25 25 0 0 1 250 192A24 24 0 0 1 256 152A25 25 0 0 1 283 122C262 92 226 90 200 112Z`;

function AppleSkin() {
  return (
    <>
      <path d={smooth([[196, 100], [150, 96], [116, 130], [130, 150], [170, 130], [200, 124], [230, 130], [250, 112]])} fill="#f0b64a" opacity={0.35} />
      <Texture d={hairs(3, [110, 100, 180, 170], 90, 1, 16)} dark="#ffd98a" opacity={0.4} width={1.2} />
      <path d="M130 144Q124 176 138 208" stroke="#fff" strokeOpacity={0.55} strokeWidth={11} strokeLinecap="round" fill="none" />
    </>
  );
}

const Apple = () => (
  <>
    <Shadow />
    <At x={200} y={284} className="apple">
      <g transform="translate(-200 -284)">
        <g className="whole">
          <Part d={APPLE} fill="#cf2b2f">
            <AppleSkin />
          </Part>
        </g>
        <g className="bitten">
          <Part d={BITTEN} fill="#cf2b2f">
            <AppleSkin />
            <path d={BITE} stroke="#fbf0cf" strokeWidth={34} fill="none" />
            <path d={BITE} stroke="#e8d6a0" strokeWidth={6} fill="none" />
          </Part>
        </g>
        <path d="M200 120Q196 94 208 70" stroke="#6b4426" strokeWidth={8} strokeLinecap="round" fill="none" />
        <At x={204} y={90} className="leaf">
          <Part d="M0 0C14 -34 50 -36 74 -22C58 6 24 14 0 0Z" fill="#5da541">
            <path d="M2 -1Q34 -14 70 -21M24 -9L30 -24M24 -9L36 2M44 -15L50 -27M44 -15L54 -6" stroke="#3a742a" strokeWidth={1.8} fill="none" />
          </Part>
        </At>
        {[[18, -30], [34, -8], [30, 22], [10, 34], [42, 10]].map(([dx, dy], i) => (
          <circle key={i} className="crumb" cx={280} cy={172} r={5 - (i % 3)} fill="#fbf0cf" style={vars({ '--x': `${dx * 2}px`, '--y': `${dy * 2 + 40}px` })} />
        ))}
      </g>
    </At>
  </>
);

/* ---------- B: ball ---------- */

const Ball = () => (
  <>
    <Shadow w={62} />
    <At x={200} y={284} className="bounce">
      <g transform="translate(0 -72)">
        <g className="roll">
          <circle r={72} fill="#fdf9f0" />
          {['#e2454f', '#f4c033', '#3d7bea', '#43a85a'].map((c, i) => (
            <path key={c} transform={`rotate(${i * 90})`} d="M0 0Q30 -36 24 -68A72 72 0 0 1 68 -24Q36 -20 0 0Z" fill={c} />
          ))}
          <circle r={11} fill="#fdf9f0" stroke="#d8d0c0" strokeWidth={1.5} />
        </g>
        <Part d="M-72 0A72 72 0 0 1 72 0A72 72 0 0 1 -72 0Z" fill="transparent" />
        <ellipse cx={-26} cy={-34} rx={18} ry={11} fill="#fff" opacity={0.6} transform="rotate(-38 -26 -34)" />
      </g>
    </At>
  </>
);

/* ---------- I: ice cream ---------- */

const IceCream = () => (
  <>
    <Shadow w={34} />
    <At x={200} y={284} className="sway-slow">
      <g transform="translate(-200 -284)">
        <Part d="M146 158L254 158L206 280Q200 290 194 280Z" fill="#d99a4e">
          <path
            d={Array.from({ length: 12 }, (_, i) => `M${90 + i * 22} 150l80 140M${310 - i * 22} 150l-80 140`).join('')}
            stroke="#a9692a"
            strokeOpacity={0.65}
            strokeWidth={3}
          />
        </Part>
        <At x={200} y={162} className="scoops">
          <At x={0} y={-60} className="scoop-top">
            <Part d={smooth([[-46, 6], [-48, -26], [-28, -56], [4, -64], [34, -52], [48, -22], [46, 8], [20, 16], [-18, 16]])} fill="#f7e8c0">
              <Texture d={hairs(5, [-46, -60, 90, 70], 40, 12, 3)} dark="#c99f56" opacity={0.4} />
            </Part>
            <circle cx={4} cy={-68} r={13} fill="#c8213a" />
            <circle cx={0} cy={-73} r={4} fill="#fff" opacity={0.7} />
            <path d="M6 -80Q10 -98 24 -102" stroke="#5c7a2a" strokeWidth={3} fill="none" strokeLinecap="round" />
          </At>
          <Part
            d={smooth([[-60, 4], [-62, -30], [-38, -60], [0, -68], [38, -60], [62, -30], [60, 4], [44, 16], [34, 4], [20, 18], [4, 6], [-14, 20], [-28, 5], [-46, 16]])}
            fill="#f0869c"
          >
            <Texture d={hairs(6, [-58, -64, 116, 80], 46, 14, 3)} dark="#b9405c" opacity={0.4} />
            <path d="M-34 -30l6 5M-8 -46l7 -3M22 -34l3 7M40 -12l7 -2M-20 -8l7 3M8 -14l5 5" stroke="#c8213a" strokeWidth={4} strokeLinecap="round" />
          </Part>
          <path d="M-38 -36Q-26 -54 -8 -56" stroke="#fff" strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" fill="none" />
        </At>
        {[176, 222].map((x, i) => (
          <path key={x} className="drip" style={vars({ '--n': i })} d={`M${x} 170q-7 14 0 19q7 -5 0 -19z`} fill="#f0869c" />
        ))}
      </g>
    </At>
  </>
);

/* ---------- J: juice ---------- */

const GLASS = 'M136 118L264 118L250 274Q249 284 238 284L162 284Q151 284 150 274Z';

const Juice = () => (
  <>
    <Shadow w={62} />
    <defs>
      <clipPath id="juice-glass">
        <path d="M142 124L258 124L245 272Q244 278 237 278L163 278Q156 278 155 272Z" />
      </clipPath>
    </defs>
    <path d={GLASS} fill="#fff" opacity={0.4} />
    <path d="M186 268L222 52L268 34" stroke="#fff" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    <path d="M186 268L222 52L268 34" stroke="#e2454f" strokeWidth={13} strokeDasharray="12 12" strokeLinejoin="round" fill="none" />
    <g clipPath="url(#juice-glass)">
      <g className="juice-level">
        <path d="M100 146q25 -8 50 0t50 0t50 0t50 0V420H100Z" fill="#f7941d" opacity={0.93} />
        <path d="M100 146q25 -8 50 0t50 0t50 0t50 0v10H100Z" fill="#ffc565" />
        {[[170, 250], [216, 262], [234, 236], [196, 240], [180, 220]].map(([x, y], i) => (
          <circle key={x} className="bubble" cx={x} cy={y} r={3 + (i % 3)} fill="#ffe0a6" style={vars({ '--n': i })} />
        ))}
      </g>
    </g>
    <path d={GLASS} fill="none" stroke="#bcd3e0" strokeWidth={5} />
    <path d="M154 138L163 250" stroke="#fff" strokeOpacity={0.8} strokeWidth={8} strokeLinecap="round" />
    <g transform="translate(142 112)">
      <circle r={34} fill="#f28a1a" />
      <circle r={29} fill="#fff1d2" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0 -3L10 -21Q0 -28 -10 -21Z" fill="#fbab3b" />
      ))}
    </g>
  </>
);

/* ---------- K: kite ---------- */

/** The tail is a chain of bows, each swinging a little later than the last. */
function KiteTail({ n = 0 }: { n?: number }) {
  const colors = ['#f4c033', '#3d7bea', '#43a85a', '#e2454f', '#8a5cd8'];
  if (n === colors.length) return null;
  return (
    <g className="kite-tail" style={vars({ '--n': n })}>
      <path d="M0 0V26" stroke="#6d6a7c" strokeWidth={2.4} />
      <path d="M0 24L-13 15V33ZM0 24L13 15V33Z" fill={colors[n]} stroke={colors[n]} strokeWidth={3} strokeLinejoin="round" />
      <g transform="translate(0 25)">
        <KiteTail n={n + 1} />
      </g>
    </g>
  );
}

const Kite = () => (
  <At x={210} y={106} className="kite">
    <path d="M0 6Q-90 90 -260 300" stroke="#6d6a7c" strokeWidth={1.8} fill="none" />
    <g transform="translate(-22 72) rotate(12)">
      <KiteTail />
    </g>
    <g transform="rotate(18)">
      <path d="M0 -100L66 -22L0 78Z" fill="#3d7bea" />
      <path d="M0 -100L-66 -22L0 -22Z" fill="#f4c033" />
      <path d="M0 78L-66 -22L0 -22Z" fill="#e2454f" />
      <path d="M0 78L66 -22L0 -22Z" fill="#43a85a" />
      <path d="M0 -100L66 -22L0 78L-66 -22ZM0 -100V78M-66 -22H66" fill="none" stroke="#fffaf0" strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -100L66 -22L0 78Z" fill="#1d1210" opacity={0.1} />
    </g>
  </At>
);

/* ---------- M: moon ---------- */

const Moon = () => (
  <g className="rise">
    <At x={200} y={122} className="sway-slow">
      <circle r={128} fill="#fdf3cf" opacity={0.1} />
      <circle r={112} fill="#fdf3cf" opacity={0.14} />
      <Part d="M-96 0A96 96 0 0 1 96 0A96 96 0 0 1 -96 0Z" fill="#f6e7b4" shade={0.6}>
        {[[-58, -46, 15], [54, -58, 11], [70, 10, 14], [-72, 18, 10], [-30, 74, 12], [40, 66, 9], [4, -76, 8]].map(([x, y, r]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill="#d9c68c" />
            <circle cx={x + 2} cy={y + 2} r={r * 0.78} fill="#e8d69f" />
          </g>
        ))}
      </Part>
      <g fill="#f0a08c" opacity={0.5}>
        <ellipse cx={-46} cy={22} rx={14} ry={9} />
        <ellipse cx={46} cy={22} rx={14} ry={9} />
      </g>
      {[-30, 30].map((x) => (
        <g key={x} transform={`translate(${x} -6)`}>
          <g className="moon-eye">
            <ellipse rx={8} ry={11} fill="#3a3350" />
            <circle cx={3} cy={-4} r={3} fill="#fff" />
          </g>
          <path className="moon-lid" d="M-12 0Q0 11 12 0" stroke="#3a3350" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path className="moon-smile" d="M-16 28Q0 42 16 28" stroke="#3a3350" strokeWidth={4.5} strokeLinecap="round" fill="none" />
      <At x={0} y={34} className="moon-yawn">
        <ellipse rx={15} ry={19} fill="#7a2e3c" />
        <ellipse cy={10} rx={10} ry={7} fill="#e07f88" />
      </At>
      <g className="zeds" fill="#fdf3cf" fontWeight={700} fontSize={34}>
        {[0, 1, 2].map((n) => (
          <text key={n} className="zed" x={92 + n * 22} y={-62 - n * 24} style={vars({ '--n': n })}>
            z
          </text>
        ))}
      </g>
    </At>
  </g>
);

/* ---------- N: nest ---------- */

function twigs(seed: number, count: number, y0: number, y1: number): string {
  const rand = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const t = rand();
    const half = 104 - t * 40;
    const x = 200 + (rand() * 2 - 1) * half;
    const y = y0 + (y1 - y0) * t - Math.cos(((x - 200) / 104) * 1.4) * -10;
    const len = 24 + rand() * 34;
    d += `M${(x - len / 2).toFixed(0)} ${(y - (rand() - 0.5) * 20).toFixed(0)}Q${x.toFixed(0)} ${(y + 7).toFixed(0)} ${(x + len / 2).toFixed(0)} ${(y - (rand() - 0.5) * 20).toFixed(0)}`;
  }
  return d;
}

function BabyBird({ x, n }: { x: number; n: number }) {
  return (
    <At x={x} y={210} className="baby" style={vars({ '--n': n })}>
      <Part d={smooth([[-30, 12], [-34, -14], [-28, -44], [0, -62], [28, -44], [34, -14], [30, 12]])} fill={['#f7d154', '#f3c23c', '#f9dc72'][n]}>
        <Texture d={hairs(20 + n, [-34, -60, 68, 90], 90, 1, 9)} dark="#a8761a" opacity={0.4} />
      </Part>
      <path d="M-6 -60q-2 -14 -10 -18M0 -61q0 -14 2 -20M5 -60q4 -10 11 -13" stroke="#e0a92c" strokeWidth={3} strokeLinecap="round" fill="none" />
      <circle cx={-15} cy={-30} r={5} fill="#231a12" />
      <circle cx={15} cy={-30} r={5} fill="#231a12" />
      <circle cx={-13.5} cy={-32} r={1.7} fill="#fff" />
      <circle cx={16.5} cy={-32} r={1.7} fill="#fff" />
      <path d="M-11 -20H11L0 -7Z" fill="#d9771f" stroke="#d9771f" strokeWidth={3} strokeLinejoin="round" />
      <At x={0} y={-20} className="beak-top">
        <path d="M-13 1L0 -11L13 1Q0 6 -13 1Z" fill="#f29a35" />
      </At>
      <ellipse className="beak-in" cx={0} cy={-19} rx={9} ry={6} fill="#8e2f31" />
    </At>
  );
}

const NestScene = ({ babies }: { babies: boolean }) => (
  <>
    <path d="M-2400 300Q100 262 200 268T2800 300" stroke="#6f4d30" strokeWidth={26} fill="none" />
    <path d="M-2400 294Q100 256 200 262T2800 294" stroke="#98704a" strokeWidth={7} fill="none" />
    <path d={smooth([[92, 214], [130, 196], [200, 190], [270, 196], [308, 214], [270, 232], [200, 236], [130, 232]])} fill="#4a321c" />
    {babies && (
      <>
        <BabyBird x={138} n={0} />
        <BabyBird x={262} n={1} />
        <BabyBird x={200} n={2} />
      </>
    )}
    <Part d={smooth([[88, 212], [120, 222], [200, 230], [280, 222], [312, 212], [300, 250], [262, 280], [200, 288], [138, 280], [100, 250]])} fill="#8a6239">
      <path d={twigs(31, 60, 222, 282)} stroke="#4f351c" strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <path d={twigs(32, 60, 220, 280)} stroke="#b98a55" strokeWidth={2.8} strokeLinecap="round" fill="none" />
    </Part>
    <path d={twigs(33, 26, 216, 232)} stroke="#a57746" strokeWidth={3.4} strokeLinecap="round" fill="none" />
  </>
);

const Nest = () => <NestScene babies />;
/** For counting to zero. */
export const EmptyNest = () => <NestScene babies={false} />;

/* ---------- Q: queen ---------- */

const SKIN = '#c98a5e';

const Queen = () => (
  <>
    <Shadow w={104} />
    <g className="sway-slow" style={{ transformOrigin: '200px 285px' }}>
      <Part d={smooth([[142, 96], [132, 150], [146, 186], [200, 192], [254, 186], [268, 150], [258, 96], [200, 66]])} fill="#3b2318">
        <Texture d={hairs(41, [130, 70, 140, 120], 90, 0, 22)} dark="#8a5a3c" opacity={0.5} width={1.3} />
      </Part>
      <At x={246} y={196} className="wave-arm">
        <Part d="M-12 6C10 14 34 0 48 -30L58 -58L38 -64C30 -36 16 -22 -8 -18Z" fill="#7d4fc4" />
        <g transform="translate(49 -62)">
          <g className="wave-hand">
            <Part d={smooth([[-10, 4], [-14, -14], [-12, -32], [-2, -40], [10, -34], [14, -16], [10, 4]])} fill={SKIN} shade={0.5} />
            <path d="M12 -8Q22 -14 24 -22" stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
            <path d="M-4 -36v14M4 -36v14" stroke="#8d5837" strokeWidth={1.4} />
            <path d="M-13 3H13" stroke="#f3c84b" strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      </At>
      <Part d="M168 172L232 172C262 184 268 200 270 222L300 285H100L130 222C132 200 138 184 168 172Z" fill="#7d4fc4">
        <path d="M176 172L200 232L224 172Z" fill="#a37be0" />
        <path d="M100 285H300L292 268H108Z" fill="#f3c84b" />
        <path d="M150 208l0 .1M136 238l0 .1M250 208l0 .1M264 238l0 .1M170 250l0 .1M230 250l0 .1M200 262l0 .1" stroke="#f3c84b" strokeWidth={8} strokeLinecap="round" />
      </Part>
      <Part d="M130 216C112 214 108 232 122 246C138 260 170 262 186 254L182 236C164 240 150 234 146 224Z" fill="#6f43b4" />
      <ellipse cx={188} cy={246} rx={13} ry={10} fill={SKIN} />
      <path d="M184 160H216V180Q200 196 184 180Z" fill="#b5774c" />
      <path d="M166 178Q200 206 234 178" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeDasharray="0.1 13" />
      <Part d={smooth([[152, 108], [156, 142], [176, 166], [200, 172], [224, 166], [244, 142], [248, 108], [226, 82], [200, 78], [174, 82]])} fill={SKIN} shade={0.6} />
      <path d="M148 116Q150 76 200 74Q250 76 252 116Q236 92 200 92Q164 92 148 116Z" fill="#3b2318" />
      <g className="blink-pair">
        {[180, 220].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={122} rx={6} ry={7.5} fill="#2b1a12" />
            <circle cx={x + 2} cy={119} r={2.2} fill="#fff" />
          </g>
        ))}
      </g>
      <path d="M170 108Q180 102 189 107M211 107Q220 102 230 108" stroke="#3b2318" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <path d="M200 126Q205 134 198 136" stroke="#8d5837" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M182 146Q200 162 218 146Q200 151 182 146Z" fill="#fff" stroke="#b03a4b" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={167} cy={138} rx={9} ry={6} fill="#e0685c" opacity={0.45} />
      <ellipse cx={233} cy={138} rx={9} ry={6} fill="#e0685c" opacity={0.45} />
      <Part d="M152 86L144 32L174 58L200 20L226 58L256 32L248 86Q200 74 152 86Z" fill="#f0bd36">
        <path d="M150 84Q200 72 250 84" stroke="#b97f14" strokeWidth={5} fill="none" />
      </Part>
      <circle cx={144} cy={30} r={6} fill="#e2454f" />
      <circle cx={200} cy={18} r={7} fill="#3d7bea" />
      <circle cx={256} cy={30} r={6} fill="#e2454f" />
      <path d="M200 48L208 58L200 68L192 58Z" fill="#e2454f" />
      {[[120, 26], [282, 20], [170, 4], [236, 2], [104, 70], [298, 66]].map(([x, y], i) => (
        <path key={x} className="twinkle" style={vars({ '--n': i })} d={`M${x} ${y - 13}Q${x} ${y} ${x + 13} ${y}Q${x} ${y} ${x} ${y + 13}Q${x} ${y} ${x - 13} ${y}Q${x} ${y} ${x} ${y - 13}Z`} fill="#ffd75e" />
      ))}
    </g>
  </>
);

/* ---------- R: rain ---------- */

const CLOUD: Pt[] = [[92, 118], [72, 94], [90, 68], [122, 66], [142, 34], [190, 22], [232, 40], [252, 60], [290, 58], [318, 84], [308, 114], [270, 124], [200, 126], [130, 126]];

/** Falling drops; each has its own column, delay and place to land. */
function Drops({ seed, count, from, to, x0 = 100, x1 = 300 }: { seed: number; count: number; from: number; to: (x: number) => number; x0?: number; x1?: number }) {
  const rand = rng(seed);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const x = x0 + ((i + 0.2 + rand() * 0.6) / count) * (x1 - x0);
        const end = to(x);
        const delay = -rand() * 1.1;
        const v = vars({ '--fall': `${(end - from).toFixed(0)}px`, animationDelay: `${delay.toFixed(2)}s` });
        return (
          <g key={i}>
            <path className="drop" style={v} d={`M${x.toFixed(1)} ${from - 18}q-7 13 0 18q7 -5 0 -18z`} fill="#4d9fdc" />
            <path className="splash" style={v} d={`M${(x - 9).toFixed(1)} ${end - 7}l-4 -7M${x.toFixed(1)} ${end - 9}v-9M${(x + 9).toFixed(1)} ${end - 7}l4 -7`} stroke="#7cc0ee" strokeWidth={3.4} strokeLinecap="round" />
          </g>
        );
      })}
    </>
  );
}

const Rain = () => (
  <>
    <ellipse cx={200} cy={274} rx={136} ry={17} fill="#7db7dc" />
    <ellipse cx={200} cy={272} rx={124} ry={13} fill="#a6d3ec" />
    {[150, 210, 262].map((x, i) => (
      <ellipse key={x} className="ripple" style={vars({ '--n': i })} cx={x} cy={272} rx={26} ry={6} fill="none" stroke="#fff" strokeWidth={2.4} />
    ))}
    <Drops seed={7} count={11} from={128} to={(x) => 268 + ((x * 7) % 9)} />
    <g className="cloud">
      <Part d={smooth(CLOUD)} fill="#93a4b8" shade={0.8}>
        <path d="M116 88Q130 62 158 72M176 52Q204 32 226 60M250 84Q276 68 292 88" stroke="#fff" strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round" fill="none" />
      </Part>
    </g>
  </>
);

/* ---------- S: sun ---------- */

const Sun = () => (
  <g className="rise">
    <g transform="translate(200 158)">
      <g className="rays">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 30})`} d={i % 2 ? 'M-12 -92L0 -122L12 -92Z' : 'M-15 -92L0 -138L15 -92Z'} fill={i % 2 ? '#ffb52e' : '#f99a1c'} stroke={i % 2 ? '#ffb52e' : '#f99a1c'} strokeWidth={5} strokeLinejoin="round" />
        ))}
      </g>
      <Part d="M-84 0A84 84 0 0 1 84 0A84 84 0 0 1 -84 0Z" fill="#ffd23f" shade={0.45} />
      <g fill="#ff8f4a" opacity={0.55}>
        <ellipse cx={-48} cy={18} rx={14} ry={10} />
        <ellipse cx={48} cy={18} rx={14} ry={10} />
      </g>
      {[-28, 28].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-12} rx={8.5} ry={11.5} fill="#5b3413" />
          <circle cx={x + 3} cy={-16} r={3.2} fill="#fff" />
        </g>
      ))}
      <At x={0} y={16} className="sun-smile">
        <path d="M-30 0Q0 46 30 0Q0 9 -30 0Z" fill="#8e2f21" stroke="#5b3413" strokeWidth={4} strokeLinejoin="round" />
        <path d="M-13 17Q0 10 13 17Q0 28 -13 17Z" fill="#f07b6a" />
      </At>
    </g>
  </g>
);

/* ---------- T: train ---------- */

function Wheel({ x, r, spokes = 8, color = '#b3272d' }: { x: number; r: number; spokes?: number; color?: string }) {
  return (
    <At x={x} y={277 - r} className="wheel" style={vars({ '--turn': r / 34 })}>
      <circle r={r} fill="#2c2b33" />
      <circle r={r * 0.82} fill={color} />
      <circle r={r * 0.68} fill="#3f3d49" />
      {Array.from({ length: spokes }, (_, i) => (
        <path key={i} transform={`rotate(${(i * 360) / spokes})`} d={`M0 0V${-r * 0.72}`} stroke={color} strokeWidth={r * 0.13} />
      ))}
      <circle r={r * 0.24} fill="#e8c14a" />
    </At>
  );
}

const Train = () => (
  <>
    <path d="M-2400 286H2800" stroke="#8a6a48" strokeWidth={12} strokeDasharray="22 18" className="sleepers" />
    <path d="M-2400 279H2800" stroke="#8b919c" strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((n) => (
      <circle key={n} className="puff" style={vars({ '--n': n })} cx={299} cy={84} r={17} fill="#fff" />
    ))}
    <g className="chug">
      <path d="M36 232H362L376 262H36Z" fill="#33323c" />
      <Part d="M150 138H318Q334 138 334 154V222Q334 236 318 236H150Z" fill="#2f7d55">
        <path d="M196 130V240M256 130V240" stroke="#e8c14a" strokeWidth={7} />
      </Part>
      <Part d="M322 142H338Q346 142 346 152V224Q346 234 338 234H322Z" fill="#2c2b33" />
      <Part d="M284 140L280 98H318L314 140Z" fill="#2c2b33" />
      <path d="M274 92H324V104H274Z" fill="#b3272d" />
      <Part d="M214 140Q214 112 232 112Q250 112 250 140Z" fill="#e8c14a" />
      <Part d="M52 82H158V236H52Z" fill="#c9333a">
        <path d="M52 214H158" stroke="#e8c14a" strokeWidth={7} />
      </Part>
      <path d="M42 68H170Q176 68 176 76V86H36V76Q36 68 42 68Z" fill="#33323c" />
      <rect x={68} y={104} width={32} height={48} rx={6} fill="#cdeaf7" stroke="#e8c14a" strokeWidth={5} />
      <rect x={112} y={104} width={32} height={48} rx={6} fill="#cdeaf7" stroke="#e8c14a" strokeWidth={5} />
      <path d="M72 142L92 110M116 142L136 110" stroke="#fff" strokeOpacity={0.7} strokeWidth={5} />
      <circle cx={349} cy={172} r={12} fill="#fff0b0" stroke="#e8c14a" strokeWidth={5} />
      <path d="M346 236L392 274H346Z" fill="#b3272d" />
      <path d="M356 246L372 272M348 250V272" stroke="#7b1a1f" strokeWidth={4} />
    </g>
    <Wheel x={82} r={34} />
    <Wheel x={158} r={34} />
    <Wheel x={234} r={34} />
    <Wheel x={306} r={22} spokes={6} />
    <g className="rod">
      <path d="M82 262H234" stroke="#c7ccd6" strokeWidth={9} strokeLinecap="round" />
      <path d="M82 262h.1M158 262h.1M234 262h.1" stroke="#6f7480" strokeWidth={8} strokeLinecap="round" />
    </g>
  </>
);

/* ---------- U: umbrella ---------- */

/** Height of the open canopy above a point, where raindrops land. */
const canopyTop = (x: number) => 162 - 92 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 150) ** 2));

const Umbrella = () => (
  <>
    <Shadow w={40} />
    <g className="umbrella-rain">
      <Drops seed={9} count={12} from={-60} to={canopyTop} x0={62} x1={338} />
    </g>
    <path d="M200 62V252Q200 280 222 280Q242 280 242 260" stroke="#7a4b28" strokeWidth={9} strokeLinecap="round" fill="none" />
    <path d="M200 74V48" stroke="#8b919c" strokeWidth={6} strokeLinecap="round" />
    <At x={200} y={66} className="canopy">
      <g transform="translate(-200 -66)">
        <path d="M50 164C50 104 110 66 200 66C290 66 350 104 350 164Q326 142 300 164Q276 142 250 164Q226 142 200 164Q174 142 150 164Q124 142 100 164Q74 142 50 164Z" fill="#e2454f" />
        <path d="M200 66C140 84 112 120 100 164Q124 142 150 164C152 124 172 88 200 66ZM200 66C228 88 248 124 250 164Q276 142 300 164C288 120 260 84 200 66Z" fill="#f4c033" />
        <path d="M200 66C140 84 112 120 100 164M200 66C172 88 152 124 150 164M200 66V164M200 66C228 88 248 124 250 164M200 66C260 84 288 120 300 164" stroke="#8d2530" strokeOpacity={0.45} strokeWidth={2} fill="none" />
        <path d="M84 128Q106 92 154 80" stroke="#fff" strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>
    </At>
  </>
);

/* ---------- V: van ---------- */

const Van = () => (
  <>
    <path d="M-2400 287H2800" stroke="#6c6f7c" strokeWidth={40} />
    <path d="M-2400 294H2800" stroke="#fff" strokeWidth={5} strokeDasharray="44 36" className="road-line" />
    <g className="van-bob">
      <Part d="M48 104Q48 88 64 88H262Q282 88 294 104L330 158L358 170Q368 174 368 188V240Q368 248 358 248H56Q48 248 48 240Z" fill="#2f8fd6">
        <path d="M40 196H380" stroke="#fdf9f0" strokeWidth={16} />
      </Part>
      <path d="M234 108H260Q270 108 276 118L302 160H234Z" fill="#d5eefb" stroke="#1f5f92" strokeWidth={4} />
      <rect x={76} y={108} width={62} height={50} rx={8} fill="#d5eefb" stroke="#1f5f92" strokeWidth={4} />
      <rect x={154} y={108} width={62} height={50} rx={8} fill="#d5eefb" stroke="#1f5f92" strokeWidth={4} />
      <path d="M84 150L106 114M162 150L184 114M244 152L262 116" stroke="#fff" strokeOpacity={0.8} strokeWidth={6} strokeLinecap="round" />
      <path d="M226 98V242M226 178H308V242" stroke="#1f5f92" strokeWidth={2.6} fill="none" />
      <path d="M236 190H254" stroke="#e9edf2" strokeWidth={5} strokeLinecap="round" />
      <linearGradient id="van-beam">
        <stop offset="0" stopColor="#fff3b0" />
        <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
      </linearGradient>
      <path className="beam" d="M364 196L520 160V262L364 214Z" fill="url(#van-beam)" />
      <ellipse cx={362} cy={204} rx={7} ry={12} fill="#fff0a8" stroke="#d6dbe2" strokeWidth={3} />
      <rect x={44} y={196} width={9} height={22} rx={3} fill="#e2454f" />
      <path d="M40 246H376" stroke="#c9ced8" strokeWidth={10} strokeLinecap="round" />
    </g>
    {[116, 304].map((x) => (
      <g key={x}>
        <path d={`M${x - 42} 250A42 42 0 0 1 ${x + 42} 250Z`} fill="#1d2b3a" />
        <At x={x} y={250} className="wheel" style={vars({ '--turn': 1 })}>
          <circle r={34} fill="#23222a" />
          <circle r={20} fill="#d6dbe2" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} transform={`rotate(${a})`} cy={-12} r={4} fill="#7d8492" />
          ))}
          <circle r={5} fill="#7d8492" />
        </At>
      </g>
    ))}
    <g className="toot" stroke="#f4a52a" strokeWidth={6} strokeLinecap="round" fill="none">
      <path d="M380 150q10 12 0 26M396 140q18 22 0 46" />
    </g>
  </>
);

/* ---------- W: whale ---------- */

const wave = (y: number, h: number) => `M-2400 ${y}q25 -${h} 50 0${'t50 0'.repeat(103)}V520H-2400Z`;

const Whale = () => (
  <>
    <g className="spout">
      <path d="M262 122C262 84 260 58 244 34C234 18 212 18 204 36M262 122C262 84 266 58 282 34C292 18 314 18 322 36M262 122V26" stroke="#8fd3f2" strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M262 122C262 84 260 58 244 34M262 122C262 84 266 58 282 34" stroke="#e3f6fe" strokeWidth={5} strokeLinecap="round" fill="none" />
      {[[198, 58], [328, 58], [262, 8], [226, 12], [300, 10]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={6} fill="#8fd3f2" />
      ))}
    </g>
    <At x={200} y={210} className="whale">
      <g transform="translate(-200 -210)">
        <At x={86} y={188} className="fluke">
          <Part d={smooth([[24, 34], [-4, 8], [-22, -30], [-60, -56], [-48, -72], [-18, -66], [-4, -48], [14, -74], [44, -82], [48, -64], [20, -34], [22, -4], [52, 14]])} fill="#3e6f9e" />
        </At>
        <Part d={smooth([[84, 204], [118, 160], [180, 126], [250, 118], [312, 134], [348, 172], [350, 214], [320, 250], [240, 268], [150, 256], [100, 232]])} fill="#4a80b4">
          <path d={smooth([[150, 280], [200, 244], [270, 222], [360, 206], [370, 270], [260, 300]])} fill="#e6eef4" />
          <path d="M210 252Q280 226 356 218M226 262Q290 240 350 232M250 268Q300 254 340 246" stroke="#a9bccb" strokeWidth={3} fill="none" />
          <Texture d={hairs(61, [100, 120, 240, 90], 60, -10, 2)} dark="#dff0fb" opacity={0.3} width={1.4} />
        </Part>
        <path d="M352 200Q316 208 296 196" stroke="#23425f" strokeWidth={4} strokeLinecap="round" fill="none" />
        <circle cx={298} cy={176} r={8} fill="#16222e" />
        <circle cx={301} cy={173} r={2.8} fill="#fff" />
        <Part d={smooth([[232, 226], [256, 226], [254, 256], [224, 288], [204, 290], [212, 262]])} fill="#3b6b98" />
      </g>
    </At>
    <path className="waves" d={wave(238, 14)} fill="#4fa3cc" opacity={0.75} />
    <path className="waves slow" d={wave(256, 12)} fill="#3f8fb5" opacity={0.85} />
  </>
);

/* ---------- X: box ---------- */

const BoxThing = () => (
  <>
    <Shadow w={112} />
    <path d="M104 156L128 132H272L296 156Z" fill="#6f4c2b" />
    <At x={200} y={250} className="pop-x">
      <g className="wiggle-x">
        <path d="M-38 -134L38 -36M38 -134L-38 -36" stroke="#1d1210" strokeOpacity={0.18} strokeWidth={34} strokeLinecap="round" transform="translate(0 6)" />
        <path d="M-38 -134L38 -36M38 -134L-38 -36" stroke={colorForChar('X')} strokeWidth={34} strokeLinecap="round" />
        <path d="M-41 -139L-20 -112" stroke="#fff" strokeOpacity={0.5} strokeWidth={8} strokeLinecap="round" />
      </g>
    </At>
    <Part d="M104 156H296V284H104Z" fill="#c8955a" shade={0.7}>
      <Texture d={hairs(71, [104, 156, 192, 128], 60, 22, 0)} dark="#8a5f33" opacity={0.35} />
      <path d="M186 150H214V290H186Z" fill="#e6c893" opacity={0.75} />
    </Part>
    <path d="M126 262v-22M126 240l-6 7M126 240l6 7M142 262v-22M142 240l-6 7M142 240l6 7" stroke="#7d552c" strokeWidth={3.4} strokeLinecap="round" />
    <At x={104} y={156} className="flap-l">
      <path d="M0 0H96V-10H0Z" fill="#dcae74" stroke="#a87741" strokeWidth={2} strokeLinejoin="round" />
    </At>
    <At x={296} y={156} className="flap-r">
      <path d="M0 0H-96V-10H0Z" fill="#dcae74" stroke="#a87741" strokeWidth={2} strokeLinejoin="round" />
    </At>
  </>
);

/* ---------- Y: yo-yo ---------- */

const YoYo = () => (
  <>
    <defs>
      <clipPath id="yoyo-string">
        <rect x={0} y={16} width={400} height={300} />
      </clipPath>
    </defs>
    <g clipPath="url(#yoyo-string)">
      <g className="yoyo">
        <path d="M200 -300V80" stroke="#8b8598" strokeWidth={4} />
        <At x={200} y={80} className="spin">
          <circle r={56} fill="#d6336c" />
          <circle r={46} fill="#f5588d" />
          <path d="M0 -36L10 -12L36 -11L15 5L23 30L0 15L-23 30L-15 5L-36 -11L-10 -12Z" fill="#ffd75e" stroke="#ffd75e" strokeWidth={4} strokeLinejoin="round" />
          <circle r={8} fill="#d6336c" />
        </At>
        <path d="M164 58Q172 40 190 34" stroke="#fff" strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" fill="none" />
      </g>
    </g>
    <circle cx={200} cy={14} r={11} fill="none" stroke="#8b8598" strokeWidth={5} />
  </>
);

/* ---------- Everything ---------- */

/** The goat, horse and zebra are drawn with the other animals. */
export type DrawnThingId = Exclude<ThingId, 'goat' | 'horse' | 'zebra'>;

const THINGS: Record<DrawnThingId, () => JSX.Element> = {
  apple: Apple,
  ball: Ball,
  icecream: IceCream,
  juice: Juice,
  kite: Kite,
  moon: Moon,
  nest: Nest,
  queen: Queen,
  rain: Rain,
  sun: Sun,
  train: Train,
  umbrella: Umbrella,
  van: Van,
  whale: Whale,
  box: BoxThing,
  yoyo: YoYo,
};

export function Thing({ id }: { id: DrawnThingId }) {
  const Art = THINGS[id];
  return <Art />;
}
