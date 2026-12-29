/* Oyla (29 déc 2026) : assistant perso et pro avec une mémoire.
   Sans compte : tout reste sur l'appareil (localStorage), seule la discussion passe par l'IA (fonction vtt), sans être gardée.
   Avec compte (code par e-mail) : mémoire, tâches, projets et discussions synchronisés entre les appareils.
   Onglets : Assistant, Agenda, Tâches, Mémoire, Moi. Outils ouverts dans la discussion quand on les demande. */
(function () {
  window.OYI = {"🔗": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>',"🔔": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',"📲": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M12 8v6M9.5 11.5 12 14l2.5-2.5"/></svg>',"👤": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',"🔒": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',"👥": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 6.2a3 3 0 0 1 0 5.6M17 19a5.5 5.5 0 0 0-2-4.2"/></svg>',"📣": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/></svg>',"📎": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5l-8.2 8.2a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/></svg>',"📄": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',"🌍": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',"🔳": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-4M14 18v2"/></svg>',"📮": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',"🎁": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/></svg>',"🧩": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4a2 2 0 0 1 4 0v2h4v4h-2a2 2 0 0 0 0 4h2v4h-4v-2a2 2 0 0 0-4 0v2H6v-4h2a2 2 0 0 0 0-4H6V6h4z"/></svg>'};
  document.querySelectorAll("[data-ic]").forEach(function (el) { el.innerHTML = window.OYI[el.dataset.ic] || ""; });
  "use strict";
  var API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/vtt";
  var TMAIL = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/tmail";
  var KEY = "vtt.v2";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = load();

  function load() {
    var d = { items: [], projets: [], chat: [], conv: "", convs: [], tok: "", user: null, since: "", lastPush: 0, dev: "", esp: "perso", web: true, n: 0, iosHide: false, draft: "", morpion: { v: 0, d: 0, n: 0, niv: 1 }, jb: "", rapDay: "", parties: {} };
    try {
      var j = JSON.parse(localStorage.getItem(KEY) || "null");
      if (j) { for (var k in d) if (!(k in j)) j[k] = d[k]; return j; }
      var old = JSON.parse(localStorage.getItem("vtt.v1") || "null"); // ancienne version : on récupère ce qui était rangé
      if (old && old.items) d.items = old.items.map(function (i) { return { id: i.id, txt: i.txt, tas: i.tas === "boite" ? "lacher" : i.tas, genre: i.tas === "lacher" ? "souci" : i.tas === "tard" ? "idee" : "tache", cat: "Divers", due: i.due ? ymd(new Date(i.due)) : null, heure: i.heure || null, done: !!i.done, priorite: 2, certain: true, espace: "perso", maj: Date.now(), at: i.at || Date.now() }; });
    } catch (e) {}
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function uid(p) { S.n = (S.n || 0) + 1; return (p || "i") + Date.now().toString(36) + S.n + Math.random().toString(36).slice(2, 5); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  if (!S.dev) S.dev = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);

  /* ---------- dates ---------- */
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function pad(n) { return String(n).padStart(2, "0"); }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fromYmd(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function diff(s) { var a = fromYmd(s), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((a - b) / 86400000); }
  function hLab(h) { if (!h) return ""; var p = h.split(":"); return (+p[0]) + "\u00a0h" + (p[1] !== "00" ? "\u00a0" + p[1] : ""); }
  function dLab(s, h) {
    if (!s) return "";
    var n = diff(s), d = fromYmd(s), l;
    if (n < 0) l = "En retard"; else if (n === 0) l = "Aujourd'hui"; else if (n === 1) l = "Demain";
    else if (n < 7) l = cap(JOURS[d.getDay()]); else l = cap(JOURS[d.getDay()]) + " " + d.getDate() + " " + MOIS[d.getMonth()];
    return h && n >= 0 ? l + " à " + hLab(h) : l;
  }

  /* ---------- appels serveur ---------- */
  function call(a, body) {
    body = body || {}; body.a = a; if (S.tok) body.t = S.tok;
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; if (r.status === 401 && S.tok) deco(true); return j; }); });
  }

  window.VTT = { zone: zone, deco: function () { deco(); },  iaNouvelle: function () { nouvelle(); }, iaOuvrir: function (id) { iaOuvrir(id); }, iaTitre: function () { iaTitre(); }, call: call, toast: function (m) { toast(m); }, go: function (v) { go(v); }, renderChat: function () { renderChat(); }, save: function () { save(); }, cur: function () { return cur; } };
  Object.defineProperty(window.VTT, "S", { get: function () { return S; } });
  var toastT;
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3400); }

  /* ---------- texte enrichi (gras, listes, liens) ---------- */
  // retire les blocs techniques « ### {...} » que l'IA laisse parfois dans son texte
  function propreTxt(s) {
    s = String(s || ""); var out = "", i = 0;
    while (i < s.length) {
      var k = s.indexOf("###", i); if (k < 0) { out += s.slice(i); break; }
      var j = k + 3; while (j < s.length && /\s/.test(s[j])) j++;
      if (s[j] !== "{") { out += s.slice(i, j); i = j; continue; }
      var d = 0, q = false, e = j;
      for (; e < s.length; e++) { var c = s[e]; if (q) { if (c === "\\") e++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === "{") d++; else if (c === "}") { d--; if (!d) break; } }
      out += s.slice(i, k); i = e + 1;
    }
    return out.replace(/```(json)?/g, "").replace(/\n{3,}/g, "\n\n").trim();
  }
  function md(s) {
    var lines = esc(propreTxt(s)).split("\n"), out = [], list = null, tab = null;
    function inl(x) {
      return x.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s.,;:!?)]|$)/g, "$1<i>$2</i>")
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    }
    function finList() { if (list) { out.push("</" + list + ">"); list = null; } }
    function finTab() {
      if (!tab) return;
      var rows = tab.filter(function (r) { return !/^\s*\|?\s*:?-{2,}/.test(r); }).map(function (r) { return r.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map(function (c) { return c.trim(); }); });
      var head = rows.shift() || [];
      out.push('<div class="mdtab"><table><thead><tr>' + head.map(function (c) { return "<th>" + inl(c) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + inl(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>");
      tab = null;
    }
    lines.forEach(function (l) {
      if (/^\s*\|.*\|\s*$/.test(l)) { finList(); (tab = tab || []).push(l); return; }
      finTab();
      var h = l.match(/^\s*(#{1,4})\s+(.*)$/);
      if (h) { finList(); out.push('<p class="mdh' + Math.min(h[1].length, 3) + '">' + inl(h[2].replace(/\s*#+\s*$/, "")) + "</p>"); return; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { finList(); out.push('<hr class="mdhr">'); return; }
      var m = l.match(/^\s*(?:[-•*]|(\d+)[.)])\s+(.*)$/);
      if (m) { var t = m[1] ? "ol" : "ul"; if (list !== t) { finList(); out.push("<" + t + ">"); list = t; } out.push("<li>" + inl(m[2]) + "</li>"); return; }
      finList();
      out.push(l.trim() ? "<p>" + inl(l) + "</p>" : "");
    });
    finList(); finTab();
    return out.join("");
  }

  /* ---------- éléments rangés ---------- */
  var COUL = { faire: "#5B4BC4", tard: "#8FB8DE", lacher: "#C9B8F0" };
  var GNOM = { tache: "Tâche", idee: "Idée", souci: "Souci", rdv: "Rendez-vous", info: "Info", note: "Note", decision: "Décision", preference: "Préférence", objectif: "Objectif" };
  function vivants() { return S.items.filter(function (i) { return !i.deleted; }); }
  function dansEsp(i) { return (i.espace || "perso") === S.esp; }
  function byId(id) { return S.items.filter(function (i) { return i.id === id; })[0]; }
  function touch(i) { i.maj = Date.now(); save(); pushSoon(); }
  function addItem(r, source) {
    var it = { id: r.id || uid("i"), txt: String(r.txt || "").slice(0, 300), details: r.details || null, genre: r.genre || "tache", cat: r.cat || "Divers", tas: r.tas || "faire",
      due: r.due || r.date || null, heure: (r.due || r.date) ? (r.heure || null) : null, priorite: r.priorite || 2, done: !!r.done, certain: r.certain !== false,
      projet_id: r.projet_id || null, espace: r.espace || S.esp, source: source || r.source || null, maj: Date.now(), at: Date.now() };
    var ex = byId(it.id); if (ex) return ex.id;
    S.items.push(it); return it.id;
  }

  /* ---------- fichier calendrier (.ics) ---------- */
  function ics(i) {
    var d = fromYmd(i.due), st, en, al;
    var f = function (x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + "T" + pad(x.getHours()) + pad(x.getMinutes()) + "00"; };
    if (i.heure) { var p = i.heure.split(":"); d.setHours(+p[0], +p[1], 0, 0); st = "DTSTART:" + f(d); en = "DTEND:" + f(new Date(d.getTime() + 3600000)); al = "-PT30M"; }
    else { var n = new Date(d); n.setDate(n.getDate() + 1); st = "DTSTART;VALUE=DATE:" + ymd(d).replace(/-/g, ""); en = "DTEND;VALUE=DATE:" + ymd(n).replace(/-/g, ""); al = "PT9H"; }
    var t = String(i.txt).replace(/[\\,;]/g, function (c) { return "\\" + c; }).replace(/\n/g, " ");
    var c = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JDJWeb//Vide ta tete//FR", "BEGIN:VEVENT", "UID:" + i.id + "@videtatete", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      st, en, "SUMMARY:" + t, "DESCRIPTION:Rappel de Oyla", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + t, "TRIGGER:" + al, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(c);
  }
  var ICAL = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  var IOK = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var IX = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- documents (PDF, Word) ---------- */
  function nomFichier(t) { return (String(t || "document").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "document").slice(0, 60); }
  function telecharger(nom, blob) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function wordDoc(doc) {
    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + esc(doc.titre) + '</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4}p{margin:0 0 8pt}</style></head><body>' +
      esc(doc.contenu).split("\n").map(function (l) { return "<p>" + (l.trim() ? l.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") : "&nbsp;") + "</p>"; }).join("") + "</body></html>";
    telecharger(nomFichier(doc.titre) + ".doc", new Blob(["\ufeff", html], { type: "application/msword" }));
  }
  var pdfLib = null;
  function pdfDoc(doc) {
    function go() {
      var J = window.jspdf.jsPDF, p = new J({ unit: "mm", format: "a4" }), y = 22, W = 170;
      p.setFont("helvetica", "normal"); p.setFontSize(11);
      String(doc.contenu).replace(/\*\*(.+?)\*\*/g, "$1").split("\n").forEach(function (l) {
        var parts = l.trim() ? p.splitTextToSize(l, W) : [""];
        parts.forEach(function (x) { if (y > 280) { p.addPage(); y = 22; } p.text(x, 20, y); y += 5.6; });
        if (!l.trim()) y += 1.5;
      });
      p.save(nomFichier(doc.titre) + ".pdf");
    }
    if (window.jspdf) return go();
    if (pdfLib) return pdfLib.then(go);
    toast("Préparation du PDF...");
    pdfLib = new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    pdfLib.then(go).catch(function () { pdfLib = null; toast("Le PDF n'a pas pu être créé. Essaie le format Word."); });
  }

  /* ---------- navigation ---------- */
  var cur = "assistant";
  var TAB = {};
  function go(v, push) {
    if (!document.getElementById("v-" + v) || v === "assistant") v = "messages";
    cur = v;
    document.body.classList.toggle("vue-msg", v === "messages" || v === "salon" || v === "assistant"); document.body.classList.toggle("vue-tabs", v === "messages" || v === "profil"); document.body.classList.toggle("vue-fixe", v === "salon" || v === "assistant"); document.body.classList.toggle("vue-moi", v === "moi" || v === "bienvenue"); document.body.classList.toggle("vue-msg", ["messages", "salon", "assistant", "profil"].indexOf(v) >= 0);
    $$(".view").forEach(function (el) { el.hidden = el.dataset.view !== v; });
    var tab = TAB[v] || v;
    $$(".tabs button").forEach(function (b) { if (b.dataset.go === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    render();
    if (v === "cv" && window.VTT.cvVue) window.VTT.cvVue();
    if (v === "langue" && window.VTT.langueVue) window.VTT.langueVue();
    if (v === "outils" && window.VTT.outilsVue) window.VTT.outilsVue();
    if (v === "projets") renderPageProjets();
    if (v === "qr" && window.VTT.qrVue) window.VTT.qrVue();
    if (v === "messages" && window.VTT.messagesVue) window.VTT.messagesVue();
    if (window.VTT.quitteVue) window.VTT.quitteVue(v);
    if (v === "profil" && window.VTT.profilVue) window.VTT.profilVue();
    if (v === "outil" && window.VTT.outilVue) window.VTT.outilVue();
    if (push !== false && location.hash !== "#" + v) history.pushState(null, "", "#" + v);
    if (v !== "assistant") window.scrollTo(0, 0); else bas(true);
    vvMaj();
  }
  function vvMaj() { var w = window.visualViewport, st = document.documentElement.style; if (!w) return; st.setProperty("--vvh", w.height + "px"); st.setProperty("--vvt", w.offsetTop + "px"); }
  if (window.visualViewport) { window.visualViewport.addEventListener("resize", function () { var z = document.body.classList.contains("vue-fixe") ? zone() : null, b = z && z.scrollHeight - z.scrollTop - z.clientHeight < 80; vvMaj(); if (b) z.scrollTop = z.scrollHeight; }); window.visualViewport.addEventListener("scroll", vvMaj); }
  // clavier ouvert : on cache la barre d'onglets (sinon elle remonte au-dessus du clavier)
  function estChamp(el) { return el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !/^(checkbox|radio|button|submit|file|range)$/.test(el.type))); }
  document.addEventListener("focusin", function (e) { if (estChamp(e.target)) document.body.classList.add("clavier"); });
  document.addEventListener("focusout", function () { setTimeout(function () { if (!estChamp(document.activeElement)) document.body.classList.remove("clavier"); }, 80); });
  document.addEventListener("focusin", function () { if (document.body.classList.contains("vue-fixe")) setTimeout(function () { window.scrollTo(0, 0); vvMaj(); }, 50); });
  window.addEventListener("popstate", function () { if (/^#i=/.test(location.hash)) return; go((location.hash || "#messages").slice(1), false); });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });

  /* ---------- espaces Perso / Pro ---------- */
  function renderEsp() { $("#espBadge").textContent = S.esp === "pro" ? "Pro" : ""; $$(".espace button").forEach(function (b) { b.setAttribute("aria-checked", b.dataset.esp === S.esp ? "true" : "false"); }); document.body.classList.toggle("pro", S.esp === "pro"); }
  $$(".espace button").forEach(function (b) { b.addEventListener("click", function () { if (S.esp === b.dataset.esp) return; S.esp = b.dataset.esp; save(); renderEsp(); renderHist(); render(); toast(S.esp === "pro" ? "Espace Pro : travail, clients, business." : "Espace Perso : vie privée, famille, maison."); }); });

  /* ======================= ASSISTANT ======================= */
  var dump = $("#dump"), chat = $("#chat"), busy = false, pj = null, pos = null;
  dump.value = S.draft || "";
  function grow() { dump.style.height = "auto"; dump.style.height = Math.min(dump.scrollHeight, 200) + "px"; }
  dump.addEventListener("input", function () { S.draft = dump.value; save(); grow(); });
  dump.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer:fine)").matches) { e.preventDefault(); send(); } });

  function accueil() {
    return "Salut ! Pose-moi une question, demande-moi un texte, un conseil, une idée. Le bouton + ouvre mes outils : CV, langues, QR code, mail jetable, et des mini-outils que je fabrique pour toi.";
  }
  var SUGG = { perso: ["Je suis débordé, aide-moi à trier", "Organise ma semaine", "Trouve un resto près de moi", "Écris une lettre de réclamation"], pro: ["Aide-moi à clarifier mon idée de business", "Écris un mail de relance client", "Fais le point sur mes projets", "Trouve-moi des offres d'emploi"] };

  function bulle(m, k, L) {
    if (m.r === "me") return '<div class="msg me" data-k="' + k + '">' + esc(m.t) + (m.pj ? '<span class="pjtag">' + esc(m.pj) + "</span>" : "") + "</div>";
    var h = '<div class="msg ai">' + md(m.t) + '</div>' + (m.local ? "" : '<button type="button" class="partlien" data-part="' + k + '">Partager</button>');
    if (m.img) h += '<div class="imgbox"><img src="' + esc(m.img) + '" alt="Image créée par l\'assistant" loading="lazy"><div class="row3"><button type="button" class="cal" data-imgdl="' + k + '">Télécharger</button><button type="button" class="cal" data-part="' + k + '">Partager</button></div></div>';
    if (m.aide) h += '<div class="help">Tu n\'es pas seul. Appelle le <a href="tel:3114">3114</a>, gratuit, 24 h/24, pour parler à quelqu\'un. En cas d\'urgence : <a href="tel:15">15</a> ou <a href="tel:112">112</a>.</div>';
    if (m.doc) h += '<div class="docu"><p><b>' + esc(m.doc.titre) + '</b></p><p class="ap">' + esc(m.doc.contenu.slice(0, 220)) + (m.doc.contenu.length > 220 ? "..." : "") + '</p><div class="row3"><button type="button" class="cal" data-doc="pdf" data-k="' + k + '">PDF</button><button type="button" class="cal" data-doc="word" data-k="' + k + '">Word</button><button type="button" class="cal" data-doc="copie" data-k="' + k + '">Copier</button>' + (navigator.share ? '<button type="button" class="cal" data-doc="part" data-k="' + k + '">Partager</button>' : "") + "</div></div>";
    var got = [];
    if (got.length) h += '<div class="got"><p>J\'ai rangé pour toi :</p><ul>' + got.map(function (i) {
      return '<li><i style="background:' + (COUL[i.tas] || "#C9B8F0") + '"></i><span>' + esc(i.txt) + "<small>" + esc(i.due ? dLab(i.due, i.heure) : (GNOM[i.genre] || "") + " · " + i.cat) + (i.certain ? "" : " · à confirmer") + "</small></span>" +
        (i.due ? '<button type="button" class="cal" data-cal="' + esc(i.id) + '">' + ICAL + "Agenda</button>" : "") + "</li>";
    }).join("") + "</ul></div>";
    if (m.produits && m.produits.length) h += '<div class="prods">' + m.produits.map(function (p, i) { return '<a class="prod" href="https://www.amazon.fr/s?k=' + encodeURIComponent(p.recherche || p.nom) + '&tag=malistebebe-21" target="_blank" rel="noopener sponsored"><span class="pn">' + (i + 1) + '</span><span class="pt"><b>' + esc(p.nom) + "</b>" + (p.pourquoi ? "<small>" + esc(p.pourquoi) + "</small>" : "") + '<em>' + (p.prix ? esc(p.prix) + " · " : "") + 'Voir sur Amazon</em></span></a>'; }).join("") + '<p class="prodsnote">Liens partenaires Amazon.</p></div>';
    if (false) h += carteHtml(m.outil) + '<button type="button" class="ouvre" data-go="' + m.outil + '">Ouvrir la page ' + ({ taches: "Mes tâches", agenda: "Mon agenda", memoire: "Ma mémoire", projets: "Mes projets" }[m.outil] || "") + "</button>";
    else if (m.outil === "qr") h += window.VTT.qrCarte ? window.VTT.qrCarte(m.param || "") : "";
    else if (m.outil === "quiz" && m.jeu) h += quizHtml(k);
    else if (m.outil === "cv") h += window.VTT.cvCarte ? window.VTT.cvCarte(m.param || "") : "";
    else if (m.outil === "langue") h += window.VTT.langueCarte ? window.VTT.langueCarte(m.param || "") : "";
    else if (m.outil === "app") h += window.VTT.outilCarte ? window.VTT.outilCarte(m, k) : "";
    else if (m.outil && k === L.length - 1) h += outilHtml(m.outil);
    if (m.choix && m.choix.length && k === L.length - 1 && !busy) h += '<div class="chips">' + m.choix.map(function (c) { return '<button type="button" class="chip" data-chip="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div>";
    return h;
  }
  function renderChat() {
    var L = S.chat;
    var h = L.length ? L.map(bulle).join("") : '<div class="msg ai">' + md(accueil()) + '</div>';
    if (busy) h += '<div class="msg ai wait" aria-label="L\'assistant réfléchit"><span>●</span> <span>●</span> <span>●</span><em>' + (pj ? "Je lis ton document..." : "Je réfléchis...") + "</em></div>";
    chat.innerHTML = h;
    $("#sendBtn").disabled = busy;
    $("#fineTxt").textContent = "";
    if (L.length && L[L.length - 1].outil) initOutil(L[L.length - 1].outil);
    L.forEach(function (m, k) { if (m.outil === "quiz" && m.jeu) quizRender(k); });
  }
  // tout en bas de la page (la zone de saisie reste collée en bas, rien n'est caché dessous)
  // zone qui défile : le fil de la conversation (appli fixe, le clavier ne fait rien bouger) ou la page
  function zone() { var b = document.body; if (b.classList.contains("vue-fixe")) return cur === "salon" ? $("#slFil") : $("#chat"); return document.scrollingElement || document.documentElement; }
  function bas(now) { setTimeout(function () { var z = zone(); z.scrollTo({ top: z.scrollHeight, behavior: now ? "auto" : "smooth" }); }, 30); }
  // début de la dernière réponse en haut de l'écran : on lit la réponse depuis son début, sans avoir à remonter ni redescendre
  function debutReponse() { setTimeout(function () { var L = chat.querySelectorAll(".msg.ai"), m = L[L.length - 1]; if (!m) return bas(); var z = zone(), y = z === chat ? m.offsetTop - chat.offsetTop - 12 : m.getBoundingClientRect().top + window.scrollY - 12; z.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }, 40); }

  chat.addEventListener("click", function (e) {
    if (e.target.closest("[data-tirouvre]")) { if (window.VTT.tirage) window.VTT.tirage(); return; }
    var c = e.target.closest("[data-chip]");
    if (c && !busy) { dump.value = c.dataset.chip; send(); return; }
    var d = e.target.closest("[data-doc]");
    if (d) {
      var m = S.chat[+d.dataset.k]; if (!m || !m.doc) return;
      if (d.dataset.doc === "pdf") pdfDoc(m.doc);
      if (d.dataset.doc === "word") wordDoc(m.doc);
      if (d.dataset.doc === "copie") { try { navigator.clipboard.writeText(m.doc.contenu); toast("Texte copié."); } catch (x) { toast("Copie impossible sur ce navigateur."); } }
      if (d.dataset.doc === "part") navigator.share({ title: m.doc.titre, text: m.doc.contenu }).catch(function () {});
      return;
    }
    var pt = e.target.closest("[data-part]");
    if (pt) { partager(+pt.dataset.part); return; }
    var dl = e.target.closest("[data-imgdl]");
    if (dl) { var mi = S.chat[+dl.dataset.imgdl]; fetch(mi.img).then(function (r) { return r.blob(); }).then(function (bl) { telecharger("image-vide-ta-tete.webp", bl); }).catch(function () { window.open(mi.img, "_blank"); }); return; }
    var me = e.target.closest(".msg.me");
    if (me) menuMsg(+me.dataset.k);
  });

  // Modifier ou supprimer un de ses messages (et la réponse qui suit)
  function menuMsg(k) {
    var m = S.chat[k]; if (!m || busy) return;
    var old = $(".msgmenu"); if (old) old.remove();
    var el = chat.querySelector('.msg.me[data-k="' + k + '"]');
    var box = document.createElement("div"); box.className = "msgmenu";
    box.innerHTML = '<button type="button" data-mm="edit">Modifier</button><button type="button" data-mm="del">Supprimer</button><button type="button" data-mm="copy">Copier</button>';
    el.after(box);
    box.addEventListener("click", function (e) {
      var a = e.target.dataset.mm; if (!a) return;
      if (a === "copy") { try { navigator.clipboard.writeText(m.t); toast("Copié."); } catch (x) {} box.remove(); return; }
      var suite = S.chat[k + 1] && S.chat[k + 1].r === "ai" ? 2 : 1;
      var gone = S.chat.splice(k, suite);
      if (S.tok) gone.forEach(function (g) { if (g.id) call("msg_del", { id: g.id }); });
      if (a === "edit") { dump.value = m.t; S.draft = m.t; grow(); dump.focus(); toast("Corrige ton message puis renvoie-le."); }
      else toast("Message supprimé.");
      save(); renderChat();
    });
  }

  function send() {
    var txt = dump.value.trim();
    if (busy) return;
    if (!txt && pj) txt = "Voici un document, aide-moi.";
    if (!txt) { toast("Écris d'abord ton message."); dump.focus(); return; }
    if (!pj) for (var rc = 0; rc < RX_CARTE.length; rc++) if (RX_CARTE[rc][0].test(txt)) { S.chat.push({ r: "me", t: txt, id: uid("m") }); dump.value = ""; S.draft = ""; grow(); montrerCarte(RX_CARTE[rc][1]); return; }
    var mid = uid("m"), fichier = pj;
    S.chat.push({ r: "me", t: txt.slice(0, 3000), id: mid, pj: fichier ? fichier.nom : null });
    dump.value = ""; S.draft = ""; grow(); pj = null; renderPj(); busy = true; save(); renderChat(); bas();
    if (!S.conv) S.conv = uid("c");
    var msgs = S.chat.slice(-12).map(function (m) { return { role: m.r === "me" ? "user" : "assistant", content: m.t }; });
    var body = { dev: S.dev, msgs: msgs, conv: S.conv, mid: mid, espace: S.esp, web: S.web };
    if (fichier) body.fichier = { media_type: fichier.type, data: fichier.data, nom: fichier.nom };
    if (pos) body.position = pos;
    call("chat", body).then(function (j) {
      busy = false;
      if (j._s === 429) { S.chat.pop(); dump.value = txt; S.draft = txt; save(); renderChat(); toast(S.tok ? "Tu as utilisé tes messages du jour. Ils reviennent demain." : "Tu as utilisé tes messages du jour. Crée un compte (menu ☰) pour en avoir plus."); return; }
      if (j._s !== 200 || !j.reponse) throw new Error("ai");
      var ids = (j.ranger || []).map(function (r) { return addItem(r, S.conv); });
      S.chat.push({ r: "ai", t: propreTxt(j.reponse), id: j.mid || null, got: ids, aide: !!j.aide, choix: (j.choix || []).slice(0, 4), doc: j.document || null, produits: j.produits || [], outil: j.outil || null, param: j.param || null, jeu: j.jeu || null, img: j.image_url || null });
      if (S.chat.length > 60) S.chat = S.chat.slice(-60);
      if (j.plein) toast("Ta mémoire est pleine : certaines infos n'ont pas été gardées.");
      if (j.sante && S.tok && !(S.user && S.user.consent_sante)) toast("Les infos de santé ne sont gardées que si tu l'acceptes (menu ☰, Mon compte).");
      save(); renderChat(); debutReponse();
      if (S.tok) {
        S.convs = S.convs || []; var cc = S.convs.filter(function (x) { return x.id === S.conv; })[0];
        if (cc) cc.updated_at = new Date().toISOString(); else S.convs.unshift({ id: S.conv, titre: txt.slice(0, 50), espace: S.esp, updated_at: new Date().toISOString() });
        var nb = S.chat.filter(function (m) { return m.r === "me"; }).length; if (nb === 1 || nb === 3) setTimeout(nommer, 300);
        setTimeout(sync, 800);
      }
    }).catch(function () { busy = false; S.chat.pop(); dump.value = txt; S.draft = txt; if (fichier) { pj = fichier; renderPj(); } save(); renderChat(); toast("Je n'arrive pas à joindre l'assistant. Vérifie ta connexion et réessaie."); });
  }
  $("#sendBtn").addEventListener("click", send);
  function nouvelle() { S.chat = []; S.conv = ""; save(); fermeMenu(); go("assistant"); iaTitre(); }
  function iaTitre() { var dz = document.getElementById("dump"); if (dz) dz.placeholder = "Message"; var el = document.getElementById("iaNom"); if (!el) return; var c = (S.convs || []).filter(function (x) { return x.id === S.conv; })[0]; el.textContent = S.conv && c && c.titre ? c.titre : (S.chat.length ? "IA" : "Nouvelle conversation"); }
  function iaOuvrir(id) {
    call("msgs", { conv: id }).then(function (j) {
      if (!j.msgs) return toast("Discussion introuvable.");
      S.conv = id;
      S.chat = j.msgs.map(function (m) { var me = m.role === "user", x = m.meta || {}; return { r: me ? "me" : "ai", t: me ? m.content : propreTxt(m.content), id: m.id, got: x.got || [], choix: x.choix || [], doc: x.document || null, produits: x.produits || [], aide: !!x.aide, img: x.image_url || null, param: x.param || null, jeu: x.jeu || null, outil: x.outil || null }; });
      save(); go("assistant"); iaTitre(); if (window.VTT.glisse) window.VTT.glisse(document.getElementById("v-assistant"), "entre");
    });
  }
  // l'IA donne un nom à la conversation d'après ce qui s'y dit
  function nommer() {
    if (!S.tok || !S.conv) return; var conv = S.conv;
    fetch(API.replace(/\/vtt$/, "/vtt-titre"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: S.tok, conv: conv }) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.titre) return; S.convs = S.convs || []; var c = S.convs.filter(function (x) { return x.id === conv; })[0];
      if (c) { c.titre = j.titre; c.updated_at = new Date().toISOString(); } else S.convs.unshift({ id: conv, titre: j.titre, espace: S.esp, updated_at: new Date().toISOString() });
      save(); iaTitre(); if (window.VTT.messagesRafraichir) window.VTT.messagesRafraichir();
    }).catch(function () {});
  }
  $("#newChat").addEventListener("click", nouvelle);
  $("#newChat2").addEventListener("click", nouvelle);

  /* ---------- menu (discussions, Perso/Pro, compte) ---------- */
  function ouvreMenu() { renderHist(); $("#tiroir").hidden = false; $("#voile").hidden = false; requestAnimationFrame(function () { document.body.classList.add("menu-ouvert"); }); $("#menuBtn").setAttribute("aria-expanded", "true"); }
  function fermeMenu() { document.body.classList.remove("menu-ouvert"); $("#menuBtn").setAttribute("aria-expanded", "false"); setTimeout(function () { if (!document.body.classList.contains("menu-ouvert")) { $("#tiroir").hidden = true; $("#voile").hidden = true; } }, 220); }
  $("#menuBtn").addEventListener("click", function () { if (document.body.classList.contains("menu-ouvert")) fermeMenu(); else ouvreMenu(); });
  $("#voile").addEventListener("click", fermeMenu);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermeMenu(); });
  $("#tiroir").addEventListener("click", function (e) { if (e.target.closest("[data-go]")) fermeMenu(); var c = e.target.closest("[data-carte]"); if (c) { montrerCarte(c.dataset.carte); fermeMenu(); } });

  /* ---------- tes listes, affichées dans la discussion quand tu les demandes ---------- */
  var CARTE_TXT = { taches: "Voici tes tâches à faire :", agenda: "Voici ce qui arrive :", memoire: "Voici ta mémoire :", projets: "Voici tes projets :" };
  function montrerCarte(c) { S.chat.push({ r: "ai", t: CARTE_TXT[c], outil: c, local: true }); save(); go("assistant"); renderChat(); debutReponse(); }
  var RX_CARTE = [[/^(montre[- ]?moi |affiche |voir |ouvre )?(mes |la liste de mes )?t[aâ]ches( à faire)?\s*[?!.]*$/i, "taches"], [/^(montre[- ]?moi |affiche |voir |ouvre )?(mon |l')?agenda\s*[?!.]*$|^(mes )?rendez-vous\s*[?!.]*$/i, "agenda"], [/^(montre[- ]?moi |affiche |voir |ouvre )?(ma )?m[ée]moire\s*[?!.]*$/i, "memoire"], [/^(montre[- ]?moi |affiche |voir |ouvre )?(mes )?projets\s*[?!.]*$/i, "projets"]];
  function carteHtml(c) {
    var L;
    if (c === "taches") {
      L = aFaire().sort(function (a, b) { return (a.priorite || 2) - (b.priorite || 2) || (a.due || "9999").localeCompare(b.due || "9999") || a.at - b.at; });
      return '<div class="outil carte-liste">' + (L.length ? '<ul class="liste">' + L.slice(0, 50).map(function (i) { return ligne(i, true); }).join("") + "</ul>" : '<p class="ap">Rien à faire pour l\'instant. Dis-moi ce que tu as en tête, je crée les tâches.</p>') + '<div class="ajout"><input class="tacheRapide" placeholder="Ajouter une tâche" maxlength="200" aria-label="Ajouter une tâche"><button type="button" class="btn main petit" data-tache-add>Ajouter</button></div></div>';
    }
    if (c === "agenda") {
      var max = ymd(new Date(Date.now() + 30 * 86400000));
      L = vivants().filter(function (i) { return dansEsp(i) && i.due && !i.done && i.due <= max; }).sort(function (a, b) { return a.due.localeCompare(b.due) || (a.heure || "99").localeCompare(b.heure || "99"); });
      return '<div class="outil carte-liste">' + (L.length ? '<ul class="liste">' + L.map(function (i) { return ligne(i, true); }).join("") + "</ul>" : '<p class="ap">Rien de prévu dans les 30 prochains jours.</p>') + "</div>";
    }
    if (c === "memoire") {
      L = vivants().filter(function (i) { return dansEsp(i) && i.tas !== "faire"; }).sort(function (a, b) { return b.at - a.at; });
      return '<div class="outil carte-liste"><input type="search" class="cherche memq" placeholder="Rechercher dans ta mémoire" aria-label="Rechercher dans ta mémoire"><ul class="liste memres">' + memLignes(L, "") + "</ul></div>";
    }
    if (c === "projets") {
      L = (S.projets || []).filter(function (p) { return !p.archive && (p.espace || "perso") === S.esp; });
      return '<div class="outil carte-liste">' + (L.length ? '<ul class="liste">' + L.map(function (p) { var it = vivants().filter(function (i) { return i.projet_id === p.id; }), f = it.filter(function (i) { return i.done; }).length; return '<li class="it"><button type="button" class="t lienbloc" data-pj="' + esc(p.id) + '"><b>' + esc(p.nom) + "</b><small>" + (it.length ? f + " sur " + it.length + " fait" + (f > 1 ? "s" : "") : "Aucune tâche liée") + "</small></button></li>"; }).join("") + "</ul>" : '<p class="ap">' + (S.tok ? "Parle-moi d'un projet (\u00ab je veux lancer... \u00bb), je le crée et je le suis pour toi." : "Les projets demandent un compte (menu \u2630, Mon compte).") + "</p>") + (S.tok ? '<button type="button" class="btn ghost" data-pj="">Nouveau projet</button>' : "") + "</div>";
    }
    return "";
  }
  function memLignes(L, q) {
    q = norm(q);
    var R = q ? L.filter(function (i) { return norm(i.txt + " " + (i.details || "") + " " + i.cat).indexOf(q) >= 0; }) : L;
    if (!R.length) return '<li class="ap">' + (q ? "Rien trouvé. Pose-moi la question, je cherche aussi dans tes anciennes discussions." : "Rien pour l'instant : je range ici tes idées, notes et infos.") + "</li>";
    return R.slice(0, 60).map(function (i) {
      var lab = [GNOM[i.genre], i.cat, i.due ? dLab(i.due, i.heure) : "", i.certain ? "" : "À confirmer"].filter(Boolean).join(" · ");
      return '<li class="it" data-id="' + esc(i.id) + '"><span class="t"><b>' + esc(i.txt) + "</b><small>" + esc(lab) + "</small>" + (i.details ? '<small class="det">' + esc(i.details) + "</small>" : "") + '</span><span class="acts">' + (i.certain ? "" : '<button type="button" class="ib" data-a="conf" aria-label="Confirmer">' + IOK + "</button>") + '<button type="button" class="ib" data-a="x" aria-label="Oublier">' + IX + "</button></span></li>";
    }).join("");
  }
  chat.addEventListener("click", function (e) {
    var box = e.target.closest(".carte-liste"); if (!box) return;
    var pjb = e.target.closest("[data-pj]"); if (pjb) { ouvrirProjet(pjb.dataset.pj); return; }
    if (e.target.closest("[data-tache-add]")) { var inp = box.querySelector(".tacheRapide"), v = inp.value.trim(); if (!v) return; addItem({ txt: v, genre: "tache", tas: "faire", cat: S.esp === "pro" ? "Travail" : "Tâches", espace: S.esp }); save(); pushSoon(); renderChat(); toast("Tâche ajoutée."); return; }
    var b = e.target.closest("[data-a]"); if (!b) return;
    var li = b.closest("[data-id]"), it = li && byId(li.dataset.id); if (!it) return;
    if (b.dataset.a === "ok") { it.done = !it.done; toast(it.done ? "Bravo, une de moins." : "Remis à faire."); }
    if (b.dataset.a === "x") { it.deleted = true; toast("Supprimé."); }
    if (b.dataset.a === "conf") { it.certain = true; toast("Confirmé."); }
    touch(it); renderChat();
  });
  chat.addEventListener("input", function (e) { if (!e.target.classList.contains("memq")) return; var ul = e.target.parentNode.querySelector(".memres"); ul.innerHTML = memLignes(vivants().filter(function (i) { return dansEsp(i) && i.tas !== "faire"; }).sort(function (a, b) { return b.at - a.at; }), e.target.value); });
  chat.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList.contains("tacheRapide")) { e.preventDefault(); e.target.parentNode.querySelector("[data-tache-add]").click(); } });

  // Pièce jointe : photo ou PDF (10 Mo max), envoyée avec le prochain message
  function renderPj() { $("#pjBox").hidden = !pj; $("#pjNom").textContent = pj ? pj.nom : ""; }
  $("#pjInput").addEventListener("change", function () {
    var f = this.files && this.files[0]; this.value = ""; if (!f) return;
    var okType = /^image\/(jpeg|png|webp|gif)$/.test(f.type) || f.type === "application/pdf";
    if (!okType && /^image\//.test(f.type)) return reduire(f);
    if (!okType) { toast("Envoie une photo ou un PDF."); return; }
    if (f.type !== "application/pdf" && f.size > 1500000) return reduire(f);
    if (f.size > 7000000) { toast("Ce fichier est trop lourd (7 Mo maximum)."); return; }
    var r = new FileReader();
    r.onload = function () { pj = { nom: f.name, type: f.type, data: String(r.result).split(",")[1] }; renderPj(); toast("Document joint. Dis ce que tu veux en faire, ou envoie directement."); dump.focus(); };
    r.readAsDataURL(f);
  });
  function reduire(f) { // photos lourdes : on les réduit en JPEG
    var img = new Image(), u = URL.createObjectURL(f);
    img.onload = function () {
      var s = Math.min(1, 1800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      pj = { nom: f.name.replace(/\.\w+$/, "") + ".jpg", type: "image/jpeg", data: c.toDataURL("image/jpeg", 0.85).split(",")[1] }; URL.revokeObjectURL(u); renderPj(); toast("Photo jointe."); dump.focus();
    };
    img.onerror = function () { toast("Cette image n'a pas pu être lue."); };
    img.src = u;
  }
  $("#pjX").addEventListener("click", function () { pj = null; renderPj(); });

  // Position (pour les lieux près de soi), demandée seulement quand on en a besoin
  function demanderPosition(cb) {
    if (!navigator.geolocation) { toast("Ton appareil ne donne pas sa position."); return; }
    toast("Je cherche ta position...");
    navigator.geolocation.getCurrentPosition(function (p) {
      var la = p.coords.latitude.toFixed(4), lo = p.coords.longitude.toFixed(4);
      pos = la + ", " + lo;
      fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=fr&lat=" + la + "&lon=" + lo)
        .then(function (r) { return r.json(); })
        .then(function (j) { var a = j.address || {}; pos = [a.road, a.suburb || a.neighbourhood, a.postcode, a.city || a.town || a.village].filter(Boolean).join(", ") + " (" + la + ", " + lo + ")"; })
        .catch(function () {}).then(function () { toast("Position trouvée."); if (cb) cb(); });
    }, function () { toast("Position refusée. Tu peux aussi écrire ta ville."); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
  }

  /* ---------- outils ouverts dans la discussion ---------- */
  function outilHtml(o) {
    if (o === "morpion") return '<div class="outil"><p class="ot">Une petite partie de morpion ?</p><div class="row2"><button type="button" class="btn ghost" data-go="morpion">Contre l\'ordi</button><button type="button" class="btn main" data-ami="1">Avec un ami</button></div></div>';
    if (o === "respirer") return '<div class="outil"><p class="ot">On souffle une minute ensemble.</p><button type="button" class="btn ghost" data-go="respirer">Respirer</button></div>';
    if (o === "tirage") return '<div class="outil"><p class="ot">🎁 Tirage au sort de cadeaux</p><p class="ap">Choisis tes amis : chacun reçoit en message privé la personne à qui il offre un cadeau.</p><button type="button" class="btn main" data-tirouvre>Faire le tirage</button></div>';
    if (o === "position") return '<div class="outil"><p class="ot">Ta position</p><p class="ap">Pour trouver ce qu\'il y a près de toi. Elle sert juste pour ce message.</p><button type="button" class="btn ghost" id="posBtn">Partager ma position</button></div>';
    if (o === "mail_jetable") return '<div class="outil" id="jbBox"><p class="ot">Ton adresse e-mail jetable</p><div class="jbaddr"><b id="jbAddr"></b><button type="button" class="cal" id="jbCopy">Copier</button><button type="button" class="cal" id="jbNew">Nouvelle</button></div><p class="ap">Utilise-la pour t\'inscrire sur un site. Les messages arrivent ici (gardés 10 jours). Ne l\'utilise pas pour tes comptes importants.</p><ul class="jblist" id="jbList"></ul><div class="jbmsg" id="jbMsg" hidden></div></div>';
    return "";
  }
  var jbT = null;
  function initOutil(o) {
    var pb = $("#posBtn"); if (pb) pb.onclick = function () { demanderPosition(function () { dump.value = "Voilà ma position, cherche autour de moi."; send(); }); };
    if (o !== "mail_jetable" || !$("#jbBox")) { clearInterval(jbT); return; }
    if (!S.jb) { S.jb = "vtt" + Math.random().toString(36).slice(2, 9); save(); }
    $("#jbAddr").textContent = S.jb + "@jetboxmail.com";
    $("#jbCopy").onclick = function () { try { navigator.clipboard.writeText(S.jb + "@jetboxmail.com"); toast("Adresse copiée."); } catch (x) {} };
    $("#jbNew").onclick = function () { S.jb = "vtt" + Math.random().toString(36).slice(2, 9); save(); $("#jbAddr").textContent = S.jb + "@jetboxmail.com"; $("#jbList").innerHTML = ""; $("#jbMsg").hidden = true; boite(); };
    clearInterval(jbT); boite(); jbT = setInterval(function () { if (!$("#jbBox")) { clearInterval(jbT); return; } boite(); }, 6000);
  }
  function boite() {
    fetch(TMAIL + "/box?a=" + encodeURIComponent(S.jb)).then(function (r) { return r.json(); }).then(function (j) {
      var L = j.msgs || [], ul = $("#jbList"); if (!ul) return;
      ul.innerHTML = L.length ? L.map(function (m) { return '<li><button type="button" data-jb="' + m.id + '"><b>' + esc(String(m.from || "").replace(/<.*>/, "").trim() || m.from) + "</b><span>" + esc(m.subject || "(sans objet)") + "</span></button></li>"; }).join("") : '<li class="vide">En attente de messages...</li>';
    }).catch(function () {});
  }
  chat.addEventListener("click", function (e) {
    var b = e.target.closest("[data-jb]"); if (!b) return;
    fetch(TMAIL + "/msg?a=" + encodeURIComponent(S.jb) + "&id=" + b.dataset.jb).then(function (r) { return r.json(); }).then(function (m) {
      var box = $("#jbMsg"); box.hidden = false;
      var code = (String(m.text || "").match(/\b\d{4,8}\b/) || [])[0];
      box.innerHTML = "<p><b>" + esc(m.subject || "(sans objet)") + "</b></p>" + (code ? '<p><button type="button" class="cal" id="jbCode">Copier le code ' + esc(code) + "</button></p>" : "") + '<div class="jbtxt">' + md(String(m.text || "").slice(0, 3000)) + "</div>";
      var bc = $("#jbCode"); if (bc) bc.onclick = function () { try { navigator.clipboard.writeText(code); toast("Code copié."); } catch (x) {} };
    }).catch(function () { toast("Message introuvable."); });
  });


  /* ---------- partager (avec un compte : ça pousse les amis à essayer) ---------- */
  var BASE = location.origin + location.pathname;
  function envoyerLien(url, titre) {
    if (navigator.share) navigator.share({ title: titre, text: titre, url: url }).catch(function () {});
    else { try { navigator.clipboard.writeText(url); toast("Lien copié, envoie-le à qui tu veux."); } catch (x) { prompt("Copie ce lien :", url); } }
  }
  function besoinCompte(pourquoi) { toast("Crée ton compte gratuit pour " + pourquoi + ". C'est rapide : un code par e-mail."); go("moi"); setTimeout(function () { var el = $("#loginEmail"); if (el) el.focus(); }, 300); }
  function partager(k) {
    var m = S.chat[k]; if (!m) return;
    if (!S.tok) return besoinCompte("partager avec tes amis");
    var c = m.doc ? { type: "document", texte: m.doc.titre + "\n\n" + m.doc.contenu } : m.img ? { type: "image", texte: m.t, image_url: m.img } : { type: "reponse", texte: m.t };
    call("partager", { titre: m.doc ? m.doc.titre : "", contenu: c }).then(function (j) { if (!j.id) return toast("Partage impossible. Réessaie."); envoyerLien(BASE + "#p=" + j.id, m.doc ? m.doc.titre : "Regarde ce que Oyla m'a préparé"); });
  }

  /* ---------- mini-jeux : quiz créé par l'IA, à jouer seul puis à partager avec ses amis ---------- */
  var QZ = {};
  function quizHtml(k) { return '<div class="outil quizbox" data-quiz="' + k + '"></div>'; }
  function quizRender(k, ctx) {
    var box = ctx ? ctx.box : chat.querySelector('[data-quiz="' + k + '"]'), jeu = ctx ? ctx.jeu : S.chat[k] && S.chat[k].jeu; if (!box || !jeu) return;
    var st = QZ[k] || (QZ[k] = { i: 0, pts: 0, rep: null });
    var Q = jeu.questions;
    if (st.i >= Q.length) {
      box.innerHTML = '<p class="ot">' + esc(jeu.titre) + '</p><p class="quizscore">' + st.pts + " / " + Q.length + "</p><p class=\"ap\">" + (st.pts === Q.length ? "Parfait !" : st.pts >= Q.length / 2 ? "Bien joué !" : "Pas mal, retente ta chance !") + "</p>" +
        (ctx ? ctx.fin(st.pts, Q.length) : '<div class="row3"><button type="button" class="cal" data-qz="rejouer">Rejouer</button><button type="button" class="btn main petit" data-qz="defi">Défier mes amis</button></div>');
      return;
    }
    var q = Q[st.i];
    box.innerHTML = '<p class="ot">' + esc(jeu.titre) + ' <small class="qn">' + (st.i + 1) + "/" + Q.length + '</small></p><p class="qq">' + esc(q.q) + '</p><div class="qch">' +
      q.choix.map(function (c, i) { var cl = st.rep == null ? "" : i === q.bonne ? " bon" : i === st.rep ? " faux" : ""; return '<button type="button" class="qopt' + cl + '" data-qz="' + i + '"' + (st.rep != null ? " disabled" : "") + ">" + esc(c) + "</button>"; }).join("") + "</div>" +
      (st.rep != null ? '<button type="button" class="btn ghost" data-qz="suite">' + (st.i + 1 < Q.length ? "Question suivante" : "Voir mon score") + "</button>" : "");
  }
  function quizClic(k, a, ctx) {
    var jeu = ctx ? ctx.jeu : S.chat[k].jeu, st = QZ[k] || (QZ[k] = { i: 0, pts: 0, rep: null });
    if (a === "suite") { st.i++; st.rep = null; }
    else if (a === "rejouer") { QZ[k] = { i: 0, pts: 0, rep: null }; }
    else if (a === "defi") {
      if (!S.tok) return besoinCompte("défier tes amis");
      call("jeu_creer", { jeu: jeu, createur: (S.user && S.user.email || "").split("@")[0] }).then(function (j) { if (!j.id) return toast("Impossible de créer le défi."); envoyerLien(BASE + "#j=" + j.id, "Je te défie sur ce quiz : " + jeu.titre + " ! J'ai fait " + st.pts + "/" + jeu.questions.length); });
      return;
    } else if (st.rep == null) { st.rep = +a; if (st.rep === jeu.questions[st.i].bonne) { st.pts++; buzz(); } }
    quizRender(k, ctx);
  }
  chat.addEventListener("click", function (e) { var b = e.target.closest("[data-qz]"); if (!b) return; var box = b.closest("[data-quiz]"); quizClic(+box.dataset.quiz, b.dataset.qz); });


  /* ---------- morpion entre amis : une partie partagée par lien, tour par tour ---------- */
  if (!S.parties) S.parties = {};
  var partieId = "", partieT = null, partieEtat = null;
  function lienPartie(id) { return BASE + "#m=" + id; }
  function creerPartie() {
    if (!S.tok) return besoinCompte("jouer avec tes amis");
    call("partie_creer", {}).then(function (j) {
      if (!j.cle) return toast("Impossible de créer la partie. Réessaie.");
      S.parties[j.partie.id] = j.cle; save();
      ouvrirPartie(j.partie.id);
      envoyerLien(lienPartie(j.partie.id), "Viens jouer au morpion avec moi !");
    });
  }
  document.addEventListener("click", function (e) { if (e.target.closest("[data-ami]")) creerPartie(); });
  $("#mAmi").addEventListener("click", creerPartie);
  function ouvrirPartie(id) { partieId = id; partieEtat = null; history.replaceState(null, "", "#m=" + id); go("partie", false); chargePartie(); clearInterval(partieT); partieT = setInterval(function () { if (cur !== "partie") { clearInterval(partieT); return; } if (!document.hidden) chargePartie(); }, 2000); }
  function chargePartie() { call("partie", { id: partieId, cle: S.parties[partieId] || "" }).then(function (j) { if (j.partie) dessinePartie(j.partie); else $("#pStatut").textContent = "Cette partie n'existe plus."; }); }
  function dessinePartie(p) {
    var avant = partieEtat; partieEtat = p;
    var moi = p.moi, attente = !p.nom_x;
    $("#pNoms").textContent = (p.nom_o || "Joueur 1") + " (rond) contre " + (p.nom_x || "?") + " (croix)";
    $("#pRejoindre").hidden = !(attente && !moi);
    $("#pInviter").hidden = !(moi === "o" && attente) && !(moi && !attente && false);
    var st;
    if (attente) st = moi ? "En attente de ton ami... Envoie-lui le lien." : "Écris ton prénom pour rejoindre la partie.";
    else if (p.gagnant === "=") st = "Match nul !";
    else if (p.gagnant) st = p.gagnant === moi ? "Tu as gagné !" : moi ? "Ton ami a gagné." : (p.gagnant === "o" ? p.nom_o : p.nom_x) + " a gagné.";
    else st = !moi ? "Partie en cours." : p.tour === moi ? "À toi de jouer." : "Au tour de ton ami...";
    $("#pStatut").textContent = st;
    var ligne = p.ligne ? p.ligne.split("").map(Number) : [];
    $("#pGrille").innerHTML = p.grille.split("").map(function (v, i) {
      var libre = v === "." && moi && p.tour === moi && !p.gagnant && !attente;
      return '<button type="button" class="case' + (ligne.indexOf(i) >= 0 ? " gagne" : "") + '" data-pc="' + i + '" aria-label="Case ' + (i + 1) + (v === "o" ? ", rond" : v === "x" ? ", croix" : ", vide") + '"' + (libre ? "" : " disabled") + ">" + (v === "o" ? '<span class="o"></span>' : v === "x" ? '<span class="xx"></span>' : "") + "</button>";
    }).join("");
    $("#pScore").textContent = attente ? "" : (p.nom_o || "Joueur 1") + " " + p.score_o + " · " + (p.nom_x || "Joueur 2") + " " + p.score_x + " · Nuls " + p.nuls;
    $("#pRevanche").hidden = !(p.gagnant && moi);
    if (avant && avant.grille !== p.grille && moi && p.tour === moi && !p.gagnant) buzz();
  }
  $("#pGrille").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pc]"); if (!b || b.disabled) return;
    b.disabled = true;
    call("partie_jouer", { id: partieId, cle: S.parties[partieId], case: +b.dataset.pc }).then(function (j) { if (j.partie) dessinePartie(j.partie); });
  });
  $("#pJoin").addEventListener("click", function () {
    var nom = $("#pNomAmi").value.trim(); if (!nom) { toast("Écris ton prénom."); return; }
    call("partie_rejoindre", { id: partieId, nom: nom }).then(function (j) {
      if (j.error === "pleine") return toast("Cette partie a déjà deux joueurs.");
      if (!j.cle) return toast("Impossible de rejoindre. Réessaie.");
      S.parties[partieId] = j.cle; save(); dessinePartie(j.partie); toast("C'est parti ! Ton ami commence.");
    });
  });
  $("#pRevanche").addEventListener("click", function () { call("partie_revanche", { id: partieId, cle: S.parties[partieId] }).then(function (j) { if (j.partie) dessinePartie(j.partie); }); });
  $("#pInviter").addEventListener("click", function () { envoyerLien(lienPartie(partieId), "Viens jouer au morpion avec moi !"); });

  /* ---------- lien reçu d'un ami : partage ou défi ---------- */
  function ouvrirLien() {
    var mm = location.hash.match(/^#m=([a-f0-9]{6,20})$/); if (mm) { if (partieId !== mm[1] || cur !== "partie") ouvrirPartie(mm[1]); return true; }
    var m = location.hash.match(/^#(p|j)=([a-f0-9]{6,20})$/); if (!m) return false;
    go("partage", false);
    var corps = $("#partageCorps"); corps.innerHTML = '<p class="empty">Chargement...</p>';
    if (m[1] === "p") call("partage", { id: m[2] }).then(function (j) {
      if (!j.partage) { corps.innerHTML = '<p class="empty">Ce partage n\'existe plus.</p>'; return; }
      var c = j.partage.contenu || {};
      corps.innerHTML = '<h1>' + esc(j.partage.titre || "Partagé avec Oyla") + "</h1>" + (c.image_url ? '<div class="imgbox"><img src="' + esc(c.image_url) + '" alt=""></div>' : "") + '<div class="msg ai plein">' + md(c.texte || "") + "</div>" +
        (c.type === "document" ? '<div class="row3"><button type="button" class="cal" id="pPdf">PDF</button><button type="button" class="cal" id="pWord">Word</button></div>' : "");
      var doc = { titre: j.partage.titre || "Document", contenu: (c.texte || "").replace(/^[^\n]*\n\n/, "") };
      if ($("#pPdf")) { $("#pPdf").onclick = function () { pdfDoc(doc); }; $("#pWord").onclick = function () { wordDoc(doc); }; }
    });
    else call("jeu", { id: m[2] }).then(function (j) {
      if (!j.jeu) { corps.innerHTML = '<p class="empty">Ce défi n\'existe plus.</p>'; return; }
      var jeu = { titre: j.jeu.titre, questions: j.jeu.data.questions };
      corps.innerHTML = '<h1>Défi : ' + esc(jeu.titre) + '</h1><p class="sub">' + (j.jeu.createur ? esc(j.jeu.createur) + " te défie. " : "") + jeu.questions.length + ' questions. À toi de jouer !</p><div class="outil quizbox plein" id="defiBox"></div><section class="carte"><h2>Classement</h2><ol class="classement" id="classement"></ol></section>';
      var classe = function (sc) { $("#classement").innerHTML = sc.length ? sc.map(function (s) { return "<li><b>" + esc(s.nom) + "</b> " + s.score + "/" + s.total + "</li>"; }).join("") : "<li>Sois le premier !</li>"; };
      classe(j.scores || []);
      var ctx = { box: $("#defiBox"), jeu: jeu, fin: function (pts, tot) { return '<label class="lab" for="defiNom">Ton prénom pour le classement</label><div class="ajout"><input id="defiNom" maxlength="30" placeholder="Prénom"><button type="button" class="btn main petit" data-qz="score">Valider</button></div>'; } };
      QZ.defi = { i: 0, pts: 0, rep: null };
      quizRender("defi", ctx);
      ctx.box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-qz]"); if (!b) return;
        if (b.dataset.qz === "score") {
          var nom = ($("#defiNom").value || "").trim(); if (!nom) { toast("Écris ton prénom."); return; }
          call("jeu_score", { id: m[2], nom: nom, score: QZ.defi.pts, total: jeu.questions.length }).then(function (r) { if (r.scores) { classe(r.scores); ctx.box.innerHTML = '<p class="ot">Score enregistré !</p><p class="ap">Crée ton propre quiz avec Oyla et défie tes amis à ton tour.</p>'; } });
          return;
        }
        quizClic("defi", b.dataset.qz, ctx);
      });
    });
    return true;
  }
  $("#invitGo").addEventListener("click", function () { history.replaceState(null, "", location.pathname); go("messages"); });


  /* ---------- bouton + : tout ce que l'assistant sait faire ---------- */
  var PROPS = [
    ["📎", "Joindre une photo ou un document", "pj"],
    ["📄", "Créer mon CV", "outil:cv"],
    ["🌍", "Apprendre une langue", "outil:langue"],
    ["🔳", "Créer un QR code", "va:qr"],
    ["📮", "Adresse mail jetable", "J'ai besoin d'une adresse mail jetable"],
    ["🎁", "Faire un tirage au sort de cadeaux", "tirage"],
    ["🧩", "Fabrique-moi un mini-outil", "Fabrique-moi un outil pour "]
  ];
  $("#props").innerHTML = PROPS.map(function (p, i) { return '<button type="button" class="prop" data-prop="' + i + '"><span aria-hidden="true">' + (window.OYI[p[0]] || p[0]) + "</span>" + esc(p[1]) + "</button>"; }).join("");
  function fermeFeuille() { $("#feuille").hidden = true; $("#plusBtn").setAttribute("aria-expanded", "false"); $("#plusBtn").classList.remove("on"); }
  $("#plusBtn").addEventListener("click", function () { var o = $("#feuille").hidden; $("#feuille").hidden = !o; this.setAttribute("aria-expanded", o ? "true" : "false"); this.classList.toggle("on", o); });
  function clicProp(e) {
    var b = e.target.closest("[data-prop]"); if (!b) return;
    var a = PROPS[+b.dataset.prop][2]; fermeFeuille();
    if (a === "pj") { $("#pjInput").click(); return; }
    if (a === "tirage") { if (window.VTT.tirage) window.VTT.tirage(); return; }
    if (a === "ami") { creerPartie(); return; }
    if (a.indexOf("carte:") === 0) { montrerCarte(a.slice(6)); return; }
    if (a.indexOf("va:") === 0) { go(a.slice(3)); return; }
    if (a === "outil:langue") { S.chat.push({ r: "ai", t: "On apprend une langue ensemble ! Des petites leçons chaque jour, je suis tes progrès et je te fais réviser les mots que tu rates.", outil: "langue", local: true }); save(); go("assistant"); renderChat(); debutReponse(); return; }
    if (a === "outil:cv") { S.chat.push({ r: "ai", t: "On fait ton CV ensemble. Choisis un modèle, je te guide pour remplir et l'IA t'aide à rédiger. À la fin, tu le télécharges en PDF.", outil: "cv", local: true }); save(); go("assistant"); renderChat(); debutReponse(); return; }
    if (/[:]\s*$|pour $/.test(a)) { dump.value = a; S.draft = a; grow(); dump.focus(); dump.setSelectionRange(a.length, a.length); return; }
    dump.value = a; send();
  }
  $("#props").addEventListener("click", clicProp);
  chat.addEventListener("click", function (e) { if (e.target.closest(".accueil-props")) clicProp(e); });
  document.addEventListener("click", function (e) { if (!$("#feuille").hidden && !e.target.closest("#feuille") && !e.target.closest("#plusBtn")) fermeFeuille(); });

  /* ---------- ajouter un rendez-vous à son agenda (iPhone, Google, Outlook) ---------- */
  function gDate(i) { var d = i.due.replace(/-/g, ""); if (!i.heure) { var n = fromYmd(i.due); n.setDate(n.getDate() + 1); return d + "/" + ymd(n).replace(/-/g, ""); } var h = i.heure.replace(":", ""), f = new Date(fromYmd(i.due).getTime()); var p = i.heure.split(":"); f.setHours(+p[0] + 1, +p[1]); return d + "T" + h + "00/" + ymd(f).replace(/-/g, "") + "T" + pad(f.getHours()) + pad(f.getMinutes()) + "00"; }
  function menuAgenda(id, ancre) {
    var i = byId(id); if (!i || !i.due) return;
    var old = $(".calmenu"); if (old) { old.remove(); if (old.dataset.id === id) return; }
    var g = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(i.txt) + "&dates=" + gDate(i) + "&ctz=Europe/Paris&details=" + encodeURIComponent((i.details || "") + "\nRappel de Oyla");
    var st = fromYmd(i.due); if (i.heure) { var p = i.heure.split(":"); st.setHours(+p[0], +p[1]); }
    var o = "https://outlook.live.com/calendar/0/deeplink/compose?subject=" + encodeURIComponent(i.txt) + "&startdt=" + encodeURIComponent(i.heure ? st.toISOString() : i.due) + (i.heure ? "&enddt=" + encodeURIComponent(new Date(st.getTime() + 3600000).toISOString()) : "&allday=true");
    var box = document.createElement("div"); box.className = "calmenu"; box.dataset.id = id;
    box.innerHTML = '<a href="' + ics(i) + '" download="rappel.ics">iPhone, iPad, Mac</a><a href="' + g + '" target="_blank" rel="noopener">Google Agenda</a><a href="' + o + '" target="_blank" rel="noopener">Outlook</a>' + (S.tok ? '<button type="button" data-go="moi">Tout synchroniser automatiquement</button>' : "");
    ancre.closest("li").after(box);
  }
  chat.addEventListener("click", function (e) { var a = e.target.closest("[data-cal]"); if (!a) return; e.preventDefault(); e.stopPropagation(); menuAgenda(a.dataset.cal, a); });
  function lienAgenda() {
    call("agenda_lien").then(function (j) {
      if (!j.url) return;
      var https = j.url, webcal = https.replace(/^https:/, "webcal:");
      $("#calApple").href = webcal;
      $("#calGoogle").href = "https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(webcal);
      $("#calOutlook").href = "https://outlook.live.com/calendar/0/addfromweb?url=" + encodeURIComponent(https) + "&name=" + encodeURIComponent("Oyla");
      $("#calCopie").onclick = function () { try { navigator.clipboard.writeText(https); toast("Lien de ton agenda copié."); } catch (x) { prompt("Copie ce lien :", https); } };
    });
  }

  /* ---------- historique des discussions (avec compte) ---------- */
  function renderHist() {
    var L = (S.convs || []).filter(function (c) { return !c.deleted; });
    if (!S.tok) { $("#histList").innerHTML = '<li class="ap">Crée un compte (Mon compte) pour retrouver toutes tes discussions sur tous tes appareils.</li>'; return; }
    L = L.filter(function (c) { return (c.espace || "perso") === S.esp; });
    $("#histList").innerHTML = L.length ? L.map(function (c) {
      var d = new Date(c.updated_at);
      return '<li class="it"><button type="button" class="t lienbloc" data-conv="' + esc(c.id) + '"><b>' + esc(c.titre || "Discussion") + "</b><small>" + d.getDate() + " " + MOIS[d.getMonth()] + (c.espace === "pro" ? " · Pro" : "") + '</small></button><button type="button" class="ib" data-convdel="' + esc(c.id) + '" aria-label="Supprimer la discussion">' + IX + "</button></li>";
    }).join("") : '<li class="ap">Tes discussions apparaîtront ici.</li>';
  }
  $("#histList").addEventListener("click", function (e) {
    var o = e.target.closest("[data-conv]"), d = e.target.closest("[data-convdel]");
    if (o) {
      call("msgs", { conv: o.dataset.conv }).then(function (j) {
        if (!j.msgs) return toast("Discussion introuvable.");
        S.conv = o.dataset.conv;
        S.chat = j.msgs.map(function (m) { var me = m.role === "user", x = m.meta || {}; return { r: me ? "me" : "ai", t: me ? m.content : propreTxt(m.content), id: m.id, got: x.got || [], choix: x.choix || [], doc: x.document || null, produits: x.produits || [], aide: !!x.aide, img: x.image_url || null, param: x.param || null, jeu: x.jeu || null, outil: x.outil || null }; });
        save(); fermeMenu(); go("assistant");
      });
    }
    if (d && confirm("Supprimer cette discussion ? Ce qui a été rangé reste dans ta mémoire.")) {
      call("conv_del", { id: d.dataset.convdel }).then(function () { S.convs = S.convs.filter(function (c) { return c.id !== d.dataset.convdel; }); if (S.conv === d.dataset.convdel) { S.conv = ""; S.chat = []; } save(); renderHist(); toast("Discussion supprimée."); });
    }
  });

  /* ======================= AGENDA ======================= */
  function aFaire() { return vivants().filter(function (i) { return dansEsp(i) && !i.done && i.tas === "faire"; }); }
  function candidats() {
    var k = ymd(new Date());
    return aFaire().filter(function (i) { return i.skip !== k; }).sort(function (a, b) { return (a.priorite || 2) - (b.priorite || 2) || (a.due || "9999") .localeCompare(b.due || "9999") || a.at - b.at; });
  }
  function pourquoi(i) {
    if (i.priorite === 1) return "C'est marqué urgent. Une fois fait, tu respires.";
    if (!i.due) return "C'est l'une des premières choses que tu as notées. Un petit pas suffit pour commencer.";
    var n = diff(i.due);
    if (n < 0) return "Ça a déjà un peu attendu. Le faire aujourd'hui, c'est un poids en moins.";
    if (n === 0) return "C'est pour aujourd'hui" + (i.heure ? ", à " + hLab(i.heure) : "") + ".";
    if (n === 1) return "C'est pour demain : t'en occuper aujourd'hui, c'est une chose de moins dans ta tête.";
    return "Tu as jusqu'à " + dLab(i.due).toLowerCase() + ", mais t'en débarrasser maintenant libère de la place.";
  }
  function renderAgenda() {
    var d = new Date();
    $("#today").textContent = cap(JOURS[d.getDay()]) + " " + d.getDate() + " " + MOIS[d.getMonth()] + (S.esp === "pro" ? " · Pro" : "");
    var p = candidats()[0];
    $("#prio").hidden = !p; $("#prioNone").hidden = !!p;
    if (p) { $("#prioTxt").textContent = p.txt; $("#prioWhy").textContent = pourquoi(p); $("#prio").dataset.id = p.id; }
    var max = ymd(new Date(Date.now() + 30 * 86400000));
    var L = vivants().filter(function (i) { return dansEsp(i) && i.due && !i.done && i.due <= max; }).sort(function (a, b) { return a.due.localeCompare(b.due) || (a.heure || "99").localeCompare(b.heure || "99"); });
    var groupes = {}, ordre = [];
    L.forEach(function (i) { var k = diff(i.due) < 0 ? "retard" : i.due; if (!groupes[k]) { groupes[k] = []; ordre.push(k); } groupes[k].push(i); });
    $("#agendaJours").innerHTML = ordre.map(function (k) {
      var t = k === "retard" ? "En retard" : dLab(k);
      if (k !== "retard" && diff(k) >= 7) t = cap(JOURS[fromYmd(k).getDay()]) + " " + fromYmd(k).getDate() + " " + MOIS[fromYmd(k).getMonth()];
      return '<section class="jour"><h2>' + esc(t) + '</h2><ul class="liste">' + groupes[k].map(function (i) { return ligne(i, k === "retard"); }).join("") + "</ul></section>";
    }).join("");
    $("#agendaVide").hidden = L.length > 0;
  }
  function ligne(i, avecDate) {
    var lab = [avecDate === true && i.due ? dLab(i.due, i.heure) : i.heure ? hLab(i.heure) : "", GNOM[i.genre] && i.genre !== "tache" ? GNOM[i.genre] : "", i.priorite === 1 ? "Urgent" : "", i.certain ? "" : "À confirmer"].filter(Boolean).join(" · ");
    return '<li class="it" data-id="' + esc(i.id) + '"><button type="button" class="rond' + (i.done ? " fait" : "") + '" data-a="ok" aria-label="' + (i.done ? "Remettre à faire" : "Fait") + " : " + esc(i.txt) + '">' + IOK + '</button><span class="t"><b>' + esc(i.txt) + "</b>" + (lab ? "<small>" + esc(lab) + "</small>" : "") + (i.details ? '<small class="det">' + esc(i.details) + "</small>" : "") + '</span><span class="acts">' +
      (i.due ? '<button type="button" class="ib" data-cal="' + esc(i.id) + '" aria-label="Ajouter à mon agenda">' + ICAL + "</button>" : "") + '<button type="button" class="ib" data-a="x" aria-label="Supprimer">' + IX + "</button></span></li>";
  }
  function actionLigne(e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var li = b.closest("[data-id]"), it = li && byId(li.dataset.id); if (!it) return;
    if (b.dataset.a === "ok") { it.done = !it.done; toast(it.done ? "Bravo, une de moins." : "Remis à faire."); }
    if (b.dataset.a === "x") { it.deleted = true; toast("Supprimé."); }
    touch(it); render();
  }
  $("#agendaJours").addEventListener("click", actionLigne);
  $("#prioDone").addEventListener("click", function () { var i = byId($("#prio").dataset.id); if (i) { i.done = true; touch(i); toast("Bravo. C'était le plus important."); renderAgenda(); } });
  $("#prioSkip").addEventListener("click", function () { var i = byId($("#prio").dataset.id); if (i) { i.skip = ymd(new Date()); touch(i); toast("D'accord, on verra demain."); renderAgenda(); } });

  /* ======================= TÂCHES ======================= */
  var tf = "toutes";
  $$("#tFiltres button").forEach(function (b) { b.addEventListener("click", function () { tf = b.dataset.f; $$("#tFiltres button").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); }); renderTaches(); }); });
  function renderTaches() {
    var fin = ymd(new Date(Date.now() + 7 * 86400000));
    var L = vivants().filter(function (i) { return dansEsp(i) && i.tas === "faire"; }).filter(function (i) {
      if (tf === "faites") return i.done;
      if (i.done) return false;
      if (tf === "urgent") return i.priorite === 1 || (i.due && diff(i.due) <= 1);
      if (tf === "semaine") return i.due && i.due <= fin;
      return true;
    }).sort(function (a, b) { return tf === "faites" ? b.maj - a.maj : (a.priorite || 2) - (b.priorite || 2) || (a.due || "9999").localeCompare(b.due || "9999") || a.at - b.at; });
    $("#taskList").innerHTML = L.slice(0, 300).map(function (i) { return ligne(i, true); }).join("");
    $("#taskVide").hidden = L.length > 0;
  }
  $("#taskList").addEventListener("click", actionLigne);
  function ajoutManuel() {
    var v = $("#newTask").value.trim(); if (!v) return;
    addItem({ txt: v, genre: "tache", tas: "faire", cat: S.esp === "pro" ? "Travail" : "Tâches", espace: S.esp }); $("#newTask").value = ""; save(); pushSoon(); renderTaches(); toast("Tâche ajoutée.");
  }
  $("#addTask").addEventListener("click", ajoutManuel);
  $("#newTask").addEventListener("keydown", function (e) { if (e.key === "Enter") ajoutManuel(); });

  /* ======================= MÉMOIRE ======================= */
  var mf = "idees", mcat = "";
  $$("#mFiltres button").forEach(function (b) { b.addEventListener("click", function () { mf = b.dataset.m; mcat = ""; $$("#mFiltres button").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); }); renderMemoire(); }); });
  $("#cherche").addEventListener("input", function () { renderMemoire(); });
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function renderMemoire() {
    var q = norm($("#cherche").value.trim());
    $("#catChips").innerHTML = ""; $("#memVide").hidden = true;
    if (mf === "projets" && !q) return renderProjets();
    var L = vivants().filter(dansEsp).filter(function (i) {
      if (q) return norm(i.txt + " " + (i.details || "") + " " + i.cat).indexOf(q) >= 0;
      if (mf === "idees") return i.genre === "idee" || i.genre === "objectif" || (i.tas === "tard" && ["info", "note", "decision", "preference"].indexOf(i.genre) < 0);
      if (mf === "notes") return ["info", "note", "decision", "preference"].indexOf(i.genre) >= 0;
      if (mf === "soucis") return i.tas === "lacher" || i.genre === "souci";
      return true;
    });
    var cats = {}; L.forEach(function (i) { cats[i.cat] = (cats[i.cat] || 0) + 1; });
    var ck = Object.keys(cats).sort();
    if (ck.length > 1) $("#catChips").innerHTML = '<button type="button" class="chip' + (mcat ? "" : " on") + '" data-cat="">Toutes</button>' + ck.map(function (c) { return '<button type="button" class="chip' + (mcat === c ? " on" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + " " + cats[c] + "</button>"; }).join("");
    if (mcat) L = L.filter(function (i) { return i.cat === mcat; });
    L.sort(function (a, b) { return b.at - a.at; });
    $("#memList").innerHTML = L.length ? '<ul class="liste">' + L.slice(0, 300).map(function (i) {
      var lab = [GNOM[i.genre], i.cat, i.due ? dLab(i.due, i.heure) : "", i.done ? "Fait" : "", i.certain ? "" : "Supposition à confirmer"].filter(Boolean).join(" · ");
      return '<li class="it" data-id="' + esc(i.id) + '"><span class="t"><b>' + esc(i.txt) + "</b><small>" + esc(lab) + "</small>" + (i.details ? '<small class="det">' + esc(i.details) + "</small>" : "") + '</span><span class="acts">' + (i.certain ? "" : '<button type="button" class="ib" data-a="conf" aria-label="Confirmer">' + IOK + "</button>") + '<button type="button" class="ib" data-a="x" aria-label="Oublier">' + IX + "</button></span></li>";
    }).join("") + "</ul>" : "";
    if (!L.length) { $("#memVide").hidden = false; $("#memVide").textContent = q ? "Rien trouvé ici. Demande à l'assistant : il cherche aussi dans tes anciennes discussions." : "Rien pour l'instant. Parle à l'assistant : il range tout seul tes idées, notes et infos."; }
    if (q && S.tok) $("#memList").insertAdjacentHTML("beforeend", '<button type="button" class="btn ghost" id="askMem">Demander à l\'assistant</button>');
  }
  $("#catChips").addEventListener("click", function (e) { var c = e.target.closest("[data-cat]"); if (!c) return; mcat = c.dataset.cat; renderMemoire(); });
  $("#memList").addEventListener("click", function (e) {
    if (e.target.id === "askMem") { dump.value = "Qu'est-ce que je t'ai dit sur : " + $("#cherche").value.trim() + " ?"; go("assistant"); send(); return; }
    var pj2 = e.target.closest("[data-pj]"); if (pj2) { ouvrirProjet(pj2.dataset.pj); return; }
    if (e.target.id === "newPj") { ouvrirProjet(""); return; }
    var b = e.target.closest("[data-a]"); if (!b) return;
    var it = byId(b.closest("[data-id]").dataset.id); if (!it) return;
    if (b.dataset.a === "x") { it.deleted = true; toast("Oublié."); }
    if (b.dataset.a === "conf") { it.certain = true; toast("Confirmé."); }
    touch(it); renderMemoire();
  });

  /* ---------- projets ---------- */
  function renderProjets() {
    var L = (S.projets || []).filter(function (p) { return !p.archive && (p.espace || "perso") === S.esp; });
    $("#memList").innerHTML = '<ul class="liste">' + L.map(function (p) {
      var it = vivants().filter(function (i) { return i.projet_id === p.id; }), f = it.filter(function (i) { return i.done; }).length;
      return '<li class="it"><button type="button" class="t lienbloc" data-pj="' + esc(p.id) + '"><b>' + esc(p.nom) + "</b><small>" + (it.length ? f + " sur " + it.length + " fait" + (f > 1 ? "s" : "") : "Aucune tâche liée") + (p.description ? " · " + esc(p.description.slice(0, 60)) : "") + "</small></button></li>";
    }).join("") + "</ul>" + (S.tok ? '<button type="button" class="btn ghost" id="newPj">Nouveau projet</button>' : "");
    if (!L.length) { $("#memVide").hidden = false; $("#memVide").textContent = S.tok ? "Parle d'un projet à l'assistant (\u00ab je veux lancer... \u00bb), il le crée pour toi. Ou crée-le ici." : "Les projets demandent un compte (dans Moi), pour être gardés et suivis."; }
  }
  var pjCur = null;
  function ouvrirProjet(id) {
    pjCur = id ? (S.projets || []).filter(function (p) { return p.id === id; })[0] : { id: "", nom: "", description: "", objectifs: "", notes: "", espace: pjEsp || S.esp };
    if (!pjCur) return;
    $("#pNom").value = pjCur.nom || ""; $("#pDesc").value = pjCur.description || ""; $("#pObj").value = pjCur.objectifs || ""; $("#pNotes").value = pjCur.notes || "";
    var it = vivants().filter(function (i) { return pjCur.id && i.projet_id === pjCur.id; }), f = it.filter(function (i) { return i.done; }).length;
    $("#pProg").textContent = it.length ? "Avancement : " + f + " sur " + it.length + " (" + Math.round(100 * f / it.length) + " %)" : "";
    $("#pItems").innerHTML = it.map(function (i) { return ligne(i, true); }).join("");
    $("#pResume").hidden = true; $("#pResumeBtn").hidden = !pjCur.id; $("#pDel").hidden = !pjCur.id;
    go("projet");
    if (!pjCur.id) $("#pNom").focus();
  }
  /* ---------- Mon espace : tout ce qui est à elle, au même endroit ---------- */
  function lsJson(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } }
  function renderEspace() {
    var V0 = vivants().filter(dansEsp), auj = new Date().toISOString().slice(0, 10), lim = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    var taches = V0.filter(function (i) { return i.genre === "tache" && !i.done; }).length;
    var rdv = V0.filter(function (i) { return i.due && !i.done && i.due >= auj && i.due <= lim; }).sort(function (a, b) { return (a.due + (a.heure || "")) < (b.due + (b.heure || "")) ? -1 : 1; });
    var mem = V0.filter(function (i) { return i.genre !== "tache" && i.genre !== "rdv"; }).length;
    var pj = (S.projets || []).filter(function (p) { return !p.archive && (p.espace || "perso") === S.esp; }).length;
    var outils = (lsJson("vtt.outils1") || []).length, cv = lsJson("vtt.cv1"), lg = lsJson("vtt.langue1");
    var serie = lg && (lg.dernier === auj || lg.dernier === new Date(Date.now() - 864e5).toISOString().slice(0, 10)) ? lg.serie : 0;
    var T = [
      ["taches", "✅", "Mes tâches", taches ? taches + " à faire" : "Rien à faire"],
      ["agenda", "🗓️", "Mon agenda", rdv.length ? "Prochain : " + rdv[0].txt : "Rien de prévu"],
      ["projets", "🚀", "Mes projets", pj ? pj + " projet" + (pj > 1 ? "s" : "") : "Aucun projet"],
      ["memoire", "🧠", "Ma mémoire", mem ? mem + " élément" + (mem > 1 ? "s" : "") : "Vide pour l'instant"],
      ["outils", "🧩", "Mes outils", outils ? outils + " outil" + (outils > 1 ? "s" : "") : "Demande-m'en un"],
      ["cv", "📄", "Mon CV", cv && (cv.prenom || cv.nom) ? ((cv.prenom || "") + " " + (cv.nom || "")).trim() : "Créer mon CV"],
      ["langue", "🌍", "Mes langues", serie ? "🔥 " + serie + " jour" + (serie > 1 ? "s" : "") : "Commencer une langue"],
      ["qr", "🔳", "QR code", "Créer un QR code"],
      ["c:mail_jetable", "📮", "Mail jetable", "Une adresse en un clic"],
      ["morpion", "🎮", "Morpion", "Contre l'ordi ou un ami"],
      ["respirer", "🌿", "Respirer", "Une minute pour souffler"]
    ];
    $("#esGrille").innerHTML = T.map(function (x) { return '<button type="button" class="es-tuile" ' + (x[0].indexOf("c:") === 0 ? 'data-es-outil="' + x[0].slice(2) + '"' : 'data-go="' + x[0] + '"') + '><span aria-hidden="true">' + x[1] + "</span><b>" + x[2] + "</b><small>" + esc(x[3]) + "</small></button>"; }).join("");
  }
  $("#esGrille").addEventListener("click", function (e) {
    var b = e.target.closest("[data-es-outil]"); if (!b) return;
    S.chat.push({ r: "ai", t: "Voici ton adresse e-mail jetable. Les messages arrivent juste en dessous.", outil: b.dataset.esOutil, local: true }); save(); go("assistant"); renderChat(); debutReponse();
  });

  /* ---------- page Mes projets ---------- */
  var pjEsp = null;
  function renderPageProjets() {
    var esp = pjEsp || S.esp;
    $$("[data-pjesp]").forEach(function (b) { b.classList.toggle("on", b.dataset.pjesp === esp); });
    var L = (S.projets || []).filter(function (p) { return !p.archive && (p.espace || "perso") === esp; });
    $("#pjNouveau").hidden = !S.tok;
    if (!S.tok) { $("#pjListe").innerHTML = '<p class="ap">Les projets demandent un compte : ouvre le menu \u2630 puis Mon compte. Ensuite, parle-moi de tes projets, je les crée et je les suis pour toi.</p>'; return; }
    $("#pjListe").innerHTML = L.length ? '<div class="pj-cartes">' + L.map(function (p) {
      var it = vivants().filter(function (i) { return i.projet_id === p.id; }), f = it.filter(function (i) { return i.done; }).length, pc = it.length ? Math.round(100 * f / it.length) : 0;
      var proch = it.filter(function (i) { return !i.done; }).sort(function (a, b) { return (a.due || "9") < (b.due || "9") ? -1 : 1; })[0];
      return '<button type="button" class="pj-carte" data-pjo="' + esc(p.id) + '"><b>' + esc(p.nom) + "</b>" + (p.description ? "<small>" + esc(p.description) + "</small>" : "") +
        '<div class="pj-barre"><i style="width:' + pc + '%"></i></div><span class="pj-info">' + (it.length ? f + " sur " + it.length + " fait" + (f > 1 ? "s" : "") + " · " + pc + " %" : "Aucune tâche liée") + "</span>" +
        (proch ? '<span class="pj-proch">Prochaine étape : ' + esc(proch.txt) + (proch.due ? " (" + esc(dLab(proch.due, proch.heure)) + ")" : "") + "</span>" : "") + "</button>";
    }).join("") + "</div>" : '<p class="ap">Aucun projet ' + (esp === "pro" ? "pro" : "perso") + ' pour l\'instant. Crée-en un, ou parle-moi d\'un projet dans la discussion (« je veux lancer... »), je le crée et je le suis pour toi.</p>';
  }
  $("#v-projets").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pjesp]"); if (b) { pjEsp = b.dataset.pjesp; renderPageProjets(); return; }
    var c = e.target.closest("[data-pjo]"); if (c) { ouvrirProjet(c.dataset.pjo); return; }
    if (e.target.id === "pjNouveau") ouvrirProjet("");
  });

  $("#pItems").addEventListener("click", function (e) { actionLigne(e); if (pjCur) ouvrirProjet(pjCur.id); });
  $("#pSave").addEventListener("click", function () {
    var nom = $("#pNom").value.trim(); if (!nom) { toast("Donne un nom au projet."); return; }
    call("projet", { projet: { id: pjCur.id || undefined, nom: nom, description: $("#pDesc").value, objectifs: $("#pObj").value, notes: $("#pNotes").value, espace: pjCur.espace || S.esp } }).then(function (j) {
      if (!j.projet) return toast("Enregistrement impossible.");
      S.projets = (S.projets || []).filter(function (p) { return p.id !== j.projet.id; }); S.projets.push(j.projet); pjCur = j.projet; save(); toast("Projet enregistré."); ouvrirProjet(j.projet.id);
    });
  });
  $("#pResumeBtn").addEventListener("click", function () {
    var b = this; b.disabled = true; b.textContent = "Je fais le point...";
    call("resume_projet", { id: pjCur.id }).then(function (j) {
      b.disabled = false; b.textContent = "Où j'en suis ?";
      if (j._s === 429) return toast("Tu as utilisé tes messages du jour.");
      if (!j.resume) return toast("Je n'ai pas pu faire le point. Réessaie.");
      $("#pResume").hidden = false; $("#pResume").innerHTML = md(j.resume);
    });
  });
  $("#pDel").addEventListener("click", function () {
    if (!confirm("Supprimer ce projet ? Les tâches liées restent dans ta liste.")) return;
    call("projet_del", { id: pjCur.id }).then(function () { S.projets = S.projets.filter(function (p) { return p.id !== pjCur.id; }); S.items.forEach(function (i) { if (i.projet_id === pjCur.id) i.projet_id = null; }); save(); toast("Projet supprimé."); go("projets"); });
  });

  /* ======================= MOI : compte, réglages, données ======================= */
  var loginEmail = "";
  $("#loginCode").addEventListener("click", function () {
    var e = $("#loginEmail").value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { toast("Vérifie ton adresse e-mail."); return; }
    var b = this; b.disabled = true;
    call("code", { email: e }).then(function (j) {
      b.disabled = false;
      if (j._s === 429) return toast(j.error === "attends" ? "Un code vient d'être envoyé. Attends un peu avant d'en redemander." : "Trop de demandes. Réessaie plus tard.");
      if (!j.ok) return toast("L'e-mail n'a pas pu être envoyé. Vérifie l'adresse.");
      loginEmail = e; $("#loginEtape1").hidden = true; $("#loginEtape2").hidden = false; $("#loginOtp").value = ""; $("#loginOtp").focus(); toast("Code envoyé. Regarde aussi dans les spams.");
    }).catch(function () { b.disabled = false; toast("Connexion impossible. Réessaie."); });
  });
  $("#loginRetour").addEventListener("click", function () { $("#loginEtape1").hidden = false; $("#loginEtape2").hidden = true; });
  $("#loginOtp").addEventListener("input", function () { if (this.value.replace(/\D/g, "").length === 6) $("#loginGo").click(); });
  $("#loginGo").addEventListener("click", function () {
    var c = $("#loginOtp").value.replace(/\D/g, ""); if (c.length !== 6) { toast("Le code a 6 chiffres."); return; }
    var b = this; b.disabled = true;
    var loc = vivants().map(function (i) { return { id: i.id, txt: i.txt, details: i.details, genre: i.genre, cat: i.cat, tas: i.tas, due: i.due, heure: i.heure, priorite: i.priorite, done: i.done, certain: i.certain, espace: i.espace }; });
    call("login", { email: loginEmail, code: c, items: loc, appareil: appareil() }).then(function (j) {
      b.disabled = false;
      if (!j.token) return toast(j.error === "expire" ? "Ce code a expiré. Redemande-en un." : "Code incorrect.");
      S.tok = j.token; S.user = j.user; S.since = ""; save();
      if (window.VTT.syncPlus) setTimeout(window.VTT.syncPlus, 500);
      if (window.VTT.apresConnexion) setTimeout(window.VTT.apresConnexion, 300);
      toast(j.nouveau ? "Bienvenue ! Ton compte est créé." : "Te revoilà !");
      sync().then(function () { renderMoi(); });
    }).catch(function () { b.disabled = false; toast("Connexion impossible. Réessaie."); });
  });
  /* ---------- compte avec clé privée (sans e-mail), via la fonction vtt-plus ---------- */
  var API2 = API + "-plus";
  function call2(a, b) { b = b || {}; b.a = a; if (S.tok) b.t = S.tok; return fetch(API2, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json().catch(function () { return {}; }); }); }
  function finirConnexion(j, msg) {
    S.tok = j.token; S.user = j.user; S.since = ""; save();
    if (window.VTT.syncPlus) setTimeout(window.VTT.syncPlus, 500);
    if (window.VTT.apresConnexion) setTimeout(window.VTT.apresConnexion, 300);
    if (msg) toast(msg);
    sync().then(function () { renderMoi(); });
  }
  function montrerCle(cle, apres) {
    $("#cleTxt").textContent = cle; $("#cleOk").checked = false; $("#cleFini").disabled = true;
    $("#compteOff").hidden = true; $("#compteOn").hidden = true; $("#cleAffiche").hidden = false; window.scrollTo(0, 0);
    $("#cleFini").onclick = function () { $("#cleAffiche").hidden = true; apres(); };
  }
  $("#cleOk").addEventListener("change", function () { $("#cleFini").disabled = !this.checked; });
  $("#cleCopie").addEventListener("click", function () { var c = $("#cleTxt").textContent; (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(function () { toast("Clé copiée. Colle-la dans tes notes ou ton gestionnaire de mots de passe."); }).catch(function () { toast("Sélectionne la clé et copie-la."); }); });
  $("#cleDl").addEventListener("click", function () { var c = $("#cleTxt").textContent; telecharger("cle-vide-ta-tete.txt", new Blob(["Ma clé privée Oyla\n\n" + c + "\n\nPour te connecter : https://jdjweb.app/videtatete/ puis Compte, « J'ai déjà une clé privée ».\nNe la donne à personne.\n"], { type: "text/plain" })); });
  $("#cleCreer").addEventListener("click", function () {
    var b = this; b.disabled = true;
    call2("cle_creer", { appareil: appareil() }).then(function (j) {
      b.disabled = false;
      if (!j.cle) return toast(j.error === "quota" ? "Trop de comptes créés depuis ici, réessaie plus tard." : "Création impossible, réessaie.");
      var tmp = j; montrerCle(j.cle, function () { finirConnexion(tmp, "Bienvenue ! Ton compte est créé."); });
    }).catch(function () { b.disabled = false; toast("Pas de connexion."); });
  });
  $("#cleJai").addEventListener("click", function () { $("#loginEtape1").hidden = true; $("#loginAutres").hidden = true; $("#loginCle").hidden = false; $("#cleIn").focus(); });
  $("#cleRetour").addEventListener("click", function () { $("#loginEtape1").hidden = false; $("#loginAutres").hidden = false; $("#loginCle").hidden = true; });
  $("#cleGo").addEventListener("click", function () {
    var c = $("#cleIn").value.trim(); if (c.replace(/[^a-z0-9]/gi, "").length < 20) { toast("La clé ressemble à VTT-XXXX-XXXX-XXXX-XXXX-XXXX."); return; }
    var b = this; b.disabled = true;
    call2("cle_login", { cle: c, appareil: appareil() }).then(function (j) {
      b.disabled = false;
      if (!j.token) return toast(j.error === "quota" ? "Trop d'essais, réessaie dans un moment." : "Clé incorrecte.");
      $("#cleIn").value = ""; finirConnexion(j, "Te revoilà !");
    }).catch(function () { b.disabled = false; toast("Pas de connexion."); });
  });
  var cleConf = false;
  $("#cleNouv").addEventListener("click", function () {
    var b = this;
    if (!cleConf) { cleConf = true; b.querySelector("span").textContent = "Créer une nouvelle clé ? (l'ancienne ne marchera plus) Touche encore"; setTimeout(function () { cleConf = false; b.querySelector("span").textContent = "Clé privée (connexion sans e-mail)"; }, 4000); return; }
    cleConf = false; b.querySelector("span").textContent = "Clé privée (connexion sans e-mail)";
    call2("cle_nouvelle").then(function (j) { if (!j.cle) return toast("Impossible, réessaie."); montrerCle(j.cle, function () { renderMoi(); toast("Ta nouvelle clé est active."); }); });
  });
  function appareil() { var u = navigator.userAgent; return (/iPhone|iPad/.test(u) ? "iPhone ou iPad" : /Android/.test(u) ? "Android" : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "PC Windows" : "Navigateur") + (window.matchMedia("(display-mode: standalone)").matches ? " (appli)" : ""); }
  function deco(silencieux) { S.tok = ""; S.user = null; S.since = ""; S.convs = []; save();
    try { ["vtt.salons", "vtt.msgs", "vtt.pins1", "vtt.lienH", "vtt.invite", "vtt.bienvenue"].forEach(function (k) { localStorage.removeItem(k); }); } catch (x) { /* rien */ }
    if (!silencieux) { location.replace(location.pathname); return; } if (!silencieux) toast("Tu es déconnecté. Ce qui est sur cet appareil reste."); else toast("Ta session a expiré, reconnecte-toi dans Réglages, Mon compte."); render(); }

  var moiInfo = null;
  function renderMoi() {
    var on = !!S.tok;
    $("#compteOff").hidden = on; $("#compteOn").hidden = !on; $("#agendaSync").hidden = !on; $("#syncBtn").hidden = !on; $("#sessBtn").hidden = !on; if (on) lienAgenda(); $("#donneesCompte").hidden = !on; $("#santeLigne").hidden = !on; $("#mesCats").hidden = !on;
    $("#webOk").checked = S.web !== false;
    if (!on) return;
    $("#cleAffiche").hidden = true;
    $("#compteInfo").textContent = (S.user && S.user.email) || (S.user && S.user.cle ? "Compte avec clé privée" : "");
    call("moi").then(function (j) {
      if (!j.user) return; moiInfo = j; S.user = j.user; save();
      var lim = j.plan.msgs_jour, n = j.msgs_auj;
      var sansMail = /@videtatete\.invalid$/.test(j.user.email);
      $("#compteInfo").textContent = sansMail ? "Compte avec clé privée" : j.user.email; $("#avatar").textContent = sansMail ? "🔑" : j.user.email.charAt(0).toUpperCase(); $("#aboNom").textContent = j.plan.nom || "Gratuit";
      $("#jauge").style.width = Math.min(100, Math.round(100 * n / lim)) + "%";
      $("#compteQuota").textContent = n + "/" + lim + " messages aujourd'hui · " + j.memoire + " souvenir" + (j.memoire > 1 ? "s" : "");
      $("#santeOk").checked = !!j.user.consent_sante;
      var perso = (j.cats || []).slice(12);
      $("#catsPerso").innerHTML = perso.length ? perso.map(function (c) { return '<button type="button" class="chip" data-catdel="' + esc(c) + '">' + esc(c) + " ×</button>"; }).join("") : '<p class="fine gauche">Ajoute tes propres catégories : l\'assistant les utilisera.</p>';
    });
  }
  $("#syncBtn").addEventListener("click", function () { sync().then(function () { toast("Tout est synchronisé."); renderMoi(); }); });
  $("#webOk").addEventListener("change", function () { S.web = this.checked; save(); });
  $("#santeOk").addEventListener("change", function () {
    var ok = this.checked;
    if (!ok && !confirm("Retirer ton accord ? Les infos de santé déjà gardées seront effacées.")) { this.checked = true; return; }
    call("sante", { ok: ok }).then(function () { if (S.user) S.user.consent_sante = ok; if (!ok) S.items.forEach(function (i) { if (i.cat === "Santé") i.deleted = true; }); save(); toast(ok ? "D'accord, je garde tes infos de santé." : "Tes infos de santé sont effacées."); });
  });
  $("#addCat").addEventListener("click", function () { var v = $("#newCat").value.trim(); if (!v) return; call("cat_add", { nom: v }).then(function () { $("#newCat").value = ""; renderMoi(); toast("Catégorie ajoutée."); }); });
  $("#catsPerso").addEventListener("click", function (e) { var c = e.target.closest("[data-catdel]"); if (c) call("cat_del", { nom: c.dataset.catdel }).then(function () { renderMoi(); }); });
  $("#exportBtn").addEventListener("click", function () {
    if (!S.tok) { telecharger("vide-ta-tete-export.json", new Blob([JSON.stringify({ app: "Oyla", exporte_le: new Date().toISOString(), memoire: vivants(), discussion: S.chat }, null, 2)], { type: "application/json" })); return; }
    call("export").then(function (j) { delete j._s; telecharger("vide-ta-tete-export.json", new Blob([JSON.stringify(j, null, 2)], { type: "application/json" })); toast("Export téléchargé."); });
  });
  $("#sessBtn").addEventListener("click", function () {
    var ul = $("#sessList");
    call("sessions").then(function (j) {
      ul.hidden = false;
      ul.innerHTML = (j.sessions || []).map(function (s) { var d = new Date(s.last_seen); return "<li>" + esc(s.appareil || "Appareil") + "<small> · vu le " + d.getDate() + " " + MOIS[d.getMonth()] + "</small></li>"; }).join("") + '<li><button type="button" class="lien danger" id="decoTout">Déconnecter tous mes appareils</button></li>';
      $("#decoTout").onclick = function () { if (confirm("Déconnecter tous tes appareils, y compris celui-ci ?")) call("logout_all").then(function () { deco(); }); };
    });
  });
  $("#logoutBtn").addEventListener("click", function () { call("logout").then(function () { deco(); }); });
  $("#delBtn").addEventListener("click", function () {
    var t = prompt("Ton compte et toutes tes données (mémoire, projets, discussions) seront supprimés pour toujours. Pour confirmer, écris SUPPRIMER :");
    if (t !== "SUPPRIMER") { if (t !== null) toast("Suppression annulée."); return; }
    call("supprimer_compte", { confirme: "SUPPRIMER" }).then(function (j) { if (j.ok) { S.items = []; S.projets = []; S.chat = []; S.conv = ""; deco(true); toast("Ton compte et tes données sont supprimés."); } });
  });
  $("#wipeBtn").addEventListener("click", function () {
    if (!confirm("Effacer tout ce qui est sur cet appareil ?" + (S.tok ? " Ton compte, lui, garde tes données." : " Sans compte, c'est définitif."))) return;
    var dev = S.dev; try { localStorage.removeItem(KEY); } catch (e) {} S = load(); S.dev = dev; save(); renderEsp(); render(); toast("Cet appareil est vidé.");
  });

  /* ---------- synchronisation (avec compte) ---------- */
  var pushT = null, syncing = null;
  function pushSoon() { if (!S.tok) return; clearTimeout(pushT); pushT = setTimeout(sync, 1500); }
  function sync() {
    if (!S.tok) return Promise.resolve();
    if (syncing) return syncing;
    var depuis = S.lastPush || 0, t0 = Date.now();
    var mod = S.items.filter(function (i) { return (i.maj || 0) > depuis; }).slice(0, 500).map(function (i) { return { id: i.id, txt: i.txt, details: i.details, genre: i.genre, cat: i.cat, tas: i.tas, due: i.due, heure: i.heure, priorite: i.priorite, done: i.done, skip: i.skip, certain: i.certain, projet_id: i.projet_id, source: i.source, deleted: !!i.deleted, espace: i.espace, maj: i.maj }; });
    syncing = call("sync", { since: S.since || "", items: mod }).then(function (j) {
      syncing = null;
      if (!j.now) return;
      S.lastPush = t0;
      (j.items || []).forEach(function (r) {
        var ex = byId(r.id), maj = new Date(r.updated_at).getTime();
        var o = { id: r.id, txt: r.txt, details: r.details, genre: r.genre, cat: r.cat, tas: r.tas || (r.genre === "souci" ? "lacher" : r.genre === "tache" || r.genre === "rdv" ? "faire" : "tard"), due: r.due, heure: r.heure, priorite: r.priorite, done: r.done, skip: r.skip, certain: r.certain, projet_id: r.projet_id, source: r.source, deleted: r.deleted, espace: r.espace || "perso", maj: maj, at: new Date(r.created_at).getTime() };
        if (!ex) S.items.push(o); else if (maj >= (ex.maj || 0) - 2000) for (var k in o) ex[k] = o[k];
      });
      (j.projets || []).forEach(function (p) { S.projets = (S.projets || []).filter(function (x) { return x.id !== p.id; }); S.projets.push(p); });
      if (j.convs && j.convs.length) { var ids = {}; j.convs.forEach(function (c) { ids[c.id] = 1; }); S.convs = j.convs.concat((S.convs || []).filter(function (c) { return !ids[c.id]; })).slice(0, 200); }
      S.items = S.items.filter(function (i) { return !(i.deleted && (i.maj || 0) < Date.now() - 30 * 86400000); });
      S.since = j.now; save(); if (cur !== "assistant") render();
    }).catch(function () { syncing = null; });
    return syncing;
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { sync(); rappelJour(); } });
  setInterval(function () { if (!document.hidden) sync(); }, 60000);

  /* ======================= RESPIRER ======================= */
  var mins = 1, timer = null, endAt = 0, inhale = true, orb = $("#orb");
  $$(".durs button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (timer) return; mins = +b.dataset.min;
      $$(".durs button").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
      $("#breathBtn").textContent = "Commencer " + mins + " min";
    });
  });
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {} }
  function tick() {
    var left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    $("#breathLeft").textContent = left ? "Encore " + Math.floor(left / 60) + " min " + pad(left % 60) : "";
    if (!left) { stop(); $("#phase").textContent = "Bravo."; toast("Bien joué. Tu peux reprendre tranquillement."); }
  }
  function phase() { inhale = !inhale; orb.classList.toggle("in", inhale); $("#phase").textContent = inhale ? "Inspire" : "Expire"; buzz(); }
  function start() { endAt = Date.now() + mins * 60000; inhale = false; phase(); timer = { a: setInterval(phase, 5000), b: setInterval(tick, 1000) }; tick(); $("#breathBtn").textContent = "Arrêter"; }
  function stop() { if (timer) { clearInterval(timer.a); clearInterval(timer.b); } timer = null; orb.classList.remove("in"); $("#phase").textContent = "Prêt ?"; $("#breathLeft").textContent = ""; $("#breathBtn").textContent = "Commencer " + mins + " min"; }
  $("#breathBtn").addEventListener("click", function () { if (timer) stop(); else start(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && timer) stop(); });

  /* ======================= MORPION ======================= */
  var G = [], fini = false;
  var LIGNES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var NIV = ["facile", "moyen", "imbattable"];
  function gagnant(g) { for (var i = 0; i < 8; i++) { var l = LIGNES[i]; if (g[l[0]] && g[l[0]] === g[l[1]] && g[l[1]] === g[l[2]]) return { j: g[l[0]], l: l }; } return g.every(Boolean) ? { j: "=" } : null; }
  function minimax(g, j) {
    var w = gagnant(g); if (w) return { s: w.j === "x" ? 10 : w.j === "o" ? -10 : 0 };
    var best = { s: j === "x" ? -99 : 99, i: -1 };
    for (var i = 0; i < 9; i++) if (!g[i]) { g[i] = j; var r = minimax(g, j === "x" ? "o" : "x"); g[i] = ""; if ((j === "x" && r.s > best.s) || (j === "o" && r.s < best.s)) best = { s: r.s, i: i }; }
    return best;
  }
  function coupOrdi() {
    var libres = G.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; });
    var niv = S.morpion.niv, hasard = niv === 0 ? 0.75 : niv === 1 ? 0.3 : 0;
    return Math.random() < hasard ? libres[Math.floor(Math.random() * libres.length)] : minimax(G.slice(), "x").i;
  }
  function dessine(l) {
    $("#grille").innerHTML = G.map(function (v, i) { return '<button type="button" class="case' + (l && l.indexOf(i) >= 0 ? " gagne" : "") + '" data-c="' + i + '" aria-label="Case ' + (i + 1) + (v ? (v === "o" ? ", rond" : ", croix") : ", vide") + '"' + (v || fini ? " disabled" : "") + ">" + (v === "o" ? '<span class="o"></span>' : v === "x" ? '<span class="xx"></span>' : "") + "</button>"; }).join("");
    var m = S.morpion; $("#mScore").textContent = "Toi " + m.v + " · Ordi " + m.d + " · Nuls " + m.n;
    $("#mNiveau").textContent = "Niveau : " + NIV[m.niv];
  }
  function finPartie(w) {
    fini = true;
    if (w.j === "o") { S.morpion.v++; $("#mStatut").textContent = "Gagné ! Bien joué."; }
    else if (w.j === "x") { S.morpion.d++; $("#mStatut").textContent = "L'ordi gagne cette fois."; }
    else { S.morpion.n++; $("#mStatut").textContent = "Match nul."; }
    save(); dessine(w.l);
  }
  function nouvellePartie() { G = ["", "", "", "", "", "", "", "", ""]; fini = false; $("#mStatut").textContent = "Tu joues les ronds. À toi."; dessine(); }
  $("#grille").addEventListener("click", function (e) {
    var b = e.target.closest("[data-c]"); if (!b || fini) return;
    var i = +b.dataset.c; if (G[i]) return;
    G[i] = "o"; buzz(); var w = gagnant(G); if (w) return finPartie(w);
    dessine(); $("#mStatut").textContent = "L'ordi réfléchit...";
    setTimeout(function () { G[coupOrdi()] = "x"; var w2 = gagnant(G); if (w2) return finPartie(w2); $("#mStatut").textContent = "À toi."; dessine(); }, 380);
  });
  $("#mRejouer").addEventListener("click", nouvellePartie);
  $("#mNiveau").addEventListener("click", function () { S.morpion.niv = (S.morpion.niv + 1) % 3; save(); nouvellePartie(); });

  /* ======================= VOIX ======================= */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    var mic = $("#micBtn"), rec = null; mic.hidden = false;
    mic.addEventListener("click", function () {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = "fr-FR"; rec.continuous = true; rec.interimResults = false;
      rec.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { var t = e.results[i][0].transcript.trim(); if (t) { dump.value += (dump.value && !/\s$/.test(dump.value) ? " " : "") + t; S.draft = dump.value; save(); grow(); } } };
      rec.onend = function () { rec = null; mic.classList.remove("on"); mic.setAttribute("aria-label", "Parler au lieu d'écrire"); };
      rec.onerror = function (e) { if (e.error === "not-allowed") toast("Autorise le micro pour parler à l'assistant."); };
      try { rec.start(); mic.classList.add("on"); mic.setAttribute("aria-label", "Arrêter d'écouter"); toast("Je t'écoute. Touche le micro pour arrêter."); } catch (e) { rec = null; }
    });
  }

  /* ======================= iPhone et installation ======================= */
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  $("#iosClose").addEventListener("click", function () { $("#iosBar").hidden = true; });
  // installation et notifications : installer.js

  /* ======================= rendu ======================= */
  function rappelJour() {
    var k = ymd(new Date()); if (S.rapDay === k) return;
    var n = vivants().filter(function (i) { return !i.done && i.due && diff(i.due) === 0; }).length;
    if (n) { S.rapDay = k; save(); setTimeout(function () { toast(n > 1 ? n + " choses à ne pas oublier aujourd'hui. Regarde l'Agenda." : "1 chose à ne pas oublier aujourd'hui. Regarde l'Agenda."); }, 900); }
  }
  function render() {
    if (cur === "assistant") renderChat();
    if (cur === "hist") renderHist();
    if (cur === "agenda") renderAgenda();
    if (cur === "espace") renderEspace();
    if (cur === "taches") renderTaches();
    if (cur === "memoire") renderMemoire();
    if (cur === "moi") renderMoi();
    if (cur === "morpion" && !G.length) nouvellePartie();
    if (cur !== "respirer" && timer) stop();
  }
  save(); renderEsp(); grow();
  var h0 = (location.hash || "").slice(1);
  // premier écran : continuer sur le site, ou installer sur iPhone / Android, puis création du compte
  var appliOuverte = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var vuBienvenue = false; try { vuBienvenue = !!localStorage.getItem("vtt.bienvenue"); } catch (x) { /* rien */ }
  if (appliOuverte) { $("#bvStores").hidden = true; $("#bvSite").textContent = "Créer mon compte"; $(".bv-fin").hidden = true; }
  $("#bvSite").addEventListener("click", function () { try { localStorage.setItem("vtt.bienvenue", "1"); } catch (x) { /* rien */ } go("moi"); });
  $("#bvIos").addEventListener("click", function () { if (window.VTT.installer) window.VTT.installer(null, "ios-safari"); });
  $("#bvAndroid").addEventListener("click", function () { if (window.VTT.installer) window.VTT.installer(null, "and-chrome"); });
  if (!S.tok && !vuBienvenue && !/^(i=|@|s=)/.test(h0)) { go("bienvenue", false); ouvrirLien(); }
  else if (!ouvrirLien() && !/^(i=|@|s=)/.test(h0)) go(document.getElementById("v-" + h0) && ["salon", "invite", "partie", "partage", "outil", "projet"].indexOf(h0) < 0 ? h0 : "messages", false);
  window.addEventListener("hashchange", function () { ouvrirLien(); });
  rappelJour();
  if (S.tok) sync();
})();
