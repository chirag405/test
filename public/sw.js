// Bump this when deploying to ensure old caches are discarded
const CACHE_NAME = "carouselxr-v3"; // Updated version

// Only precache minimal, truly static assets. Do NOT precache "/" (HTML)
const urlsToCache = ["/manifest.json"];

self.addEventListener("install", (event) => {
  // Activate new service worker immediately
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Skip chrome-extension and other non-http(s) schemes
  if (!url.protocol.startsWith("http")) {
    return; // Let browser handle non-http requests
  }

  // Never intercept Next.js build assets; let the network handle them
  if (url.pathname.startsWith("/_next/")) {
    return; // default browser behavior
  }

  // Network-first for navigations to avoid serving stale HTML
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).catch(() => caches.match("/")));
    return;
  }

  // For other requests, basic cache-first fallback
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // Ignore non-OK or opaque responses
        if (
          !response ||
          response.status !== 200 ||
          response.type === "opaque"
        ) {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          // Only cache http(s) requests
          if (event.request.url.startsWith("http")) {
            cache.put(event.request, responseToCache).catch((error) => {
              console.log("Cache put failed:", error);
            });
          }
        });
        return response;
      });
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      // Remove old caches
      caches.keys().then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          })
        )
      ),
      // Take control of uncontrolled pages immediately
      self.clients.claim(),
    ])
  );
});
