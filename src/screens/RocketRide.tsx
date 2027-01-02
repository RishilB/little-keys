import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { FactCard } from '../components/space/FactCard';
import { Planet } from '../components/space/Planet';
import { SpaceAsk } from '../components/space/SpaceAsk';
import { SpaceMap, plan } from '../components/space/SpaceMap';
import { picture } from '../components/space/skins';
import { SpaceWindow, type Spot } from '../components/space/spaceWindow';
import '../components/space/space.css';
import { Icon } from '../components/Icon';
import { ParentBar } from '../components/ParentBar';
import { usePhoneBar } from '../components/Sky';
import { phrases } from '../data/phrases';
import { ASK_EVERY, askAbout, nextStop, roomOf, stopOf, type Asked, type Fact, type Moon, type MoonId, type StopId } from '../data/space';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';

interface Props {
  onHome: () => void;
  onOpenSettings: () => void;
}

/** What is in front of the window. Between planets there is nothing: only space. */
type Place = 'map' | 'stop';
/** The words and buttons of a planet wait out of sight until the rocket is there. */
type Phase = 'here' | 'leaving' | 'coming';

const HINT_MS = 4500;
/** The old planet's words are gone by then. */
const LEAVE_MS = 320;
/** Without the window, planets only grow and shrink. */
const PLAIN_MS = 900;
/** How long a tap on a moon waits for its surface; then a picture has to do. */
const MOON_WAIT_MS = 2500;

