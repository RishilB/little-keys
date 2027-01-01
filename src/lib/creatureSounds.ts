import type { SoundId } from '../data/alphabet';

/**
 * Animal and bird sounds. Most are real recordings; the rest are generated.
 * Each generated sound is a few "calls": a buzzy voice (the pitch) shaped by resonances
 * (the mouth), with optional breath and flutter for roars, croaks and squawks.
 */

/** [position 0..1 within the call, value in Hz] */
type Curve = [number, number][];

interface Call {
  at: number;
  dur: number;
  pitch: Curve;
  /** Mouth resonances: curve, loudness. Left out for a pure tone. */
  mouth?: [Curve, number][];
  wave?: OscillatorType;
  /** Breath mixed in with the voice, 0..1. */
  breath?: number;
  /** Loudness flutter: rate in Hz, depth 0..1. */
  flutter?: [number, number];
  /** Pitch wobble: rate in Hz, depth as a fraction of the pitch. */
  vibrato?: [number, number];
  attack?: number;
  gain?: number;
  /** Only air, no voice: splashes, crunches, wind. `breath` sets how much. */
  airy?: boolean;
}

interface Sound {
  /** Evens out loudness between creatures. */
  level: number;
  calls: Call[];
}

const flat = (hz: number): Curve => [[0, hz]];

const squawk = (at: number, dur: number): Call => ({
  at,
  dur,
  pitch: [[0, 620], [0.25, 1050], [1, 560]],
  mouth: [[[[0, 1300], [0.3, 2200], [1, 1300]], 1], [flat(3300), 0.6]],
  breath: 0.4,
  flutter: [64, 0.5],
  attack: 0.02,
});

/** A burst of filtered noise. */
const air = (at: number, dur: number, hz: Curve, more: Partial<Call> = {}): Call => ({
  at,
  dur,
  pitch: flat(100),
  airy: true,
  breath: 1,
  mouth: [[hz, 1]],
  attack: Math.min(0.02, dur / 4),
  ...more,
});

/** A soft pure tone. */
const tone = (at: number, dur: number, pitch: Curve, more: Partial<Call> = {}): Call => ({
  at,
  dur,
  pitch,
  wave: 'sine',
  attack: 0.015,
  ...more,
});

const chime = (notes: number[], gap: number, dur: number, wave: OscillatorType = 'triangle'): Call[] =>
  notes.map((hz, i) => tone(i * gap, dur, flat(hz), { wave }));

/** Hooves on a path: alternating "clip" and "clop". */
const hooves = (count: number, gap: number): Call[] =>
  Array.from({ length: count }, (_, i) => [
    tone(i * gap, 0.07, i % 2 ? [[0, 760], [1, 430]] : [[0, 980], [1, 560]], { attack: 0.003 }),
    air(i * gap, 0.05, flat(i % 2 ? 1100 : 1500), { gain: 0.8, attack: 0.003 }),
  ]).flat();

/**
 * Sounds made by the app: stand-ins for animals without a real recording yet,
 * and simple effects for the alphabet objects, timed to match things.css.
 */
