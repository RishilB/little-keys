import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { SleeperId } from '../../data/buddies';
import { sfx } from '../../lib/sfx';
import { AtTheBasin, BUBBLES, InTheBath, MUD_SPOTS, STAIN_SPOTS, Tool, mouthAt, mudAt, stainAt } from './BedtimeArt';

export type WashStep = 'bath' | 'teeth';

interface Props {
  step: WashStep;
  id: SleeperId;
  onBubbles: () => void;
  onDone: () => void;
  /** Filled in with what a key on the keyboard does here. */
  nudge: { current: () => void };
}

/** Rubbing this far, in the picture's measure, cleans one spot. So does one tap. */
const RUB = { bath: 110, teeth: 90 };
const ADMIRE_MS = 1500;

/** Bath and teeth are the same game: rub anywhere, and the nearest spot comes clean. Nothing can go wrong. */
export function Wash({ step, id, onBubbles, onDone, nudge }: Props) {
  const bath = step === 'bath';
  const [spots, setSpots] = useState<number[]>(() => Array(bath ? MUD_SPOTS : STAIN_SPOTS).fill(1));
  const [bubbles, setBubbles] = useState<boolean[]>(() => BUBBLES.map(() => false));
  const [suds, setSuds] = useState<{ n: number; x: number; y: number }[]>([]);
  const [held, setHeld] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const tool = useRef<SVGGElement>(null);
  const last = useRef<[number, number] | null>(null);
  const rubbed = useRef(0);
  const count = useRef(0);
  // What is left, without waiting for the next drawing: fingers are quicker than that.
  const left = useRef(spots);
  const floating = useRef(bubbles);
  const stage = useRef<'rub' | 'pop' | 'done'>('rub');
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const finish = () => {
    stage.current = 'done';
    sfx.success();
    timers.current.push(window.setTimeout(onDone, ADMIRE_MS));
  };

  const clean = (amount: number, at?: [number, number]) => {
    const where = bath ? mudAt : (i: number) => stainAt(id, i);
    const dirty = left.current.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0);
    if (!dirty.length) return;
    const far = (i: number) => (at ? Math.hypot(where(i)[0] - at[0], where(i)[1] - at[1]) : 0);
    const i = dirty.reduce((a, b) => (far(b) < far(a) ? b : a));
    left.current = left.current.map((v, k) => (k === i ? Math.max(0, Math.round((v - amount) * 4) / 4) : v));
    setSpots(left.current);
    const done = left.current.filter((v) => v <= 0).length;
    if (!bath) {
      if (done === STAIN_SPOTS) finish();
      return;
    }
    floating.current = BUBBLES.map((_, k) => k < done || done === MUD_SPOTS);
    setBubbles(floating.current);
    if (done === MUD_SPOTS) {
      stage.current = 'pop';
      onBubbles();
    }
  };

  const pop = (i: number) => {
    floating.current = floating.current.map((b, k) => b && k !== i);
    setBubbles(floating.current);
    sfx.bubblePop(i);
    addSuds(BUBBLES[i][0], BUBBLES[i][1]);
    if (!floating.current.some(Boolean)) finish();
  };

  const addSuds = (x: number, y: number) => setSuds((s) => [...s.slice(-9), { n: count.current++, x, y }]);

  nudge.current = () => {
    if (stage.current === 'pop') pop(floating.current.indexOf(true));
    else if (stage.current === 'rub') {
      const [x, y] = bath ? mudAt(Math.max(0, left.current.findIndex((v) => v > 0))) : mouthAt(id);
      sfx.rub(bath ? 'sponge' : 'brush');
      addSuds(x, y);
      clean(1);
    }
  };

  const point = (e: PointerEvent): [number, number] => {
    const m = svg.current!.getScreenCTM()!;
    return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d];
  };
  const moveTool = ([x, y]: [number, number]) => tool.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);

  const popNear = (at: [number, number], reach: number) => {
    const i = BUBBLES.findIndex(([x, y, r], k) => floating.current[k] && Math.hypot(x - at[0], y - at[1]) < r + reach);
    if (i >= 0) pop(i);
  };

  const down = (e: PointerEvent) => {
    const at = point(e);
    last.current = at;
    setHeld(true);
    moveTool(at);
    if (stage.current === 'pop') popNear(at, 12);
    if (stage.current !== 'rub') return;
    sfx.rub(bath ? 'sponge' : 'brush');
    addSuds(...at);
    rubbed.current = 0;
    clean(1, at);
  };
  const move = (e: PointerEvent) => {
    if (!last.current) return;
    const at = point(e);
    const d = Math.hypot(at[0] - last.current[0], at[1] - last.current[1]);
    last.current = at;
    moveTool(at);
    if (stage.current === 'pop') popNear(at, 4);
    if (stage.current !== 'rub') return;
    rubbed.current += d;
    const quarter = RUB[step] / 4;
    if (rubbed.current < quarter) return;
    rubbed.current %= quarter;
    sfx.rub(bath ? 'sponge' : 'brush');
    addSuds(...at);
    clean(0.25, at);
  };
  const up = () => {
    last.current = null;
    setHeld(false);
  };

  const rest = bath ? ([58, -96] as [number, number]) : mouthAt(id);
  const showTool = spots.some((s) => s > 0);
  return (
    <svg
      ref={svg}
      viewBox="-115 -215 230 232"
      preserveAspectRatio="xMidYMax meet"
      className={`wash ${step}${held ? ' held' : ''}`}
      role="img"
      aria-label={bath ? 'In the bath' : 'Brushing teeth'}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
    >
      <rect x={-200} y={-215} width={400} height={232} fill="transparent" />
      {bath ? <InTheBath id={id} mud={spots} bubbles={bubbles} /> : <AtTheBasin id={id} stains={spots} />}
      {suds.map(({ n, x, y }) => (
        <g key={n} transform={`translate(${x} ${y})`}>
          <g className="bt-suds" fill="#fff">
            <circle cx={-9} cy={2} r={6} />
            <circle cx={6} cy={-6} r={8} />
            <circle cx={9} cy={8} r={4.5} />
          </g>
        </g>
      ))}
      {showTool && (
        <g ref={tool} transform={`translate(${rest[0]} ${rest[1]})`} pointerEvents="none">
          <g className="bt-tool">
            <Tool kind={bath ? 'sponge' : 'brush'} />
          </g>
        </g>
      )}
    </svg>
  );
}
