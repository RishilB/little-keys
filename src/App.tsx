import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Arrival } from './components/arrival/Arrival';
import { Gate } from './components/Gate';
import { LastGame } from './components/LastGame';
import { MoreTime } from './components/MoreTime';
import { PlaytimeOver } from './components/PlaytimeOver';
import { Sky } from './components/Sky';
import { SettingsPanel, type SettingsPage } from './components/SettingsPanel';
import { Tour } from './components/Tour';
import type { ActivityId } from './data/activities';
import type { ContentId } from './data/characters';
import { phrases } from './data/phrases';
import { tourFor } from './data/tour';
import { usePlayClock } from './hooks/usePlayClock';
import { installWay } from './lib/install';
import { narrator } from './lib/narrator';
import { playTime } from './lib/playTime';
import type { SequenceMode } from './lib/sequence';
import { sfx } from './lib/sfx';
import { tips } from './lib/tips';
import { useApp } from './state/AppContext';
import { AnimalFriends } from './screens/AnimalFriends';
import { FindSetup } from './screens/FindSetup';
import { FindTheKey } from './screens/FindTheKey';
import { Home } from './screens/Home';
import { Playground } from './screens/Playground';
import { ProfileForm } from './screens/ProfileForm';
import { AnimalBand } from './screens/AnimalBand';
import { Bedtime } from './screens/Bedtime';
import { RocketRide } from './screens/RocketRide';
import { WhoIsPlaying } from './screens/WhoIsPlaying';
import { WizardMagic } from './screens/WizardMagic';

type Screen =
  | { name: 'who' }
  | { name: 'profile'; childId?: string; returnTo: Screen }
  | { name: 'home' }
  | { name: 'find-setup' }
  | { name: 'find'; content: ContentId; sequence: SequenceMode; round: number }
  | { name: 'playground' }
  | { name: 'animals' }
  | { name: 'wizards' }
  | { name: 'band' }
  | { name: 'rocket' }
  | { name: 'bedtime' };

/** The first screen of a visit: the games, or everyone's pictures when there is a choice. */
const startScreen = (children: number): Screen => ({ name: children > 1 ? 'who' : 'home' });

const OPENS: Record<ActivityId, Screen> = {
  find: { name: 'find-setup' },
  playground: { name: 'playground' },
  animals: { name: 'animals' },
  wizards: { name: 'wizards' },
  band: { name: 'band' },
  rocket: { name: 'rocket' },
  bedtime: { name: 'bedtime' },
};

/** An impatient second tap on "Start playing" can come this long after the opening has gone. */
const LATE_TAP_MS = 600;
function ignoreLateTaps() {
  const until = performance.now() + LATE_TAP_MS;
  const ignore = (e: MouseEvent) => {
    // When the finger came down, not when a busy phone got round to it.
    if (e.timeStamp < until) e.stopPropagation();
  };
  window.addEventListener('click', ignore, true);
  window.setTimeout(() => window.removeEventListener('click', ignore, true), LATE_TAP_MS * 2);
}

const activityOf = (screen: Screen): ActivityId | undefined =>
  screen.name === 'find'
    ? 'find'
    : (Object.keys(OPENS) as ActivityId[]).find((id) => OPENS[id].name === screen.name);

