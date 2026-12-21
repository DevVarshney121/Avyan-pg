// Keep documents fresh. Cache only versioned bundles and the offline fallback.
const cacheName = "avyan-shell-v1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.add("./offline.html"))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).catch(() => caches.match("./offline.html")));
    return;
  }
  if (!u.pathname.includes("/assets/")) return;
  e.respondWith(
    caches.open(cacheName).then(async (c) => {
      const hit = await c.match(r);
      if (hit) return hit;
      const response = await fetch(r);
      if (response.ok)
        try {
          await c.put(r, response.clone());
        } catch {}
      return response;
    }),
  );
});
