import { MAX_S, tidy, type Clip } from './familyVoice';
import { narrator } from './narrator';
import { sfx } from './sfx';

export type RecorderProblem = 'refused' | 'no-mic' | 'unsupported' | 'silent';

/** Records one line from the microphone. Nothing leaves the device. */
export class Recorder {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private meter: AnalyserNode | null = null;
  private timer: number | undefined;
  private unhush: (() => void) | null = null;
  private stopped = false;

  /** Resolves once it is listening. `onDone` gets the finished clip, or what went wrong. */
  async start(onDone: (result: Clip | RecorderProblem) => void): Promise<RecorderProblem | null> {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return 'unsupported';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (e) {
      const name = (e as DOMException).name;
      return name === 'NotFoundError' || name === 'NotReadableError' ? 'no-mic' : 'refused';
    }
    // Closed while the browser was still asking.
    if (this.stopped) {
      this.release();
      return null;
    }
    this.hush();
    const ctx = sfx.context();
    if (!ctx) {
      this.release();
      return 'unsupported';
    }
    this.meter = ctx.createAnalyser();
    this.meter.fftSize = 512;
    ctx.createMediaStreamSource(this.stream).connect(this.meter);

    const parts: Blob[] = [];
    const recorder = new MediaRecorder(this.stream);
    this.recorder = recorder;
    recorder.ondataavailable = (e) => e.data.size && parts.push(e.data);
    recorder.onstop = async () => {
      const cancelled = this.stopped;
      this.release();
      if (cancelled) return;
      try {
        const sound = await ctx.decodeAudioData(await new Blob(parts, { type: recorder.mimeType }).arrayBuffer());
        onDone(tidy(sound.getChannelData(0), sound.sampleRate) ?? 'silent');
      } catch {
        onDone('silent');
      }
    };
    recorder.start();
    this.timer = window.setTimeout(() => this.finish(), MAX_S * 1000);
    return null;
  }

  /** How loud it is right now, 0 to 1. */
  level(): number {
    if (!this.meter) return 0;
    const now = new Uint8Array(this.meter.fftSize);
    this.meter.getByteTimeDomainData(now);
    const loudest = now.reduce((a, v) => Math.max(a, Math.abs(v - 128)), 0);
    return Math.min(1, loudest / 70);
  }

  finish() {
    if (this.recorder?.state === 'recording') this.recorder.stop();
  }

  cancel() {
    this.stopped = true;
    this.finish();
    this.release();
  }

  /** The game behind the settings mustn't end up in the recording. Turning the voice off lets its sentence "finish". */
  private hush() {
    const before = { voice: narrator.enabled, sounds: sfx.enabled };
    narrator.enabled = false;
    sfx.enabled = false;
    this.unhush = () => {
      narrator.enabled = before.voice;
      sfx.enabled = before.sounds;
    };
  }

  private release() {
    window.clearTimeout(this.timer);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.meter = null;
    this.unhush?.();
    this.unhush = null;
  }
}
