import { sfx } from './sfx';

/** Lines that somebody in the family has recorded. They stay on this device, in IndexedDB. */

export type FamilySlot = 'hello' | 'praise' | 'last' | 'night';

export interface Clip {
  samples: Float32Array;
  rate: number;
}

/** Long enough for a sentence. */
export const MAX_S = 6;

const DB = 'planet-of-tots';
const STORE = 'voices';

const keyOf = (child: string, slot: FamilySlot) => `${child}:${slot}`;
export const seconds = (clip: Clip) => clip.samples.length / clip.rate;

/** Cuts the silence off both ends and evens out the loudness. Null when nobody said anything. */
export function tidy(samples: Float32Array, rate: number): Clip | null {
  const size = Math.max(1, Math.round(rate * 0.02));
  const loud: number[] = [];
  for (let at = 0; at < samples.length; at += size) {
    let sum = 0;
    const end = Math.min(samples.length, at + size);
    for (let i = at; i < end; i++) sum += samples[i] * samples[i];
    loud.push(Math.sqrt(sum / (end - at)));
  }
  const top = loud.reduce((a, b) => Math.max(a, b), 0);
  if (top < 0.004) return null;
  const floor = Math.max(0.003, top * 0.1);
  const voiced = loud.filter((l) => l > floor);
  // A click or a bump isn't a voice.
  if (voiced.length * 0.02 < 0.2) return null;
  const from = Math.max(0, loud.findIndex((l) => l > floor) * size - Math.round(rate * 0.08));
  let last = loud.length - 1;
  while (loud[last] <= floor) last--;
  const to = Math.min(samples.length, (last + 1) * size + Math.round(rate * 0.18));
  const out = samples.slice(from, to);

  const level = Math.sqrt(voiced.reduce((a, l) => a + l * l, 0) / voiced.length);
  const peak = out.reduce((a, s) => Math.max(a, Math.abs(s)), 0);
  const gain = Math.min(0.16 / level, 0.95 / peak, 14);
  const fade = Math.min(Math.round(rate * 0.015), out.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] *= gain * Math.min(1, i / fade, (out.length - 1 - i) / fade);
  return { samples: out, rate };
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function change(edit: (store: IDBObjectStore) => void): Promise<void> {
  const db = await open();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      edit(tx.objectStore(STORE));
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

class FamilyVoice {
  /** Whoever is playing now. */
  child: string | null = null;
  private clips = new Map<string, Clip>();
  private listeners = new Set<() => void>();
  private source: AudioBufferSourceNode | null = null;
  private loading: Promise<void> | null = null;

  /** Reads every recording into memory, so one can start the moment it is needed. */
  load(): Promise<void> {
    return (this.loading ??= this.read());
  }

  private async read() {
    try {
      const db = await open();
      const store = db.transaction(STORE).objectStore(STORE);
      await new Promise<void>((resolve, reject) => {
        const req = store.openCursor();
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const at = req.result;
          if (!at) return resolve();
          // One recorded since the app opened is newer.
          if (!this.clips.has(String(at.key))) this.clips.set(String(at.key), at.value as Clip);
          at.continue();
        };
      });
      db.close();
      this.changed();
    } catch {
      /* no storage (a private window): the usual voice says everything */
    }
  }

  get(slot: FamilySlot, child = this.child): Clip | null {
    return (child && this.clips.get(keyOf(child, slot))) || null;
  }

  /** Rejects when the device wouldn't keep it. */
  async save(child: string, slot: FamilySlot, clip: Clip): Promise<void> {
    await change((s) => s.put(clip, keyOf(child, slot)));
    this.clips.set(keyOf(child, slot), clip);
    this.changed();
    // Asks the browser not to clear them out when it is short of space.
    void navigator.storage?.persist?.().catch(() => {});
  }

  async remove(child: string, slot: FamilySlot): Promise<void> {
    await change((s) => s.delete(keyOf(child, slot)));
    this.clips.delete(keyOf(child, slot));
    this.changed();
  }

  /** Everything recorded for a child who has been deleted. */
  async forget(child: string): Promise<void> {
    const keys = [...this.clips.keys()].filter((k) => k.startsWith(`${child}:`));
    keys.forEach((k) => this.clips.delete(k));
    this.changed();
    try {
      await change((s) => keys.forEach((k) => s.delete(k)));
    } catch {
      /* nothing was stored */
    }
  }

  /** Plays one over anything already playing. `onEnd` isn't called if it is stopped. */
  play(clip: Clip, onEnd: () => void) {
    this.stop();
    const ctx = sfx.context();
    if (!ctx) {
      onEnd();
      return;
    }
    const buffer = ctx.createBuffer(1, clip.samples.length, clip.rate);
    buffer.getChannelData(0).set(clip.samples);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => {
      if (this.source === source) this.source = null;
      onEnd();
    };
    this.source = source;
    source.start();
  }

  stop() {
    if (!this.source) return;
    this.source.onended = null;
    this.source.stop();
    this.source = null;
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private changed() {
    this.listeners.forEach((fn) => fn());
  }
}

export const familyVoice = new FamilyVoice();
