import type { Fact } from '../../data/space';
import { roomOf } from '../../data/space';
import { Icon } from '../Icon';
import { picture } from './skins';

export function FactPicture({ shows }: Pick<Fact, 'shows'>) {
  return (
    <span className="fact-picture" aria-hidden="true">
      {typeof shows === 'string' ? (
        <img className="fills" src={picture(shows)} alt="" draggable={false} />
      ) : (
        shows.map((t, i) => <img key={i} src={picture(t.picture)} alt="" draggable={false} style={{ left: `${t.x * 100}%`, top: `${t.y * 100}%`, height: `${t.size * roomOf(t.picture) * 100}cqh` }} />)
      )}
    </span>
  );
}

interface Props {
  facts: Fact[];
  at: number;
  onSay: () => void;
  onNext: () => void;
}

/** One small thing to know at a time, always read aloud. */
export function FactCard({ facts, at, onSay, onNext }: Props) {
  const fact = facts[at];
  return (
    <section className="fact-card" aria-label="Did you know?">
      <FactPicture key={fact.id} shows={fact.shows} />
      <p aria-live="polite">{fact.says}</p>
      <div className="fact-row">
        <button type="button" className="fact-say" onClick={onSay} aria-label="Say it again">
          <Icon name="speaker" size={28} />
        </button>
        <span className="fact-dots" aria-hidden="true">
          {facts.map((f, i) => (
            <i key={f.id} className={i === at ? 'on' : ''} />
          ))}
        </span>
        <button type="button" className="fact-next" onClick={onNext} aria-label="Another fact">
          <Icon name="next" size={28} />
        </button>
      </div>
    </section>
  );
}
