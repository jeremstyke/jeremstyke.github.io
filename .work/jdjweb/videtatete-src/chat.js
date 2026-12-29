/* Oyla - messagerie (mélange WhatsApp et Telegram).
   L'IA en premier, puis les conversations à deux, les groupes et les canaux. Photos, vocaux, fichiers, réactions,
   réponses, modifier, épingler, coches lu, « écrit... », temps réel, notifications, profils avec statut,
   recherche par pseudo et canaux publics (@nom). L'IA répond quand on écrit @IA. Serveur : fonction vtt-chat. */
(function () {
  "use strict";
  var V = window.VTT, SB = "https://txvrlvcxfnylnrpdrxtt.supabase.co", API = SB + "/functions/v1/vtt-chat";
  var PUB = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function txt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)(@IA)\b/gi, '$1<span class="ment">$2</span>').replace(/\n/g, "<br>"); }
  function appel(a, b) {
    b = b || {}; b.a = a; if (V.S.tok) b.t = V.S.tok;
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); });
  }
  V.chatAppel = appel;
  function heure(iso) { return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }
  function quand(iso) {
    var d = new Date(iso), n = new Date();
    if (d.toDateString() === n.toDateString()) return heure(iso);
    var hier = new Date(Date.now() - 864e5); if (d.toDateString() === hier.toDateString()) return "Hier";
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }
  function jour(iso) {
    var d = new Date(iso), n = new Date(); if (d.toDateString() === n.toDateString()) return "Aujourd'hui";
    var hier = new Date(Date.now() - 864e5); if (d.toDateString() === hier.toDateString()) return "Hier";
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }
  function vu(iso) {
    if (!iso) return ""; var m = (Date.now() - new Date(iso)) / 60000;
    if (m < 3) return "en ligne"; if (m < 60) return "vu il y a " + Math.round(m) + " min";
    return "vu " + (new Date(iso).toDateString() === new Date().toDateString() ? "à " + heure(iso) : quand(iso).toLowerCase() + " à " + heure(iso));
  }
  function initiale(n) {
    // comme Telegram : 1 ou 2 initiales (ou l'emoji du début du nom)
    var m = Array.from(String(n || "?").trim()), mots = String(n || "").trim().split(/\s+/).filter(function (w) { return /^[\p{L}\p{N}]/u.test(w); });
    if (m.length && !/[\p{L}\p{N}]/u.test(m[0])) return esc(m[0]);
    return esc(((mots[0] || "?").charAt(0) + (mots[1] ? mots[1].charAt(0) : "")).toUpperCase());
  }
  var COUL = ["#5B4BC4", "#0F766E", "#B45309", "#9B2C2C", "#1F4E79", "#7C3AED", "#BE185D"];
  function coul(s) { var h = 0; for (var i = 0; i < (s || "").length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return COUL[h % COUL.length]; }
  var ICO = {};
  function av(nom, img, type, cl) {
    if (img) return '<span class="av ' + (cl || "") + '"><img src="' + esc(img) + '" alt="" loading="lazy"></span>';
    var c = coul(nom || "?");
    return '<span class="av ' + (cl || "") + '" style="background:linear-gradient(180deg,' + c + 'bb,' + c + ')">' + initiale(nom) + "</span>";
  }
  var OFF = '<svg class="off" viewBox="0 0 24 24" aria-label="Officiel"><path fill="#1D9BF0" d="M12 1.5l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CATS = [["famille", "👨‍👩‍👧", "Famille"], ["amis", "🎉", "Amis et sorties"], ["sport", "⚽", "Club de sport"], ["jeux", "🎮", "Jeux vidéo"], ["travail", "💼", "Travail et équipe"], ["asso", "🤝", "Association"], ["parents", "🏫", "Parents d'élèves"], ["coloc", "🏠", "Colocation"], ["voisins", "🏡", "Voisins"], ["autre", "💬", "Autre"]];
  function catDe(k) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === k) return CATS[i]; return null; }
  var OUT = {
    apporter: { e: "🧺", n: "Qui apporte quoi", kind: "liste", mode: "prendre", titre: "Qui apporte quoi ?", ex: ["Boissons", "Dessert", "Chips"] },
    gouter: { e: "🧃", n: "Qui apporte le goûter", kind: "liste", mode: "prendre", titre: "Qui apporte le goûter ?", ex: ["Gâteau", "Jus de fruits", "Eau"] },
    courses: { e: "🛒", n: "Liste de courses", kind: "liste", mode: "cocher", titre: "Liste de courses", ex: ["Pain", "Lait", "Œufs"] },
    taches: { e: "✅", n: "Tâches à se partager", kind: "liste", mode: "taches", titre: "Tâches à se partager", ex: ["Réserver la salle", "Préparer le budget"] },
    menage: { e: "🧹", n: "Planning du ménage", kind: "liste", mode: "taches", titre: "Ménage de la semaine", ex: ["Cuisine", "Salle de bain", "Poubelles"] },
    covoit: { e: "🚗", n: "Covoiturage", kind: "liste", mode: "prendre", titre: "Covoiturage", ex: ["Voiture de "], cap: true },
    vient: { e: "🙋", n: "Qui vient ?", kind: "presence", titre: "Qui vient ?", quand: "Quand ? (ex. samedi 20h)" },
    match: { e: "⚽", n: "Présences au match", kind: "presence", titre: "Présents au match", quand: "Quand ? (ex. dimanche 10h)" },
    entrain: { e: "🏃", n: "Présences à l'entraînement", kind: "presence", titre: "Entraînement", quand: "Quand ? (ex. mercredi 18h)" },
    cesoir: { e: "🎮", n: "Qui joue ce soir ?", kind: "presence", titre: "Qui joue ce soir ?", quand: "Heure et jeu (ex. 21h, Fortnite)" },
    reunion: { e: "📅", n: "Réunion", kind: "presence", titre: "Réunion", quand: "Quand et où ?" },
    equipes: { e: "🎲", n: "Équipes au hasard", kind: "equipes", titre: "Équipes" },
    sd: { e: "📊", n: "Sondage" }, tir: { e: "🎁", n: "Tirage au sort de cadeaux" }
  };
  var OUT_CAT = { famille: ["apporter", "courses", "vient", "tir", "sd"], amis: ["vient", "apporter", "sd", "equipes", "tir"], sport: ["match", "entrain", "covoit", "gouter", "equipes", "sd"], jeux: ["cesoir", "equipes", "sd", "tir"],
    travail: ["reunion", "taches", "apporter", "sd"], asso: ["reunion", "taches", "apporter", "sd"], parents: ["covoit", "apporter", "vient", "sd"], coloc: ["courses", "menage", "apporter", "sd"], voisins: ["apporter", "vient", "sd"],
    autre: ["apporter", "vient", "sd", "courses", "equipes", "tir"], duo: ["apporter", "sd", "courses"] };
  var annonceMode = false;
  function taille(o) { return o > 1048576 ? (o / 1048576).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(o / 1024)) + " Ko"; }
  var LIEN = location.origin + location.pathname;
  // liens publics (avec la belle image d'aperçu) : à remplacer par le futur domaine
  var LIENS = "https://vtt-lien-production.up.railway.app";
  var REACS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
  var STATUTS = ["🟢 Dispo", "💼 Au travail", "⛔ Occupé", "😴 Je dors", "🚗 Sur la route", "🏖️ En vacances", "🎮 Je joue", "🔋 Batterie faible"];

  /* ---------- temps réel (Supabase Realtime, signal sans contenu) ---------- */
  var rt = null, rtPerso = null, rtSalon = null, rtOk = false, canal = null, monId = null;
  function rtCharge(cb) {
    if (window.supabase) { cb(); return; }
    var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/dist/umd/supabase.js";
    s.onload = cb; s.onerror = function () {}; document.head.appendChild(s);
  }
  function rtClient() { if (!rt && window.supabase) rt = window.supabase.createClient(SB, PUB, { auth: { persistSession: false, autoRefreshToken: false } }); return rt; }
  function rtPersoOn() {
    if (!canal || rtPerso) return;
    rtCharge(function () {
      var c = rtClient(); if (!c || rtPerso) return;
      rtPerso = c.channel("vtt-u-" + canal).on("broadcast", { event: "liste" }, function () { chargeListe(); }).subscribe(function (st) { rtOk = st === "SUBSCRIBED"; });
    });
  }
  function rtSalonOn(id) {
    rtSalonOff();
    rtCharge(function () {
      var c = rtClient(); if (!c || id !== cour) return;
      rtSalon = c.channel("vtt-" + id)
        .on("broadcast", { event: "nouveau" }, function () { if (id === cour) charge(false); })
        .on("broadcast", { event: "maj" }, function () { if (id === cour) charge(true, false, true); })
        .on("broadcast", { event: "lu" }, function (p) { if (id === cour && p.payload && p.payload.uid !== monId) charge(true, false, true); })
        .on("broadcast", { event: "ecrit" }, function (p) { if (id === cour && p.payload && p.payload.uid !== monId) ecritPar(p.payload.nom); })
        .subscribe();
    });
  }
  function rtSalonOff() { if (rtSalon && rt) { try { rt.removeChannel(rtSalon); } catch (e) {} } rtSalon = null; }

  /* ---------- liste des conversations (accueil) ---------- */
  var salons = [], pseudo = null, monAvatar = null, monStatut = "", tListe = null, onglet = "tout", cherche = "", trouves = null;
  function badgeApp(n) {
    var b = $("#msgBadge"); if (b) { b.hidden = !n; b.textContent = n > 99 ? "99+" : n; }
    try { document.title = (n ? "(" + n + ") " : "") + "Oyla"; } catch (e) {}
    try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {}
  }
  function apercuDernier(s) {
    if (!s.dernier) return s.type === "duo" ? "Dis bonjour 👋" : s.admins_seuls ? "Annonces" : "Invite tes amis avec le lien";
    var d = s.dernier, pre = d.moi ? (d.lu ? '<i class="tk lu">✓✓</i>' : '<i class="tk">✓</i>') : (s.type !== "duo" && !s.admins_seuls && d.auteur !== "Toi" ? esc(d.auteur) + " : " : d.auteur === "IA" ? "IA : " : "");
    return pre + esc(d.texte.replace(/\*\*/g, ""));
  }
  function vueListe() {
    var z = $("#msgListe"); if (!z) return;
    document.querySelectorAll("[data-onglet]").forEach(function (b) { b.classList.toggle("on", b.dataset.onglet === onglet); });
    var ia = ""; var iaOld = '<button type="button" class="conv conv-ia" data-ianouv><span class="av ia"><img src="logo-96.png" alt=""></span><span class="ct"><b>IA</b><small>Nouvelle conversation : demande-lui ce que tu veux</small></span><span class="meta"><small class="ep">📌</small></span></button>';
    var notif = V.notifBandeau ? V.notifBandeau() : "";
    if (!V.S.tok) {
      z.innerHTML = ia + '<div class="msg-vide"><p><b>Discute avec tes amis</b></p><p>Messages privés et groupes qui s\'organisent tout seuls. Écris @IA dans une conversation et l\'IA aide tout le monde.</p><button type="button" class="btn main" data-go="moi">Créer mon compte gratuit</button></div>';
      return;
    }
    if (pseudo === "") { z.innerHTML = ia + pseudoForm(); return; }
    var q = cherche.toLowerCase();
    var iaL = false ? (V.S.convs || []).filter(function (c) { return !c.deleted; }).map(function (c) { return { iaconv: c.id, nom: c.titre || "Conversation", last_at: c.updated_at, type: "ia" }; }) : [];
    var L = salons.concat(iaL).filter(function (s) {
      if (s.iaconv) return !q || (s.nom || "").toLowerCase().indexOf(q) >= 0;
      if (s.type === "duo" && !s.autre) return false;
      if (onglet === "duo" && s.type !== "duo") return false;
      if (onglet === "groupe" && s.type !== "groupe") return false;
      return !q || (s.nom || "").toLowerCase().indexOf(q) >= 0 || (s.dernier && s.dernier.texte.toLowerCase().indexOf(q) >= 0);
    }).sort(function (x, y) { return (x.last_at || "") < (y.last_at || "") ? 1 : -1; });
    var P = pins(); L.forEach(function (x) { x.pin = P.indexOf(cleConv(x)); });
    L = L.filter(function (x) { return x.pin >= 0; }).sort(function (a, b) { return a.pin - b.pin; }).concat(L.filter(function (x) { return x.pin < 0; }));
    var PIN = '<small class="ep">📌</small>';
    var h = notif + ((onglet === "tout" || onglet === "duo") && !q ? ia : "");
    h += L.map(function (s) {
      if (s.iaconv) return '<button type="button" class="conv' + (s.pin >= 0 ? " epin" : "") + '" data-iaconv="' + esc(s.iaconv) + '" data-cle="' + esc(cleConv(s)) + '"><span class="av ia"><img src="logo-96.png" alt=""></span><span class="ct"><b>' + esc(s.nom) + '</b><small>✨ Conversation avec l\'IA</small></span><span class="meta"><small>' + (s.last_at ? quand(s.last_at) : "") + "</small>" + (s.pin >= 0 ? PIN : "") + "</span></button>";
      return '<button type="button" class="conv' + (s.nonlus ? " nonlu" : "") + (s.pin >= 0 ? " epin" : "") + '" data-salon="' + esc(s.id) + '" data-cle="' + esc(cleConv(s)) + '">' + av(s.nom || s.id, s.avatar, s.type) + '<span class="ct"><b>' + esc(s.nom || "Conversation") + (s.officiel ? OFF : "") + "</b><small>" + apercuDernier(s) + '</small></span><span class="meta"><small>' + (s.last_at ? quand(s.last_at) : "") + "</small>" + (s.nonlus ? '<i class="nl">' + (s.nonlus > 99 ? "99+" : s.nonlus) + "</i>" : s.pin >= 0 ? PIN : "") + "</span></button>";
    }).join("");
    if (trouves && q.length >= 2) {
      if (trouves.gens.length) h += '<p class="lab msg-lab">Personnes</p>' + trouves.gens.map(function (g) { return '<button type="button" class="conv" data-duo="' + esc(g.id) + '">' + av(g.nom, g.avatar) + '<span class="ct"><b>' + esc(g.nom) + "</b><small>" + esc(g.statut || "Envoyer un message") + "</small></span></button>"; }).join("");
      if (trouves.publics && trouves.publics.length) h += '<p class="lab msg-lab">Groupes publics</p>' + trouves.publics.map(function (g) { return '<button type="button" class="conv" data-public="' + esc(g.code) + '">' + av(g.nom, g.avatar, g.type) + '<span class="ct"><b>' + esc(g.nom) + (g.officiel ? OFF : "") + "</b><small>@" + esc(g.handle || "") + (g.description ? " · " + esc(g.description) : "") + "</small></span></button>"; }).join("");
    }
    if (!L.length && !(trouves && q.length >= 2 && (trouves.gens.length || (trouves.publics || []).length))) {
      h += q ? '<p class="sl-vide">Rien trouvé pour « ' + esc(cherche) + ' ».' + (q.length < 2 ? "" : " Essaie un autre pseudo.") + "</p>"
        : '<div class="msg-vide"><p><b>' + (onglet === "groupe" ? "Aucun groupe" : "Aucune conversation pour l'instant") + '</b></p><p>Touche « + Nouveau » pour trouver un ami par son pseudo, créer un groupe, ou envoyer un lien d\'invitation.</p></div>';
    }
    z.innerHTML = h;
  }
  function pseudoForm() { return '<div class="msg-vide"><p><b>Choisis ton nom</b></p><p>C\'est le nom que tes amis verront. Ils pourront te trouver avec.</p><input id="psIn" class="ps-in" maxlength="30" placeholder="Ton prénom ou ton pseudo"><button type="button" class="btn main" id="psOk">C\'est parti</button></div>'; }
  var CL = "vtt.salons", CM = "vtt.msgs", CP = "vtt.pins1";
  function pins() { return lsGet(CP) || []; }
  function cleConv(s) { return s.iaconv ? "ia:" + s.iaconv : "s:" + s.id; }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cacheMsgs = lsGet(CM) || {};
  function garderMsgs(id) {
    if (!info || !msgs.length) return;
    cacheMsgs[id] = { info: info, msgs: msgs.filter(function (m) { return !m.envoi; }).slice(-40), t: Date.now() };
    var ids = Object.keys(cacheMsgs).sort(function (a, b) { return cacheMsgs[b].t - cacheMsgs[a].t; });
    ids.slice(20).forEach(function (k) { delete cacheMsgs[k]; });
    lsSet(CM, cacheMsgs);
  }
  (function () { var c = lsGet(CL); if (c && V.S.tok) { salons = c.salons || []; pseudo = c.pseudo; monId = c.id; canal = c.canal; } })();
  function chargeListe() {
    if (!V.S.tok) { vueListe(); return; }
    if (V.monH == null) { V.monH = ""; appel("profil").then(function (j) { if (j && j.handle != null) V.monH = j.handle; }); }
    appel("salons", { lang: (navigator.language || "fr").slice(0, 2) }).then(function (j) {
      if (!j.salons) return;
      salons = j.salons; pseudo = j.pseudo || ""; monAvatar = j.avatar; monStatut = j.statut || ""; monId = j.id || monId;
      lsSet(CL, { salons: salons, pseudo: pseudo, id: monId, canal: j.canal });
      if (j.canal && j.canal !== canal) { canal = j.canal; rtPersoOn(); }
      var mb = $("#msgMoi"); if (mb) mb.innerHTML = av(pseudo || "?", monAvatar, null, "petit");
      var tot = salons.reduce(function (t, s) { return t + (s.nonlus || 0); }, 0); badgeApp(tot);
      var sn = $("#slNl"); if (sn) { var autres = salons.reduce(function (t, s) { return t + (s.id !== cour ? s.nonlus || 0 : 0); }, 0); sn.hidden = !autres; sn.textContent = autres > 99 ? "99+" : autres; }
      if (V.cur() === "messages") vueListe();
    });
  }
  var tCh = null;
  function chercher(v) {
    cherche = v.trim(); vueListe(); clearTimeout(tCh);
    if (cherche.length < 2 || !V.S.tok) { trouves = null; return; }
    tCh = setTimeout(function () { var q = cherche; appel("chercher", { q: q }).then(function (j) { if (q !== cherche) return; trouves = { gens: j.gens || [], publics: j.publics || [] }; vueListe(); }); }, 350);
  }

  /* ---------- nouvelle conversation ---------- */
  function etapeNouv(ty) {
    var e2 = !!ty; document.querySelector("#msgNouv .mn-feuille").classList.toggle("e2", e2); $("#mnE1").hidden = e2; $("#nouvForm").hidden = !e2; $("#mnAnnuler").hidden = e2; $("#mnRetour").hidden = !e2; $("#nouvOk").hidden = !e2;
    $("#mnTitre").textContent = !ty ? "Nouveau message" : "Nouveau groupe";
    if (ty) { $("#nouvAdm").checked = false; $("#nouvForm").dataset.type = ty; $("#nouvDesc").hidden = true; $("#nouvNom").placeholder = "Nom du groupe"; nouvCat = "";
      $("#nouvCats").innerHTML = CATS.map(function (c) { return '<button type="button" class="cat" data-cat="' + c[0] + '"><span>' + c[1] + "</span>" + esc(c[2]) + "</button>"; }).join(""); }
  }
  var nouvPhotoB64 = null, nouvCat = "";
  function photoNouvReset() { nouvPhotoB64 = null; var v = $("#nouvPhotoV"); if (v) { v.style.backgroundImage = ""; v.classList.remove("a"); } }
  function feuilleNouv(ouvre) { var f = $("#msgNouv"); if (f) f.hidden = !ouvre; document.body.classList.toggle("mn-ouvert", !!ouvre); if (ouvre) { window.scrollTo(0, 0); photoNouvReset(); etapeNouv(null); $("#nouvQui").value = ""; $("#nouvRes").innerHTML = ""; $("#nouvNom").value = ""; $("#nouvDesc").value = ""; $("#nouvH").value = ""; $("#nouvHbox").hidden = true; document.querySelectorAll("#nouvForm [data-vis]").forEach(function (x) { x.classList.toggle("on", x.dataset.vis === "prive"); }); $("#nouvVisAide").textContent = "Tu pourras changer ce choix plus tard."; } }
  function creer(type) {
    var nom = "";
    if (type !== "duo" && !$("#nouvHbox").hidden && ($("#nouvH").value || "").length < 4) { $("#nouvH").focus(); V.toast("Un groupe public a besoin d'un @nom (4 caractères minimum)."); return; }
    if (type !== "duo") { nom = ($("#nouvNom").value || "").trim(); if (!nom) { $("#nouvNom").focus(); V.toast("Donne un nom à ton groupe."); return; } if (!nouvCat) { V.toast("Choisis le type de groupe."); return; } }
    appel("creer", { type: type, nom: nom, handle: type === "duo" || $("#nouvHbox").hidden ? "" : ($("#nouvH").value || ""), categorie: nouvCat || null, admins_seuls: type !== "duo" && $("#nouvAdm").checked }).then(function (j) {
      if (!j.id) { V.toast(j.error === "quota" ? "Trop de conversations créées aujourd'hui." : j.error === "pris" ? "Ce @nom est déjà pris." : j.error === "handle" ? "@nom : 4 à 30 caractères, lettres sans accent, chiffres ou _." : "Création impossible, réessaie."); return; }
      var ph = nouvPhotoB64; feuilleNouv(false);
      if (ph) appel("modifier", { salon: j.id, avatar: ph }).then(function () { chargeListe(); ouvrir(j.id, true); }); else ouvrir(j.id, true);
    });
  }
  function duoAvec(user) {
    appel("duo_avec", { user: user }).then(function (j) { if (j.id) { feuilleNouv(false); ouvrir(j.id); } else V.toast("Impossible d'ouvrir cette conversation."); });
  }

  /* ---------- conversation ---------- */
  var cour = null, msgs = [], dernier = 0, tPoll = null, info = null, envoi = false, repondA = null, edite = null, plusAnciens = false;
  function ouvrir(id, partager) {
    cour = id; msgs = []; dernier = 0; info = null; repondA = null; edite = null; annonceMode = false; barreCompose();
    var dejaLa = V.cur() === "salon";
    V.go("salon");
    if (!dejaLa) glisse($("#v-salon"), "entre");
    fermeGi();
    var c = cacheMsgs[id], s0 = salons.filter(function (x) { return x.id === id; })[0];
    if (c) { info = c.info; msgs = c.msgs.slice(); dernier = msgs.length ? msgs[msgs.length - 1].id : 0; enTete(); dessine(true); }
    else {
      $("#slNom").textContent = s0 ? s0.nom : ""; $("#slSous").textContent = s0 ? (s0.type === "duo" ? "" : s0.membres + " membres") : ""; $("#slAv").innerHTML = s0 ? av(s0.nom, s0.avatar, s0.type) : ""; $("#slEp").hidden = true;
      $("#slFil").innerHTML = '<div class="sl-squel"><i></i><i class="m"></i><i></i><i class="m"></i></div>';
    }
    charge(!c, partager);
    if (c) charge(true, partager, true);
    rtSalonOn(id);
    clearInterval(tPoll); tPoll = setInterval(function () { if (V.cur() === "salon" && !document.hidden) charge(false); }, rtSalon ? 8000 : 3500);
    setTimeout(function () { clearInterval(tPoll); tPoll = setInterval(function () { if (V.cur() === "salon" && !document.hidden) charge(false); }, rtSalon ? 9000 : 3500); }, 4000);
  }
  function autreDuo() { return info ? info.membres.filter(function (m) { return !m.moi; })[0] : null; }
  function sousTitre() {
    if (!info) return ""; var s = info.salon, n = info.membres.length;
    if (s.type === "duo") { var o = autreDuo(); if (!o) return "Envoie le lien à ton ami"; var v = vu(o.vu); return v === "en ligne" ? "en ligne" : (o.statut || v || "Conversation privée"); }
    var c = catDe(s.categorie); return (c ? c[1] + " " + c[2] : "Groupe") + " · " + n + " membre" + (n > 1 ? "s" : "");
  }
  var tEcrit = null;
  function ecritPar(nom) {
    var el = $("#slSous"); el.textContent = (nom === "IA" ? "✨ L'IA" : nom) + " écrit..."; el.classList.add("ecrit");
    clearTimeout(tEcrit); tEcrit = setTimeout(function () { el.classList.remove("ecrit"); el.textContent = sousTitre(); }, nom === "IA" ? 40000 : 4500);
  }
  function charge(tout, partager, garder) {
    var id = cour;
    appel("msgs", { salon: id, apres: tout ? 0 : dernier }).then(function (j) {
      if (id !== cour) return;
      if (j._s === 403) { V.toast("Tu ne fais plus partie de cette conversation."); V.go("messages"); return; }
      if (!j.salon) return;
      info = j; var s = j.salon; enTete();
      var nouv = j.msgs.filter(function (m) { return m.id > dernier; });
      if (tout) { var anc = garder ? msgs.filter(function (m) { return j.msgs.length && m.id < j.msgs[0].id && !m.envoi; }) : []; msgs = anc.concat(j.msgs); plusAnciens = garder && anc.length ? plusAnciens : !!j.plus; }
      else msgs = msgs.concat(nouv);
      if (msgs.length) dernier = Math.max(dernier, msgs[msgs.length - 1].id);
      var zz = V.zone(), enBas = zz.scrollTop + zz.clientHeight > zz.scrollHeight - 160;
      if (tout || nouv.length) dessine(garder ? enBas : (tout || nouv.length > 0));
      if (nouv.some(function (m) { return m.ia; })) { var el = $("#slSous"); el.classList.remove("ecrit"); el.textContent = sousTitre(); }
      if (dernier && !document.hidden) appel("lu", { salon: id, id: dernier });
      garderMsgs(id);
      salons.forEach(function (x) { if (x.id === id) x.nonlus = 0; });
      if (partager) inviter();
    });
  }
  var ICD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var ICA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/></svg>';
  function allerLie() {
    var l = info && info.salon.lie; if (!l) return;
    if (l.membre) { ouvrir(l.id); return; }
    appel("lie_rejoindre", { salon: cour }).then(function (j) { if (j.id) { chargeListe(); ouvrir(j.id); } else V.toast("Impossible d'ouvrir."); });
  }
  function enTete() {
    if (!info) return; var s = info.salon, o = autreDuo();
    $("#slNom").innerHTML = esc(s.type === "duo" ? (o ? o.nom : "En attente de ton ami") : s.nom) + (s.officiel ? OFF : "");
    $("#slAv").innerHTML = s.type === "duo" ? (o ? av(o.nom, o.avatar) : '<span class="av" style="background:#B9B3CC">👤</span>') : av(s.nom, s.avatar, s.type);
    if (!$("#slSous").classList.contains("ecrit")) $("#slSous").textContent = sousTitre();
    var lb = $("#slLie"), l = s.lie; lb.hidden = !l || s.type === "duo";
    if (l) { lb.querySelector(".sl-lie-i").innerHTML = l.type === "canal" ? ICA : ICD; $("#slLieN").textContent = l.type === "canal" ? "Annonces" : "Discussion"; $("#slLieT").textContent = l.type === "canal" ? (l.dernier ? l.dernier.texte : "Les annonces de " + s.nom) : "Discuter des annonces avec les membres"; }
    var ep = $("#slEp"); ep.hidden = !s.epingle; if (s.epingle) { ep.dataset.id = s.epingle.id; $("#slEpT").textContent = s.epingle.texte; }
    var peut = !(s.type === "canal" || s.admins_seuls) || s.role === "admin";
    $("#slCompose").hidden = !peut; $("#slLecture").hidden = peut;
  }
  function anciens() {
    if (!msgs.length) return; var id = cour, zz = V.zone(), h0 = zz.scrollHeight;
    appel("msgs", { salon: id, avant: msgs[0].id }).then(function (j) {
      if (id !== cour || !j.msgs) return;
      msgs = j.msgs.concat(msgs); plusAnciens = !!j.plus; dessine(false);
      zz.scrollTop = zz.scrollHeight - h0 + zz.scrollTop;
    });
  }
  function coches(m) {
    if (!m.moi || !info || info.salon.type === "canal" || info.salon.admins_seuls) return "";
    if (m.envoi) return '<i class="tk">🕓</i>';
    var autres = info.membres.filter(function (x) { return !x.moi; });
    var lu = autres.length && autres.every(function (x) { return x.lu >= m.id; });
    return lu ? '<i class="tk lu" title="Lu">✓✓</i>' : '<i class="tk" title="Envoyé">✓</i>';
  }
  function corps(m) {
    if (m.supprime) return '<i class="sup">🚫 Message supprimé</i>';
    var me = m.meta || {}, h = "";
    if (m.kind === "photo") h += '<img class="bl-img" src="' + esc(m.url) + '" alt="Photo" loading="lazy" data-zoom' + (me.l && me.h ? ' style="aspect-ratio:' + me.l + "/" + me.h + '"' : "") + ">";
    else if (m.kind === "vocal") {
      // lecteur façon Telegram : bouton rond, onde, durée
      var barres = "", g = m.id * 9301 + 49297; for (var k = 0; k < 30; k++) { g = (g * 9301 + 49297) % 233280; barres += '<i style="height:' + (5 + Math.round(g / 233280 * 17)) + 'px"></i>'; }
      var d = me.duree || 0;
      h += '<span class="voc" data-voc="' + esc(m.url) + '"><button type="button" class="voc-b" aria-label="Écouter"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><span class="voc-o">' + barres + '</span><small class="voc-d">' + Math.floor(d / 60) + ":" + String(Math.round(d % 60)).padStart(2, "0") + "</small></span>";
    }
    else if (m.kind === "sondage" && me.o) {
      var tot = me.votants || 0, mx = Math.max.apply(null, me.n.concat([0]));
      h += '<div class="sd" data-sd="' + m.id + '"><p class="sd-q">' + txt(me.q) + '</p><p class="sd-m">' + (me.ferme ? "Sondage terminé" : me.multi ? "Plusieurs réponses possibles" : "Une seule réponse") + "</p>" +
        me.o.map(function (o, i) { var n = me.n[i] || 0, pc = tot ? Math.round(n * 100 / tot) : 0, mien = me.moi.indexOf(i) >= 0;
          return '<button type="button" class="sd-o' + (mien ? " mien" : "") + (me.ferme && n === mx && n > 0 ? " gagne" : "") + '" data-vote="' + i + '"' + (me.ferme ? " disabled" : "") + '><span class="sd-b" style="width:' + (me.moi.length || me.ferme ? pc : 0) + '%"></span><span class="sd-c">' + (mien ? "✓" : "") + '</span><span class="sd-t">' + esc(o) + "</span>" + (me.moi.length || me.ferme ? '<span class="sd-p">' + pc + "%</span>" : "") + "</button>"; }).join("") +
        '<p class="sd-f">' + tot + " vote" + (tot > 1 ? "s" : "") + (!me.ferme && (me.par || (info && info.salon.role === "admin")) ? ' · <button type="button" class="lien" data-sdfin="' + m.id + '">Terminer le sondage</button>' : "") + "</p></div>";
    }
    else if (m.kind === "liste" && me.items) {
      var md = me.mode, fait = me.items.filter(function (x) { return md === "cocher" ? x.ok : x.pris.length >= x.cap || x.ok; }).length;
      h += '<div class="ol" data-ol="' + m.id + '"><p class="sd-q">' + esc(me.titre) + '</p><p class="sd-m">' + (me.ferme ? "Liste fermée" : md === "cocher" ? "Coche ce qui est fait" : md === "taches" ? "Prends une tâche, coche quand c'est fait" : "Touche ce que tu prends") + " · " + fait + "/" + me.items.length + "</p>" +
        me.items.map(function (x, i) {
          var ck = md !== "prendre" ? '<button type="button" class="ol-ck' + (x.ok ? " ok" : "") + '" data-lck="' + i + '"' + (me.ferme ? " disabled" : "") + ">" + (x.ok ? "✓" : "") + "</button>" : "";
          var pr = md !== "cocher" ? '<button type="button" class="ol-pr' + (x.moi ? " moi" : "") + (x.pris.length >= x.cap && !x.moi ? " plein" : "") + '" data-lpr="' + i + '"' + (me.ferme ? " disabled" : "") + ">" + (x.pris.length ? esc(x.pris.join(", ")) : "Je prends") + (x.cap > 1 ? " · " + x.pris.length + "/" + x.cap : "") + "</button>" : "";
          return '<div class="ol-i' + (x.ok ? " fait" : "") + '">' + ck + '<span class="ol-t">' + esc(x.t) + "</span>" + pr + "</div>";
        }).join("") + (me.ferme ? "" : '<button type="button" class="lien ol-add" data-ladd>+ Ajouter</button>') + '<button type="button" class="lien ol-sh" data-oshare="' + m.id + '">🔗 Partager</button>' + (me.par || (info && info.salon.role === "admin") ? '<button type="button" class="lien ol-fin" data-ofin="' + m.id + '">' + (me.ferme ? "Rouvrir" : "Fermer la liste") + "</button>" : "") + "</div>";
    }
    else if (m.kind === "presence" && me.oui) {
      var R3 = [["oui", "✅ Oui"], ["peut", "🤔 Peut-être"], ["non", "❌ Non"]];
      h += '<div class="op" data-op="' + m.id + '"><p class="sd-q">' + esc(me.titre) + "</p>" + (me.quand ? '<p class="sd-m">🕒 ' + esc(me.quand) + "</p>" : "") + '<div class="op-b">' +
        R3.map(function (r) { return '<button type="button" class="' + (me.moi === r[0] ? "on" : "") + '" data-prep="' + r[0] + '"' + (me.ferme ? " disabled" : "") + ">" + r[1] + " <b>" + me[r[0]].length + "</b></button>"; }).join("") + "</div>" +
        R3.filter(function (r) { return me[r[0]].length; }).map(function (r) { return '<p class="op-n">' + r[1].split(" ")[0] + " " + esc(me[r[0]].join(", ")) + "</p>"; }).join("") +
        (me.ferme ? "" : '<button type="button" class="lien ol-sh" data-oshare="' + m.id + '">🔗 Partager</button>') + (me.par || (info && info.salon.role === "admin") ? '<button type="button" class="lien ol-fin" data-ofin="' + m.id + '">' + (me.ferme ? "Rouvrir" : "Clôturer") + "</button>" : "") + "</div>";
    }
    else if (m.kind === "equipes" && me.equipes) {
      h += '<div class="oe"><p class="sd-q">🎲 ' + esc(me.titre) + "</p>" + me.equipes.map(function (e, i) { return '<p class="oe-e"><b>Équipe ' + (i + 1) + "</b> " + esc(e.join(", ")) + "</p>"; }).join("") + "</div>";
    }
    else if (m.kind === "fichier") h += '<a class="bl-fic" href="' + esc(m.url) + '" target="_blank" rel="noopener" download><span>📄</span><b>' + esc(me.nom || m.texte || "Fichier") + "</b>" + (me.taille ? "<small>" + taille(me.taille) + "</small>" : "") + "</a>";
    if (m.meta && m.meta.annonce) h = '<span class="ann-l">📢 Annonce</span>' + h;
    if (m.texte && ["fichier", "sondage", "liste", "presence", "equipes"].indexOf(m.kind) < 0) h += '<span class="tx">' + txt(m.texte) + "</span>";
    return h;
  }
  function dessine(bas) {
    var f = $("#slFil"), prev = null, h = "", jPrev = "";
    if (plusAnciens) h += '<button type="button" class="lien sl-plus" id="slPlus">Voir les messages plus anciens</button>';
    if (!msgs.length) h += '<p class="sl-vide">' + (info && info.salon.admins_seuls ? "Publie la première annonce du groupe." : "Écris le premier message. Écris @IA pour faire intervenir l'IA.") + "</p>";
    var duo = info && info.salon.type === "duo";
    msgs.forEach(function (m) {
      var j = jour(m.at); if (j !== jPrev) { h += '<p class="sl-jour">' + esc(j) + "</p>"; jPrev = j; prev = null; }
      if (m.sys) { h += '<p class="sl-sys">' + esc(m.texte.replace(/^👋 /, "")) + "</p>"; prev = null; return; }
      var suite = prev && prev.uid === m.uid && prev.ia === m.ia && (new Date(m.at) - new Date(prev.at)) < 300000;
      var cl = m.moi ? "moi" : m.ia ? "ia" : "eux", media = m.kind === "photo" && !m.supprime;
      var reac = Object.keys(m.reac || {}).map(function (e) { return '<button type="button" class="rc' + (m.mareac === e ? " moi" : "") + '" data-rc="' + m.id + '" data-e="' + esc(e) + '">' + e + (m.reac[e] > 1 ? " " + m.reac[e] : "") + "</button>"; }).join("");
      h += '<div class="bl ' + cl + (suite ? " suite" : "") + (media ? " media" : "") + (m.meta && m.meta.annonce ? " annonce" : "") + (["liste", "presence", "equipes", "sondage"].indexOf(m.kind) >= 0 ? " boutil" : "") + '" data-m="' + m.id + '">' +
        (!m.moi && !suite && (!duo || m.ia) ? '<span class="aut"' + (m.ia ? "" : ' style="color:' + coul(m.auteur) + '"') + (m.uid ? ' data-prof="' + esc(m.uid) + '"' : "") + ">" + esc(m.ia ? "✨ IA" : m.auteur) + "</span>" : "") +
        '<div class="bt">' + (m.cite ? '<button type="button" class="cite" data-va="' + m.cite.id + '"><b>' + esc(m.cite.auteur) + "</b><span>" + esc(m.cite.texte) + "</span></button>" : "") + corps(m) +
        '<span class="hm">' + (m.modifie ? "modifié · " : "") + heure(m.at) + coches(m) + "</span></div>" + (reac ? '<div class="rcs">' + reac + "</div>" : "") +
        "</div>";
      prev = m;
    });
    f.innerHTML = h;
    var bls = f.querySelectorAll(".bl"); for (var k = 0; k < bls.length; k++) { var nx = bls[k].nextElementSibling; if (!nx || !nx.classList.contains("bl") || !nx.classList.contains("suite")) bls[k].classList.add("fin"); }
    if (bas) setTimeout(function () { var zz = V.zone(); zz.scrollTop = zz.scrollHeight; }, 20);
  }
  var vocA = null, vocEl = null;
  function vocJoue(el) {
    var url = el.dataset.voc;
    if (vocEl === el && vocA) { if (vocA.paused) vocA.play(); else vocA.pause(); return; }
    if (vocA) { vocA.pause(); if (vocEl) vocEl.classList.remove("lit"); }
    vocA = new Audio(url); vocEl = el; var bars = el.querySelectorAll(".voc-o i"), dEl = el.querySelector(".voc-d"), d0 = dEl.textContent;
    vocA.onplay = function () { el.classList.add("lit"); }; vocA.onpause = function () { el.classList.remove("lit"); };
    vocA.ontimeupdate = function () { var p = vocA.duration ? vocA.currentTime / vocA.duration : 0; for (var i = 0; i < bars.length; i++) bars[i].classList.toggle("on", i / bars.length < p); var t = Math.floor(vocA.currentTime); dEl.textContent = Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
    vocA.onended = function () { el.classList.remove("lit"); for (var i = 0; i < bars.length; i++) bars[i].classList.remove("on"); dEl.textContent = d0; };
    vocA.play().catch(function () { V.toast("Lecture impossible."); });
  }
  function msgDe(id) { for (var i = 0; i < msgs.length; i++) if (msgs[i].id === id) return msgs[i]; return null; }

  /* ---------- écrire, répondre, modifier ---------- */
  function barreCompose() {
    var b = $("#slRep"); if (!b) return;
    if (edite) { b.hidden = false; b.innerHTML = '<span><b>Modifier le message</b><small>' + esc(edite.texte.slice(0, 80)) + '</small></span><button type="button" class="x" id="slRepX" aria-label="Annuler">×</button>'; }
    else if (repondA) { b.hidden = false; b.innerHTML = '<span><b>Répondre à ' + esc(repondA.ia ? "l'IA" : repondA.moi ? "toi" : repondA.auteur) + '</b><small>' + esc((repondA.kind === "photo" ? "📷 Photo " : repondA.kind === "vocal" ? "🎤 Message vocal" : repondA.kind === "fichier" ? "📎 " : "") + (repondA.texte || "").slice(0, 80)) + '</small></span><button type="button" class="x" id="slRepX" aria-label="Annuler">×</button>'; }
    else if (annonceMode) { b.hidden = false; b.innerHTML = '<span><b>📢 Annonce</b><small>Épinglée en haut et envoyée à tout le monde</small></span><button type="button" class="x" id="slRepX" aria-label="Annuler">×</button>'; }
    else b.hidden = true;
    boutonEnvoi();
  }
  function boutonEnvoi() {
    var v = ($("#slTexte") || {}).value || "", e = $("#slEnvoi");
    if (!e) return; var micro = !v.trim() && !edite && window.MediaRecorder;
    e.innerHTML = micro ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>'; e.setAttribute("aria-label", micro ? "Message vocal" : "Envoyer"); e.dataset.mode = micro ? "micro" : "envoi";
  }
  function envoyer() {
    var ta = $("#slTexte"), t = ta.value.trim(); if (!t || envoi || !cour) return;
    if (edite) {
      var m0 = edite; edite = null; ta.value = ""; grandir(); barreCompose();
      appel("modifier_msg", { salon: cour, id: m0.id, texte: t }).then(function (j) { if (j.ok) { m0.texte = t; m0.modifie = true; dessine(false); } else V.toast("Ce message ne peut plus être modifié."); });
      return;
    }
    envoi = true; ta.value = ""; grandir();
    var rep = repondA, ann = annonceMode; repondA = null; annonceMode = false; barreCompose();
    var tmp = { id: dernier + 0.5, texte: t, kind: "texte", moi: true, uid: monId || "moi", auteur: "Toi", at: new Date().toISOString(), envoi: true, cite: rep ? { id: rep.id, auteur: rep.ia ? "IA" : rep.auteur, texte: rep.texte } : null };
    msgs.push(tmp); dessine(true);
    if (/(^|\s)@(ia|vide ?ta ?t[eê]te)\b/i.test(t)) ecritPar("IA");
    appel("envoyer", { salon: cour, texte: t, reponse_a: rep ? rep.id : null, annonce: ann }).then(function (j) {
      envoi = false; msgs = msgs.filter(function (m) { return m !== tmp; });
      if (!j.id) { ta.value = t; V.toast(j.error === "quota" ? "Tu as envoyé beaucoup de messages aujourd'hui." : j.error === "canal" ? "Seuls les admins écrivent dans ce groupe." : "Message non envoyé, réessaie."); dessine(false); return; }
      charge(false);
    }).catch(function () { envoi = false; msgs = msgs.filter(function (m) { return m !== tmp; }); ta.value = t; dessine(false); V.toast("Pas de connexion."); });
  }
  function grandir() { var ta = $("#slTexte"); ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; boutonEnvoi(); }
  var dernierEcrit = 0;
  function jEcris() { var n = Date.now(); if (n - dernierEcrit > 3500 && cour) { dernierEcrit = n; appel("ecrit", { salon: cour }); } }

  /* ---------- photos, fichiers, vocaux ---------- */
  function enB64(blob) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = ko; r.readAsDataURL(blob); }); }
  function reduire(file, max, q) {
    return new Promise(function (ok, ko) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? ok({ blob: b, l: c.width, h: c.height }) : ko(); }, "image/jpeg", q || 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(u); ko(); }; img.src = u;
    });
  }
  function envoiMedia(kind, blob, type, meta, texte) {
    if (!cour) return; var id = cour;
    if (blob.size > 15 * 1048576) { V.toast("Fichier trop lourd (15 Mo maximum)."); return; }
    var tmp = { id: dernier + 0.5, texte: kind === "fichier" ? meta.nom : "", kind: "texte", moi: true, uid: monId || "moi", auteur: "Toi", at: new Date().toISOString(), envoi: true };
    tmp.texte = (kind === "photo" ? "📷 Envoi de la photo..." : kind === "vocal" ? "🎤 Envoi du vocal..." : "📎 Envoi de " + meta.nom + "...");
    msgs.push(tmp); dessine(true);
    var rep = repondA; repondA = null; barreCompose();
    enB64(blob).then(function (d) { return appel("upload", { salon: id, data: d, type: type.split(";")[0], nom: meta.nom || "" }); }).then(function (u) {
      if (!u.url) throw new Error(u.error || "upload");
      return appel("envoyer", { salon: id, kind: kind, url: u.url, meta: meta, texte: texte || (kind === "fichier" ? meta.nom : ""), reponse_a: rep ? rep.id : null });
    }).then(function (j) { msgs = msgs.filter(function (m) { return m !== tmp; }); if (!j.id) throw new Error(j.error); charge(false); })
      .catch(function (e) { msgs = msgs.filter(function (m) { return m !== tmp; }); dessine(false); V.toast(String(e && e.message) === "quota" ? "Trop d'envois aujourd'hui." : "Envoi impossible, réessaie."); });
  }
  function fichiers(list) {
    Array.prototype.slice.call(list || []).slice(0, 10).forEach(function (f) {
      if (/^image\/(jpeg|png|webp|heic|heif)/.test(f.type) || /\.(heic|heif)$/i.test(f.name)) {
        reduire(f, 1600, 0.82).then(function (r) { envoiMedia("photo", r.blob, "image/jpeg", { l: r.l, h: r.h, taille: r.blob.size }); })
          .catch(function () { envoiMedia("fichier", f, f.type || "application/octet-stream", { nom: f.name, taille: f.size }); });
      } else if (f.type === "image/gif") envoiMedia("photo", f, "image/gif", { taille: f.size });
      else envoiMedia("fichier", f, f.type || "application/octet-stream", { nom: f.name, taille: f.size });
    });
  }
  var rec = null, recMorceaux = [], recDebut = 0, recTimer = null, recAnnule = false;
  function vocal() {
    if (rec) { rec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { V.toast("Ton navigateur ne sait pas enregistrer de vocal."); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (flux) {
      var type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].filter(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); })[0];
      rec = type ? new MediaRecorder(flux, { mimeType: type }) : new MediaRecorder(flux); recMorceaux = []; recAnnule = false; recDebut = Date.now();
      rec.ondataavailable = function (e) { if (e.data && e.data.size) recMorceaux.push(e.data); };
      rec.onstop = function () {
        flux.getTracks().forEach(function (t) { t.stop(); });
        var d = (Date.now() - recDebut) / 1000, t = rec.mimeType || type || "audio/webm"; rec = null; clearInterval(recTimer);
        $("#slRec").hidden = true; $("#slCompose").classList.remove("rec");
        if (recAnnule || d < 0.8) { if (!recAnnule) V.toast("Garde le micro un peu plus longtemps."); return; }
        envoiMedia("vocal", new Blob(recMorceaux, { type: t }), t, { duree: Math.round(d) });
      };
      rec.start(); $("#slRec").hidden = false; $("#slCompose").classList.add("rec");
      var el = $("#slRecT"); el.textContent = "0:00";
      recTimer = setInterval(function () { var s = Math.floor((Date.now() - recDebut) / 1000); el.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); if (s >= 300) rec && rec.stop(); }, 500);
    }).catch(function () { V.toast("Autorise le micro pour envoyer un vocal."); });
  }

  /* ---------- menu d'un message ---------- */
  function menuMsg(id) {
    var m = msgDe(id); if (!m || m.envoi || m.sys) return;
    var s = info.salon, peutEp = s.type === "duo" || s.role === "admin", peutRep = !(s.type === "canal" || s.admins_seuls) || s.role === "admin";
    var p = $("#slMenu");
    p.innerHTML = '<div class="mm-bg" data-mmx></div><div class="mm"><div class="mm-r">' + REACS.map(function (e) { return '<button type="button" data-mr="' + e + '"' + (m.mareac === e ? ' class="on"' : "") + ">" + e + "</button>"; }).join("") + "</div>" +
      (!m.supprime && peutRep ? '<button type="button" data-ma="rep">↩️ Répondre</button>' : "") +
      (!m.supprime && m.texte ? '<button type="button" data-ma="copie">📋 Copier</button>' : "") +
      (m.moi && m.kind === "texte" && !m.supprime && Date.now() - new Date(m.at) < 1728e5 ? '<button type="button" data-ma="modif">✏️ Modifier</button>' : "") +
      (peutEp && !m.supprime ? '<button type="button" data-ma="ep">📌 ' + (s.epingle && s.epingle.id === m.id ? "Désépingler" : "Épingler") + "</button>" : "") +
      (m.moi && !m.supprime ? '<button type="button" data-ma="sup" class="rouge">🗑️ Supprimer pour tout le monde</button>' : "") +
      (!m.moi && !m.ia ? '<button type="button" data-ma="sig" class="rouge">⚠️ Signaler</button>' : "") + "</div>";
    p.dataset.id = id; p.hidden = false;
  }
  function actionMsg(a, id) {
    var m = msgDe(id), p = $("#slMenu"); p.hidden = true; if (!m) return;
    if (a === "rep") { repondA = m; edite = null; barreCompose(); $("#slTexte").focus(); }
    else if (a === "copie") { (navigator.clipboard ? navigator.clipboard.writeText(m.texte) : Promise.reject()).then(function () { V.toast("Copié."); }).catch(function () {}); }
    else if (a === "modif") { edite = m; repondA = null; $("#slTexte").value = m.texte; grandir(); barreCompose(); $("#slTexte").focus(); }
    else if (a === "ep") { var off = info.salon.epingle && info.salon.epingle.id === m.id; appel("epingler", { salon: cour, id: off ? null : m.id }).then(function () { V.toast(off ? "Message désépinglé." : "Message épinglé en haut."); charge(true, false, true); }); }
    else if (a === "sup") { appel("supprimer_msg", { salon: cour, id: id }).then(function () { m.supprime = true; dessine(false); }); }
    else if (a === "sig") { appel("signaler", { salon: cour, id: id, motif: "signalé depuis l'appli" }).then(function () { V.toast("Message signalé. Merci."); }); }
  }
  function reagir(id, e) {
    var m = msgDe(id); if (!m) return; var off = m.mareac === e;
    m.reac = m.reac || {}; if (m.mareac) { m.reac[m.mareac]--; if (m.reac[m.mareac] <= 0) delete m.reac[m.mareac]; }
    if (!off) { m.reac[e] = (m.reac[e] || 0) + 1; m.mareac = e; } else m.mareac = null;
    dessine(false); appel("react", { salon: cour, id: id, emoji: off ? null : e });
  }

  /* ---------- infos, invitation, membres, profils ---------- */
  function lienInvite() { if (!info) return ""; var s = info.salon; return s.handle ? LIENS + "/@" + s.handle : s.invite ? LIENS + "/i/" + s.invite : ""; }
  function partager(o) {
    // un seul geste : le partage du téléphone ou de l'ordinateur, sinon le lien est copié
    var l = o.lien, t = o.texte;
    var copie = function () { (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { V.toast("Lien copié 👍"); }).catch(function () { prompt("Copie ce lien :", l); }); };
    if (navigator.share) navigator.share({ title: o.titre, text: t, url: l }).catch(function (e) { if (e && e.name !== "AbortError") copie(); });
    else copie();
  }
  function inviter() {
    var l = lienInvite(); if (!l) return;
    var s = info.salon, moiN = pseudo || "moi";
    var t = s.type === "duo" ? "👋 Rejoins-moi sur Oyla pour discuter !" : "👥 Rejoins notre groupe « " + s.nom + " » sur Oyla";
    partager({ titre: s.type === "duo" ? "Invite ton ami" : "Invite tes amis dans le groupe", texte: t, lien: l, image: LIENS + "/og/" + (s.handle ? "@" + s.handle : "i/" + s.invite) + ".png?v=" + encodeURIComponent((s.nom || moiN) + (s.avatar || "").slice(-12)) });
  }
  function partagerMoi(h, nom) {
    partager({ titre: "Partage ton lien perso", texte: "👋 Discute avec moi sur Oyla", lien: LIENS + "/@" + h, image: LIENS + "/og/@" + h + ".png?v=" + Date.now().toString(36).slice(0, 6) });
  }
  function infos() {
    if (!info) return;
    var s = info.salon, adm = s.role === "admin", p = $("#slPanneau"), groupe = s.type !== "duo";
    if (!groupe) { var o = autreDuo(); if (o) { profil(o.id); return; } inviter(); return; }
    var cat = catDe(s.categorie), CHEV = '<em>›</em>';
    p.innerHTML = '<div class="gi-in"><div class="gi-barre"><button type="button" class="gi-x" id="slFermeP" aria-label="Fermer">‹</button>' + (adm ? '<button type="button" class="gi-mod" id="giModif">Modifier</button>' : "") + "</div>" +
      '<div class="gi-tete">' + av(s.nom, s.avatar, s.type, "grand") + "<h2>" + esc(s.nom) + (s.officiel ? OFF : "") + "</h2><p>" + (cat ? cat[1] + " " + esc(cat[2]) + " · " : "") + info.membres.length + " membre" + (info.membres.length > 1 ? "s" : "") + (s.public && s.handle ? " · @" + esc(s.handle) : "") + "</p></div>" +
      '<div class="gi-acts">' + (s.invite ? '<button type="button" id="slInv"><i>' + window.OYI["🔗"] + "</i>Inviter</button>" : "") + '<button type="button" id="giIa"><i class="gi-ia">@IA</i>Demander</button>' + '<button type="button" id="giQuit2"><i class="gi-r">' + window.OYI["👤"] + "</i>Quitter</button></div>" +
      (s.description ? '<div class="tg-carte gi-desc"><p>' + esc(s.description) + "</p></div>" : "") +
      (s.admins_seuls ? '<p class="gi-note">📢 Seuls les admins écrivent dans ce groupe.</p>' : "") +
      (adm ? '<div id="giEdit" hidden><p class="tg-lab">Infos</p><div class="tg-carte tir-in"><label class="gi-ph"><input type="file" accept="image/*" id="slPhoto" hidden><span>' + av(s.nom, s.avatar, s.type) + "</span>Changer la photo</label>" +
        '<input id="slRen" class="tg-in" maxlength="60" placeholder="Nom du groupe" value="' + esc(s.nom || "") + '"><textarea id="slDesc" class="tg-in" rows="2" maxlength="300" placeholder="Description (facultatif)">' + esc(s.description || "") + "</textarea></div>" +
        '<p class="tg-lab">Type de groupe</p><div class="tg-carte"><label class="tg-l gi-sel"><span>Type</span><select id="slCat"><option value="">Choisir</option>' + CATS.map(function (c) { return '<option value="' + c[0] + '"' + (s.categorie === c[0] ? " selected" : "") + ">" + c[1] + " " + esc(c[2]) + "</option>"; }).join("") + "</select>" + CHEV + "</label>" +
        '<label class="tg-l tir-p"><span>Seuls les admins écrivent<small class="tir-s">Pour un groupe d\'annonces</small></span><input type="checkbox" id="slAdm"' + (s.admins_seuls ? " checked" : "") + "></label></div>" +
        '<p class="tg-lab">Qui peut entrer ?</p><div class="tg-carte mn-vis"><button type="button" class="tg-l' + (s.handle ? "" : " on") + '" data-vis="prive"><span>Privé<small>Seulement avec le lien d\'invitation</small></span><em class="ck">✓</em></button><button type="button" class="tg-l' + (s.handle ? " on" : "") + '" data-vis="public"><span>Public<small>Tout le monde le trouve avec son @nom</small></span><em class="ck">✓</em></button></div>' +
        '<div class="tg-carte" id="slHbox"' + (s.handle ? "" : " hidden") + '><span class="pf-at tg-in"><b>@</b><input id="slHandle" maxlength="30" placeholder="nom_public" value="' + esc(s.handle || "") + '" autocapitalize="off" autocorrect="off" spellcheck="false"></span></div><p class="tg-aide" id="slVisAide"></p>' +
        '<button type="button" class="btn main" id="slRenOk">Enregistrer</button><div class="tg-carte"><button type="button" class="tg-l" id="slNouvLien"><span>Créer un nouveau lien d\'invitation</span>' + CHEV + "</button></div></div>" : "") +
      '<p class="tg-lab">' + info.membres.length + " membre" + (info.membres.length > 1 ? "s" : "") + '</p><div class="tg-carte gi-mb">' + info.membres.map(function (m) {
        return '<div class="gi-m"><button type="button" class="gi-mp" data-prof="' + esc(m.id) + '">' + av(m.nom, m.avatar, null, "petit") + "<span><b>" + esc(m.nom) + (m.moi ? " (toi)" : "") + "</b>" + (m.statut ? "<small>" + esc(m.statut) + "</small>" : "") + "</span></button>" + (m.role === "admin" ? '<small class="gi-adm">admin</small>' : "") +
          (!m.moi && adm ? '<span class="gi-ma"><button type="button" data-admin="' + m.id + '" data-oui="' + (m.role === "admin" ? "0" : "1") + '">' + (m.role === "admin" ? "Retirer admin" : "Admin") + '</button><button type="button" class="r" data-retirer="' + m.id + '">Retirer</button></span>' : "") + "</div>";
      }).join("") + '</div><div class="tg-carte"><button type="button" class="tg-l tg-rouge" id="slQuitter"><span>Quitter le groupe</span></button></div></div>';
    p.classList.add("gi"); document.body.classList.add("mn-ouvert");
    if ($("#giModif")) $("#giModif").onclick = function () { var e = $("#giEdit"), o = e.hidden; e.hidden = !o; this.textContent = o ? "Fermer" : "Modifier"; if (o) e.scrollIntoView({ behavior: "smooth", block: "start" }); };
    $("#giIa").onclick = function () { fermeGi(); var ta = $("#slTexte"); if (!/@IA/i.test(ta.value)) ta.value = "@IA " + ta.value; ta.focus(); };
    $("#giQuit2").onclick = function () { $("#slQuitter").scrollIntoView({ block: "center" }); $("#slQuitter").click(); };
    if ($("#slPhoto")) $("#slPhoto").onchange = function () { var f = this.files[0]; if (f) { var u = URL.createObjectURL(f); this.parentNode.querySelector("span").innerHTML = '<span class="av"><img src="' + u + '" alt=""></span>'; } };
    p.hidden = false; window.scrollTo({ top: 0 });
    $("#slFermeP").onclick = fermeGi;
    if ($("#slInv")) $("#slInv").onclick = inviter;
    if ($("#slRenOk")) $("#slRenOk").onclick = function () {
      var n = $("#slRen").value.trim(); if (!n) return;
      var f = $("#slPhoto").files[0], go = function (b64) {
        appel("modifier", { salon: cour, nom: n, description: $("#slDesc").value, handle: $("#slHbox").hidden ? "" : $("#slHandle").value, avatar: b64, categorie: $("#slCat").value, admins_seuls: $("#slAdm").checked }).then(function (j) {
          if (j.error === "handle") { V.toast("@nom : 4 à 30 caractères, lettres sans accent, chiffres ou _."); return; } if (j.error === "pris") { V.toast("Ce @nom est déjà pris."); return; }
          V.toast("Enregistré."); fermeGi(); charge(true, false, true);
        });
      };
      if (f) reduire(f, 512, 0.85).then(function (r) { return enB64(r.blob); }).then(go).catch(function () { go(undefined); }); else go(undefined);
    };
    if ($("#slNouvLien")) $("#slNouvLien").onclick = function () { appel("modifier", { salon: cour, nouveau_lien: true }).then(function () { V.toast("Nouveau lien créé."); charge(true, false, true); setTimeout(inviter, 600); }); };
  }
  function fermeGi() { var p = $("#slPanneau"); p.hidden = true; p.classList.remove("gi"); document.body.classList.remove("mn-ouvert"); }
  function profil(uid) {
    var p = $("#slPanneau"), dansSalon = V.cur() === "salon"; p.classList.remove("gi"); document.body.classList.remove("mn-ouvert");
    if (!dansSalon) { if (V.cur() !== "messages") V.go("messages"); p = $("#pfAutre2"); }
    p.innerHTML = '<p class="sl-charge">Chargement...</p>'; p.hidden = false; window.scrollTo({ top: 0 });
    appel("profil_de", { user: uid }).then(function (j) {
      if (!j.id) { p.innerHTML = '<p class="sl-vide">Profil introuvable.</p>'; return; }
      if (j.moi) { p.hidden = true; V.go("profil"); return; }
      var v = vu(j.vu);
      p.innerHTML = '<div class="sl-inv pf"><div class="pf-tete">' + av(j.nom, j.avatar, null, "grand") + '<p class="ot">' + esc(j.nom) + "</p>" + (j.handle ? '<p class="ap">@' + esc(j.handle) + "</p>" : "") + (j.statut ? '<p class="pf-st">' + esc(j.statut) + "</p>" : "") + (v ? '<p class="ap">' + esc(v) + "</p>" : "") + "</div>" +
        (j.bio ? '<p class="lab">À propos</p><p class="pf-bio">' + esc(j.bio) + "</p>" : "") +
        (!(info && info.salon.type === "duo" && dansSalon) ? '<button type="button" class="btn main" data-duo="' + esc(j.id) + '">💬 Envoyer un message</button>' : "") +
        (info && info.salon.type === "duo" && dansSalon ? '<button type="button" class="btn ghost" id="slInv2">Lien de la conversation</button><button type="button" class="lien rouge" id="slQuitter">Supprimer la conversation de ma liste</button>' : "") +
        '<button type="button" class="lien rouge" data-bloquer="' + esc(j.id) + '">Bloquer ' + esc(j.nom) + '</button><button type="button" class="lien" data-pfx>Fermer</button></div>';
      if ($("#slInv2")) $("#slInv2").onclick = inviter;
    });
  }

  /* ---------- mon profil (page) ---------- */
  var pfEdit = false;
  function ligne(ico, coul, txt, attrs, droite) { return '<button type="button" class="tg-l" ' + attrs + '><i style="background:' + coul + '">' + ((window.OYI || {})[ico] || ico) + "</i><span>" + txt + "</span>" + (droite ? "<small>" + droite + "</small>" : "") + '<em>›</em></button>'; }
  function vueProfil() {
    var z = $("#pfZone"); if (!z) return;
    if (!V.S.tok) { z.innerHTML = '<div class="tg-carte pf-vide"><p><b>Crée ton compte</b></p><p>Pour avoir un profil et discuter avec tes amis.</p><button type="button" class="btn main" data-go="moi">Créer mon compte gratuit</button></div>' + listeReglages(null); return; }
    appel("profil").then(function (j) { if (j && j.handle != null) V.monH = j.handle;
      if (j._s === 401) { z.innerHTML = '<p class="sl-vide">Reconnecte-toi.</p>'; return; }
      var st = j.statut || "";
      var tete = '<div class="pf-haut">' + (pfEdit ? '<label class="pf-phb">' + av(j.pseudo || "?", j.avatar, null, "grand") + '<span>Changer la photo</span><input type="file" accept="image/*" id="pfPhoto" hidden></label>' : av(j.pseudo || "?", j.avatar, null, "grand")) +
        (pfEdit ? "" : '<p class="pf-nom">' + esc(j.pseudo || "Sans nom") + "</p><p class=\"pf-sous\">" + (j.handle ? "@" + esc(j.handle) : "") + (j.handle && st ? " · " : "") + esc(st) + "</p>") + "</div>";
      if (pfEdit) {
        z.innerHTML = tete +
          '<div class="tg-carte"><input id="pfNom" class="tg-in" maxlength="30" value="' + esc(j.pseudo || "") + '" placeholder="Ton nom"><span class="pf-at tg-in"><b>@</b><input id="pfH" maxlength="30" value="' + esc(j.handle || "") + '" placeholder="ton_nom" autocapitalize="off" autocorrect="off" spellcheck="false"></span></div>' +
          '<p class="tg-aide" id="pfHok">' + (j.handle ? "Ton lien : " + esc(LIENS.replace(/^https:\/\//, "")) + "/@" + esc(j.handle) : "Ton @nom te donne un lien perso. 4 à 30 caractères : lettres sans accent, chiffres ou _") + "</p>" +
          '<p class="tg-lab">Téléphone</p><div class="tg-carte"><input id="pfTel" class="tg-in" type="tel" inputmode="tel" maxlength="20" value="' + esc(j.tel ? "+" + j.tel : "") + '" placeholder="06 12 34 56 78" autocomplete="tel"></div><p class="tg-aide">Facultatif. Tes amis te trouvent avec ton numéro ou ton e-mail. Ils ne sont jamais affichés.</p>' +
          '<p class="tg-lab">Statut</p><div class="tg-carte pf-chips">' + STATUTS.map(function (x) { return '<button type="button" class="chip' + (x === st ? " on" : "") + '" data-st="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + '<input id="pfSt" class="tg-in" maxlength="80" value="' + esc(st) + '" placeholder="Ou écris le tien"></div>' +
          '<p class="tg-lab">À propos</p><div class="tg-carte"><textarea id="pfBio" class="tg-in" rows="3" maxlength="300" placeholder="Quelques mots sur toi">' + esc(j.bio || "") + "</textarea></div>" +
          '<div class="tg-carte"><label class="tg-l sw"><span>On peut me trouver avec mon nom</span><input type="checkbox" id="pfTrouv"' + (j.trouvable ? " checked" : "") + "></label></div>" +
          (j.avatar ? '<div class="tg-carte"><button type="button" class="tg-l rouge" id="pfPhotoX"><span>Retirer la photo</span></button></div>' : "");
      } else {
        z.innerHTML = tete + listeReglages(j);
      }
      $("#pfModif").textContent = pfEdit ? "OK" : "Modifier";
    });
  }
  function listeReglages(j) {
    var n = V.notifLigne ? (V.notifLigne().indexOf("activées") > 0 ? "Activées" : V.notifLigne().indexOf("bloquées") > 0 ? "Bloquées" : "") : "";
    return (j ? '<div class="tg-carte">' + (j.handle ? ligne("🔗", "#34AADC", "Partager mon lien", 'id="pfPartBtn" data-h="' + esc(j.handle) + '"', "@" + esc(j.handle)) : ligne("🔗", "#34AADC", "Choisir mon @nom", 'id="pfModif2"')) + "</div>" : "") +
      '<div class="tg-carte">' + ligne("🔔", "#FF3B30", "Notifications", "data-notif", n) + ligne("📲", "#5856D6", "Installer l'appli", "data-installer") + "</div>" +
      '<div class="tg-carte">' + ligne("👤", "#8E8E93", "Mon compte", 'data-go="moi"') + '<a class="tg-l" href="confidentialite/"><i style="background:#34C759">' + window.OYI["🔒"] + '</i><span>Confidentialité</span><em>›</em></a></div>' + '<div class="tg-carte"><button type="button" class="tg-l tg-rouge" id="pfDeco"><span>Se déconnecter</span></button></div>';
  }
  function enregistrerProfil() {
    var nom = $("#pfNom").value.trim(); if (nom.length < 2) { V.toast("Ton nom : au moins 2 lettres."); return; }
    appel("profil_set", { pseudo: nom, handle: $("#pfH").value, statut: $("#pfSt").value, bio: $("#pfBio").value, trouvable: $("#pfTrouv").checked, tel: $("#pfTel") ? $("#pfTel").value : undefined }).then(function (j) {
      if (j.ok) { pseudo = j.pseudo; pfEdit = false; V.toast("Profil enregistré."); chargeListe(); vueProfil(); }
      else V.toast(j.error === "tel_pris" ? "Ce numéro est déjà utilisé par un autre compte." : j.error === "tel" ? "Numéro de téléphone invalide." : j.error === "pris" ? "Ce @nom est déjà pris, choisis-en un autre." : j.error === "handle" ? "@nom : 4 à 30 caractères, lettres sans accent, chiffres ou _." : "Enregistrement impossible.");
    });
  }

  /* ---------- clics ---------- */
  var conf = {};
  document.addEventListener("click", function (e) {
    var b, t = e.target;
    if ((b = t.closest("[data-salon]"))) { ouvrir(b.dataset.salon); return; }
    if (t.closest("[data-ianouv]")) { V.iaNouvelle(); glisse($("#v-assistant"), "entre"); return; }
    if ((b = t.closest("[data-iaconv]"))) { V.iaOuvrir(b.dataset.iaconv); return; }
    if (t.closest(".sl-tete [data-go=messages], .ia-tete [data-go=messages]")) { e.stopPropagation(); retour(); return; }
    if ((b = t.closest("[data-duo]"))) { duoAvec(b.dataset.duo); return; }
    if ((b = t.closest("[data-public]"))) { invitation(b.dataset.public); return; }
    if ((b = t.closest("[data-onglet]"))) { if (b.dataset.onglet === "ia") { V.go("assistant"); return; } if (b.dataset.onglet === "profil") { pfEdit = false; V.go("profil"); document.querySelectorAll("[data-onglet]").forEach(function (x) { x.classList.toggle("on", x === b); }); return; }
      if (V.cur() !== "messages") V.go("messages"); onglet = b.dataset.onglet; vueListe(); window.scrollTo({ top: 0 }); return; }
    if (t.closest("#msgNouvBtn2")) { if (!V.S.tok) { V.go("moi"); return; } feuilleNouv(true); etapeNouv("groupe"); return; }
    if (t.closest("#msgNouvBtn")) { if (!V.S.tok) { V.go("moi"); V.toast("Crée ton compte pour discuter avec tes amis."); return; } feuilleNouv($("#msgNouv").hidden); return; }
    if (t.closest("[data-menu]")) { $("#menuBtn").click(); return; }
    if (t.closest("[data-iaplus]")) { var nc = $("#newChat"); if (nc) nc.click(); return; }
    if (t.closest("[data-nouvx]")) { feuilleNouv(false); return; }
    if (t.closest("#msgMoi")) { if (!V.S.tok) { V.go("moi"); return; } V.go("profil"); return; }
    if (t.closest("#mnRetour")) { etapeNouv(null); return; }
    if ((b = t.closest("[data-nouv]"))) { var ty = b.dataset.nouv; if (ty === "duo") { feuilleNouv(false); if (V.monH) partagerMoi(V.monH, pseudo); else { V.toast("Choisis d'abord ton @nom pour avoir ton lien perso."); pfEdit = true; V.go("profil"); } } else { etapeNouv(ty); } return; }
    if ((b = t.closest("[data-vis]"))) {
      var pub = b.dataset.vis === "public", box = b.closest("#nouvForm") ? "nouv" : "sl";
      b.parentNode.querySelectorAll("[data-vis]").forEach(function (x) { x.classList.toggle("on", x === b); });
      var ty2 = box === "nouv" ? $("#nouvForm").dataset.type : (info && info.salon.type);
      var aide = $("#" + box + "VisAide"); if (aide) aide.textContent = pub ? "Tout le monde peut trouver le groupe avec son @nom et le rejoindre." : "Seules les personnes qui ont le lien d'invitation peuvent entrer.";
      var hb = $("#" + box + "Hbox"); if (hb) hb.hidden = !pub;
      var hi = box === "nouv" ? $("#nouvH") : $("#slHandle"), nm = box === "nouv" ? $("#nouvNom") : $("#slRen");
      if (pub && hi && !hi.value && nm && nm.value) hi.value = nm.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s-]+/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, 30);
      if (pub && hi) hi.focus();
      return;
    }
    if (t.id === "nouvOk") { creer($("#nouvForm").dataset.type); return; }
    if (t.id === "psOk") { var ps = ($("#psIn").value || "").trim(); if (ps.length < 2) { V.toast("Au moins 2 lettres."); return; } appel("profil_set", { pseudo: ps }).then(function (j) { if (j.pseudo) { pseudo = j.pseudo; chargeListe(); vueListe(); } }); return; }
    if ((b = t.closest("#slEnvoi"))) { if (b.dataset.mode === "micro") vocal(); else envoyer(); return; }
    if (t.closest("#slRecX")) { recAnnule = true; if (rec) rec.stop(); return; }
    if (t.closest("#slRecOk")) { if (rec) rec.stop(); return; }
    if (t.closest("#slJoint")) {
      var mm = $("#slActM"); if (!mm.hidden) { mm.hidden = true; return; }
      var grp = info && info.salon.type !== "duo", L0 = OUT_CAT[grp ? (info.salon.categorie || "autre") : "duo"] || OUT_CAT.autre;
      mm.innerHTML = '<button type="button" data-act="fic">' + window.OYI["📎"] + "<span>Photo ou fichier</span></button>" + (grp && info.salon.role === "admin" ? '<button type="button" data-act="annonce"><i class="emo">📢</i><span>Annonce</span></button>' : "") +
        L0.map(function (k) { return '<button type="button" data-act="' + k + '"><i class="emo">' + OUT[k].e + "</i><span>" + esc(OUT[k].n) + "</span></button>"; }).join("");
      mm.hidden = false; return;
    }
    if ((b = t.closest("[data-act]"))) { $("#slActM").hidden = true; var ac = b.dataset.act;
      if (ac === "fic") $("#slFichier").click();
      if (ac === "sd") sdOuvrir();
      if (ac === "annonce") { annonceMode = true; repondA = null; edite = null; barreCompose(); $("#slTexte").focus(); }
      if (OUT[ac] && OUT[ac].kind) outOuvrir(ac);
      if (ac === "tir" && V.tirage) V.tirage(info.membres.filter(function (x) { return !x.moi; }).map(function (x) { return { id: x.id, nom: x.nom, avatar: x.avatar }; }));
      return; }
    if (!t.closest("#slActM") && $("#slActM") && !$("#slActM").hidden) $("#slActM").hidden = true;
    if ((b = t.closest("[data-vote]"))) {
      var box = b.closest("[data-sd]"), mid = +box.dataset.sd, mm2 = msgDe(mid); if (!mm2 || !mm2.meta || mm2.meta.ferme) return;
      var i = +b.dataset.vote, cur2 = mm2.meta.moi.slice(), ch;
      if (mm2.meta.multi) ch = cur2.indexOf(i) >= 0 ? cur2.filter(function (x) { return x !== i; }) : cur2.concat([i]); else ch = cur2[0] === i ? [] : [i];
      appel("voter", { salon: cour, id: mid, choix: ch }).then(function (j) { if (j.meta) { mm2.meta = j.meta; dessine(false); } });
      return;
    }
    if ((b = t.closest("[data-lck]")) || (b = t.closest("[data-lpr]")) || (b = t.closest("[data-ladd]"))) {
      var olb = b.closest("[data-ol]"), oid = +olb.dataset.ol, om = msgDe(oid); if (!om) return;
      var op = b.dataset.lck != null ? "cocher" : b.dataset.lpr != null ? "prendre" : "ajout", corpsL = { salon: cour, id: oid, op: op, i: +(b.dataset.lck || b.dataset.lpr || 0) };
      if (op === "ajout") { var nt = prompt("Ajouter quoi ?"); if (!nt || !nt.trim()) return; corpsL.t = nt.trim(); if (om.meta.items.some(function (x) { return x.cap > 1; })) corpsL.cap = +(prompt("Combien de places ?", "3") || 1); }
      appel("liste_maj", corpsL).then(function (j) { if (j.meta) { om.meta = j.meta; dessine(false); } if (j.error === "complet") V.toast("C'est complet."); });
      return;
    }
    if ((b = t.closest("[data-prep]"))) { var opb = b.closest("[data-op]"), pid = +opb.dataset.op, pm = msgDe(pid); if (!pm) return;
      appel("presence_rep", { salon: cour, id: pid, r: b.dataset.prep }).then(function (j) { if (j.meta) { pm.meta = j.meta; dessine(false); } }); return; }
    if ((b = t.closest("[data-oshare]"))) { var sm = msgDe(+b.dataset.oshare); if (!sm) return;
      appel("outil_lien", { salon: cour, id: sm.id }).then(function (j) { if (!j.code) { V.toast("Lien impossible, réessaie."); return; }
        partager({ titre: sm.meta.titre, texte: (sm.kind === "presence" ? "🙋 " : "🧺 ") + sm.meta.titre + (sm.meta.quand ? " (" + sm.meta.quand + ")" : "") + "\nRéponds en un clic, sans appli :", lien: "https://jdjweb.app/videtatete/r/#" + j.code }); });
      return; }
    if ((b = t.closest("[data-ofin]"))) { var fm2 = msgDe(+b.dataset.ofin); appel("outil_fermer", { salon: cour, id: +b.dataset.ofin }).then(function (j) { if (j.meta && fm2) { fm2.meta = j.meta; dessine(false); } }); return; }
    if ((b = t.closest("[data-cat]"))) { nouvCat = b.dataset.cat; document.querySelectorAll("[data-cat]").forEach(function (x) { x.classList.toggle("on", x === b); }); return; }
    if ((b = t.closest("[data-sdfin]"))) { var fm = msgDe(+b.dataset.sdfin); appel("sondage_fermer", { salon: cour, id: +b.dataset.sdfin }).then(function (j) { if (j.meta && fm) { fm.meta = j.meta; dessine(false); } }); return; }
    if (t.closest("[data-discuter]") || t.closest("#slLie")) { allerLie(); return; }
    if (t.id === "slLier") { appel("lier", { salon: cour }).then(function (j) { if (j.id) { V.toast(info.salon.type === "canal" ? "Groupe de discussion créé." : "Canal d'annonces créé."); fermeGi(); chargeListe(); charge(true, false, true); } }); return; }
    if (t.id === "slIa") { var ta = $("#slTexte"); if (!/@IA/i.test(ta.value)) ta.value = "@IA " + ta.value; ta.focus(); grandir(); return; }
    if (t.closest("#slInfos") || t.closest("#slTitreB")) { infos(); return; }
    if (t.closest("#slRepX")) { repondA = null; annonceMode = false; if (edite) { edite = null; $("#slTexte").value = ""; grandir(); } barreCompose(); return; }
    if (t.id === "slPlus") { anciens(); return; }
    if ((b = t.closest("#slEp"))) { var el = document.querySelector('[data-m="' + b.dataset.id + '"]'); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("flash"); setTimeout(function () { el.classList.remove("flash"); }, 1500); } else V.toast("Message plus ancien : remonte la conversation."); return; }
    if ((b = t.closest("[data-va]"))) { var el2 = document.querySelector('[data-m="' + b.dataset.va + '"]'); if (el2) { el2.scrollIntoView({ block: "center", behavior: "smooth" }); el2.classList.add("flash"); setTimeout(function () { el2.classList.remove("flash"); }, 1500); } return; }
    if ((b = t.closest(".voc"))) { vocJoue(b); return; }
    if ((b = t.closest("[data-rc]"))) { reagir(+b.dataset.rc, b.dataset.e); return; }
    if (t.closest("[data-mmx]")) { $("#slMenu").hidden = true; return; }
    if ((b = t.closest("[data-mr]"))) { var idm = +$("#slMenu").dataset.id; $("#slMenu").hidden = true; reagir(idm, b.dataset.mr); return; }
    if ((b = t.closest("[data-ma]"))) { actionMsg(b.dataset.ma, +$("#slMenu").dataset.id); return; }
    if ((b = t.closest("[data-zoom]"))) { var z = $("#slZoom"); z.innerHTML = '<img src="' + esc(b.src) + '" alt=""><a class="btn ghost petit" href="' + esc(b.src) + '" target="_blank" rel="noopener" download>Télécharger</a>'; z.hidden = false; return; }
    if (t.closest("#slZoom")) { if (!t.closest("a")) $("#slZoom").hidden = true; return; }
    if ((b = t.closest("[data-prof]"))) { profil(b.dataset.prof); return; }
    if (t.closest("[data-pfx]")) { t.closest(".sl-panneau, .pf-autre").hidden = true; return; }
    if ((b = t.closest("[data-bloquer]"))) { var u = b.dataset.bloquer; if (conf.b !== u) { conf.b = u; b.textContent = "Touche encore pour bloquer"; return; } appel("bloquer", { salon: cour, user: u }).then(function () { V.toast("Personne bloquée : tu ne vois plus ses messages."); fermeGi(); if (cour) charge(true); }); return; }
    if ((b = t.closest("[data-retirer]"))) { appel("retirer", { salon: cour, user: b.dataset.retirer }).then(function () { V.toast("Retiré."); charge(true, false, true); setTimeout(infos, 500); }); return; }
    if ((b = t.closest("[data-admin]"))) { appel("admin", { salon: cour, user: b.dataset.admin, oui: b.dataset.oui === "1" }).then(function () { charge(true, false, true); setTimeout(infos, 500); }); return; }
    if (t.id === "slQuitter") { if (conf.q !== cour) { conf.q = cour; t.textContent = "Touche encore pour confirmer"; return; } appel("quitter", { salon: cour }).then(function () { fermeGi(); V.go("messages"); V.toast("Conversation quittée."); }); return; }
    if ((b = t.closest("[data-st]"))) { $("#pfSt").value = b.dataset.st; document.querySelectorAll("[data-st]").forEach(function (x) { x.classList.toggle("on", x === b); }); return; }
    if (t.id === "pfOk") { enregistrerProfil(); return; }
    if (t.closest("#pfModif") || t.closest("#pfModif2")) { if (pfEdit) enregistrerProfil(); else { pfEdit = true; vueProfil(); } return; }
    if (t.closest("#pfDeco")) { if (confirm("Te déconnecter de Oyla sur cet appareil ?")) V.call("logout").then(function () { V.deco(); }, function () { V.deco(); }); return; }
    if (t.id === "pfPartBtn") { partagerMoi(t.dataset.h); return; }
    if (t.id === "pfPhotoX") { appel("profil_set", { avatar: null }).then(function () { V.toast("Photo retirée."); vueProfil(); chargeListe(); }); return; }
    // un toucher sur un message ouvre son menu (réactions, répondre...)
    if ((b = t.closest(".bl .bt")) && !t.closest("a, audio, img, .cite, button")) { menuMsg(+b.parentNode.dataset.m); return; }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "nouvPhoto" && e.target.files && e.target.files[0]) {
      reduire(e.target.files[0], 512, 0.85).then(function (r) { var fr = new FileReader(); fr.onload = function () { nouvPhotoB64 = String(fr.result).split(",")[1]; var v = $("#nouvPhotoV"); v.style.backgroundImage = "url(" + fr.result + ")"; v.classList.add("a"); }; fr.readAsDataURL(r.blob); }).catch(function () { V.toast("Photo illisible."); });
      e.target.value = ""; return;
    }
    if (e.target.id === "slFichier") { fichiers(e.target.files); e.target.value = ""; }
    if (e.target.id === "pfPhoto" && e.target.files[0]) {
      reduire(e.target.files[0], 400, 0.85).then(function (r) { return enB64(r.blob); }).then(function (d) { return appel("profil_set", { avatar: d }); })
        .then(function (j) { if (j.ok) { V.toast("Photo enregistrée."); vueProfil(); chargeListe(); } else V.toast("Photo impossible à enregistrer."); }).catch(function () { V.toast("Photo impossible à lire."); });
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "slTexte") { grandir(); if (e.target.value.trim()) jEcris(); }
    if (e.target.id === "msgCherche") chercher(e.target.value);
    if (e.target.id === "pfH" || e.target.id === "nouvH" || e.target.id === "slHandle") {
      var v = e.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s-]+/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, 30);
      if (v !== e.target.value) e.target.value = v;
      var ok = $("#pfHok"); if (e.target.id === "pfH" && ok) { ok.className = "pf-ok " + (v.length >= 4 ? "bon" : v ? "mal" : ""); ok.textContent = v ? (v.length >= 4 ? "Ton lien : " + LIENS.replace(/^https:\/\//, "") + "/@" + v : "Encore " + (4 - v.length) + " caractère" + (4 - v.length > 1 ? "s" : "")) : "Sans @nom, on te trouve seulement par ton nom."; }
    }
    if (e.target.id === "nouvQui") {
      var q = e.target.value.trim(), z = $("#nouvRes");
      if (q.length < 2) { z.innerHTML = ""; return; }
      clearTimeout(tCh); tCh = setTimeout(function () { appel("chercher", { q: q }).then(function (j) {
        if (e.target.value.trim() !== q) return;
        z.innerHTML = (j.gens || []).length ? j.gens.map(function (g) { return '<button type="button" class="conv" data-duo="' + esc(g.id) + '">' + av(g.nom, g.avatar) + '<span class="ct"><b>' + esc(g.nom) + "</b><small>" + esc(g.statut || "Envoyer un message") + "</small></span></button>"; }).join("") : (j.exact ? '<p class="ap">' + (j.exact === "mail" ? "Personne n'utilise cette adresse sur l'appli." : "Personne n'a ce numéro sur l'appli.") + ' Envoie-lui ton lien pour qu\'il te rejoigne.</p><button type="button" class="btn main" data-nouv="duo">Inviter cet ami</button>' : '<p class="ap">Personne trouvé. Essaie son @nom exact, son numéro ou son e-mail.</p>');
      }); }, 350);
    }
  });
  document.addEventListener("keydown", function (e) { if (e.target.id === "slTexte" && e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer:fine)").matches) { e.preventDefault(); envoyer(); } });
  document.addEventListener("paste", function (e) { if (V.cur() === "salon" && e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) { e.preventDefault(); fichiers(e.clipboardData.files); } });
  // appui long sur ordinateur : clic droit
  document.addEventListener("contextmenu", function (e) { var b = e.target.closest(".bl .bt"); if (b && V.cur() === "salon") { e.preventDefault(); menuMsg(+b.parentNode.dataset.m); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { if (V.cur() === "salon" && cour) charge(false); else chargeListe(); } });

  /* ---------- outils de groupe : listes, présences, équipes ---------- */
  var outK = null;
  function outLigne(v, cap) { return '<div class="out-l"><input class="tg-in out-in" maxlength="100" placeholder="Élément" value="' + esc(v || "") + '">' + (cap ? '<input class="tg-in out-cap" type="number" min="1" max="20" value="3" aria-label="Places">' : "") + "</div>"; }
  function outOuvrir(k) {
    var o = OUT[k]; outK = k;
    $("#outT").textContent = o.n; $("#outTitre").value = o.titre;
    $("#outQuand").hidden = o.kind !== "presence"; $("#outQuand").value = ""; $("#outQuand").placeholder = o.quand || "Quand ?";
    $("#outListe").hidden = o.kind !== "liste"; $("#outEq").hidden = o.kind !== "equipes";
    $("#outLab").textContent = o.cap ? "Voitures et places" : "Éléments (on pourra en ajouter après)";
    if (o.kind === "liste") $("#outItems").innerHTML = o.ex.map(function (x) { return outLigne(o.cap ? "" : "", o.cap).replace('placeholder="Élément"', 'placeholder="' + esc(x) + '"'); }).join("") + outLigne("", o.cap);
    if (o.kind === "equipes") $("#outMb").innerHTML = info.membres.map(function (m) { return '<label class="tg-l tir-p"><span>' + esc(m.nom) + '</span><input type="checkbox" data-outmb="' + esc(m.id) + '" checked></label>'; }).join("");
    $("#outFeuille").hidden = false; document.body.classList.add("mn-ouvert"); window.scrollTo(0, 0);
  }
  function outFerme() { $("#outFeuille").hidden = true; document.body.classList.remove("mn-ouvert"); }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest || !t.closest("#outFeuille")) return;
    if (t.closest("[data-outx]")) { outFerme(); return; }
    if (t.id === "outAjout") { $("#outItems").insertAdjacentHTML("beforeend", outLigne("", OUT[outK].cap)); var L = document.querySelectorAll(".out-in"); L[L.length - 1].focus(); return; }
    if (t.id === "outGo") {
      var o = OUT[outK], corps = { salon: cour, kind: o.kind, titre: $("#outTitre").value.trim() || o.titre };
      if (o.kind === "liste") { corps.mode = o.mode; corps.items = [].map.call(document.querySelectorAll(".out-l"), function (l) { var c = l.querySelector(".out-cap"); return { t: l.querySelector(".out-in").value.trim(), cap: c ? +c.value || 1 : 1 }; }).filter(function (x) { return x.t; }); if (!corps.items.length) { V.toast("Ajoute au moins un élément."); return; } }
      if (o.kind === "presence") corps.quand = $("#outQuand").value.trim();
      if (o.kind === "equipes") { corps.n = +$("#outN").value || 2; corps.ids = [].map.call(document.querySelectorAll("[data-outmb]:checked"), function (x) { return x.dataset.outmb; }); corps.noms = $("#outNoms").value.split(",").map(function (x) { return x.trim(); }).filter(Boolean); if (corps.ids.length + corps.noms.length < corps.n) { V.toast("Pas assez de joueurs pour " + corps.n + " équipes."); return; } }
      t.disabled = true;
      appel("outil_creer", corps).then(function (j) { t.disabled = false; if (j.id) { outFerme(); charge(false); } else V.toast(j.error === "canal" ? "Seuls les admins écrivent dans ce groupe." : "Envoi impossible, réessaie."); });
    }
  });

  /* ---------- sondage ---------- */
  function sdLigne(v) { return '<input class="tg-in sd-in" maxlength="80" placeholder="Réponse" value="' + esc(v || "") + '">'; }
  function sdOuvrir() { $("#sdQ").value = ""; $("#sdMulti").checked = false; $("#sdOpts").innerHTML = sdLigne() + sdLigne(); $("#sdFeuille").hidden = false; document.body.classList.add("mn-ouvert"); window.scrollTo(0, 0); }
  function sdFerme() { $("#sdFeuille").hidden = true; document.body.classList.remove("mn-ouvert"); }
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest || !t.closest("#sdFeuille")) return;
    if (t.closest("[data-sdx]")) { sdFerme(); return; }
    if (t.id === "sdAjout") { if (document.querySelectorAll(".sd-in").length < 10) { $("#sdOpts").insertAdjacentHTML("beforeend", sdLigne()); var L = document.querySelectorAll(".sd-in"); L[L.length - 1].focus(); } return; }
    if (t.id === "sdGo") {
      var q = $("#sdQ").value.trim(), o = [].map.call(document.querySelectorAll(".sd-in"), function (x) { return x.value.trim(); }).filter(Boolean);
      if (!q) { V.toast("Écris la question."); return; } if (o.length < 2) { V.toast("Il faut au moins 2 réponses."); return; }
      appel("sondage_creer", { salon: cour, q: q, o: o, multi: $("#sdMulti").checked }).then(function (j) { if (j.id) { sdFerme(); charge(false); } else V.toast("Envoi impossible, réessaie."); });
    }
  });

  /* ---------- tirage au sort de cadeaux (chacun reçoit son tirage en message privé) ---------- */
  var tirSel = {}, tirExtra = {};
  function tirMaj() {
    var amis = {}; salons.forEach(function (x) { if (x.type === "duo" && x.autre) amis[x.autre] = { id: x.autre, nom: x.nom, avatar: x.avatar }; });
    Object.keys(tirExtra).forEach(function (k) { amis[k] = tirExtra[k]; });
    var L = Object.keys(amis).map(function (k) { return amis[k]; });
    $("#tirAmis").innerHTML = L.length ? L.map(function (g) { return '<label class="tg-l tir-p">' + av(g.nom, g.avatar) + "<span>" + esc(g.nom) + '</span><input type="checkbox" data-tir="' + esc(g.id) + '"' + (tirSel[g.id] ? " checked" : "") + "></label>"; }).join("") : '<p class="ap tir-vide">Ajoute tes amis avec la recherche juste en dessous.</p>';
    var n = Object.keys(tirSel).filter(function (k) { return tirSel[k]; }).length + ($("#tirMoi").checked ? 1 : 0);
    $("#tirN").textContent = "· " + n + (n < 3 ? " (3 minimum)" : "");
  }
  V.tirage = function (pre) {
    if (!V.S.tok) { V.go("moi"); V.toast("Crée ton compte pour faire un tirage avec tes amis."); return; }
    tirSel = {}; tirExtra = {}; ["#tirNom", "#tirBudget", "#tirDate", "#tirMot", "#tirQui"].forEach(function (k) { $(k).value = ""; }); $("#tirRes").innerHTML = ""; $("#tirMoi").checked = true;
    (pre || []).forEach(function (g) { tirExtra[g.id] = g; tirSel[g.id] = true; });
    $("#tirFeuille").hidden = false; document.body.classList.add("mn-ouvert"); window.scrollTo(0, 0); tirMaj();
  };
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest || !t.closest("#tirFeuille")) return;
    if (t.closest("[data-tirx]")) { $("#tirFeuille").hidden = true; document.body.classList.remove("mn-ouvert"); return; }
    var a = t.closest("[data-tiradd]"); if (a) { tirExtra[a.dataset.tiradd] = { id: a.dataset.tiradd, nom: a.dataset.nom, avatar: a.dataset.av || null }; tirSel[a.dataset.tiradd] = true; $("#tirQui").value = ""; $("#tirRes").innerHTML = ""; tirMaj(); return; }
    if (t.id === "tirGo") {
      var ids = Object.keys(tirSel).filter(function (k) { return tirSel[k]; }), n = ids.length + ($("#tirMoi").checked ? 1 : 0);
      if (n < 3) { V.toast("Il faut au moins 3 participants."); return; }
      t.disabled = true; t.textContent = "...";
      appel("tirage_creer", { nom: $("#tirNom").value, budget: $("#tirBudget").value, date: $("#tirDate").value, mot: $("#tirMot").value, ids: ids, moi: $("#tirMoi").checked }).then(function (j) {
        t.disabled = false; t.textContent = "Lancer";
        if (!j.id) { V.toast(j.error === "quota" ? "Trop de tirages aujourd'hui, réessaie demain." : "Le tirage n'a pas marché, réessaie."); return; }
        $("#tirFeuille").hidden = true; document.body.classList.remove("mn-ouvert"); V.toast("Tirage fait ! Chacun a reçu son tirage en message privé. 🎁"); chargeListe(); V.go("messages");
      });
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target.dataset && e.target.dataset.tir) { tirSel[e.target.dataset.tir] = e.target.checked; tirMaj(); }
    if (e.target.id === "tirMoi") tirMaj();
  });
  var tTir = null;
  document.addEventListener("input", function (e) {
    if (e.target.id !== "tirQui") return;
    var q = e.target.value.trim(), z = $("#tirRes"); if (q.length < 2) { z.innerHTML = ""; return; }
    clearTimeout(tTir); tTir = setTimeout(function () { appel("chercher", { q: q }).then(function (j) {
      if (e.target.value.trim() !== q) return;
      z.innerHTML = (j.gens || []).length ? j.gens.map(function (g) { return '<button type="button" class="conv" data-tiradd="' + esc(g.id) + '" data-nom="' + esc(g.nom) + '" data-av="' + esc(g.avatar || "") + '">' + av(g.nom, g.avatar) + '<span class="ct"><b>' + esc(g.nom) + "</b><small>Ajouter au tirage</small></span></button>"; }).join("") : '<p class="ap">Personne trouvé sur l\'appli. Invite cet ami d\'abord avec ton lien.</p>';
    }); }, 350);
  });

  /* ---------- épingler une conversation (appui long) ---------- */
  var appuiT = null, appuiFait = false;
  function menuConv(cle, nom) {
    var P = pins(), on = P.indexOf(cle) >= 0, p = $("#slMenu");
    p.innerHTML = '<div class="mm-bg" data-mmx></div><div class="mm"><p class="mm-t">' + esc(nom || "") + '</p><button type="button" data-pin="' + esc(cle) + '">📌 ' + (on ? "Désépingler" : "Épingler en haut") + "</button>" + (cle.indexOf("ia:") === 0 ? '<button type="button" class="rouge" data-iasup="' + esc(cle.slice(3)) + '">🗑️ Supprimer la conversation</button>' : "") + "</div>";
    p.hidden = false; if (navigator.vibrate) navigator.vibrate(12);
  }
  document.addEventListener("touchstart", function (e) {
    var c = e.target.closest && e.target.closest("#msgListe [data-cle]"); if (!c) return;
    appuiFait = false; clearTimeout(appuiT);
    appuiT = setTimeout(function () { appuiFait = true; menuConv(c.dataset.cle, $(".ct b", c).textContent); }, 480);
  }, { passive: true });
  ["touchend", "touchmove", "touchcancel"].forEach(function (ev) { document.addEventListener(ev, function () { clearTimeout(appuiT); }, { passive: true }); });
  document.addEventListener("click", function (e) { if (appuiFait && e.target.closest("#msgListe [data-cle]")) { e.stopPropagation(); e.preventDefault(); appuiFait = false; } }, true);
  document.addEventListener("contextmenu", function (e) { var c = e.target.closest("#msgListe [data-cle]"); if (c) { e.preventDefault(); menuConv(c.dataset.cle, $(".ct b", c).textContent); } });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pin]");
    if (b) {
      var P = pins(), k = b.dataset.pin, i = P.indexOf(k);
      if (i >= 0) P.splice(i, 1); else { if (P.length >= 5) { V.toast("5 conversations épinglées au maximum."); return; } P.push(k); }
      localStorage.setItem(CP, JSON.stringify(P)); $("#slMenu").hidden = true; vueListe(); return;
    }
    var d = e.target.closest("[data-iasup]");
    if (d) {
      if (d.dataset.ok !== "1") { d.dataset.ok = "1"; d.textContent = "Touche encore pour supprimer"; return; }
      var id = d.dataset.iasup; $("#slMenu").hidden = true;
      V.call("conv_del", { id: id }).then(function () { V.S.convs = (V.S.convs || []).filter(function (c) { return c.id !== id; }); if (V.S.conv === id) { V.S.conv = ""; V.S.chat = []; } V.save(); vueListe(); V.toast("Conversation supprimée."); });
    }
  });

  /* ---------- fluidité façon Telegram : glissements ---------- */
  function glisse(el, sens) { if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; el.classList.remove("entre", "revient"); void el.offsetWidth; el.classList.add(sens); setTimeout(function () { el.classList.remove(sens); }, 320); }
  V.glisse = glisse;
  function retour() { V.go("messages"); glisse($("#v-messages"), "revient"); }
  var tg = null;
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return; var x = e.touches[0].clientX, y = e.touches[0].clientY, v = V.cur();
    var bl = e.target.closest && e.target.closest(".bl");
    if ((v === "salon" || v === "assistant" || v === "profil") && x < 28) tg = { type: "retour", x: x, y: y, el: document.getElementById("v-" + v) };
    else if (v === "salon" && bl && !bl.classList.contains("envoi") && !e.target.closest("audio")) tg = { type: "rep", x: x, y: y, el: bl };
    else tg = null;
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!tg) return; var dx = e.touches[0].clientX - tg.x, dy = e.touches[0].clientY - tg.y;
    if (!tg.go) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { tg = null; return; } if (Math.abs(dx) < 8) return; tg.go = true; }
    if (tg.type === "retour") { tg.dx = Math.max(0, dx); tg.el.style.transition = "none"; tg.el.style.transform = "translateX(" + tg.dx + "px)"; tg.el.style.boxShadow = "-8px 0 24px rgba(0,0,0,.12)"; }
    else { tg.dx = Math.max(-70, Math.min(0, dx)); tg.el.style.transition = "none"; tg.el.style.transform = "translateX(" + tg.dx + "px)"; tg.el.classList.toggle("rep-pret", tg.dx <= -55); }
  }, { passive: true });
  document.addEventListener("touchend", function () {
    if (!tg || !tg.go) { tg = null; return; } var t = tg; tg = null;
    t.el.style.transition = "transform .22s ease"; t.el.style.transform = "";
    setTimeout(function () { t.el.style.transition = ""; t.el.style.boxShadow = ""; }, 240);
    if (t.type === "retour" && t.dx > 90) { t.el.style.transition = ""; t.el.style.transform = ""; t.el.style.boxShadow = ""; retour(); }
    if (t.type === "rep") { t.el.classList.remove("rep-pret"); if (t.dx <= -55) { var m = msgDe(+t.el.dataset.m); if (m && !m.sys && (!(info.salon.type === "canal" || info.salon.admins_seuls) || info.salon.role === "admin")) { repondA = m; edite = null; barreCompose(); $("#slTexte").focus(); if (navigator.vibrate) navigator.vibrate(10); } } }
  });

  /* ---------- lien d'invitation : #i=CODE, notification : #s=ID ---------- */
  var KI = "vtt.invite";
  function invitation(code) {
    V.go("invite");
    var z = $("#invZone"); z.innerHTML = '<p class="sl-charge">Chargement...</p>';
    appel("apercu", { code: code }).then(function (j) {
      if (!j.salon) { z.innerHTML = '<div class="msg-vide"><p><b>Ce lien n\'est plus valable</b></p><p>Demande un nouveau lien à la personne qui t\'a invité.</p><button type="button" class="btn main" data-go="messages">Aller à mes messages</button></div>'; return; }
      var s = j.salon;
      z.innerHTML = '<div class="msg-vide inv-carte">' + av(s.nom || s.par || code, s.avatar, s.type === "duo" ? null : s.type, "grand") + "<p><b>" + esc(s.par || "Quelqu'un") + (s.type === "duo" ? " veut discuter avec toi" : s.type === "canal" ? " t'invite à suivre le canal" : " t'invite dans le groupe") + "</b></p>" + (s.type !== "duo" ? '<p class="inv-nom">' + esc(s.nom) + "</p>" : "") + (s.description ? "<p>" + esc(s.description) + "</p>" : "") + (s.type !== "duo" ? "<p>" + s.membres + (s.type === "canal" ? " abonné" : " membre") + (s.membres > 1 ? "s" : "") + "</p>" : "") +
        '<button type="button" class="btn main" id="invOk">' + (V.S.tok ? (s.type === "canal" ? "S'abonner" : "Rejoindre") : "Créer mon compte et rejoindre") + '</button><p class="ap">Oyla : la messagerie avec une IA qui t\'aide au quotidien. Gratuit.</p></div>';
      $("#invOk").onclick = function () {
        if (!V.S.tok) { try { localStorage.setItem(KI, code); } catch (e) {} V.go("moi"); V.toast("Entre ton e-mail : tu rejoins la conversation juste après."); return; }
        rejoindre(code);
      };
    });
  }
  function rejoindre(code) {
    appel("rejoindre", { code: code }).then(function (j) {
      try { localStorage.removeItem(KI); } catch (e) {}
      if (j.id) { history.replaceState(null, "", "#messages"); chargeListe(); ouvrir(j.id); }
      else V.toast(j.error === "plein" ? "Cette conversation à deux est déjà complète." : "Impossible de rejoindre.");
    });
  }
  var KH = "vtt.lienH";
  function lienH(h) {
    V.go("invite");
    var z = $("#invZone"); z.innerHTML = '<p class="sl-charge">Chargement...</p>';
    appel("lien", { h: h }).then(function (j) {
      if (!j.type) { z.innerHTML = '<div class="msg-vide"><p><b>Ce lien n\'existe pas</b></p><p>Vérifie le @nom ou demande un nouveau lien.</p><button type="button" class="btn main" data-go="messages">Aller à mes messages</button></div>'; return; }
      var user = j.type === "user";
      z.innerHTML = '<div class="msg-vide inv-carte">' + av(j.nom, j.avatar, user ? null : j.type, "grand") + '<p class="inv-nom">' + esc(j.nom) + '</p><p>@' + esc(h) + "</p>" + (user && j.statut ? '<p class="pf-st">' + esc(j.statut) + "</p>" : "") + ((user ? j.bio : j.description) ? "<p>" + esc(user ? j.bio : j.description) + "</p>" : "") + (!user ? "<p>" + j.membres + (j.type === "canal" ? " abonné" : " membre") + (j.membres > 1 ? "s" : "") + "</p>" : "") +
        '<button type="button" class="btn main" id="invOk">' + (!V.S.tok ? "Créer mon compte et " + (user ? "discuter" : "rejoindre") : user ? "💬 Discuter avec " + esc(j.nom) : j.type === "canal" ? "S'abonner" : "Rejoindre le groupe") + '</button><p class="ap">Oyla : la messagerie avec une IA qui t\'aide au quotidien. Gratuit.</p></div>';
      $("#invOk").onclick = function () {
        if (!V.S.tok) { try { localStorage.setItem(KH, h); } catch (e) {} V.go("moi"); V.toast("Entre ton e-mail : tu arrives dans la conversation juste après."); return; }
        allerH(h, user);
      };
    });
  }
  function allerH(h, user) {
    try { localStorage.removeItem(KH); } catch (e) {}
    if (user) appel("duo_avec", { h: h }).then(function (j) { if (j.id) { history.replaceState(null, "", "#messages"); chargeListe(); ouvrir(j.id); } else V.toast(j.error === "absent" ? "C'est ton propre lien 🙂" : "Impossible d'ouvrir la conversation."); });
    else appel("rejoindre", { h: h }).then(function (j) { if (j.id) { history.replaceState(null, "", "#messages"); chargeListe(); ouvrir(j.id); } else V.toast("Impossible de rejoindre."); });
  }
  function lienHash() {
    var hh = location.hash.match(/^#@([a-z0-9_]{4,30})$/i); if (hh) { lienH(hh[1].toLowerCase()); return true; }
    var m = location.hash.match(/^#i=([a-z0-9]{6,12})$/); if (m) { invitation(m[1]); return true; }
    var s = location.hash.match(/^#s=(s[a-z0-9]{6,20})$/); if (s && V.S.tok) { history.replaceState(null, "", "#messages"); ouvrir(s[1]); return true; }
    return false;
  }
  window.addEventListener("hashchange", lienHash);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) {
    var d = e.data || {}; if (d.vtt === "ouvre" && d.salon) ouvrir(d.salon);
    if (d.vtt === "push") { if (V.cur() === "salon" && cour === d.salon) charge(false); else { chargeListe(); if (d.titre) V.toast(d.titre + " : " + (d.corps || "").slice(0, 60)); } }
  });

  ["#slMenu", "#slZoom"].forEach(function (k) { var el = $(k); if (el) document.body.appendChild(el); });
  V.messagesVue = function () { feuilleNouv(false); vueListe(); chargeListe(); clearInterval(tListe); tListe = setInterval(function () { if (!document.hidden) chargeListe(); }, rtOk ? 60000 : 15000); };
  V.profilVue = vueProfil;
  V.messagesRafraichir = function () { if (V.cur() === "messages") vueListe(); };
  V.recharge = V.recharge || {}; V.recharge.pins = function () { if (V.cur() === "messages") vueListe(); };
  V.chatSalon = function () { return V.cur() === "salon" ? cour : null; };
  V.apresConnexion = function () {
    pseudo = null; chargeListe(); if (V.notifSilence) V.notifSilence();
    var c = null, h = null; try { c = localStorage.getItem(KI); h = localStorage.getItem(KH); } catch (e) {}
    if (c) rejoindre(c); else if (h) appel("lien", { h: h }).then(function (j) { if (j.type) allerH(h, j.type === "user"); });
  };
  // quand on quitte une conversation, on arrête d'écouter ce salon
  V.quitteVue = function (v) { if (v !== "salon" && cour) { rtSalonOff(); clearInterval(tPoll); cour = null; if (rec) { recAnnule = true; rec.stop(); } } };
  setInterval(function () { if (V.S.tok && !document.hidden && V.cur() !== "messages") chargeListe(); }, 45000);
  if (!lienHash()) { if (V.cur() === "messages") V.messagesVue(); else chargeListe(); }
})();
