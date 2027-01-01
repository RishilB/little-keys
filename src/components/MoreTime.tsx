import { useEffect, useRef } from 'react';
import { useApp } from '../state/AppContext';
import { playTime } from '../lib/playTime';
import { Icon } from './Icon';
import './playtime.css';

const LITTLE = 5;

interface Props {
  onPlay: () => void;
  onSwitchChild: () => void;
  onClose: () => void;
}

/** After the grown-ups check, when today's playtime has run out. */
export function MoreTime({ onPlay, onSwitchChild, onClose }: Props) {
  const { family, profile } = useApp();
  const box = useRef<HTMLDivElement>(null);
  // Not a button: an Enter still held down from the grown-ups check would press it.
  useEffect(() => box.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  if (!profile) return null;

  const give = (minutes: number | null) => {
    playTime.give(profile.id, minutes);
    onPlay();
  };

  return (
    <div className="modal-backdrop gate-backdrop" onClick={onClose}>
      <div ref={box} tabIndex={-1} className="modal more-time" role="dialog" aria-modal="true" aria-labelledby="more-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="more-title">More time for {profile.name}?</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <p className="muted">Today’s {profile.minutes} minutes are used up. A new day starts afresh.</p>
        <div className="more-choices">
          <button type="button" className="btn btn-primary" onClick={() => give(LITTLE)}>
            {LITTLE} more minutes
          </button>
          <button type="button" className="btn btn-soft" onClick={() => give(profile.minutes)}>
            Another {profile.minutes} minutes
          </button>
          <button type="button" className="btn btn-soft" onClick={() => give(null)}>
            No limit today
          </button>
          {family.children.length > 1 && (
            <button type="button" className="btn btn-link" onClick={onSwitchChild}>
              Somebody else’s turn
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
