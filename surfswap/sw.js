// SurfSwap PWA : pages toujours prises sur le réseau (secours hors ligne), fichiers statiques en cache.
const C = "surfswap-v3";
const STATIC = ["./", "assets/app.css?v=13", "assets/api.js?v=2", "assets/logo.svg", "assets/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(STATIC)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).catch(() => caches.match("./"))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
