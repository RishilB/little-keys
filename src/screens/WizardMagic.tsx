import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Frog } from '../components/creature/Birds';
import { ParentBar } from '../components/ParentBar';
import { Castle } from '../components/wizard/Castle';
import { BREWS, Bubble, Butterflies, Cauldron, Chest, Feather, SpellIcon, Stump, Teapot } from '../components/wizard/Props';
import { Disco, Egg, NapCloud, Rainbow, Snowfall, Snowman, Zzz } from '../components/wizard/Magic';
import { Bouquet, FallingIngredient, RubberDuck, Surprise } from '../components/wizard/Potion';
import { usePhoneBar } from '../components/Sky';
import { Hat, Wizard, type Mood } from '../components/wizard/Wizards';
import '../components/wizard/wizard.css';
import type { SoundId } from '../data/alphabet';
import { phrases } from '../data/phrases';
import {
  CAST_MS, INGREDIENTS, MISHAPS, POTION_SIZE, SPELLS, SURPRISES, TURN_EVERY, wizardInfo, wizardsOf,
  type MishapId, type Spell, type SurpriseId, type WizardId,
} from '../data/wizards';
import { useCharInput } from '../hooks/useCharInput';
import { narrator } from '../lib/narrator';
import { sfx } from '../lib/sfx';
import { useApp } from '../state/AppContext';

interface Props {
  inputEnabled: boolean;
  onHome: () => void;
  onOpenSettings: () => void;
}

/** The wand goes up (`cast`), the spell lands (`hit`), then everyone has a laugh (`after`). */
type Phase = 'idle' | 'cast' | 'hit' | 'after';

/** The grumpy wizard waves a wand, and then it goes wrong. */
interface Turn {
  id: MishapId;
  stage: 'try' | 'oops';
}

/** On the 600 x 400 stage: where the wizards stand. */
const FRIEND_X = 108;
const FOE_X = 492;
const FLOOR = 372;
/** Small enough to leave the castle some room. */
const WIZARD = 0.7;
const PROP = 0.74;

const other = (id: WizardId): WizardId => {
  const team = wizardsOf(wizardInfo(id).team);
  return team[(team.findIndex((w) => w.id === id) + 1) % team.length].id;
};

const Poof = () => (
  <g className="poof">
    {[52, 40, 58, 36, 50, 44, 60, 38, 48].map((r, i) => (
      <g key={i} transform={`rotate(${i * 40 + (i % 3) * 9})`}>
        <circle className="poof-puff" r={r} fill={['#f3ecff', '#e2d3fa', '#d3bff3'][i % 3]} fillOpacity={0.9} />
      </g>
    ))}
    <circle className="poof-middle" r={62} fill="#f8f3ff" />
  </g>
);

