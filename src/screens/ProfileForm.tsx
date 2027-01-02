import { useRef, useState, type FormEvent } from 'react';
import { Avatar } from '../components/Avatar';
import { Friend } from '../components/Friend';
import { ThemePicture } from '../components/ThemeScene';
import { ACTIVITIES, AGE_BANDS, accessAtNewAge, accessChanges, sameAccess, suggestedFor, type AgeBand } from '../data/activities';
import { AVATARS, MAX_FRIENDS, type AvatarId } from '../data/avatars';
import { THEME_FRIENDS, friendLabel, friendsFor, type FriendId } from '../data/friends';
import { THEMES, type ThemeId } from '../data/themes';
import type { ChildProfile } from '../lib/family';
import { useApp } from '../state/AppContext';

interface Props {
  child?: ChildProfile;
  onDone: () => void;
  onCancel: () => void;
}

const newChild = (): ChildProfile => ({
  id: `child-${Date.now().toString(36)}`,
  name: '',
  age: '2',
  avatar: 'bear',
  theme: 'sunshine',
  friends: [],
  access: suggestedFor('2'),
  minutes: 0,
});

/** Adds a child, or edits the one given. */
export function ProfileForm({ child, onDone, onCancel }: Props) {
  const { saveChild } = useApp();
  const [draft, setDraft] = useState<ChildProfile>(() => child ?? newChild());
  const [error, setError] = useState('');
  /** A new child's age has to be chosen: it decides which games there are. */
  const [aged, setAged] = useState(!!child);
  const [askAge, setAskAge] = useState(false);
  /** Friends picked for the themes tried so far, in case the grown-up comes back to one. */
  const picked = useRef<Partial<Record<ThemeId, FriendId[]>>>({});
  const [asking, setAsking] = useState(false);

  const set = <K extends keyof ChildProfile>(key: K, value: ChildProfile[K]) => setDraft((d) => ({ ...d, [key]: value }));

  // A new child simply gets the games for their age. For one who already plays, we ask before changing any.
  const setAge = (age: AgeBand) => {
    setAged(true);
    setAskAge(false);
    setDraft((d) => ({ ...d, age, access: child ? d.access : suggestedFor(age) }));
  };
  const nextAccess = child ? accessAtNewAge(child.access, child.age, draft.age) : draft.access;

  /** Each theme has its own friends: as many as before, unless this theme already had some picked. */
  const setTheme = (theme: ThemeId) => {
    picked.current[draft.theme] = draft.friends;
    setDraft({ ...draft, theme, friends: picked.current[theme] ?? friendsFor(theme, draft.friends) });
  };

  const finish = (done: ChildProfile) => {
    saveChild(done);
    onDone();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Please enter a first name or nickname.');
      return;
    }
    if (!aged) {
      setAskAge(true);
      return;
    }
    if (child && !sameAccess(child.access, nextAccess)) {
      setAsking(true);
      window.scrollTo(0, 0);
      return;
    }
    finish(draft);
  };

  if (asking) {
    const { show, hide } = accessChanges(draft.access, nextAccess);
    return (
      <main className="page form-page">
        <div className="card profile-form" role="alertdialog" aria-labelledby="ask-title">
          <div className="form-hero">
            <Avatar id={draft.avatar} size={88} className="hero-avatar" />
            <div>
              <p className="eyebrow">For grown-ups</p>
              <h1 id="ask-title">Change {draft.name.trim()}’s games?</h1>
            </div>
          </div>
          <p>For age {AGE_BANDS.find((b) => b.value === draft.age)!.label.toLowerCase()}, we suggest:</p>
          <ul className="game-changes">
            {show.map((name) => (
              <li key={name}>
                Show <strong>{name}</strong>
              </li>
            ))}
            {hide.map((name) => (
              <li key={name}>
                Hide <strong>{name}</strong>
              </li>
            ))}
          </ul>
          <p className="setting-hint">You can show, lock or hide any game in Settings at any time.</p>
          <div className="btn-row end">
            <button type="button" className="btn btn-soft" onClick={() => finish(draft)}>
              Keep the same games
            </button>
            <button type="button" className="btn btn-primary" autoFocus onClick={() => finish({ ...draft, access: nextAccess })}>
              Change the games
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page form-page">
      <form className="card profile-form" onSubmit={submit} noValidate>
        <div className="form-hero">
          <Avatar id={draft.avatar} size={88} className="hero-avatar" />
          <div>
            <p className="eyebrow">For grown-ups</p>
            <h1>{child ? `Edit ${child.name}` : 'Add a child'}</h1>
            <p className="muted">
              {child ? 'Changes are saved on this device only.' : 'Tell us a little about your child. This stays on this device.'}
            </p>
          </div>
        </div>

        <div className="field">
          <label htmlFor="child-name">Name or nickname</label>
          <input
            id="child-name"
            type="text"
            autoComplete="off"
            maxLength={20}
            value={draft.name}
            placeholder="e.g. Aarav"
            onChange={(e) => {
              set('name', e.target.value);
              if (error) setError('');
            }}
            aria-invalid={!!error}
            aria-describedby={error ? 'name-error' : undefined}
            autoFocus={!child}
          />
          {error && (
            <p id="name-error" className="field-error">
              {error}
            </p>
          )}
        </div>

        <fieldset className="field">
          <legend>Age</legend>
          <div className="chip-row">
            {AGE_BANDS.map((a) => (
              <label key={a.value} className={aged && draft.age === a.value ? 'chip active' : 'chip'}>
                <input type="radio" name="age" value={a.value} checked={aged && draft.age === a.value} onChange={() => setAge(a.value)} />
                {a.label}
              </label>
            ))}
          </div>
          {askAge && (
            <p className="field-error" role="alert">
              Please choose an age.
            </p>
          )}
          <p className="setting-hint" aria-live="polite">
            {child
              ? 'Age helps choose the games on the home screen. We’ll ask before changing any.'
              : !aged
                ? 'Age chooses the games on the home screen. You can change them under Grown-ups, Games.'
                : `On the home screen: ${ACTIVITIES.filter((a) => draft.access[a.id] === 'show')
                  .map((a) => a.name)
                  .join(', ')}. You can change this under Grown-ups, Games.`}
          </p>
        </fieldset>

        <fieldset className="field">
          <legend>Theme</legend>
          <div className="theme-grid">
            {THEMES.map(({ id, label }) => (
              <label key={id} className={draft.theme === id ? 'theme-option active' : 'theme-option'}>
                <input type="radio" name="theme" value={id} checked={draft.theme === id} onChange={() => setTheme(id)} />
                <span className="theme-preview" data-theme={id}>
                  <ThemePicture theme={id} />
                </span>
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Choose an avatar</legend>
          <div className="avatar-grid">
            {AVATARS.map((a) => (
              <label key={a.id} className={draft.avatar === a.id ? 'avatar-option active' : 'avatar-option'}>
                <input type="radio" name="avatar" value={a.id} checked={draft.avatar === a.id} onChange={() => set('avatar', a.id as AvatarId)} />
                <Avatar id={a.id} size={64} />
                <span>{a.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>
            {THEMES.find((t) => t.id === draft.theme)!.label} friends <span className="optional">(pick up to {MAX_FRIENDS})</span>
          </legend>
          <p className="setting-hint friends-count" aria-live="polite">
            {draft.friends.length} of {MAX_FRIENDS} chosen · they float around and cheer
          </p>
          <div className="avatar-grid friends-grid">
            {THEME_FRIENDS[draft.theme].map((id) => {
              const checked = draft.friends.includes(id);
              const full = !checked && draft.friends.length >= MAX_FRIENDS;
              return (
                <label
                  key={id}
                  className={`avatar-option${checked ? ' active' : ''}${full ? ' disabled' : ''}`}
                >
                  <input
                    type="checkbox"
                    value={id}
                    checked={checked}
                    disabled={full}
                    onChange={() =>
                      set('friends', checked ? draft.friends.filter((f) => f !== id) : [...draft.friends, id])
                    }
                  />
                  <Friend id={id} size={56} />
                  <span>{friendLabel(id)}</span>
                  {checked && (
                    <span className="pick-badge" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="btn-row end">
          <button type="button" className="btn btn-soft" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {child ? 'Save changes' : 'Add child'}
          </button>
        </div>
      </form>
    </main>
  );
}
