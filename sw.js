const APP_CACHE = 'f1tree-app-v2';
const RUNTIME_CACHE = 'f1tree-runtime-v2';
const KEEP_CACHES = new Set([APP_CACHE, RUNTIME_CACHE]);

const APP_SHELL = [
  '/',
  '/index.html',
  '/widget.html',
  '/app.js',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/data/base.json',
  '/data/seasons.json',
  '/data/photos.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => !KEEP_CACHES.has(k)).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fb = await cache.match(fallbackUrl);
      if (fb) return fb;
    }
    throw new Error('Offline and not cached');
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const fetchPromise = fetch(request).then(response => {
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => cached);
  return cached || fetchPromise;
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Same-origin requests
  if (url.origin === self.location.origin) {
    // Never cache Vercel Analytics / Insights or API endpoints
    if (url.pathname.startsWith('/_vercel/') || url.pathname.startsWith('/api/')) return;

    // Navigation requests: network-first with /index.html offline fallback
    if (request.mode === 'navigate') {
      event.respondWith(networkFirst(request, APP_CACHE, '/index.html'));
      return;
    }

    // Core app code, widget & manifest: network-first so updates arrive immediately
    if (url.pathname === '/app.js' || url.pathname === '/widget.html' || url.pathname === '/manifest.webmanifest') {
      event.respondWith(networkFirst(request, APP_CACHE));
      return;
    }

    // Data & translations: stale-while-revalidate for instant launch + background updates
    if (url.pathname.startsWith('/data/') || url.pathname.startsWith('/lang/')) {
      event.respondWith(staleWhileRevalidate(request, APP_CACHE));
      return;
    }

    // Icons: cache-first
    if (url.pathname.startsWith('/icons/') || url.pathname === '/favicon.svg') {
      event.respondWith(cacheFirst(request, APP_CACHE));
      return;
    }

    // Local dev photo/team packs if present: cache-first in runtime cache
    if (url.pathname.startsWith('/t/') || url.pathname.startsWith('/p/')) {
      event.respondWith(cacheFirst(request, RUNTIME_CACHE));
      return;
    }

    return;
  }

  // Google Fonts: cache-first for offline typography
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(request, RUNTIME_CACHE));
    return;
  }

  // Jolpica-F1 live API: network-first with cache fallback
  if (url.hostname === 'api.jolpi.ca') {
    event.respondWith(networkFirst(request, RUNTIME_CACHE));
    return;
  }
});

// Web Push notifications
self.addEventListener('push', event => {
  let data = { title: 'Rodokmen týmů F1', body: 'Nová aktualizace F1', url: '/#aktualni-sezona' };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    if (event.data) data.body = event.data.text();
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: data.tag || 'f1tree-push',
      renotify: false,
      data: { url: data.url || '/#aktualni-sezona' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || '/#aktualni-sezona', self.location.origin).href;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
