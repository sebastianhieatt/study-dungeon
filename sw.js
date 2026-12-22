// Network first, so a push shows up on the next launch; cached copy when offline or slow.
const CACHE = 'study-dungeon';
const FILES = [
  './', 'index.html', 'style.css', 'game.js', 'sprites.js', 'ui.js', 'manifest.webmanifest',
  'content/cs1.js', 'content/cs2.js', 'content/webdev.js', 'content/design.js', 'content/fluid.js', 'content/build.js',
  'content/cs1-more.js', 'content/cs2-more.js', 'content/webdev-more.js', 'content/design-more.js', 'content/fluid-more.js', 'content/build-more.js',
  'content/cs1-combo.js', 'content/cs2-combo.js', 'content/webdev-combo.js', 'content/design-combo.js', 'content/fluid-combo.js', 'content/build-combo.js',
  'content/cs1-gen.js', 'content/cs2-gen.js', 'content/webdev-gen.js', 'content/design-gen.js', 'content/fluid-gen.js', 'content/build-gen.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const online = fetch(e.request, { cache: 'no-cache' }).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
    }
    return res;
  });
  e.waitUntil(online.catch(() => {}));
  const slow = new Promise((_, no) => setTimeout(no, 3000));
  e.respondWith(Promise.race([online, slow]).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || online));
});
