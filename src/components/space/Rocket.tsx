import type { CSSProperties } from 'react';
import { picture } from './skins';

/** Points up; `turn` is clockwise, in radians. */
export const Rocket = ({ className = '', style }: { className?: string; style?: CSSProperties }) => (
  <span className={`space-rocket ${className}`} style={style} aria-hidden="true">
    <img className="rocket-flame" src={picture('flame')} alt="" draggable={false} />
    <img src={picture('rocket')} alt="" draggable={false} />
  </span>
);
