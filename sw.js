// Keeps the site on the visitor's device. A page seen before opens from here at once, and a
// newer copy is fetched in the background. Each published build has its own cache, so a page
// always gets the scripts and pictures it was made with.
// scripts/optimize.mjs fills in the build and the list, and registers this file. When a new
// build arrives, a page nobody has touched yet reloads itself once. Local copies don't use this.
const build = "dev";
const name = "mb-" + build;
const first = [];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      // "no-cache" checks with the server, in case the browser still holds the previous build.
      const list = navigator.connection?.saveData ? ["./"] : first;
      await cache.addAll(list.map((address) => new Request(address, { cache: "no-cache" })));
    })(),
  );
});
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
  const saved = await cache.match(event.request, { ignoreSearch: true });
  const fresh = (async () => {
    const response = (await event.preloadResponse) || (await fetch(event.request));
    if (response.ok) await cache.put(event.request, response.clone());
    return response;
  })();
  if (saved) {
    event.waitUntil(fresh.catch(() => {}));
    return saved;
  }
  try {
    return await fresh;
  } catch (error) {
    const home = await cache.match("./");
    if (home) return home;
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
