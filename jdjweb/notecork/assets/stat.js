// NoteCork : statistiques anonymes, sans cookie (pages vues, créations, ajouts, installations...). Table nc_events.
(() => {
  const URL_ = "https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/nc_events", K = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe";
  let vis = ""; try { vis = localStorage.getItem("nc_vis") || ""; if (!vis) { vis = Math.random().toString(36).slice(2, 12); localStorage.setItem("nc_vis", vis); } } catch {}
  const app = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const dev = app ? "pwa" : /iPad|Tablet/i.test(navigator.userAgent) ? "tablette" : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "pc";
  const q = new URLSearchParams(location.search);
  const src = (q.get("src") || q.get("utm_source") || "").slice(0, 40);
  let ref = ""; try { const r = document.referrer ? new URL(document.referrer).hostname : ""; if (r && r !== location.hostname) ref = r.replace(/^www\./, "").slice(0, 100); } catch {}
  const lang = (document.documentElement.lang || "").slice(0, 5);
  window.NCSTAT = (ev, x) => {
    try {
      fetch(URL_, { method: "POST", keepalive: true, headers: { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ ev: String(ev).slice(0, 30), x: x == null ? null : String(x).slice(0, 80), path: (location.pathname.replace(/^\/jdjweb\/notecork(?=\/)/, '') || '/').slice(0, 200), ref: ref || null, dev, lang, vis, src: src || null }) }).catch(() => {});
    } catch {}
  };
  if (!/localhost|127\.0\.0\.1/.test(location.hostname)) NCSTAT("vue");
  addEventListener("appinstalled", () => NCSTAT("install_ok", dev));
})();
