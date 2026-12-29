/* Oyla : fonctionne hors ligne, et reçoit les notifications de la messagerie. */
var C = "vtt-46";
var FILES = ["./", "index.html", "app.css?v=38", "app.js?v=35", "cv.js?v=3", "langue.js?v=2", "outils.js?v=3", "qrpro.js?v=1", "sync.js?v=2", "chat.js?v=18", "installer.js?v=4", "manifest.webmanifest", "icon-192.png", "icon-512.png", "logo-96.png", "favicon-32.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); if (r.ok) caches.open(C).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match("index.html"); }); }));
});
/* notifications : pas d'alerte si la conversation est déjà ouverte à l'écran (sauf sur iPhone, qui exige d'en montrer une) */
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = { titre: "Oyla", corps: e.data ? e.data.text() : "" }; }
  var ios = /iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent) && !/Chrome|Firefox|Edg/.test(self.navigator.userAgent);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    var vu = cs.filter(function (c) { return c.visibilityState === "visible"; });
    vu.forEach(function (c) { c.postMessage({ vtt: "push", salon: d.salon, titre: d.titre, corps: d.corps }); });
    if (vu.length && !ios) return;
    return self.registration.showNotification(d.titre || "Oyla", { body: d.corps || "Nouveau message", icon: "icon-192.png", badge: "favicon-32.png", tag: d.salon || "vtt", renotify: true, data: { salon: d.salon } });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var salon = (e.notification.data || {}).salon, url = new URL(salon ? "./#s=" + salon : "./#messages", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) { cs[i].postMessage({ vtt: "ouvre", salon: salon }); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
