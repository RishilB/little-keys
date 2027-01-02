import { useEffect } from 'react';
import { useApp } from '../state/AppContext';
import './sky.css';

/** Left, top and width in percent of the screen. */
const CLOUDS = [
  [-4, 20, 24],
  [72, 12, 28],
  [38, 34, 15],
  [88, 46, 20],
];

/** Behind everything: a sky with clouds and hills, in the colours of the child's theme. */
export function Sky({ hidden }: { hidden: boolean }) {
  const { profile } = useApp();

  // The phone's own bar at the top takes the colour of the sky. The opening sets its own.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta && !hidden) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--sky-top').trim();
  }, [hidden, profile?.theme]);

  return (
    <div className="sky" aria-hidden="true">
      {CLOUDS.map(([x, y, w]) => (
        <img key={x} src={`${import.meta.env.BASE_URL}planet/cloud.webp`} alt="" style={{ left: `${x}%`, top: `${y}%`, width: `max(${w}vw, 90px)` }} />
      ))}
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none">
        <path className="far" d="M0 110C220 10 430 20 640 95S1100 170 1440 40V310H0Z" />
        <path className="near" d="M0 210C260 130 480 150 760 205S1230 220 1440 150V310H0Z" />
      </svg>
    </div>
  );
}
