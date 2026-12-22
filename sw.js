/* ==========================================================================
   Mihono Bourbon — Service Worker Offline Cache (MB-19890425)
   Relative-path precaching for GitHub Pages subpath compatibility
   ========================================================================== */

'use strict';

const CACHE_PREFIX = 'mb-archive-';
const CACHE_NAME = `${CACHE_PREFIX}v10`;

const CORE_SHELL_ASSETS = [
  './',
  './index.html',
  './dossier.html',
  './aptitudes.html',
  './training.html',
  './legend.html',
  './rivalry.html',
  './archive.html',
  './lab.html',
  './manifest.json',
  './assets/bourbon.svg',
  './assets/fonts/manrope-variable-latin.woff2',
  './assets/fonts/barlow-condensed-700-latin.woff2',
  './assets/fonts/dm-mono-400-latin.woff2',
  './dist/core.min.css?v=3',
  './dist/deferred.min.css?v=2',
  './dist/core.min.js?v=4',
  './dist/page-home.min.css?v=2',
  './dist/page-home.min.js?v=2'
];

const STATIC_ASSET_EXT_RE = /\.(?:svg|png|jpe?g|webp|gif|avif|ico|woff2?|ttf|otf)$/i;
const ASSET_PATH_RE = /(?:^|\/)assets\//i;
const CODE_EXT_RE = /\.(?:css|js|mjs|json)$/i;
const DOC_EXT_RE = /\.html?$/i;

/**
 * Resiliently precache core shell assets one-by-one so a single transient
 * failure never aborts installation.
 */
async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(
    CORE_SHELL_ASSETS.map(async (assetUrl) => {
      try {
        const req = new Request(assetUrl, { cache: 'reload' });
        const res = await fetch(req);
        if (res && res.ok) {
          await cache.put(assetUrl, res);
        }
      } catch (_) {
        // Ignore individual asset failures during install
      }
    })
  );
}

/**
 * Remove stale mb-archive-* caches from previous versions.
 */
async function cleanupOldCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key))
  );
}

/**
 * Determine if a same-origin GET request targets an immutable media/font asset.
 */
function isStaticMediaOrFont(request, url) {
  return (
    request.destination === 'image' ||
    request.destination === 'font' ||
    STATIC_ASSET_EXT_RE.test(url.pathname) ||
    (ASSET_PATH_RE.test(url.pathname) && !CODE_EXT_RE.test(url.pathname))
  );
}

/**
 * Determine if a same-origin GET request targets HTML document navigation.
 */
function isDocumentRequest(request, url) {
  return (
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    url.pathname.endsWith('/') ||
    DOC_EXT_RE.test(url.pathname)
  );
}

/**
 * Determine if a same-origin GET request targets CSS, JS, or JSON.
 */
function isCodeAsset(request, url) {
  return (
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'manifest' ||
    CODE_EXT_RE.test(url.pathname)
  );
}

/**
 * Match a request in cache, preferring an exact URL match and falling back
 * to ignoring cache-busting query strings (e.g. ?v=6) so precached shell
 * assets satisfy versioned requests offline.
 */
async function matchCache(cache, request) {
  return (
    (await cache.match(request)) ||
    (await cache.match(request, { ignoreSearch: true }))
  );
}

/**
 * Cache-first with network fallback & background cache fill.
 */
async function cacheFirst(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const exactCached = await cache.match(request);
  if (exactCached) {
    return exactCached;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      const clone = networkResponse.clone();
      event.waitUntil(cache.put(request, clone).catch(() => {}));
    }
    return networkResponse;
  } catch (err) {
    const fallbackCached = await cache.match(request, { ignoreSearch: true });
    if (fallbackCached) {
      return fallbackCached;
    }
    throw err;
  }
}

/**
 * Stale-while-revalidate for CSS/JS/JSON: instant cache response when
 * exact versioned URL is cached, while refreshing in the background.
 */
async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const exactCached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.ok) {
        cache.put(request, networkResponse.clone()).catch(() => {});
      }
      return networkResponse;
    })
    .catch(() => null);

  if (exactCached) {
    event.waitUntil(networkPromise);
    return exactCached;
  }

  const networkResponse = await networkPromise;
  if (networkResponse) {
    return networkResponse;
  }

  const fallbackCached = await cache.match(request, { ignoreSearch: true });
  if (fallbackCached) {
    return fallbackCached;
  }

  return new Response('Offline — cached archive unavailable for this resource.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

/**
 * Network-first with cache fallback (fresh deployments appear immediately
 * when online, while still serving cached shell offline).
 */
async function networkFirst(request, event) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      const clone = networkResponse.clone();
      event.waitUntil(cache.put(request, clone).catch(() => {}));
    }
    return networkResponse;
  } catch (_) {
    const cached = await matchCache(cache, request);
    if (cached) {
      return cached;
    }

    if (request.mode === 'navigate') {
      const indexFallback =
        (await cache.match('./index.html')) || (await cache.match('./'));
      if (indexFallback) {
        return indexFallback;
      }
    }

    return new Response('Offline — cached archive unavailable for this resource.', {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    cleanupOldCaches().then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (isStaticMediaOrFont(request, url)) {
    event.respondWith(cacheFirst(request, event));
    return;
  }

  if (isDocumentRequest(request, url)) {
    event.respondWith(networkFirst(request, event));
    return;
  }

  if (isCodeAsset(request, url)) {
    event.respondWith(staleWhileRevalidate(request, event));
    return;
  }

  event.respondWith(networkFirst(request, event));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
