import { useEffect } from 'react';
import { phrases } from '../../data/phrases';
import { STOPS, roomOf, type StopId } from '../../data/space';
import { narrator } from '../../lib/narrator';
import { sfx } from '../../lib/sfx';
import { Confetti } from '../Celebration';
import { Icon } from '../Icon';
import { picture } from './skins';

interface Props {
  name: string;
  been: StopId[];
  calm: boolean;
  onFly: (stop: StopId) => void;
  onBack: () => void;
}

/** A stamp for every place the child has flown to. */
export function Passport({ name, been, calm, onFly, onBack }: Props) {
  const all = been.length === STOPS.length;
  useEffect(() => {
    if (!all) return;
    sfx.celebrate();
    narrator.speak(phrases.allPlanets());
  }, [all]);

  return (
    <div className="space-passport">
      <section className="passport-page">
        <h2>{name}’s space passport</h2>
        <div className="passport-stamps">
          {STOPS.map(({ id, name: place }, i) => {
            const here = been.includes(id);
            return (
              <button key={id} type="button" className={`stamp of-${id}${here ? ' stamped' : ''}`} style={{ rotate: here ? `${[-5, 3, -2, 4, -4, 2, -3, 5, -2][i]}deg` : undefined }} onClick={() => onFly(id)} aria-label={`${place}: ${here ? 'you have been here' : 'not yet'}. Fly there`}>
                <span className="stamp-ring">
                  <img src={picture(id)} alt="" draggable={false} style={{ width: `${roomOf(id) * (id === 'saturn' ? 42 : id === 'uranus' ? 50 : id === 'sun' ? 60 : 72)}%` }} />
                </span>
                <span className="stamp-name">{id === 'sun' ? 'Sun' : place}</span>
              </button>
            );
          })}
        </div>
        {all && !calm && <Confetti count={28} />}
      </section>
      <button type="button" className="btn btn-primary space-go" onClick={onBack}>
        <Icon name="back" size={24} />
        All the planets
      </button>
    </div>
  );
}
