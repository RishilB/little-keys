import type { CSSProperties } from 'react';

/** Swings from a branch. The tree that holds it defines the glow. */
export function Lantern({ x, y, len, i }: { x: number; y: number; len: number; i: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="lantern" style={{ '--i': i } as CSSProperties}>
        <path d={`M0 0V${len}`} stroke="#0f0a20" strokeWidth={2.5} />
        <g transform={`translate(0 ${len})`}>
          <circle cy={18} r={38} fill="url(#lantern-glow)" />
          <path d="M-8 4H8L12 10V28L8 34H-8L-12 28V10Z" fill="#ffd56b" />
          <path d="M0 28Q-7 20 0 11Q7 20 0 28Z" fill="#ff8a2b" />
          <path d="M-10 4H10L5 -4H-5ZM-10 34H10M-12 10V28M12 10V28M0 4V34" stroke="#0f0a20" strokeWidth={3} fill="#0f0a20" fillOpacity={0} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
}
