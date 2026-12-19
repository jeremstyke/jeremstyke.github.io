// NoteCork : compte facultatif, connexion par code reçu par e-mail. Sert à retrouver ses murs sur tous ses appareils.
(() => {
  const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/notecork";
  const EN = document.documentElement.lang === "en";
  const T = EN ? {
    btn: "Sign in", moi: "My account", h: "Find your boards everywhere", p: "Optional. Get a code by email: no password, and your boards follow you on every device.",
    em: "Your email", envoyer: "Get my code", codeP: "Type the 6-digit code sent to %s.", code: "Code", ok: "Sign in", autre: "Use another email",
    bad: "Wrong code. Check the email and try again.", exp: "This code has expired. Ask for a new one.", trop: "Too many codes asked. Try again in an hour.",
    err: "Something went wrong. Please try again.", co: "Signed in as %s. Your boards are saved to your account.", out: "Sign out",
    suppr: "Delete my account", supprQ: "Delete your account? Your boards stay online for people who have the link. Delete them first if you want them gone.",
    supprOk: "Account deleted.", fermer: "Close", envoi: "Sending..."
  } : {
    btn: "Connexion", moi: "Mon compte", h: "Retrouvez vos murs partout", p: "Facultatif. Recevez un code par e-mail : pas de mot de passe, et vos murs vous suivent sur tous vos appareils.",
    em: "Votre e-mail", envoyer: "Recevoir mon code", codeP: "Tapez le code à 6 chiffres envoyé à %s.", code: "Code", ok: "Se connecter", autre: "Changer d'e-mail",
    bad: "Code incorrect. Vérifiez l'e-mail et réessayez.", exp: "Ce code a expiré. Demandez-en un nouveau.", trop: "Trop de codes demandés. Réessayez dans une heure.",
    err: "Un problème est survenu. Réessayez.", co: "Connecté avec %s. Vos murs sont gardés dans votre compte.", out: "Se déconnecter",
    suppr: "Supprimer mon compte", supprQ: "Supprimer votre compte ? Vos murs restent en ligne pour les personnes qui ont le lien. Supprimez-les d'abord si vous voulez qu'ils disparaissent.",
    supprOk: "Compte supprimé.", fermer: "Fermer", envoi: "Envoi..."
  };
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const api = async (o) => { try { const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }); return await r.json(); } catch { return { err: "reseau" }; } };
  const S = () => get("nc_session", null);
  async function sync() {
    const s = S(); if (!s) return;
    const murs = get("nc_murs", {});
    const j = await api({ action: "mes_murs", session: s.t, murs: Object.entries(murs).map(([id, m]) => ({ id, admin: m.admin || "", vu: m.vu || 0 })) });
    if (j.err === "session") { set("nc_session", null); maj(); return; }
    if (!Array.isArray(j.murs)) return;
    for (const m of j.murs) murs[m.id] = { ...(murs[m.id] || {}), titre: m.titre, admin: m.admin || murs[m.id]?.admin || "", vu: Math.max(m.vu || 0, murs[m.id]?.vu || 0) };
    set("nc_murs", murs);
    dispatchEvent(new Event("nc-murs"));
  }
  async function retirer(id) { const s = S(); if (s) await api({ action: "retirer", session: s.t, id }); }
  window.NCC = { session: () => S()?.t || "", sync, retirer };

  const nav = document.querySelector(".nav");
  if (!nav) { sync(); return; } // page du mur : on garde juste le compte à jour
  const b = document.createElement("button");
  b.type = "button"; b.className = "inst compteB";
  nav.insertBefore(b, nav.querySelector(".lg"));
  const d = document.createElement("dialog");
  d.className = "compteD";
  document.body.appendChild(d);
  const st = document.createElement("style");
  st.textContent = `.compteB{background:none!important;color:#fff!important;border:2px solid #ffffff99!important}
.compteD{border:0;border-radius:18px;padding:22px;max-width:400px;width:calc(100% - 32px);color:#1d2b26}
.compteD::backdrop{background:#0008}.compteD h2{margin:0 0 8px;font-size:22px}.compteD p{margin:0 0 14px;line-height:1.45}
.compteD input{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:12px;border:2px solid #c9d4cf;border-radius:10px;margin-bottom:12px}
.compteD input.code{font:700 26px/1 monospace;letter-spacing:8px;text-align:center}
.compteD button{display:block;width:100%;font:inherit;font-weight:700;padding:12px;border-radius:10px;border:2px solid #2f5d50;background:#fff;color:#2f5d50;margin-top:8px;cursor:pointer}
.compteD button.p{background:#2f5d50;color:#fff}.compteD .lien{border:0;background:none;text-decoration:underline;font-weight:400;padding:6px}
.compteD .msg{color:#b3261e;min-height:1.2em;margin:0 0 6px}`;
  document.head.appendChild(st);
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let email = "";
  function maj() { b.textContent = S() ? "👤 " + T.moi : T.btn; const f = document.getElementById("email"); if (f && S() && !f.value) f.value = S().email; }
  function vue(n, msg = "") {
    const s = S();
    if (s) d.innerHTML = `<h2>${T.moi}</h2><p>${esc(T.co.replace("%s", s.email))}</p><p class="msg">${esc(msg)}</p><button type="button" data-a="out">${T.out}</button><button type="button" data-a="suppr">${T.suppr}</button><button type="button" class="lien" data-a="x">${T.fermer}</button>`;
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
      const j = await api({ action: "code_envoyer", email, lang: EN ? "en" : "fr" });
      return j.envoye ? vue(2) : vue(1, errTxt(j.err));
    }
    if (a === "ok") {
      btn.disabled = true;
      const j = await api({ action: "code_verifier", email, code: d.querySelector("#ccode").value, lang: EN ? "en" : "fr" });
      if (!j.session) return vue(2, errTxt(j.err));
      set("nc_session", { t: j.session, email: j.email }); maj(); await sync(); return vue(0);
    }
    if (a === "out") { const s = S(); set("nc_session", null); if (s) api({ action: "deconnexion", session: s.t }); maj(); return d.close(); }
    if (a === "suppr") {
      if (!confirm(T.supprQ)) return;
      const j = await api({ action: "supprimer_compte", session: S()?.t });
      if (!j.ok) return vue(0, T.err);
      set("nc_session", null); maj(); d.close(); alert(T.supprOk);
    }
  }
  d.addEventListener("click", (e) => { const x = e.target.closest("button[data-a]"); if (x) action(x.dataset.a, x); else if (e.target === d) d.close(); });
  d.addEventListener("keydown", (e) => { if (e.key === "Enter") { const x = d.querySelector("button.p"); if (x) { e.preventDefault(); x.click(); } } });
  d.addEventListener("input", (e) => { if (e.target.id === "ccode" && e.target.value.replace(/\D/g, "").length === 6) d.querySelector("button.p")?.click(); });
  b.addEventListener("click", () => { vue(1); d.showModal(); });
  maj(); sync();
})();
