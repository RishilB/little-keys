import { Part, scallops, smooth, Texture } from './parts';

const FISH_COLORS = [
  ['#f28a2e', '#d9641c'],
  ['#3d9be0', '#2470b3'],
  ['#e8566f', '#bd3552'],
  ['#f2bd2f', '#d18f12'],
];

/** Facing right. `n` picks its colour, so a shoal is mixed. */
export function Fish({ n = 0 }: { n?: number }) {
  const [body, fin] = FISH_COLORS[n % FISH_COLORS.length];
  return (
    <g transform="translate(200 150)">
      <g transform="translate(-74 0)">
        <g className="fish-tail">
          <Part d={smooth([[14, -8], [-26, -46], [-62, -64], [-56, -30], [-46, 0], [-56, 32], [-60, 64], [-26, 46], [14, 10]])} fill={fin}>
            <path d="M0 -6L-50 -46M-2 0L-46 -14M-2 2L-46 18M0 8L-48 48" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
          </Part>
        </g>
      </g>
      <Part d={smooth([[-44, -50], [-14, -92], [40, -84], [58, -50]])} fill={fin} />
      <Part d={smooth([[-20, 56], [-24, 88], [18, 78], [34, 54]])} fill={fin} />
      <Part d={smooth([[-86, 0], [-50, -44], [10, -66], [76, -50], [118, -12], [122, 6], [98, 36], [40, 62], [-20, 56], [-66, 26]])} fill={body}>
        <path d={smooth([[-80, 10], [0, 30], [130, 14], [90, 70], [-40, 80]])} fill="#fff" opacity={0.45} />
        <Texture d={scallops([-78, -60, 140, 118], 20)} dark="#5a2408" opacity={0.28} width={2} />
      </Part>
      <path d="M66 -48Q48 0 64 46" stroke="#1d1210" strokeOpacity={0.3} strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform="translate(28 14)">
        <g className="fish-fin">
          <Part d={smooth([[8, -8], [-20, -16], [-44, 2], [-34, 22], [-8, 18], [8, 8]])} fill={fin} />
        </g>
      </g>
      <circle cx={88} cy={-14} r={13} fill="#fff" />
      <circle cx={91} cy={-14} r={8} fill="#16222e" />
      <circle cx={94} cy={-18} r={3} fill="#fff" />
      <path d="M122 10Q110 22 98 18" stroke="#5a2408" strokeWidth={4} fill="none" strokeLinecap="round" />
      <g transform="translate(115 12)">
        <ellipse className="fish-mouth" rx={10} ry={13} fill="#6b1f1a" stroke={fin} strokeWidth={4} />
      </g>
    </g>
  );
}
