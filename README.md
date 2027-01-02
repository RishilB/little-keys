# Planet of Tots

A gentle keyboard learning game for children aged about 2–4. A grown-up sets it up; the child presses keys.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # logic tests (key handling, sequences, playground layout)
npm run build    # typecheck + production build in dist/
```

## Activities

- **Find the Key** – one large character; the child presses the matching key. Numbers (0–9) or
  Alphabets (A–Z), In Order (ends with a celebration) or Random (never the same twice in a row,
  runs until a grown-up leaves).
- **Keyboard Playground** – every letter or number fills the play area and is spoken. A letter then
  brings its word to life full screen ("A is for apple!"), and a number counts that
  many objects in ("One, two, three. Three ducks!"). They stay until the next key; tap to hear them again.
  On a phone the keys (here and in Find the Key) are extra large, in counting and ABC order; tablets keep the usual keyboard.
- **Animals & Birds** – tap a sticker and that animal or bird comes to life, moving around its
  habitat and making its sound. Tap it again to hear it again.
- **Wizard Magic** – in a moonlit castle yard, a friendly wizard casts silly spells and a grumpy one
  reacts. Pick a spell from the list (or press any key); tap a wizard to swap them. The moon, castle,
  crooked trees and pumpkins answer a tap too; four owls on the branches each do their own trick; six witches each have their own way of flying, trick and cackle; and a friendly monster lives in the lake.
  Draw a finger across the scene for a trail of stars. Three taps on the cauldron mix a potion with a surprise:
  bubbles to pop, fireworks or falling sweets. After every third spell the grumpy wizard has a go, and it goes wrong. All names, characters and spell
  words are our own.
- **Animal Band** – tap an animal and it joins in on the beat: drums, trumpet, bass, piano, flute and
  shakers. Tap it again to stop. Nine traditional songs, and lights that ring in tune.
- **Rocket Ride** – fly from the Sun to Neptune, spin each planet and set off its surprise. Tap a moon to glide up
  to it, with its planet behind, and spin that too. From four there are facts read aloud, six for every stop and three
  or four for every moon, and picture questions.
- **Bedtime** – get three sleepy friends ready, one at a time: rub off the mud and pop the bubbles, brush their
  teeth, pick a cuddly toy, pull up the blanket and turn off the lamp. One of them always pops back up for a drink,
  a hug, a sock or a story. Every night brings different friends. The stars play notes, the moon yawns, and sleepers
  show their dreams. Under-2s go straight to bed. Last of all the child is tucked in too. The room gets darker and
  the lullaby slower and softer, until the whole app goes to sleep. Only the grown-ups check wakes it.

## Families and grown-up controls

Up to four children can share a device; with more than one, the app opens on "Who's playing?".
The **Grown-ups** button is on every screen, always with its name. It opens a short menu: Children, Games, Playtime,
What they love, Family voices, Sound and screen, Grown-ups check, and Install as an app. A tip points it out on the
home screen until a grown-up has answered it, for three visits at most.
Under Games a grown-up can show, lock or hide each activity for each child. The menu and locked
activities open after a grown-ups check: a multiplication, or a 4-digit PIN. A forgotten PIN can be replaced
by a harder multiplication, so nobody is locked out.

Each child also has, in that menu:

- **Playtime limit** – 10, 15, 20 or 30 minutes a day, or off (as it starts out). Two minutes before the end a sleepy
  friend says "one more game". Then the friends and the child fall asleep and the app goes dark. After the grown-ups check
  there are 5 more minutes, another full go, or no limit today. Bedtime is never interrupted. Time with nobody
  touching the screen for two minutes doesn't count.
- **What they love** – this week's playing time, favourite games, the letters, numbers and animals explored, and an
  idea to try away from the screen. It never keeps right or wrong answers.
- **Family voices** – a grown-up records up to four lines ("Good night, Mia"), which are then played instead of the app's voice.

## Natural voice (Azure "Neerja")

The app plays pre-recorded clips from `public/voice/neerja/` when they exist and falls back to the
browser's own voice otherwise. Clips are generated once from `src/data/phrases.ts`:

1. Create a free **Speech** resource in the Azure portal and copy its key and region.
2. Copy `.env.example` to `.env.local` and fill in the key and region (this file is git-ignored).
3. Listen to a few first: `npm run voice -- --sample`, then open the files in `public/voice/neerja/`.
4. Record everything: `npm run voice` (about 367 short clips, well inside Azure's free tier).
5. Commit `public/voice/neerja/` and push; GitHub Pages publishes it.

Re-run `npm run voice` after changing any wording in `phrases.ts` (`--force` re-records all).
Recordings don't include the child's name; the on-screen text still shows it.

## Project layout

| Path | What lives there |
| --- | --- |
| `src/data/characters.ts` | Character sets, pronunciations, colors, on-screen keyboard rows |
| `src/data/phrases.ts` | Every narration phrase and feedback label |
| `src/data/avatars.ts`, `src/components/Avatar.tsx` | Avatar list and their SVG artwork |
| `src/data/creatures.ts` | Animals and birds: names, sounds as words, habitats |
| `src/components/Creature.tsx`, `src/components/creature/*` | Their jointed SVG artwork, landscapes and motion (`creature.css`) |
| `src/data/numbers.ts`, `src/components/numbers/*` | What each number counts, and the counting scenes |
| `src/data/alphabet.ts` | The word and object for each letter |
| `src/components/alphabet/*` | The objects' SVG artwork, motion (`things.css`) and stage |
| `src/lib/creatureSounds.ts`, `public/sounds/` | Recorded calls (see `CREDITS.md` there); lion, parrot, fish, goat, horse, zebra, whale and most alphabet effects are generated |
| `src/data/wizards.ts`, `src/components/wizard/*` | Wizards and spells, their artwork, the castle and motion |
| `src/data/activities.ts` | The home-screen activities and the ages each one suits (this decides a new child's tiles) |
| `src/data/themes.ts`, `src/components/ThemeScene.tsx`, `src/components/themes.css` | Each child's theme: names, pictures and colours |
| `src/data/space.ts`, `src/components/space/` | Planets, moons, facts and questions; one continuous scene (`spaceWindow.ts`) with the live planets (`planets.ts`), the 3D rocket (`ship.ts`) and the timing of a flight (`journey.ts`); map and cards |
| `public/space/`, `scripts/space-painter.js` | Our own paintings of the planets, moons, rocket and sky, and the code that draws them |
| `src/data/bedtime.ts`, `src/components/buddies/Wash.tsx`, `Sky.tsx`, `BedtimeArt.tsx` | Who comes each night and what they ask for, bath and teeth, the window, and the drawings |
| `src/data/friends.ts`, `src/components/Friend.tsx` | The floating characters each theme offers, and their drawings |
| `src/lib/family.ts` | Children, who is playing, the PIN, and moving old profiles over |
| `src/lib/playTime.ts`, `src/hooks/usePlayClock.ts`, `src/components/LastGame.tsx`, `PlaytimeOver.tsx`, `MoreTime.tsx` | The playtime limit: counting, the warning, the sleepy ending, and giving more |
| `src/lib/diary.ts`, `src/data/ideas.ts`, `src/components/LovesPage.tsx` | What each child played and explored, and ideas to try |
| `src/lib/familyVoice.ts`, `src/lib/recorder.ts`, `src/data/familyLines.ts`, `src/components/VoicesPage.tsx` | Family recordings: trimming, keeping (IndexedDB) and playing them |
| `src/components/Gate.tsx` | The grown-ups check |
| `src/components/ParentBar.tsx`, `src/lib/tips.ts` | The bar at the top, the Grown-ups button and its one-time tip |
| `src/components/SettingsPanel.tsx`, `ChildrenSettings.tsx`, `SoundSettings.tsx`, `InstallSettings.tsx`, `settings.css` | The grown-ups' menu and the pages behind it |
| `src/data/band.ts`, `src/data/buddies.ts`, `src/components/buddies/*` | Songs, the cartoon cast, their instruments and beds |
| `src/lib/music.ts` | Plays the band and the lullaby in time |
| `src/lib/install.ts`, `scripts/service-worker.js` | Installing, and working without internet |
| `src/lib/keys.ts` | Keyboard event → accepted character (number row, numpad, letters) |
| `src/lib/sequence.ts` | In-order / random sequencing |
| `src/lib/narrator.ts` | Single-voice speech: each new line cancels the last, no queue; female English voice preferred |
| `src/lib/sfx.ts` | Soft Web Audio chimes (no failure sounds) |
| `src/hooks/useCharInput.ts` | Window-level key listener; ignores held-key repeats |
| `src/state/AppContext.tsx` | Family + settings, saved in `localStorage` |
| `src/components/arrival/*` | The opening film, landing page and three questions. `toys.ts` models the little world in code, `world.ts` draws it, `film.ts` says what happens when |
| `src/screens/*` | Profile form, Who's playing, Home, Find setup, Find the Key, Playground, Animals & Birds, Wizard Magic, Animal Band, Rocket Ride, Bedtime |

To add a new content set later (e.g. animals), add an entry to `CONTENT_SETS` and phrases for it;
the Find the Key flow reads everything from the set.

## Installing and offline use

The app can be installed from Grown-ups, Install as an app (or the browser's own menu; on iPhone, Share → Add to Home Screen).
`npm run build` lists every file the app needs in `dist/sw.js` (from `scripts/service-worker.js`), which keeps
a copy on the device. With internet the newest version always opens; without it, the saved copy does.
The dev server doesn't use it: try it with `npm run build` and `npm run preview`.

## Privacy

No backend, analytics or external requests. The font is bundled locally. The children's profiles, settings,
playtime and family recordings are stored only in the browser. Deleting a child deletes all of theirs.
The microphone is used only while a grown-up is recording.
