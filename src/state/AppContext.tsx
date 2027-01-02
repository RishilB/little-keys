import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import type { ContentId } from '../data/characters';
import { loadFamily, saveFamily, withChild, withoutChild, type ChildProfile, type Family } from '../lib/family';
import { diary } from '../lib/diary';
import { familyVoice } from '../lib/familyVoice';
import { playTime } from '../lib/playTime';
import type { SequenceMode } from '../lib/sequence';
import { loadJSON, saveJSON } from '../lib/storage';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';

export type MotionSetting = 'system' | 'reduced' | 'full';
export type KeyboardSetting = 'auto' | 'show' | 'hide';

export type VoiceSource = 'recorded' | 'device';

export interface Settings {
  narration: boolean;
  /** Natural recorded voice when available, otherwise the browser's own voice. */
  voiceSource: VoiceSource;
  sfx: boolean;
  voiceURI: string | null;
  speechRate: number;
  motion: MotionSetting;
  onScreenKeyboard: KeyboardSetting;
  lastContent: ContentId;
  lastSequence: SequenceMode;
}

const SETTINGS_KEY = 'planet-of-tots.settings.v1';

export const DEFAULT_SETTINGS: Settings = {
  narration: true,
  voiceSource: 'recorded',
  sfx: true,
  voiceURI: null,
  speechRate: 0.85,
  motion: 'system',
  onScreenKeyboard: 'auto',
  lastContent: 'numbers',
  lastSequence: 'order',
};

interface AppState {
  family: Family;
  /** Whoever is playing now. */
  profile: ChildProfile | null;
  /** Adds a new child, or updates one that is already there. */
  saveChild: (child: ChildProfile) => void;
  deleteChild: (id: string) => void;
  playAs: (id: string) => void;
  setPin: (pin: string | null) => void;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  reducedMotion: boolean;
  coarsePointer: boolean;
}

const AppContext = createContext<AppState | null>(null);

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [family, setFamily] = useState<Family>(loadFamily);
  const profile = family.children.find((c) => c.id === family.activeId) ?? null;
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...(loadJSON<Partial<Settings>>(SETTINGS_KEY) ?? {}),
  }));

  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const coarsePointer = useMediaQuery('(pointer: coarse)');
  const reducedMotion = settings.motion === 'reduced' || (settings.motion === 'system' && systemReduced);

  const changeFamily = useCallback((change: (prev: Family) => Family) => {
    setFamily((prev) => {
      const next = change(prev);
      saveFamily(next);
      return next;
    });
  }, []);

  const saveChild = useCallback(
    (child: ChildProfile) => changeFamily((f) => withChild(f, { ...child, name: child.name.trim() })),
    [changeFamily],
  );
  const deleteChild = useCallback(
    (id: string) => {
      // Everything about them goes too.
      playTime.forget(id);
      diary.forget(id);
      void familyVoice.forget(id);
      changeFamily((f) => withoutChild(f, id));
    },
    [changeFamily],
  );
  const playAs = useCallback(
    (id: string) => {
      // Straight away: the greeting that follows may be in the family's own voice.
      familyVoice.child = diary.child = id;
      changeFamily((f) => ({ ...f, activeId: id }));
    },
    [changeFamily],
  );
  const setPin = useCallback((pin: string | null) => changeFamily((f) => ({ ...f, pin })), [changeFamily]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveJSON(SETTINGS_KEY, next);
      return next;
    });
  }, []);

  // Keep the audio engines in sync with settings.
  useEffect(() => {
    narrator.enabled = settings.narration;
    narrator.voiceURI = settings.voiceURI;
    narrator.rate = settings.speechRate;
    narrator.useRecorded = settings.voiceSource === 'recorded';
  }, [settings.narration, settings.voiceURI, settings.speechRate, settings.voiceSource]);

  useEffect(() => {
    void narrator.loadRecordedVoice();
    void familyVoice.load();
  }, []);

  useEffect(() => {
    sfx.enabled = settings.sfx;
  }, [settings.sfx]);

  useEffect(() => {
    familyVoice.child = diary.child = profile?.id ?? null;
  }, [profile?.id]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = profile?.theme ?? 'sunshine';
  }, [profile?.theme]);

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full';
  }, [reducedMotion]);

  const value = useMemo(
    () => ({ family, profile, saveChild, deleteChild, playAs, setPin, settings, updateSettings, reducedMotion, coarsePointer }),
    [family, profile, saveChild, deleteChild, playAs, setPin, settings, updateSettings, reducedMotion, coarsePointer],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
