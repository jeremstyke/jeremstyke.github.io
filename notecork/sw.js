// NoteCork : service worker (installation comme une appli, accueil disponible hors ligne).
// Les pages passent d'abord par le réseau (toujours à jour), le cache ne sert que sans connexion.
// Les appels au serveur (Supabase) et les fichiers des murs ne sont jamais mis en cache ici.
const V = "nc-v1";
const BASE = new URL("./", self.location).href;
const COQUILLE = ["", "fr/", "board/", "fr/board/", "assets/app.css", "assets/board.js", "assets/icons/icon-192.png", "assets/icons/icon-512.png"].map((p) => BASE + p);
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(BASE)) return;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok && res.type === "basic") { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === "navigate" ? caches.match(BASE) : Response.error()))));
});
