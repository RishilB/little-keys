import type { CountThingId } from '../../data/numbers';
import { EmptyNest, Thing } from '../alphabet/Things';
import { Fish } from '../creature/Fish';

const STAR = Array.from({ length: 10 }, (_, i) => {
  const a = (i * 36 - 90) * (Math.PI / 180);
  const r = i % 2 ? 48 : 100;
  return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join('') + 'Z';

const Star = () => (
  <g transform="translate(200 156)">
    <circle className="star-glow" r={116} fill="#ffe58a" opacity={0.16} />
    <path d={STAR} transform="translate(-2 0)" fill="#ffd23f" stroke="#ffd23f" strokeWidth={26} strokeLinejoin="round" />
    <path d="M0 -100L28 -39L0 0ZM95 -31L46 15L0 0ZM59 81L0 48L0 0ZM-59 81L-46 15L0 0ZM-95 -31L-28 -39L0 0Z" fill="#ffb52e" opacity={0.55} />
    <path d="M-50 -34L-20 -44L-6 -72" stroke="#fff" strokeOpacity={0.7} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx={-20} cy={4} r={7} fill="#5b3413" />
    <circle cx={20} cy={4} r={7} fill="#5b3413" />
    <path d="M-16 24Q0 40 16 24" stroke="#5b3413" strokeWidth={6} strokeLinecap="round" fill="none" />
  </g>
);

export function CountThing({ id, n }: { id: CountThingId; n: number }) {
  if (id === 'fish') return <Fish n={n} />;
  if (id === 'star') return <Star />;
  if (id === 'emptynest') return <EmptyNest />;
  return <Thing id={id} />;
}
