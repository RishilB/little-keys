import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { roomOf, type Moon, type Stop } from '../../data/space';
import { sfx } from '../../lib/sfx';
import { newPose } from './planets';
import { picture } from './skins';
import { LEANS_ON, closeUp, fills, radiusIn, type SpaceWindow, type Spot } from './spaceWindow';

interface Props {
  stop: Stop;
  calm: boolean;
  /** Draws it; without one there is a picture. */
  scene: SpaceWindow | null;
  /** The rocket is here, and the child can play. */
  here: boolean;
  /** Nothing has been touched yet, so show where to. */
  hint: boolean;
  onTouch: () => void;
  /** The moon we are close to; `near` stays false on the way back. */
  moon: Moon | null;
  near: boolean;
  /** A tap on a moon. `where` finds it on the screen from then on. */
  onMoon: (moon: Moon, where: () => Spot | null) => void;
  /** A tap on the planet behind a moon. */
  onBack: () => void;
  /** All the clouds of Venus have been rubbed away. */
  onClear: () => void;
}

/** A tap moves no further and takes no longer than this. */
const TAP_PX = 10;
const TAP_MS = 500;
/** Radians a second, left alone. */
const DRIFT = 0.1;
/** Seconds that each planet's surprise lasts. */
const LASTS = { sun: 2.4, jupiter: 3.2, saturn: 1.7 } as const;
const DRIVE_S = 2.6;
const DRIVE_FAR = 0.62;

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const ease = (t: number) => t * t * (3 - 2 * t);

interface Size {
  /** The middle of the space there is, and the planet's radius. */
  x: number;
  y: number;
  r: number;
  /** The path of the moons, and how big the biggest is. */
  rx: number;
  ry: number;
  moon: number;
  /** Where both are, close to a moon. */
  close: ReturnType<typeof closeUp>;
}

/** The planet, and a path for the moons where they and their names are clear of it. */
export function fit(w: number, h: number, stop: Stop): Size {
  const r = radiusIn(w, h, stop.id);
  const close = closeUp(w, h, stop.id);
  if (fills()) {
    // Close round the planet, and partly in front of it where there is no room beside it.
    const moon = clamp(r * 0.16, 12, 28);
    return { x: w / 2, y: h / 2, r, moon, close, ry: Math.min(r + moon + 5, Math.max(h / 2 - moon - 26, r * 0.8)), rx: Math.min(w / 2 - moon - 8, r * (stop.id === 'saturn' ? 1.5 : 1) + moon + 24) };
  }
  const moon = clamp(r * 0.17, 10, 30);
  const ry = Math.max(h / 2 - moon - 24, r + moon);
  return { x: w / 2, y: h / 2, r, moon, close, ry, rx: Math.min(w / 2 - 52, Math.max(ry * 1.25, r * (stop.id === 'saturn' ? 2.6 : 1.7))) };
}

