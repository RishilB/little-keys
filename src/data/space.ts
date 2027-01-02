/** Everything Rocket Ride says and shows, in order from the Sun. */

export type StopId = 'sun' | 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

/** A file in public/space, without its ending. */
export type SpacePicture =
  | StopId | 'moon' | 'io' | 'europa' | 'ganymede' | 'callisto' | 'titan' | 'enceladus' | 'triton'
  | 'earth-sea' | 'rover' | 'ice' | 'near-mercury' | 'near-venus' | 'near-jupiter';

/** How wide a picture is, counted in the planet's own width: glow and rings need room around it. */
export const ROOM: Partial<Record<SpacePicture, number>> = { sun: 2.1, saturn: 2.34, uranus: 2.05 };
export const roomOf = (picture: SpacePicture) => ROOM[picture] ?? 1.3;

export type MoonId =
  | 'moon' | 'phobos' | 'deimos' | 'io' | 'europa' | 'ganymede' | 'callisto' | 'titan' | 'enceladus' | 'titania' | 'triton';

export interface Moon {
  id: MoonId;
  name: string;
  picture: SpacePicture;
  /** Beside the biggest of them. */
  size: number;
  says: string;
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
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    play: 'Tap to turn day into night!',
    moons: [{ id: 'moon', name: 'The Moon', picture: 'moon', size: 1, says: 'This is our Moon!' }],
    facts: [
      { id: 'home', says: 'Earth is our home!', shows: [at('earth', 0.5, 0.5, 0.8)] },
      { id: 'sea', says: 'Most of Earth is covered in sea.', shows: [at('earth-sea', 0.5, 0.5, 0.8)] },
      { id: 'moon', says: 'One Moon goes round the Earth.', shows: [at('earth', 0.36, 0.5, 0.7), at('moon', 0.74, 0.36, 0.2)] },
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    play: 'Tap to drive the robot car!',
    moons: [
      { id: 'phobos', name: 'Phobos', picture: 'moon', size: 0.7, says: 'Phobos is a little moon, shaped like a potato.' },
      { id: 'deimos', name: 'Deimos', picture: 'moon', size: 0.5, says: 'Deimos is even smaller.' },
    ],
    facts: [
      { id: 'red', says: 'Mars is red because it is covered in rusty dust.', shows: [at('mars', 0.5, 0.5, 0.8)] },
      { id: 'rover', says: 'Robot cars drive about on Mars!', shows: [at('mars', 0.5, 1.72, 2.1), at('rover', 0.5, 0.42, 0.62)] },
      { id: 'moons', says: 'Mars has two tiny moons.', shows: [at('mars', 0.42, 0.5, 0.66), at('moon', 0.72, 0.3, 0.12), at('moon', 0.84, 0.64, 0.08)] },
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    play: 'Tap to stir the giant storm!',
    moons: [
      { id: 'io', name: 'Io', picture: 'io', size: 0.8, says: 'Io is covered in volcanoes!' },
      { id: 'europa', name: 'Europa', picture: 'europa', size: 0.7, says: 'Europa is covered in ice.' },
      { id: 'ganymede', name: 'Ganymede', picture: 'ganymede', size: 1, says: 'Ganymede is the biggest moon of all.' },
      { id: 'callisto', name: 'Callisto', picture: 'callisto', size: 0.95, says: 'Callisto is covered in craters.' },
    ],
    facts: [
      { id: 'big', says: 'Jupiter is the biggest planet.', shows: [at('jupiter', 0.42, 0.5, 0.9), at('earth', 0.78, 0.5, 0.085)] },
      { id: 'storm', says: 'The big red spot is a giant storm!', shows: 'near-jupiter' },
      { id: 'moons', says: 'Jupiter has lots and lots of moons.', shows: [at('jupiter', 0.5, 0.5, 0.6), at('io', 0.16, 0.34, 0.14), at('europa', 0.28, 0.7, 0.12), at('ganymede', 0.72, 0.26, 0.17), at('callisto', 0.86, 0.66, 0.16)] },
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    play: 'Tap to ring the rings!',
    moons: [
      { id: 'titan', name: 'Titan', picture: 'titan', size: 1, says: "Titan is Saturn's biggest moon." },
      { id: 'enceladus', name: 'Enceladus', picture: 'enceladus', size: 0.62, says: 'Enceladus is icy, and it squirts water into space!' },
    ],
    facts: [
      { id: 'rings', says: "Saturn's rings are made of ice and rock!", shows: 'ice' },
      { id: 'moons', says: 'Saturn has more moons than any other planet.', shows: [at('saturn', 0.5, 0.5, 0.5), at('titan', 0.14, 0.66, 0.18), at('enceladus', 0.24, 0.24, 0.09), at('moon', 0.8, 0.2, 0.1), at('callisto', 0.88, 0.74, 0.08)] },
      { id: 'gas', says: 'Saturn is made of gas. You could not stand on it!', shows: [at('saturn', 0.5, 0.5, 0.66)] },
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    play: 'Tap to tip it over!',
    moons: [{ id: 'titania', name: 'Titania', picture: 'callisto', size: 1, says: 'Titania is the biggest moon of Uranus.' }],
    facts: [
      { id: 'side', says: 'Uranus spins lying on its side.', shows: [at('uranus', 0.5, 0.5, 0.5)] },
      { id: 'cold', says: 'Brrr! Uranus is freezing cold.', shows: [at('uranus', 0.66, 0.9, 1.3)] },
      { id: 'rings', says: 'Uranus has rings too, but they are hard to see.', shows: [at('uranus', 0.5, 0.5, 0.48)] },
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    play: 'Tap to blow the wind!',
    moons: [{ id: 'triton', name: 'Triton', picture: 'triton', size: 1, says: "Triton is Neptune's biggest moon." }],
    facts: [
      { id: 'wind', says: 'Neptune is the windiest planet.', shows: [at('neptune', 0.5, 0.5, 0.8)] },
      { id: 'far', says: 'It is the planet furthest from the Sun.', shows: [at('sun', 0.08, 0.5, 0.16), at('neptune', 0.82, 0.5, 0.5)] },
      { id: 'year', says: 'Neptune takes 165 years to go once round the Sun!', shows: [at('sun', 0.3, 0.5, 0.34), at('neptune', 0.78, 0.38, 0.3)] },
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
