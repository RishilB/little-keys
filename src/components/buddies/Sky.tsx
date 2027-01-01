import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { sfx } from '../../lib/sfx';
import { BuddyBody, BuddyDefs, BuddyHead } from './Buddies';
import { Spark } from './BedtimeArt';

const SMALL = [[24, 52], [66, 60], [18, 78], [58, 84], [50, 12]];
/** Big enough to tap, and far enough apart for small fingers. */
const BIG: [number, number][] = [[112, 34], [150, 58], [205, 34], [104, 104], [40, 112], [148, 112]];
const SHOOTING_EVERY = 8000;

/** The bedroom window: stars that play notes, a moon that yawns, a star to catch, and the owl on watch. */
export const Sky = memo(function Sky() {
  const [lit, setLit] = useState<Record<number, number>>({});
  const [yawning, setYawning] = useState(false);
  const [shooting, setShooting] = useState<{ n: number; caught: boolean }>({ n: 0, caught: false });
  const timer = useRef<number>();

  useEffect(() => {
    const t = window.setInterval(() => setShooting(({ n }) => ({ n: n + 1, caught: false })), SHOOTING_EVERY);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(timer.current);
    };
  }, []);

  const moon = () => {
    sfx.yawn(1.5);
    setYawning(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setYawning(false), 1700);
  };
  const catchStar = () => {
    if (shooting.caught) return;
    setShooting(({ n }) => ({ n, caught: true }));
    [0, 1, 2, 3].forEach((i) => window.setTimeout(() => sfx.star(i + 1), i * 110));
  };

  return (
    <div className="bedroom-window">
      <svg viewBox="0 0 240 150">
        <BuddyDefs />
        <rect width={240} height={150} rx={18} fill="#f3e7d6" />
        <rect x={10} y={10} width={220} height={130} rx={10} fill="#1d2759" />
        {SMALL.map(([x, y], i) => (
          <circle key={x} className="bedroom-star" style={{ '--i': i } as CSSProperties} cx={14 + x * 2.1} cy={14 + y * 1.1} r={1.6} fill="#fff" />
        ))}
        <path d="M120 10V140M10 75H230" stroke="#f3e7d6" strokeWidth={6} />
        <g role="button" aria-label="Moon" className="sky-tap" onPointerDown={moon}>
          <circle cx={56} cy={46} r={32} fill="transparent" />
          <circle cx={56} cy={46} r={24} fill="#fff3c4" />
          <circle cx={46} cy={34} r={3.5} fill="#f0dc9c" />
          <circle cx={70} cy={57} r={4} fill="#f0dc9c" />
          <path d="M44 44q4 3.5 8 0M61 44q4 3.5 8 0" stroke="#6b5a35" strokeWidth={2} fill="none" strokeLinecap="round" />
          {yawning ? <ellipse className="moon-yawn" cx={56.5} cy={56} rx={5} ry={7} fill="#8a5a4a" /> : <path d="M52 54q4.5 4 9 0" stroke="#6b5a35" strokeWidth={2} fill="none" strokeLinecap="round" />}
        </g>
        {BIG.map(([x, y], i) => (
          <g
            key={i}
            role="button"
            aria-label="Star"
            className="sky-tap"
            onPointerDown={() => {
              sfx.star(i);
              setLit((l) => ({ ...l, [i]: (l[i] ?? 0) + 1 }));
            }}
          >
            <circle cx={x} cy={y} r={19} fill="transparent" />
            <g transform={`translate(${x} ${y})`}>
              <path key={lit[i] ?? 0} className={lit[i] ? 'sky-star lit' : 'sky-star'} d="M0 -8L2.3 -2.600L8 -2L3.7 1.900L5 7.500L0 4.500L-5 7.500L-3.7 1.900L-8 -2L-2.3 -2.600Z" fill="#ffe27a" stroke="#ffe27a" strokeWidth={2} strokeLinejoin="round" />
            </g>
          </g>
        ))}
        {shooting.n > 0 && !shooting.caught && (
          <g key={shooting.n} className="sky-shooting sky-tap" role="button" aria-label="Shooting star" onPointerDown={catchStar}>
            <circle r={26} fill="transparent" />
            <path d="M0 0L-34 -13" stroke="#fff6c9" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
            <circle r={6} fill="#fffbe6" />
          </g>
        )}
        {shooting.caught && (
          <g key={`c${shooting.n}`}>
            {[[40, 24], [90, 70], [130, 26], [176, 92], [214, 60], [70, 118]].map(([x, y], i) => (
              <Spark key={x} x={x} y={y} s={1.3} i={i} />
            ))}
          </g>
        )}
      </svg>
      <button type="button" className="bedroom-owl" aria-label="Owl" tabIndex={-1} onClick={() => sfx.creature('owl')}>
        <svg viewBox="-60 -205 120 210">
          <BuddyBody id="owl" />
          <g transform="translate(0 -148)">
            <BuddyHead id="owl" />
          </g>
        </svg>
      </button>
    </div>
  );
});
