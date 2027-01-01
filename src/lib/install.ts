/** Putting Planet of Tots on the home screen, and keeping it there for when there is no internet. */

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type InstallWay =
  /** Opened from the home screen already. */
  | 'installed'
  /** The browser lets us offer a button. */
  | 'button'
  /** iPhone and iPad: only Safari's Share menu can do it. */
  | 'share'
  /** Somewhere in the browser's own menu, if at all. */
  | 'menu';

let prompt: InstallPrompt | null = null;
let installed = false;
let offlineReady = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

export function onInstallChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

export function installWay(): InstallWay {
  if (installed || isStandalone()) return 'installed';
  if (prompt) return 'button';
  return isApple() ? 'share' : 'menu';
}

export const worksOffline = () => offlineReady;

export async function install(): Promise<void> {
  const asking = prompt;
  if (!asking) return;
  // Each one can be used only once.
  prompt = null;
  await asking.prompt();
  await asking.userChoice;
  changed();
}

/** Call once, as the app starts. */
export function startInstall(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    // No pop-up over the games: grown-ups find the button in Settings.
    e.preventDefault();
    prompt = e as InstallPrompt;
    changed();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    prompt = null;
    changed();
  });

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
      .then((registration) => {
        // An installed app can stay open for days, so look for a new version when it comes back.
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) registration.update().catch(() => {});
        });
      })
      // No offline copy, but everything still works with internet.
      .catch(() => {});
    void navigator.serviceWorker.ready.then(() => {
      offlineReady = true;
      changed();
    });
  };
  // After the page has loaded, so saving the copy never slows down the first visit.
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);

  // Ask the browser not to clear the children's profiles when space runs low.
  if (isStandalone()) void navigator.storage?.persist?.().catch(() => {});
}
