import type { CSSProperties } from 'react';
import { LETTERS } from './letters';

/** The name in the app's own chunky letters, with the smiling planet for its last O. */

const GAP = 41;
const SPACE = 44;
const PEN = 25;
const EDGE = 22;
const LEADING = 150;
/** Stands for the planet among the letters. */
const PLANET = '@';

/** Places each line's letters, and says how wide the widest line is. */
function typeset(lines: string[]) {
  const set = lines.map((line) => {
    let x = 0;
    const letters = [...line].flatMap((char) => {
      if (char === ' ') {
        x += SPACE;
        return [];
      }
      const width = char === PLANET ? 118 : LETTERS[char][0];
      const at = x;
      x += width + GAP;
      return [{ char, at }];
    });
    return { letters, width: x - GAP };
  });
  return { set, width: Math.max(...set.map((l) => l.width)) };
}

const LAYOUT = {
  /** Beneath each other on a phone held upright, where one line would be tiny. */
  stacked: typeset(['PLANET', 'OF T@TS']),
  line: typeset(['PLANET OF T@TS']),
};

function LittlePlanet() {
  return (
    <g transform="translate(59 50)">
      <circle cy={9} r={59} fill="#4630a6" />
      <path d="M-84 24A86 23 -16 0 1 80 -26" fill="none" stroke="#e7962a" strokeWidth={13} strokeLinecap="round" />
      <circle r={59} fill="#3ccdc2" />
      <path d="M-57 -14A59 59 0 0 1 50 -31Q34 -24 22 -35Q4 -50 -14 -36Q-36 -22 -57 -14ZM-38 45Q-16 32 4 42Q24 50 40 43A59 59 0 0 1 -38 45Z" fill="#9be36b" />
      <g fill="#2c2358">
        <ellipse cx={-20} cy={-7} rx={7.5} ry={9.5} />
        <ellipse cx={20} cy={-7} rx={7.5} ry={9.5} />
        <path d="M-12 8Q0 11 12 8Q11 22 0 22Q-11 22 -12 8Z" />
      </g>
      <circle cx={-17.5} cy={-10.5} r={3} fill="#fff" />
      <circle cx={22.5} cy={-10.5} r={3} fill="#fff" />
      <path d="M-84 24A86 23 -16 0 0 80 -26" fill="none" stroke="#ffc83d" strokeWidth={13} strokeLinecap="round" />
    </g>
  );
}

/** The letters hop into place one after another. */
export function Wordmark({ stacked, shown }: { stacked: boolean; shown: boolean }) {
  const { set, width } = stacked ? LAYOUT.stacked : LAYOUT.line;
  let order = 0;
  return (
    <h1 className={`wordmark${shown ? ' shown' : ''}${stacked ? ' stacked' : ''}`} aria-label="Planet of Tots">
      <svg viewBox={`${-EDGE} ${-EDGE} ${width + EDGE * 2} ${(set.length - 1) * LEADING + 100 + EDGE * 2 + 8}`} aria-hidden="true">
        {set.map((line, row) => (
          <g key={row} transform={`translate(${(width - line.width) / 2} ${row * LEADING})`}>
            {line.letters.map(({ char, at }, i) => (
              <g key={i} transform={`translate(${at} 0)`}>
                <g className="letter" style={{ '--n': order++ } as CSSProperties}>
                  {char === PLANET ? (
                    <LittlePlanet />
                  ) : (
                    <>
                      <path d={LETTERS[char][1]} transform="translate(0 9)" stroke="#4630a6" strokeWidth={PEN} />
                      <path d={LETTERS[char][1]} stroke="#ffffff" strokeWidth={PEN} />
                    </>
                  )}
                </g>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </h1>
  );
}
