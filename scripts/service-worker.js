/**
 * Keeps a copy of the whole app on the device, so it opens without internet.
 * vite.config.ts fills in FILES (path -> a hash of its contents) and saves this as sw.js.
 *
 * The page itself comes from the network when there is one, so a new version shows up straight
 * away; everything else comes from the copy, which is replaced file by file as things change.
 */
const FILES = __FILES__;
const CACHE = 'planet-of-tots';
/** The copy kept under the app's first name. Other sites can share this address, so only this one is cleared. */
const OLD_CACHE = 'little-keys';
/** How long a slow connection may hold up opening the app. */
const PATIENCE_MS = 3000;

const scope = self.registration.scope;
/** Where a file is kept: its address plus its hash, so an old copy is never mistaken for a new one. */
const keyFor = (path) => `${scope}${path}?rev=${FILES[path]}`;

async function saveEverything() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    Object.keys(FILES).map(async (path) => {
      if (await cache.match(keyFor(path))) return;
      const res = await fetch(new URL(path, scope), { cache: 'reload' });
      if (!res.ok) throw new Error(`${path}: ${res.status}`);
      await cache.put(keyFor(path), res);
    }),
  );
}

async function forgetOldFiles() {
  const cache = await caches.open(CACHE);
  const wanted = new Set(Object.keys(FILES).map(keyFor));
  await Promise.all((await cache.keys()).filter((req) => !wanted.has(req.url)).map((req) => cache.delete(req)));
}

const saved = async (path) => (await caches.open(CACHE)).match(keyFor(path));

async function openPage(request) {
  const copy = await saved('index.html');
  if (!copy) return fetch(request);
  // Ask the server every time: the browser may still have a page from before the last update.
  const fresh = fetch(request.url, { cache: 'no-cache' }).then((res) => (res.ok ? res : copy.clone()));
  const waited = new Promise((resolve) => setTimeout(() => resolve(copy.clone()), PATIENCE_MS));
  return Promise.race([fresh, waited]).catch(() => copy);
}

self.addEventListener('install', (event) => {
  event.waitUntil(saveEverything().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([forgetOldFiles(), caches.delete(OLD_CACHE)]).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(scope)) return;
  const path = decodeURIComponent(url.href.slice(scope.length).split(/[?#]/)[0]);
  if (request.mode === 'navigate' && (path === '' || path === 'index.html')) {
    event.respondWith(openPage(request));
  } else if (path in FILES && !request.headers.has('range')) {
    event.respondWith(saved(path).then((copy) => copy ?? fetch(request)));
  }
});
