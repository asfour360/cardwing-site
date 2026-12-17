// Cardwing service worker: makes the site installable and usable offline.
// Only same-origin GET requests are handled. Map tiles, Leaflet, weather and
// other cross-origin requests go straight to the network, untouched.
const VERSION = 'cardwing-v2';
const SHELL = [
  '/', '/fr/', '/airports/', '/fr/airports/', '/pricing/', '/fr/pricing/',
  '/support/', '/fr/help/', '/404.html', '/fr/404.html',
  '/site.css', '/footer.css', '/a11y.js', '/seo.js', '/pwa.js',
  '/manifest.webmanifest', '/manifest-fr.webmanifest',
  '/favicon.svg', '/Cardwing-social-profile.png',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png',
  '/website-assets/fonts/caveat-footer.woff2', '/website-assets/app-store-qr.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      // Cache what we can; one missing file must not stop the install.
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(VERSION);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(event.request);
  const refresh = fetch(event.request).then((response) => {
    if (response.ok) cache.put(event.request, response.clone());
    return response;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Leave audio and video range requests to the browser.
  if (request.headers.has('range')) return;

  // Pages: always try the network so content stays current; fall back offline.
  if (request.mode === 'navigate') {
    const home = url.pathname.startsWith('/fr/') ? '/fr/' : '/';
    event.respondWith(networkFirst(request, home));
    return;
  }
  // Airport and lounge data: network first so it stays fresh, cache when offline.
  if (url.pathname.startsWith('/airports/') && url.pathname.endsWith('.json')) {
    event.respondWith(networkFirst(request));
    return;
  }
  // Everything else on the site (CSS, scripts, images): fast from cache, refreshed in the background.
  event.respondWith(staleWhileRevalidate(event));
});
