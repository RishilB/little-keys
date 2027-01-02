import { useEffect, useRef, useState } from 'react';
import { FactCard } from '../components/space/FactCard';
import { Passport } from '../components/space/Passport';
import { Planet } from '../components/space/Planet';
import { Rocket } from '../components/space/Rocket';
import { SpaceAsk } from '../components/space/SpaceAsk';
import { SpaceMap } from '../components/space/SpaceMap';
import { loadSkin, picture } from '../components/space/skins';
import '../components/space/space.css';
import { Icon } from '../components/Icon';
import { ParentBar } from '../components/ParentBar';
import { usePhoneBar } from '../components/Sky';
import { phrases } from '../data/phrases';
import { ASK_EVERY, STOPS, askAbout, nextStop, roomOf, stopOf, type Asked, type StopId } from '../data/space';
import { narrator } from '../lib/narrator';
import { passport } from '../lib/passport';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';

interface Props {
  onHome: () => void;
  onOpenSettings: () => void;
}

type Place =
  | { name: 'map' }
  | { name: 'stop'; id: StopId }
  | { name: 'ask'; asked: Asked; then: StopId }
  | { name: 'passport' };

const HINT_MS = 4500;

/** A trip from the Sun to Neptune: fly there, play with it, and hear something about it. */
export function RocketRide({ onHome, onOpenSettings }: Props) {
  const { profile, reducedMotion: calm } = useApp();
  const child = profile?.id ?? '';
  /** Under four it is names, spinning and sounds; the facts and questions come later. */
  const older = profile?.age === '4' || profile?.age === '5to6';
  const [place, setPlace] = useState<Place>({ name: 'map' });
  const [been, setBeen] = useState(() => passport.of(child));
  const [last, setLast] = useState<StopId>('earth');
  const [fact, setFact] = useState(0);
  const [hint, setHint] = useState(false);
  /** The passport has just been filled. */
  const [filled, setFilled] = useState(false);
  const touched = useRef(false);
  const sinceAsked = useRef<StopId[]>([]);
  const already = useRef<string[]>([]);
  const at = place.name === 'stop' ? place.id : null;
  const stop = at && stopOf(at);

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    return () => narrator.cancel();
  }, []);

  useEffect(() => {
    if (place.name === 'map') narrator.speak(phrases.whereToFly());
  }, [place]);

  useEffect(() => {
    if (!at) return;
    const here = stopOf(at);
    narrator.speak([phrases.thisIs(here), ...(older ? [phrases.spaceFact(here, here.facts[0])] : []), phrases.spacePlay(here)]);
    const timer = window.setTimeout(() => setHint(!touched.current), HINT_MS);
    // The next planet is ready before the rocket gets there.
    const next = nextStop(at);
    const ahead = next && window.setTimeout(() => void loadSkin(next).catch(() => undefined), 2500);
    return () => {
      window.clearTimeout(timer);
      if (ahead) window.clearTimeout(ahead);
    };
  }, [at, older]);

  const land = (id: StopId) => {
    const now = passport.stamp(child, id);
    setFilled(now.length === STOPS.length && been.length < STOPS.length);
    setBeen(now);
    setLast(id);
    setFact(0);
    setHint(false);
    touched.current = false;
    sinceAsked.current.push(id);
    setPlace({ name: 'stop', id });
  };

  /** Now and then there is a question on the way. */
  const flyTo = (id: StopId) => {
    sfx.rocket();
    const asked = older && sinceAsked.current.length >= ASK_EVERY ? askAbout(sinceAsked.current, already.current) : null;
    if (!asked) return land(id);
    sinceAsked.current = [];
    already.current.push(asked.id);
    setPlace({ name: 'ask', asked, then: id });
  };

  const toMap = () => {
    narrator.cancel();
    setPlace({ name: 'map' });
  };

  usePhoneBar('#0b1024');

  const next = at && nextStop(at);
  /** The planet on the button; Saturn needs room for its rings. */
  const small = next === 'saturn' ? 26 : 42;
  return (
    <div className="screen full-scene space-screen">
      <ParentBar title="Rocket Ride" onHome={onHome} onOpenSettings={onOpenSettings} />
      <main className="stage space-stage">
        {place.name === 'map' && (
          <SpaceMap
            been={been}
            from={last}
            calm={calm}
            onLeave={() => {
              narrator.cancel();
              sfx.rocket();
            }}
            onArrive={land}
            onPassport={() => {
              narrator.cancel();
              setPlace({ name: 'passport' });
            }}
          />
        )}
        {stop && (
          <div key={stop.id} className={`space-stop${older ? '' : ' little'}`}>
            <h2 className="stop-name">{stop.name}</h2>
            <Planet
              stop={stop}
              calm={calm}
              hint={hint}
              onTouch={() => {
                touched.current = true;
                setHint(false);
              }}
              onMoon={(moon) => {
                sfx.pop(5);
                narrator.speak(phrases.moon(moon));
              }}
              onClear={() => narrator.speak(phrases.underTheClouds())}
            />
            {older && (
              <FactCard
                facts={stop.facts}
                at={fact}
                onSay={() => narrator.speak([phrases.spaceFact(stop, stop.facts[fact])])}
                onNext={() => {
                  const to = (fact + 1) % stop.facts.length;
                  setFact(to);
                  sfx.pop(to * 3);
                  narrator.speak([phrases.spaceFact(stop, stop.facts[to])]);
                }}
              />
            )}
            <div className="stop-row">
              <button type="button" className="stop-map" onClick={toMap} aria-label="All the planets">
                <svg viewBox="0 0 32 32" aria-hidden="true">
                  <circle cx="16" cy="16" r="13" />
                  <circle cx="16" cy="16" r="7.500" />
                  <circle className="sun" cx="16" cy="16" r="3.600" />
                  <circle className="dot" cx="23" cy="13.300" r="2.400" />
                  <circle className="dot" cx="5.500" cy="23.500" r="2.800" />
                </svg>
              </button>
              {filled || !next ? (
                <button
                  type="button"
                  className="btn btn-primary space-go"
                  onClick={() => {
                    narrator.cancel();
                    setFilled(false);
                    setPlace({ name: 'passport' });
                  }}
                >
                  My passport
                  <Icon name="next" size={26} />
                </button>
              ) : (
                <button type="button" className="btn btn-primary space-go" onClick={() => flyTo(next)}>
                  Fly to {stopOf(next).name}
                  <img src={picture(next)} alt="" style={{ width: small * roomOf(next), margin: `${(-small / 2) * (roomOf(next) - 1)}px ${next === 'saturn' ? -4 : (-small / 2) * (roomOf(next) - 1)}px` }} />
                </button>
              )}
            </div>
            {!calm && <Rocket className="stop-rocket" />}
          </div>
        )}
        {place.name === 'ask' && <SpaceAsk key={place.asked.id} asked={place.asked} calm={calm} onDone={() => { sfx.rocket(); land(place.then); }} />}
        {place.name === 'passport' && (
          <Passport
            name={profile?.name ?? ''}
            been={been}
            calm={calm}
            onFly={flyTo}
            onBack={toMap}
          />
        )}
      </main>
    </div>
  );
}
