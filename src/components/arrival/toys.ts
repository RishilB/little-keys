import { Clay, chain, mul, move, size, turnX, turnY, turnZ, type Mat } from './clay';

/** Everything that stands on the planet or flies around it. Each stands at 0, 0, 0 and points up. */

const LEAF = ['#4fc36b', '#7ad35f', '#37ad78'];

const roundTree = (leaf: number) =>
  new Clay()
    .post(0.032, 0.024, 0.16, size(1), { color: '#a86a45', foot: 0.5 })
    .ball(chain(move(0, 0.225, 0), size(0.115, 0.11, 0.115)), { color: LEAF[leaf], foot: 0.45 })
    .ball(chain(move(-0.07, 0.185, 0.03), size(0.07)), { color: LEAF[leaf], foot: 0.45 }, 16)
    .ball(chain(move(0.07, 0.2, 0.025), size(0.075)), { color: LEAF[leaf], foot: 0.45 }, 16);

const pine = (leaf: number) =>
  new Clay()
    .post(0.026, 0.022, 0.09, size(1), { color: '#9c6140', foot: 0.5 })
    .post(0.105, 0.03, 0.14, move(0, 0.065, 0), { color: LEAF[leaf], foot: 0.5 })
    .post(0.085, 0.022, 0.13, move(0, 0.145, 0), { color: LEAF[leaf], foot: 0.5 })
    .post(0.062, 0.012, 0.13, move(0, 0.22, 0), { color: LEAF[leaf], foot: 0.4 });

const house = () =>
  new Clay()
    .box([0.1, 0.085, 0.085], 0.022, move(0, 0.08, 0), { color: '#fff3dc', foot: 0.3 })
    .post(0.155, 0.012, 0.13, chain(move(0, 0.148, 0), turnY(Math.PI / 4), size(1, 1, 1)), { color: '#ff7a6b', foot: 0.25 }, 4)
    .box([0.02, 0.05, 0.02], 0.008, move(0.055, 0.24, -0.01), { color: '#ffd9b8', foot: 0.2 })
    .box([0.026, 0.045, 0.01], 0.01, move(-0.035, 0.05, 0.084), { color: '#5b8def' })
    .box([0.024, 0.024, 0.01], 0.009, move(0.045, 0.09, 0.084), { color: '#ffd766', glow: true });

const tower = (clay: Clay, x: number, z: number, wide: number, tall: number, roof: string) =>
  clay
    .post(wide, wide * 0.92, tall, move(x, 0, z), { color: '#f3e6ff', foot: 0.35 })
    .post(wide * 1.36, 0.006, wide * 2.5, move(x, tall - 0.012, z), { color: roof, foot: 0.3 })
    .ball(chain(move(x, tall * 0.68, z + wide * 0.93), size(wide * 0.24, wide * 0.34, 0.01)), { color: '#ffd766', glow: true }, 12);

const castle = () => {
  const clay = new Clay().box([0.14, 0.085, 0.08], 0.018, move(0, 0.08, 0), { color: '#e9d8ff', foot: 0.35 });
  tower(clay, 0, -0.01, 0.068, 0.3, '#8f7bff');
  tower(clay, -0.14, 0.01, 0.052, 0.21, '#ff8fb8');
  tower(clay, 0.14, 0.01, 0.052, 0.19, '#ff8fb8');
  return clay
    .ball(chain(move(0, 0.045, 0.078), size(0.036, 0.062, 0.014)), { color: '#8a5a3c' }, 14)
    .post(0.005, 0.005, 0.1, move(0, 0.44, -0.01), { color: '#fff3dc' }, 8)
    .box([0.034, 0.02, 0.004], 0.003, move(0.036, 0.52, -0.01), { color: '#ffcf4d' });
};

const blocks = () =>
  new Clay()
    .box([0.072, 0.072, 0.072], 0.016, chain(move(-0.08, 0.07, 0), turnY(0.16)), { color: '#ff8a5c', foot: 0.25 }, 0)
    .box([0.072, 0.072, 0.072], 0.016, chain(move(0.082, 0.07, 0.01), turnY(-0.14)), { color: '#4db6f5', foot: 0.25 }, 1)
    .box([0.072, 0.072, 0.072], 0.016, chain(move(0.004, 0.212, 0.005), turnZ(0.06), turnY(0.05)), { color: '#ffc93c', foot: 0.25 }, 2);

const mushroom = () =>
  new Clay()
    .post(0.03, 0.022, 0.07, size(1), { color: '#fff3dc', foot: 0.35 })
    .ball(chain(move(0, 0.07, 0), size(0.072, 0.055, 0.072)), { color: '#ff6f7d', foot: 0.3 }, 18)
    .ball(chain(move(0.02, 0.112, 0.036), size(0.013)), { color: '#ffffff' }, 10)
    .ball(chain(move(-0.03, 0.1, 0.035), size(0.011)), { color: '#ffffff' }, 10);

const flower = (petal: string) => {
  const clay = new Clay().post(0.007, 0.006, 0.07, size(1), { color: '#3f9d5b' }, 8);
  for (let i = 0; i < 5; i++) clay.ball(chain(move(0, 0.078, 0), turnX(0.5), turnY((i / 5) * Math.PI * 2), move(0.024, 0, 0), size(0.02, 0.01, 0.017)), { color: petal }, 10);
  return clay.ball(chain(move(0, 0.084, 0.004), size(0.014)), { color: '#ffd24d' }, 10);
};

