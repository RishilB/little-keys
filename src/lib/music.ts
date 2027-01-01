import { chordNotes, readTune, type Song } from '../data/band';
import type { BuddyId } from '../data/buddies';
import { sfx } from './sfx';

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** How far ahead notes are handed to the browser, in ms. */
const AHEAD = 220;
const TICK = 50;

/** Notes from one tune-player, mixed together and faded out as one. */
class Mix {
  private out: GainNode | null = null;
  private ctx: AudioContext | null = null;
  /** Audio clock minus page clock, in seconds. Kept steady, as reading it afresh would jitter. */
  private offset = 0;
  level = 1;
  private hushed = false;

  /** The mix, or null while sounds are off. */
  open(): { ctx: AudioContext; out: GainNode } | null {
    const ctx = sfx.ready();
    if (!ctx) {
      // Sounds have just been turned off: cut whatever is still ringing.
      if (this.out && this.ctx) this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      this.hushed = true;
      return null;
    }
    if (this.hushed) {
      this.hushed = false;
      this.out?.gain.setTargetAtTime(this.level, ctx.currentTime, 0.05);
    }
    if (!this.out || this.ctx !== ctx) {
      this.ctx = ctx;
      this.out = ctx.createGain();
      this.out.gain.value = this.level;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -14;
      this.out.connect(limiter).connect(ctx.destination);
    }
    const offset = ctx.currentTime - performance.now() / 1000;
    if (Math.abs(offset - this.offset) > 0.05) this.offset = offset;
    return { ctx, out: this.out };
  }

  /** Page time in ms to audio time. */
  time(ms: number): number {
    return Math.max(ms / 1000 + this.offset, this.ctx!.currentTime + 0.005);
  }

  fade(level: number, seconds: number) {
    this.level = level;
    if (!this.out || !this.ctx) return;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(level, this.ctx.currentTime, seconds / 3);
  }

  close() {
    const { out } = this;
    this.fade(0, 0.2);
    this.out = null;
    if (out) window.setTimeout(() => out.disconnect(), 600);
  }
}

interface Tone {
  type?: OscillatorType;
  gain: number;
  attack?: number;
  /** Seconds until it has died away. */
  length: number;
  /** Stays loud, then lets go, like something blown rather than struck. */
  held?: boolean;
  slideFrom?: number;
  wobble?: number;
  lowpass?: number;
}

function tone(ctx: AudioContext, out: AudioNode, at: number, freq: number, t: Tone) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const { attack = 0.008, length } = t;
  osc.type = t.type ?? 'sine';
  osc.frequency.setValueAtTime(freq * (t.slideFrom ?? 1), at);
  if (t.slideFrom) osc.frequency.exponentialRampToValueAtTime(freq, at + Math.min(0.08, length / 2));
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(t.gain, at + attack);
  if (t.held) amp.gain.setValueAtTime(t.gain, at + Math.max(attack, length * 0.7));
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  if (t.wobble) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 5.2;
    depth.gain.value = freq * t.wobble;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(at);
    lfo.stop(at + length);
  }
  let end: AudioNode = osc;
  if (t.lowpass) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = t.lowpass;
    end = osc.connect(filter);
  }
  end.connect(amp).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function hiss(ctx: AudioContext, out: AudioNode, at: number, freq: number, length: number, gain: number, type: BiquadFilterType = 'highpass') {
  const src = ctx.createBufferSource();
  src.buffer = sfx.noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(filter).connect(amp).connect(out);
  src.start(at, Math.random());
  src.stop(at + length + 0.02);
}

/** Which bit of each recording is one clean call: start and length in seconds, loudness. */
const CALL: Record<BuddyId, [number, number, number]> = {
  dog: [0.1, 0.8, 0.8],
  cow: [0.05, 1.3, 0.5],
  elephant: [0.1, 0.95, 0.7],
  cat: [0.2, 0.75, 0.6],
  duck: [0.02, 0.38, 0.7],
  owl: [0.02, 0.85, 0.5],
};

/** The animals play along to one song. Whenever they are tapped, they come in on the beat. */
class Band {
  private mix = new Mix();
  private players = new Set<BuddyId>();
  private calls: BuddyId[] = [];
  private bells: number[] = [];
  private song: Song | null = null;
  private timer: number | undefined;
  private next = 0;
  /** Page time of the first beat, for the pictures to move along with. */
  start = 0;

  private stepMs() {
    return 60000 / this.song!.bpm / (this.song!.bar === 8 ? 2 : 3);
  }

  /** Starts `song` from the top, with whoever is already playing. */
  play(song: Song) {
    this.song = song;
    this.next = 0;
    this.start = performance.now() + 70;
    this.mix.level = 1;
    if (this.timer === undefined) this.timer = window.setInterval(() => this.tick(), TICK);
    this.tick();
  }

