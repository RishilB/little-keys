import { useEffect, useRef, useState } from 'react';
import { PRAISE, phrases } from '../../data/phrases';
import { roomOf, stopOf, type Asked, type StopId } from '../../data/space';
import { narrator } from '../../lib/narrator';
import { sfx } from '../../lib/sfx';
import { Confetti } from '../Celebration';
import { Icon } from '../Icon';
import { picture } from './skins';

interface Props {
  asked: Asked;
  calm: boolean;
  onDone: () => void;
}

/** A picture question on the way to the next planet. A wrong tap only gets a hint. */
export function SpaceAsk({ asked, calm, onDone }: Props) {
  const [wrong, setWrong] = useState<StopId[]>([]);
  const [right, setRight] = useState(false);
  const [praise] = useState(() => Math.floor(Math.random() * PRAISE.length));
  const go = useRef<HTMLButtonElement>(null);

  useEffect(() => narrator.speak(phrases.spaceAsk(asked)), [asked]);
  useEffect(() => {
    if (right) go.current?.focus({ preventScroll: true });
  }, [right]);

  const choose = (id: StopId) => {
    if (right) {
      if (id === asked.answer) sfx.pop(4);
      return;
    }
    if (id === asked.answer) {
      setRight(true);
      sfx.success();
      narrator.speak(phrases.spaceRight(stopOf(id), praise));
    } else {
      setWrong((w) => [...w.filter((x) => x !== id), id]);
      sfx.pop();
      narrator.speak(phrases.spaceWrong(stopOf(id), asked));
    }
  };

  return (
    <div className={`space-ask${right ? ' right' : ''}`}>
      <div className="ask-words">
        <h2 aria-live="polite">{right ? PRAISE[praise] : wrong.length ? asked.hint : asked.says}</h2>
        <button type="button" className="fact-say" onClick={() => narrator.speak(phrases.spaceAsk(asked))} aria-label="Ask me again">
          <Icon name="speaker" size={28} />
        </button>
      </div>
      <div className="ask-choices">
        {asked.choices.map((id) => {
          const last = wrong[wrong.length - 1] === id;
          const state = right ? (id === asked.answer ? ' yes' : ' no') : wrong.includes(id) ? ` tried${last ? ' last' : ''}` : id === asked.answer && wrong.length > 1 ? ' help' : '';
          return (
            <button key={id} type="button" className={`ask-choice of-${id}${state}`} onClick={() => choose(id)}>
              <span className="ask-planet">
                <img src={picture(id)} alt="" draggable={false} style={{ width: `${roomOf(id) * 100}%` }} />
              </span>
              <span className="ask-name">{id === 'sun' ? 'Sun' : stopOf(id).name}</span>
              {right && id === asked.answer && !calm && <Confetti count={18} />}
            </button>
          );
        })}
      </div>
      <button type="button" ref={go} className="btn btn-primary space-go" onClick={onDone} style={{ visibility: right ? 'visible' : 'hidden' }}>
        Fly on
        <Icon name="next" size={26} />
      </button>
    </div>
  );
}
