// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/public/sw.js
// Purpose : The service worker. It does two jobs. PUSH: when the server sends a
//           notification, it shows a fixed, content-free text (decided by
//           sw-push.js); message and group notifications are skipped while a
//           visible app window is open (the app already shows the message), calls
//           and tests are always shown; clicking a notification focuses an open
//           window and tells it which chat to open, or opens a new window.
//           OFFLINE START: only when registered as "/sw.js?cache=1" (production
//           builds; the dev server registers it without caching), it keeps a copy
//           of the app shell - network first for the page and the manifest, cache
//           first for the content-hashed files in /assets/ and the icons - so an
//           installed or already visited app opens without a network and can say
//           "cannot reach the server". It NEVER touches other origins (the API),
//           non-GET requests, or its own script, so no message data or API response
//           is ever cached. Old caches are deleted on activation and the asset
//           cache is trimmed to the newest 80 files.
// =============================================================================
importScripts('/sw-push.js');

const CACHE = 'enoclave-shell-v1';
const CACHING = new URL(self.location.href).searchParams.get('cache') === '1';
const MAX_ASSETS = 80;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })()
  );
});

self.addEventListener('push', (event) => {
  let data = null;
  try {
    data = event.data ? event.data.json() : null;
  } catch (err) {
    data = null;
  }
  const note = self.EnoclavePush.describe(data);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const quiet = note.type === 'message' || note.type === 'group';
      if (quiet && windows.some((w) => w.visibilityState === 'visible')) return;
      await self.registration.showNotification(note.title, {
        body: note.body,
        tag: note.tag,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        requireInteraction: note.urgent,
        renotify: note.urgent,
        data: { url: note.url },
      });
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = self.EnoclavePush.safeUrl(event.notification.data && event.notification.data.url);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const target = windows.find((w) => 'focus' in w);
      if (target) {
        await target.focus();
        target.postMessage({ type: 'open', url });
        return;
      }
      await self.clients.openWindow(url);
    })()
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  const key = request.mode === 'navigate' ? '/' : request;
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(key, response.clone());
    return response;
  } catch (err) {
    return (await cache.match(key)) || Response.error();
  }
}

async function trimAssets(cache) {
  const keys = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith('/assets/'));
  for (const request of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await cache.delete(request);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      trimAssets(cache);
    }
    return response;
  } catch (err) {
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  if (!CACHING) return;
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname === '/sw-push.js') return;
  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/manifest.webmanifest') {
    event.respondWith(networkFirst(request));
  } else if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(cacheFirst(request));
  }
});

// File: client/public/sw.js
// End of file