/** The planet to spin and play with, and its moons going round. */
export function Planet({ stop, calm, scene, here, hint, onTouch, moon, near, onMoon, onBack, onClear }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const rover = useRef<HTMLImageElement>(null);
  const moons = useRef<(HTMLButtonElement | null)[]>([]);
  /** How wide each moon's name is. */
  const names = useRef<number[]>([]);
  const [size, setSize] = useState<Size | null>(null);
  const live = !!scene?.isReady(stop.id);
  const [gusts, setGusts] = useState(0);
  const now = useRef({ size, calm, here, moon, onClear });
  now.current = { size, calm, here, moon, onClear };
  const pose = useRef(newPose(stop.id));
  const moving = useRef({ speed: 0, held: false, rollTo: 0, sunTo: 0, since: -99, clear: 0, rubbed: -99, cleared: false, drive: -99, way: 1 });
  const clock = useRef(0);
  /** How far the moons have gone. They wait for the rocket, which then has the side of the planet to itself. */
  const gone = useRef(0);

  useEffect(() => {
    const el = box.current!;
    const measure = () => {
      const stage = el.closest('.space-stage');
      if (!stage) return;
      setSize(fit(el.clientWidth, el.clientHeight, stop));
      names.current = [];
      const [me, all] = [el.getBoundingClientRect(), stage.getBoundingClientRect()];
      scene?.place(stop.id, { x: me.left - all.left, y: me.top - all.top, w: me.width, h: me.height });
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [stop, scene]);

  // From now on it turns as the child likes, or the moon does.
  const spun = useRef(pose.current);
  useEffect(() => {
    moving.current.speed = 0;
    if (!here || !scene) return;
    pose.current = scene.poseOf(stop.id);
    spun.current = near && moon ? scene.poseOf(moon.id) : pose.current;
    scene.play(near && moon ? moon.id : moon ? null : stop.id);
    return () => scene.play(null);
  }, [here, scene, stop, moon, near]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (at: number) => {
      frame = requestAnimationFrame(tick);
      const ms = at - last;
      last = at;
      const dt = Math.min(ms, 60) / 1000;
      const t = (clock.current += dt);
      const p = pose.current;
      const m = moving.current;
      const { size: s, calm: quiet, here: arrived, moon: close } = now.current;
      if (!s) return;

      if (arrived && !m.held) {
        const ball = spun.current;
        ball.turn += (m.speed + (quiet ? 0 : DRIFT)) * dt;
        m.speed *= Math.exp(-dt * 1.3);
        ball.nod *= Math.exp(-dt * 0.8);
      }
      p.roll += (m.rollTo - p.roll) * (1 - Math.exp(-dt * 3.4));
      p.sun += (m.sunTo - p.sun) * (1 - Math.exp(-dt * 1.7));
      const since = t - m.since;
      if (stop.id === 'sun') p.play = Math.sin(Math.PI * clamp(since / LASTS.sun, 0, 1));
      else if (stop.id === 'jupiter') p.play = ease(Math.sin(Math.PI * clamp(since / LASTS.jupiter, 0, 1)));
      else if (stop.id === 'saturn') p.play = since < LASTS.saturn ? 1 - since / LASTS.saturn : 0;
      else if (stop.id === 'venus') {
        // The clouds come back by themselves.
        if (!m.held && t - m.rubbed > 5) m.clear = Math.max(0, m.clear - dt * 0.12);
        if (m.clear < 0.3) m.cleared = false;
        p.play += (m.clear - p.play) * (1 - Math.exp(-dt * 6));
      }

      if (arrived && !quiet && !close) gone.current += dt * 0.13;
      moons.current.forEach((el, i) => {
        if (!el) return;
        const a = -0.75 + (i / stop.moons.length) * Math.PI * 2 + gone.current;
        const x = s.x + Math.cos(a) * s.rx;
        el.style.transform = `translate(${x}px, ${s.y + Math.sin(a) * s.ry}px) translate(-50%, -28px)`;
        // At the edge of the screen the name stays on it.
        const half = (names.current[i] ||= (el.lastElementChild as HTMLElement).offsetWidth) / 2 + 8;
        el.style.setProperty('--aside', `${clamp(x, half, Math.max(half, s.x * 2 - half)) - x}px`);
        // The name keeps to the outside, clear of the planet.
        el.classList.toggle('above', Math.sin(a) < 0);
      });
      if (rover.current) {
        const go = ease(clamp((t - m.drive) / DRIVE_S, 0, 1));
        const a = m.way * DRIVE_FAR * (1 - go * 2);
        const bump = go > 0 && go < 1 ? Math.sin(t * 26) * 0.012 : 0;
        rover.current.style.transform = `translate(${s.x + Math.sin(a) * s.r}px, ${s.y - Math.cos(a) * s.r}px) translate(-50%, -96%) rotate(${a + m.way * 0.16 + bump}rad) scaleX(${-m.way})`;
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stop]);

  /** What a tap does here. */
  const poke = () => {
    const m = moving.current;
    const t = clock.current;
    if (near) {
      m.speed += 5;
      sfx.gust();
      return;
    }
    switch (stop.id) {
      case 'sun':
        if (t - m.since < LASTS.sun) return;
        m.since = t;
        sfx.glow();
        break;
      case 'mercury':
        m.speed += 7;
        sfx.gust();
        break;
      case 'venus':
        rub(0.3);
        break;
      case 'earth':
        m.sunTo += Math.PI;
        for (let i = 0; i < 6; i++) window.setTimeout(() => sfx.twinkle(i * 2), i * 150);
        break;
      case 'mars':
        if (t - m.drive < DRIVE_S) return;
        m.way = -m.way;
        m.drive = t;
        sfx.drive();
        break;
      case 'jupiter':
        if (t - m.since < LASTS.jupiter) return;
        m.since = t;
        sfx.gust(true);
        break;
      case 'saturn':
        m.since = t;
        for (let i = 0; i < 9; i++) window.setTimeout(() => sfx.twinkle(i), i * 110);
        break;
      case 'uranus':
        m.rollTo = m.rollTo ? 0 : 1.44;
        sfx.tip();
        break;
      case 'neptune':
        m.speed += 9;
        sfx.gust();
        if (!calm) setGusts((n) => n + 1);
        break;
    }
  };

  const rub = (much: number) => {
    const m = moving.current;
    m.rubbed = clock.current;
    m.clear = Math.min(1, m.clear + much);
    if (m.clear < 1 || m.cleared) return;
    m.cleared = true;
    now.current.onClear();
  };

  /** On the planet, with a little room for small fingers, or on its rings. */
  const isOn = (x: number, y: number) => {
    if (!size) return false;
    if (moon) return near && Math.hypot(x - size.close.moon.x, y - size.close.moon.y) < size.close.moon.r * 1.1;
    const [dx, dy] = [x - size.x, y - size.y];
    if (Math.hypot(dx, dy) < size.r * 1.12) return true;
    if (stop.id !== 'saturn') return false;
    const lean = 0.3 + (fills() ? LEANS_ON : 0);
    const [u, v] = [dx * Math.cos(lean) + dy * Math.sin(lean), dy * Math.cos(lean) - dx * Math.sin(lean)];
    return Math.hypot(u / 2.3, v / 0.85) < size.r;
  };

  /** The rocket is on the other side of the glass, so it is the window that knows where it is. */
  const tapRocket = (x: number, y: number) => {
    const [me, all] = [box.current!.getBoundingClientRect(), box.current!.closest('.space-stage')!.getBoundingClientRect()];
    if (!scene?.tapRocket(x + me.left - all.left, y + me.top - all.top)) return false;
    onTouch();
    sfx.rocket(1.4);
    return true;
  };

  const finger = useRef<{ id: number; x: number; y: number; fromX: number; fromY: number; at: number; moved: boolean } | null>(null);
  const spot = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const down = (e: PointerEvent) => {
    const [x, y] = spot(e);
    if (finger.current) return;
    if (!isOn(x, y)) {
      if (tapRocket(x, y) || !near || !size) return;
      const { planet } = size.close;
      if (Math.hypot(x - planet.x, y - planet.y) < planet.r) onBack();
      return;
    }
    box.current!.setPointerCapture(e.pointerId);
    finger.current = { id: e.pointerId, x, y, fromX: x, fromY: y, at: e.timeStamp, moved: false };
    moving.current.held = true;
    moving.current.speed = 0;
    onTouch();
  };
  const move = (e: PointerEvent) => {
    const f = finger.current;
    if (!f || f.id !== e.pointerId || !size) return;
    const [x, y] = spot(e);
    const [dx, dy] = [x - f.x, y - f.y];
    f.moved ||= Math.hypot(x - f.fromX, y - f.fromY) > TAP_PX;
    if (!f.moved) return;
    const m = moving.current;
    const r = near ? size.close.moon.r : size.r;
    spun.current.turn += dx / r;
    spun.current.nod = clamp(spun.current.nod + dy / r / 1.6, -0.6, 0.6);
    m.speed = m.speed * 0.7 + clamp(dx / r / 0.016, -12, 12) * 0.3;
    if (stop.id === 'venus') {
      sfx.rub('sponge');
      rub(Math.hypot(dx, dy) / size.r / 5);
    }
    [f.x, f.y, f.at] = [x, y, f.at];
  };
  const up = (e: PointerEvent) => {
    const f = finger.current;
    if (!f || f.id !== e.pointerId) return;
    finger.current = null;
    moving.current.held = false;
    if (f.moved || e.type !== 'pointerup' || e.timeStamp - f.at >= TAP_MS) return;
    if (tapRocket(f.x, f.y)) return;
    poke();
  };

  /** Where a moon is on the glass, for as long as it is on this screen. */
  const whereIs = (i: number, { size: beside }: Moon) => (): Spot | null => {
    const spot = moons.current[i]?.firstElementChild;
    const stage = spot?.closest('.space-stage');
    const s = now.current.size;
    if (!spot || !stage || !s) return null;
    const [me, all] = [spot.getBoundingClientRect(), stage.getBoundingClientRect()];
    return { x: me.left + me.width / 2 - all.left, y: me.top + me.height / 2 - all.top, r: s.moon * beside };
  };

  const put = ({ x, y, r }: Spot, room: number): CSSProperties => ({ left: x, top: y, width: r * 2 * room, height: r * 2 * room });
  const place: CSSProperties = size ? put(near ? size.close.planet : size, roomOf(stop.id)) : { opacity: 0 };
  /** Without the window, or its surface, a moon is a picture too. */
  const pictured = moon && near && size && !scene?.isReady(moon.id);
  return (
    <div className={`space-planet of-${stop.id}${moon ? ` by-moon${near ? ' near' : ''}` : ''}`} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {!live && <img className="planet-drawn" src={picture(stop.id)} alt="" style={stop.id === 'saturn' && fills() ? { ...place, transform: `translate(-50%, -50%) rotate(${LEANS_ON}rad)` } : place} draggable={false} />}
      {pictured && <img className="moon-drawn" src={picture(moon.id)} alt="" style={put(size.close.moon, roomOf(moon.id))} draggable={false} />}
      {/* For anyone without a finger or a mouse. */}
      <button type="button" className="planet-play" aria-label={near && moon ? `Spin ${moon.name}` : stop.play} style={size ? put(near ? size.close.moon : size, 1) : undefined}
        onClick={(e) => {
          if (e.detail) return;
          onTouch();
          poke();
        }}
      />
      {stop.id === 'mars' && size && <img className="planet-rover" ref={rover} src={picture('rover')} alt="" draggable={false} style={{ width: size.r * (fills() ? 0.58 : 0.78) }} />}
      {gusts > 0 && size && (
        <span key={gusts} className="planet-gusts" aria-hidden="true" style={{ left: size.x, top: size.y, width: size.r * 2.6, height: size.r * 1.5 }}>
          <i /><i /><i /><i /><i />
        </span>
      )}
      {size &&
        stop.moons.map((m, i) => (
          <button key={m.id} type="button" className={`planet-moon${m === moon ? ' chosen' : ''}`} ref={(el) => void (moons.current[i] = el)} onPointerDown={(e) => e.stopPropagation()} onClick={() => onMoon(m, whereIs(i, m))}>
            <span className="moon-spot">
              <img src={picture(m.id)} alt="" draggable={false} style={{ width: size.moon * m.size * 2 * roomOf(m.id) }} />
            </span>
            <span className="moon-name" style={{ '--gap': `${size.moon * m.size + 2}px` } as CSSProperties}>{m.name}</span>
          </button>
        ))}
      {hint && size && <span className={`planet-hint${stop.id === 'mercury' || stop.id === 'venus' ? ' rub' : ''}`} aria-hidden="true" style={{ left: size.x, top: size.y + size.r * 0.25 }} />}
    </div>
  );
}
