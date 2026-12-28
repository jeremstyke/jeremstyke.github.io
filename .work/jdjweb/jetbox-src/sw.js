// 22 déc 2026 (Jeremy) : appli Android en PWA (manifest.webmanifest). Ce service worker ne garde aucune copie du site
// (il efface les anciennes) et ne sert plus qu'aux alertes par notification.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))).then(() => self.clients.claim())); });

// alertes : le serveur envoie un simple signal, on va chercher le texte des nouveaux e-mails
const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/tmail";
self.addEventListener("push", (e) => {
  e.waitUntil(self.registration.pushManager.getSubscription().then((s) => s ? fetch(API + "/push/peek", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: s.endpoint }) }).then((r) => r.json()) : { notes: [] })
    .catch(() => ({ notes: [] }))
    .then((j) => {
      const notes = (j && j.notes) || [];
      const fr = self.location.hostname !== "jetboxmail.com";
      if (!notes.length) notes.push({ t: fr ? "Nouvel e-mail reçu" : "New email received", b: fr ? "Ouvrez votre boîte pour le lire." : "Open your inbox to read it.", a: "" });
      return Promise.all(notes.slice(-3).map((n, i) => self.registration.showNotification(n.t, { body: n.b, icon: "/icon-192.png", badge: "/icon-192.png", tag: "mail-" + (n.a || "x") + "-" + Date.now() + i, data: { url: "/" + (n.a ? "?a=" + encodeURIComponent(n.a) : "") } })));
    }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if ("focus" in w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
