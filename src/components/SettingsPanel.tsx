import { useEffect, useRef, useState } from 'react';
import { phrases } from '../data/phrases';
import { useFullscreen } from '../hooks/useFullscreen';
import { RECORDED_VOICE, narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp, type KeyboardSetting, type MotionSetting, type VoiceSource } from '../state/AppContext';
import { ChildrenSettings, GateSettings, type ChildPage } from './ChildrenSettings';
import { Icon } from './Icon';
import { InstallSettings } from './InstallSettings';
import { LovesPage } from './LovesPage';
import { Segmented } from './Segmented';
import { VoicesPage } from './VoicesPage';

interface Props {
  onClose: () => void;
  onAddChild: () => void;
  onEditChild: (id: string) => void;
}

function useVoices() {
  const [voices, setVoices] = useState(() => narrator.englishVoices());
  useEffect(() => narrator.onVoicesChanged(() => setVoices(narrator.englishVoices())), []);
  return voices;
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="setting-row">
      <span>
        <span className="setting-label">{label}</span>
        {hint && <span className="setting-hint">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function SettingsPanel({ onClose, onAddChild, onEditChild }: Props) {
  const { family, profile, settings, updateSettings } = useApp();
  const [page, setPage] = useState<{ name: ChildPage; childId: string } | null>(null);
  /** Back to the same child's tab. */
  const [lastChild, setLastChild] = useState<string>();
  const backdrop = useRef<HTMLDivElement>(null);
  const voices = useVoices();
  const fullscreen = useFullscreen();
  const box = useRef<HTMLDivElement>(null);

  // Once only: moving the focus on every change would scroll the panel back to the top.
  // Not the Close button: an Enter still held down from the grown-ups check would press it.
  useEffect(() => box.current?.focus(), []);

  const turnTo = (next: typeof page) => {
    setPage(next);
    if (next) setLastChild(next.childId);
    backdrop.current?.scrollTo(0, 0);
    box.current?.focus();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (page) setPage(null);
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, page]);

  const testVoice = () => {
    sfx.unlock();
    narrator.speak(phrases.voiceTest(profile?.name ?? 'friend'));
  };

  const active = narrator.activeVoice();
  const recorded = narrator.recordedAvailable;
  const usingDevice = !recorded || settings.voiceSource === 'device';

  const pageChild = page && family.children.find((c) => c.id === page.childId);
  if (page && pageChild) {
    return (
      <div ref={backdrop} className="modal-backdrop">
        <div ref={box} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <div className="modal-head with-back">
            <button type="button" className="icon-btn page-back" onClick={() => turnTo(null)} aria-label="Back to settings">
              <Icon name="back" />
            </button>
            <h2 id="settings-title">{page.name === 'loves' ? `What ${pageChild.name} loves` : 'Family voices'}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
              <Icon name="close" />
            </button>
          </div>
          {page.name === 'loves' ? <LovesPage child={pageChild} /> : <VoicesPage child={pageChild} />}
        </div>
      </div>
    );
  }

  return (
    <div ref={backdrop} className="modal-backdrop" onClick={onClose}>
      <div ref={box} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="settings-title">Grown-up settings</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <Icon name="close" />
          </button>
        </div>

        <ChildrenSettings onAdd={onAddChild} onEdit={onEditChild} startWith={lastChild} onPage={(name, childId) => turnTo({ name, childId })} />
        <GateSettings />

        <section className="settings-section">
          <h3>Sound</h3>
          <Toggle label="Voice narration" hint="Instructions, letter names and praise" checked={settings.narration} onChange={(v) => updateSettings({ narration: v })} />
          <Toggle label="Sound effects" hint="Soft chimes and pops" checked={settings.sfx} onChange={(v) => updateSettings({ sfx: v })} />
          {recorded && (
            <Segmented<VoiceSource>
              label="Voice"
              value={settings.voiceSource}
              options={[
                { value: 'recorded', label: RECORDED_VOICE.label },
                { value: 'device', label: 'Device voice' },
              ]}
              onChange={(v) => updateSettings({ voiceSource: v })}
            />
          )}
          <div className="setting-row stacked">
            <label className="setting-label" htmlFor="voice-select">
              {recorded ? 'Device voice' : 'Voice'}
            </label>
            {!recorded || usingDevice ? null : (
              <p className="setting-hint">Used only if a recording is missing.</p>
            )}
            {narrator.supported ? (
              <div className="voice-row">
                <select
                  id="voice-select"
                  value={settings.voiceURI ?? ''}
                  onChange={(e) => updateSettings({ voiceURI: e.target.value || null })}
                >
                  <option value="">Automatic{active && !settings.voiceURI ? ` (${active.name})` : ''}</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} — {v.lang}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-soft" onClick={testVoice} disabled={!settings.narration}>
                  <Icon name="play" size={18} /> Test
                </button>
              </div>
            ) : (
              <p className="setting-hint">This browser can’t speak. Everything still works with on-screen text.</p>
            )}
          </div>
          <Segmented
            label="Speaking speed"
            value={String(settings.speechRate)}
            options={[
              { value: '0.7', label: 'Slow' },
              { value: '0.85', label: 'Gentle' },
              { value: '1', label: 'Normal' },
            ]}
            onChange={(v) => updateSettings({ speechRate: Number(v) })}
          />
        </section>

        <section className="settings-section">
          <h3>Display</h3>
          <Segmented<MotionSetting>
            label="Animations"
            value={settings.motion}
            options={[
              { value: 'system', label: 'Match device' },
              { value: 'reduced', label: 'Calm' },
              { value: 'full', label: 'Playful' },
            ]}
            onChange={(v) => updateSettings({ motion: v })}
          />
          <Segmented<KeyboardSetting>
            label="On-screen keyboard"
            value={settings.onScreenKeyboard}
            options={[
              { value: 'auto', label: 'Touch devices' },
              { value: 'show', label: 'Always' },
              { value: 'hide', label: 'Never' },
            ]}
            onChange={(v) => updateSettings({ onScreenKeyboard: v })}
          />
          {fullscreen.supported && (
            <div className="setting-row">
              <span className="setting-label">Full screen</span>
              <button type="button" className="btn btn-soft" onClick={fullscreen.toggle}>
                <Icon name={fullscreen.isFullscreen ? 'shrink' : 'expand'} size={18} />
                {fullscreen.isFullscreen ? 'Exit full screen' : 'Enter full screen'}
              </button>
            </div>
          )}
        </section>

        <InstallSettings />

        <p className="privacy-note">
          Planet of Tots saves profiles, settings, playtime and family recordings only on this device. Nothing is sent anywhere.
        </p>
        <p className="privacy-note">
          Most animal sounds are real recordings that people have kindly made free for everyone. <a href={`${import.meta.env.BASE_URL}sounds/CREDITS.md`} target="_blank" rel="noreferrer">All sound credits</a>
        </p>
      </div>
    </div>
  );
}
