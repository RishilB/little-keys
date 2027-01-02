import type { SoundId } from '../data/alphabet';
import { CREATURES } from '../data/creatures';
import { RECORDED, recordingUrl, scheduleGenerated } from './creatureSounds';

/** Synthesized sound effects: soft chimes, a crowd cheer, a silly raspberry, plus recorded animal calls. */

interface NoteOptions {
  type?: OscillatorType;
  gain?: number;
  glideTo?: number;
}

class Sfx {
  enabled = true;
  private ctx: AudioContext | null = null;

  /** Must run inside a user gesture at least once so browsers allow audio. */
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor =
          window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  /** A little higher for each `step`, so counting climbs a scale. */
  pop(step = 0) {
    const up = 2 ** (step / 12);
    this.note(560 * up, 0, 0.14, { glideTo: 820 * up, gain: 0.07 });
  }

  private lastTwinkle = 0;

  /** One small bell of a trail; each `step` is the next note of a scale that fits the night music. */
  twinkle(step: number) {
    const now = performance.now();
    if (now - this.lastTwinkle < 75) return;
    this.lastTwinkle = now;
    const scale = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
    const i = step % 18;
    this.note(587.33 * 2 ** (scale[i < 10 ? i : 18 - i] / 12), 0, 0.38, { gain: 0.032 });
  }

  /** A wet little pop, and a bell for what was inside. */
  bubblePop(step = 0) {
    this.note(900, 0, 0.09, { glideTo: 260, gain: 0.12 });
    this.note([784, 880, 1047, 1175, 1397][step % 5], 0.07, 0.35, { gain: 0.06 });
  }

  /** A breath of filtered noise: rubbing, brushing, a blanket, a snore. */
  private puff(freq: number, gain: number, attack: number, length: number, { q = 1, glideTo = freq, delay = 0 } = {}) {
    const ctx = this.ready();
    if (!ctx) return;
    const at = ctx.currentTime + delay;
    const src = this.noiseSource(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, at);
    filter.frequency.exponentialRampToValueAtTime(glideTo, at + length);
    const amp = ctx.createGain();
    this.envelope(amp.gain, at, [
      [attack, gain],
      [length, 0.0001],
    ]);
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(at, Math.random());
    src.stop(at + length + 0.05);
  }

  private lastRub = 0;

  /** One stroke of a sponge, or of a toothbrush. */
  rub(tool: 'sponge' | 'brush') {
    const now = performance.now();
    if (now - this.lastRub < 130) return;
    this.lastRub = now;
    if (tool === 'sponge') this.puff(700, 0.11, 0.04, 0.16, { glideTo: 1300 });
    else this.puff(3600, 0.09, 0.03, 0.12, { glideTo: 5200, q: 1.5 });
  }

  /** A window star: notes that fit the lullaby. */
  star(step: number) {
    const f = [1046.5, 1174.66, 1318.5, 1567.98, 1760, 2093][step % 6];
    this.note(f, 0, 0.9, { gain: 0.045 });
    this.note(f * 2, 0.02, 0.4, { gain: 0.01 });
  }

  /** `size` 1 is a cat or duck; bigger is deeper. */
  /** A rocket's engine lighting, and dying away into the distance. */
  rocket(seconds = 4.5) {
    this.puff(150, 0.26, 0.5, seconds, { q: 0.6, glideTo: 620 });
    this.puff(900, 0.05, 0.9, seconds * 0.8, { q: 0.5, glideTo: 320 });
    this.note(58, 0, seconds * 0.7, { type: 'triangle', gain: 0.08, glideTo: 120 });
  }

  /** Coming gently to a stop beside a planet. */
  arrive() {
    this.puff(520, 0.1, 0.9, 2.6, { q: 0.6, glideTo: 150 });
    [392, 523.3, 659.3].forEach((f, i) => this.note(f, 1.7 + i * 0.16, 1.1, { gain: 0.045 }));
  }

  /** A warm hum that swells, for the Sun. */
  glow() {
    [196, 246.9, 293.7, 392].forEach((f, i) => this.note(f, i * 0.06, 1.5, { gain: 0.04 }));
  }

  /** Little wheels over stones. */
  drive() {
    for (let i = 0; i < 9; i++) this.note(120 + (i % 3) * 18, i * 0.19, 0.16, { type: 'triangle', gain: 0.05, glideTo: 90 });
    this.puff(900, 0.03, 0.2, 1.8, { q: 2 });
  }

  /** Wind round a planet: `deep` for a storm. */
  gust(deep = false) {
    this.puff(deep ? 220 : 520, 0.2, 0.5, 1.9, { q: 2.5, glideTo: deep ? 420 : 1100 });
    this.puff(deep ? 380 : 900, 0.1, 0.4, 1.4, { q: 4, glideTo: deep ? 180 : 480, delay: 0.5 });
  }

