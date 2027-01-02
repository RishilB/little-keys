import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { roomOf, type Moon, type Stop } from '../../data/space';
import { sfx } from '../../lib/sfx';
import { PlanetView } from './planetView';
import { picture } from './skins';

interface Props {
  stop: Stop;
  calm: boolean;
  /** Nothing has been touched yet, so show where to. */
  hint: boolean;
  onTouch: () => void;
  onMoon: (moon: Moon) => void;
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
}

/** As big as it can be, with its rings on the screen and its moons and their names clear of it. */
export function fit(w: number, h: number, stop: Stop): Size {
  let r = Math.min(h * 0.42, w * 0.38, 230);
  if (stop.moons.length) r = Math.min(r, (h / 2 - 34) / 1.34);
  if (stop.id === 'saturn') r = Math.min(r, (w / 2 - 6) / 2.19);
  if (stop.id === 'uranus') r = Math.min(r, (h / 2 - 4) / 1.9);
  r = Math.max(r, 34);
  const moon = clamp(r * 0.17, 10, 30);
  const ry = Math.max(h / 2 - moon - 24, r + moon);
  return { x: w / 2, y: h / 2, r, moon, ry, rx: Math.min(w / 2 - 52, Math.max(ry * 1.25, r * (stop.id === 'saturn' ? 2.6 : 1.7))) };
}

/** The planet to spin and play with, and its moons going round. */
export function Planet({ stop, calm, hint, onTouch, onMoon, onClear }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  const rover = useRef<HTMLImageElement>(null);
  const moons = useRef<(HTMLButtonElement | null)[]>([]);
  const view = useRef<PlanetView | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  /** Drawn by the device; until then, or where it can't, there is a picture. */
  const [live, setLive] = useState(false);
  const [gusts, setGusts] = useState(0);
  const now = useRef({ size, calm, onClear });
  now.current = { size, calm, onClear };
  const pose = useRef({ turn: stop.id === 'earth' ? -0.6 : 0, nod: 0, roll: 0, sun: 0, play: 0 });
  const moving = useRef({ speed: 0, held: false, rollTo: 0, sunTo: 0, since: -99, clear: 0, rubbed: -99, cleared: false, drive: -99, way: 1 });
  const clock = useRef(0);

  useEffect(() => {
    const el = box.current!;
    const measure = () => setSize(fit(el.clientWidth, el.clientHeight, stop));
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [stop]);

  useEffect(() => {
    let gone = false;
    let made: PlanetView | null = null;
    const lost = () => setLive(false);
    // A new one each time: a canvas that has given its memory back can't be drawn on again.
    const el = document.createElement('canvas');
    frame.current!.append(el);
    el.addEventListener('webglcontextlost', lost);
    try {
      made = new PlanetView(el, stop.id);
      made
        .dress()
        .then(() => {
          if (gone) return;
          view.current = made;
          if (now.current.size) made!.resize(now.current.size.r * 2 * roomOf(stop.id));
          setLive(true);
        })
        .catch(() => undefined);
    } catch {
      // The picture stays.
    }
    return () => {
      gone = true;
      view.current = null;
      el.removeEventListener('webglcontextlost', lost);
      made?.close();
      el.remove();
    };
  }, [stop]);

  useEffect(() => {
    if (size) view.current?.resize(size.r * 2 * roomOf(stop.id));
  }, [size, stop]);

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
      const { size: s, calm: quiet } = now.current;
      if (!s) return;

      if (!m.held) {
        p.turn += (m.speed + (quiet ? 0 : DRIFT)) * dt;
        m.speed *= Math.exp(-dt * 1.3);
        p.nod *= Math.exp(-dt * 0.8);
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

      view.current?.pace(ms);
      view.current?.draw(p, roomOf(stop.id), t);

      moons.current.forEach((el, i) => {
        if (!el) return;
        const a = -0.75 + (i / stop.moons.length) * Math.PI * 2 + (quiet ? 0 : t * 0.13);
        el.style.transform = `translate(${s.x + Math.cos(a) * s.rx}px, ${s.y + Math.sin(a) * s.ry}px) translate(-50%, -28px)`;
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
    const [dx, dy] = [x - size.x, y - size.y];
    if (Math.hypot(dx, dy) < size.r * 1.12) return true;
    if (stop.id !== 'saturn') return false;
    const [u, v] = [dx * Math.cos(0.3) + dy * Math.sin(0.3), dy * Math.cos(0.3) - dx * Math.sin(0.3)];
    return Math.hypot(u / 2.3, v / 0.85) < size.r;
  };

  const finger = useRef<{ id: number; x: number; y: number; fromX: number; fromY: number; at: number; moved: boolean } | null>(null);
  const spot = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const down = (e: PointerEvent) => {
    const [x, y] = spot(e);
    if (finger.current || !isOn(x, y)) return;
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
    pose.current.turn += dx / size.r;
    pose.current.nod = clamp(pose.current.nod + dy / size.r / 1.6, -0.6, 0.6);
    m.speed = m.speed * 0.7 + clamp(dx / size.r / 0.016, -12, 12) * 0.3;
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
    if (!f.moved && e.type === 'pointerup' && e.timeStamp - f.at < TAP_MS) poke();
  };

  const across = size ? size.r * 2 * roomOf(stop.id) : 0;
  const place: CSSProperties = size ? { left: size.x, top: size.y, width: across, height: across } : { opacity: 0 };
  return (
    <div className={`space-planet of-${stop.id}`} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {!live && <img className="planet-drawn" src={picture(stop.id)} alt="" style={place} draggable={false} />}
      <span className="planet-drawn" ref={frame} style={live ? place : { ...place, opacity: 0 }} />
      {/* For anyone without a finger or a mouse. */}
      <button type="button" className="planet-play" aria-label={stop.play} style={size ? { left: size.x, top: size.y, width: size.r * 2, height: size.r * 2 } : undefined}
        onClick={(e) => {
          if (e.detail) return;
          onTouch();
          poke();
        }}
      />
      {stop.id === 'mars' && size && <img className="planet-rover" ref={rover} src={picture('rover')} alt="" draggable={false} style={{ width: size.r * 0.78 }} />}
      {gusts > 0 && size && (
        <span key={gusts} className="planet-gusts" aria-hidden="true" style={{ left: size.x, top: size.y, width: size.r * 2.6, height: size.r * 1.5 }}>
          <i /><i /><i /><i /><i />
        </span>
      )}
      {size &&
        stop.moons.map((moon, i) => (
          <button key={moon.id} type="button" className="planet-moon" ref={(el) => void (moons.current[i] = el)} onPointerDown={(e) => e.stopPropagation()} onClick={() => onMoon(moon)}>
            <span className="moon-spot">
              <img className={`is-${moon.id}`} src={picture(moon.picture)} alt="" draggable={false} style={{ width: size.moon * moon.size * 2 * 1.3 }} />
            </span>
            <span className="moon-name" style={{ '--gap': `${size.moon * moon.size + 2}px` } as CSSProperties}>{moon.name}</span>
          </button>
        ))}
      {hint && size && <span className={`planet-hint${stop.id === 'mercury' || stop.id === 'venus' ? ' rub' : ''}`} aria-hidden="true" style={{ left: size.x, top: size.y + size.r * 0.25 }} />}
    </div>
  );
}
