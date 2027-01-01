import './buddies/bedtime.css';

/** The dark screen when the day's playing is done. Only a grown-up gets past it. */
export function AppAsleep({ onWake }: { onWake: () => void }) {
  return (
    <div className="app-asleep">
      <svg viewBox="0 0 100 100" className="asleep-moon" aria-hidden="true">
        <path d="M62 14A38 38 0 1 0 88 66A32 32 0 0 1 62 14Z" fill="#8f8a6a" />
      </svg>
      <p>Planet of Tots is asleep</p>
      <button type="button" onClick={onWake}>
        Grown-ups: wake up
      </button>
    </div>
  );
}
