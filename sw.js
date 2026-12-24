// Keeps pictures, fonts and scripts on the visitor's device, so later visits hardly use the network.
// Pages always come from the network first and are only taken from the cache when offline.
// scripts/optimize.mjs fills in the build and registers this file; local copies don't use it.
const build = "dev";
const name = "mb-" + build;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Every build starts clean. This also clears the "mb-archive-" caches of the old site.
      for (const key of await caches.keys()) if (key.startsWith("mb-") && key !== name) await caches.delete(key);
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

async function page(event) {
  const cache = await caches.open(name);
  try {
    const response = (await event.preloadResponse) || (await fetch(event.request));
    if (response.ok) event.waitUntil(cache.put(event.request, response.clone()));
    return response;
  } catch (error) {
    const saved = (await cache.match(event.request, { ignoreSearch: true })) || (await cache.match("./"));
    if (saved) return saved;
    throw error;
  }
}

async function file(event) {
  const cache = await caches.open(name);
  const saved = await cache.match(event.request);
  if (saved) return saved;
  // Skip the browser's own cache, which may still hold the previous build's copy.
  const response = await fetch(event.request, { cache: "no-cache" });
  if (response.status === 200) event.waitUntil(cache.put(event.request, response.clone()));
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.mode === "navigate" ? page(event) : file(event));
});
