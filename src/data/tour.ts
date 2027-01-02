import type { SettingsPage } from '../components/SettingsPanel';
import type { ChildProfile } from '../lib/family';
import { ACTIVITIES, type ActivityId } from './activities';

/** The tour for a new grown-up: the real screens, with one thing lit up at a time. */

export interface TourStep {
  id: string;
  title: string;
  text: string;
  /** What to light up: a light for each CSS selector, around everything it finds. Nothing for the first and last words. */
  show: string[];
  /** The page of the grown-ups' menu behind it; the home screen otherwise. */
  page?: SettingsPage | 'menu';
}

/** Games that are shown together, with what to say about each. */
const GAMES: { title: string; says: [ActivityId, (name: string) => string][] }[] = [
  {
    title: 'Letters and numbers',
    says: [
      ['find', (name) => `Find the Key asks ${name} to match a letter or number.`],
      ['playground', () => 'In Keyboard Playground, every key is a surprise.'],
    ],
  },
  {
    title: 'Animals and music',
    says: [
      ['animals', () => 'Tap an animal or a bird to hear it.'],
      ['band', () => 'The Animal Band plays nursery songs.'],
    ],
  },
  {
    title: 'Magic, space and bedtime',
    says: [
      ['wizards', () => 'Wizard Magic is full of silly spells.'],
      ['rocket', () => 'Rocket Ride flies to the planets.'],
      ['bedtime', () => 'Bedtime is a calm end to the day.'],
    ],
  },
];

export function tourFor({ name, access }: Pick<ChildProfile, 'name' | 'access'>, installed: boolean): TourStep[] {
  const games = GAMES.flatMap(({ title, says }, i): TourStep[] => {
    const here = says.filter(([id]) => access[id] !== 'hide');
    if (!here.length) return [];
    return [
      {
        id: `games-${i + 1}`,
        title: here.length > 1 ? (here.some(([id]) => id === 'rocket') ? title : title.replace(', space', '')) : ACTIVITIES.find((a) => a.id === here[0][0])!.name,
        text: here.map(([, say]) => say(name)).join(' '),
        show: here.map(([id]) => `.activity-card.${id}`),
      },
    ];
  });

  return [
    { id: 'welcome', title: 'Shall we look around?', text: 'See the games, and what is here for grown-ups. You can stop at any time.', show: [] },
    ...games,
    { id: 'sounds', title: 'Voice and sounds', text: 'Turn the talking off with the first button, and sounds and music with the second.', show: ['.pbtn.voice, .pbtn.sounds'] },
    { id: 'grownups', title: 'This button is for you', text: 'Tap Grown-ups to change anything. A quick check keeps little fingers out.', show: ['.pbtn.grownups'] },
    {
      id: 'menu',
      title: 'It opens this menu',
      text: `See what ${name} loves most, or calm the sounds and animations.`,
      show: ['.menu-row.loves', '.menu-row.sound'],
      page: 'menu',
    },
    { id: 'games', title: 'Choose the games', text: `Show a game, hide it, or lock it so that ${name} has to ask you first.`, show: ['.modal-head ~ .page-intro + .access-row'], page: 'games' },
    { id: 'playtime', title: 'Set a playtime', text: 'Pick the minutes for each day. When they run out, only a grown-up can add more.', show: ['.playtime-limit'], page: 'playtime' },
    { id: 'voices', title: 'Use your own voice', text: `Record a hello, a well done or a good night. ${name} hears you instead of the app.`, show: ['.voice-line:first-of-type'], page: 'voices' },
    { id: 'children', title: 'Everyone gets their own', text: 'Add brothers and sisters here. Tap Change for a new look, picture or friends.', show: ['.child-row', '.child-add-btn'], page: 'children' },
    ...(installed
      ? []
      : [{ id: 'install', title: 'Keep it on your home screen', text: 'Install it, and Planet of Tots opens like any other app.', show: ['.menu-row.install'], page: 'menu' as const }]),
    { id: 'end', title: `Have fun, ${name}!`, text: 'To see this again, tap Grown-ups, then Show me around.', show: [] },
  ];
}
