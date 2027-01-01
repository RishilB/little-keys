import { useCallback, useEffect, useRef, useState } from 'react';
import { Gate } from './components/Gate';
import { SettingsPanel } from './components/SettingsPanel';
import type { ActivityId } from './data/activities';
import type { ContentId } from './data/characters';
import { narrator } from './lib/narrator';
import type { SequenceMode } from './lib/sequence';
import { sfx } from './lib/sfx';
import { useApp } from './state/AppContext';
import { AnimalFriends } from './screens/AnimalFriends';
import { FindSetup } from './screens/FindSetup';
import { FindTheKey } from './screens/FindTheKey';
import { Home } from './screens/Home';
import { Playground } from './screens/Playground';
import { ProfileForm } from './screens/ProfileForm';
import { Welcome } from './screens/Welcome';
import { AnimalBand } from './screens/AnimalBand';
import { Bedtime } from './screens/Bedtime';
import { WhoIsPlaying } from './screens/WhoIsPlaying';
import { WizardMagic } from './screens/WizardMagic';

type Screen =
  | { name: 'welcome' }
  | { name: 'who' }
  | { name: 'profile'; childId?: string; returnTo: Screen | null }
  | { name: 'home' }
  | { name: 'find-setup' }
  | { name: 'find'; content: ContentId; sequence: SequenceMode; round: number }
  | { name: 'playground' }
  | { name: 'animals' }
  | { name: 'wizards' }
  | { name: 'band' }
  | { name: 'bedtime' };

/** The first screen of a visit: a grown-up's Start button, or everyone's pictures when there is a choice. */
const startScreen = (children: number): Screen =>
  children === 0 ? { name: 'profile', returnTo: null } : { name: children > 1 ? 'who' : 'welcome' };

const OPENS: Record<ActivityId, Screen> = {
  find: { name: 'find-setup' },
  playground: { name: 'playground' },
  animals: { name: 'animals' },
  wizards: { name: 'wizards' },
  band: { name: 'band' },
  bedtime: { name: 'bedtime' },
};

const activityOf = (screen: Screen): ActivityId | undefined =>
  screen.name === 'find'
    ? 'find'
    : (Object.keys(OPENS) as ActivityId[]).find((id) => OPENS[id].name === screen.name);

export default function App() {
  const { family, profile } = useApp();
  const [screen, setScreen] = useState<Screen>(() => startScreen(family.children.length));
  const [settingsOpen, setSettingsOpen] = useState(false);
  /** What to do once a grown-up has answered. */
  const [gate, setGate] = useState<{ reason: string; then: () => void } | null>(null);

  // Whoever was playing has been deleted: start again with whoever is left.
  const playing = useRef(family.activeId);
  useEffect(() => {
    const gone = playing.current && !family.children.some((c) => c.id === playing.current);
    playing.current = family.activeId;
    if (!gone) return;
    narrator.cancel();
    if (!family.children.length) setSettingsOpen(false);
    setScreen(startScreen(family.children.length));
  }, [family]);

  // Any tap or key counts as a user gesture that can unlock audio.
  useEffect(() => {
    const unlock = () => sfx.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const goHome = useCallback(() => setScreen({ name: 'home' }), []);
  const closeGate = useCallback(() => setGate(null), []);
  const openSettings = useCallback(
    () => setGate({ reason: 'Settings are for grown-ups.', then: () => setSettingsOpen(true) }),
    [],
  );
  const closeSettings = () => {
    setSettingsOpen(false);
    // Don't stay inside a game that has just been hidden.
    const activity = activityOf(screen);
    if (activity && profile?.access[activity] === 'hide') goHome();
  };

  const openActivity = (id: ActivityId) => {
    const open = () => setScreen(OPENS[id]);
    if (profile?.access[id] === 'lock') setGate({ reason: 'This game is locked.', then: open });
    else open();
  };

  const openForm = (childId?: string) => {
    setSettingsOpen(false);
    narrator.cancel();
    setScreen((current) => ({ name: 'profile', childId, returnTo: current }));
  };
  const inputEnabled = !settingsOpen && !gate;

  let content;
  switch (screen.name) {
    case 'profile': {
      const { childId, returnTo } = screen;
      // Adding or editing starts in Settings, so it ends there too.
      const back = () => {
        setScreen(returnTo ?? { name: 'welcome' });
        setSettingsOpen(true);
      };
      content = (
        <ProfileForm
          key={childId ?? 'new'}
          child={family.children.find((c) => c.id === childId)}
          onDone={returnTo ? back : () => setScreen({ name: 'welcome' })}
          onCancel={returnTo ? back : undefined}
        />
      );
      break;
    }
    case 'who':
      content = <WhoIsPlaying onPick={goHome} onOpenSettings={openSettings} />;
      break;
    case 'welcome':
      content = <Welcome onStart={goHome} />;
      break;
    case 'home':
      content = (
        <Home onOpen={openActivity} onSwitchChild={() => setScreen({ name: 'who' })} onOpenSettings={openSettings} />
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
    case 'bedtime':
      content = (
        <Bedtime
          inputEnabled={inputEnabled}
          onHome={goHome}
          onOpenSettings={openSettings}
          onWake={() => setGate({ reason: 'Planet of Tots is asleep.', then: goHome })}
        />
      );
      break;
  }

  return (
    <>
      {content}
      {settingsOpen && <SettingsPanel onClose={closeSettings} onAddChild={() => openForm()} onEditChild={openForm} />}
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
