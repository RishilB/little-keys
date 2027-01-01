import { useState } from 'react';
import { CONTENT_SETS } from '../data/characters';
import { CREATURES } from '../data/creatures';
import { ideasFor } from '../data/ideas';
import { diary, weekOf } from '../lib/diary';
import type { ChildProfile } from '../lib/family';
import { Sticker } from './Creature';
import { Icon } from './Icon';

const TOP_GAMES = 3;
const minutes = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`;
const weekday = (d: Date, length: 'short' | 'long') => d.toLocaleDateString('en', { weekday: length });

/** For grown-ups: what a child played this week, what they have explored, and something to do together. */
export function LovesPage({ child }: { child: ChildProfile }) {
  const [log, setLog] = useState(() => diary.read(child.id));
  const [turn, setTurn] = useState(0);
  const [clearing, setClearing] = useState(false);
  const week = weekOf(log);
  const ideas = ideasFor(child.name, week);
  const idea = ideas[turn % ideas.length];
  const most = Math.max(...week.days.map((d) => d.minutes), 1);
  const met = new Set(log.met);
  const creatures = CREATURES.filter((c) => met.has(c.id));

  if (!week.minutes && !met.size) {
    return <p className="loves-empty">Nothing here yet. Let {child.name} play for a few minutes, then look again.</p>;
  }

  return (
    <>
      <section className="settings-section">
        <h3>This week</h3>
        <p className="loves-total">
          <strong>{minutes(week.minutes)}</strong> of playing
        </p>
        <ol className="week-bars">
          {week.days.map((d, i) => (
            <li key={d.key} title={`${weekday(d.date, 'long')}: ${minutes(d.minutes)}`}>
              <span className="week-value">{d.minutes || ''}</span>
              <span className="week-bar" style={{ height: `${(d.minutes / most) * 100}%` }} />
              <span className="week-day">
                <span aria-hidden="true">{i === 6 ? 'Today' : weekday(d.date, 'short')}</span>
                <span className="sr-only">
                  {weekday(d.date, 'long')}: {minutes(d.minutes)}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <p className="setting-hint">Minutes a day.</p>
      </section>

      {idea && (
        <section className="settings-section">
          <h3>Try this together</h3>
          <div className="idea" aria-live="polite">
            <p className="setting-hint">{idea.why}</p>
            <p className="idea-text">{idea.idea}</p>
            {ideas.length > 1 && (
              <button type="button" className="btn btn-soft" onClick={() => setTurn(turn + 1)}>
                <Icon name="replay" size={18} /> Another idea
              </button>
            )}
          </div>
        </section>
      )}

      {week.games.length > 0 && (
        <section className="settings-section">
          <h3>Favourite games this week</h3>
          <ol className="loves-games">
            {week.games.slice(0, TOP_GAMES).map((g) => (
              <li key={g.id}>
                <span>{g.name}</span>
                <span>{minutes(g.minutes)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="settings-section">
        <h3>Explored so far</h3>
        {(['letters', 'numbers'] as const).map((set) => (
          <ul key={set} className="explored" aria-label={set === 'letters' ? 'Letters' : 'Numbers'}>
            {CONTENT_SETS[set].items.map(({ char }) => (
              <li key={char} className={met.has(char) ? 'met' : ''}>
                {char}
                <span className="sr-only">{met.has(char) ? ' explored' : ' not yet'}</span>
              </li>
            ))}
          </ul>
        ))}
        {creatures.length > 0 && (
          <ul className="explored creatures" aria-label="Animals and birds">
            {creatures.map((c) => (
              <li key={c.id} title={c.label}>
                <Sticker id={c.id} />
                <span className="sr-only">{c.label}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="setting-hint">Coloured ones have come up while playing. There’s no need to fill the page.</p>
      </section>

      <section className="settings-section">
        {clearing ? (
          <div className="confirm-box" role="alert">
            <p>Clear everything on this page for {child.name}? This can’t be undone.</p>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  diary.forget(child.id);
                  setLog(diary.read(child.id));
                  setClearing(false);
                }}
              >
                Yes, clear it
              </button>
              <button type="button" className="btn btn-soft" onClick={() => setClearing(false)}>
                Keep it
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn-ghost-danger" onClick={() => setClearing(true)}>
            <Icon name="trash" size={18} /> Clear this page
          </button>
        )}
        <p className="privacy-note">Kept only on this device. Nothing is sent anywhere.</p>
      </section>
    </>
  );
}
