import { Avatar } from '../components/Avatar';
import { Sticker } from '../components/Creature';
import { FloatingFriends } from '../components/FloatingFriends';
import { Wizard } from '../components/wizard/Wizards';
import { Icon } from '../components/Icon';
import { ParentBar } from '../components/ParentBar';
import { ACTIVITIES, type ActivityId } from '../data/activities';
import { colorForChar } from '../data/characters';
import { useApp } from '../state/AppContext';

interface Props {
  onOpen: (id: ActivityId) => void;
  onSwitchChild: () => void;
  onOpenSettings: () => void;
}

function KeyCap({ char, tilt = 0 }: { char: string; tilt?: number }) {
  return (
    <span className="keycap" style={{ color: colorForChar(char), transform: `rotate(${tilt}deg)` }}>
      {char}
    </span>
  );
}

const ART: Record<ActivityId, JSX.Element> = {
  find: (
    <span className="activity-art" aria-hidden="true">
      <KeyCap char="A" tilt={-6} />
      <span className="find-arrow">→</span>
      <KeyCap char="3" tilt={5} />
    </span>
  ),
  playground: (
    <span className="activity-art scatter" aria-hidden="true">
      <KeyCap char="B" tilt={-10} />
      <KeyCap char="7" tilt={8} />
      <KeyCap char="M" tilt={-4} />
    </span>
  ),
  animals: (
    <span className="activity-art" aria-hidden="true">
      <Sticker id="lion" />
      <Sticker id="parrot" />
      <Sticker id="cow" />
    </span>
  ),
  wizards: (
    <span className="activity-art" aria-hidden="true">
      <svg className="wizard-card-art" viewBox="-90 -300 400 310">
        <Wizard id="pip" mood="smile" />
        <g transform="translate(236 0) scale(-1 1)">
          <Wizard id="grumble" mood="grumpy" />
        </g>
      </svg>
    </span>
  ),
};

export function Home({ onOpen, onSwitchChild, onOpenSettings }: Props) {
  const { family, profile } = useApp();
  const activities = ACTIVITIES.filter((a) => profile?.access[a.id] !== 'hide');

  return (
    <div className="screen">
      <ParentBar onOpenSettings={onOpenSettings} />
      <FloatingFriends />
      <main className="page home">
        {profile && (
          <div className="home-greeting">
            {family.children.length > 1 ? (
              <button type="button" className="switch-child" onClick={onSwitchChild} aria-label="Change who’s playing">
                <Avatar id={profile.avatar} size={72} />
                <span className="switch-badge">
                  <Icon name="swap" size={16} />
                </span>
              </button>
            ) : (
              <Avatar id={profile.avatar} size={72} />
            )}
            <h1>Hi, {profile.name}!</h1>
          </div>
        )}
        {activities.length === 0 && <p className="home-empty">All the games are hidden. A grown-up can bring them back in Settings.</p>}
        <div className={`activity-grid count-${activities.length}`}>
          {activities.map((a) => {
            const locked = profile?.access[a.id] === 'lock';
            return (
              <button key={a.id} type="button" className={`activity-card ${a.id}${locked ? ' locked' : ''}`} onClick={() => onOpen(a.id)}>
                {ART[a.id]}
                <span className="activity-name">{a.name}</span>
                <span className="activity-desc">{locked ? 'Ask a grown-up' : a.desc}</span>
                {locked && (
                  <span className="lock-badge" aria-hidden="true">
                    <Icon name="lock" size={24} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
