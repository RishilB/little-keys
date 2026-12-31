import { useRef, type CSSProperties } from 'react';
import type { NumberScene } from '../../data/numbers';
import { useMouth } from '../../hooks/useMouth';
import { CreatureArt } from '../Creature';
import { Backdrop, Foreground } from '../creature/Scene';
import { CountThing } from './CountThings';
import './numbers.css';

/** The part of each 400 x 300 drawing that matters, so small ones fill their space: x, y, width, height. */
const VIEW: Record<string, [number, number, number, number]> = {
  emptynest: [0, 0, 400, 300],
  elephant: [30, 26, 370, 270],
  owl: [30, 40, 340, 220],
  duck: [50, 70, 320, 220],
  frog: [70, 84, 280, 210],
  apple: [86, 60, 228, 234],
  ball: [112, 100, 176, 194],
  chick: [84, 92, 236, 204],
  fish: [48, 48, 284, 200],
  star: [74, 32, 252, 244],
};

interface Props {
  scene: NumberScene;
  color: string;
  /** How many have arrived so far. */
  counted: number;
  /** All counted: the name of the objects joins the number. */
  done: boolean;
  calling: boolean;
  onTap: () => void;
}

/** A full-screen scene for one number: that many objects arrive one by one as they are counted. */
export function CountStage({ scene, color, counted, done, calling, onTap }: Props) {
  // One call is heard, so one mouth moves: the first animal's.
  const caller = useRef<HTMLSpanElement>(null);
  const id = scene.creature?.id ?? scene.thing!;
  useMouth(caller, calling, id);

  const view = VIEW[id];
  const [[cols, rows], [wideCols, wideRows]] = [scene.grid, scene.wideGrid];
  const slots = Math.max(1, scene.count);
  const vars = {
    '--c': cols,
    '--r': rows,
    '--wc': wideCols,
    '--wr': wideRows,
    '--n': slots,
    '--ar': (view[2] / view[3]).toFixed(3),
  } as CSSProperties;
  // Zero has its empty nest from the start: there is nothing to count.
  const visible = scene.count === 0 ? 1 : counted;

  return (
    <div
      className={`scene letter-scene count-scene scene-${scene.habitat} is-${id}${scene.travels ? ' travelling' : ''}${slots > 2 ? ' crowd' : ''}`}
      style={vars}
    >
      <Backdrop habitat={scene.habitat} />
      <button
        type="button"
        className={`count-grid${calling ? ' calling' : ''}`}
        aria-label={`Count the ${scene.noun} again`}
        onClick={(e) => {
          e.currentTarget.blur();
          onTap();
        }}
      >
        {Array.from({ length: slots }, (_, i) => (
          <span key={i} ref={i === 0 ? caller : undefined} className="count-item" style={{ '--i': i } as CSSProperties}>
            {i < visible && (
              <span className={`arrives-${scene.arrives}${scene.creature ? ` move-${scene.creature.movement}` : ''}`}>
                <span className={i === counted - 1 && !done ? 'count-now' : undefined}>
                  <svg viewBox={view.join(' ')} className="creature" aria-hidden="true">
                    {scene.creature ? <CreatureArt id={scene.creature.id} /> : <CountThing id={scene.thing!} n={i} />}
                  </svg>
                </span>
              </span>
            )}
          </span>
        ))}
      </button>
      {scene.travels && <Foreground habitat={scene.habitat} />}
      <p className="letter-caption">
        <b style={{ color }}>{done || scene.count === 0 ? scene.char : Math.max(1, counted)}</b>
        {done && ` ${scene.noun}`}
      </p>
    </div>
  );
}
