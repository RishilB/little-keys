import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { ChildProfile } from '../../lib/family';
import { sfx } from '../../lib/sfx';
import { useApp, useMediaQuery } from '../../state/AppContext';
import { Icon } from '../Icon';
import { FILM_S, NAME_AT, between, ease, filmPose, horizonPose, light, nameY, zoom, type Pose } from './film';
import { Setup } from './Setup';
import { Wordmark } from './Wordmark';
import { World } from './world';
import './arrival.css';

/** The film, then for a new family the landing page and three questions, then away to the app beneath. */
type Stage = 'film' | 'landing' | 'setup' | 'leaving';

interface Props {
  /** Nobody has been added yet. */
  first: boolean;
  /** Without the film, when the last child has just been deleted. */
  skipFilm?: boolean;
  /** The app can be put in place beneath, ready to be seen. */
  onReveal: () => void;
  onChild: (child: ChildProfile) => void;
  onDone: () => void;
}

/** The app gets this long to settle beneath before we fade: starting it can hold up a phone for a moment. */
const SETTLE_MS = 240;
const LEAVE_MS = 520;
const MOVE_S = 1.3;
/** The top of the evening sky. */
const SKY = '#3a2f6e';

export function Arrival({ first, skipFilm = false, onReveal, onChild, onDone }: Props) {
  const { reducedMotion: calm } = useApp();
  const [stage, setStage] = useState<Stage>(skipFilm ? 'landing' : 'film');
  const [named, setNamed] = useState(skipFilm);
  /** This device can't draw the planet: show a picture of it. */
  const [still, setStill] = useState(false);
  const upright = useMediaQuery('(max-aspect-ratio: 1 / 1)');
  const sky = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const pose = useRef<Pose | null>(null);
  const sent = useRef(false);
  const now = useRef({ stage, first, calm, upright, skip: false });
  Object.assign(now.current, { stage, first, calm, upright });
  const done = useRef({ onReveal, onDone });
  done.current = { onReveal, onDone };

  const leave = useCallback(() => {
    done.current.onReveal();
    window.setTimeout(() => setStage('leaving'), SETTLE_MS);
  }, []);

  useEffect(() => {
    if (stage !== 'leaving') return;
    const timer = window.setTimeout(() => done.current.onDone(), calm ? 250 : LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [stage, calm]);

  // The phone's own bar at the top takes the colour of the sky.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const before = meta?.content ?? '';
    if (meta) meta.content = SKY;
    return () => {
      if (meta) meta.content = before;
    };
  }, []);

  // During the film the name is beneath the planet; then it moves to its place on the landing page.
  useLayoutEffect(() => {
    const place = () => {
      const el = copy.current;
      if (!el) return;
      // Where it will be in the end, without the move that is taking it there.
      el.style.transition = 'none';
      el.style.transform = 'none';
      const mark = el.firstElementChild!.getBoundingClientRect();
      el.style.setProperty('--film-x', `${window.innerWidth / 2 - (mark.left + mark.width / 2)}px`);
      el.style.setProperty('--film-y', `${nameY(window.innerWidth, window.innerHeight) - (mark.top + mark.height / 2)}px`);
      el.style.transform = '';
      void el.offsetWidth;
      el.style.transition = '';
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [upright]);

  useEffect(() => {
    // Its own canvas each time: one that has been closed can't be drawn on again.
    const canvas = document.createElement('canvas');
    try {
      world.current = new World(canvas);
      sky.current!.append(canvas);
    } catch {
      setStill(true);
    }
    let frame = 0;
    /** Seconds of film shown so far. */
    let played = 0;
    let clock = 0;
    let last = 0;
    let showedName = false;
    let ended = now.current.stage !== 'film';
    let drawnStill = '';
    let width = 0;
    let height = 0;
    let from: Pose | null = null;
    let moved = 1;
    let heading: Stage = now.current.stage;

    const target = (w: number, h: number): Pose => {
      const { stage: at, upright: tall, first: isNew } = now.current;
      if (at === 'setup' || (at === 'leaving' && isNew)) return horizonPose(w, h);
      if (at !== 'landing') return filmPose(w, h);
      if (!tall) return { x: w * 0.735, y: h * 0.51, radius: Math.min(w * 0.15, h * 0.26) };
      const top = copy.current!.offsetTop;
      return { x: w / 2, y: top * 0.55, radius: Math.min(w * 0.295, top * 0.325) };
    };

    const step = (t: number) => {
      frame = requestAnimationFrame(step);
      const took = last ? t - last : 16;
      last = t;
      const { stage: at, calm: quiet, first: isNew, skip } = now.current;
      // A phone that stalls for a moment carries on from where it was.
      const dt = Math.min(took, 60) / 1000;
      const w = window.innerWidth;
      // Typing a name must not squash the planet when the keyboard takes half the page.
      const h = at === 'setup' && width === w ? height : window.innerHeight;
      if (width !== w || height !== h) {
        [width, height] = [w, h];
        world.current?.resize(w, h);
        from = null;
        drawnStill = '';
      }
      clock += dt;
      world.current?.pace(took);
      const length = isNew ? FILM_S.first : FILM_S.back;
      if (!ended) played += quiet ? dt * 2 : skip ? dt * 4 : dt;
      const share = quiet || ended ? 1 : Math.min(1, played / length);
      if (!showedName && share >= NAME_AT) {
        showedName = true;
        setNamed(true);
      }
      if (!ended && played >= length) {
        ended = true;
        if (isNew) setStage('landing');
        else leave();
      }
      if (heading !== at) {
        heading = at;
        from = pose.current;
        moved = 0;
      }
      moved = quiet ? 1 : Math.min(1, moved + dt / MOVE_S);
      const goal = target(w, h);
      const spot = from && moved < 1 ? between(from, goal, ease(moved)) : goal;
      pose.current = spot;
      if (picture.current) picture.current.style.transform = `translate(${spot.x}px, ${spot.y}px) scale(${spot.radius / 100})`;
      // Calm: one picture, drawn again only when something has moved.
      const key = `${w} ${h} ${at}`;
      if (!world.current || (quiet && drawnStill === key)) return;
      drawnStill = key;
      world.current.draw({ ...spot, radius: spot.radius * zoom(share), ...light(share), time: clock });
    };
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      world.current?.close();
      world.current = null;
      canvas.remove();
    };
  }, [leave]);

  useEffect(() => {
    const skip = () => (now.current.skip = true);
    window.addEventListener('keydown', skip);
    return () => window.removeEventListener('keydown', skip);
  }, []);

  const press = (e: PointerEvent) => {
    now.current.skip = true;
    const at = pose.current;
    if (stage !== 'landing' || !at || Math.hypot(e.clientX - at.x, e.clientY - at.y) > at.radius * 1.15) return;
    // A tap on the planet makes it jump for joy.
    sfx.unlock();
    sfx.pop(4);
    world.current?.poke();
  };

  const landing = stage === 'landing';
  return (
    <div className={`arrival at-${stage}${first ? ' first' : ''}`} onPointerDown={press} onPointerMove={(e) => world.current?.look(e.clientX, e.clientY)}>
      <div ref={sky} aria-hidden="true" />
      {still && (
        <div className="arrival-still" ref={picture} aria-hidden="true">
          <img src={`${import.meta.env.BASE_URL}planet/still.webp`} alt="" />
        </div>
      )}
      {stage !== 'setup' && !(stage === 'leaving' && first) && (
        <main className="arrival-copy" ref={copy}>
          <Wordmark stacked={upright} shown={named} />
          {first && (
            <div className="landing-rest">
              <p className="landing-line">Letters, numbers, animals, music and a little magic, all made for little ones.</p>
              <button type="button" className="arrival-btn" disabled={!landing} onClick={() => setStage('setup')}>
                Get started
              </button>
              <ul className="landing-notes">
                <li>
                  <Icon name="heart" size={18} /> No ads
                </li>
                <li>
                  <Icon name="lock" size={18} /> Your child’s details stay on this device
                </li>
              </ul>
            </div>
          )}
        </main>
      )}
      {stage === 'setup' && (
        <Setup
          onBack={() => setStage('landing')}
          onDone={(child) => {
            // A second tap must not add a second child.
            if (sent.current) return;
            sent.current = true;
            onChild(child);
            leave();
          }}
        />
      )}
    </div>
  );
}
