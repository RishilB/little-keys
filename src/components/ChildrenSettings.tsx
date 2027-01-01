import { useState } from 'react';
import { ACTIVITIES, AGE_BANDS, accessChanges, sameAccess, suggestedFor, type Access } from '../data/activities';
import { MAX_CHILDREN, isPin } from '../lib/family';
import { PLAY_MINUTES, playTime, type PlayMinutes } from '../lib/playTime';
import { useApp } from '../state/AppContext';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import './playtime.css';
import { Segmented } from './Segmented';

const ACCESS: { value: Access; label: string }[] = [
  { value: 'show', label: 'Show' },
  { value: 'lock', label: 'Lock' },
  { value: 'hide', label: 'Hide' },
];

interface Props {
  onAdd: () => void;
  onEdit: (id: string) => void;
  /** One of the child's own pages. */
  onPage: (page: ChildPage, id: string) => void;
  /** Whose tab to start on. */
  startWith?: string;
}

export type ChildPage = 'loves' | 'voices';

/** "about 12 minutes", for a grown-up. */
const leftToday = (seconds: number) => (seconds <= 0 ? 'no minutes' : seconds < 90 ? 'about a minute' : `about ${Math.round(seconds / 60)} minutes`);

/** Who plays here, and what each of them sees. */
export function ChildrenSettings({ onAdd, onEdit, onPage, startWith }: Props) {
  const { family, saveChild, deleteChild } = useApp();
  const [chosen, setChosen] = useState(startWith ?? family.activeId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const child = family.children.find((c) => c.id === chosen) ?? family.children[0];
  if (!child) return null;

  const left = playTime.left(child);
  const setMinutes = (text: string) => {
    // A new limit starts counting from now.
    playTime.forget(child.id);
    saveChild({ ...child, minutes: Number(text) as PlayMinutes });
  };

  const suggested = suggestedFor(child.age);
  const changes = accessChanges(child.access, suggested);
  const band = AGE_BANDS.find((b) => b.value === child.age)!.label.toLowerCase();

  return (
    <section className="settings-section">
      <h3>Children</h3>
      <div className="child-tabs" role="group" aria-label="Choose a child">
        {family.children.map((c) => (
          <button
            key={c.id}
            type="button"
            className={c.id === child.id ? 'child-tab active' : 'child-tab'}
            aria-pressed={c.id === child.id}
            onClick={() => {
              setChosen(c.id);
              setConfirmDelete(false);
            }}
          >
            <Avatar id={c.avatar} size={48} />
            <span>{c.name}</span>
          </button>
        ))}
        {family.children.length < MAX_CHILDREN && (
          <button type="button" className="child-tab add" onClick={onAdd}>
            <span className="child-add">
              <Icon name="plus" />
            </span>
            <span>Add child</span>
          </button>
        )}
      </div>

      <div className="child-pages">
        <button type="button" className="child-page" onClick={() => onPage('loves', child.id)}>
          <Icon name="heart" />
          <span>
            <span className="setting-label">What {child.name} loves</span>
            <span className="setting-hint">Playtime, favourites and ideas to try</span>
          </span>
          <Icon name="next" />
        </button>
        <button type="button" className="child-page" onClick={() => onPage('voices', child.id)}>
          <Icon name="mic" />
          <span>
            <span className="setting-label">Family voices</span>
            <span className="setting-hint">Say good night in your own voice</span>
          </span>
          <Icon name="next" />
        </button>
      </div>

      <div className="playtime-limit">
        <Segmented
          label="Playtime limit, in minutes a day"
          value={String(child.minutes)}
          options={PLAY_MINUTES.map((m) => ({ value: String(m), label: m ? String(m) : 'Off' }))}
          onChange={setMinutes}
        />
      </div>
      <p className="setting-hint playtime-hint">
        {!child.minutes
          ? 'With a limit, the friends get sleepy near the end, and only a grown-up can add more time.'
          : left === null
            ? 'No limit for the rest of today.'
            : `${child.name} has ${leftToday(left)} left today. Two minutes before the end, a sleepy friend says “one more game”.`}
      </p>

      <p className="setting-label activities-for">What {child.name} can play</p>
      {ACTIVITIES.map((a) => (
        <div key={a.id} className="access-row">
          <Segmented<Access> label={a.name} value={child.access[a.id]} options={ACCESS} onChange={(v) => saveChild({ ...child, access: { ...child.access, [a.id]: v } })} />
        </div>
      ))}
      <p className="setting-hint">Lock keeps it on the home screen but asks for a grown-up. Hide takes it away.</p>
      {!sameAccess(child.access, suggested) && (
        <div className="suggest">
          <button type="button" className="btn btn-soft" onClick={() => saveChild({ ...child, access: suggested })}>
            Use our suggestion for age {band}
          </button>
          <p className="setting-hint">
            {[changes.show.length && `Shows ${changes.show.join(', ')}.`, changes.hide.length && `Hides ${changes.hide.join(', ')}.`]
              .filter(Boolean)
              .join(' ')}
          </p>
        </div>
      )}

      {confirmDelete ? (
        <div className="confirm-box" role="alert">
          <p>Delete {child.name}’s profile from this device? This can’t be undone.</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                deleteChild(child.id);
                setConfirmDelete(false);
              }}
            >
              <Icon name="trash" size={18} /> Yes, delete
            </button>
            <button type="button" className="btn btn-soft" onClick={() => setConfirmDelete(false)}>
              Keep it
            </button>
          </div>
        </div>
      ) : (
        <div className="btn-row">
          <button type="button" className="btn btn-soft" onClick={() => onEdit(child.id)}>
            <Icon name="edit" size={18} /> Edit {child.name}
          </button>
          <button type="button" className="btn btn-ghost-danger" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" size={18} /> Delete
          </button>
        </div>
      )}
    </section>
  );
}

/** A sum, or the grown-up's own PIN. */
export function GateSettings() {
  const { family, setPin } = useApp();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const save = () => {
    if (!isPin(draft)) return;
    setPin(draft);
    setEditing(false);
    setDraft('');
  };

  return (
    <section className="settings-section">
      <h3>Grown-ups check</h3>
      <Segmented<'sum' | 'pin'>
        label="To open settings or a locked game"
        value={editing || family.pin ? 'pin' : 'sum'}
        options={[
          { value: 'sum', label: 'Answer a sum' },
          { value: 'pin', label: 'Enter my PIN' },
        ]}
        onChange={(v) => {
          if (v === 'sum') setPin(null);
          setEditing(v === 'pin' && !family.pin);
          setDraft('');
        }}
      />
      {editing ? (
        <form
          className="pin-row"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <label htmlFor="new-pin">New 4-digit PIN</label>
          <input id="new-pin" type="text" inputMode="numeric" autoComplete="off" maxLength={4} value={draft} autoFocus onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))} />
          <button type="submit" className="btn btn-primary" disabled={!isPin(draft)}>
            Save PIN
          </button>
          <p className="setting-hint">Please don’t use your bank or phone PIN. The sum stays in use until you save.</p>
        </form>
      ) : (
        family.pin && (
          <button type="button" className="btn btn-soft" onClick={() => setEditing(true)}>
            Change PIN
          </button>
        )
      )}
    </section>
  );
}