  join(id: BuddyId) {
    this.players.add(id);
    this.calls.push(id);
  }

  leave(id: BuddyId) {
    this.players.delete(id);
    this.calls = this.calls.filter((c) => c !== id);
    if (!this.players.size) this.stop();
  }

  /** A little bell that fits whatever is being played; higher for a higher `n`. */
  bell(n: number) {
    if (this.timer !== undefined) {
      if (this.bells.length < 2) this.bells.push(n);
      return;
    }
    const open = this.mix.open();
    if (open) this.ring(open.ctx, open.out, this.mix.time(performance.now()), n, chordNotes(this.song?.chords[0] ?? 'C'));
  }

  stop() {
    window.clearInterval(this.timer);
    this.timer = undefined;
    this.players.clear();
    this.calls = [];
    this.bells = [];
    this.mix.close();
  }

  load() {
    sfx.loadSounds(Object.keys(CALL) as BuddyId[]);
  }

  private tick() {
    const now = performance.now();
    const ms = this.stepMs();
    // After a pause (another tab, a sleeping phone), carry on where the beat would be by now.
    this.next = Math.max(this.next, Math.ceil((now - this.start) / ms));
    const open = document.hidden ? null : this.mix.open();
    while (this.start + this.next * ms < now + AHEAD) {
      if (open) this.playStep(open.ctx, open.out, this.next, this.mix.time(this.start + this.next * ms), ms / 1000);
      this.next++;
    }
    if (!open) this.calls = [];
  }

  private ring(ctx: AudioContext, out: AudioNode, at: number, n: number, chord: number[]) {
    const f = hz(chord[n % 3] + 24 + 12 * Math.floor(n / 3));
    tone(ctx, out, at, f, { gain: 0.09, length: 0.9 });
    tone(ctx, out, at, f * 2.76, { gain: 0.02, length: 0.35 });
  }

  private call(ctx: AudioContext, out: AudioNode, id: BuddyId, at: number, gain = 1) {
    const [from, length, loudness] = CALL[id];
    void sfx.recording(id).then((buffer) => {
      // Too late to be on the beat: better not at all.
      if (!buffer || at < ctx.currentTime - 0.02 || !this.players.has(id)) return;
      const src = ctx.createBufferSource();
      const amp = ctx.createGain();
      src.buffer = buffer;
      amp.gain.setValueAtTime(loudness * gain, at);
      amp.gain.setValueAtTime(loudness * gain, at + length * 0.8);
      amp.gain.linearRampToValueAtTime(0, at + length);
      src.connect(amp).connect(out);
      src.start(at, from, length);
    });
  }

  private playStep(ctx: AudioContext, out: AudioNode, step: number, at: number, len: number) {
    const song = this.song!;
    const s = step % song.steps;
    const inBar = s % song.bar;
    const bar = Math.floor(s / song.bar);
    const half = song.bar / 2;
    const chordNo = Math.floor(s / half);
    const chord = chordNotes(song.chords[chordNo]);
    // Boom-chick, or boom-and-chick-and when it sways: drums answer on the other beat, the piano just before the next.
    const boom = song.bar === 8 ? inBar % 4 === 0 : inBar === 0;
    const chick = song.bar === 8 ? inBar % 4 === 2 : inBar === 3;
    const light = song.bar === 8 ? inBar % 2 === 1 : inBar % 3 !== 0;
    const note = song.tune.find((n) => n.step === s);
    const has = (id: BuddyId) => this.players.has(id);

    if (has('dog')) {
      if (boom) tone(ctx, out, at, 62, { gain: 0.42, length: 0.22, slideFrom: 2.6 });
      if (chick) {
        hiss(ctx, out, at, 1500, 0.13, 0.13);
        tone(ctx, out, at, 190, { type: 'triangle', gain: 0.12, length: 0.1 });
      }
      hiss(ctx, out, at, 7500, 0.04, light ? 0.03 : 0.05);
      // A roll into every fourth bar.
      if (bar % 4 === 3 && inBar >= song.bar - 2) for (const d of [0, 0.5]) hiss(ctx, out, at + d * len, 1800, 0.08, 0.1);
    }
    if (has('cow') && inBar % half === 0) {
      const f = hz(chord[inBar === half && song.chords[chordNo - 1] === song.chords[chordNo] ? 2 : 0] - 12);
      tone(ctx, out, at, f, { type: 'triangle', gain: 0.32, length: len * 3.4 });
      // An octave up, so small phone speakers carry it too.
      tone(ctx, out, at, f * 2, { type: 'triangle', gain: 0.12, length: len * 2 });
    }
    if (has('cat') && inBar % half === 2) {
      for (const n of chord) {
        tone(ctx, out, at, hz(n + 12), { type: 'triangle', gain: 0.075, length: len * 2.2 });
        tone(ctx, out, at, hz(n + 24), { gain: 0.02, length: len });
      }
    }
    if (has('duck')) {
      hiss(ctx, out, at, 5200, 0.07, light ? 0.09 : 0.05, 'bandpass');
      if (bar % 2 === 1 && inBar >= song.bar - 2) this.call(ctx, out, 'duck', at, 0.6);
    }
    if (note && has('owl')) {
      const f = hz(note.midi + 12);
      const length = len * note.length * 0.94;
      tone(ctx, out, at, f, { gain: 0.15, attack: 0.03, length, held: true, slideFrom: 0.95, wobble: note.length > 2 ? 0.008 : 0.003 });
      tone(ctx, out, at, f * 2, { gain: 0.022, attack: 0.03, length, held: true });
      hiss(ctx, out, at, f * 2, 0.09, 0.025, 'bandpass');
    }
    if (note && has('elephant')) {
      // The nearest note of the chord under the tune.
      const under = [24, 12, 0].flatMap((up) => chord.map((n) => n + up)).filter((n) => n < note.midi - 2);
      tone(ctx, out, at, hz(Math.max(...under)), {
        type: 'sawtooth',
        gain: 0.075,
        attack: 0.025,
        length: len * note.length * 0.8,
        held: true,
        slideFrom: 0.93,
        lowpass: 1500,
      });
    }

    this.bells.splice(0).forEach((n, i) => this.ring(ctx, out, at + i * len * 0.5, n, chord));
    for (const id of this.calls.splice(0)) this.call(ctx, out, id, at);
  }
}

