import { useState, type FormEvent } from 'react';
import { Avatar } from '../components/Avatar';
import { AGE_BANDS, ALL_OPEN } from '../data/activities';
import { AVATARS, MAX_FRIENDS, type AvatarId } from '../data/avatars';
import type { ChildProfile, ThemeId } from '../lib/family';
import { useApp } from '../state/AppContext';

interface Props {
  child?: ChildProfile;
  onDone: () => void;
  onCancel?: () => void;
}

const THEMES: { value: ThemeId; label: string; swatch: string[] }[] = [
  { value: 'blossom', label: 'Blossom', swatch: ['#D6457A', '#FCE1EB', '#EDE3FB'] },
  { value: 'ocean', label: 'Ocean', swatch: ['#2D7FC1', '#DDEEFA', '#D5F0E8'] },
  { value: 'sunshine', label: 'Sunshine', swatch: ['#4F6EF0', '#FFE4D1', '#D8F3EA'] },
];

const newChild = (): ChildProfile => ({
  id: `child-${Date.now().toString(36)}`,
  name: '',
  age: '2',
  avatar: 'bear',
  theme: 'sunshine',
  friends: [],
  access: ALL_OPEN,
});

/** Adds a child, or edits the one given. */
export function ProfileForm({ child, onDone, onCancel }: Props) {
  const { family, saveChild } = useApp();
  const first = family.children.length === 0;
  const [draft, setDraft] = useState<ChildProfile>(() => child ?? newChild());
  const [error, setError] = useState('');

  const set = <K extends keyof ChildProfile>(key: K, value: ChildProfile[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Please enter a first name or nickname.');
      return;
    }
    saveChild(draft);
    onDone();
  };

  return (
    <main className="page form-page">
      <form className="card profile-form" onSubmit={submit} noValidate>
        <div className="form-hero">
          <Avatar id={draft.avatar} size={88} className="hero-avatar" />
          <div>
            <p className="eyebrow">For grown-ups</p>
            <h1>{child ? `Edit ${child.name}` : first ? 'Welcome to Planet of Tots' : 'Add a child'}</h1>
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
              <label key={a.value} className={draft.age === a.value ? 'chip active' : 'chip'}>
                <input type="radio" name="age" value={a.value} checked={draft.age === a.value} onChange={() => set('age', a.value)} />
                {a.label}
              </label>
            ))}
          </div>
          <p className="setting-hint">Planet of Tots is designed for children about 2 to 4 years old.</p>
        </fieldset>

        <fieldset className="field">
          <legend>Colour theme</legend>
          <div className="chip-row">
            {THEMES.map((t) => (
              <label key={t.value} className={draft.theme === t.value ? 'chip theme-chip active' : 'chip theme-chip'}>
                <input
                  type="radio"
                  name="theme"
                  value={t.value}
                  checked={draft.theme === t.value}
                  onChange={() => set('theme', t.value)}
                />
                <span className="swatch" aria-hidden="true">
                  {t.swatch.map((c) => (
                    <span key={c} style={{ background: c }} />
                  ))}
                </span>
                {t.label}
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
            Animal &amp; bird friends <span className="optional">(pick up to {MAX_FRIENDS})</span>
          </legend>
          <p className="setting-hint friends-count" aria-live="polite">
            {draft.friends.length} of {MAX_FRIENDS} chosen · they float around and cheer
          </p>
          <div className="avatar-grid friends-grid">
            {AVATARS.map((a) => {
              const checked = draft.friends.includes(a.id);
              const full = !checked && draft.friends.length >= MAX_FRIENDS;
              return (
                <label
                  key={a.id}
                  className={`avatar-option${checked ? ' active' : ''}${full ? ' disabled' : ''}`}
                >
                  <input
                    type="checkbox"
                    value={a.id}
                    checked={checked}
                    disabled={full}
                    onChange={() =>
                      set('friends', checked ? draft.friends.filter((f) => f !== a.id) : [...draft.friends, a.id])
                    }
                  />
                  <Avatar id={a.id} size={56} />
                  <span>{a.label}</span>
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
          {onCancel && (
            <button type="button" className="btn btn-soft" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            {child ? 'Save changes' : first ? 'Save and continue' : 'Add child'}
          </button>
        </div>
      </form>
    </main>
  );
}
