// NoteCork : quand on ouvre un lien de mur sur Android, proposer l'appli (PWA) ou le site. Choix demandé une fois, puis retenu.
// iPhone : rien tant que l'appli iOS n'existe pas. Ordinateur : rien.
(() => {
  const ua = navigator.userAgent;
  if (!/Android/i.test(ua)) return;
  if (matchMedia("(display-mode: standalone)").matches) return; // déjà dans l'appli
  const id = location.hash.replace(/^#/, "");
  if (!id) return;
  const EN = document.documentElement.lang !== "fr";
  const T = window.NC_I18N?.ouvrir || (EN
    ? { q: "Open this board in", app: "The NoteCork app", inst: "Install the NoteCork app", site: "The website", note: "Your choice is kept on this phone." }
    : { q: "Ouvrir ce mur dans", app: "L'appli NoteCork", inst: "Installer l'appli NoteCork", site: "Le site", note: "Votre choix est gardé sur ce téléphone." });
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const choix = get("nc_ouvrir");
  if (choix === "site") return;
  let essai = 0;
  try { essai = +sessionStorage.getItem("nc_ouvrir_essai") || 0; } catch {}
  const recent = Date.now() - essai < 15000; // on revient d'un essai raté : on reste sur le site
  function ouvrirAppli() {
    try { sessionStorage.setItem("nc_ouvrir_essai", String(Date.now())); } catch {}
    const cible = location.host + (location.pathname.replace(/^\/jdjweb\/notecork(?=\/)/, '') || '/') + "?m=" + encodeURIComponent(id);
    location.href = "intent://" + cible + "#Intent;scheme=https;S.browser_fallback_url=" + encodeURIComponent(location.href) + ";end";
  }
  function fiche(installer, ev) {
    const d = document.createElement("div");
    d.className = "nc-ouvrir";
    d.innerHTML = `<div class="nc-ouvrir-b" role="dialog" aria-modal="true" aria-label="${T.q}"><p>${T.q}</p>
<button type="button" data-c="app">${installer ? T.inst : T.app}</button>
<button type="button" data-c="site">${T.site}</button><small>${T.note}</small></div>`;
    d.addEventListener("click", async e => {
      const b = e.target.closest("button");
      if (!b) return;
      d.remove();
      window.NCSTAT?.("lien_choix", b.dataset.c); if (b.dataset.c === "site") { set("nc_ouvrir", "site"); return; }
      set("nc_ouvrir", "app");
      if (installer && ev) { ev.prompt(); await ev.userChoice.catch(() => 0); }
      else ouvrirAppli();
    });
    document.body.appendChild(d);
  }
  const css = document.createElement("style");
  css.textContent = `.nc-ouvrir{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
.nc-ouvrir-b{background:#fff;color:#1d2b26;width:100%;max-width:480px;border-radius:16px 16px 0 0;padding:18px 18px 22px;font:16px/1.4 system-ui,sans-serif}
.nc-ouvrir-b p{margin:0 0 12px;font-weight:600}
.nc-ouvrir-b button{display:block;width:100%;margin:8px 0;padding:13px;border-radius:10px;border:1px solid #2f5d50;font:inherit;font-weight:600;background:#fff;color:#2f5d50}
.nc-ouvrir-b button[data-c=app]{background:#2f5d50;color:#fff}
.nc-ouvrir-b small{display:block;margin-top:6px;color:#5b6b65}`;
  document.head.appendChild(css);
  const go = async () => {
    let installee = false;
    try { installee = !!(navigator.getInstalledRelatedApps && (await navigator.getInstalledRelatedApps()).length); } catch {}
    if (installee) {
      if (choix === "app") { if (!recent) ouvrirAppli(); return; }
      if (!recent) fiche(false);
      return;
    }
    // Appli pas installée : on propose de l'installer si Chrome le permet
    if (choix) return;
    addEventListener("beforeinstallprompt", e => { e.preventDefault(); fiche(true, e); }, { once: true });
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
})();
