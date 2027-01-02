import { useState } from 'react';
import { ACTIVITIES, AGE_BANDS, accessChanges, sameAccess, suggestedFor, type Access } from '../data/activities';
import { MAX_CHILDREN, isPin, type ChildProfile } from '../lib/family';
import { passport } from '../lib/passport';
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

/** "about 12 minutes", for a grown-up. */
const leftToday = (seconds: number) => (seconds <= 0 ? 'no minutes' : seconds < 90 ? 'about a minute' : `about ${Math.round(seconds / 60)} minutes`);
const bandOf = (child: ChildProfile) => AGE_BANDS.find((b) => b.value === child.age)!.label;

/** Whose page this is, when there is a choice. */
export function ChildTabs({ child, onChoose }: { child: ChildProfile; onChoose: (id: string) => void }) {
  const { family } = useApp();
  if (family.children.length < 2) return null;
  return (
    <div className="child-tabs" role="group" aria-label="Choose a child">
      {family.children.map((c) => (
        <button key={c.id} type="button" className={c.id === child.id ? 'child-tab active' : 'child-tab'} aria-pressed={c.id === child.id} onClick={() => onChoose(c.id)}>
          <Avatar id={c.avatar} size={48} />
          <span>{c.name}</span>
        </button>
      ))}
    </div>
  );
}

/** Who plays here: add, change or delete. */
export function ChildrenPage({ onAdd, onEdit }: { onAdd: () => void; onEdit: (id: string) => void }) {
  const { family } = useApp();
  return (
    <>
      <ul className="child-list">
        {family.children.map((c) => (
          <ChildRow key={c.id} child={c} onEdit={() => onEdit(c.id)} />
        ))}
      </ul>
      {family.children.length < MAX_CHILDREN && (
        <button type="button" className="btn btn-primary child-add-btn" onClick={onAdd}>
          <Icon name="plus" /> Add a child
        </button>
      )}
    </>
  );
}

function ChildRow({ child, onEdit }: { child: ChildProfile; onEdit: () => void }) {
  const { deleteChild } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <li className="child-row">
      <div className="child-row-who">
        <Avatar id={child.avatar} size={56} />
        <span>
          <span className="setting-label">{child.name}</span>
          <span className="setting-hint">Age {bandOf(child).toLowerCase()}</span>
        </span>
      </div>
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
          <button type="button" className="btn btn-soft" onClick={() => onEdit()}>
            <Icon name="edit" size={18} /> Change
          </button>
          <button type="button" className="btn btn-ghost-danger" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" size={18} /> Delete
          </button>
        </div>
      )}
    </li>
  );
}

/** What a child sees on the home screen. */
export function GamesPage({ child }: { child: ChildProfile }) {
  const { saveChild } = useApp();
  const suggested = suggestedFor(child.age);
  const changes = accessChanges(child.access, suggested);

  return (
    <>
      <p className="page-intro">
        Choose what {child.name} can play. <strong>Lock</strong> keeps a game on the home screen but asks for a grown-up. <strong>Hide</strong> takes it away.
      </p>
      {ACTIVITIES.map((a) => (
        <div key={a.id} className="access-row">
          <Segmented<Access> label={a.name} value={child.access[a.id]} options={ACCESS} onChange={(v) => saveChild({ ...child, access: { ...child.access, [a.id]: v } })} />
        </div>
      ))}
      {!sameAccess(child.access, suggested) && (
        <div className="suggest">
          <button type="button" className="btn btn-soft" onClick={() => saveChild({ ...child, access: suggested })}>
            Use our suggestion for age {bandOf(child).toLowerCase()}
          </button>
          <p className="setting-hint">
            {[changes.show.length && `Shows ${changes.show.join(', ')}.`, changes.hide.length && `Hides ${changes.hide.join(', ')}.`]
              .filter(Boolean)
              .join(' ')}
          </p>
        </div>
      )}

    </>
  );
}

/** How long a child may play in a day. */
export function PlaytimePage({ child }: { child: ChildProfile }) {
  const { saveChild } = useApp();
  const left = playTime.left(child);
  const setMinutes = (text: string) => {
    // A new limit starts counting from now.
    playTime.forget(child.id);
    passport.forget(child.id);
    saveChild({ ...child, minutes: Number(text) as PlayMinutes });
  };

  return (
    <>
      <div className="playtime-limit">
        <Segmented
          label={`Minutes a day for ${child.name}`}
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
    </>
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
      <Segmented<'sum' | 'pin'>
        label="To open this menu or a locked game"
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