export function WizardMagic({ inputEnabled, onHome, onOpenSettings }: Props) {
  const { settings } = useApp();
  const [friend, setFriend] = useState<WizardId>('pip');
  const [foe, setFoe] = useState<WizardId>('grumble');
  const [spell, setSpell] = useState<Spell | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [casts, setCasts] = useState(0);
  const [swapped, setSwapped] = useState<{ id: WizardId; n: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brew, setBrew] = useState(0);
  const picker = useRef<HTMLDivElement>(null);
  /** How many things have gone into the cauldron. */
  const [potion, setPotion] = useState(0);
  const [surprise, setSurprise] = useState<{ id: SurpriseId; n: number } | null>(null);
  const [turn, setTurn] = useState<Turn | null>(null);
  /** Shaking, with a surprise on the way. */
  const [brewing, setBrewing] = useState(false);
  const spellsSinceTurn = useRef(0);
  const turnsTaken = useRef(0);
  const turnTimer = useRef(0);
  const menuIsOpen = useRef(false);
  menuIsOpen.current = menuOpen;
  const busy = useRef(false);
  busy.current = phase === 'cast' || phase === 'hit' || turn !== null;
  const timers = useRef<number[]>([]);

  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
  const stopEverything = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    window.clearTimeout(turnTimer.current);
    setTurn(null);
    setBrewing(false);
    narrator.cancel();
    sfx.stopCreature();
  };

  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    narrator.speak(phrases.wizardIntro());
    sfx.loadSounds(['frog', 'owl', 'duck']);
    return () => {
      stopEverything();
      sfx.stopSpooky();
    };
  }, []);

  useEffect(() => {
    if (settings.sfx) sfx.startSpooky();
  }, [settings.sfx]);

  // The list closes on a tap anywhere else, or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const away = (e: PointerEvent) => {
      if (!picker.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', escape);
    };
  }, [menuOpen]);

  /** Taps on the scenery never cut off a spell. */
  const sceneSound = useCallback((sound: SoundId | null, pitch?: number) => {
    if (busy.current) return;
    if (sound) sfx.creature(sound, pitch);
    else sfx.pop(Math.floor(Math.random() * 12));
  }, []);

  /** Every third thing in the cauldron makes a surprise. */
  const stir = () => {
    setBrew((n) => n + 1);
    if (busy.current) return;
    // Someone is playing with the cauldron: the grumpy wizard can wait.
    window.clearTimeout(turnTimer.current);
    if (brewing) return;
    const item = INGREDIENTS[potion % INGREDIENTS.length];
    const count = potion + 1;
    setPotion(count);
    sfx.creature('spelldrop');
    narrator.speak(phrases.ingredient(item));
    if (count % POTION_SIZE) return;
    setBrewing(true);
    later(1150, () => sfx.creature('spellbrew'));
    later(2100, () => {
      const next = SURPRISES[(count / POTION_SIZE - 1) % SURPRISES.length];
      setBrewing(false);
      setSurprise({ id: next.id, n: count });
      sfx.creature(next.sound);
      narrator.speak(phrases.surprise(next));
    });
  };

  /** Whatever a spell left behind goes away, and the cauldron is back. */
  const tidyProp = () => {
    if (busy.current) return;
    stopEverything();
    setSpell(null);
    setPhase('idle');
    sfx.creature('spellpoof');
  };

  const grumpyTurn = () => {
    if (menuIsOpen.current) return;
    spellsSinceTurn.current = 0;
    const mishap = MISHAPS[turnsTaken.current++ % MISHAPS.length];
    setTurn({ id: mishap.id, stage: 'try' });
    sfx.creature('spellcast');
    narrator.speak(phrases.grumpyTurn());
    later(CAST_MS, () => {
      setTurn({ id: mishap.id, stage: 'oops' });
      sfx.creature(mishap.sound);
    });
    later(CAST_MS + 1000, () => narrator.speak(phrases.mishap(mishap)));
    later(CAST_MS + 4200, () => setTurn(null));
  };

  /** A new spell always takes over straight away. */
  const cast = (next: Spell) => {
    stopEverything();
    sfx.startSpooky();
    setSwapped(null);
    setMenuOpen(false);
    setSpell(next);
    setPhase('cast');
    setCasts((n) => n + 1);
    sfx.creature('spellcast');
    narrator.speak(phrases.spellWords(next));
    later(CAST_MS, () => setPhase('hit'));
    for (const [ms, sound] of next.sounds) later(CAST_MS + ms, () => sfx.creature(sound));
    later(CAST_MS + next.sayAt, () => narrator.speak(phrases.spellResult(next, wizardInfo(friend).name, wizardInfo(foe).name)));
    later(CAST_MS + next.lasts, () => setPhase('after'));
    spellsSinceTurn.current += 1;
    // Not while the hat is away: the duck needs somewhere to sit.
    if (spellsSinceTurn.current >= TURN_EVERY && next.id !== 'come') {
      turnTimer.current = window.setTimeout(grumpyTurn, CAST_MS + Math.max(next.lasts, next.sayAt) + 2300);
    }
  };

  const swap = (id: WizardId) => {
    stopEverything();
    const next = other(id);
    if (wizardInfo(id).team === 'friendly') setFriend(next);
    else setFoe(next);
    setSpell(null);
    setPhase('idle');
    setSwapped((s) => ({ id: next, n: (s?.n ?? 0) + 1 }));
    sfx.creature('spellpoof');
    narrator.speak(phrases.wizardName(wizardInfo(next)));
  };

  // On a keyboard, every key is a magic key.
  useCharInput((char) => cast(SPELLS[char.toUpperCase().charCodeAt(0) % SPELLS.length]), inputEnabled);

  const endSurprise = useCallback(() => setSurprise(null), []);

  const landed = phase === 'hit' || phase === 'after';
  const now = landed ? spell?.id : undefined;
  const hitting = phase === 'hit' ? spell?.id : undefined;
  const hatGone = now === 'come';

  const friendMood: Mood = turn ? (turn.stage === 'try' ? 'oh' : 'laugh') : phase === 'cast' ? 'oh' : landed ? 'laugh' : 'smile';
  let foeMood: Mood = 'grumpy';
  if (phase === 'cast') foeMood = 'oh';
  else if (hitting === 'giggle' || hitting === 'dance' || hitting === 'rainbow') foeMood = 'laugh';
  else if (hitting === 'sleep') foeMood = 'sleep';
  else if (phase === 'hit') foeMood = 'oh';
  else if (turn) foeMood = turn.stage === 'try' ? 'grumpy' : 'oh';
  else if (phase === 'after') foeMood = spell?.id === 'come' ? 'oh' : 'laugh';

  const wizardButton = (id: WizardId) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': `${wizardInfo(id).name}. Swap wizard`,
    onClick: () => swap(id),
  });

  usePhoneBar('#120c33');

  return (
    <div className="screen full-scene wizard-screen">
      <ParentBar title="Wizard Magic" onHome={onHome} onOpenSettings={onOpenSettings} />
        <main className="stage wizard-stage">
          <Castle onSound={sceneSound} />
          <svg
            className={`duel phase-${phase}${spell ? ` spell-${spell.id}` : ''}${turn ? ` turn-${turn.stage} oops-${turn.id}` : ''}${brewing ? ' brewing' : ''}`}
            viewBox="0 0 600 400"
            style={{ '--spell': spell?.color ?? '#fff' } as CSSProperties}
          >
            <defs>
              <radialGradient id="spell-glow">
                <stop offset="0" stopColor="#fff" />
                <stop offset="0.3" stopColor="var(--spell)" />
                <stop offset="1" stopColor="var(--spell)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {now === 'rainbow' && (
              <g key={`r${casts}`} transform={`translate(300 ${FLOOR - 8})`}>
                <Rainbow />
              </g>
            )}
            {hitting === 'dance' && (
              <g transform={`translate(300 ${FLOOR})`}>
                <Disco />
              </g>
            )}

            <g transform={`translate(300 ${FLOOR - 4}) scale(${PROP})`} className={landed && !busy.current && spell?.prop && spell.prop !== 'cauldron' ? 'tidy' : undefined} onClick={landed && spell?.prop && spell.prop !== 'cauldron' ? tidyProp : undefined}>
              {(!spell?.prop || spell.prop === 'cauldron') && (
                <g
                  className="cauldron"
                  role="button"
                  aria-label="Put something in the cauldron"
                  onClick={stir}
                >
                  <g className="cauldron-move">
                    <g className="cauldron-shake">
                      <Cauldron brew={brew} />
                    </g>
                  </g>
                  {potion > 0 && <FallingIngredient key={`i${potion}`} id={INGREDIENTS[(potion - 1) % INGREDIENTS.length].id} />}
                  {brew > 0 && (
                    <g key={brew} transform="translate(0 -70)">
                      {Array.from({ length: 7 }, (_, i) => (
                        <g key={i} transform={`rotate(${(i - 3) * 22})`}>
                          <circle className="splash" style={{ '--i': i % 3 } as CSSProperties} r={7 + (i % 3) * 3} fill={BREWS[brew % BREWS.length][2]} />
                        </g>
                      ))}
                    </g>
                  )}
                </g>
              )}
              {spell?.prop === 'egg' && (
                <g key={casts} className="prop-in">
                  <Egg open={landed} />
                </g>
              )}
              {spell?.prop === 'teapot' && (
                <g key={casts} className="prop-in">
                  <Stump />
                  <g transform="translate(0 -30)">
                    <Teapot fixed={landed} />
                  </g>
                </g>
              )}
              {spell?.prop === 'chest' && (
                <g key={casts} className="prop-in">
                  <Chest open={landed} />
                </g>
              )}
            </g>

            <g transform={`translate(${FOE_X} ${FLOOR}) scale(${WIZARD})`} className="foe" {...wizardButton(foe)}>
              <rect x={-100} y={-310} width={190} height={315} fill="transparent" />
              <g className="foe-move">
                {hitting === 'frog' ? (
                  <g className="move-sit frog-in">
                    <g transform="scale(-0.78 0.78) translate(-215 -286)">
                      <Frog pad={false} />
                      <g transform="translate(284 146) rotate(10) scale(0.62)">
                        <Hat id={foe} />
                      </g>
                    </g>
                  </g>
                ) : hitting === 'snow' ? (
                  <g className="snowman-in">
                    <Snowman id={foe} />
                  </g>
                ) : (
                  <g className="foe-size">
                    <g className="foe-flip">
                      <g transform="scale(-1 1)">
                        <Wizard id={foe} mood={foeMood} hat={!hatGone} />
                      </g>
                      {turn?.stage === 'oops' && turn.id === 'duck' && (
                        <g transform="translate(-6 -288)">
                          <RubberDuck />
                        </g>
                      )}
                      {turn?.stage === 'oops' && turn.id === 'flowers' && (
                        <g transform="translate(-156 -139) rotate(-12) scale(1.15)">
                          <Bouquet />
                        </g>
                      )}
                    </g>
                  </g>
                )}
                {hitting === 'sleep' && (
                  <>
                    <NapCloud />
                    <Zzz />
                  </>
                )}
                {hitting === 'bubble' && (
                  <g transform="translate(0 -122)">
                    <g className="bubble-in">
                      <Bubble r={106} />
                    </g>
                  </g>
                )}
              </g>
              {hitting === 'giggle' && (
                <>
                  <g transform="translate(-74 -74) rotate(64)">
                    <g className="tickle">
                      <Feather color="#ff7eb6" />
                    </g>
                  </g>
                  <g transform="translate(76 -84) rotate(-64)">
                    <g className="tickle two">
                      <Feather color="#6fd3ff" />
                    </g>
                  </g>
                </>
              )}
              {(spell?.id === 'frog' || spell?.id === 'snow') && landed && (
                <g key={phase} transform="translate(0 -110)">
                  <Poof />
                </g>
              )}
              {spell?.id === 'bubble' && phase === 'after' && (
                <g transform="translate(0 -190)" className="bubble-pop">
                  {Array.from({ length: 10 }, (_, i) => (
                    <g key={i} transform={`rotate(${i * 36})`}>
                      <circle className="droplet" r={8} fill="#bdeeff" />
                    </g>
                  ))}
                </g>
              )}
              {swapped?.id === foe && (
                <g key={swapped.n} transform="translate(0 -130)">
                  <Poof />
                </g>
              )}
            </g>

            <g transform={`translate(${FRIEND_X} ${FLOOR}) scale(${WIZARD})`} className="caster" {...wizardButton(friend)}>
              <rect x={-90} y={-310} width={170} height={315} fill="transparent" />
              <g key={casts}>
                <Wizard id={friend} mood={friendMood} extraHat={spell?.id === 'come' && phase === 'after' ? foe : undefined} />
              </g>
              {swapped?.id === friend && (
                <g key={swapped.n} transform="translate(0 -130)">
                  <Poof />
                </g>
              )}
            </g>

            {hitting === 'come' && (
              <g className="flying-hat">
                <g className="flying-hat-spin">
                  <Hat id={foe} />
                </g>
              </g>
            )}
            {now === 'open' && (
              <g transform={`translate(300 ${FLOOR - 40})`}>
                <Butterflies />
              </g>
            )}

            {spell && phase !== 'after' && (
              <g key={casts} className={`bolt${spell.prop ? ' at-prop' : ''}`}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <g key={i} className="bolt-bit" style={{ '--i': i } as CSSProperties}>
                    {i === 0 ? (
                      <circle r={28} fill="url(#spell-glow)" />
                    ) : (
                      <path d="M0 -13L3.500 -3.500L13 0L3.500 3.500L0 13L-3.500 3.500L-13 0L-3.500 -3.500Z" fill={i % 2 ? '#fff' : spell.color} transform={`scale(${1.15 - i * 0.12})`} />
                    )}
                  </g>
                ))}
              </g>
            )}
            {hitting && spell && (
              <g key={`b${casts}`} transform={spell.prop ? `translate(300 ${FLOOR - 52}) scale(0.8)` : `translate(${FOE_X - 8} ${FLOOR - (spell.id === 'come' ? 142 : 92)}) scale(0.8)`}>
                {Array.from({ length: 12 }, (_, i) => (
                  <g key={i} transform={`rotate(${i * 30})`}>
                    <path className="burst-star" style={{ '--i': i % 3 } as CSSProperties} d="M0 -13L3.500 -3.500L13 0L3.500 3.500L0 13L-3.500 3.500L-13 0L-3.500 -3.500Z" fill={i % 2 ? '#fff' : spell.color} />
                  </g>
                ))}
              </g>
            )}
          </svg>
          {now === 'snow' && <Snowfall key={`s${casts}`} />}
          {surprise && <Surprise key={`p${surprise.n}`} id={surprise.id} onDone={endSurprise} />}
          {spell && !turn && busy.current && (
            <p className="spell-shout" key={casts} aria-live="polite" style={{ '--spell': spell.color } as CSSProperties}>
              {spell.words}
            </p>
          )}
          <div className="spell-picker" ref={picker}>
            {menuOpen && (
              <div className="spell-menu" role="listbox" aria-label="Spells">
                {SPELLS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="option"
                    aria-selected={s.id === spell?.id}
                    className="spell-option"
                    style={{ '--spell': s.color } as CSSProperties}
                    onClick={() => cast(s)}
                  >
                    <span className="spell-dot">
                      <SpellIcon id={s.id} />
                    </span>
                    {s.words}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              className="spell-select"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              onClick={(e) => {
                e.currentTarget.blur();
                setMenuOpen((open) => !open);
              }}
            >
              {spell && (
                <span className="spell-dot" style={{ '--spell': spell.color } as CSSProperties}>
                  <SpellIcon id={spell.id} />
                </span>
              )}
              <span>{spell ? spell.words : 'Pick a spell'}</span>
              <svg viewBox="0 0 20 20" className={`spell-chevron${menuOpen ? ' open' : ''}`} aria-hidden="true">
                <path d="M4 13L10 7L16 13" stroke="currentColor" strokeWidth={3.500} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {spell && (
              <button
                type="button"
                className="spell-again"
                aria-label={`Cast ${spell.words} again`}
                style={{ '--spell': spell.color } as CSSProperties}
                onClick={(e) => {
                  e.currentTarget.blur();
                  cast(spell);
                }}
              >
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <path d="M7 35L25 14" stroke="#2a1248" strokeWidth={5} strokeLinecap="round" />
                  <path d="M7 35L14 27" stroke="#8a5a3c" strokeWidth={7} strokeLinecap="round" />
                  <path d="M29 2L31 9L38 11L31 13L29 20L27 13L20 11L27 9ZM12 6L13 10L17 11L13 12L12 16L11 12L7 11L11 10Z" fill="#fff" />
                </svg>
              </button>
            )}
          </div>
        </main>
    </div>
  );
}
