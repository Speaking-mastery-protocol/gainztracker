// Keeps a copy of the app on the device so it opens with no signal.
// Online, the newest page is fetched first; if that is slow or fails, the saved copy opens.
// Raise the number when the icons, fonts or manifest change.
const CACHE = 'gainztracker-v1';
const SHELL = './';
const FILES = [SHELL, 'manifest.webmanifest', 'fonts/cormorant.woff2', 'fonts/montserrat.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-180.png'];
const url = f => new URL(f, self.registration.scope).href;

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(url(f), { cache: 'reload' }))))
    .then(() => self.skipWaiting())));

// Other apps share this web address, so only this app's old caches are removed.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('gainztracker-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

async function page() {
  const c = await caches.open(CACHE);
  const saved = await c.match(url(SHELL));
  const fresh = fetch(url(SHELL), { cache: 'no-cache' }).then(async r => {
    if (!r.ok || r.redirected) throw new Error('Unexpected answer ' + r.status);
    await c.put(url(SHELL), r.clone());
    return r;
  });
  if (!saved) return fresh;
  fresh.catch(() => {});
  const slow = new Promise(done => setTimeout(() => done(saved.clone()), 2500));
  return Promise.race([fresh, slow]).catch(() => saved);
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const root = new URL(self.registration.scope).pathname;
  if (e.request.mode === 'navigate') {
    if (u.pathname === root || u.pathname === root + 'index.html') e.respondWith(page());
    return;
  }
  if (FILES.slice(1).some(f => url(f) === u.origin + u.pathname))
    e.respondWith(caches.open(CACHE).then(async c => (await c.match(u.origin + u.pathname)) || fetch(e.request)));
});
