import { useEffect, useRef, useState } from 'react';
import type { TourStep } from '../data/tour';
import { placeBubble, type Box } from '../lib/placeBubble';
import { Icon } from './Icon';
import './tour.css';

interface Props {
  steps: TourStep[];
  at: number;
  onTurn: (to: number) => void;
  /** Finished, or had enough. */
  onEnd: () => void;
}

interface Hole extends Box {
  r: number;
}

interface Layout {
  view: { w: number; h: number };
  holes: Hole[];
  bubble: { x: number; y: number };
}

/** Light around each thing, and at the sides of words that have no edge of their own. */
const ROOM = 4;
const SIDE_BARE = 11;
/** How far down the menu's page a thing is brought, to leave room for the words beneath it. */
const pageTop = () => (window.innerHeight > 600 ? 92 : 34);

function holeAround(selector: string): Hole[] {
  const found = [...document.querySelectorAll(selector)];
  const boxes = found.map((el) => el.getBoundingClientRect()).filter((r) => r.width);
  if (!boxes.length) return [];
  const round = parseFloat(getComputedStyle(found[0]).borderTopLeftRadius);
  const side = round ? ROOM : SIDE_BARE;
  const x = Math.min(...boxes.map((r) => r.left)) - side;
  const y = Math.min(...boxes.map((r) => r.top)) - ROOM;
  const w = Math.max(...boxes.map((r) => r.right)) + side - x;
  const h = Math.max(...boxes.map((r) => r.bottom)) + ROOM - y;
  return [{ x, y, w, h, r: Math.min((round || 12) + ROOM, h / 2) }];
}

const outline = ({ x, y, w, h, r }: Hole) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;

/** Shows a grown-up around. Everything beneath stays still until they have finished or had enough. */
export function Tour({ steps, at, onTurn, onEnd }: Props) {
  const step = steps[at];
  const last = at === steps.length - 1;
  const box = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const first = step.page ? document.querySelector(step.show[0]) : null;
    const page = first?.closest('.modal-backdrop');
    if (first && page) page.scrollTop += first.getBoundingClientRect().top - pageTop();
  }, [step]);

  // Follows what it points at: pages slide in, phones turn, and pictures arrive late.
  useEffect(() => {
    let frame = 0;
    let was = '';
    const look = () => {
      frame = requestAnimationFrame(look);
      if (!box.current) return;
      const view = { w: window.innerWidth, h: window.innerHeight };
      const holes = step.show.flatMap(holeAround);
      const bubble = placeBubble(holes, { w: box.current.offsetWidth, h: box.current.offsetHeight }, view);
      const next = { view, holes, bubble };
      const now = JSON.stringify(next);
      if (now === was) return;
      was = now;
      setLayout(next);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [step]);

  // Before anything beneath can hear the key.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      const buttons = [...(box.current?.querySelectorAll('button') ?? [])];
      const on = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === 'Escape') onEnd();
      else if (e.key === 'Tab') {
        e.preventDefault();
        buttons[(on + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
      } else if (e.repeat) e.preventDefault();
      else if (e.key === 'ArrowRight' && !last) onTurn(at + 1);
      else if (e.key === 'ArrowLeft' && at) onTurn(at - 1);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [at, last, onTurn, onEnd]);

  const { view, holes, bubble } = layout ?? { view: { w: 0, h: 0 }, holes: [], bubble: { x: 0, y: 0 } };

  return (
    <div className="tour">
      <svg className="tour-shade" aria-hidden="true">
        <path d={`M0 0H${view.w}V${view.h}H0z${holes.map(outline).join('')}`} fillRule="evenodd" />
        <g key={step.id} className="tour-rings">
          {holes.map((h, i) => (
            <path key={i} d={outline(h)} />
          ))}
        </g>
      </svg>
      <div
        ref={box}
        className={layout ? 'tour-box' : 'tour-box unplaced'}
        style={{ left: bubble.x, top: bubble.y }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        tabIndex={-1}
      >
        <div key={step.id} className="tour-words">
          <span className="tour-planet" aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}planet/still.webp`} alt="" />
          </span>
          <div>
            <h2 id="tour-title">{step.title}</h2>
            <p id="tour-text">{step.text}</p>
          </div>
        </div>
        <div className="tour-bar" role="progressbar" aria-label="Tour" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1}>
          <i style={{ width: `${((at + 1) / steps.length) * 100}%` }} />
        </div>
        <div className="tour-foot">
          {!last && (
            <button type="button" className="tour-skip" onClick={onEnd}>
              Skip tour
            </button>
          )}
          {at > 0 && (
            <button type="button" className="tour-back" onClick={() => onTurn(at - 1)} aria-label="Back">
              <Icon name="back" size={22} />
            </button>
          )}
          <button type="button" className="btn btn-primary tour-next" onClick={() => (last ? onEnd() : onTurn(at + 1))}>
            {last ? 'Start playing' : at ? 'Next' : 'Show me'}
          </button>
        </div>
      </div>
    </div>
  );
}
