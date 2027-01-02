import { useEffect, useRef, useState } from 'react';
import { STOPS, roomOf, type StopId } from '../../data/space';
import { Icon } from '../Icon';
import { Rocket } from './Rocket';
import { picture } from './skins';

interface Props {
  been: StopId[];
  /** Where the rocket is waiting. */
  from: StopId;
  calm: boolean;
  onLeave: () => void;
  onArrive: (stop: StopId) => void;
  onPassport: () => void;
}

interface Spot {
  x: number;
  y: number;
  r: number;
}

type Plan = Record<StopId, [x: number, y: number, r: number]>;

/** Drawn for an upright phone of 390 by 694, and for a laptop of 1280 by 550, beneath the title. */
const UPRIGHT: Plan = {
  sun: [80, 592, 106], mercury: [234, 526, 19], venus: [66, 408, 28], earth: [222, 428, 31], mars: [336, 498, 23],
  jupiter: [112, 274, 54], saturn: [282, 248, 37], uranus: [102, 96, 33], neptune: [280, 72, 32],
};
const SIDEWAYS: Plan = {
  sun: [92, 238, 168], mercury: [312, 130, 25], venus: [386, 338, 37], earth: [506, 142, 42], mars: [600, 360, 31],
  jupiter: [742, 148, 82], saturn: [898, 360, 56], uranus: [1048, 110, 48], neptune: [1186, 320, 46],
};
const FLY_MS = 1100;

/** The Sun and its planets in their true order. Sizes and distances can't be true on a screen. */
function plan(w: number, h: number): { spots: Record<StopId, Spot>; upright: boolean; name: number } {
  const upright = h > w * 0.95;
  const top = h < 500 ? 62 : Math.max(118, Math.min(150, h * 0.178));
  const [fromW, fromH] = upright ? [390, 694] : [1280, 550];
  const scale = Math.min(w / fromW, (h - top) / fromH);
  // Small screens keep their planets as big as there is room for.
  const big = scale < 1 ? scale ** 0.8 : Math.min(scale, 1.7);
  const spots = Object.fromEntries(
    Object.entries(upright ? UPRIGHT : SIDEWAYS).map(([id, [x, y, r]]) => [id, { x: (x / fromW) * w, y: top + (y / fromH) * (h - top), r: r * big }]),
  ) as Record<StopId, Spot>;
  return { spots, upright, name: Math.max(14, Math.min(24, (upright ? 17 : 20) * big)) };
}

const Star = () => (
  <svg className="map-star" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.100l-5.700 3.100 1.200-6.400L2.800 9.300l6.400-.8z" />
  </svg>
);

export function SpaceMap({ been, from, calm, onLeave, onArrive, onPassport }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<[number, number] | null>(null);
  const [to, setTo] = useState<StopId | null>(null);
  const arrive = useRef(onArrive);
  arrive.current = onArrive;

  useEffect(() => {
    const el = box.current!;
    const measure = () => setRoom([el.clientWidth, el.clientHeight]);
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!to) return;
    const timer = window.setTimeout(() => arrive.current(to), calm ? 250 : FLY_MS);
    return () => window.clearTimeout(timer);
  }, [to, calm]);

  const map = room && room[1] > 200 ? plan(...room) : null;
  const rocketAt = () => {
    const here = map!.spots[from];
    const size = map!.upright ? 84 : 112;
    const big = Math.max(58, size * Math.min(1, map!.name / (map!.upright ? 17 : 20)));
    // Waits beside its planet, on the side away from the name.
    const wait = { x: here.x - here.r * 0.72 - big * 0.2, y: here.y + here.r * (map!.upright ? 0.95 : 1.15) + big * 0.08 };
    const there = to ? map!.spots[to] : { x: here.x, y: here.y };
    const turn = Math.atan2(there.x - wait.x, wait.y - there.y);
    const at = to ? there : wait;
    return { width: big, height: big, transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) rotate(${turn}rad) scale(${to ? 0.35 : 1})` };
  };

  return (
    <div className={`space-map${to ? ' flying' : ''}`} ref={box}>
      <h2 className="map-title">Where shall we fly?</h2>
      {map && (
        <>
          <svg className="map-paths" aria-hidden="true">
            {STOPS.slice(1).map(({ id }) => {
              const { sun, [id]: p } = map.spots;
              return <circle key={id} cx={sun.x} cy={sun.y} r={Math.hypot(p.x - sun.x, p.y - sun.y)} />;
            })}
          </svg>
          {STOPS.map(({ id, name }) => {
            const { x, y, r } = map.spots[id];
            const wide = r * 2 * roomOf(id);
            const tap = Math.max(r * 2, 56);
            return (
              <button
                key={id}
                type="button"
                className={`map-stop of-${id}${to === id ? ' chosen' : ''}`}
                style={{ left: x, top: y, width: tap, height: tap, fontSize: map.name }}
                disabled={!!to}
                onClick={() => {
                  onLeave();
                  setTo(id);
                }}
              >
                <img src={picture(map.upright && id !== 'sun' ? `${id}-tall` : id)} alt="" draggable={false} style={{ width: wide, height: wide }} />
                <span className="map-name" style={id === 'sun' ? { top: tap / 2 + r * 0.5 } : { top: tap / 2 + r * (id === 'uranus' ? 1.72 : id === 'saturn' ? 1.16 : 1) + 4 }}>{id === 'sun' ? 'Sun' : name}</span>
                {been.includes(id) && (
                  <>
                    <Star />
                    <span className="sr-only">You have been here</span>
                  </>
                )}
              </button>
            );
          })}
          <img className="map-moon" src={picture('moon')} alt="" draggable={false} style={{ left: map.spots.earth.x + map.spots.earth.r * 1.35, top: map.spots.earth.y - map.spots.earth.r * 1.05, width: map.spots.earth.r * 0.68 }} />
          <Rocket className="map-rocket" style={rocketAt()} />
        </>
      )}
      <button type="button" className="map-passport" onClick={onPassport} disabled={!!to} aria-label={`My passport: ${been.length} of ${STOPS.length}`}>
        <Star />
        {been.length}/{STOPS.length}
        <Icon name="next" size={20} />
      </button>
    </div>
  );
}