  /** Slides up and down again as something tips over. */
  tip() {
    this.note(330, 0, 0.5, { glideTo: 760, gain: 0.06 });
    this.note(760, 0.42, 0.6, { glideTo: 392, gain: 0.05 });
  }

  yawn(size = 1) {
    this.note(300 / size, 0, 0.5, { type: 'triangle', gain: 0.05, glideTo: 520 / size });
    this.note(520 / size, 0.38, 1, { type: 'triangle', gain: 0.06, glideTo: 190 / size });
  }

  snore() {
    this.puff(240, 0.12, 0.5, 0.8, { q: 3, glideTo: 420 });
    this.note(620, 1, 0.7, { gain: 0.012, glideTo: 880 });
  }

  blanket() {
    this.puff(500, 0.1, 0.15, 0.5, { glideTo: 1500 });
  }

  click() {
    this.note(1900, 0, 0.05, { gain: 0.05, glideTo: 900 });
  }

  /** What they asked for: a drink, a hug, a sock or a story. */
  given(ask: string) {
    if (ask === 'thirsty') [0, 0.24, 0.48].forEach((d) => this.note(330, d, 0.16, { gain: 0.1, glideTo: 190 }));
    else [659.25, 783.99, 987.77].forEach((f, i) => this.note(f, i * 0.14, 0.5, { gain: 0.05 }));
  }

  success() {
    [523.25, 659.25, 783.99].forEach((f, i) => this.note(f, i * 0.1, 0.32, { gain: 0.07 }));
  }

