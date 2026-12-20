// NoteCork : service worker (installation comme une appli, accueil disponible hors ligne).
// Les pages passent d'abord par le réseau (toujours à jour), le cache ne sert que sans connexion.
// Les appels au serveur (Supabase) et les fichiers des murs ne sont jamais mis en cache ici.
const V = "nc-v3"; // 20 déc 2026 : pages toujours revérifiées (plus de vieille version en cache)
const BASE = new URL("./", self.location).href;
const COQUILLE = ["", "fr/", "board/", "fr/board/", "assets/app.css", "assets/board.js", "assets/icons/icon-192.png", "assets/icons/icon-512.png"].map((p) => BASE + p);
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(BASE)) return;
  e.respondWith(fetch(r, r.mode === "navigate" || /\.(css|js)(\?|$)/.test(r.url) ? { cache: "no-cache" } : {}).then((res) => {
    if (res.ok && res.type === "basic") { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === "navigate" ? caches.match(BASE) : Response.error()))));
});
// Notifications d'un mur (nouveaux post-it et commentaires)
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.titre || "NoteCork", { body: d.corps || "", icon: BASE + "assets/icons/icon-192.png", badge: BASE + "assets/icons/icon-192.png", tag: d.tag || "nc", renotify: true, data: { url: d.url || BASE } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data?.url || BASE;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.split("#")[0] === url.split("#")[0]);
    if (c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