export const GENERATED: Partial<Record<SoundId, Sound>> = {
  lion: {
    level: 2.8,
    calls: [
      {
        at: 0,
        dur: 1.7,
        pitch: [[0, 85], [0.3, 135], [0.6, 110], [1, 58]],
        mouth: [[[[0, 280], [0.3, 680], [1, 300]], 1], [[[0, 800], [0.3, 1300], [1, 700]], 0.6]],
        breath: 0.65,
        flutter: [27, 0.55],
        attack: 0.2,
      },
    ],
  },
  parrot: { level: 1.7, calls: [squawk(0, 0.3), squawk(0.42, 0.45)] },
  // "Blub blub": bubbles rising from its mouth.
  fish: {
    level: 1,
    calls: [0, 0.14, 0.27, 0.75, 0.88, 1.03].map((at, i) => tone(at, 0.13, [[0, 230 + (i % 3) * 70], [1, 560 + (i % 3) * 150]], { attack: 0.01 })),
  },
  apple: {
    level: 4.5,
    calls: [0, 0.05, 0.09, 0.15, 0.19].map((d, i) => air(0.12 + d, 0.05, flat(i % 2 ? 3200 : 1900), { gain: 1 - i * 0.12, attack: 0.003 })),
  },
  // One boing each time the ball lands.
  ball: { level: 0.9, calls: [0, 0.9, 1.8].map((at) => tone(at, 0.34, [[0, 170], [0.3, 390], [1, 250]], { vibrato: [19, 0.12], wave: 'triangle' })) },
  // No made-up bleats or neighs: a little bell and trotting hooves until there are recordings.
  goat: { level: 0.55, calls: [0, 0.42, 0.84].flatMap((at) => [tone(at, 0.5, flat(1760)), tone(at, 0.4, flat(2637), { gain: 0.5 })]) },
  horse: { level: 0.9, calls: hooves(8, 0.2) },
  zebra: { level: 0.9, calls: hooves(6, 0.25) },
  icecream: { level: 4, calls: [0.1, 0.8, 1.5].map((at) => air(at, 0.32, [[0, 900], [0.6, 2600], [1, 3200]], { flutter: [38, 0.6], attack: 0.08 })) },
  juice: {
    level: 4.8,
    calls: [air(0, 1.75, [[0, 700], [1, 1500]], { flutter: [17, 0.8], attack: 0.1 }), air(1.75, 0.45, [[0, 500], [1, 900]], { flutter: [26, 1], gain: 1.3 })],
  },
  kite: { level: 3.4, calls: [air(0, 1.9, [[0, 400], [0.35, 1500], [0.6, 700], [0.85, 1700], [1, 500]], { attack: 0.4 })] },
  moon: { level: 0.5, calls: chime([784, 659.3, 784, 659.3, 523.3], 0.42, 0.9, 'sine') },
  queen: { level: 0.42, calls: [...[523.3, 523.3, 523.3].map((hz, i) => tone(i * 0.16, 0.15, flat(hz), { wave: 'triangle' })), ...[659.3, 784, 1046.5].map((hz) => tone(0.5, 1, flat(hz), { wave: 'triangle' }))] },
  sun: { level: 0.5, calls: chime([392, 523.3, 659.3, 784, 1046.5], 0.14, 0.7) },
  // "Choo choo": three whistle notes together, over the recorded wheels.
  train: {
    level: 0.5,
    calls: [
      ...[[0, 0.3], [0.45, 0.75]].flatMap(([at, dur]) => [
        ...[311, 370, 466].map((hz) => tone(at, dur, [[0, hz * 0.94], [0.15, hz], [0.8, hz], [1, hz * 0.95]], { wave: 'triangle', attack: 0.05 })),
        air(at, dur, flat(2200), { gain: 0.35, attack: 0.05 }),
      ]),
    ],
  },
  umbrella: {
    level: 2.2,
    calls: [
      air(0, 0.3, [[0, 500], [0.5, 1500], [1, 500]], { gain: 1.5 }),
      ...[0.6, 0.72, 0.9, 1.0, 1.17, 1.32, 1.4, 1.58].map((at, i) => tone(at, 0.05, [[0, 520 + (i % 3) * 120], [1, 300]], { gain: 0.35, attack: 0.003 })),
    ],
  },
  van: { level: 0.42, calls: [0, 0.45].flatMap((at) => [415, 523].map((hz) => tone(at, 0.28, flat(hz), { wave: 'square', mouth: [[flat(900), 1], [flat(480), 1]] }))) },
  whale: {
    level: 1.8,
    calls: [air(0, 1.5, [[0, 1200], [0.2, 3000], [1, 900]], { attack: 0.08 }), tone(0.7, 1.4, [[0, 190], [0.4, 330], [1, 150]], { gain: 0.35, attack: 0.3, vibrato: [4, 0.03] })],
  },
  box: { level: 1, calls: [air(0, 0.08, flat(700), { gain: 1.4 }), tone(0.05, 0.5, [[0, 190], [0.45, 760], [1, 560]], { vibrato: [14, 0.08], wave: 'triangle' })] },
  // Wizard Magic. A shimmer that climbs, then a whoosh as the spell flies off.
  spellcast: {
    level: 0.5,
    calls: [
      ...[587, 698, 880, 1047, 1175, 1397].map((hz, i) => tone(0.1 + i * 0.1, 0.32, flat(hz), { wave: 'triangle', gain: 0.8 })),
      air(0.75, 0.55, [[0, 600], [0.6, 3200], [1, 1200]], { gain: 5, attack: 0.2 }),
    ],
  },
  // "Ha ha ha, hee hee hee!"
  spellgiggle: {
    level: 1.7,
    calls: [0, 0.17, 0.33, 0.48, 0.62, 0.95, 1.1, 1.24, 1.37, 1.49, 1.85, 2.02, 2.18].map((at, i) => {
      const hee = i >= 5 && i < 10;
      const hz = (hee ? 330 : 205) - (i % 5) * 9;
      return {
        at,
        dur: 0.13,
        pitch: [[0, hz * 1.2], [0.4, hz * 1.08], [1, hz * 0.88]],
        mouth: hee ? [[flat(360), 1], [flat(2400), 0.8]] : [[flat(780), 1], [flat(1250), 0.7]],
        breath: 0.22,
        attack: 0.03,
      };
    }),
  },
  spellbubble: {
    level: 0.85,
    calls: [
      ...[0, 0.12, 0.22, 0.36, 0.5, 0.62].map((at, i) => tone(at, 0.14, [[0, 220 + i * 40], [1, 520 + i * 90]], { attack: 0.01 })),
      tone(0.7, 2.6, [[0, 300], [0.5, 520], [1, 640]], { vibrato: [5, 0.08], gain: 0.3, attack: 0.4 }),
    ],
  },
  spellpop: { level: 1.1, calls: [tone(0, 0.1, [[0, 1100], [1, 260]], { attack: 0.003 }), air(0, 0.07, flat(2200), { gain: 2, attack: 0.003 }), tone(0.32, 0.3, [[0, 130], [1, 80]], { attack: 0.01 })] },
  spellpoof: { level: 3.2, calls: [air(0, 0.5, [[0, 300], [0.2, 1300], [1, 350]], { attack: 0.02 }), ...chime([1568, 2093], 0.12, 0.4, 'sine').map((c) => ({ ...c, at: c.at + 0.15, gain: 0.08 }))] },
  // Clink, clink, clink, ta-da!
  spellfix: { level: 0.55, calls: [...[0, 0.13, 0.24, 0.36].map((at, i) => tone(at, 0.16, flat(2100 + i * 260), { attack: 0.002 })), ...[523, 659, 784, 1047].map((hz) => tone(0.62, 0.9, flat(hz), { wave: 'triangle', gain: 0.6 }))] },
  spellzoom: { level: 2.6, calls: [air(0, 1.1, [[0, 500], [0.6, 2600], [1, 700]], { attack: 0.3 }), tone(0.1, 0.9, [[0, 260], [1, 900]], { gain: 0.14, attack: 0.2 }), tone(1.1, 0.25, [[0, 200], [1, 330]], { gain: 0.4, wave: 'triangle' })] },
  // Wheee... plop!
  spelldrop: { level: 0.8, calls: [tone(0, 0.5, [[0, 1100], [1, 420]], { gain: 0.35 }), tone(0.5, 0.13, [[0, 240], [1, 760]], { attack: 0.005 }), air(0.5, 0.22, [[0, 1600], [1, 500]], { gain: 1.4, attack: 0.004 })] },
  // The pot shakes and grumbles, higher and higher.
  spellbrew: { level: 0.7, calls: [...Array.from({ length: 9 }, (_, i) => tone(i * 0.085, 0.1, [[0, 130 + i * 34], [1, 260 + i * 62]], { attack: 0.008 })), air(0, 0.85, [[0, 300], [1, 1700]], { gain: 1.2, attack: 0.4 })] },
  // Soft pops with a crackle of little bells: nothing loud enough to startle.
  spellfireworks: {
    level: 0.75,
    calls: [0, 0.62, 1.24, 1.86, 2.48, 3.1, 3.72].flatMap((at, i) => [
      tone(at, 0.28, [[0, 170], [1, 70]], { attack: 0.006, gain: 0.9 }),
      air(at, 0.5, [[0, 1500], [1, 500]], { gain: 0.9, attack: 0.006 }),
      ...[0, 1, 2, 3].map((k) => tone(at + 0.14 + k * 0.07, 0.3, flat([1047, 1319, 1568, 2093, 1760][(i + k) % 5]), { gain: 0.3 })),
    ]),
  },
  // Bloop, bloop... "mooo-oop?"
  spellmonster: {
    level: 0.9,
    calls: [
      ...[0, 0.13, 0.28].map((at, i) => tone(at, 0.13, [[0, 190 + i * 50], [1, 430 + i * 90]], { attack: 0.008 })),
      { at: 0.55, dur: 0.95, pitch: [[0, 190], [0.5, 270], [1, 390]], mouth: [[[[0, 380], [0.6, 620], [1, 420]], 1], [flat(1100), 0.3]], vibrato: [5, 0.04], attack: 0.1 },
    ],
  },
  // Tap, tap, crack!
  spellhatch: { level: 1.5, calls: [...[0, 0.22, 0.4, 0.52, 0.6].map((at) => air(at, 0.06, flat(2300), { gain: 1.2, attack: 0.002 })), air(0.7, 0.22, [[0, 3000], [1, 900]], { gain: 1.6, attack: 0.003 }), ...chime([784, 1047, 1319], 0.09, 0.4, 'sine').map((c) => ({ ...c, at: c.at + 0.75, gain: 0.25 }))] },
  // A tiny "rrraa?", a hiccup, and a puff of sparks.
  spelldragon: {
    level: 1.3,
    calls: [
      { at: 0, dur: 0.55, pitch: [[0, 210], [0.5, 390], [1, 300]], mouth: [[[[0, 600], [0.5, 1200], [1, 800]], 1], [flat(2300), 0.4]], flutter: [30, 0.6], attack: 0.05 },
      tone(0.8, 0.13, [[0, 420], [1, 980]], { attack: 0.005, gain: 0.7 }),
      air(0.92, 0.5, [[0, 900], [0.3, 1800], [1, 500]], { gain: 1.6 }),
    ],
  },
  // Down it goes, then pitter-patter squeaks.
  spelltiny: { level: 0.55, calls: [tone(0, 0.6, [[0, 900], [1, 260]], { vibrato: [9, 0.08] }), ...Array.from({ length: 11 }, (_, i) => tone(0.85 + i * 0.27, 0.1, [[0, 1250 + (i % 3) * 170], [1, 1750 + (i % 3) * 170]], { gain: 0.6, attack: 0.008 }))] },
  spellgrow: { level: 0.7, calls: [tone(0, 0.5, [[0, 220], [1, 880]], { vibrato: [10, 0.06] }), tone(0.5, 0.3, [[0, 150], [1, 85]], { attack: 0.008 })] },
  // Two bars of a bouncy tune with a thumpy bass and a shaker, at 120 beats a minute.
  spelldance: {
    level: 0.5,
    calls: [
      ...[147, 147, 175, 196, 147, 147, 220, 196, 147, 147].map((hz, i) => tone(i * 0.5, 0.3, [[0, hz * 1.25], [0.15, hz], [1, hz]], { wave: 'triangle', gain: 1, attack: 0.006 })),
      ...[587, 0, 698, 784, 0, 880, 784, 698, 587, 0, 698, 784, 1047, 880, 784, 698, 587, 698, 880, 1175].flatMap((hz, i) => (hz ? [tone(i * 0.25, 0.2, flat(hz), { wave: 'square', gain: 0.22, attack: 0.008 })] : [])),
      ...Array.from({ length: 20 }, (_, i) => air(i * 0.25, 0.05, flat(5200), { gain: i % 2 ? 1.6 : 0.8, attack: 0.002 })),
    ],
  },
  // An icy breeze with little bells.
  spellsnow: { level: 0.8, calls: [air(0, 2.6, [[0, 500], [0.3, 1300], [0.6, 800], [1, 500]], { gain: 2.2, attack: 0.5 }), ...[1568, 2093, 1760, 2349, 1976, 2637, 2093].map((hz, i) => tone(0.2 + i * 0.32, 0.6, flat(hz), { gain: 0.3 }))] },
  // "Honk... shooo."
  spellsnore: {
    level: 2.8,
    calls: [0.3, 1.9, 3.5].flatMap((at) => [
      { at, dur: 0.75, pitch: [[0, 78], [0.6, 108], [1, 92]], mouth: [[[[0, 380], [1, 620]], 1], [flat(1300), 0.25]], breath: 0.35, flutter: [24, 0.75], attack: 0.2 } as Call,
      tone(at + 0.85, 0.55, [[0, 900], [1, 420]], { gain: 0.14, attack: 0.12 }),
    ]),
  },
  // Up, up, up and ta-da!
  spellrainbow: { level: 0.5, calls: [...[523, 587, 659, 784, 880, 1047].map((hz, i) => tone(i * 0.14, 0.5, flat(hz), { wave: 'triangle' })), ...[523, 659, 784, 1047, 1319].map((hz) => tone(0.95, 1.2, flat(hz), { wave: 'triangle', gain: 0.5 }))] },
  // A shy "ooo-OOO-ooo".
  spellghost: { level: 0.75, calls: [tone(0, 1.7, [[0, 330], [0.35, 560], [0.6, 520], [1, 300]], { vibrato: [5.5, 0.07], attack: 0.25 }), tone(0.05, 1.6, [[0, 332], [0.35, 565], [0.6, 523], [1, 302]], { vibrato: [4.7, 0.06], attack: 0.3, gain: 0.5 })] },
  // A merry witch: "ah-hee-hee-hee-hee!"
  spellcackle: {
    level: 1.8,
    calls: [0, 0.2, 0.34, 0.48, 0.62, 0.78].map((at, i) => {
      const hz = i ? 640 - i * 34 : 430;
      return {
        at,
        dur: i === 5 ? 0.32 : i ? 0.12 : 0.18,
        pitch: [[0, hz], [0.35, hz * 1.18], [1, hz * 0.82]],
        mouth: i ? [[[[0, 620], [1, 540]], 1], [[[0, 2500], [1, 2350]], 0.7]] : [[[[0, 850], [1, 700]], 1]],
        attack: 0.02,
        gain: 0.9,
      };
    }),
  },
  // Five more merry witches. Deep and grand: "Mwah... ha, ha, ha, haaa!"
  cacklelow: {
    level: 2,
    calls: [
      { at: 0, dur: 0.42, pitch: [[0, 150], [0.6, 215], [1, 195]], mouth: [[[[0, 320], [0.5, 760], [1, 820]], 1], [[[0, 800], [1, 1250]], 0.6]], attack: 0.06 },
      ...[0.5, 0.74, 0.98, 1.24].map((at, i): Call => ({ at, dur: i === 3 ? 0.62 : 0.17, pitch: [[0, 232 - i * 16], [0.3, 250 - i * 16], [1, 168 - i * 14]], mouth: [[flat(780), 1], [flat(1220), 0.7]], breath: 0.2, attack: 0.025 })),
    ],
  },
  // Tiny and squeaky, running out of breath: "Tee-hee-hee-hee-hee... hic!"
  cacklelittle: {
    level: 1.2,
    calls: [
      ...[0, 0.13, 0.25, 0.36, 0.46, 0.55, 0.64].map((at, i): Call => ({ at, dur: 0.09, pitch: [[0, 760 + (i % 2) * 90], [0.4, 900 + (i % 2) * 90], [1, 700]], mouth: [[flat(820), 1], [flat(2900), 0.7]], breath: 0.15, attack: 0.012 })),
      tone(1.0, 0.11, [[0, 520], [1, 1250]], { attack: 0.005, gain: 0.55 }),
    ],
  },
  // A cosy wheeze: "Heh, heh, heh... hoo, hoo!"
  cacklegranny: {
    level: 2.1,
    calls: [
      ...[0, 0.24, 0.5].map((at, i): Call => ({ at, dur: 0.16, pitch: [[0, 330 - i * 20], [1, 255 - i * 15]], mouth: [[flat(560), 1], [flat(1750), 0.6]], breath: 0.55, flutter: [30, 0.45], attack: 0.03 })),
      ...[0.95, 1.28].map((at, i): Call => ({ at, dur: i ? 0.42 : 0.26, pitch: [[0, 300], [0.4, 440 - i * 40], [1, 290]], mouth: [[flat(400), 1], [flat(850), 0.4]], breath: 0.25, vibrato: [7, 0.05], attack: 0.05 })),
    ],
  },
  // Sung up and down a scale: "Ah-ha-ha-ha-ha-haaa!"
  cacklesing: {
    level: 1.5,
    calls: [523, 659, 784, 1047, 784, 1047].map((hz, i): Call => ({ at: i * 0.19, dur: i === 5 ? 0.75 : 0.16, pitch: [[0, hz * 0.96], [0.25, hz], [1, hz]], mouth: [[flat(950), 1], [flat(1500), 0.6], [flat(2800), 0.25]], vibrato: i === 5 ? [6, 0.035] : undefined, attack: 0.03 })),
  },
  // "Woo-HOO! Ha-ha-ha!"
  cacklewhoop: {
    level: 1.5,
    calls: [
      { at: 0, dur: 0.3, pitch: [[0, 300], [1, 560]], mouth: [[[[0, 360], [1, 520]], 1], [flat(900), 0.35]], attack: 0.04 },
      { at: 0.32, dur: 0.5, pitch: [[0, 560], [0.35, 940], [1, 520]], mouth: [[[[0, 480], [0.4, 820], [1, 480]], 1], [flat(1100), 0.4]], attack: 0.03 },
      ...[0.95, 1.1, 1.25].map((at, i): Call => ({ at, dur: 0.12, pitch: [[0, 520 - i * 40], [1, 400 - i * 30]], mouth: [[flat(860), 1], [flat(1500), 0.7]], breath: 0.15, attack: 0.02 })),
    ],
  },
  // A creaky lid, then a sparkle.
  spellopen: {
    level: 0.8,
    calls: [
      { at: 0, dur: 0.5, pitch: [[0, 90], [1, 190]], mouth: [[[[0, 700], [1, 1500]], 1]], flutter: [23, 0.8], attack: 0.05, gain: 0.8 },
      ...[784, 988, 1175, 1568, 1976, 2349].map((hz, i) => tone(0.5 + i * 0.09, 0.5, flat(hz), { gain: 0.45 })),
    ],
  },
  yoyo: { level: 1.1, calls: [0, 1.2].map((at) => tone(at, 1.15, [[0, 620], [0.5, 230], [1, 620]], { wave: 'triangle', attack: 0.08, gain: 0.7 })) },
};

