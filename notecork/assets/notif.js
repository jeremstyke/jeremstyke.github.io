// NoteCork : notifications d'un mur (nouveaux post-it et commentaires), sur Android et ordinateur, et sur iPhone quand l'appli est installée (iOS 16.4 et plus).
(() => {
  const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/notecork";
  const LG = document.documentElement.lang, EN = LG !== "fr";
  const b = document.getElementById("bNotif");
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installe = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (!b || (ios && !installe) || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
  const T = window.NC_I18N?.notif || (EN ? { on: "🔔 Notify me", off: "🔕 Notifications on", refus: "Notifications are blocked for this site. Allow them in your browser settings.", ok: "You will be notified of new sticky notes and comments on this board.", stop: "Notifications turned off for this board.", err: "Notifications could not be turned on." }
    : { on: "🔔 Me prévenir", off: "🔕 Notifications activées", refus: "Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du navigateur.", ok: "Vous serez prévenu des nouveaux post-it et commentaires de ce mur.", stop: "Notifications coupées pour ce mur.", err: "Impossible d'activer les notifications." });
  const id = () => location.hash.replace(/^#/, "").split(".")[0].toLowerCase();
  const api = async (o) => { try { const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }); return await r.json(); } catch { return {}; } };
  const get = () => { try { return JSON.parse(localStorage.getItem("nc_notif")) || {}; } catch { return {}; } };
  const set = (v) => { try { localStorage.setItem("nc_notif", JSON.stringify(v)); } catch {} };
  const dire = (t) => { const x = document.getElementById("toast"); if (!x) return; x.textContent = t; x.hidden = false; clearTimeout(dire.t); dire.t = setTimeout(() => (x.hidden = true), 3500); };
  const b64 = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
  const maj = () => { const on = !!get()[id()] && Notification.permission === "granted"; b.textContent = on ? T.off : T.on; b.setAttribute("aria-pressed", on); };
  navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => { if (s) window.ncEndpoint = s.endpoint; });
  b.hidden = false; maj();
  b.addEventListener("click", async () => {
    const v = get(), w = id();
    if (v[w] && Notification.permission === "granted") {
      const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (s) await api({ action: "push_desabonner", id: w, endpoint: s.endpoint });
      delete v[w]; set(v); maj(); window.NCSTAT?.("notif_off"); return dire(T.stop);
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") return dire(T.refus);
    try {
      const reg = await navigator.serviceWorker.ready;
      let s = await reg.pushManager.getSubscription();
      if (!s) { const { cle } = await api({ action: "push_cle" }); if (!cle) throw 0; s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(cle) }); }
      const j = await api({ action: "push_abonner", id: w, sub: s.toJSON(), lang: LG });
      if (!j.ok) throw 0;
      window.ncEndpoint = s.endpoint; v[w] = 1; set(v); maj(); dire(T.ok); window.NCSTAT?.("notif_on");
    } catch { dire(T.err); }
  });
  addEventListener("hashchange", maj);
})();
