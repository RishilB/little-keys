import type { SoundId } from './alphabet';

/** Our own wizards and made-up spell words: nothing here comes from a book or film. */
export type WizardId = 'pip' | 'mimi' | 'grumble' | 'crabby';

export interface WizardInfo {
  id: WizardId;
  name: string;
  team: 'friendly' | 'grumpy';
}

export const WIZARDS: WizardInfo[] = [
  { id: 'pip', name: 'Pip', team: 'friendly' },
  { id: 'mimi', name: 'Mimi', team: 'friendly' },
  { id: 'grumble', name: 'Grumble', team: 'grumpy' },
  { id: 'crabby', name: 'Crabby', team: 'grumpy' },
];

export const wizardsOf = (team: WizardInfo['team']) => WIZARDS.filter((w) => w.team === team);
export const wizardInfo = (id: WizardId) => WIZARDS.find((w) => w.id === id)!;

export type SpellId = 'giggle' | 'bubble' | 'frog' | 'fix' | 'come' | 'open' | 'dragon' | 'tiny' | 'dance' | 'snow' | 'sleep' | 'rainbow';

export interface Spell {
  id: SpellId;
  /** The magic words, shown and spoken. */
  words: string;
  color: string;
  /** What the spell is aimed at, when it isn't the grumpy wizard. */
  prop?: 'teapot' | 'chest' | 'egg' | 'cauldron';
  /** How long the magic lasts, in ms. */
  lasts: number;
  /** What it did stays that way until the next spell. */
  stays?: boolean;
  /** Sounds after the spell lands: [ms, sound]. */
  sounds: [number, SoundId][];
  /** When the voice says what happened, in ms after the spell lands. */
  sayAt: number;
  /** What the voice says; `friend` cast it, `foe` is the grumpy one. */
  result: (friend: string, foe: string) => string;
  /** Whose name is in `result`, so each version gets its own recording. */
  names?: WizardInfo['team'];
}

export const SPELLS: Spell[] = [
  {
    id: 'giggle', words: 'Giggle-wiggle!', color: '#ff7eb6', lasts: 3400, sounds: [[0, 'spellgiggle']], sayAt: 2300,
    result: (_, foe) => `${foe} can't stop giggling!`, names: 'grumpy',
  },
  {
    id: 'bubble', words: 'Bubble-up!', color: '#6fd3ff', lasts: 3600, sounds: [[0, 'spellbubble'], [3600, 'spellpop']], sayAt: 1500,
    result: (_, foe) => `Up goes ${foe}!`, names: 'grumpy',
  },
  {
    id: 'frog', words: 'Ribbit-zap!', color: '#8be04e', lasts: 4200, sounds: [[0, 'spellpoof'], [650, 'frog'], [4200, 'spellpoof']], sayAt: 2000,
    result: (_, foe) => `${foe} is a frog!`, names: 'grumpy',
  },
  {
    id: 'fix', words: 'Fixy-wixy!', color: '#ffd04a', prop: 'teapot', lasts: 1500, stays: true, sounds: [[0, 'spellfix']], sayAt: 1700,
    result: () => 'The teapot is all fixed!',
  },
  {
    id: 'come', words: 'Zoomy-come!', color: '#c08bff', lasts: 1500, stays: true, sounds: [[0, 'spellzoom']], sayAt: 1500,
    result: (friend) => `${friend} has the hat!`, names: 'friendly',
  },
  {
    id: 'open', words: 'Open-pop!', color: '#ff9f45', prop: 'chest', lasts: 1500, stays: true, sounds: [[0, 'spellopen']], sayAt: 1700,
    result: () => 'Look! Butterflies!',
  },
  {
    id: 'dragon', words: 'Hatchy-patchy!', color: '#5bd49a', prop: 'egg', lasts: 3200, stays: true, sounds: [[0, 'spellhatch'], [1500, 'spelldragon']], sayAt: 2900,
    result: () => 'Look! A baby dragon!',
  },
  {
    id: 'tiny', words: 'Teeny-weeny!', color: '#ffb0d8', lasts: 4200, sounds: [[0, 'spelltiny'], [4200, 'spellgrow']], sayAt: 2400,
    result: (_, foe) => `${foe} is teeny tiny!`, names: 'grumpy',
  },
  {
    id: 'dance', words: 'Boogie-woogie!', color: '#ffd84a', lasts: 5000, sounds: [[0, 'spelldance']], sayAt: 5000,
    result: () => 'Everybody dance!',
  },
  {
    id: 'snow', words: 'Snowy-blowy!', color: '#a9ddff', lasts: 4600, sounds: [[0, 'spellsnow'], [4600, 'spellpoof']], sayAt: 1800,
    result: (_, foe) => `${foe} is a snowman!`, names: 'grumpy',
  },
  {
    id: 'sleep', words: 'Sleepy-snore!', color: '#8f9bff', lasts: 5000, sounds: [[0, 'spellsnore'], [5000, 'spellpop']], sayAt: 3400,
    result: (_, foe) => `Shh! ${foe} is asleep.`, names: 'grumpy',
  },
  {
    id: 'rainbow', words: 'Rainbow-bow!', color: '#ff8f6b', prop: 'cauldron', lasts: 2200, stays: true, sounds: [[0, 'spellrainbow']], sayAt: 2000,
    result: () => 'What a big rainbow!',
  },
];