export default function App() {
  const { family, profile, saveChild } = useApp();
  const [screen, setScreen] = useState<Screen>(() => startScreen(family.children.length));
  /** The opening, and for a new family the landing page and a few questions. Then null. */
  const [arrival, setArrival] = useState<{ first: boolean; skipFilm?: boolean } | null>({ first: family.children.length === 0 });
  /** The app itself is in place beneath it. */
  const [revealed, setRevealed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  /** Where a grown-up was before the form for a child. */
  const [settingsPage, setSettingsPage] = useState<SettingsPage>();
  /** Shows where the grown-ups' menu is, on the first home screen of a visit. */
  const [tip, setTip] = useState(tips.due);
  /** How far a new grown-up has got in the tour. */
  const [tourAt, setTourAt] = useState<number | null>(null);
  const touring = tourAt !== null;
  const tour = useMemo(() => (touring && profile ? tourFor(profile, installWay() === 'installed') : null), [touring, profile]);
  const tourPage = tour?.[tourAt!].page;
  const tipSeen = !arrival && !touring && tip && screen.name === 'home';
  /** What to do once a grown-up has answered. */
  const [gate, setGate] = useState<{ reason: string; then: () => void } | null>(null);

  /** Today's playtime has run out. */
  const [resting, setResting] = useState(false);
  const [lastGame, setLastGame] = useState(false);
  const [moreTime, setMoreTime] = useState(false);
  const inputEnabled = !arrival && !touring && !settingsOpen && !gate && !moreTime;
  const where = activityOf(screen) ?? (screen.name === 'home' ? 'home' : null);

  usePlayClock({
    child: profile,
    where: inputEnabled && !resting ? where : null,
    onNudge: () => setLastGame(true),
    onOver: () => {
      setLastGame(false);
      setResting(true);
    },
  });

  // Whoever was playing has been deleted: start again with whoever is left.
  const playing = useRef(family.activeId);
  useEffect(() => {
    const gone = playing.current && !family.children.some((c) => c.id === playing.current);
    playing.current = family.activeId;
    if (!gone) return;
    narrator.cancel();
    if (!family.children.length) {
      setSettingsOpen(false);
      setRevealed(false);
      setArrival({ first: true, skipFilm: true });
    }
    setScreen(startScreen(family.children.length));
  }, [family]);

  // Any tap or key counts as a user gesture that can unlock audio.
  useEffect(() => {
    const unlock = () => sfx.unlock();
    // iPhones only count the end of a tap.
    const on = ['pointerdown', 'click', 'keydown'] as const;
    on.forEach((e) => window.addEventListener(e, unlock));
    return () => on.forEach((e) => window.removeEventListener(e, unlock));
  }, []);

  // Counts once it has been there long enough to read.
  useEffect(() => {
    if (!tipSeen) return;
    const timer = window.setTimeout(tips.shown, 3000);
    return () => window.clearTimeout(timer);
  }, [tipSeen]);
  const readTip = useCallback(() => {
    tips.done();
    setTip(false);
  }, []);

  const arrived = () => {
    if (arrival?.first) ignoreLateTaps();
    setArrival(null);
    if (tips.tourDue() && profile) {
      startTour();
      return;
    }
    // With several children, each is greeted as their picture is tapped.
    if (screen.name === 'home' && profile) narrator.greet(phrases.greeting(profile.name));
  };

  const goHome = useCallback(() => setScreen({ name: 'home' }), []);
  const startTour = () => {
    setSettingsOpen(false);
    goHome();
    setTourAt(0);
  };
  const endTour = () => {
    // They have been shown the button, so it needs no tip as well.
    if (tour && tourAt! >= tour.findIndex((s) => s.id === 'grownups')) readTip();
    tips.tourDone();
    ignoreLateTaps();
    setTourAt(null);
    if (profile) narrator.greet(phrases.greeting(profile.name));
  };
  const closeGate = useCallback(() => setGate(null), []);
  const openSettings = useCallback(
    () =>
      setGate({
        reason: 'This part is for grown-ups.',
        then: () => {
          readTip();
          setSettingsPage(undefined);
          setSettingsOpen(true);
        },
      }),
    [readTip],
  );
  const closeSettings = () => {
    setSettingsOpen(false);
    // Don't stay inside a game that has just been hidden.
    const activity = activityOf(screen);
    if (activity && profile?.access[activity] === 'hide') goHome();
  };

  const play = () => {
    setMoreTime(false);
    setResting(false);
    goHome();
  };
  /** A grown-up wakes the app: straight back in, unless today's playtime has run out. */
  const wake = () =>
    setGate({
      reason: 'Planet of Tots is asleep.',
      then: () => {
        const left = profile && playTime.left(profile);
        if (typeof left === 'number' && left <= 0) setMoreTime(true);
        else play();
      },
    });
  const closeMoreTime = useCallback(() => setMoreTime(false), []);

  const openActivity = (id: ActivityId) => {
    const open = () => {
      setTip(false);
      setScreen(OPENS[id]);
    };
    if (profile?.access[id] === 'lock') setGate({ reason: 'This game is locked.', then: open });
    else open();
  };

  const openForm = (childId?: string) => {
    setSettingsOpen(false);
    narrator.cancel();
    setScreen((current) => ({ name: 'profile', childId, returnTo: current }));
  };

  let content;
  switch (screen.name) {
    case 'profile': {
      const { childId, returnTo } = screen;
      // Adding or editing starts on the children's page, so it ends there too.
      const back = () => {
        setScreen(returnTo);
        setSettingsPage('children');
        setSettingsOpen(true);
      };
      content = (
        <ProfileForm
          key={childId ?? 'new'}
          child={family.children.find((c) => c.id === childId)}
          onDone={back}
          onCancel={back}
        />
      );
      break;
    }
    case 'who':
      content = <WhoIsPlaying onPick={goHome} onOpenSettings={openSettings} />;
      break;
    case 'home':
      content = (
        <Home
          onOpen={openActivity}
          onSwitchChild={() => setScreen({ name: 'who' })}
          onOpenSettings={openSettings}
          onTipRead={tipSeen ? readTip : undefined}
        />
      );
      break;
    case 'find-setup':
      content = (
        <FindSetup
          onStart={(c, s) => setScreen({ name: 'find', content: c, sequence: s, round: 0 })}
          onHome={goHome}
          onOpenSettings={openSettings}
        />
      );
      break;
    case 'find':
      content = (
        <FindTheKey
          key={screen.round}
          content={screen.content}
          sequence={screen.sequence}
          inputEnabled={inputEnabled}
          onHome={goHome}
          onPlayAgain={() => setScreen({ ...screen, round: screen.round + 1 })}
          onOpenSettings={openSettings}
        />
      );
      break;
    case 'playground':
      content = <Playground inputEnabled={inputEnabled} onHome={goHome} onOpenSettings={openSettings} />;
      break;
    case 'animals':
      content = <AnimalFriends onHome={goHome} onOpenSettings={openSettings} />;
      break;
    case 'wizards':
      content = <WizardMagic inputEnabled={inputEnabled} onHome={goHome} onOpenSettings={openSettings} />;
      break;
    case 'band':
      content = <AnimalBand inputEnabled={inputEnabled} onHome={goHome} onOpenSettings={openSettings} />;
      break;
    case 'rocket':
      content = <RocketRide onHome={goHome} onOpenSettings={openSettings} />;
      break;
    case 'bedtime':
      content = (
        <Bedtime
          inputEnabled={inputEnabled}
          onHome={goHome}
          onOpenSettings={openSettings}
          onWake={wake}
        />
      );
      break;
  }

  return (
    <>
      <Sky hidden={!!arrival} />
      {(!arrival || revealed) && (resting ? <PlaytimeOver onWake={wake} /> : content)}
      {arrival && (
        <Arrival
          {...arrival}
          onReveal={() => setRevealed(true)}
          onChild={(child) => {
            saveChild(child);
            tips.newFamily();
            sfx.unlock();
            goHome();
          }}
          onDone={arrived}
        />
      )}
      {lastGame && !resting && where && <LastGame onDone={() => setLastGame(false)} />}
      {moreTime && (
        <MoreTime
          onPlay={play}
          onClose={closeMoreTime}
          onSwitchChild={() => {
            setMoreTime(false);
            setResting(false);
            setScreen({ name: 'who' });
          }}
        />
      )}
      {settingsOpen && <SettingsPanel startAt={settingsPage} onClose={closeSettings} onAddChild={() => openForm()} onEditChild={openForm} onTour={startTour} />}
      {tour && (
        <>
          {/* The real menu, to look at only. */}
          {tourPage && <SettingsPanel key={tourPage} startAt={tourPage === 'menu' ? undefined : tourPage} onClose={endTour} onAddChild={endTour} onEditChild={endTour} onTour={endTour} />}
          <Tour steps={tour} at={tourAt!} onTurn={setTourAt} onEnd={endTour} />
        </>
      )}
      {gate && (
        <Gate
          reason={gate.reason}
          onClose={closeGate}
          onPass={() => {
            setGate(null);
            gate.then();
          }}
        />
      )}
    </>
  );
}