export const band = new Band();

/** Brahms' Lullaby, six eighths to a bar, starting with the two that lead into it. */
const LULLABY = readTune(
  'E4 E4 | G4*3 E4 E4*2 | G4*4 E4 G4 | C5*2 B4*3 A4 | A4*2 G4*2 D4 E4 | F4*2 D4*2 D4 E4 | F4*4 D4 F4 | B4 A4 G4*2 B4*2 | C5*4 C4 C4 | C5*4 A4 F4 | G4*4 E4 C4 | F4*2 G4*2 A4*2 | G4*4 C4 C4 | C5*4 A4 F4 | G4*4 E4 C4 | F4*2 E4*2 D4*2 | C4*4',
);
const LULLABY_CHORDS = 'C C C C G G G C F C F C F C G C'.split(' ') as Parameters<typeof chordNotes>[0][];

/** A music box that runs down: slower and softer with every friend tucked in. */
class Lullaby {
  private mix = new Mix();
  private timer: number | undefined;
  private step = 0;
  private at = 0;
  /** 0 wide awake, 1 nearly asleep. */
  private sleepy = 0;

  play() {
    if (this.timer !== undefined) return;
    this.step = 0;
    this.sleepy = 0;
    this.at = performance.now() + 300;
    this.mix.level = 1;
    this.timer = window.setInterval(() => this.tick(), TICK);
  }

  calm(sleepy: number) {
    this.sleepy = sleepy;
    this.mix.fade(1 - sleepy * 0.5, 2);
  }

  /** Dies away over `seconds`, then stops. */
  drift(seconds: number) {
    this.mix.fade(0, seconds);
    const timer = this.timer;
    window.setTimeout(() => {
      if (this.timer === timer) this.stop();
    }, seconds * 1000);
  }

  stop() {
    window.clearInterval(this.timer);
    this.timer = undefined;
    this.mix.close();
  }

  private tick() {
    const now = performance.now();
    if (this.at < now - 200) this.at = now + 50;
    const open = document.hidden ? null : this.mix.open();
    const ms = 300 + 230 * this.sleepy;
    while (this.at < now + AHEAD) {
      if (open) this.playStep(open.ctx, open.out, this.step, this.mix.time(this.at), ms / 1000);
      this.step = (this.step + 1) % LULLABY.steps;
      this.at += ms;
    }
  }

  private playStep(ctx: AudioContext, out: AudioNode, step: number, at: number, len: number) {
    const note = LULLABY.notes.find((n) => n.step === step);
    if (note) {
      const f = hz(note.midi + 12);
      tone(ctx, out, at, f, { gain: 0.085, length: len * note.length + 0.9 });
      tone(ctx, out, at, f * 3.01, { gain: 0.012, length: 0.4 });
    }
    // The lead-in has nothing under it.
    const s = step - 2;
    if (s >= 0 && s % 2 === 0) {
      const chord = chordNotes(LULLABY_CHORDS[Math.floor(s / 6)]);
      tone(ctx, out, at, hz(chord[[0, 2, 1][(s % 6) / 2]] + (s % 6 ? 12 : 0)), { gain: 0.05, attack: 0.02, length: len * 4 });
    }
  }
}

export const lullaby = new Lullaby();
