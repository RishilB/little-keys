import { smooth } from '../creature/parts';

/** The owls on the branches. Each has its own way of answering a tap (see `.perched` in wizard.css). */

export type OwlNo = 0 | 1 | 2 | 3;

interface Look {
  fur: string;
  wing: string;
  belly: string;
  fleck: string;
  face: string;
  eye: string;
  size: number;
  /** Ear tufts. */
  tufts?: boolean;
  /** Dozes until somebody taps it. */
  sleepy?: boolean;
}

const BODY = smooth([[-15, -42], [0, -46], [15, -42], [21, -24], [17, -6], [0, 1], [-17, -6], [-21, -24]]);
const HEAD = smooth([[-20, -46], [-13, -61], [0, -64], [13, -61], [20, -46], [13, -33], [0, -30], [-13, -33]]);
const WING = 'M-15 -40C-27 -34 -29 -14 -17 -3C-12 -10 -10 -26 -15 -40Z';

/** Feet at 0, 0, about 64 high before `size`. Plain shapes, as they never stop moving: shading here slowed phones down. */
function Owl({ fur, wing, belly, fleck, face, eye, size, tufts, sleepy }: Look) {
  return (
    <g transform={`scale(${size})`}>
      <path d="M-7 -4L-10 12L-4 8L2 12L0 -4Z" fill={wing} transform="translate(4 0)" />
      <path d={BODY} fill={fur} />
      <ellipse cy={-17} rx={12} ry={15} fill={belly} />
      <path d="M-7 -22q3 4 6 0M1 -22q3 4 6 0M-3 -15q3 4 6 0M-9 -14q3 4 5 0M5 -14q3 4 5 0M-6 -8q3 4 5 0M1 -8q3 4 5 0" stroke={fleck} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <g className="owl-wing">
        <path d={WING} fill={wing} />
      </g>
      <g transform="scale(-1 1)">
        <g className="owl-wing">
          <path d={WING} fill={wing} />
        </g>
      </g>
      <path d="M-11 -1v5M-7 -1v6M-3 -1v5M3 -1v5M7 -1v6M11 -1v5" stroke="#ffab3d" strokeWidth={3} strokeLinecap="round" />
      <g className="owl-head">
        {tufts && <path d="M-19 -48L-22 -71L-6 -62ZM19 -48L22 -71L6 -62Z" fill={wing} stroke={wing} strokeWidth={2} strokeLinejoin="round" />}
        <path d={HEAD} fill={fur} />
        <circle cx={-8.5} cy={-47} r={10} fill={face} />
        <circle cx={8.5} cy={-47} r={10} fill={face} />
        <g className="owl-eyes">
          {[-8, 8].map((x) => (
            <g key={x}>
              <circle cx={x} cy={-47} r={7.2} fill={eye} />
              <circle cx={x * 0.94} cy={-47} r={4.3} fill="#1d1230" />
              <circle cx={x * 0.94 + 1.6} cy={-49} r={1.5} fill="#fff" />
            </g>
          ))}
        </g>
        {sleepy && <path className="owl-lids" d="M-14 -47Q-8 -41 -2 -47M2 -47Q8 -41 14 -47" stroke="#3a2440" strokeWidth={2.4} fill="none" strokeLinecap="round" />}
        <path d="M-3.6 -42H3.6L0 -34Z" fill="#ff9d3c" />
      </g>
      {sleepy && (
        <text className="owl-z" x={18} y={-62} fontSize={17} fontWeight={700} fill="#cfd3ff">
          z
        </text>
      )}
    </g>
  );
}

/** A big brown one, a fluffy owlet, a snowy one, and one that should be up by now. */
export const OWLS = [
  <Owl key={0} fur="#a9764a" wing="#7d5230" belly="#ecd2a8" fleck="#8a5d3d" face="#ffeccb" eye="#ffc23c" size={0.95} tufts />,
  <Owl key={1} fur="#9fb0d8" wing="#7385b5" belly="#e6ecfb" fleck="#8fa0cc" face="#f6f8ff" eye="#ffe27a" size={0.68} />,
  <Owl key={2} fur="#f3f1fb" wing="#cfcbe6" belly="#ffffff" fleck="#a9a3cc" face="#ffffff" eye="#ffd23c" size={0.95} />,
  <Owl key={3} fur="#c9825e" wing="#985a3d" belly="#f6d9bd" fleck="#b06f4d" face="#ffe6cf" eye="#ffe27a" size={0.74} tufts sleepy />,
];
/** Bigger owls hoot lower. */
export const OWL_PITCH = [0.88, 1.5, 1.08, 0.76];
