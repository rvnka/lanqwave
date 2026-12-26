'use strict';

// Lanqwave — Network-first Service Worker with offline cache fallback.
// Always fetches the latest version when online (no need to bump CACHE_NAME).
// Falls back to the cached page on Wi-Fi/hotspots without internet.

const CACHE_NAME = 'lanqwave';
const APP_SHELL = ['./', './index.html'];
const NETWORK_TIMEOUT_MS = 2500;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache =>
        Promise.allSettled(
          APP_SHELL.map(url =>
            fetch(url, { cache: 'no-store' }).then(res => {
              if (res && res.ok) return cache.put(url, res);
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { cache: 'no-store', signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first: get the newest version when online, fall back to cache when offline/slow
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        try {
          const fresh = await fetchWithTimeout(req, NETWORK_TIMEOUT_MS);
          if (fresh && fresh.ok) {
            cache.put(req, fresh.clone());
            cache.put('./index.html', fresh.clone());
            cache.put('./', fresh.clone());
            return fresh;
          }
        } catch {
          // Offline or no-internet Wi-Fi timeout — fall through to cache
        }

        const cached =
          (await cache.match(req, { ignoreSearch: true })) ||
          (await cache.match('./index.html')) ||
          (await cache.match('./'));

        return cached || new Response('Offline — open once while online to cache this app.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
    );
    return;
  }

  // Other same-origin GET requests: network-first with cache fallback
  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      try {
        const fresh = await fetchWithTimeout(req, NETWORK_TIMEOUT_MS);
        if (fresh && fresh.ok) {
          cache.put(req, fresh.clone());
          return fresh;
        }
      } catch {}
      return (await cache.match(req)) || Response.error();
    })
  );
});
