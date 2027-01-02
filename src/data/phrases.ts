import type { FamilySlot } from '../lib/familyVoice';
import { CONTENT_SETS, type ContentSet, type LearningItem } from './characters';
import { LETTER_WORDS, type LetterWord } from './alphabet';
import { NUMBER_SCENES, type NumberScene } from './numbers';
import { INGREDIENTS, MISHAPS, SPELLS, SURPRISES, TURN_SAYS, WIZARDS, wizardsOf, type Spell, type WizardInfo } from './wizards';
import { ASKS, DREAMS } from './bedtime';
import { SLEEPERS, type SleeperId } from './buddies';
import { QUESTIONS, STOPS, type Fact, type Moon, type Question, type Stop } from './space';
import { CREATURES, type CreatureInfo } from './creatures';

/**
 * All narration lives here so wording stays short, gentle and consistent.
 *
 * Each spoken sentence is a `Line` with a stable `id`. The recorded voice plays
 * the clip `<id>.mp3`; the device voice reads `text`. `clip` is the wording that
 * gets recorded when it differs from `text` (recordings can't say the child's
 * name). In `clip`, [[X]] marks a character to be spelled out by the recorder.
 */
export interface Line {
  id: string;
  text: string;
  clip?: string;
  /** The family's own recording of this, if there is one, is played instead. */
  own?: FamilySlot;
}

/** Labels shown on screen with the matching spoken praise. */
export const PRAISE = ['Good job!', 'Yay!', 'Well done!'];
const TRY_AGAIN = ["Let's try again.", 'Try again.'];
const PROMPTS = [
  (noun: string, said: string) => `Can you find the ${noun} ${said}?`,
  (noun: string, said: string) => `Press the ${noun} ${said}.`,
  (noun: string, said: string) => `Where is the ${noun} ${said}?`,
];

export const labels = { tryAgain: 'Try again!' };

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

/** How the recording should say a character: letters spelled, numbers as words. */
function clipName(set: ContentSet, item: LearningItem): string {
  return set.id === 'letters' ? `[[${item.char}]]` : item.spoken;
}

function setFor(item: LearningItem): ContentSet {
  return /\d/.test(item.char) ? CONTENT_SETS.numbers : CONTENT_SETS.letters;
}

function promptLine(set: ContentSet, item: LearningItem, variant: number): Line {
  const make = PROMPTS[variant];
  return {
    id: `prompt-${item.char}-${variant + 1}`,
    text: make(set.noun, item.spoken),
    clip: make(set.noun, clipName(set, item)),
  };
}

function findLine(set: ContentSet, item: LearningItem): Line {
  return {
    id: `find-${item.char}`,
    text: `Find the ${set.noun} ${item.spoken}.`,
    clip: `Find the ${set.noun} ${clipName(set, item)}.`,
  };
}

function thatsLine(item: LearningItem): Line {
  const set = setFor(item);
  return { id: `thats-${item.char}`, text: `That's ${item.spoken}!`, clip: `That's ${clipName(set, item)}!` };
}

function keyLine(item: LearningItem): Line {
  const set = setFor(item);
  return { id: `key-${item.char}`, text: item.spoken, clip: `${clipName(set, item)}.` };
}

/** "A is for apple!" Few easy words start with X, so its word ends with the letter instead. */
function wordLine({ letter, word }: LetterWord): Line {
  const set = CONTENT_SETS.letters;
  const item = set.items.find((it) => it.char === letter)!;
  const make = (said: string) =>
    word.startsWith(letter.toLowerCase())
      ? `${said} is for ${word}!`
      : `${word[0].toUpperCase()}${word.slice(1)} ends with ${said}!`;
  return { id: `word-${letter}`, text: make(item.spoken), clip: make(clipName(set, item)) };
}

/** "Three ducks!", once they have all been counted. */
function countLine({ char, noun }: NumberScene): Line {
  const { spoken } = CONTENT_SETS.numbers.items.find((it) => it.char === char)!;
  return { id: `count-${char}`, text: `${spoken[0].toUpperCase()}${spoken.slice(1)} ${noun}!` };
}

/** "Grumble is a frog!" */
function spellResultLine({ id, names, result }: Spell, friend: string, foe: string): Line {
  const named = names && (names === 'friendly' ? friend : foe).toLowerCase();
  return { id: `spell-${id}-done${named ? `-${named}` : ''}`, text: result(friend, foe) };
}

const praiseLine = (k: number): Line => ({ id: `praise-${k + 1}`, text: PRAISE[k] });
const tryAgainLine = (k: number): Line => ({ id: `tryagain-${k + 1}`, text: TRY_AGAIN[k] });

/** In the middle of a sentence. */
const stopName = (id: Stop['id']) => STOPS.find((s) => s.id === id)!.name.replace(/^The /, 'the ');

