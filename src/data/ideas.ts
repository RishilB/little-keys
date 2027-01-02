import type { Week } from '../lib/diary';
import type { ActivityId } from './activities';
import { CREATURES } from './creatures';

/** Something small to do together away from the screen, started by what a child likes here. */

const LETTERS: Record<string, string> = {
  A: 'Cut an apple across the middle and show them the star inside.',
  B: 'Roll a ball back and forth, and say “B, b, ball” each time.',
  C: 'Look for cats on your next walk.',
  D: 'Look for dogs on your next walk, and count them.',
  E: 'Swing one arm like an elephant’s trunk and stomp around the room.',
  F: 'Jump across the room like frogs.',
  G: 'Find three green things at home.',
  H: 'Gallop like horses to the front door and back.',
  I: 'Pretend to run an ice cream shop, and take each other’s orders.',
  J: 'See how high you can both jump.',
  K: 'Blow each other kisses, and catch them.',
  L: 'Take turns to roar like a lion, first loudly, then in a whisper.',
  M: 'Look for the moon together before bed.',
  N: 'Build a nest from cushions, and sit in it with a book.',
  O: 'Look for round things, like a letter O.',
  P: 'Draw a big letter P together, and turn it into a picture.',
  Q: 'Play queens: walk slowly and wave to everyone.',
  R: 'Tap your fingers on the table like rain, softly and then faster.',
  S: 'Draw a sun together, with as many rays as you like.',
  T: 'Line up chairs or cushions to make a train.',
  U: 'Look for umbrellas on your next rainy walk.',
  V: 'Look for vans on your next walk. What colour are they?',
  W: 'Wave to everyone you meet on your next walk.',
  X: 'Give each other an X: a big kiss.',
  Y: 'Find three yellow things at home.',
  Z: 'Pretend to sleep: “zzz”. Who can stay still the longest?',
};

const NUMBERS = [
  'Count down together from five to zero, then jump.',
  'Find one thing at home that is bigger than you both.',
  'Find pairs of socks together: two and two.',
  'Do three claps, three stamps and three jumps.',
  'Count the legs on a chair. What else has four?',
  'Count the fingers on one hand, tickling each one.',
  'Build a tower from six things.',
  'Name the seven days of the week, with a step for each.',
  'Share out eight of something between you.',
  'Count nine steps on your next walk, then turn around.',
];

const GAMES: Record<ActivityId, string> = {
  find: 'Look for letters on signs and packets when you are out.',
  playground: 'Make letters with your fingers in flour or sand.',
  animals: 'Take turns to make an animal’s sound, and guess who it is.',
  wizards: 'Stir a pretend potion in a bowl. What goes in it?',
  band: 'Make a band with wooden spoons and pots.',
  rocket: 'Look for the Moon together tonight. What shape is it?',
  bedtime: 'Tuck in a cuddly toy together tonight, and brush its teeth.',
};

export interface Idea {
  why: string;
  idea: string;
}

/** The best ones first. Empty until the child has played. */
export function ideasFor(name: string, week: Week): Idea[] {
  const ideas: Idea[] = [];
  const game = week.games[0];
  const creature = CREATURES.find((c) => c.id === week.creature)?.label.toLowerCase();
  if (week.letter) ideas.push({ why: `${name} keeps pressing ${week.letter}.`, idea: LETTERS[week.letter] });
  if (creature) ideas.push({ why: `${name} likes the ${creature}.`, idea: `Ask ${name} to show you how a ${creature} moves. Then do it together.`.replace('a elephant', 'an elephant').replace('a owl', 'an owl') });
  if (week.number) ideas.push({ why: `${name} keeps pressing ${week.number}.`, idea: NUMBERS[Number(week.number)] });
  if (game) ideas.push({ why: `${name} enjoys ${game.name}.`, idea: GAMES[game.id] });
  return ideas;
}
