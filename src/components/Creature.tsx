import { memo, useId } from 'react';
import { creatureInfo, type CreatureId } from '../data/creatures';
import { Thing } from './alphabet/Things';
import { Bird, Frog } from './creature/Birds';
import { Fish } from './creature/Fish';
import { Mammal } from './creature/Mammals';
import './creature/creature.css';

/** The drawing alone, for placing in another picture. */
export function CreatureArt({ id }: { id: CreatureId }) {
  switch (id) {
    case 'frog':
      return <Frog />;
    case 'fish':
      return <Fish />;
    case 'whale':
      return <Thing id="whale" />;
    case 'duck':
    case 'rooster':
    case 'chick':
    case 'penguin':
    case 'parrot':
    case 'owl':
    case 'crow':
      return <Bird id={id} />;
    default:
      return <Mammal id={id} />;
  }
}

/** The whole creature, facing right. CSS moves its joints; `--mouth` (0..1) opens the mouth. */
export const Creature = memo(function Creature({ id }: { id: CreatureId }) {
  return (
    <svg viewBox="0 0 400 300" className={`creature creature-${id}`} aria-hidden="true">
      <CreatureArt id={id} />
    </svg>
  );
});

/** The square around each creature's head: x, y and size. */
const PORTRAIT: Record<CreatureId, [number, number, number]> = {
  lion: [208, 44, 172],
  dog: [232, 56, 140],
  cat: [230, 60, 124],
  cow: [240, 34, 140],
  sheep: [230, 72, 122],
  pig: [234, 78, 134],
  goat: [226, 50, 140],
  horse: [230, 10, 150],
  elephant: [204, 30, 186],
  zebra: [230, 20, 150],
  frog: [96, 96, 240],
  fish: [186, 72, 154],
  whale: [196, 88, 176],
  duck: [214, 74, 146],
  rooster: [196, 20, 140],
  chick: [180, 98, 132],
  owl: [224, 72, 118],
  parrot: [226, 92, 118],
  crow: [226, 82, 126],
  penguin: [162, 42, 146],
};

/** A small round picture with a white cut-out edge, like a paper sticker. */
export const Sticker = memo(function Sticker({ id }: { id: CreatureId }) {
  const clip = useId().replace(/:/g, '');
  const [x, y, size] = PORTRAIT[id];
  return (
    <svg viewBox="0 0 100 100" className="sticker-art" aria-hidden="true">
      <clipPath id={clip}>
        <circle cx={50} cy={50} r={44} />
      </clipPath>
      <circle cx={50} cy={50} r={50} fill="#fff" />
      <circle cx={50} cy={50} r={44} fill={creatureInfo(id).bg} />
      <g clipPath={`url(#${clip})`}>
        <svg x={6} y={6} width={88} height={88} viewBox={`${x} ${y} ${size} ${size}`}>
          <CreatureArt id={id} />
        </svg>
      </g>
    </svg>
  );
});
