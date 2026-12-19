// NoteCork : compte facultatif, connexion par code reçu par e-mail. Sert à retrouver ses murs sur tous ses appareils.
(() => {
  const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/notecork";
  const LG = document.documentElement.lang, EN = LG !== "fr";
  const T = window.NC_I18N?.compte || (EN ? {
    btn: "Find my boards on all my devices", moi: "My account", h: "Find your boards everywhere", p: "Optional. Get a code by email: no password, and your boards follow you on every device.",
    em: "Your email", envoyer: "Get my code", codeP: "Type the 6-digit code sent to %s.", code: "Code", ok: "Sign in", autre: "Use another email",
    bad: "Wrong code. Check the email and try again.", exp: "This code has expired. Ask for a new one.", trop: "Too many codes asked. Try again in an hour.",
    err: "Something went wrong. Please try again.", co: "Signed in as %s. Your boards are saved to your account.", out: "Sign out",
    suppr: "Delete my account", supprQ: "Delete your account? Your boards stay online for people who have the link. Delete them first if you want them gone.",
    supprOk: "Account deleted.", fermer: "Close", envoi: "Sending...", mes: "My boards", aucun: "No boards yet. Pick a template to create one."
  } : {
    btn: "Retrouver mes murs sur tous mes appareils", moi: "Mon compte", h: "Retrouvez vos murs partout", p: "Facultatif. Recevez un code par e-mail : pas de mot de passe, et vos murs vous suivent sur tous vos appareils.",
    em: "Votre e-mail", envoyer: "Recevoir mon code", codeP: "Tapez le code à 6 chiffres envoyé à %s.", code: "Code", ok: "Se connecter", autre: "Changer d'e-mail",
    bad: "Code incorrect. Vérifiez l'e-mail et réessayez.", exp: "Ce code a expiré. Demandez-en un nouveau.", trop: "Trop de codes demandés. Réessayez dans une heure.",
    err: "Un problème est survenu. Réessayez.", co: "Connecté avec %s. Vos murs sont gardés dans votre compte.", out: "Se déconnecter",
    suppr: "Supprimer mon compte", supprQ: "Supprimer votre compte ? Vos murs restent en ligne pour les personnes qui ont le lien. Supprimez-les d'abord si vous voulez qu'ils disparaissent.",
    supprOk: "Compte supprimé.", fermer: "Fermer", envoi: "Envoi...", mes: "Mes murs", aucun: "Aucun mur pour l'instant. Choisissez un modèle pour en créer un."
  });
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const api = async (o) => { try { const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }); return await r.json(); } catch { return { err: "reseau" }; } };
  const S = () => get("nc_session", null);
  // Murs créés sur l'ancienne adresse (jeremstyke.github.io/notecork) : ils arrivent dans le lien #import=...
  if (location.hash.startsWith("#import=")) {
    try {
      const v = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(location.hash.slice(8))))));
      const murs = get("nc_murs", {});
      for (const [id, m] of Object.entries(v || {})) if (/^[a-z0-9]{6,12}$/.test(id) && m) murs[id] = { titre: String(m.titre || id).slice(0, 80), admin: String(m.admin || murs[id]?.admin || ""), vu: Math.max(+m.vu || 0, murs[id]?.vu || 0) };
      set("nc_murs", murs);
    } catch {}
    history.replaceState(null, "", location.pathname + location.search);
  }
  async function sync() {
    const s = S(); if (!s) return;
    const murs = get("nc_murs", {});
    const j = await api({ action: "mes_murs", session: s.t, murs: Object.entries(murs).map(([id, m]) => ({ id, admin: m.admin || "", vu: m.vu || 0 })) });
    if (j.err === "session") { set("nc_session", null); maj(); return; }
    if (!Array.isArray(j.murs)) return;
    for (const m of j.murs) murs[m.id] = { ...(murs[m.id] || {}), titre: m.titre, admin: m.admin || murs[m.id]?.admin || "", vu: Math.max(m.vu || 0, murs[m.id]?.vu || 0) };
    set("nc_murs", murs);
    dispatchEvent(new Event("nc-murs"));
    if (window.ncCompteOuvert?.()) vue(0);
  }
  async function retirer(id) { const s = S(); if (s) await api({ action: "retirer", session: s.t, id }); }
  window.NCC = { session: () => S()?.t || "", sync, retirer };

  const nav = document.querySelector(".nav");
  if (!nav) { sync(); return; } // page du mur : on garde juste le compte à jour
  // 19 déc 2026 : la connexion reste discrète, en lien sous « Mes murs » (le site se présente sans compte)
  const b = document.createElement("button");
  b.type = "button"; b.className = "compteB";
  const ou = document.getElementById("mes") || nav;
  ou.parentNode.insertBefore(b, ou.nextSibling);
  const d = document.createElement("dialog");
  d.className = "compteD";
  document.body.appendChild(d);
  const st = document.createElement("style");
  st.textContent = `.compteB{display:block;margin:12px 0 0;padding:6px 0;border:0;background:none;color:#fff;font:inherit;font-size:14px;font-weight:700;text-decoration:underline;opacity:.9;cursor:pointer}
.compteD{border:0;border-radius:18px;padding:22px;max-width:400px;width:calc(100% - 32px);color:#1d2b26}
.compteD::backdrop{background:#0008}.compteD h2{margin:0 0 8px;font-size:22px}.compteD p{margin:0 0 14px;line-height:1.45}
.compteD input{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:12px;border:2px solid #c9d4cf;border-radius:10px;margin-bottom:12px}
.compteD input.code{font:700 26px/1 monospace;letter-spacing:8px;text-align:center}
.compteD button{display:block;width:100%;font:inherit;font-weight:700;padding:12px;border-radius:10px;border:2px solid #2f5d50;background:#fff;color:#2f5d50;margin-top:8px;cursor:pointer}
.compteD button.p{background:#2f5d50;color:#fff}.compteD .lien{border:0;background:none;text-decoration:underline;font-weight:400;padding:6px}
.compteD h3{margin:6px 0 8px;font-size:17px}.compteD .cl{list-style:none;padding:0;margin:0 0 10px;max-height:40vh;overflow:auto}
.compteD .cl li{border-bottom:1px solid #e3e9e6}.compteD .cl a{display:block;padding:10px 4px;color:#2f5d50;font-weight:700;text-decoration:none}
.compteD .msg{color:#b3261e;min-height:1.2em;margin:0 0 6px}`;
  document.head.appendChild(st);
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let email = "";
  window.ncCompteOuvert = () => d.open && !!S();
  function maj() { b.textContent = S() ? "👤 " + T.moi : "🔑 " + T.btn; const f = document.getElementById("email"), z = document.querySelector(".mail"); if (z) z.hidden = !!S(); if (f && S()) f.value = ""; } // connecté : les murs vont dans le compte, plus besoin de la case e-mail
  function vue(n, msg = "") {
    const s = S();
    const ls = Object.entries(get("nc_murs", {})).sort((a, b) => (b[1].vu || 0) - (a[1].vu || 0));
    const liste = ls.length ? `<ul class="cl">${ls.map(([id, m]) => `<li><a href="board/#${esc(id)}">${window.ncIco ? window.ncIco(m) : "📌"} ${esc(m.titre || id)}</a></li>`).join("")}</ul>` : `<p>${T.aucun}</p>`;
    if (s) d.innerHTML = `<h2>${T.moi}</h2><p>${esc(T.co.replace("%s", s.email))}</p><h3>${T.mes}</h3>${liste}<p class="msg">${esc(msg)}</p><button type="button" data-a="out">${T.out}</button><button type="button" data-a="suppr">${T.suppr}</button><button type="button" class="lien" data-a="x">${T.fermer}</button>`;
    else if (n === 2) d.innerHTML = `<h2>${T.h}</h2><p>${esc(T.codeP.replace("%s", email))}</p><input class="code" id="ccode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="${T.code}"><p class="msg" role="alert">${esc(msg)}</p><button type="button" class="p" data-a="ok">${T.ok}</button><button type="button" class="lien" data-a="autre">${T.autre}</button>`;
    else d.innerHTML = `<h2>${T.h}</h2><p>${T.p}</p><input type="email" id="cem" autocomplete="email" placeholder="${T.em}" aria-label="${T.em}" value="${esc(email)}"><p class="msg" role="alert">${esc(msg)}</p><button type="button" class="p" data-a="envoyer">${T.envoyer}</button><button type="button" class="lien" data-a="x">${T.fermer}</button>`;
    d.querySelector("input")?.focus();
  }
  const errTxt = (e) => ({ code: T.bad, expire: T.exp, trop: T.trop, email: T.em }[e] || T.err);
  async function action(a, btn) {
    if (a === "x") return d.close();
    if (a === "autre") return vue(1);
    if (a === "envoyer") {
      email = (d.querySelector("#cem").value || "").trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return vue(1, T.em);
      btn.disabled = true; btn.textContent = T.envoi;
      const j = await api({ action: "code_envoyer", email, lang: LG });
      if (j.envoye) window.NCSTAT?.("code_envoye"); return j.envoye ? vue(2) : vue(1, errTxt(j.err));
    }
    if (a === "ok") {
      btn.disabled = true;
      const j = await api({ action: "code_verifier", email, code: d.querySelector("#ccode").value, lang: LG });
      if (!j.session) return vue(2, errTxt(j.err));
      set("nc_session", { t: j.session, email: j.email }); window.NCSTAT?.("connexion"); maj(); await sync(); return vue(0);
    }
    if (a === "out") { const s = S(); set("nc_session", null); if (s) api({ action: "deconnexion", session: s.t }); maj(); return d.close(); }
    if (a === "suppr") {
      if (!confirm(T.supprQ)) return;
      const j = await api({ action: "supprimer_compte", session: S()?.t });
      if (!j.ok) return vue(0, T.err);
      set("nc_session", null); window.NCSTAT?.("compte_supprime"); maj(); d.close(); alert(T.supprOk);
    }
  }
  d.addEventListener("click", (e) => { const x = e.target.closest("button[data-a]"); if (x) action(x.dataset.a, x); else if (e.target === d) d.close(); });
  d.addEventListener("keydown", (e) => { if (e.key === "Enter") { const x = d.querySelector("button.p"); if (x) { e.preventDefault(); x.click(); } } });
  d.addEventListener("input", (e) => { if (e.target.id === "ccode" && e.target.value.replace(/\D/g, "").length === 6) d.querySelector("button.p")?.click(); });
  b.addEventListener("click", () => { vue(1); d.showModal(); });
  maj(); sync();
})();
