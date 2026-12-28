// NoteCork : page du mur (lecture en direct, ajout, médias, réactions, commentaires, mode classe)
{
const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/notecork";
const LG = document.documentElement.lang, EN = LG !== "fr"; // autres langues : textes injectés dans window.NC_I18N
const L = window.NC_I18N?.board || (EN ? {
  connect: "Live board, updated every few seconds", vide: "This board is empty. Add the first sticky note with the + Add button.",
  introuvable: "This board does not exist or has been deleted.", accueil: "Create a board",
  ferme: "Board closed: everyone can read, nobody can add.", ajout: "Sticky note added", attente: "Sent: the board owner will approve it.",
  attenteN: "Waiting for approval", valider: "To approve", rien: "Nothing to approve.", ok: "Approve", refuser: "Refuse",
  coms: "Comments", aucun: "No comments yet.", sign: "Report this sticky note", signOk: "Thanks, the sticky note has been reported.",
  copie: "Copied", err: "Something went wrong. Please try again.", lourd: "This file is too big (max %s MB).",
  envoi: "Uploading...", poser: "Add to the board", vide2: "Write something or add a photo, a video or a file.",
  joint: "Attached: ", trop: "Too many sticky notes in a short time. Try again later.", plein: "This board is full (400 sticky notes).",
  suppr: "Delete this sticky note?", supprMur: "Delete this whole board for everyone? This cannot be undone.", supprimeMur: "Board deleted.",
  diapo: "Slideshow", photos: "%s photos", maxPh: "10 photos max per sticky note", nSouv: "%s memories", nSouv1: "1 memory", vComp: "Compressing the video... %s%", vLong: "Video too long: 3 minutes max. Trim it or paste a YouTube link.", vMax: "This board already has 20 videos, the free limit. More videos with NoteCork Premium, coming soon.", vErr: "This video can't be compressed on this device. Try a shorter video (30 MB max) or paste a YouTube link.",
  lien: "Link sent by email.", ytb: "YouTube video", ytb2: "Tap to watch", ouvrir: "Open the link", anon: "Anonymous",
  nouveaux: "%s new sticky note(s)", reponse: "Reply", vous: "You", exporte: "Export downloaded",
  r: ["Like", "Love", "Funny"],
  lPh: "Add an item (e.g. milk)", lAdd: "Add", lPanier: "In the cart", lVider: "Clear the cart", lVide: "The list is empty. Add the first item above.", lViderQ: "Remove all checked items?"
} : {
  connect: "Mur en direct, mis à jour toutes les quelques secondes", vide: "Ce mur est vide. Ajoutez le premier post-it avec le bouton + Ajouter.",
  introuvable: "Ce mur n'existe pas ou a été supprimé.", accueil: "Créer un mur",
  ferme: "Mur fermé : tout le monde peut lire, plus personne ne peut ajouter.", ajout: "Post-it ajouté", attente: "Envoyé : la personne qui gère le mur va le valider.",
  attenteN: "En attente de validation", valider: "À valider", rien: "Plus rien à valider.", ok: "Valider", refuser: "Refuser",
  coms: "Commentaires", aucun: "Aucun commentaire pour l'instant.", sign: "Signaler ce post-it", signOk: "Merci, le post-it a été signalé.",
  copie: "Copié", err: "Un problème est survenu. Réessayez.", lourd: "Ce fichier est trop lourd (%s Mo maximum).",
  envoi: "Envoi en cours...", poser: "Poser sur le mur", vide2: "Écrivez un texte ou ajoutez une photo, une vidéo ou un fichier.",
  joint: "Joint : ", trop: "Trop de post-it en peu de temps. Réessayez plus tard.", plein: "Ce mur est plein (400 post-it).",
  suppr: "Supprimer ce post-it ?", supprMur: "Supprimer tout ce mur pour tout le monde ? C'est définitif.", supprimeMur: "Mur supprimé.",
  diapo: "Diaporama", photos: "%s photos", maxPh: "10 photos maximum par post-it", nSouv: "%s souvenirs", nSouv1: "1 souvenir", vComp: "Compression de la vidéo... %s %", vLong: "Vidéo trop longue : 3 minutes maximum. Coupez-la ou collez un lien YouTube.", vMax: "Ce mur a déjà 20 vidéos, la limite gratuite. Plus de vidéos avec NoteCork Premium, bientôt.", vErr: "Impossible de compresser cette vidéo sur cet appareil. Essayez une vidéo plus courte (30 Mo max) ou collez un lien YouTube.",
  lien: "Lien envoyé par e-mail.", ytb: "Vidéo YouTube", ytb2: "Toucher pour regarder", ouvrir: "Ouvrir le lien", anon: "Anonyme",
  nouveaux: "%s nouveau(x) post-it", reponse: "Répondre", vous: "Vous", exporte: "Export téléchargé",
  r: ["J'aime", "J'adore", "Drôle"],
  lPh: "Ajouter un article (ex : lait)", lAdd: "Ajouter", lPanier: "Dans le panier", lVider: "Vider le panier", lVide: "La liste est vide. Ajoutez le premier article juste au-dessus.", lViderQ: "Retirer tous les articles cochés ?"
});
const COUL = ["#ffe066", "#ffa8b5", "#a8e6a1", "#9fd3ff", "#ffc078", "#d8c2ff"];
const $ = (i) => document.getElementById(i);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
function toast(t) { const e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (e.hidden = true), 3500); }
async function api(o) {
  const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
  const j = await r.json().catch(() => ({ err: "json" }));
  if (!r.ok && !j.err) j.err = "http";
  return j;
}
{ const q = new URLSearchParams(location.search); if (q.get("premium")) { const p = lsGet("nc_premium_mur", null); window.NC_PAYE = 1; history.replaceState(null, "", location.pathname + (location.hash || (p?.id ? "#" + p.id + (p.admin ? "." + p.admin : "") : ""))); } } // retour du paiement Stripe
{ const m = new URLSearchParams(location.search).get("m"); if (m && !location.hash) history.replaceState(null, "", location.pathname + "#" + m); } // lien ouvert depuis l'appli Android
const h = location.hash.replace(/^#/, "").split(".");
const ID = (h[0] || "").toLowerCase();
const murs = lsGet("nc_murs", {});
let ADMIN = h[1] || murs[ID]?.admin || "";
if (h[1]) history.replaceState(null, "", location.pathname + "#" + ID); // le lien de gestion ne reste pas dans la barre
const cles = lsGet("nc_cles", {}), mesRe = lsGet("nc_re", {});
let M = null, notes = [], coms = [], maj = "", zoom = 1, vue = null, choix = 0, pj = null, comNote = 0, connus = null, d = null, enCours = false;
const mur = $("mur");

function souvenir() {
  if (!M) return;
  murs[ID] = { ...(murs[ID] || {}), titre: M.titre, admin: ADMIN || murs[ID]?.admin || "", vu: Date.now(), mode: M.mode };
  lsSet("nc_murs", murs);
  if (!window.ncSync) { window.ncSync = 1; window.NCC?.sync(); } // compte : garde ce mur dans la liste du compte
}
async function charger(force) {
  if (enCours || d) return; if (!force && document.activeElement === $("titreTxt")) return; // pas de mise à jour pendant qu'on modifie le titre
  enCours = true;
  try {
    const j = await api({ action: "lire", id: ID, admin: ADMIN, maj: force ? "" : maj, force });
    if (j.same) return;
    if (j.err === "introuvable") { $("titreTxt").textContent = L.introuvable; mur.innerHTML = `<div class="vide"><p>${esc(L.introuvable)}</p><a class="btn acc" href="../">${esc(L.accueil)}</a></div>`; $("outils").hidden = true; $("add").hidden = true; $("share").hidden = true; stop(); return; }
    if (j.err) return;
    M = j.mur; maj = M.maj; if (!M.admin) ADMIN = "";
    badgePremium();
    { // 20 déc 2026 (Jeremy) : gratuit = 50 messages visibles + petite pub en bas du mur ; formule Mariage = illimité, sans pub
      const pubOk = !M.premium; $("pubMur").hidden = !pubOk; document.body.classList.toggle("avecPub", pubOk);
      const nc = +j.caches || 0; $("limBar").hidden = !(nc > 0 && ADMIN && !M.premium);
      if (nc > 0) $("limTxt").textContent = $("limTxt").dataset.t.replace("%s", nc);
    }
    iconeEtNom(); themeSouv(); if (!maVu) setTimeout(montrerMurApp, 4000);
    if (window.NC_PAYE && !M.premium && !window.NC_PAYE_T) { toast(PR.dataset.merci); window.NC_PAYE_T = setInterval(() => { maj = ""; charger(true); }, 3000); setTimeout(() => clearInterval(window.NC_PAYE_T), 120000); }
    if (window.NC_PAYE && M.premium) { window.NC_PAYE = 0; clearInterval(window.NC_PAYE_T); window.NCSTAT?.("premium_ok"); toast(PR.dataset.ok); }
    const avant = connus; connus = new Set(j.notes.map((n) => n.id));
    let neufs = 0; j.notes.forEach((n) => { if (avant && !avant.has(n.id)) { n.neuf = true; if (!cles[n.id]) neufs++; } });
    notes = j.notes; coms = j.coms;
    if (neufs) toast(L.nouveaux.replace("%s", neufs));
    if (!vue) vue = M.mode;
    souvenir(); afficher();
  } catch { } finally { enCours = false; }
}
function afficher() {
  document.title = M.titre + " - NoteCork";
  /* 19 déc 2026 : on ne réécrit pas le titre pendant que l'organisateur le modifie (sinon le curseur saute) */
  if (document.activeElement !== $("titreTxt")) $("titreTxt").textContent = M.titre;
  if ($("titreSous").textContent !== L.connect) $("titreSous").textContent = L.connect;
  { const ce = M.admin ? "true" : "false"; if ($("titreTxt").contentEditable !== ce) $("titreTxt").contentEditable = ce; } // le réassigner remet le curseur au début sur iPhone
  $("bandeFerme").hidden = !M.ferme;
  $("add").disabled = M.ferme && !M.admin;
  document.querySelectorAll(".admin").forEach((e) => (e.hidden = !M.admin));
  $("mLibre").classList.toggle("on", vue === "libre"); $("mCols").classList.toggle("on", vue === "cols");
  const li = vue === "liste"; ["mLibre", "mCols", "zMoins", "zPlus", "add"].forEach((k) => $(k).toggleAttribute("data-liste", li)); document.body.classList.toggle("modeListe", li);
  dessiner();
}
function lien(t) {
  const u = (String(t).match(/https?:\/\/[^\s<>"]+/) || [])[0]; if (!u) return ["", t];
  const yt = /(^|\.)youtu(\.be|be\.com)/.test(u.replace(/^https?:\/\//, "").split("/")[0]);
  const dom = u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
  return [`<a class="fic${yt ? " yt" : ""}" href="${esc(u)}" target="_blank" rel="noopener nofollow ugc"><i>${yt ? "▶" : "🔗"}</i><span><b>${esc(yt ? L.ytb : dom)}</b>${esc(yt ? L.ytb2 : L.ouvrir)}</span></a>`, String(t).replace(u, "").trim()];
}
const taille = (o) => o < 1048576 ? Math.max(1, Math.round(o / 1024)) + (EN ? " KB" : " Ko") : (o / 1048576).toFixed(1).replace(".", EN ? "." : ",") + (EN ? " MB" : " Mo");
const OKU = (u) => typeof u === "string" && /^https:\/\/txvrlvcxfnylnrpdrxtt\.supabase\.co\//.test(u);
function photosDe(m) { // 19 déc 2026 (Jeremy) : plusieurs photos par post-it
  if (!m || m.type !== "image") return [];
  return [{ url: m.url, mini: OKU(m.mini) ? m.mini : m.url }].concat((Array.isArray(m.autres) ? m.autres : []).filter((a) => OKU(a?.url)).map((a) => ({ url: a.url, mini: OKU(a.mini) ? a.mini : a.url })));
}
function dateNote(n) { if (!n.at) return ""; const d = new Date(n.at); if (isNaN(d)) return ""; return d.toLocaleDateString(LG || "fr", { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" }); }
function media(m) {
  if (!m || !/^https:\/\/txvrlvcxfnylnrpdrxtt\.supabase\.co\//.test(m.url)) return "";
  if (m.type === "image") { const ph = photosDe(m), mi = ph[0].mini; return `<div class="ph"><img src="${esc(mi)}" data-full="${esc(ph[0].url)}" data-i="0" alt="" loading="lazy" data-grand="1">${ph.length > 1 ? `<span class="nbph">📷 ${ph.length}</span>` : ""}</div>`; } // 19 déc 2026 : miniature sur le mur, grande photo au toucher
  if (m.type === "video") return `<video src="${esc(m.url)}" controls playsinline preload="metadata"></video>`;
  return `<a class="fic" href="${esc(m.url)}" target="_blank" rel="noopener"><i>📎</i><span><b>${esc(m.nom)}</b>${esc(taille(m.taille || 0))}</span></a>`;
}
const peutModifier = (n) => !!(M.admin || cles[n.id]);
function carte(n, libre, W, H) {
  const [l, txt] = lien(n.t), mine = mesRe[n.id] || {}, re = n.re || {}, nc = coms.filter((c) => c.n === n.id).length;
  const R = [["l", "👍"], ["h", "❤️"], ["r", "😂"]], mod = peutModifier(n);
  const pos = libre ? `left:${Math.max(0, Math.min(n.x * W, W - Math.min(innerWidth * 0.46, 220) - 6))}px;top:${n.y * H}px;transform:rotate(${n.r}deg)` : "";
  return `<article class="n${n.neuf ? " neuf" : ""}${n.ok ? "" : " attente"}${mod && !(M.ferme && !M.admin) ? " mv" : ""}" data-id="${n.id}" style="background:${COUL[n.c] || COUL[0]};--c:${COUL[n.c] || COUL[0]};${pos}">
${media(n.media)}${l}<p${mod ? ' contenteditable="true" spellcheck="false"' : ""}>${esc(txt)}</p><small>${n.ok ? "" : esc(L.attenteN) + " · "}${esc([n.a || (M.anon ? L.anon : ""), dateNote(n)].filter(Boolean).join(", "))}</small>
<div class="act">${R.map(([k, e], i) => `<button type="button" data-k="${k}" class="${mine[k] ? "on" : ""}" aria-label="${esc(L.r[i])}">${e}${re[k] || ""}</button>`).join("")}<button type="button" data-k="c" aria-label="${esc(L.coms)}">💬${nc || ""}</button>${mod ? `<button type="button" data-k="x" class="x" aria-label="✕">✕</button>` : ""}</div></article>`;
}
/* 19 déc 2026 (Jeremy) : vrai mode liste de courses, avec cases à cocher, partagé en direct */
function ligneListe(n) {
  return `<li data-id="${n.id}" class="${n.col ? "pris" : ""}${n.neuf ? " neuf" : ""}"><label><input type="checkbox"${n.col ? " checked" : ""}${M.ferme && !M.admin ? " disabled" : ""}><span>${esc(n.t)}</span></label>${n.a && !M.anon ? `<small>${esc(n.a)}</small>` : ""}${M.ferme && !M.admin ? "" : `<button type="button" class="lx" aria-label="✕">✕</button>`}</li>`;
}
function dessinerListe() {
  mur.classList.remove("cols"); mur.classList.add("modeL"); mur.style.zoom = 1;
  const a = notes.filter((n) => !n.col), p = notes.filter((n) => n.col);
  const ferme = M.ferme && !M.admin;
  mur.innerHTML = `<div class="lc">${ferme ? "" : `<form class="lf" id="lForm"><input id="lTxt" maxlength="120" placeholder="${esc(L.lPh)}" aria-label="${esc(L.lPh)}" autocomplete="off"><button class="btn acc" type="submit">${esc(L.lAdd)}</button></form>`}
${a.length || p.length ? "" : `<p class="lvide">${esc(L.lVide)}</p>`}<ul class="ll">${a.map(ligneListe).join("")}</ul>
${p.length ? `<div class="lp"><h3>🛒 ${esc(L.lPanier)} (${p.length})</h3>${ferme ? "" : `<button type="button" class="btn l" id="lVider">${esc(L.lVider)}</button>`}</div><ul class="ll">${p.map(ligneListe).join("")}</ul>` : ""}</div>`;
}
function dessiner() {
  if (!M) return;
  if (vue === "liste") { const f = document.activeElement?.id === "lTxt", v = f ? $("lTxt").value : ""; dessinerListe(); if (f) { $("lTxt").value = v; $("lTxt").focus(); } notes.forEach((n) => delete n.neuf); return; }
  mur.classList.remove("modeL");
  const libre = vue === "libre";
  mur.classList.toggle("cols", !libre); mur.style.zoom = zoom; mur.style.setProperty("--n", M.cols.length);
  if (!notes.length && libre) { mur.innerHTML = `<div class="vide">${esc(L.vide)}</div>`; }
  else if (libre) { const W = mur.clientWidth, H = mur.clientHeight; mur.innerHTML = notes.map((n) => carte(n, true, W, H)).join(""); }
  else mur.innerHTML = M.cols.map((c, i) => { const ls = notes.filter((n) => Math.min(n.col, M.cols.length - 1) === i); return `<section class="col" data-col="${i}"><h3><span>${esc(c)}</span><span>${ls.length}</span></h3>${ls.map((n) => carte(n, false)).join("")}</section>`; }).join("");
  notes.forEach((n) => delete n.neuf); couverture();
  /* 19 déc 2026 (Jeremy) : demande de don seulement au créateur du mur, à partir de 20 post-it, fermable pour toujours */
  const att = notes.filter((n) => !n.ok).length;
  $("bValider").hidden = !M.admin || !att; $("bValider").textContent = L.valider + " (" + att + ")";
}
/* mode liste : ajouter, cocher, retirer */
mur.addEventListener("submit", async (e) => {
  if (e.target.id !== "lForm") return; e.preventDefault();
  const t = $("lTxt").value.trim(); if (!t) return; $("lTxt").value = "";
  window.NCSTAT?.("liste_ajout"); const tmp = { id: -Date.now(), t, a: lsGet("nc_nom", ""), c: 2, col: 0, ok: true, re: {} }; notes.push(tmp); dessiner();
  const j = await api({ action: "ajouter", moi: window.ncEndpoint, id: ID, admin: ADMIN, t, a: tmp.a, c: 2, col: 0, x: 0.1, y: 0.1, r: 0 });
  if (j.cle) { cles[j.id] = j.cle; lsSet("nc_cles", cles); } else toast(j.err === "trop" ? L.trop : j.err === "plein" ? L.plein : L.err);
  maj = ""; charger(true);
});
mur.addEventListener("change", async (e) => {
  const c = e.target.closest(".ll input[type=checkbox]"); if (!c) return;
  const n = notes.find((o) => o.id === +c.closest("li").dataset.id); if (!n || n.id < 0) return;
  n.col = c.checked ? 1 : 0; dessiner(); if (n.col) window.NCSTAT?.("cocher");
  await api({ action: "bouger", id: ID, note: n.id, x: n.x || 0.1, y: n.y || 0.1, col: n.col, cle: cles[n.id], admin: ADMIN }); maj = "";
});
mur.addEventListener("click", async (e) => {
  if (e.target.id === "lVider") {
    if (!confirm(L.lViderQ)) return;
    const p = notes.filter((n) => n.col && n.id > 0); notes = notes.filter((n) => !n.col); dessiner();
    for (const n of p) await api({ action: "suppr", id: ID, note: n.id, cle: cles[n.id], admin: ADMIN });
    maj = ""; return;
  }
  const x = e.target.closest(".ll .lx"); if (!x) return;
  const id = +x.closest("li").dataset.id; if (id < 0) return;
  notes = notes.filter((o) => o.id !== id); dessiner();
  await api({ action: "suppr", id: ID, note: id, admin: ADMIN, cle: cles[id] }); maj = "";
});
/* clics sur les post-it */
mur.addEventListener("click", async (e) => {
  const img = e.target.closest("img[data-grand]"); if (img) { const n = notes.find((o) => o.id === +img.closest(".n")?.dataset.id); gal = n ? photosDe(n.media).map((p) => p.url) : [img.dataset.full || img.src]; galI = 0; montrerGal(); $("grand").showModal(); return; }
  const b = e.target.closest(".act button"); if (!b) return;
  const id = +b.closest(".n").dataset.id, n = notes.find((o) => o.id === id), k = b.dataset.k;
  if (k === "c") { ouvrirCom(id); return; }
  if (k === "x") { if (!confirm(L.suppr)) return; notes = notes.filter((o) => o !== n); dessiner(); await api({ action: "suppr", id: ID, note: id, cle: cles[id], admin: ADMIN }); maj = ""; return; }
  const mine = mesRe[id] = mesRe[id] || {}; mine[k] = !mine[k]; lsSet("nc_re", mesRe);
  n.re = { ...n.re, [k]: Math.max(0, (n.re?.[k] || 0) + (mine[k] ? 1 : -1)) }; dessiner();
  if (mine[k]) window.NCSTAT?.("reaction", k); const j = await api({ action: "reagir", id: ID, note: id, k, d: mine[k] ? 1 : -1 }); if (j.re) n.re = j.re;
});
let tEdit = null;
mur.addEventListener("input", (e) => {
  const a = e.target.closest(".n"); if (!a) return;
  const n = notes.find((o) => o.id === +a.dataset.id), u = (n.t.match(/https?:\/\/[^\s<>"]+/) || [""])[0];
  n.t = (e.target.innerText.trim() + (u ? " " + u : "")).trim();
  clearTimeout(tEdit); tEdit = setTimeout(() => api({ action: "modifier", id: ID, note: n.id, cle: cles[n.id], admin: ADMIN, t: n.t }), 700);
});
/* déplacer */
// En colonnes sur téléphone : on glisse le doigt pour faire défiler les colonnes, et on appuie un instant sur un post-it pour le déplacer.
let appui = null;
function attraper(e, a) {
  const r = a.getBoundingClientRect(); d = { a, id: +a.dataset.id, dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, bouge: false };
  a.classList.add("drag"); try { a.setPointerCapture(e.pointerId); } catch {}
}
mur.addEventListener("pointerdown", (e) => {
  const a = e.target.closest(".n.mv"); if (!a || e.target.closest("button,p,video,a,img")) return;
  if (vue === "cols" && e.pointerType !== "mouse") {
    clearTimeout(appui?.t);
    appui = { x: e.clientX, y: e.clientY, t: setTimeout(() => { a.classList.add("attrape"); navigator.vibrate?.(15); attraper({ clientX: appui.x, clientY: appui.y, pointerId: e.pointerId }, a); appui = null; }, 350) };
    return;
  }
  attraper(e, a); e.preventDefault();
});
mur.addEventListener("touchmove", (e) => { if (d) e.preventDefault(); }, { passive: false });
mur.addEventListener("pointermove", (e) => {
  if (appui && Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 8) { clearTimeout(appui.t); appui = null; }
  if (!d) return; d.bouge = true;
  if (vue === "cols") {
    d.a.style.setProperty("transform", `translate(${(e.clientX - d.sx) / zoom}px,${(e.clientY - d.sy) / zoom}px)`, "important");
    const c = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList?.contains("col"));
    mur.querySelectorAll(".col").forEach((x) => x.classList.toggle("vise", x === c)); d.col = c ? +c.dataset.col : null; return;
  }
  const m = mur.getBoundingClientRect(), W = mur.clientWidth, H = mur.clientHeight;
  const x = Math.max(0, Math.min((e.clientX - m.left - d.dx) / zoom, W - d.a.offsetWidth)), y = Math.max(0, Math.min((e.clientY - m.top - d.dy) / zoom, H - d.a.offsetHeight));
  d.a.style.left = x + "px"; d.a.style.top = y + "px"; d.x = x / W; d.y = y / H;
});
const fin = async () => {
  if (appui) { clearTimeout(appui.t); appui = null; }
  mur.querySelectorAll(".attrape").forEach((x) => x.classList.remove("attrape"));
  if (!d) return; const dd = d; d = null; const n = notes.find((o) => o.id === dd.id);
  if (n && dd.bouge) {
    if (vue === "cols" && dd.col != null) n.col = dd.col; if (vue === "libre" && dd.x != null) { n.x = dd.x; n.y = dd.y; }
    notes = notes.filter((o) => o !== n).concat(n); dessiner();
    await api({ action: "bouger", id: ID, note: n.id, x: n.x, y: n.y, col: n.col, cle: cles[n.id], admin: ADMIN }); maj = "";
  } else { dd.a.classList.remove("drag"); dessiner(); }
};
mur.addEventListener("pointerup", fin); mur.addEventListener("pointercancel", () => { if (appui) { clearTimeout(appui.t); appui = null; } fin(); });
/* outils */
$("mLibre").onclick = () => { vue = "libre"; afficher(); if (M.admin) api({ action: "reglages", id: ID, admin: ADMIN, set: { mode: "libre" } }); };
$("mCols").onclick = () => { vue = "cols"; afficher(); if (M.admin) api({ action: "reglages", id: ID, admin: ADMIN, set: { mode: "cols" } }); };
$("zMoins").onclick = () => { zoom = Math.max(0.5, +(zoom - 0.15).toFixed(2)); dessiner(); };
$("zPlus").onclick = () => { zoom = Math.min(1.5, +(zoom + 0.15).toFixed(2)); dessiner(); };
document.querySelectorAll("dialog").forEach((g) => g.addEventListener("click", (e) => { if (e.target === g || e.target.closest("[data-close]")) g.close(); }));
let tTitre = null;
function sauverTitre() {
  clearTimeout(tTitre); const t = $("titreTxt").textContent.replace(/\s+/g, " ").trim().slice(0, 80);
  if (!t) { $("titreTxt").textContent = M.titre; return; }
  if (t === M.titre) return;
  M.titre = t; document.title = t + " - NoteCork";
  api({ action: "reglages", id: ID, admin: ADMIN, set: { titre: t } }).then(() => { const ms = lsGet("nc_murs", {}); if (ms[ID]) { ms[ID].titre = t; lsSet("nc_murs", ms); } });
}
// enregistré quand on valide (Entrée) ou qu'on quitte le titre, pas pendant la frappe
$("titreTxt").addEventListener("blur", sauverTitre);
$("titreTxt").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
$("titreTxt").addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData?.getData("text/plain") || "").replace(/\s+/g, " ")); });
/* ajouter */
function drawCouls() { $("couls").innerHTML = COUL.map((c, i) => `<button type="button" data-i="${i}" class="${i === choix ? "on" : ""}" style="background:${c}" aria-label="${i + 1}"></button>`).join(""); }
$("couls").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { choix = +b.dataset.i; drawCouls(); } });
/* 19 déc 2026 (Jeremy) : vidéos compressées dans le téléphone avant l'envoi (720p), 3 minutes max, 20 vidéos max par mur */
const MB_URL = new URL("mediabunny.min.mjs", document.currentScript?.src || location.href).href;
const VMIN = 180, VMAX_MUR = 400, VCIBLE = 27e6;
let compression = false;
async function compresser(f) {
  const MB = await import(MB_URL);
  const input = new MB.Input({ source: new MB.BlobSource(f), formats: MB.ALL_FORMATS });
  const dur = await input.computeDuration();
  if (dur > VMIN + 1) throw new Error(L.vLong);
  if (f.size <= 12e6 && /mp4|quicktime/.test(f.type)) return f; // déjà légère
  const total = Math.floor((VCIBLE * 8) / Math.max(dur, 1));
  const vbit = Math.max(350e3, Math.min(2.2e6, total - 96e3));
  const output = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: "in-memory" }), target: new MB.BufferTarget() });
  const conv = await MB.Conversion.init({ input, output,
    video: (tr) => { const w = tr.displayWidth, h = tr.displayHeight, s = Math.min(1, 1280 / Math.max(w, h));
      const o = { codec: "avc", bitrate: vbit, frameRate: 30 }; if (w >= h) o.width = Math.round(w * s / 2) * 2; else o.height = Math.round(h * s / 2) * 2; return o; },
    audio: { codec: "aac", bitrate: 96e3 } });
  if (!conv.isValid) throw new Error(L.vErr);
  conv.onProgress = (p) => { $("apercu").textContent = L.vComp.replace("%s", Math.round(p * 100)); };
  await conv.execute();
  const out = new File([output.target.buffer], f.name.replace(/\.\w+$/, "") + ".mp4", { type: "video/mp4" });
  return out.size < f.size ? out : f;
}
[["fCam", "image"], ["fImg", "image"], ["fVid", "video"], ["fDoc", "fichier"]].forEach(([i, t]) => $(i).addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  const type = t === "fichier" && /^image\//.test(f.type) ? "image" : t === "fichier" && /^video\//.test(f.type) ? "video" : t;
  if (type === "image") { // 19 déc 2026 : plusieurs photos (10 max), on peut en ajouter en plusieurs fois
    const fs = [...(pj?.type === "image" ? pj.fs : []), ...[...e.target.files].filter((x) => /^image\//.test(x.type) || t === "image")];
    pj = { f: fs[0], fs: fs.slice(0, 10), type: "image" }; e.target.value = "";
    $("apercu").textContent = pj.fs.length > 1 ? L.joint + L.photos.replace("%s", pj.fs.length) + (fs.length > 10 ? " (" + L.maxPh + ")" : "") : L.joint + f.name + " (" + taille(f.size) + ")"; return;
  }
  if (type !== "video") { pj = { f, type }; $("apercu").textContent = L.joint + f.name + " (" + taille(f.size) + ")"; return; }
  pj = null;
  if (!M.premium) { e.target.value = ""; $("dlgAdd").close(); ouvrirPremium("fichier_video"); return; }
  if (notes.filter((n) => n.m?.type === "video" || n.media?.type === "video").length >= VMAX_MUR) { e.target.value = ""; $("apercu").textContent = L.vMax; window.NCSTAT?.("video_limite"); return; }
  compression = true; $("poser").disabled = true; $("apercu").textContent = L.vComp.replace("%s", 0);
  try {
    const v = await compresser(f);
    if (v.size > MAXMO.video * 1048576) throw new Error(L.vErr);
    pj = { f: v, type: "video" }; $("apercu").textContent = L.joint + f.name + " (" + taille(v.size) + ")";
    window.NCSTAT?.("video_ok", Math.round(f.size / 1048576) + ">" + Math.round(v.size / 1048576));
  } catch (err) {
    e.target.value = ""; window.NCSTAT?.("video_err", String(err?.message || err).slice(0, 60));
    $("apercu").textContent = err?.message === L.vLong ? L.vLong : f.size <= MAXMO.video * 1048576 ? (pj = { f, type: "video" }, L.joint + f.name + " (" + taille(f.size) + ")") : L.vErr;
  } finally { compression = false; $("poser").disabled = false; }
}));
$("nom").value = lsGet("nc_nom", "");
$("add").onclick = () => {
  pj = null; $("apercu").textContent = ""; $("txt").value = ""; ["fCam", "fImg", "fVid", "fDoc"].forEach((i) => ($(i).value = ""));
  $("choixCol").hidden = vue !== "cols"; $("selCol").innerHTML = M.cols.map((c, i) => `<option value="${i}">${esc(c)}</option>`).join("");
  drawCouls(); $("poser").disabled = false; $("poser").textContent = $("poser").dataset.t || L.poser; $("dlgAdd").showModal(); $("txt").focus();
};
async function reduire(f) { // photo plus légère avant l'envoi (1600 px, JPEG)
  if (!/^image\/(jpeg|png|webp|heic|heif)/.test(f.type) || f.size < 600000) return f;
  try {
    const bm = await createImageBitmap(f), s = Math.min(1, 1600 / Math.max(bm.width, bm.height));
    const c = document.createElement("canvas"); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
    c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
    return b ? new File([b], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch { return f; }
}
async function miniature(f) { // 19 déc 2026 : petite image (480 px) affichée sur le mur, pour économiser la bande passante
  try {
    const bm = await createImageBitmap(f), s = Math.min(1, 480 / Math.max(bm.width, bm.height));
    const c = document.createElement("canvas"); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
    c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.72));
    return b ? new File([b], "mini.jpg", { type: "image/jpeg" }) : null;
  } catch { return null; }
}
async function envoyerFichier(f, type) {
  const u = await api({ action: "upload", id: ID, admin: ADMIN, type, nom: f.name, taille: f.size });
  if (u.err) return u;
  const r = await fetch(u.signed, { method: "PUT", headers: { "Content-Type": f.type || "application/octet-stream", "x-upsert": "false" }, body: f });
  return r.ok ? u : { err: "envoi" };
}
const MAXMO = { image: 10, video: 30, fichier: 15 };
$("poser").onclick = async () => {
  const t = $("txt").value.trim(), a = $("nom").value.trim(); lsSet("nc_nom", a);
  if (!t && !pj) { $("apercu").textContent = L.vide2; return; }
  $("poser").disabled = true; $("poser").textContent = L.envoi;
  try {
    let media = null;
    if (pj) {
      const f = pj.type === "image" ? await reduire(pj.f) : pj.f;
      if (f.size > MAXMO[pj.type] * 1048576) throw new Error(L.lourd.replace("%s", MAXMO[pj.type]));
      let mini = null;
      if (pj.type === "image") { const mf = await miniature(f); if (mf && mf.size < f.size * 0.8) { const um = await envoyerFichier(mf, "image"); if (!um.err) mini = um.path; } }
      const u = await api({ action: "upload", id: ID, admin: ADMIN, type: pj.type, nom: f.name, taille: f.size });
      if (u.err === "premium") { $("poser").disabled = false; $("poser").textContent = $("poser").dataset.t || L.poser; $("dlgAdd").close(); ouvrirPremium("serveur"); return; }
      if (u.err) throw new Error(u.err === "lourd" ? L.lourd.replace("%s", u.max) : L.err);
      const r = await fetch(u.signed, { method: "PUT", headers: { "Content-Type": f.type || "application/octet-stream", "x-upsert": "false" }, body: f });
      if (!r.ok) throw new Error(L.err);
      media = { path: u.path, type: pj.type, nom: f.name, taille: f.size, mini };
      if (pj.type === "image" && pj.fs?.length > 1) {
        media.autres = [];
        for (const [i, of] of pj.fs.slice(1).entries()) {
          $("poser").textContent = L.envoi + " " + (i + 2) + "/" + pj.fs.length;
          const g = await reduire(of); if (g.size > MAXMO.image * 1048576) continue;
          let gm = null; const mf2 = await miniature(g); if (mf2 && mf2.size < g.size * 0.8) { const um = await envoyerFichier(mf2, "image"); if (!um.err) gm = um.path; }
          const ug = await envoyerFichier(g, "image"); if (!ug.err) media.autres.push({ path: ug.path, mini: gm });
        }
      }
    }
    const k = notes.length; let x = (k % 2) * 0.48 + 0.02 + Math.random() * 0.03, y = Math.min(0.02 + Math.floor(k / 2) * 0.17, 0.85);
    if (vue === "libre" && k) { let bas = 0; mur.querySelectorAll(".n").forEach((e) => (bas = Math.max(bas, e.offsetTop + e.offsetHeight))); y = Math.min((bas + 24) / mur.clientHeight, 0.85); x = 0.05 + Math.random() * 0.4; }
    window.NCSTAT?.("note", pj ? pj.type || "fichier" : "texte");
    const j = await api({ action: "ajouter", moi: window.ncEndpoint, id: ID, admin: ADMIN, t, a, c: choix, col: +$("selCol").value || 0, x, y, r: Math.round(Math.random() * 6 - 3), media });
    if (j.err) throw new Error(j.err === "trop" ? L.trop : j.err === "plein" ? L.plein : j.err === "ferme" ? L.ferme : L.err);
    cles[j.id] = j.cle; lsSet("nc_cles", cles);
    $("dlgAdd").close(); toast(j.cache ? $("pubMur").dataset.ok : j.ok ? L.ajout : L.attente); maj = ""; await charger(true);
  } catch (err) { $("apercu").textContent = err.message || L.err; $("poser").disabled = false; $("poser").textContent = $("poser").dataset.t || L.poser; }
};
/* commentaires */
function ouvrirCom(id) {
  comNote = id; const ls = coms.filter((c) => c.n === id);
  $("comT").textContent = L.coms + " (" + ls.length + ")";
  $("comL").innerHTML = ls.length ? ls.map((c) => `<li><b>${esc(c.a || L.anon)}</b><span>${esc(c.t)}</span></li>`).join("") : `<li>${esc(L.aucun)}</li>`;
  $("comTxt").value = ""; if (!$("dlgCom").open) $("dlgCom").showModal();
}
$("comOk").onclick = async () => {
  const t = $("comTxt").value.trim(); if (!t) return; $("comOk").disabled = true;
  window.NCSTAT?.("commentaire"); const j = await api({ action: "commenter", moi: window.ncEndpoint, id: ID, admin: ADMIN, note: comNote, a: $("nom").value.trim(), t });
  $("comOk").disabled = false; if (j.err) { toast(j.err === "ferme" ? L.ferme : L.err); return; }
  maj = ""; await charger(true); ouvrirCom(comNote);
};
$("signaler").onclick = async () => { await api({ action: "signaler", id: ID, note: comNote }); $("dlgCom").close(); toast(L.signOk); };
/* partage */
const lienPub = () => location.origin + (location.pathname.replace(/^\/jdjweb\/notecork(?=\/)/, '') || '/') + "#" + ID;
$("share").onclick = () => { window.NCSTAT?.("partager"); $("url").value = lienPub(); $("lienAdmin").hidden = !M.admin; $("urlAdmin").value = M.admin ? lienPub() + "." + ADMIN : ""; $("dlgShare").showModal(); };
function copier(inp, b) { navigator.clipboard?.writeText($(inp).value).then(() => { b.textContent = L.copie; }, () => { $(inp).select(); }); }
$("copier").onclick = (e) => { window.NCSTAT?.("copier_lien"); copier("url", e.target); };
$("copierAdmin").onclick = (e) => copier("urlAdmin", e.target);
/* 19 déc 2026 (Jeremy) : sur l'écran d'accueil, chaque mur a son icône (selon le type) et un nom court qui tient sous l'icône */
const ICO_EN = { guestbook: "livredor", birthday: "anniv", baby: "bebe", farewell: "depart", tribute: "hommage", christening: "bapteme", hen: "evjf", teacher: "maitresse", memories: "souvenirs", holiday: "vacances", wedding: "mariage", shopping: "courses", meals: "repas", gifts: "cadeaux", retro: "reunion", trip: "sortie", blank: "vide" };
const ICO_OK = /^(livredor|anniv|bebe|depart|hommage|bapteme|evjf|maitresse|souvenirs|vacances|mariage|courses|repas|cadeaux|brain|reunion|sortie|vide)$/;
function nomCourt(t) {
  t = t.replace(/[!?.…]+/g, "").replace(/\s+/g, " ").trim(); if (t.length <= 13) return t;
  const w = t.split(" "), caps = w.slice(1).filter((x) => /^[A-ZÀ-Ý]/.test(x));
  if (caps.length) { const s = caps.join(caps.length === 2 ? " & " : " "); if (s.length <= 12) return s; if (caps[0].length <= 12) return caps[0]; }
  const stop = /^(de|du|des|la|le|les|mon|ma|mes|notre|nos|pour|et|à|a|au|aux|un|une|the|of|for|my|our|and|el|los|las|der|die|das|il|lo|o|os|as)$/i;
  let r = ""; for (const x of w.filter((x) => !stop.test(x) && !/^[dlj][’']/i.test(x)).reverse()) { const n = r ? x + " " + r : x; if (n.length > 12) break; r = n; } // les derniers mots sont souvent les plus parlants
  r = r || t.slice(0, 12); return r.charAt(0).toUpperCase() + r.slice(1);
}
function iconeEtNom() {
  const mt = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (mt) mt.content = nomCourt(M.titre);
  const m = M.modele || (lsGet("nc_murs", {})[ID] || {}).modele || "", k = ICO_EN[m] || m;
  const l = document.querySelector('link[rel="apple-touch-icon"]');
  if (l && ICO_OK.test(k)) l.href = new URL("icons/m/" + k + "-180.png", MB_URL).href;
}
/* 19 déc 2026 (Jeremy) : une appli par mur. Proposer d'ajouter CE mur à l'écran d'accueil (icône au nom du mur). */
let maEv = null, maVu = false;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); maEv = e; montrerMurApp(); });
const maCle = () => "nc_murapp_" + ID;
function montrerMurApp() {
  if (maVu || !M?.titre || matchMedia("(display-mode: standalone)").matches || lsGet(maCle(), 0)) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (!maEv && !ios) return;
  maVu = true; const d = $("murApp");
  $("maT").textContent = d.dataset.t.replace("%s", M.titre.length > 40 ? M.titre.slice(0, 39) + "…" : M.titre);
  if (ios) { $("maS").textContent = d.dataset.ios; $("maBtn").hidden = true; }
  d.hidden = false; window.NCSTAT?.("murapp_vu", ios ? "ios" : "android");
}
$("maBtn").onclick = async () => { if (!maEv) return; window.NCSTAT?.("murapp_clic"); $("murApp").hidden = true; maEv.prompt(); const r = await maEv.userChoice.catch(() => null); if (r?.outcome === "accepted") { window.NCSTAT?.("murapp_ok"); lsSet(maCle(), 1); } maEv = null; };
$("maX").onclick = () => { $("murApp").hidden = true; lsSet(maCle(), 1); window.NCSTAT?.("murapp_ferme"); };
/* 19 déc 2026 (Jeremy) : Premium 4,99 € par mur (vidéos, mur gardé à vie), payé par lien Stripe */
const PR = $("dlgPremium");
function ouvrirPremium(src) { window.NCSTAT?.("premium_ouvrir", src); PR.showModal(); }
$("prPayer").onclick = () => { window.NCSTAT?.("premium_payer"); lsSet("nc_premium_mur", { id: ID, admin: ADMIN, t: Date.now() }); location.href = PR.dataset.pay + "?client_reference_id=" + encodeURIComponent(ID); };
$("limBtn").onclick = () => ouvrirPremium("caches");
$("pubX").onclick = () => ouvrirPremium("pub");
if ($("pubLien").tagName === "BUTTON") $("pubLien").onclick = () => ouvrirPremium("pub_lien"); else $("pubLien").addEventListener("click", () => window.NCSTAT?.("pub_clic"));
$("fVid").addEventListener("click", (e) => { if (!M.premium) { e.preventDefault(); $("dlgAdd").close(); ouvrirPremium("video"); } });
function badgePremium() { let b = $("badgePr"); if (M.premium && !b) { b = document.createElement("span"); b.id = "badgePr"; b.className = "badgePr"; b.textContent = PR.dataset.ok; $("titreTxt").after(b); } }
/* 19 déc 2026 (Jeremy) : QR code à imprimer (tables d'un mariage, d'une fête...) */
const QR_URL = new URL("qrcode.mjs", document.currentScript?.src || location.href).href;
let qrPng = "";
const SOUV = /^(livredor|guestbook|anniv|birthday|bebe|baby|depart|farewell|hommage|tribute|bapteme|christening|evjf|hen|maitresse|teacher|souvenirs|memories|vacances|holiday|mariage|wedding)$/;
async function carteQr() { // 20 déc 2026 (Jeremy) : carte à poser sur les tables, style faire-part de mariage
  const { default: qrcode } = await import(QR_URL);
  const q = qrcode(0, "M"); q.addData(lienPub()); q.make();
  const SERIF = '"Cormorant Garamond", Georgia, serif', SCRIPT = '"Pinyon Script", "Cormorant Garamond", cursive', SANS = 'Jost, Nunito, system-ui, sans-serif';
  try { await Promise.all(["400 90px \"Pinyon Script\"", "600 100px \"Cormorant Garamond\"", "italic 500 40px \"Cormorant Garamond\"", "400 34px Jost"].map((f) => document.fonts.load(f))); } catch {}
  const W = 1200, H = 1680, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const d = $("dlgQr").dataset, titre = ($("titreTxt").textContent || "NoteCork").trim();
  const OR = "#b08c50", ENCRE = "#22332c", SAUGE = "#7d9479";
  // papier ivoire
  x.fillStyle = "#fbf8f4"; x.fillRect(0, 0, W, H);
  let r = 11; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 5000; i++) { x.fillStyle = rnd() < 0.5 ? "rgba(176,140,80,.05)" : "rgba(255,255,255,.5)"; x.fillRect(rnd() * W, rnd() * H, 2, 2); }
  // double cadre doré
  x.strokeStyle = OR; x.lineWidth = 3; x.strokeRect(60, 60, W - 120, H - 120); x.lineWidth = 1.5; x.strokeRect(80, 80, W - 160, H - 160);
  // brins d'eucalyptus dans 2 coins
  const brin = (bx, by, ang, k) => { x.save(); x.translate(bx, by); x.rotate(ang); x.scale(k, k);
    x.strokeStyle = SAUGE; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(10, -90, -12, -190, 6, -300); x.stroke();
    for (let j = 0; j < 10; j++) { const yy = -18 - j * 28, cote = j % 2 ? 1 : -1; x.save(); x.translate(cote * 16 + (j % 3) * 1.5, yy); x.rotate(cote * 0.5);
      x.fillStyle = `rgba(125,148,121,${0.55 + (j % 3) * 0.15})`; x.beginPath(); x.ellipse(0, 0, 17 - j * 0.8, 10 - j * 0.4, 0, 0, 7); x.fill(); x.restore(); }
    x.restore(); };
  brin(150, 380, -0.55, 0.95); brin(W - 150, H - 330, 2.6, 0.95);
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  const ligne = (t, y, font, max, lh) => { x.font = font; const mots = t.split(" "); let l = "", ys = y;
    for (const m of mots) { const e = l ? l + " " + m : m; if (x.measureText(e).width > max && l) { x.fillText(l, W / 2, ys); l = m; ys += lh; } else l = e; } x.fillText(l, W / 2, ys); return ys; };
  const nbl = (t, font, max) => { x.font = font; let l = "", k = 1; for (const m of t.split(" ")) { const e = l ? l + " " + m : m; if (x.measureText(e).width > max && l) { k++; l = m; } else l = e; } return k; };
  // titre du livre d'or, puis l'invitation en écriture calligraphiée
  x.fillStyle = ENCRE;
  let y = ligne(titre, 300, `600 ${titre.length > 22 ? 78 : 96}px ${SERIF}`, W - 380, titre.length > 22 ? 84 : 100);
  x.fillStyle = OR; x.fillRect(W / 2 - 70, y + 42, 140, 2); x.beginPath(); x.arc(W / 2, y + 43, 6, 0, 7); x.fill();
  x.fillStyle = OR; y = ligne(d.h, y + 150, `400 82px ${SCRIPT}`, W - 300, 92);
  // QR
  const txt = d.p, hTxt = nbl(txt, `italic 500 40px ${SERIF}`, W - 360) * 52, bas = H - 230;
  const place = Math.max(420, Math.min(640, bas - hTxt - 70 - (y + 60)));
  const n = q.getModuleCount(), cell = Math.floor(place / (n + 4)), tot = cell * (n + 4), ox = Math.round((W - tot) / 2), oy = Math.round(y + 60);
  x.fillStyle = "#fff"; x.fillRect(ox - 4, oy - 4, tot + 8, tot + 8); x.strokeStyle = OR; x.lineWidth = 1.5; x.strokeRect(ox - 16, oy - 16, tot + 32, tot + 32);
  x.fillStyle = ENCRE; x.beginPath(); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if (q.isDark(i, k)) x.rect(ox + (k + 2) * cell, oy + (i + 2) * cell, cell, cell); x.fill();
  x.fillStyle = "#3d4d46"; ligne(txt, oy + tot + 90, `italic 500 40px ${SERIF}`, W - 360, 52);
  // pied
  x.fillStyle = "#6c7a73"; x.font = `400 28px ${SANS}`; x.fillText(d.bas + "  -  notecork.com", W / 2, H - 130);
  qrPng = c.toDataURL("image/png"); $("qrImg").src = qrPng;
}
$("qrOuvrir").onclick = async () => { window.NCSTAT?.("qr_ouvrir"); $("dlgShare").close(); $("dlgQr").showModal(); try { await carteQr(); } catch { toast(L.err); } };
$("qrDl").onclick = () => { if (!qrPng) return; window.NCSTAT?.("qr_dl"); const a = document.createElement("a"); a.href = qrPng; a.download = "notecork-qr.png"; document.body.appendChild(a); a.click(); a.remove(); };
$("qrPrint").onclick = () => { if (!qrPng) return; window.NCSTAT?.("qr_print"); const w = window.open("", "_blank"); if (!w) { $("qrDl").click(); return; }
  w.document.write(`<!doctype html><title>QR</title><style>@page{margin:10mm}body{margin:0;display:grid;place-items:center;min-height:100vh}img{max-width:100%;max-height:96vh}</style><img src="${qrPng}" onload="setTimeout(()=>print(),200)">`); w.document.close(); };
/* 19 déc 2026 (Jeremy) : partager par WhatsApp, Messenger, SMS, e-mail, Telegram ou le menu du téléphone */
if (navigator.share) $("reseaux").querySelector('[data-r="natif"]').hidden = false;
$("reseaux").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const r = b.dataset.r, u = lienPub(), titre = ($("titreTxt").textContent || "NoteCork").trim();
  const msg = $("reseaux").dataset.msg.replace("{titre}", titre), tout = msg + " " + u, E = encodeURIComponent;
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  window.NCSTAT?.("partager_" + r);
  if (r === "natif") { navigator.share({ title: titre, text: msg, url: u }).catch(() => {}); return; }
  const url = {
    wa: "https://wa.me/?text=" + E(tout),
    ms: mobile ? "fb-messenger://share/?link=" + E(u) : "https://www.facebook.com/sharer/sharer.php?u=" + E(u),
    sms: "sms:?&body=" + E(tout),
    mail: "mailto:?subject=" + E(titre) + "&body=" + E(tout),
    tg: "https://t.me/share/url?url=" + E(u) + "&text=" + E(msg),
  }[r];
  if (r === "sms" || r === "mail" || (r === "ms" && mobile)) location.href = url; else window.open(url, "_blank", "noopener");
});
$("envoyerLien").onclick = async () => { const em = $("mailAdmin").value.trim(); if (!em) return; const j = await api({ action: "envoyer_lien", id: ID, admin: ADMIN, email: em }); toast(j.envoye ? L.lien : L.err); };
/* mode classe */
$("bClasse").onclick = () => { $("optMod").checked = M.moder; $("optFerme").checked = M.ferme; $("optAnon").checked = M.anon; $("dlgClasse").showModal(); };
["optMod", "optFerme", "optAnon"].forEach((i) => $(i).addEventListener("change", async () => {
  await api({ action: "reglages", id: ID, admin: ADMIN, set: { moder: $("optMod").checked, ferme: $("optFerme").checked, anon: $("optAnon").checked } });
  maj = ""; await charger(true);
}));
async function supprimerMur() { if (!confirm(L.supprMur)) return; window.NCSTAT?.("supprimer_mur"); const j = await api({ action: "supprimer_mur", id: ID, admin: ADMIN }); if (!j.ok) { toast(L.err); return; } delete murs[ID]; lsSet("nc_murs", murs); toast(L.supprimeMur); setTimeout(() => (location.href = "../"), 900); }
$("supprMur").onclick = supprimerMur;
$("bSuppr").onclick = supprimerMur;
function drawVal() {
  const ls = notes.filter((n) => !n.ok);
  $("valL").innerHTML = ls.length ? ls.map((n) => `<li><b>${esc(n.a || L.anon)}</b><span>${esc(n.t)}</span>${n.media ? `<span>📎 ${esc(n.media.nom)}</span>` : ""}<div class="row"><button class="btn" data-ok="${n.id}" type="button">${esc(L.ok)}</button><button class="btn l" data-no="${n.id}" type="button">${esc(L.refuser)}</button></div></li>`).join("") : `<li>${esc(L.rien)}</li>`;
}
$("bValider").onclick = () => { drawVal(); $("dlgVal").showModal(); };
$("valL").addEventListener("click", async (e) => {
  const ok = e.target.dataset.ok, no = e.target.dataset.no; if (!ok && !no) return;
  const id = +(ok || no); await api({ action: "valider", id: ID, admin: ADMIN, note: id, ok: !!ok });
  if (ok) notes.find((n) => n.id === id).ok = true; else notes = notes.filter((n) => n.id !== id);
  drawVal(); dessiner(); maj = "";
});
/* export */
$("bExport").onclick = () => $("dlgExport").showModal();
$("expPdf").onclick = () => { window.NCSTAT?.("export", "pdf"); $("dlgExport").close(); setTimeout(() => window.print(), 200); };
$("expCsv").onclick = () => { window.NCSTAT?.("export", "csv");
  const q = (s) => '"' + String(s ?? "").replace(/"/g, '""') + '"';
  const rows = [[EN ? "Column" : "Colonne", EN ? "Text" : "Texte", EN ? "Author" : "Auteur", EN ? "File" : "Fichier", "👍", "❤️", "😂", EN ? "Comments" : "Commentaires"]]
    .concat(notes.filter((n) => n.ok).map((n) => [M.cols[n.col] || "", n.t, n.a, n.media?.url || "", n.re?.l || 0, n.re?.h || 0, n.re?.r || 0, coms.filter((c) => c.n === n.id).map((c) => (c.a ? c.a + " : " : "") + c.t).join(" | ")]));
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(q).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (M.titre || "notecork").replace(/[^\w\- ]+/g, "").slice(0, 40) + ".csv"; a.click(); toast(L.exporte);
};
/* direct */
let tim = null;
const boucle = () => { tim = setTimeout(async () => { if (!document.hidden) await charger(false); boucle(); }, 4000); };
function stop() { clearTimeout(tim); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) charger(false); });
const ro = new ResizeObserver(() => { if (M && vue === "libre" && !d) dessiner(); }); ro.observe(mur);
let gal = [], galI = 0;
function montrerGal() { $("grandImg").src = gal[galI]; $("grandPos").textContent = gal.length > 1 ? (galI + 1) + " / " + gal.length : ""; $("grandPrec").hidden = $("grandSuiv").hidden = gal.length < 2; }
$("grandPrec").onclick = (e) => { e.stopPropagation(); galI = (galI - 1 + gal.length) % gal.length; montrerGal(); };
$("grandSuiv").onclick = (e) => { e.stopPropagation(); galI = (galI + 1) % gal.length; montrerGal(); };
$("grandImg").onclick = (e) => { if (gal.length < 2) return; e.stopPropagation(); galI = (galI + (e.offsetX < e.target.clientWidth / 3 ? -1 : 1) + gal.length) % gal.length; montrerGal(); };
/* 19 déc 2026 (Jeremy) : style « souvenirs » (polaroïds, cartes, couverture, diaporama) pour les murs de souvenirs */
const TONS = { mariage: "rose", wedding: "rose", livredor: "rose", guestbook: "rose", evjf: "rose", hen: "rose", bebe: "ciel", baby: "ciel", bapteme: "ciel", christening: "ciel", hommage: "nuit", tribute: "nuit" };
function modeleMur() { return M.modele || (lsGet("nc_murs", {})[ID] || {}).modele || ""; }
function estSouv() { return SOUV.test(modeleMur()); }
function themeSouv() {
  const s = estSouv(); document.body.classList.toggle("souv", s);
  document.body.dataset.ton = s ? TONS[modeleMur()] || "creme" : "";
  $("bDiapo").hidden = !s; $("bDiapo").textContent = "▶ " + L.diapo; couverture();
}
function couverture() {
  const c = $("couv"); if (!c || !M) return;
  const ok = notes.filter((n) => n.ok && n.id > 0), ph = ok.filter((n) => n.media?.type === "image" && /^https:\/\/txvrlvcxfnylnrpdrxtt\.supabase\.co\//.test(n.media.url)).sort((a, b) => a.id - b.id)[0];
  if (!estSouv() || vue === "liste" || !ph) { c.hidden = true; return; }
  c.hidden = false; c.style.backgroundImage = `url("${ph.media.url.replace(/"/g, "")}")`;
  $("couvT").textContent = M.titre || ""; $("couvN").textContent = ok.length === 1 ? L.nSouv1 : L.nSouv.replace("%s", ok.length);
}
let dIdx = 0, dTimer = 0, dListe = [];
function diapoAfficher() {
  clearTimeout(dTimer); const n = dListe[dIdx], b = $("diapoCorps"); if (!n) return;
  const [, txt] = lien(n.t), m = n.media, auteur = [n.a || (M.anon ? L.anon : ""), dateNote(n)].filter(Boolean).join(", ");
  let h = "";
  if (m?.type === "image") h = `<img src="${esc(n.pu || m.url)}" alt="">`;
  else if (m?.type === "video") h = `<video src="${esc(m.url)}" autoplay playsinline controls></video>`;
  h += txt || auteur ? `<div class="dc${m && m.type !== "fichier" ? "" : " seul"}">${txt ? `<p>${esc(txt)}</p>` : ""}${auteur ? `<small>${esc(auteur)}</small>` : ""}</div>` : "";
  b.innerHTML = h; $("diapoPos").textContent = (dIdx + 1) + " / " + dListe.length;
  const v = b.querySelector("video");
  if (v) v.onended = () => diapoSuivant(1); else dTimer = setTimeout(() => diapoSuivant(1), m?.type === "image" ? 6000 : 7000);
}
function diapoSuivant(k) { dIdx = (dIdx + k + dListe.length) % dListe.length; diapoAfficher(); }
$("bDiapo").addEventListener("click", () => {
  dListe = notes.filter((n) => n.ok && n.id > 0 && (n.t || n.media)).sort((a, b) => a.id - b.id).flatMap((n) => { const ph = photosDe(n.media); return ph.length > 1 ? ph.map((p, i) => ({ ...n, pu: p.url, t: i ? "" : n.t, a: n.a })) : [n]; }); if (!dListe.length) return toast(L.vide);
  dIdx = 0; const d = $("diapo"); d.showModal(); try { d.requestFullscreen?.(); } catch (e) {} diapoAfficher(); window.NCSTAT?.("diaporama");
});
$("diapo").addEventListener("click", (e) => {
  if (e.target.closest("#diapoX")) { $("diapo").close(); return; }
  if (e.target.closest("video")) return;
  diapoSuivant(e.clientX < innerWidth / 3 ? -1 : 1);
});
$("diapo").addEventListener("close", () => { clearTimeout(dTimer); $("diapoCorps").innerHTML = ""; if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); });
document.addEventListener("keydown", (e) => { if (!$("diapo").open) return; if (e.key === "ArrowRight") diapoSuivant(1); if (e.key === "ArrowLeft") diapoSuivant(-1); });
if (!/^[a-z0-9]{6,12}$/.test(ID)) location.href = "../"; else { charger(true); boucle(); }
}
