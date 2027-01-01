/** Small wrappers around localStorage that never throw (private mode, blocked storage). */

export function loadJSON<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the app still works for this visit */
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/**
 * The app used to have another name, and saved everything under it. Moves what an earlier version
 * left on this device to today's names, so nobody has to set their children up again.
 */
export function adoptOldNames(store?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): void {
  try {
    const s = store ?? window.localStorage;
    for (const what of ['family.v1', 'profile.v1', 'settings.v1']) {
      const before = `little-keys.${what}`;
      const now = `planet-of-tots.${what}`;
      const value = s.getItem(before);
      if (value === null) continue;
      if (s.getItem(now) === null) s.setItem(now, value);
      // Only forget the old copy once there is a new one.
      if (s.getItem(now) !== null) s.removeItem(before);
    }
  } catch {
    /* storage unavailable or full: the old copy stays for next time */
  }
}
