import { BuddyDefs, BuddyHead } from '../components/buddies/Buddies';
import { Avatar } from '../components/Avatar';
import { Sticker } from '../components/Creature';
import { FloatingFriends } from '../components/FloatingFriends';
import { Wizard } from '../components/wizard/Wizards';
import { Icon } from '../components/Icon';
import { ThemeScene } from '../components/ThemeScene';
import { ParentBar } from '../components/ParentBar';
import { ACTIVITIES, type ActivityId } from '../data/activities';
import { useApp } from '../state/AppContext';
import './home.css';

interface Props {
  onOpen: (id: ActivityId) => void;
  onSwitchChild: () => void;
  onOpenSettings: () => void;
  onTipRead?: () => void;
}

/** The toys are pictures of the ones in the opening. */
const Toy = ({ of, as }: { of: string; as: string }) => <img className={as} src={`${import.meta.env.BASE_URL}planet/card-${of}.webp`} alt="" />;

/** From the game itself. */
const Space = ({ of, as }: { of: string; as: string }) => <img className={as} src={`${import.meta.env.BASE_URL}space/${of}.webp`} alt="" />;

const ART: Record<ActivityId, JSX.Element> = {
  find: <Toy of="find" as="art-find" />,
  playground: <Toy of="keys" as="art-keys" />,
  animals: (
    <>
      <Toy of="hill" as="art-ground" />
      <span className="art-stickers">
        <Sticker id="lion" />
        <Sticker id="parrot" />
        <Sticker id="cow" />
      </span>
    </>
  ),
  wizards: (
    <>
      <Toy of="castle" as="art-ground" />
      <svg className="art-wizards" viewBox="-90 -300 400 310">
        <Wizard id="pip" mood="smile" />
        <g transform="translate(236 0) scale(-1 1)">
          <Wizard id="grumble" mood="grumpy" />
        </g>
      </svg>
    </>
  ),
  band: (
    <svg className="art-band" viewBox="-135 -62 270 124">
      <BuddyDefs />
      <g transform="translate(-88 12) scale(0.86) rotate(-6)">
        <BuddyHead id="cow" />
      </g>
      <g transform="translate(88 12) scale(0.86) rotate(6)">
        <BuddyHead id="duck" />
      </g>
      <BuddyHead id="dog" />
      <text x={-54} y={-34} fontSize={38} fill="#ffe795">♪</text>
      <text x={42} y={-34} fontSize={38} fill="#a8f0dc">♫</text>
    </svg>
  ),
  rocket: (
    <>
      <Space of="saturn" as="art-saturn" />
      <Space of="mars" as="art-mars" />
      <Space of="rocket" as="art-rocket" />
    </>
  ),
  bedtime: (
    <>
      <Toy of="moon" as="art-moon" />
      <svg className="art-cat" viewBox="-55 -58 110 110">
        <BuddyDefs />
        <BuddyHead id="cat" asleep />
      </svg>
      <Toy of="cloud" as="art-bed" />
    </>
  ),
};

export function Home({ onOpen, onSwitchChild, onOpenSettings, onTipRead }: Props) {
  const { family, profile } = useApp();
  const activities = ACTIVITIES.filter((a) => profile?.access[a.id] !== 'hide');

  return (
    <div className="screen">
      <ThemeScene variant="home" />
      <ParentBar onOpenSettings={onOpenSettings} onTipRead={onTipRead} />
      <FloatingFriends variant="home" />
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
        {activities.length === 0 && <p className="home-empty">All the games are hidden. A grown-up can bring them back: tap Grown-ups, then Games.</p>}
        <div className={`activity-grid count-${activities.length}`}>
          {activities.map((a) => {
            const locked = profile?.access[a.id] === 'lock';
            return (
              <button key={a.id} type="button" className={`activity-card ${a.id}${locked ? ' locked' : ''}`} onClick={() => onOpen(a.id)}>
                <span className="activity-art" aria-hidden="true">
                  {ART[a.id]}
                </span>
                <span className="activity-name">
                  {a.name}
                  {/* Little ones can't read it, so it is only there to be read aloud. */}
                  <span className={locked ? 'activity-note' : 'sr-only'}>{locked ? 'Ask a grown-up' : a.desc}</span>
                </span>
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