/**
 * Real recordings in public/sounds/<id>.wav and their length in seconds.
 * Sources and licences are in public/sounds/CREDITS.md.
 */
export const RECORDED: Partial<Record<SoundId, number>> = {
  dog: 0.93,
  cat: 1.94,
  cow: 2.02,
  sheep: 1.08,
  pig: 1.5,
  elephant: 1.34,
  frog: 1.1,
  duck: 1.36,
  rooster: 2.72,
  chick: 1.84,
  penguin: 1.7,
  owl: 2.8,
  crow: 1.48,
  rain: 2.5,
  train: 2.5,
};

export const recordingUrl = (id: SoundId) => `${import.meta.env.BASE_URL}sounds/${id}.wav`;

export function soundLength(id: SoundId): number {
  return Math.max(RECORDED[id] ?? 0, ...(GENERATED[id]?.calls ?? []).map((c) => c.at + c.dur));
}

function follow(param: AudioParam, curve: Curve, start: number, dur: number) {
  param.setValueAtTime(curve[0][1], start);
  for (const [pos, hz] of curve.slice(1)) param.linearRampToValueAtTime(hz, start + pos * dur);
}

/** Schedules a generated call into `out`. */
export function scheduleGenerated(
  ctx: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  id: SoundId,
  when: number,
): void {
  const sound = GENERATED[id];
  if (!sound) return;
  for (const call of sound.calls) {
    const start = when + call.at;
    const end = start + call.dur;

    const env = ctx.createGain();
    const peak = 0.3 * sound.level * (call.gain ?? 1);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(peak, start + (call.attack ?? 0.03));
    env.gain.setValueAtTime(peak, start + Math.max(call.attack ?? 0.03, call.dur * 0.6));
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    env.connect(out);

    let bus: AudioNode = env;
    const run = (node: AudioScheduledSourceNode) => {
      node.start(start);
      node.stop(end + 0.02);
    };
    const lfo = (rate: number, depth: number, target: AudioParam) => {
      const osc = ctx.createOscillator();
      osc.frequency.value = rate;
      const amount = ctx.createGain();
      amount.gain.value = depth;
      osc.connect(amount).connect(target);
      run(osc);
    };

    if (call.flutter) {
      const [rate, depth] = call.flutter;
      const flutter = ctx.createGain();
      flutter.gain.value = 1 - depth / 2;
      lfo(rate, depth / 2, flutter.gain);
      flutter.connect(env);
      bus = flutter;
    }

    const sources: AudioNode[] = [];
    if (!call.airy) {
      const voice = ctx.createOscillator();
      voice.type = call.wave ?? 'sawtooth';
      follow(voice.frequency, call.pitch, start, call.dur);
      if (call.vibrato) lfo(call.vibrato[0], call.vibrato[1] * call.pitch[0][1], voice.frequency);
      run(voice);
      sources.push(voice);
    }
    if (call.breath) {
      const air = ctx.createBufferSource();
      air.buffer = noise;
      air.loop = true;
      const amount = ctx.createGain();
      amount.gain.value = call.breath;
      air.connect(amount);
      run(air);
      sources.push(amount);
    }

    if (!call.mouth) {
      sources.forEach((s) => s.connect(bus));
      continue;
    }
    for (const [curve, loudness] of call.mouth) {
      const resonance = ctx.createBiquadFilter();
      resonance.type = 'bandpass';
      resonance.Q.value = 3.5;
      follow(resonance.frequency, curve, start, call.dur);
      const amount = ctx.createGain();
      amount.gain.value = loudness;
      resonance.connect(amount).connect(bus);
      sources.forEach((s) => s.connect(resonance));
    }
  }
}
