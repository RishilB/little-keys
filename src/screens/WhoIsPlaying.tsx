import { Avatar } from '../components/Avatar';
import { ParentBar } from '../components/ParentBar';
import { phrases } from '../data/phrases';
import type { ChildProfile } from '../lib/family';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';

/** Children find their own picture. The tap also lets the browser play sound. */
export function WhoIsPlaying({ onPick, onOpenSettings }: { onPick: () => void; onOpenSettings: () => void }) {
  const { family, playAs } = useApp();

  const pick = (child: ChildProfile) => {
    playAs(child.id);
    sfx.unlock();
    narrator.speak(phrases.greeting(child.name));
    sfx.success();
    onPick();
  };

  return (
    <div className="screen">
      <ParentBar onOpenSettings={onOpenSettings} />
      <main className="page who">
        <h1>Who’s playing?</h1>
        <div className={`who-grid count-${family.children.length}`}>
          {family.children.map((c) => (
            <button key={c.id} type="button" className="who-card" data-theme={c.theme} onClick={() => pick(c)}>
              <span className="who-art">
                <Avatar id={c.avatar} size={150} />
              </span>
              <span className="who-name">{c.name}</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
