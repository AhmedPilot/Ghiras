/* Ghiras service worker. The precache list is injected at build time by scripts/build/postbuild.ts. */
const VERSION = "__GHIRAS_VERSION__";
const PRECACHE = self.__GHIRAS_PRECACHE || [];
const CACHE = `ghiras-${VERSION}`;
const OFFLINE_URL = "/offline/";
const MUSHAF_CACHE = "mushaf-pages-v2";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Add in small batches so one failing file does not abort the whole install.
      for (let i = 0; i < PRECACHE.length; i += 20) {
        await Promise.all(PRECACHE.slice(i, i + 20).map((url) => cache.add(url).catch(() => undefined)));
      }
      await cache.add(OFFLINE_URL).catch(() => undefined);
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Old app caches, and Mushaf page caches from an earlier Mushaf (page names were reused).
      await Promise.all(keys.filter((k) => (k.startsWith("ghiras-") && k !== CACHE) || (k.startsWith("mushaf-pages-") && k !== MUSHAF_CACHE)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (!isSameOrigin(url)) return;

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          if (fresh.ok) {
            const cache = await caches.open(CACHE);
            cache.put(url.pathname, fresh.clone()).catch(() => undefined);
          }
          return fresh;
        } catch {
          const cache = await caches.open(CACHE);
          const path = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
          return (
            (await cache.match(path)) ||
            (await cache.match(url.pathname)) ||
            (await cache.match(OFFLINE_URL)) ||
            new Response("غير متصل", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })
          );
        }
      })(),
    );
    return;
  }

  // Mushaf pages never change: cache first in their own cache, kept across deploys.
  if (url.pathname.startsWith("/mushaf/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(MUSHAF_CACHE);
        const cached = await cache.match(url.pathname);
        if (cached) return cached;
        const res = await fetch(url.href, { credentials: "same-origin" });
        if (res.ok) cache.put(url.pathname, res.clone()).catch(() => undefined);
        return res;
      })(),
    );
    return;
  }

  // Hashed build assets and fonts never change: cache first. Everything else: stale-while-revalidate.
  const immutable = url.pathname.startsWith("/_next/static/") || /\.(woff2?|png|svg)$/.test(url.pathname);
  event.respondWith(
    (async () => {
      let cached;
      try {
        const cache = await caches.open(CACHE);
        cached = await cache.match(req, { ignoreSearch: !immutable });
        if (cached && immutable) return cached;
        // Fetch by URL so the page's conditional headers are not forwarded: a 304 answered
        // from a service worker is treated as a network error by Firefox.
        const res = await fetch(url.href, { credentials: "same-origin" }).catch(() => undefined);
        if (res && res.ok) {
          cache.put(req, res.clone()).catch(() => undefined);
          return res;
        }
        return cached || res || new Response("", { status: 504 });
      } catch {
        return cached || fetch(req);
      }
    })(),
  );
});