/** A trip from the Sun to Neptune: fly there, play with it, and hear something about it. */
export function RocketRide({ onHome, onOpenSettings }: Props) {
  const { profile, reducedMotion: calm } = useApp();
  /** Under four it is names, spinning and sounds; the facts and questions come later. */
  const older = profile?.age === '4' || profile?.age === '5to6';
  const [place, setPlace] = useState<Place>('map');
  const [at, setAt] = useState<StopId | null>(null);
  const [phase, setPhase] = useState<Phase>('coming');
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState<Asked | null>(null);
  /** Where the rocket is, or was last. */
  const [last, setLast] = useState<StopId>('earth');
  const [fact, setFact] = useState(0);
  /** Everywhere starts with the first thing a child hasn't heard there yet. */
  const heard = useRef<Partial<Record<StopId | MoonId, number>>>({});
  const fresh = (place: StopId | MoonId, facts: Fact[]) => (heard.current[place] ?? 0) % facts.length;
  const tell = (place: StopId | MoonId, n: number) => void (heard.current[place] = n + 1);
  /** The moon we are close to, and whether we are on the way back from it. */
  const [moon, setMoon] = useState<Moon | null>(null);
  const [near, setNear] = useState(false);
  const [moonFact, setMoonFact] = useState(0);
  const [hint, setHint] = useState(false);
  const touched = useRef(false);
  const sinceAsked = useRef<StopId[]>([]);
  const already = useRef<string[]>([]);
  const stop = at && stopOf(at);
  const here = place === 'stop' && phase === 'here';

  const glass = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement | null>(null);
  const showMap = useCallback((el: HTMLDivElement | null) => {
    map.current = el;
    // Grows out of a planet: the window says how far.
    if (el && backing.current) el.style.opacity = '0';
  }, []);
  /** On the way from a planet back to the map. */
  const backing = useRef(false);
  const [scene, setScene] = useState<SpaceWindow | null>(null);
  const timers = useRef<number[]>([]);
  const later = (ms: number, then: () => void) => void timers.current.push(window.setTimeout(then, ms));

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    return () => {
      narrator.cancel();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  // The window stays open for the whole trip.
  useLayoutEffect(() => {
    const canvas = document.createElement('canvas');
    glass.current!.append(canvas);
    let made: SpaceWindow | null = null;
    const lost = () => {
      setScene(null);
      setBusy(false);
      setPhase('here');
    };
    canvas.addEventListener('webglcontextlost', lost);
    try {
      const scene = (made = new SpaceWindow(canvas, calm));
      scene.onZoom = (k, x, y, scale) => {
        const el = map.current;
        const spot = zoomed.current;
        if (!el || !spot) return;
        el.style.transform = `translate(${x - spot.x * scale}px, ${y - spot.y * scale}px) scale(${scale})`;
        el.style.opacity = String(Math.max(0, 1 - k * 1.7));
      };
      const measure = () => scene.resize(glass.current!.clientWidth, glass.current!.clientHeight);
      measure();
      const seen = new ResizeObserver(measure);
      seen.observe(glass.current!);
      void scene.prepare('earth').catch(() => undefined);
      setScene(scene);
      return () => {
        seen.disconnect();
        canvas.removeEventListener('webglcontextlost', lost);
        scene.close();
        canvas.remove();
        setScene(null);
      };
    } catch {
      made?.close();
      canvas.remove();
    }
  }, [calm]);

  useEffect(() => {
    if (place === 'map') narrator.speak(phrases.whereToFly());
  }, [place]);

  useEffect(() => {
    if (!at || !here) return;
    const planet = stopOf(at);
    const first = fresh(at, planet.facts);
    if (older) {
      setFact(first);
      tell(at, first);
    }
    narrator.speak([phrases.thisIs(planet), ...(older ? [phrases.spaceFact(planet, planet.facts[first])] : []), phrases.spacePlay(planet), ...(planet.moons.length ? [phrases.tapAMoon()] : [])]);
    planet.moons.forEach((m) => void scene?.prepare(m.id).catch(() => undefined));
    const timer = window.setTimeout(() => setHint(!touched.current), HINT_MS);
    // The next planet is ready before the rocket gets there.
    const next = nextStop(at);
    const ahead = next && window.setTimeout(() => void scene?.prepare(next).catch(() => undefined), 1800);
    return () => {
      window.clearTimeout(timer);
      if (ahead) window.clearTimeout(ahead);
    };
  }, [at, here, older, scene]);

  /** Where a planet is on the map. */
  const zoomed = useRef<Spot | null>(null);
  const spotOf = (id: StopId): Spot => {
    const el = glass.current!;
    return (zoomed.current = plan(el.clientWidth, el.clientHeight).spots[id]);
  };

  const land = (id: StopId) => {
    setLast(id);
    setFact(fresh(id, stopOf(id).facts));
    setMoon(null);
    setNear(false);
    setHint(false);
    setAsked(null);
    setBusy(false);
    touched.current = false;
    sinceAsked.current.push(id);
    setAt(id);
    setPlace('stop');
    setPhase('here');
  };

  const flyTo = (id: StopId) => {
    if (busy) return;
    setBusy(true);
    const planet = stopOf(id);
    const away = id !== last;
    if (away) narrator.speak([phrases.letsFly(planet)]);
    else narrator.cancel();
    sfx.rocket(away ? 4.5 : 1.5);

    // Now and then there is a question on the way.
    const question = older && away && sinceAsked.current.length >= ASK_EVERY ? askAbout(sinceAsked.current, already.current) : null;
    const ask = question
      ? () => {
          sinceAsked.current = [];
          already.current.push(question.id);
          setAsked(question);
        }
      : undefined;
    const coming = () => {
      setAt(id);
      setPhase('coming');
    };

    if (!scene) {
      setPhase('leaving');
      later(PLAIN_MS, () => {
        coming();
        if (!ask) return land(id);
        plainTo.current = id;
        setPlace('stop');
        ask();
      });
      return;
    }
    const go = () => (away ? scene.fly(id, () => land(id), ask) : land(id));
    if (scene.at) {
      if (!away) return land(id);
      setPhase('leaving');
      setPlace('stop');
      go();
      later(LEAVE_MS, coming);
      return;
    }
    // Out of the map: first to where the rocket is.
    coming();
    scene.zoomIn(last, spotOf(last), () => {
      setPlace('stop');
      go();
    });
  };
  /** Only without the window: where to go after the question. */
  const plainTo = useRef<StopId | null>(null);

  const goOn = () => {
    setAsked(null);
    sfx.rocket(3);
    if (scene) scene.goOn();
    else if (plainTo.current) land(plainTo.current);
  };

  const sayMoon = (m: Moon, n: number) => {
    setMoonFact(n);
    tell(m.id, n);
    narrator.speak([phrases.moonFact(m, m.facts[n])]);
  };
  const toMoon = async (m: Moon, where: () => Spot | null) => {
    if (busy || moon || !here) return;
    touched.current = true;
    setHint(false);
    setBusy(true);
    sfx.pop(5);
    sayMoon(m, older ? fresh(m.id, m.facts) : 0);
    if (scene && !scene.isReady(m.id)) await Promise.race([scene.prepare(m.id).catch(() => undefined), new Promise((done) => later(MOON_WAIT_MS, () => done(null)))]);
    sfx.rocket(1.5);
    setMoon(m);
    setNear(true);
    if (scene) scene.toMoon(m.id, where, () => setBusy(false));
    else later(PLAIN_MS, () => setBusy(false));
  };
  const leaveMoon = () => {
    if (busy || !moon || !stop) return;
    setBusy(true);
    setNear(false);
    sfx.pop(2);
    narrator.speak([phrases.thisIs(stop)]);
    // In the same picture as the last of the window's moon, the small one is back.
    const back = () =>
      flushSync(() => {
        setMoon(null);
        setBusy(false);
      });
    if (scene) scene.leaveMoon(back);
    else later(PLAIN_MS, back);
  };

  const toMap = () => {
    if (busy) return;
    narrator.cancel();
    if (!scene?.at) {
      setAt(null);
      setPlace('map');
      return;
    }
    setBusy(true);
    setPhase('leaving');
    setPlace('map');
    backing.current = true;
    scene.zoomOut(spotOf(last), () => {
      backing.current = false;
      setAt(null);
      setBusy(false);
      map.current?.removeAttribute('style');
    });
  };

  // Above the scene, and the same colour as the top of it.
  usePhoneBar('#151829');

  const next = at && nextStop(at);
  /** The planet on a button; Saturn needs room for its rings. */
  const onButton = (id: StopId) => {
    const small = id === 'saturn' ? 26 : 42;
    const spare = (-small / 2) * (roomOf(id) - 1);
    return { width: small * roomOf(id), margin: `${spare}px ${id === 'saturn' ? -4 : spare}px` };
  };
  return (
    <div className="screen full-scene space-screen">
      <ParentBar title="Rocket Ride" onHome={onHome} onOpenSettings={onOpenSettings} />
      <main className="stage space-stage" onPointerDown={() => busy && !asked && scene?.hurry()}>
        <div className="space-glass" ref={glass} aria-hidden="true" />
        {place === 'map' && (
          <div ref={showMap} className="map-zoom">
            <SpaceMap from={last} busy={busy} onFly={flyTo} />
          </div>
        )}
        {stop && (place === 'stop' || busy) && (
          <div key={stop.id} className={`space-stop ${scene ? phase : `plain ${phase}`}${older ? '' : ' little'}`}>
            <h2 key={`name-${near && moon ? moon.id : stop.id}`} className="stop-name">{near && moon ? moon.name : stop.name}</h2>
            <Planet
              stop={stop}
              calm={calm}
              scene={scene}
              here={here}
              hint={hint}
              onTouch={() => {
                touched.current = true;
                setHint(false);
              }}
              moon={moon}
              near={near}
              onMoon={toMoon}
              onBack={leaveMoon}
              onClear={() => narrator.speak(phrases.underTheClouds())}
            />
            {older && near && moon && (
              <FactCard
                key={`facts-${moon.id}`}
                facts={moon.facts}
                at={moonFact}
                onSay={() => narrator.speak([phrases.moonFact(moon, moon.facts[moonFact])])}
                onNext={() => {
                  const to = (moonFact + 1) % moon.facts.length;
                  sfx.pop(to * 3);
                  sayMoon(moon, to);
                }}
              />
            )}
            {older && !(near && moon) && (
              <FactCard
                key={`facts-${stop.id}`}
                facts={stop.facts}
                at={fact}
                onSay={() => narrator.speak([phrases.spaceFact(stop, stop.facts[fact])])}
                onNext={() => {
                  const to = (fact + 1) % stop.facts.length;
                  setFact(to);
                  tell(stop.id, to);
                  sfx.pop(to * 3);
                  narrator.speak([phrases.spaceFact(stop, stop.facts[to])]);
                }}
              />
            )}
            {near && moon ? (
              <div className="stop-row" key="moon">
                <button type="button" className="btn btn-primary space-go space-back" onClick={leaveMoon}>
                  <svg className="zoom-out" viewBox="0 0 32 32" aria-hidden="true">
                    <circle cx="13.500" cy="13.500" r="9.500" />
                    <path d="M20.800 20.800 28 28M9 13.500h9" />
                  </svg>
                  Back to {stop.name}
                  <img src={picture(stop.id)} alt="" style={onButton(stop.id)} />
                </button>
              </div>
            ) : (
              <div className="stop-row" key="stop">
                {next && (
                  <button type="button" className="stop-map" onClick={toMap} aria-label="All the planets">
                    <svg viewBox="0 0 32 32" aria-hidden="true">
                      <circle cx="16" cy="16" r="13" />
                      <circle cx="16" cy="16" r="7.500" />
                      <circle className="sun" cx="16" cy="16" r="3.600" />
                      <circle className="dot" cx="23" cy="13.300" r="2.400" />
                      <circle className="dot" cx="5.500" cy="23.500" r="2.800" />
                    </svg>
                  </button>
                )}
                {!next ? (
                  <button type="button" className="btn btn-primary space-go" onClick={toMap}>
                    <Icon name="back" size={26} />
                    All the planets
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary space-go" onClick={() => flyTo(next)}>
                    Fly to {stopOf(next).name}
                    <img src={picture(next)} alt="" style={onButton(next)} />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        {asked && <SpaceAsk key={asked.id} asked={asked} calm={calm} onDone={goOn} />}
      </main>
    </div>
  );
}
