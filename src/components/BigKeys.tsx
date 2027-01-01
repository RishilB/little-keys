import type { CSSProperties } from 'react';
import { colorForChar } from '../data/characters';
import { useMediaQuery } from '../state/AppContext';

/** A phone, held either way up. Tablets and laptops have room for the usual keyboard. */
const PHONE = '(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 500px)';
export const useOnPhone = () => useMediaQuery(PHONE);

interface Props {
  chars: string[];
  /** Keys in each row, upright and sideways. */
  across: [number, number];
  onPress: (char: string) => void;
}

/**
 * Keys for small fingers on a phone: as big as the screen allows, in counting and ABC order.
 * The keys touch each other, so there are no gaps to miss into; only the coloured tiles look apart.
 */
export function BigKeys({ chars, across, onPress }: Props) {
  return (
    <div
      className="big-keys"
      role="group"
      aria-label="Letters and numbers"
      style={{ '--across': across[0], '--across-sideways': across[1] } as CSSProperties}
    >
      {chars.map((char) => (
        <button
          key={char}
          type="button"
          className={`big-key${/\d/.test(char) ? ' number' : ''}`}
          style={{ color: colorForChar(char) }}
          // On touch, not on letting go: small fingers often slide a little, which would cancel a click.
          onPointerDown={(e) => {
            e.preventDefault();
            if (e.button === 0) onPress(char);
          }}
          // From a keyboard or a screen reader, which don't touch.
          onClick={(e) => {
            if (e.detail === 0) onPress(char);
          }}
        >
          <span>{char}</span>
        </button>
      ))}
    </div>
  );
}