export const phrases = {
  greeting: (name: string): Line[] => [{ id: 'greeting', text: `Hi ${name}! Let's play!`, clip: "Hi there! Let's play!", own: 'hello' }],
  findIntro: (): Line[] => [{ id: 'find-intro', text: "Let's find the keys!" }],
  prompt: (set: ContentSet, item: LearningItem): Line[] => [promptLine(set, item, randomIndex(PROMPTS.length))],
  repeatPrompt: (set: ContentSet, item: LearningItem): Line[] => [findLine(set, item)],
  /** `k` picks the praise so the on-screen label matches what is said. `own` lets the family say it. */
  praise: (item: LearningItem, k: number, own = false): Line[] => [{ ...praiseLine(k), own: own ? 'praise' : undefined }, thatsLine(item)],
  tryAgain: (set: ContentSet, item: LearningItem): Line[] => [tryAgainLine(randomIndex(TRY_AGAIN.length)), findLine(set, item)],
  finished: (name: string): Line[] => [{ id: 'finished', text: `You did it, ${name}! Great job!`, clip: 'You did it! Great job!', own: 'praise' }],
  playgroundIntro: (): Line[] => [{ id: 'playground-intro', text: 'Press any letter or number!' }],
  playgroundKey: (item: LearningItem): Line[] => [keyLine(item)],
  playgroundWord: (w: LetterWord): Line[] => [wordLine(w)],
  playgroundCounted: (s: NumberScene): Line[] => [countLine(s)],
  animalsIntro: (): Line[] => [{ id: 'animals-intro', text: 'Tap an animal or a bird!' }],
  creatureSays: (c: CreatureInfo): Line[] => [
    { id: `creature-${c.id}`, text: c.line ?? `The ${c.label.toLowerCase()} says ${c.says.toLowerCase()}!` },
  ],
  wizardIntro: (): Line[] => [{ id: 'wizard-intro', text: 'Pick a magic spell!' }],
  wizardName: ({ id, name }: WizardInfo): Line[] => [{ id: `wizard-${id}`, text: `This is ${name}!` }],
  spellWords: ({ id, words }: Spell): Line[] => [{ id: `spell-${id}`, text: words }],
  spellResult: (spell: Spell, friend: string, foe: string): Line[] => [spellResultLine(spell, friend, foe)],
  ingredient: ({ id, says }: (typeof INGREDIENTS)[number]): Line[] => [{ id: `potion-${id}`, text: says }],
  surprise: ({ id, says }: (typeof SURPRISES)[number]): Line[] => [{ id: `surprise-${id}`, text: says }],
  grumpyTurn: (): Line[] => [{ id: 'grumpy-turn', text: TURN_SAYS }],
  mishap: ({ id, says }: (typeof MISHAPS)[number]): Line[] => [{ id: `mishap-${id}`, text: says }],
  bandIntro: (): Line[] => [{ id: 'band-intro', text: 'Tap an animal to start the band!' }],
  bandTogether: (): Line[] => [{ id: 'band-together', text: "Everybody's playing!", own: 'praise' }],
  bedtimeIntro: (): Line[] => [{ id: 'bedtime-intro', text: "It's bedtime. Let's get everyone ready." }],
  bathTime: (id: SleeperId, name: string): Line[] => [{ id: `bath-${id}`, text: `${name} is muddy. Rub, rub, rub!` }],
  popBubbles: (): Line[] => [{ id: 'bed-bubbles', text: 'Pop the bubbles!' }],
  brushTeeth: (): Line[] => [{ id: 'bed-teeth', text: 'Brush, brush, brush!' }],
  pickToy: (): Line[] => [{ id: 'bed-toy', text: 'Pick a cuddly toy.' }],
  pullBlanket: (): Line[] => [{ id: 'bed-blanket', text: 'Pull up the blanket.' }],
  lampOff: (): Line[] => [{ id: 'bed-lamp', text: 'Turn off the lamp.' }],
  bedAsk: ({ id, says }: (typeof ASKS)[number]): Line[] => [{ id: `bed-ask-${id}`, text: says }],
  dream: (id: SleeperId): Line[] => [{ id: `dream-${id}`, text: DREAMS[id].says }],
  yourTurn: (): Line[] => [{ id: 'bed-your-turn', text: "Now it's your turn. Pull up your blanket." }],
  tuckIn: (id: SleeperId, name: string): Line[] => [{ id: `night-${id}`, text: `Good night, ${name}.` }],
  allAsleep: (name: string): Line[] => [{ id: 'all-asleep', text: `Good night, ${name}. Sleep tight.`, clip: 'Good night. Sleep tight.', own: 'night' }],
  whereToFly: (): Line[] => [{ id: 'space-where', text: 'Where shall we fly?' }],
  thisIs: ({ id }: Stop): Line => ({ id: `space-${id}`, text: `This is ${stopName(id)}!` }),
  letsFly: ({ id }: Stop): Line => ({ id: `space-${id}-go`, text: `Let's fly to ${stopName(id)}!` }),
  spacePlay: ({ id, play }: Stop): Line => ({ id: `space-${id}-play`, text: play }),
  spaceFact: (stop: Stop, { id, says }: Fact): Line => ({ id: `space-${stop.id}-${id}`, text: says }),
  tapAMoon: (): Line => ({ id: 'space-moons', text: 'Tap a moon to see it up close!' }),
  moonFact: (moon: Moon, { id, says }: Fact): Line => ({ id: `space-moon-${moon.id}-${id}`, text: says }),
  spaceAsk: ({ id, says }: Question): Line[] => [{ id: `space-ask-${id}`, text: says }],
  spaceRight: ({ id }: Stop, k: number): Line[] => [praiseLine(k), { id: `space-${id}-yes`, text: `That's ${stopName(id)}!` }],
  spaceWrong: ({ id: tapped }: Stop, { id, hint }: Question): Line[] => [
    { id: `space-${tapped}-no`, text: `That's ${stopName(tapped)}.` },
    { id: `space-hint-${id}`, text: hint },
  ],
  underTheClouds: (): Line[] => [{ id: 'space-venus-ground', text: 'Look! Under the clouds it is hot and rocky.' }],
  lastGame: (): Line[] => [{ id: 'last-game', text: "One more game, then it's time to rest.", own: 'last' }],
  friendsSleepy: (): Line[] => [{ id: 'friends-sleepy', text: 'All your friends are sleepy now.' }],
  seeYouSoon: (name: string): Line[] => [{ id: 'see-you-soon', text: `See you soon, ${name}!`, clip: 'See you soon!' }],
  voiceTest: (name: string): Line[] => [
    { id: 'voice-test', text: `Hello ${name}! Let's find the letter ay.`, clip: "Hello! Let's find the letter [[A]]." },
  ],
};

