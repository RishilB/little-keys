/** Everything Rocket Ride says and shows, in order from the Sun. */

export type StopId = 'sun' | 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

/** A file in public/space, without its ending. */
export type SpacePicture =
  | StopId | 'moon' | 'io' | 'europa' | 'ganymede' | 'callisto' | 'titan' | 'enceladus' | 'titania' | 'triton'
  | 'phobos' | 'deimos'
  | 'earth-sea' | 'rover' | 'ice' | 'near-mercury' | 'near-venus' | 'near-jupiter';

/** How wide a picture is, counted in the planet's own width: glow and rings need room around it. */
export const ROOM: Partial<Record<SpacePicture, number>> = { sun: 2.1, saturn: 2.34, uranus: 2.05 };
export const roomOf = (picture: SpacePicture) => ROOM[picture] ?? 1.3;

export type MoonId =
  | 'moon' | 'phobos' | 'deimos' | 'io' | 'europa' | 'ganymede' | 'callisto' | 'titan' | 'enceladus' | 'titania' | 'triton';

export interface Moon {
  id: MoonId;
  name: string;
  /** Beside the biggest of them. */
  size: number;
  /** The first is what the youngest hear. */
  facts: Fact[];
}

/** One thing in a fact's picture. x and y are its middle, from 0 to 1; `size` is its height beside the picture's. */
export interface Thing {
  picture: SpacePicture;
  x: number;
  y: number;
  size: number;
}

export interface Fact {
  id: string;
  says: string;
  /** Things in space, or one picture that fills the frame. */
  shows: Thing[] | SpacePicture;
}

export interface Stop {
  id: StopId;
  name: string;
  /** What a tap or a rub does here. */
  play: string;
  moons: Moon[];
  facts: Fact[];
}

const at = (picture: SpacePicture, x: number, y: number, size: number): Thing => ({ picture, x, y, size });

