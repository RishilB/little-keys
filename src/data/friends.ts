import { AVATARS, MAX_FRIENDS, type AvatarId } from './avatars';
import type { ThemeId } from './themes';

/** The characters that float around a child's screens. Which ones there are to choose from depends on the theme. */

const ANIMALS = AVATARS.map((a) => a.id);

/** Everyone who isn't also an avatar: name, and the colour behind them. */
export const CHARACTERS = {
  butterfly: ['Butterfly', '#FDE3F0'],
  bee: ['Bee', '#E3F4D7'],
  ladybird: ['Ladybird', '#DDF3E4'],
  snail: ['Snail', '#FFF0C9'],

  fish: ['Fish', '#CDEBFA'],
  octopus: ['Octopus', '#D3F0EA'],
  crab: ['Crab', '#FFF0C9'],
  whale: ['Whale', '#DDF1FB'],
  turtle: ['Turtle', '#CDEBFA'],
  jellyfish: ['Jellyfish', '#CFE0FA'],
  starfish: ['Starfish', '#CBEDF0'],
  puffer: ['Pufferfish', '#D3E6FB'],

  ghost: ['Ghost', '#8F6AD4'],
  pumpkin: ['Pumpkin', '#D9C6F5'],
  bat: ['Bat', '#FFD08A'],
  blackcat: ['Black cat', '#FFB87A'],
  spider: ['Spider', '#CDEBB0'],
  monster: ['Monster', '#F9C6DD'],
  witch: ['Little witch', '#FFD9A0'],
  mummy: ['Mummy', '#A98BE0'],

  astronaut: ['Astronaut', '#7C8CE8'],
  alien: ['Alien', '#D9CCFF'],
  rocket: ['Rocket', '#FFE3A8'],
  robot: ['Robot', '#FFD0D9'],
  planet: ['Planet', '#4A56B8'],
  star: ['Star', '#6A5BC8'],
  moon: ['Moon', '#3F4A9E'],
  ufo: ['Flying saucer', '#C4F0DD'],

  trex: ['T. rex', '#FFE3B0'],
  longneck: ['Long-neck', '#CFEBFA'],
  triceratops: ['Triceratops', '#E2F2C6'],
  stegosaurus: ['Stegosaurus', '#FFD9C4'],
  pterodactyl: ['Pterodactyl', '#CDEBF5'],
  babydino: ['Baby dino', '#E6DBFA'],

  lollipop: ['Lollipop', '#D2F5EA'],
  cupcake: ['Cupcake', '#FFF0B8'],
  donut: ['Doughnut', '#CDEBFA'],
  icecream: ['Ice cream', '#D9F2C9'],
  sweet: ['Sweet', '#FFD9EA'],
  cookie: ['Cookie', '#FBDDE6'],
  gummy: ['Gummy bear', '#FFE7B8'],

  unicorn: ['Unicorn', '#E4DAFF'],
  rainbow: ['Rainbow', '#CFE9FF'],
  cloud: ['Cloud', '#A9D6FA'],
  sun: ['Sun', '#CDEBFA'],
  heart: ['Heart', '#FFF0B8'],
  balloon: ['Hot-air balloon', '#D9F3FF'],

  snowman: ['Snowman', '#A9D6EE'],
  polarbear: ['Polar bear', '#9CCBE8'],
  seal: ['Seal', '#DDEBFA'],
  reindeer: ['Reindeer', '#DDF1E4'],
  snowflake: ['Snowflake', '#5FA8D0'],
} satisfies Record<string, [string, string]>;

export type CharacterId = keyof typeof CHARACTERS;
export type FriendId = AvatarId | CharacterId;

export const THEME_FRIENDS: Record<ThemeId, FriendId[]> = {
  sunshine: ANIMALS,
  blossom: ['butterfly', 'bee', 'ladybird', 'snail', ...ANIMALS],
  ocean: ['fish', 'octopus', 'crab', 'whale', 'turtle', 'jellyfish', 'starfish', 'puffer'],
  spooky: ['ghost', 'pumpkin', 'bat', 'blackcat', 'spider', 'monster', 'witch', 'mummy'],
  space: ['astronaut', 'alien', 'rocket', 'robot', 'planet', 'star', 'moon', 'ufo'],
  dino: ['trex', 'longneck', 'triceratops', 'stegosaurus', 'pterodactyl', 'babydino'],
  candy: ['lollipop', 'cupcake', 'donut', 'icecream', 'sweet', 'cookie', 'gummy'],
  rainbow: ['unicorn', 'rainbow', 'cloud', 'sun', 'star', 'heart', 'balloon', 'butterfly'],
  snowy: ['snowman', 'penguin', 'polarbear', 'seal', 'reindeer', 'snowflake', 'bunny'],
};

export const friendLabel = (id: FriendId): string => (id in CHARACTERS ? CHARACTERS[id as CharacterId][0] : AVATARS.find((a) => a.id === id)!.label);

/** The same number of friends, all from this theme: any that don't belong give way to ones that do. */
export function friendsFor(theme: ThemeId, friends: readonly unknown[]): FriendId[] {
  const set = THEME_FRIENDS[theme];
  const known = [...new Set(friends)].filter((f) => Object.values(THEME_FRIENDS).some((all) => all.includes(f as FriendId))) as FriendId[];
  const chosen = known.slice(0, MAX_FRIENDS);
  const spare = set.filter((f) => !chosen.includes(f));
  return chosen.map((f) => (set.includes(f) ? f : spare.shift()!));
}
