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

export type SpellId = 'giggle' | 'bubble' | 'frog' | 'fix' | 'come' | 'open';

export interface Spell {
  id: SpellId;
  /** The magic words, shown and spoken. */
  words: string;
  color: string;
  /** What the spell is aimed at, when it isn't the grumpy wizard. */
  prop?: 'teapot' | 'chest';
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
];

/** Sounds the wizards need that aren't an animal or a letter. */
export type SpellSoundId = 'spellcast' | 'spellgiggle' | 'spellbubble' | 'spellpop' | 'spellpoof' | 'spellfix' | 'spellzoom' | 'spellopen' | 'spellghost' | 'spellcackle';

/** From raising the wand to the spell landing. */
export const CAST_MS = 1250;