  celebrate() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => this.note(f, i * 0.12, 0.34, { gain: 0.06 }));
    this.cheer(1.4);
  }

  /**
   * A small crowd going "yaaay!": a few formant-filtered voices gliding up,
   * a swell of crowd noise and scattered claps. Synthesized, so every cheer
   * sounds a little different. Returns its length in seconds (0 when muted).
   */
  cheer(length = 1.1): number {
    const ctx = this.ready();
    if (!ctx) return 0;
    const t0 = ctx.currentTime + 0.02;
    const out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(ctx.destination);

    // Crowd bed: band-limited noise that swells and fades.
    const bed = this.noiseSource(ctx);
    const bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'bandpass';
    bedFilter.frequency.value = 1300;
    bedFilter.Q.value = 0.6;
    const bedGain = ctx.createGain();
    this.envelope(bedGain.gain, t0, [
      [0.25, 0.07],
      [length * 0.75, 0.035],
      [length + 0.4, 0.0001],
    ]);
    bed.connect(bedFilter).connect(bedGain).connect(out);
    bed.start(t0, Math.random());
    bed.stop(t0 + length + 0.5);

    // Claps: short bright noise bursts.
    for (let i = 0; i < Math.round(22 * length); i++) {
      const at = t0 + 0.08 + Math.random() * length;
      const clap = this.noiseSource(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1100 + Math.random() * 800;
      const g = ctx.createGain();
      this.envelope(g.gain, at, [
        [0.004, 0.03 + Math.random() * 0.05],
        [0.06, 0.0001],
      ]);
      clap.connect(hp).connect(g).connect(out);
      clap.start(at, Math.random() * 1.5, 0.08);
    }

    // Voices: sawtooth "vocal cords" through two vowel formants gliding from "eh" to "ee".
    for (let v = 0; v < 6; v++) {
      const start = t0 + Math.random() * 0.12;
      const dur = length * (0.8 + Math.random() * 0.25);
      const f0 = 210 + Math.random() * 280;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.linearRampToValueAtTime(f0 * 1.35, start + dur * 0.35);
      osc.frequency.linearRampToValueAtTime(f0 * 1.15, start + dur);
      const vibrato = ctx.createOscillator();
      vibrato.frequency.value = 5 + Math.random() * 1.5;
      const vibratoDepth = ctx.createGain();
      vibratoDepth.gain.value = f0 * 0.03;
      vibrato.connect(vibratoDepth).connect(osc.frequency);

      const voice = ctx.createGain();
      this.envelope(voice.gain, start, [
        [0.08, 0.045],
        [dur * 0.7, 0.035],
        [dur, 0.0001],
      ]);
      for (const [from, to] of [
        [600, 330],
        [1800, 2300],
      ]) {
        const formant = ctx.createBiquadFilter();
        formant.type = 'bandpass';
        formant.Q.value = 7;
        formant.frequency.setValueAtTime(from, start);
        formant.frequency.linearRampToValueAtTime(to, start + dur * 0.6);
        osc.connect(formant).connect(voice);
      }
      voice.connect(out);
      osc.start(start);
      vibrato.start(start);
      osc.stop(start + dur + 0.05);
      vibrato.stop(start + dur + 0.05);
    }
    return length;
  }

  private lastRaspberry = 0;

  /**
   * A silly raspberry ("pbbbt") for a wrong key: a low buzzy tone that
   * flutters and droops in pitch. Skipped if one played very recently, so
   * key-mashing stays funny instead of noisy. Returns its length in seconds.
   */
  raspberry(): number {
    const ctx = this.ready();
    if (!ctx) return 0;
    if (ctx.currentTime - this.lastRaspberry < 0.7) return 0;
    this.lastRaspberry = ctx.currentTime;

    const t0 = ctx.currentTime + 0.02;
    const dur = 0.5 + Math.random() * 0.3;
    const base = 70 + Math.random() * 40;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base * 1.5, t0);
    osc.frequency.exponentialRampToValueAtTime(base * 0.75, t0 + dur);

    // Lip flutter: wobble the pitch and the loudness quickly.
    const flutter = ctx.createOscillator();
    flutter.frequency.value = 22 + Math.random() * 12;
    const flutterDepth = ctx.createGain();
    flutterDepth.gain.value = base * 0.35;
    flutter.connect(flutterDepth).connect(osc.frequency);

    const tremolo = ctx.createGain();
    tremolo.gain.value = 0.65;
    const tremoloLfo = ctx.createOscillator();
    tremoloLfo.type = 'square';
    tremoloLfo.frequency.value = 26 + Math.random() * 10;
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0.35;
    tremoloLfo.connect(tremoloDepth).connect(tremolo.gain);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 520;
    lowpass.Q.value = 3;

    const env = ctx.createGain();
    this.envelope(env.gain, t0, [
      [0.03, 0.22],
      [dur * 0.75, 0.16],
      [dur, 0.0001],
    ]);
    osc.connect(tremolo).connect(lowpass).connect(env).connect(ctx.destination);

    // A breath of air through the lips.
    const air = this.noiseSource(ctx);
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 350;
    const airGain = ctx.createGain();
    this.envelope(airGain.gain, t0, [
      [0.03, 0.05],
      [dur, 0.0001],
    ]);
    air.connect(airFilter).connect(airGain).connect(ctx.destination);

    for (const node of [osc, flutter, tremoloLfo]) {
      node.start(t0);
      node.stop(t0 + dur + 0.05);
    }
    air.start(t0, Math.random());
    air.stop(t0 + dur + 0.05);
    return dur;
  }

  private creatureOut: AnalyserNode | null = null;
  private creatureGain: GainNode | null = null;
  private recordings = new Map<SoundId, Promise<AudioBuffer | null>>();
  private levels = new Float32Array(512);

  /** Fetches the recorded calls so the first tap plays without a wait. */
  loadCreatures() {
    this.loadSounds(CREATURES.map((c) => c.id));
  }

  loadSounds(ids: SoundId[]) {
    for (const id of ids) if (id in RECORDED) void this.recording(id);
  }

  recording(id: SoundId): Promise<AudioBuffer | null> {
    let loading = this.recordings.get(id);
    if (!loading) {
      loading = fetch(recordingUrl(id))
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
        .then((data) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
        .catch(() => {
          // Forget the failure so the next tap tries again.
          this.recordings.delete(id);
          return null;
        });
      this.recordings.set(id, loading);
    }
    return loading;
  }

  /** Plays the sound of an animal, bird or alphabet object, replacing any that is still sounding. `pitch` is for recordings. */
  creature(id: SoundId, pitch = 1) {
    this.stopCreature();
    const ctx = this.ready();
    if (!ctx) return;
    const out = ctx.createGain();
    const meter = ctx.createAnalyser();
    meter.fftSize = 512;
    out.connect(meter).connect(ctx.destination);
    this.creatureGain = out;
    this.creatureOut = meter;
    // The train has both: a generated whistle over recorded wheels.
    scheduleGenerated(ctx, out, this.noiseBuffer(ctx), id, ctx.currentTime + 0.02);
    if (!(id in RECORDED)) return;
    void this.recording(id).then((buffer) => {
      // Another creature may have been tapped while this one was loading.
      if (!buffer || this.creatureGain !== out) return;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = pitch;
      src.connect(out);
      src.start();
    });
  }

  /** How loud the call is right now, 0..1, so the mouth can move with it. */
  creatureLevel(): number {
    if (!this.creatureOut) return 0;
    this.creatureOut.getFloatTimeDomainData(this.levels);
    let sum = 0;
    for (const v of this.levels) sum += v * v;
    return Math.min(1, Math.sqrt(sum / this.levels.length) * 5);
  }

  stopCreature() {
    // A very short fade avoids a click.
    if (this.ctx) this.creatureGain?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
    this.creatureGain = null;
    this.creatureOut = null;
  }

  private spooky: { out: GainNode; timer: number; wind: AudioBufferSourceNode } | null = null;

  /** Tiptoeing night music with a little wind and a far-off owl, until `stopSpooky`. */
  startSpooky() {
    if (this.spooky) return;
    const ctx = this.ready();
    if (!ctx) return;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
    out.connect(ctx.destination);

    const wind = this.noiseSource(ctx);
    wind.loop = true;
    const howl = ctx.createBiquadFilter();
    howl.type = 'bandpass';
    howl.frequency.value = 420;
    howl.Q.value = 5;
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.11;
    const depth = ctx.createGain();
    depth.gain.value = 190;
    sweep.connect(depth).connect(howl.frequency);
    const hush = ctx.createGain();
    hush.gain.value = 0.09;
    wind.connect(howl).connect(hush).connect(out);
    wind.start();
    sweep.start();
    wind.onended = () => sweep.stop();

    // Semitones from D4, in eighth notes; `null` rests. Then two quiet bars.
    const _ = null;
    const low = [-12, _, -5, _, -9, _, -5, _, -16, _, -9, _, -12, _, -9, _, -14, _, -7, _, -11, _, -7, _, -17, _, -5, _, -13, _, _, _];
    const high = [_, _, _, _, 12, _, 8, 7, _, _, 3, _, 7, _, _, _, _, _, 10, _, 8, _, 5, _, 7, 8, 7, _, 1, _, _, _];
    const eighth = 0.3;
    let step = 0;
    let next = ctx.currentTime + 0.8;
    const play = (semis: number, at: number, gain: number, type: OscillatorType, dur: number) => {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = 293.66 * 2 ** (semis / 12);
      this.envelope(amp.gain, at, [
        [0.012, gain],
        [dur, 0.0001],
      ]);
      osc.connect(amp).connect(out);
      osc.start(at);
      osc.stop(at + dur + 0.05);
    };
    const tick = () => {
      // Turning sounds off, or leaving the tab, hushes everything.
      const on = this.enabled && !document.hidden;
      out.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.1);
      if (next < ctx.currentTime) next = ctx.currentTime + 0.1;
      while (next < ctx.currentTime + 0.6) {
        const i = step % 48;
        if (on && i < 32) {
          const [l, h] = [low[i], high[i]];
          if (l !== null) play(l, next, 0.11, 'triangle', 0.34);
          if (h !== null) play(h, next, 0.06, 'sine', 0.5);
        }
        if (on && i === 36) {
          void this.recording('owl').then((buffer) => {
            if (!buffer || this.spooky?.out !== out) return;
            const src = ctx.createBufferSource();
            const far = ctx.createGain();
            far.gain.value = 0.35;
            src.buffer = buffer;
            src.connect(far).connect(out);
            src.start();
          });
        }
        step++;
        next += eighth;
      }
    };
    this.spooky = { out, wind, timer: window.setInterval(tick, 200) };
  }

  stopSpooky() {
    if (!this.spooky || !this.ctx) return;
    const { out, timer, wind } = this.spooky;
    this.spooky = null;
    window.clearInterval(timer);
    out.gain.cancelScheduledValues(this.ctx.currentTime);
    out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
    wind.stop(this.ctx.currentTime + 0.8);
    window.setTimeout(() => out.disconnect(), 1000);
  }

  private noise: AudioBuffer | null = null;

  noiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noise) {
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return this.noise;
  }

  private noiseSource(ctx: AudioContext): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx);
    return src;
  }

  /** Starts silent at `start`, then ramps to each [offset, value] point. */
  private envelope(param: AudioParam, start: number, points: [number, number][]) {
    param.setValueAtTime(0.0001, start);
    for (const [offset, value] of points) param.exponentialRampToValueAtTime(Math.max(value, 0.0001), start + offset);
  }

  /** For anything that makes its own sounds; null while sounds are off. */
  /** The audio engine itself, even when sound effects are off: for voices, which have their own switch. */
  context(): AudioContext | null {
    this.unlock();
    return this.ctx;
  }

  ready(): AudioContext | null {
    if (!this.enabled) return null;
    this.unlock();
    return this.ctx && this.ctx.state === 'running' ? this.ctx : null;
  }

  private note(freq: number, delay: number, duration: number, { type = 'sine', gain = 0.06, glideTo }: NoteOptions = {}) {
    if (!this.enabled) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration * 0.8);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }
}

export const sfx = new Sfx();
