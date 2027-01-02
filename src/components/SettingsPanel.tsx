import { useEffect, useRef, useState } from 'react';
import { installWay } from '../lib/install';
import { useApp } from '../state/AppContext';
import { ChildTabs, ChildrenPage, GamesPage, GateSettings, PlaytimePage } from './ChildrenSettings';
import { Icon, type IconName } from './Icon';
import { InstallSettings } from './InstallSettings';
import { LovesPage } from './LovesPage';
import { SoundSettings } from './SoundSettings';
import { VoicesPage } from './VoicesPage';
import './settings.css';

export type SettingsPage = 'children' | 'games' | 'playtime' | 'loves' | 'voices' | 'sound' | 'check' | 'install';

/** Pages about one child. */
const PER_CHILD: readonly SettingsPage[] = ['games', 'playtime', 'loves', 'voices'];

interface Props {
  /** The menu, unless a grown-up is coming back to one of its pages. */
  startAt?: SettingsPage;
  onClose: () => void;
  onAddChild: () => void;
  onEditChild: (id: string) => void;
  onTour: () => void;
}

/** For grown-ups: a short menu, with one thing on each page behind it. */
export function SettingsPanel({ startAt, onClose, onAddChild, onEditChild, onTour }: Props) {
  const { family } = useApp();
  const [page, setPage] = useState<SettingsPage | null>(startAt ?? null);
  /** Stays the same from page to page. */
  const [childId, setChildId] = useState(family.activeId);
  const child = family.children.find((c) => c.id === childId) ?? family.children[0];
  const backdrop = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  // Not the Close button: an Enter still held down from the grown-ups check would press it.
  useEffect(() => box.current?.focus(), []);

  const turnTo = (next: SettingsPage | null) => {
    setPage(next);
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

  if (!child) return null;
  const only = family.children.length === 1 ? child : null;
  const names = family.children.map((c) => c.name);

  const menu: { id: SettingsPage; icon: IconName; name: string; now: string }[] = [
    { id: 'children', icon: 'grownups', name: 'Children', now: only ? 'Add, change or delete' : names.join(', ') },
    { id: 'games', icon: 'games', name: 'Games', now: `Choose what ${only?.name ?? 'each child'} can play` },
    { id: 'playtime', icon: 'clock', name: 'Playtime', now: !only ? 'Minutes a day for each child' : only.minutes ? `${only.minutes} minutes a day` : 'No limit set' },
    { id: 'loves', icon: 'heart', name: `What ${only?.name ?? 'they'} ${only ? 'loves' : 'love'}`, now: 'Favourites and ideas to try' },
    { id: 'voices', icon: 'mic', name: 'Family voices', now: 'Record your own voice' },
    { id: 'sound', icon: 'speaker', name: 'Sound and screen', now: 'Voice, sounds, animations' },
    { id: 'check', icon: 'lock', name: 'Grown-ups check', now: family.pin ? 'Opens with your PIN' : 'Opens with multiplication' },
    { id: 'install', icon: 'download', name: 'Install as an app', now: installWay() === 'installed' ? 'Installed on this device' : 'Put it on your home screen' },
  ];
  const title = page === 'loves' ? `What ${child.name} loves` : (menu.find((m) => m.id === page)?.name ?? 'Grown-ups');

  return (
    // A tap outside closes the menu, but never a page: a recording could be lost.
    <div ref={backdrop} className="modal-backdrop" onClick={page ? undefined : onClose}>
      <div ref={box} tabIndex={-1} className={page ? 'modal' : 'modal grown-ups-menu'} role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(e) => e.stopPropagation()}>
        <div className={page ? 'modal-head with-back' : 'modal-head'}>
          {page && (
            <button type="button" className="icon-btn page-back" onClick={() => turnTo(null)} aria-label="Back to the menu">
              <Icon name="back" />
            </button>
          )}
          <h2 id="settings-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        {!page && (
          <>
            <ul className="menu-list">
              {menu.map((m) => (
                <li key={m.id}>
                  <button type="button" className={`menu-row ${m.id}`} onClick={() => turnTo(m.id)}>
                    <span className="menu-icon">
                      <Icon name={m.icon} size={24} />
                    </span>
                    <span className="menu-text">
                      <span className="setting-label">{m.name}</span>
                      <span className="setting-hint">{m.now}</span>
                    </span>
                    <Icon name="next" size={20} />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-soft tour-again" onClick={onTour}>
              <Icon name="play" size={18} /> Show me around
            </button>
            <p className="privacy-note">Profiles, settings, playtime and family recordings are saved only on this device. Nothing is sent anywhere.</p>
          </>
        )}

        {page && PER_CHILD.includes(page) && <ChildTabs child={child} onChoose={setChildId} />}
        {page === 'children' && <ChildrenPage onAdd={onAddChild} onEdit={onEditChild} />}
        {page === 'games' && <GamesPage child={child} />}
        {page === 'playtime' && <PlaytimePage child={child} />}
        {/* A new child gets a fresh page, not the last one's recording or totals. */}
        {page === 'loves' && <LovesPage key={child.id} child={child} />}
        {page === 'voices' && <VoicesPage key={child.id} child={child} />}
        {page === 'sound' && <SoundSettings />}
        {page === 'check' && <GateSettings />}
        {page === 'install' && <InstallSettings />}
      </div>
    </div>
  );
}