export const STOPS: Stop[] = [
  {
    id: 'sun',
    name: 'The Sun',
    play: 'Tap the Sun to make it glow!',
    moons: [],
    facts: [
      { id: 'star', says: 'The Sun is a star!', shows: [at('sun', 0.5, 0.5, 0.72)] },
      { id: 'warm', says: 'The Sun gives us light and keeps us warm.', shows: [at('sun', 0.1, 0.5, 1), at('earth', 0.72, 0.5, 0.46)] },
      { id: 'big', says: 'The Sun is much, much bigger than all the planets.', shows: [at('sun', 0.1, 0.5, 2.1), at('jupiter', 0.7, 0.5, 0.21), at('earth', 0.86, 0.5, 0.06)] },
      { id: 'million', says: 'More than a million Earths would fit in the Sun!', shows: [at('sun', 0.24, 0.5, 1.3), at('earth', 0.82, 0.5, 0.05)] },
      { id: 'light', says: 'Sunlight takes eight minutes to reach us.', shows: [at('sun', 0.06, 0.5, 0.9), at('earth', 0.84, 0.5, 0.3)] },
      { id: 'eyes', says: 'Never look right at the Sun. It can hurt your eyes!', shows: [at('sun', 0.5, 0.5, 0.6)] },
    ],
  },
  {
    id: 'mercury',
    name: 'Mercury',
    play: 'Spin it round with your finger!',
    moons: [],
    facts: [
      { id: 'small', says: 'Mercury is the smallest planet.', shows: [at('mercury', 0.28, 0.5, 0.3), at('earth', 0.64, 0.5, 0.78)] },
      { id: 'near', says: 'It is the closest planet to the Sun.', shows: [at('sun', 0.12, 0.5, 1.3), at('mercury', 0.68, 0.5, 0.26)] },
      { id: 'craters', says: 'Mercury is covered in holes called craters.', shows: 'near-mercury' },
      { id: 'fast', says: 'Mercury zooms round the Sun faster than any planet!', shows: [at('sun', 0.3, 0.5, 0.5), at('mercury', 0.74, 0.34, 0.2)] },
      { id: 'year', says: 'On Mercury, a whole year is only 88 days long.', shows: [at('mercury', 0.5, 0.5, 0.8)] },
      { id: 'ice', says: 'There may be ice hiding in its deepest craters.', shows: [at('mercury', 0.4, 1.1, 1.8)] },
    ],
  },
  {
    id: 'venus',
    name: 'Venus',
    play: 'Rub the clouds away!',
    moons: [],
    facts: [
      { id: 'hot', says: 'Venus is the hottest planet.', shows: [at('venus', 0.5, 0.5, 0.8)] },
      { id: 'clouds', says: 'Thick clouds cover all of Venus.', shows: 'near-venus' },
      { id: 'slow', says: 'Venus spins very, very slowly.', shows: [at('venus', 0.3, 0.5, 0.56), at('venus', 0.7, 0.5, 0.56)] },
      { id: 'back', says: 'Venus spins the other way round from Earth!', shows: [at('venus', 0.3, 0.5, 0.62), at('earth', 0.7, 0.5, 0.64)] },
      { id: 'day', says: 'One spin of Venus takes longer than its whole year!', shows: [at('sun', 0.24, 0.5, 0.4), at('venus', 0.72, 0.5, 0.5)] },
      { id: 'volcanoes', says: 'Venus has more than a thousand volcanoes!', shows: [at('venus', 0.5, 1.2, 1.8)] },
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    play: 'Tap to turn day into night!',
    moons: [
      {
        id: 'moon', name: 'The Moon', size: 1,
        facts: [
          { id: 'ours', says: 'This is our Moon!', shows: [at('moon', 0.5, 0.5, 0.8)] },
          { id: 'walk', says: 'Twelve people have walked on the Moon!', shows: [at('moon', 0.5, 1.5, 2.2), at('earth', 0.8, 0.24, 0.24)] },
          { id: 'steps', says: "Astronauts' footprints are still on the Moon!", shows: [at('moon', 0.4, 1.2, 1.7)] },
          { id: 'side', says: 'We always see the same side of the Moon.', shows: [at('earth', 0.3, 0.5, 0.6), at('moon', 0.74, 0.5, 0.36)] },
        ],
      },
    ],
    facts: [
      { id: 'home', says: 'Earth is our home!', shows: [at('earth', 0.5, 0.5, 0.8)] },
      { id: 'sea', says: 'Most of Earth is covered in sea.', shows: [at('earth-sea', 0.5, 0.5, 0.8)] },
      { id: 'moon', says: 'One Moon goes round the Earth.', shows: [at('earth', 0.36, 0.5, 0.7), at('moon', 0.74, 0.36, 0.2)] },
      { id: 'life', says: 'Earth is the only place we know with living things.', shows: [at('earth', 0.4, 0.6, 1.5)] },
      { id: 'air', says: 'A blanket of air wraps all the way round Earth.', shows: [at('earth', 0.5, 1.4, 2.1)] },
      { id: 'spin', says: 'Earth spins once round every day. Night, then day!', shows: [at('sun', 0.08, 0.5, 0.5), at('earth', 0.68, 0.5, 0.66)] },
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    play: 'Tap to drive the robot car!',
    moons: [
      {
        id: 'phobos', name: 'Phobos', size: 0.7,
        facts: [
          { id: 'potato', says: 'Phobos is a little moon, shaped like a potato.', shows: [at('phobos', 0.5, 0.5, 0.9)] },
          { id: 'crater', says: 'A giant crater covers one end of Phobos.', shows: [at('phobos', 0.62, 0.62, 1.9)] },
          { id: 'fast', says: 'It races round Mars three times every day!', shows: [at('mars', 0.4, 0.5, 0.7), at('phobos', 0.78, 0.32, 0.2)] },
        ],
      },
      {
        id: 'deimos', name: 'Deimos', size: 0.5,
        facts: [
          { id: 'small', says: 'Deimos is even smaller than Phobos.', shows: [at('phobos', 0.34, 0.5, 0.62), at('deimos', 0.72, 0.5, 0.36)] },
          { id: 'dust', says: 'Deimos is lumpy and covered in thick dust.', shows: [at('deimos', 0.5, 0.5, 0.9)] },
          { id: 'slow', says: 'It takes 30 hours to go once round Mars.', shows: [at('mars', 0.36, 0.5, 0.6), at('deimos', 0.84, 0.3, 0.14)] },
        ],
      },
    ],
    facts: [
      { id: 'red', says: 'Mars is red because it is covered in rusty dust.', shows: [at('mars', 0.5, 0.5, 0.8)] },
      { id: 'rover', says: 'Robot cars drive about on Mars!', shows: [at('mars', 0.5, 1.72, 2.1), at('rover', 0.5, 0.42, 0.62)] },
      { id: 'moons', says: 'Mars has two tiny moons.', shows: [at('mars', 0.42, 0.5, 0.66), at('phobos', 0.72, 0.3, 0.16), at('deimos', 0.84, 0.64, 0.11)] },
      { id: 'volcano', says: 'The biggest volcano we know is on Mars!', shows: [at('mars', 0.5, 1.3, 1.9)] },
      { id: 'sunset', says: 'On Mars, the sunset is blue!', shows: [at('mars', 0.5, 1.6, 2.1)] },
      { id: 'flying', says: 'A little helicopter has flown on Mars!', shows: [at('mars', 0.3, 0.6, 1.4)] },
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    play: 'Tap to stir the giant storm!',
    moons: [
      {
        id: 'io', name: 'Io', size: 0.8,
        facts: [
          { id: 'volcanoes', says: 'Io is covered in volcanoes!', shows: [at('io', 0.5, 0.5, 0.8)] },
          { id: 'lava', says: 'Lava shoots many miles up into the sky on Io!', shows: [at('io', 0.5, 1.3, 1.8)] },
          { id: 'most', says: 'Nowhere else has so many volcanoes going off!', shows: [at('io', 0.32, 0.5, 0.66), at('jupiter', 0.86, 0.3, 0.5)] },
        ],
      },
      {
        id: 'europa', name: 'Europa', size: 0.7,
        facts: [
          { id: 'ice', says: 'Europa is covered in ice.', shows: [at('europa', 0.5, 0.5, 0.8)] },
          { id: 'sea', says: 'There may be a secret sea under the ice!', shows: [at('europa', 0.5, 1.2, 1.7)] },
          { id: 'cracks', says: 'Long cracks run all over its ice.', shows: [at('europa', 0.3, 0.5, 1.9)] },
        ],
      },
      {
        id: 'ganymede', name: 'Ganymede', size: 1,
        facts: [
          { id: 'biggest', says: 'Ganymede is the biggest moon of all.', shows: [at('ganymede', 0.5, 0.5, 0.8)] },
          { id: 'planet', says: 'Ganymede is even bigger than the planet Mercury!', shows: [at('ganymede', 0.3, 0.5, 0.74), at('mercury', 0.72, 0.5, 0.686)] },
          { id: 'sea', says: 'There may be a salty sea deep inside it.', shows: [at('ganymede', 0.5, 1.2, 1.7)] },
        ],
      },
      {
        id: 'callisto', name: 'Callisto', size: 0.95,
        facts: [
          { id: 'craters', says: 'Callisto is covered in craters.', shows: [at('callisto', 0.5, 0.5, 0.8)] },
          { id: 'most', says: 'It has more craters than anywhere else we know.', shows: [at('callisto', 0.34, 0.6, 1.9)] },
          { id: 'size', says: 'Callisto is nearly as big as the planet Mercury.', shows: [at('callisto', 0.3, 0.5, 0.72), at('mercury', 0.72, 0.5, 0.73)] },
        ],
      },
    ],
    facts: [
      { id: 'big', says: 'Jupiter is the biggest planet.', shows: [at('jupiter', 0.42, 0.5, 0.9), at('earth', 0.78, 0.5, 0.085)] },
      { id: 'storm', says: 'The big red spot is a giant storm!', shows: 'near-jupiter' },
      { id: 'moons', says: 'Jupiter has lots and lots of moons.', shows: [at('jupiter', 0.5, 0.5, 0.6), at('io', 0.16, 0.34, 0.14), at('europa', 0.28, 0.7, 0.12), at('ganymede', 0.72, 0.26, 0.17), at('callisto', 0.86, 0.66, 0.16)] },
      { id: 'eleven', says: 'Eleven Earths would fit in a row across Jupiter!', shows: [at('jupiter', 0.5, 0.5, 0.99), ...Array.from({ length: 11 }, (_, i) => at('earth', 0.5 + (i - 5) * 0.0335, 0.5, 0.082))] },
      { id: 'day', says: 'Jupiter spins so fast, its day is only ten hours!', shows: [at('jupiter', 0.5, 0.5, 0.84)] },
      { id: 'stripes', says: "Jupiter's stripes are clouds, blown by the wind.", shows: [at('jupiter', 0.4, 0.5, 2)] },
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    play: 'Tap to ring the rings!',
    moons: [
      {
        id: 'titan', name: 'Titan', size: 1,
        facts: [
          { id: 'biggest', says: "Titan is Saturn's biggest moon.", shows: [at('titan', 0.5, 0.5, 0.8)] },
          { id: 'lakes', says: 'Titan has rivers and lakes, but not of water!', shows: [at('titan', 0.5, 1.3, 1.9)] },
          { id: 'haze', says: 'Thick orange air hides the ground on Titan.', shows: [at('titan', 0.3, 0.5, 0.74), at('saturn', 0.78, 0.4, 0.3)] },
          { id: 'robot', says: 'A robot from Earth has landed on Titan!', shows: [at('earth', 0.16, 0.3, 0.2), at('titan', 0.7, 0.6, 0.9)] },
        ],
      },
      {
        id: 'enceladus', name: 'Enceladus', size: 0.62,
        facts: [
          { id: 'water', says: 'Enceladus is icy, and it squirts water into space!', shows: [at('enceladus', 0.5, 0.5, 0.8)] },
          { id: 'white', says: 'Enceladus shines bright white, like fresh snow.', shows: [at('enceladus', 0.34, 0.6, 1.8)] },
          { id: 'snow', says: 'Some of its water falls back down like snow!', shows: [at('enceladus', 0.5, 1.3, 1.9)] },
        ],
      },
    ],
    facts: [
      { id: 'rings', says: "Saturn's rings are made of ice and rock!", shows: 'ice' },
      { id: 'moons', says: 'Saturn has more moons than any other planet.', shows: [at('saturn', 0.5, 0.5, 0.5), at('titan', 0.14, 0.66, 0.18), at('enceladus', 0.24, 0.24, 0.09), at('moon', 0.8, 0.2, 0.1), at('callisto', 0.88, 0.74, 0.08)] },
      { id: 'gas', says: 'Saturn is made of gas. You could not stand on it!', shows: [at('saturn', 0.5, 0.5, 0.66)] },
      { id: 'float', says: 'Saturn is so light, it could float in a giant bath!', shows: [at('saturn', 0.5, 0.56, 0.56)] },
      { id: 'house', says: 'Some lumps in the rings are as big as a house!', shows: 'ice' },
      { id: 'cassini', says: 'A spacecraft flew round Saturn for 13 years!', shows: [at('saturn', 0.5, 0.5, 0.5), at('titan', 0.86, 0.3, 0.1)] },
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    play: 'Tap to tip it over!',
    moons: [
      {
        id: 'titania', name: 'Titania', size: 1,
        facts: [
          { id: 'biggest', says: 'Titania is the biggest moon of Uranus.', shows: [at('titania', 0.5, 0.5, 0.8)] },
          { id: 'fairy', says: 'Titania is named after a fairy queen!', shows: [at('titania', 0.32, 0.5, 0.66), at('uranus', 0.8, 0.4, 0.3)] },
          { id: 'valleys', says: 'Titania has giant valleys, hundreds of miles long.', shows: [at('titania', 0.4, 0.5, 1.9)] },
        ],
      },
    ],
    facts: [
      { id: 'side', says: 'Uranus spins lying on its side.', shows: [at('uranus', 0.5, 0.5, 0.5)] },
      { id: 'cold', says: 'Brrr! Uranus is freezing cold.', shows: [at('uranus', 0.66, 0.9, 1.3)] },
      { id: 'rings', says: 'Uranus has rings too, but they are hard to see.', shows: [at('uranus', 0.5, 0.5, 0.48)] },
      { id: 'smell', says: 'The clouds of Uranus smell of rotten eggs. Yuck!', shows: [at('uranus', 0.34, 0.8, 1.1)] },
      { id: 'visit', says: 'Only one spacecraft has ever flown to Uranus.', shows: [at('earth', 0.12, 0.3, 0.1), at('uranus', 0.72, 0.5, 0.48)] },
      { id: 'moons', says: 'Uranus has more than 25 moons!', shows: [at('uranus', 0.5, 0.5, 0.42), at('titania', 0.16, 0.4, 0.14), at('callisto', 0.28, 0.76, 0.08), at('titania', 0.8, 0.24, 0.09), at('moon', 0.88, 0.7, 0.07)] },
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    play: 'Tap to blow the wind!',
    moons: [
      {
        id: 'triton', name: 'Triton', size: 1,
        facts: [
          { id: 'biggest', says: "Triton is Neptune's biggest moon.", shows: [at('triton', 0.5, 0.5, 0.8)] },
          { id: 'back', says: 'Triton goes round Neptune the wrong way!', shows: [at('neptune', 0.42, 0.5, 0.66), at('triton', 0.8, 0.32, 0.2)] },
          { id: 'cold', says: 'Triton is one of the coldest places we know.', shows: [at('triton', 0.5, 1.2, 1.7)] },
        ],
      },
    ],
    facts: [
      { id: 'wind', says: 'Neptune is the windiest planet.', shows: [at('neptune', 0.5, 0.5, 0.8)] },
      { id: 'far', says: 'It is the planet furthest from the Sun.', shows: [at('sun', 0.08, 0.5, 0.16), at('neptune', 0.82, 0.5, 0.5)] },
      { id: 'year', says: 'Neptune takes 165 years to go once round the Sun!', shows: [at('sun', 0.3, 0.5, 0.34), at('neptune', 0.78, 0.38, 0.3)] },
      { id: 'light', says: 'Sunlight takes four hours to reach Neptune!', shows: [at('sun', 0.06, 0.5, 0.2), at('neptune', 0.8, 0.5, 0.6)] },
      { id: 'telescope', says: 'You need a telescope to see Neptune from Earth.', shows: [at('earth', 0.2, 0.9, 1), at('neptune', 0.84, 0.24, 0.1)] },
      { id: 'rings', says: 'Neptune has rings too, but they are very thin.', shows: [at('neptune', 0.5, 0.5, 0.7)] },
    ],
  },
];

export const stopOf = (id: StopId): Stop => STOPS.find((s) => s.id === id)!;
/** Where the rocket goes after this one; null at the last planet. */
export const nextStop = (id: StopId): StopId | null => STOPS[STOPS.findIndex((s) => s.id === id) + 1]?.id ?? null;

export interface Question {
  id: string;
  says: string;
  answer: StopId;
  /** Helps after a wrong tap. */
  hint: string;
  /** Would be a fair answer too, or nearly, so never beside the right one. */
  never: StopId[];
}

export const QUESTIONS: Question[] = [
  { id: 'rings', says: 'Who has the big rings?', answer: 'saturn', hint: 'Look for the big rings.', never: ['uranus'] },
  { id: 'home', says: 'Where do we live?', answer: 'earth', hint: 'Look for the blue sea and green land.', never: [] },
  { id: 'star', says: 'Which one is a star?', answer: 'sun', hint: 'It is hot and bright.', never: [] },
  { id: 'big', says: 'Which planet is the biggest?', answer: 'jupiter', hint: 'Look for the stripes.', never: ['sun', 'saturn'] },
  { id: 'spot', says: 'Who has a giant red storm?', answer: 'jupiter', hint: 'Look for the red spot.', never: ['mars', 'sun'] },
  { id: 'dust', says: 'Which planet is covered in red dust?', answer: 'mars', hint: 'Look for the rusty red one.', never: ['sun', 'venus', 'jupiter'] },
  { id: 'small', says: 'Which planet is the smallest?', answer: 'mercury', hint: 'Look for the grey one with craters.', never: ['sun', 'mars'] },
  { id: 'near', says: 'Which planet is closest to the Sun?', answer: 'mercury', hint: 'Look for the grey one with craters.', never: ['sun', 'venus'] },
  { id: 'hot', says: 'Which planet is the hottest?', answer: 'venus', hint: 'Look for the yellow clouds.', never: ['sun', 'mercury'] },
  { id: 'side', says: 'Who spins lying on their side?', answer: 'uranus', hint: 'Look for the pale blue one.', never: ['neptune'] },
  { id: 'wind', says: 'Which planet is the windiest?', answer: 'neptune', hint: 'Look for the deep blue one.', never: ['uranus', 'sun', 'saturn', 'jupiter'] },
];

export interface Asked extends Question {
  choices: StopId[];
}

/** A question about somewhere the child has just been, with two other places to choose from. */
export function askAbout(been: StopId[], already: string[], random: () => number = Math.random): Asked | null {
  const pick = <T,>(from: T[]) => from[Math.floor(random() * from.length)];
  const about = QUESTIONS.filter((q) => been.includes(q.answer));
  const fresh = about.filter((q) => !already.includes(q.id));
  const question = pick(fresh.length ? fresh : about);
  if (!question) return null;
  const others = STOPS.map((s) => s.id).filter((id) => id !== question.answer && !question.never.includes(id));
  const choices: StopId[] = [question.answer];
  while (choices.length < 3) choices.push(...others.splice(Math.floor(random() * others.length), 1));
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { ...question, choices };
}

/** A question comes after this many stops. */
export const ASK_EVERY = 3;