const cloud = () =>
  new Clay()
    .ball(size(0.15, 0.115, 0.11), { color: '#ffffff', foot: 0.3 })
    .ball(chain(move(-0.14, -0.025, 0), size(0.1, 0.08, 0.08)), { color: '#ffffff', foot: 0.3 })
    .ball(chain(move(0.145, -0.02, 0.01), size(0.11, 0.085, 0.085)), { color: '#ffffff', foot: 0.3 })
    .ball(chain(move(0.06, 0.06, -0.01), size(0.1, 0.09, 0.09)), { color: '#ffffff', foot: 0.3 });

/** Flies nose first along +y. */
const rocket = () => {
  const clay = new Clay()
    .turned([[0, -0.1], [0.045, -0.1], [0.066, -0.06], [0.076, 0], [0.07, 0.07], [0.05, 0.125]], size(1), { color: '#ffffff' })
    .turned([[0.052, 0.12], [0.036, 0.165], [0.016, 0.198], [0, 0.208]], size(1), { color: '#ff6b6b' })
    .ball(chain(move(0, 0.045, 0.062), size(0.033, 0.033, 0.018)), { color: '#ffcf4d' }, 16)
    .ball(chain(move(0, 0.045, 0.07), size(0.024, 0.024, 0.016)), { color: '#5cc4ff' }, 16)
    .turned([[0, -0.1], [0.024, -0.118], [0.03, -0.145], [0.014, -0.2], [0, -0.235]].reverse() as [number, number][], size(1), { color: '#ffb02e', glow: true }, 14);
  for (let i = 0; i < 3; i++) clay.ball(chain(turnY((i / 3) * Math.PI * 2 + 0.5), move(0.078, -0.082, 0), turnZ(0.45), size(0.022, 0.062, 0.012)), { color: '#ff6b6b' }, 12);
  return clay;
};

/** Hot-air balloon. */
const balloon = () => {
  const clay = new Clay();
  const stripes = ['#ff7f9f', '#fff1d6'];
  for (let i = 0; i < 2; i++) {
    clay.ball(chain(turnY(i * 0.4), size(0.145 + i * 0.0006, 0.165, 0.145 - i * 0.022)), { color: stripes[i], foot: 0.25 });
  }
  return clay
    .post(0.05, 0.085, 0.05, move(0, -0.185, 0), { color: '#ff7f9f', foot: 0.2 })
    .box([0.04, 0.03, 0.04], 0.012, move(0, -0.255, 0), { color: '#b9794c', foot: 0.3 })
    .post(0.004, 0.004, 0.07, move(-0.03, -0.24, 0.02), { color: '#7a5a48' }, 6)
    .post(0.004, 0.004, 0.07, move(0.03, -0.24, 0.02), { color: '#7a5a48' }, 6);
};

export interface Toy {
  clay: Clay;
  /** Stands here, on a planet of radius 1. */
  place: Mat;
  /** When it pops up, from 0 to 1. */
  born: number;
}

const DEG = Math.PI / 180;
/** `round` is clockwise from the top as we see it, `near` is tipped towards us. */
const stand = (round: number, near: number, scale = 1, turn = 0): Mat =>
  chain(turnZ(-round * DEG), turnX(near * DEG), move(0, 0.985, 0), turnY(turn), size(scale));

/** The sun comes from the left, so that side wakes first. */
const STANDING: [Clay, round: number, near: number, scale: number, turn?: number][] = [
  [castle(), 5, 4, 1.28],
  [house(), -36, 15, 1.35, 0.25],
  [blocks(), 39, 17, 1.25],
  [roundTree(0), -19, 8, 1.25],
  [pine(2), -53, 4, 1.35],
  [roundTree(1), -64, 16, 1.15],
  [pine(0), -78, 0, 1.15],
  [roundTree(2), 22, -4, 1.3],
  [pine(2), 57, 6, 1.4],
  [roundTree(0), 69, 14, 1.2],
  [pine(1), 82, 0, 1.1],
  [mushroom(), -48, 27, 1.2],
  [mushroom(), 54, 30, 1],
  [flower('#ff9ecb'), -24, 24, 1.3],
  [flower('#ffffff'), 24, 25, 1.25],
  [flower('#ffb36b'), 70, 33, 1.2],
  [flower('#c7a6ff'), -63, 36, 1.2],
  [roundTree(1), -104, 8, 1],
  [pine(0), 106, 10, 1],
  [roundTree(2), 132, 14, 1],
  [pine(2), -136, 12, 1.05],
  [roundTree(0), 176, 10, 1.05],
];

export const TOYS: Toy[] = STANDING.map(([clay, round, near, scale, turn]) => ({
  clay,
  place: stand(round, near, scale, turn),
  born: Math.min(1, Math.max(0, (round + 80) / 190 + (near % 5) * 0.012)),
}));

/** Where the ground should look a little darker, because something stands there. */
export const FEET: number[] = TOYS.slice(0, 16).flatMap(({ place }) => [place[12], place[13], place[14], Math.hypot(place[0], place[1], place[2]) * 0.13]);

export const CLOUD = cloud();
export const ROCKET = rocket();
export const BALLOON = balloon();
export const PUFF = new Clay().ball(size(1), { color: '#ffffff' }, 14);
export const RING = new Clay().hoop(1.5, 0.105, 0.032, size(1), { color: '#ffc23f' });
export const GLOBE = new Clay().ball(size(1), { color: '#3fc9c0' }, 72);
export { mul };