/* ---------- Mixing a potion ---------- */

export type IngredientId = 'star' | 'sock' | 'mushroom' | 'banana' | 'cupcake' | 'feather';
export type SurpriseId = 'bubbles' | 'fireworks' | 'sweets';

/** Each tap on the cauldron adds the next one. */
export const INGREDIENTS: { id: IngredientId; says: string }[] = [
  { id: 'star', says: 'A little star!' },
  { id: 'sock', says: 'A smelly sock!' },
  { id: 'banana', says: 'A banana!' },
  { id: 'cupcake', says: 'A cupcake!' },
  { id: 'mushroom', says: 'A mushroom!' },
  { id: 'feather', says: 'A tickly feather!' },
];

/** This many make a surprise. */
export const POTION_SIZE = 3;

export const SURPRISES: { id: SurpriseId; says: string; sound: SoundId }[] = [
  { id: 'bubbles', says: 'Pop the bubbles!', sound: 'spellbubble' },
  { id: 'fireworks', says: 'Wow! Fireworks!', sound: 'spellfireworks' },
  { id: 'sweets', says: "It's raining sweets!", sound: 'spellrainbow' },
];
export const SURPRISE_MS = 8500;

/* ---------- The grumpy wizard has a go ---------- */

export type MishapId = 'flowers' | 'duck' | 'flip';

/** After this many spells. */
export const TURN_EVERY = 3;
export const TURN_SAYS = 'My turn!';

/** It never goes to plan. */
export const MISHAPS: { id: MishapId; says: string; sound: SoundId }[] = [
  { id: 'flowers', says: 'Oops! Flowers!', sound: 'spellopen' },
  { id: 'duck', says: 'Oops! A duck!', sound: 'duck' },
  { id: 'flip', says: 'Oops! Upside down!', sound: 'spellzoom' },
];

/** Sounds the wizards need that aren't an animal or a letter. */
export type SpellSoundId =
  | 'cacklelow' | 'cacklelittle' | 'cacklegranny' | 'cacklesing' | 'cacklewhoop'
  | 'spelldrop' | 'spellbrew' | 'spellfireworks' | 'spellmonster'
  | 'spellhatch' | 'spelldragon' | 'spelltiny' | 'spellgrow' | 'spelldance' | 'spellsnow' | 'spellsnore' | 'spellrainbow'
  | 'spellcast' | 'spellgiggle' | 'spellbubble' | 'spellpop' | 'spellpoof' | 'spellfix' | 'spellzoom' | 'spellopen' | 'spellghost' | 'spellcackle';

/** From raising the wand to the spell landing. */
export const CAST_MS = 1250;