/** Every line the app can say, for generating a recorded voice. */
export function allLines(): Line[] {
  const lines: Line[] = [
    ...phrases.greeting(''),
    ...phrases.findIntro(),
    ...phrases.finished(''),
    ...phrases.playgroundIntro(),
    ...phrases.animalsIntro(),
    ...CREATURES.flatMap((c) => phrases.creatureSays(c)),
    ...LETTER_WORDS.map(wordLine),
    ...NUMBER_SCENES.map(countLine),
    ...phrases.wizardIntro(),
    ...WIZARDS.flatMap((w) => phrases.wizardName(w)),
    ...SPELLS.flatMap((s) => [
      ...phrases.spellWords(s),
      ...(s.names ? wizardsOf(s.names) : WIZARDS.slice(0, 1)).map(({ name }) => spellResultLine(s, name, name)),
    ]),
    ...INGREDIENTS.flatMap((i) => phrases.ingredient(i)),
    ...SURPRISES.flatMap((s) => phrases.surprise(s)),
    ...phrases.grumpyTurn(),
    ...MISHAPS.flatMap((m) => phrases.mishap(m)),
    ...phrases.bandIntro(),
    ...phrases.bandTogether(),
    ...phrases.bedtimeIntro(),
    ...SLEEPERS.flatMap(({ id, name }) => [...phrases.bathTime(id, name), ...phrases.tuckIn(id, name), ...phrases.dream(id)]),
    ...phrases.popBubbles(),
    ...phrases.brushTeeth(),
    ...phrases.pickToy(),
    ...phrases.pullBlanket(),
    ...phrases.lampOff(),
    ...ASKS.flatMap((a) => phrases.bedAsk(a)),
    ...phrases.yourTurn(),
    ...phrases.allAsleep(''),
    ...phrases.whereToFly(),
    phrases.tapAMoon(),
    ...STOPS.flatMap((s) => [
      phrases.letsFly(s),
      phrases.thisIs(s),
      phrases.spacePlay(s),
      ...s.facts.map((f) => phrases.spaceFact(s, f)),
      ...s.moons.flatMap((m) => m.facts.map((f) => phrases.moonFact(m, f))),
      ...phrases.spaceRight(s, 0).slice(1),
      ...phrases.spaceWrong(s, QUESTIONS[0]).slice(0, 1),
    ]),
    ...QUESTIONS.flatMap((q) => [...phrases.spaceAsk(q), ...phrases.spaceWrong(STOPS[0], q).slice(1)]),
    ...phrases.underTheClouds(),
    ...phrases.lastGame(),
    ...phrases.friendsSleepy(),
    ...phrases.seeYouSoon(''),
    ...phrases.voiceTest(''),
    ...PRAISE.map((_, k) => praiseLine(k)),
    ...TRY_AGAIN.map((_, k) => tryAgainLine(k)),
  ];
  for (const set of Object.values(CONTENT_SETS)) {
    for (const item of set.items) {
      PROMPTS.forEach((_, v) => lines.push(promptLine(set, item, v)));
      lines.push(findLine(set, item), thatsLine(item), keyLine(item));
    }
  }
  return lines;
}
