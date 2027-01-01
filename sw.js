/* Static PWA shell. The chess engine is embedded in index.html. */
const CACHE_NAME = "analizador-ajedrez-shell-v8";
const APP_SHELL = ["./", "./index.html", "./manifest.webmanifest", "./cloud-app.js", "./cloud-app.css", "./supabase-config.js", "./i18n.js", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // APIs and third-party assets are never cached here.
  if (url.pathname.endsWith('/supabase-config.js') || url.pathname === '/supabase-config.js') {
    event.respondWith(fetch(new Request(request, { cache: 'no-store' })));
    return; // Always read the current deployment configuration, never a stale cached key.
  }
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy)); return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match("./index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
