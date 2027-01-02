import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ACTIVITIES, AGE_BANDS, suggestedFor, type AgeBand } from '../../data/activities';
import { THEMES, type ThemeId } from '../../data/themes';
import type { ChildProfile } from '../../lib/family';
import { Icon } from '../Icon';
import { ThemePicture } from '../ThemeScene';
import { newChild } from './newChild';

const STEPS = 3;

interface Props {
  onBack: () => void;
  onDone: (child: ChildProfile) => void;
}

/** Three short questions, one at a time. */
export function Setup({ onBack, onDone }: Props) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState<AgeBand>();
  const [theme, setTheme] = useState<ThemeId>();
  const [error, setError] = useState('');
  const title = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const child = name.trim();

  // On a phone the keyboard would cover half the page before it has been seen.
  useEffect(() => {
    if (step === 1 && window.matchMedia('(hover: hover)').matches) input.current?.focus();
    else title.current?.focus();
  }, [step]);

  const turnTo = (next: number) => {
    setError('');
    setStep(next);
  };

  const next = (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (child) turnTo(2);
      else {
        setError('Please type a first name or a nickname.');
        input.current?.focus();
      }
    } else if (step === 2) {
      if (age) turnTo(3);
      else setError(`Please choose ${child}’s age.`);
    } else if (theme) onDone(newChild(child, age!, theme));
    else setError('Please choose one.');
  };

  const question: Record<number, { title: string; hint: string; field: ReactNode; go: string }> = {
    1: {
      title: 'What is your child’s name?',
      hint: 'A nickname is fine. It stays on this device.',
      go: 'Next',
      field: (
        <input
          ref={input}
          className="setup-name"
          type="text"
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          maxLength={20}
          value={name}
          aria-labelledby="setup-title"
          aria-invalid={!!error}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
        />
      ),
    },
    2: {
      title: `How old is ${child}?`,
      hint: 'We start with games that suit this age. You can change them later.',
      go: 'Next',
      field: (
        <>
          <div className="setup-ages" role="radiogroup" aria-labelledby="setup-title">
            {AGE_BANDS.map((a) => (
              <label key={a.value} className={age === a.value ? 'setup-age active' : 'setup-age'}>
                <input
                  type="radio"
                  name="age"
                  checked={age === a.value}
                  onChange={() => {
                    setAge(a.value);
                    setError('');
                  }}
                />
                {a.label}
              </label>
            ))}
          </div>
          <p className="setup-games" aria-live="polite">
            {age &&
              `${child} starts with ${ACTIVITIES.filter((a) => suggestedFor(age)[a.id] === 'show')
                .map((a) => a.name)
                .join(', ')}.`}
          </p>
        </>
      ),
    },
    3: {
      title: `Which look would ${child} like?`,
      hint: 'You can change it at any time.',
      go: 'Start playing',
      field: (
        <div className="setup-themes" role="radiogroup" aria-labelledby="setup-title">
          {THEMES.map(({ id, label }) => (
            <label key={id} className={theme === id ? 'setup-theme active' : 'setup-theme'}>
              <input
                type="radio"
                name="theme"
                checked={theme === id}
                onChange={() => {
                  setTheme(id);
                  setError('');
                }}
              />
              <span className="theme-preview" data-theme={id}>
                <ThemePicture theme={id} />
              </span>
              {label}
            </label>
          ))}
        </div>
      ),
    },
  };
  const now = question[step];

  return (
    <div className="setup-page">
      <form className="setup-form" onSubmit={next} noValidate>
        <header className="setup-head">
          <button type="button" className="setup-back" onClick={() => (step === 1 ? onBack() : turnTo(step - 1))}>
            <Icon name="back" size={20} /> Back
          </button>
          <span className="setup-count">
            Step {step} of {STEPS}
          </span>
          <span className="setup-bars" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <i key={n} className={n <= step ? 'done' : ''} />
            ))}
          </span>
        </header>
        <div key={step} className={`setup-step step-${step}`}>
          <h2 id="setup-title" ref={title} tabIndex={-1}>
            {now.title}
          </h2>
          <p className="setup-hint">{now.hint}</p>
          {now.field}
        </div>
        <footer className="setup-foot">
          <p className="setup-error" role="alert">
            {error}
          </p>
          <button type="submit" className="arrival-btn">
            {now.go}
          </button>
        </footer>
      </form>
    </div>
  );
}
