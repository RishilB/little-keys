import { useEffect, useRef, useState } from 'react';
import { makeSum } from '../lib/family';
import { useApp } from '../state/AppContext';
import { Icon } from './Icon';

interface Props {
  /** Why we are asking, for the grown-up. */
  reason: string;
  onPass: () => void;
  onClose: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'ok'];
/** Then it closes, so a child pressing everything gets nowhere. */
const TRIES = 3;

/** "Grown-ups only": a PIN if one is set, otherwise a multiplication. */
export function Gate({ reason, onPass, onClose }: Props) {
  const { family } = useApp();
  const [forgot, setForgot] = useState(false);
  const [sum, setSum] = useState(() => makeSum());
  const [typed, setTyped] = useState('');
  const [wrong, setWrong] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const usePin = family.pin !== null && !forgot;

  const check = () => {
    if (!typed) return;
    if (usePin ? typed === family.pin : Number(typed) === sum.a * sum.b) {
      onPass();
      return;
    }
    if (wrong + 1 >= TRIES) {
      onClose();
      return;
    }
    setWrong(wrong + 1);
    setTyped('');
    setSum(makeSum(forgot));
  };

  const press = (key: string) => {
    if (key === 'ok') check();
    else if (key === 'back') setTyped((t) => t.slice(0, -1));
    else setTyped((t) => (t.length < (usePin ? 4 : 3) ? t + key : t));
  };
  const pressRef = useRef(press);
  pressRef.current = press;

  useEffect(() => {
    box.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) pressRef.current(e.key);
      else if (e.key === 'Backspace') pressRef.current('back');
      else if (e.key === 'Escape') onClose();
      // A button reached with Tab does its own thing with Enter.
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        // Or the same press would go on to click whatever has the focus once this has closed.
        e.preventDefault();
        if (!e.repeat) pressRef.current('ok');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop gate-backdrop" onClick={onClose}>
      <div ref={box} tabIndex={-1} className="modal gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="gate-title">Grown-ups only</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <p className="muted">{reason}</p>
        <p className="gate-question">
          <span>{usePin ? 'Your PIN' : `${sum.a} × ${sum.b} =`}</span>
          <output className="gate-answer" aria-live="polite" aria-label={usePin ? `${typed.length} of 4 digits` : typed || 'No answer yet'}>
            {usePin ? '•'.repeat(typed.length) : typed}
          </output>
        </p>
        <p className="field-error gate-error" role="alert">
          {wrong > 0 && !typed ? (usePin ? 'That’s not the PIN. Try again.' : 'Not quite. Here’s another one.') : ''}
        </p>
        <div className="gate-keys">
          {KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className={k === 'ok' ? 'gate-key ok' : 'gate-key'}
              aria-label={k === 'back' ? 'Delete last digit' : undefined}
              // Clicking a number doesn't select it, so Enter still means OK.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => press(k)}
            >
              {k === 'back' ? '⌫' : k === 'ok' ? 'OK' : k}
            </button>
          ))}
        </div>
        {usePin && (
          <button
            type="button"
            className="btn btn-link"
            onClick={() => {
              setForgot(true);
              setTyped('');
              setWrong(0);
              setSum(makeSum(true));
              box.current?.focus();
            }}
          >
            Forgot your PIN? Try a harder multiplication
          </button>
        )}
      </div>
    </div>
  );
}
