import type { CreatureId } from '../data/creatures';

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

/** Stand-ins for creatures that don't have a real recording yet. */
export const GENERATED: Partial<Record<CreatureId, Sound>> = {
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
};

/**
 * Real recordings in public/sounds/<id>.wav and their length in seconds.
 * Sources and licences are in public/sounds/CREDITS.md.
 */
export const RECORDED: Partial<Record<CreatureId, number>> = {
  dog: 0.93,
  cat: 1.94,
  cow: 2.02,
  sheep: 1.08,
  pig: 1.5,
  elephant: 1.34,
  frog: 1.1,
  duck: 1.6,
  rooster: 2.72,
  chick: 2.15,
  penguin: 1.6,
  owl: 2.72,
  crow: 1.48,
};

export const recordingUrl = (id: CreatureId) => `${import.meta.env.BASE_URL}sounds/${id}.wav`;

export function soundLength(id: CreatureId): number {
  return RECORDED[id] ?? Math.max(0, ...(GENERATED[id]?.calls ?? []).map((c) => c.at + c.dur));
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
  id: CreatureId,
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

    const voice = ctx.createOscillator();
    voice.type = call.wave ?? 'sawtooth';
    follow(voice.frequency, call.pitch, start, call.dur);
    if (call.vibrato) lfo(call.vibrato[0], call.vibrato[1] * call.pitch[0][1], voice.frequency);
    run(voice);

    const sources: AudioNode[] = [voice];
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
