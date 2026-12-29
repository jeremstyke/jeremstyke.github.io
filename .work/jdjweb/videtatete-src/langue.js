/* Vide ta tête - apprendre une langue façon Duolingo : parcours, leçons IA, série, points, révisions */
(function () {
  "use strict";
  var V = window.VTT, KEY = "vtt.langue1";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function melange(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function jour(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function hier() { var d = new Date(); d.setDate(d.getDate() - 1); return jour(d); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[.,!?;:¿¡'"«»()\-]/g, " ").replace(/\s+/g, " ").trim(); }
  function normA(s) { return String(s || "").toLowerCase().replace(/[.,!?;:¿¡"«»()]/g, " ").replace(/\s+/g, " ").trim(); }

  var LANGUES = [
    { id: "en", nom: "Anglais", f: "🇬🇧", tts: "en-GB" }, { id: "es", nom: "Espagnol", f: "🇪🇸", tts: "es-ES" },
    { id: "de", nom: "Allemand", f: "🇩🇪", tts: "de-DE" }, { id: "it", nom: "Italien", f: "🇮🇹", tts: "it-IT" },
    { id: "pt", nom: "Portugais", f: "🇵🇹", tts: "pt-PT" }, { id: "nl", nom: "Néerlandais", f: "🇳🇱", tts: "nl-NL" },
    { id: "ja", nom: "Japonais", f: "🇯🇵", tts: "ja-JP" }, { id: "zh", nom: "Chinois", f: "🇨🇳", tts: "zh-CN" },
    { id: "ko", nom: "Coréen", f: "🇰🇷", tts: "ko-KR" }, { id: "ar", nom: "Arabe", f: "🇸🇦", tts: "ar-SA" },
    { id: "ru", nom: "Russe", f: "🇷🇺", tts: "ru-RU" }, { id: "el", nom: "Grec", f: "🇬🇷", tts: "el-GR" }
  ];
  function lg(id) { return LANGUES.filter(function (l) { return l.id === id; })[0] || LANGUES[0]; }
  var UNITES = [
    { t: "Les bases", n: "débutant", l: ["Dire bonjour", "Se présenter", "Les nombres", "Les couleurs"] },
    { t: "Au quotidien", n: "débutant", l: ["La famille", "La nourriture", "Au café", "Les jours et l'heure"] },
    { t: "Sortir", n: "faux débutant (A2)", l: ["En ville", "Les transports", "Faire les courses", "Au restaurant"] },
    { t: "Voyager", n: "faux débutant (A2)", l: ["À l'hôtel", "À l'aéroport", "Demander son chemin", "Les urgences"] },
    { t: "Parler de soi", n: "intermédiaire (B1)", l: ["Le travail", "Les loisirs", "Le corps et la santé", "Les émotions"] },
    { t: "Aller plus loin", n: "intermédiaire (B1)", l: ["Raconter au passé", "Parler du futur", "Donner son avis", "Raconter une histoire"] }
  ];
  var LECONS = []; UNITES.forEach(function (u, i) { u.l.forEach(function (t) { LECONS.push({ theme: t, unite: i, niveau: u.n }); }); });

  var G; try { G = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { G = null; }
  if (!G) G = { act: "", l: {}, serie: 0, dernier: "", xpj: {}, objectif: 30, cache: {} };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { G.cache = {}; try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e2) {} } }
  function L() { var id = G.act; if (!G.l[id]) G.l[id] = { xp: 0, faites: 0, mots: {}, hist: [] }; return G.l[id]; }
  function serie() { return G.dernier === jour() || G.dernier === hier() ? G.serie : 0; }
  function xpAuj() { return G.xpj[jour()] || 0; }
  function aRevoir() { var m = L().mots; return Object.keys(m).filter(function (k) { return m[k].f <= 1 && m[k].ko > 0; }); }
  function appris() { var m = L().mots; return Object.keys(m).filter(function (k) { return m[k].f >= 3; }).length; }

  function parle(t) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = lg(G.act).tts; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) {} }
  var HP = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';

  /* ---------- chargement des leçons (avec préchargement de la suivante) ---------- */
  var enCours = {};
  function cle(n, rev) { return G.act + ":" + (rev ? "rev" : n); }
  function charge(n, rev) {
    var k = cle(n, rev);
    if (G.cache[k]) return Promise.resolve(G.cache[k]);
    if (enCours[k]) return enCours[k];
    var x = rev ? { theme: "Révision des mots ratés", niveau: LECONS[Math.min(L().faites, LECONS.length - 1)].niveau } : LECONS[n];
    var connus = Object.keys(L().mots);
    enCours[k] = V.call("lecon", { dev: V.S.dev, langue: lg(G.act).nom, theme: x.theme, niveau: x.niveau, revoir: rev ? aRevoir() : aRevoir().slice(0, 3), connus: connus }).then(function (j) {
      delete enCours[k];
      if (j.error === "quota") throw new Error("quota");
      if (!j.lecon) throw new Error("ai");
      if (!rev) { G.cache[k] = j.lecon; save(); }
      return j.lecon;
    }, function (e) { delete enCours[k]; throw e; });
    return enCours[k];
  }
  function precharge() { var n = L().faites; if (n < LECONS.length && !G.cache[cle(n)]) charge(n).catch(function () {}); }

  /* ---------- parcours ---------- */
  function vue() {
    var z = $("#lgZone"); if (!z) return;
    if (!G.act) { z.innerHTML = choixHtml(); return; }
    var l = L(), s = serie(), aj = xpAuj(), pc = Math.min(100, Math.round(aj * 100 / G.objectif)), rev = aRevoir();
    var h = '<div class="lg-haut"><button type="button" class="lg-drap" data-lg-changer aria-label="Changer de langue">' + lg(G.act).f + "</button>" +
      '<span class="lg-stat" title="Série de jours">🔥 <b>' + s + '</b></span><span class="lg-stat" title="Points">⭐ <b>' + l.xp + '</b></span><span class="lg-stat" title="Mots appris">📚 <b>' + appris() + "</b></span></div>";
    h += '<div class="lg-obj"><div><b>Objectif du jour</b><small>' + aj + " / " + G.objectif + ' points</small></div><div class="lg-barre"><i style="width:' + pc + '%"></i></div>' + (pc >= 100 ? '<p class="lg-bravo">Objectif atteint, bravo ! 🎉</p>' : s && G.dernier !== jour() ? '<p class="lg-alerte">Fais une leçon aujourd\'hui pour garder ta série de ' + s + " jour" + (s > 1 ? "s" : "") + ".</p>" : "") + "</div>";
    if (rev.length) h += '<button type="button" class="lg-rev" data-lg-rev>🔁 Réviser mes mots ratés <span>' + rev.length + "</span></button>";
    var n0 = 0;
    UNITES.forEach(function (u, ui) {
      h += '<section class="lg-unite"><header style="--u:' + ui + '"><small>Unité ' + (ui + 1) + " · " + esc(u.n) + "</small><b>" + esc(u.t) + '</b></header><div class="lg-chemin">';
      u.l.forEach(function (t, k) {
        var n = n0 + k, etat = n < l.faites ? "fait" : n === l.faites ? "actuel" : "ferme";
        h += '<div class="lg-pas" style="--d:' + [0, 1, 0, -1][k % 4] + '"><button type="button" class="lg-rond ' + etat + '"' + (etat === "ferme" ? " disabled" : "") + ' data-lg-lecon="' + n + '" aria-label="' + esc(t) + '">' + (etat === "fait" ? "✓" : etat === "actuel" ? "★" : "🔒") + "</button><span>" + esc(t) + (etat === "actuel" ? "<em>Commencer</em>" : "") + "</span></div>";
      });
      n0 += u.l.length; h += "</div></section>";
    });
    if (l.faites >= LECONS.length) h += '<p class="lg-fin">Tu as fini tout le parcours ! Continue avec les révisions ou refais les leçons.</p>';
    h += '<div class="lg-reglage"><span>Objectif du jour</span>' + [10, 30, 50].map(function (o) { return '<button type="button" class="' + (G.objectif === o ? "on" : "") + '" data-lg-obj="' + o + '">' + o + " pts</button>"; }).join("") + "</div>";
    z.innerHTML = h;
    precharge();
  }
  function choixHtml() {
    return '<p class="cv-aide">Quelle langue veux-tu apprendre ? Des leçons de 5 minutes, une série de jours à tenir, et je retiens les mots que tu rates pour te les faire réviser.</p><div class="lg-choix">' +
      LANGUES.map(function (x) { var p = G.l[x.id]; return '<button type="button" data-lg-choisir="' + x.id + '"><span>' + x.f + "</span><b>" + x.nom + "</b>" + (p && p.xp ? "<small>⭐ " + p.xp + "</small>" : "") + "</button>"; }).join("") + "</div>";
  }

  /* ---------- leçon ---------- */
  var S = null; // séance en cours
  function demarre(n, rev) {
    var z = $("#lgZone");
    z.innerHTML = '<div class="lg-prep"><div class="lg-spin"></div><p>Je prépare ta leçon...</p></div>';
    charge(n, rev).then(function (lc) {
      var ex = (lc.exercices || []).filter(function (e) { return e && e.type; });
      S = { n: n, rev: !!rev, lc: lc, file: ex.slice(), total: ex.length, fait: 0, justes: 0, rates: 0, premier: {}, intro: !rev && (lc.mots || []).length };
      etape();
    }).catch(function (e) {
      z.innerHTML = '<div class="lg-prep"><p>' + (e && e.message === "quota" ? "Tu as atteint la limite du jour. Reviens demain ou crée un compte pour en faire plus." : "La leçon n'a pas pu être préparée. Vérifie ta connexion.") + '</p><button type="button" class="btn main" data-lg-retour>Retour au parcours</button></div>';
    });
  }
  function cadre(corps, pied) {
    var pc = S.total ? Math.round(S.fait * 100 / S.total) : 0;
    $("#lgZone").innerHTML = '<div class="lg-lecon"><div class="lg-top"><button type="button" class="lg-x" data-lg-quitter aria-label="Quitter la leçon">×</button><div class="lg-barre"><i style="width:' + pc + '%"></i></div></div><div class="lg-corps">' + corps + '</div><div class="lg-pied" id="lgPied">' + pied + "</div></div>";
  }
  function etape() {
    if (S.intro) {
      var m = S.lc.mots || [];
      cadre('<p class="lg-cons">Nouveaux mots</p><h2 class="lg-titre">' + esc(S.lc.titre || "") + '</h2><ul class="lg-mots">' + m.map(function (x) { return '<li><button type="button" class="lg-hp" data-lg-dire="' + esc(x.mot) + '">' + HP + "</button><span><b>" + esc(x.mot) + "</b>" + (x.pron ? "<small>" + esc(x.pron) + "</small>" : "") + "</span><em>" + esc(x.trad) + "</em></li>"; }).join("") + "</ul>" + (S.lc.astuce ? '<p class="lg-astuce">💡 ' + esc(S.lc.astuce) + "</p>" : ""), '<button type="button" class="btn main" data-lg-go>C\'est parti</button>');
      return;
    }
    if (!S.file.length) return fin();
    var e = S.file[0], c = "", nom = e.mot || "";
    S.rep = null;
    if (e.type === "qcm" || e.type === "ecoute") {
      var ch = (e.choix || []).map(function (t, i) { return { t: t, i: i }; });
      e._ch = e._ch || melange(ch);
      c = (e.type === "ecoute" ? '<p class="lg-cons">Écoute et choisis la bonne traduction</p><button type="button" class="lg-hp grand" data-lg-dire="' + esc(e.texte) + '">' + HP + "</button>" : '<p class="lg-cons">' + esc(e.consigne || "Choisis la bonne réponse") + '</p><h2 class="lg-q">' + esc(e.q || "") + "</h2>") +
        '<div class="lg-opts">' + e._ch.map(function (o) { return '<button type="button" class="lg-opt" data-lg-opt="' + o.i + '">' + esc(o.t) + "</button>"; }).join("") + "</div>";
      if (e.type === "ecoute") setTimeout(function () { parle(e.texte); }, 300);
    } else if (e.type === "ordre") {
      e._banque = e._banque || melange((e.mots || []).concat(e.intrus || []).map(function (t, i) { return { t: t, i: i }; }));
      S.rep = [];
      c = '<p class="lg-cons">Traduis cette phrase</p><h2 class="lg-q">' + esc(e.fr) + '</h2><div class="lg-ligne" id="lgLigne"></div><div class="lg-banque">' + e._banque.map(function (o) { return '<button type="button" class="lg-mot" data-lg-mot="' + o.i + '">' + esc(o.t) + "</button>"; }).join("") + "</div>";
    } else if (e.type === "ecrire") {
      c = '<p class="lg-cons">Écris en ' + esc(lg(G.act).nom.toLowerCase()) + '</p><h2 class="lg-q">' + esc(e.fr) + '</h2><textarea class="lg-saisie" id="lgSaisie" rows="3" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Ta réponse"></textarea>';
    } else if (e.type === "paires") {
      var P = (e.paires || []).slice(0, 5);
      e._g = e._g || melange(P.map(function (p, i) { return { t: p[0], i: i }; })); e._d = e._d || melange(P.map(function (p, i) { return { t: p[1], i: i }; }));
      S.paire = { sel: null, ok: 0, err: 0, n: P.length };
      c = '<p class="lg-cons">Associe les paires</p><div class="lg-paires"><div>' + e._g.map(function (o) { return '<button type="button" class="lg-pa" data-lg-pa="g' + o.i + '">' + esc(o.t) + "</button>"; }).join("") + "</div><div>" + e._d.map(function (o) { return '<button type="button" class="lg-pa" data-lg-pa="d' + o.i + '">' + esc(o.t) + "</button>"; }).join("") + "</div></div>";
    } else { S.file.shift(); S.total--; return etape(); }
    cadre(c, e.type === "paires" ? "" : '<button type="button" class="btn main" id="lgVerif" disabled>Vérifier</button>');
    if (e.type === "ecrire") { var ta = $("#lgSaisie"); ta.addEventListener("input", function () { $("#lgVerif").disabled = !ta.value.trim(); }); setTimeout(function () { ta.focus(); }, 50); }
    S.nom = nom;
  }
  function majMot(mot, ok) {
    if (!mot) return; var m = L().mots, x = m[mot] || (m[mot] = { f: 0, ok: 0, ko: 0 });
    if (ok) { x.ok++; x.f = Math.min(5, x.f + 1); } else { x.ko++; x.f = Math.max(0, x.f - 2); }
  }
  function verifie() {
    var e = S.file[0], ok = false, bonne = "", note = "";
    if (e.type === "qcm" || e.type === "ecoute") { ok = S.rep === Number(e.bonne); bonne = (e.choix || [])[e.bonne] || ""; }
    else if (e.type === "ordre") { var r = S.rep.map(function (i) { return e._banque.filter(function (o) { return o.i === i; })[0].t; }).join(" "); bonne = (e.mots || []).join(" "); ok = norm(r) === norm(bonne); }
    else if (e.type === "ecrire") {
      var v = $("#lgSaisie").value, acc = [e.reponse].concat(e.variantes || []);
      bonne = e.reponse;
      ok = acc.some(function (a) { return normA(a) === normA(v); });
      if (!ok && acc.some(function (a) { return norm(a) === norm(v); })) { ok = true; note = "Attention aux accents : " + e.reponse; }
    }
    resultat(ok, bonne, note);
  }
  function resultat(ok, bonne, note) {
    var e = S.file.shift(), id = S.total - S.file.length;
    if (S.premier[id] === undefined) S.premier[id] = ok;
    majMot(e.mot, ok);
    if (ok) { S.fait++; S.justes++; } else { S.rates++; S.file.push(e); }
    $$(".lg-opt,.lg-mot,.lg-saisie").forEach(function (b) { b.disabled = true; });
    var p = $("#lgPied"); p.className = "lg-pied " + (ok ? "bien" : "mal");
    p.innerHTML = '<div class="lg-res"><b>' + (ok ? ["Bravo !", "Excellent !", "Parfait !", "Super !"][Math.floor(Math.random() * 4)] : "Pas tout à fait") + "</b>" + (note ? "<p>" + esc(note) + "</p>" : !ok && bonne ? "<p>Bonne réponse : " + esc(bonne) + "</p>" : "") + '</div><button type="button" class="btn ' + (ok ? "main" : "dark") + '" data-lg-suite>Continuer</button>';
    if (!ok && (e.type === "ecrire" || e.type === "ordre") && bonne) parle(bonne);
    if (ok && e.type === "ecoute") parle(e.texte);
  }
  function fin() {
    var l = L(), gain = 10 + Math.max(0, S.total - S.rates) + (S.rates === 0 ? 5 : 0);
    var prec = Math.round(S.justes * 100 / Math.max(1, S.justes + S.rates));
    l.xp += gain; G.xpj[jour()] = xpAuj() + gain;
    if (G.dernier !== jour()) { G.serie = G.dernier === hier() ? G.serie + 1 : 1; G.dernier = jour(); }
    if (!S.rev) { delete G.cache[cle(S.n)]; if (S.n === l.faites) l.faites++; }
    l.hist.push({ d: jour(), n: S.rev ? -1 : S.n, xp: gain, p: prec }); if (l.hist.length > 200) l.hist = l.hist.slice(-200);
    Object.keys(G.xpj).forEach(function (k) { if (k < jour(new Date(Date.now() - 40 * 864e5))) delete G.xpj[k]; });
    save();
    var s = serie();
    $("#lgZone").innerHTML = '<div class="lg-finale"><div class="lg-trophee">🏆</div><h2>Leçon terminée !</h2><div class="lg-cartes"><div><small>Points</small><b>+' + gain + '</b></div><div><small>Précision</small><b>' + prec + '%</b></div><div><small>Série</small><b>🔥 ' + s + "</b></div></div>" + (xpAuj() >= G.objectif ? '<p class="lg-bravo">Objectif du jour atteint ! 🎉</p>' : "<p>Encore " + (G.objectif - xpAuj()) + " points pour ton objectif du jour.</p>") + '<button type="button" class="btn main" data-lg-retour>Continuer</button></div>';
    S = null; precharge();
  }

  /* ---------- événements ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target, b;
    if ((b = t.closest("[data-lg-ouvrir]"))) { var id = b.dataset.lgOuvrir; if (id) { G.act = id; save(); } V.go("langue"); vue(); return; }
    if (!t.closest("#v-langue")) return;
    if ((b = t.closest("[data-lg-choisir]"))) { G.act = b.dataset.lgChoisir; save(); vue(); return; }
    if (t.closest("[data-lg-changer]")) { G.act = ""; save(); vue(); return; }
    if ((b = t.closest("[data-lg-obj]"))) { G.objectif = +b.dataset.lgObj; save(); vue(); return; }
    if ((b = t.closest("[data-lg-lecon]"))) { demarre(+b.dataset.lgLecon, false); return; }
    if (t.closest("[data-lg-rev]")) { demarre(0, true); return; }
    if (t.closest("[data-lg-retour]")) { S = null; vue(); window.scrollTo(0, 0); return; }
    if (t.closest("[data-lg-quitter]")) { if (!S || S.fait === 0 || confirm("Quitter la leçon ? Ta progression dans cette leçon sera perdue.")) { S = null; vue(); } return; }
    if ((b = t.closest("[data-lg-dire]"))) { parle(b.dataset.lgDire); return; }
    if (t.closest("[data-lg-go]")) { S.intro = false; etape(); return; }
    if (t.closest("[data-lg-suite]")) { etape(); return; }
    if (!S) return;
    if ((b = t.closest("[data-lg-opt]"))) { $$(".lg-opt").forEach(function (o) { o.classList.toggle("on", o === b); }); S.rep = +b.dataset.lgOpt; $("#lgVerif").disabled = false; return; }
    if ((b = t.closest("[data-lg-mot]"))) {
      var i = +b.dataset.lgMot, e = S.file[0], ligne = $("#lgLigne");
      if (b.parentNode === ligne) { S.rep.splice(S.rep.indexOf(i), 1); $('.lg-banque [data-lg-mot="' + i + '"]').classList.remove("pris"); b.remove(); }
      else if (!b.classList.contains("pris")) { S.rep.push(i); b.classList.add("pris"); var c = b.cloneNode(true); c.classList.remove("pris"); ligne.appendChild(c); parle(e._banque.filter(function (o) { return o.i === i; })[0].t); }
      $("#lgVerif").disabled = !S.rep.length; return;
    }
    if ((b = t.closest("[data-lg-pa]"))) {
      if (b.classList.contains("ok")) return;
      var k = b.dataset.lgPa, P = S.paire, ex = S.file[0];
      if (k[0] === "g") parle(b.textContent);
      if (!P.sel || P.sel[0] === k[0]) { $$(".lg-pa.on").forEach(function (o) { o.classList.remove("on"); }); P.sel = k; b.classList.add("on"); return; }
      var a = $('[data-lg-pa="' + P.sel + '"]');
      if (P.sel.slice(1) === k.slice(1)) { a.className = "lg-pa ok"; b.className = "lg-pa ok"; a.disabled = b.disabled = true; P.ok++; }
      else { P.err++; a.classList.add("ko"); b.classList.add("ko"); setTimeout(function () { a.classList.remove("ko", "on"); b.classList.remove("ko"); }, 500); }
      P.sel = null;
      if (P.ok === P.n) { (ex.paires || []).forEach(function (p) { majMot(p[0], P.err === 0); }); ex.mot = ""; resultat(true, "", P.err ? "Tu as fait " + P.err + " erreur" + (P.err > 1 ? "s" : "") + ", mais c'est bon." : ""); }
      return;
    }
    if (t.id === "lgVerif") verifie();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && S && $("#v-langue") && !$("#v-langue").hidden) { var v = $("#lgVerif"), s = $("[data-lg-suite]"); if (s) { e.preventDefault(); s.click(); } else if (v && !v.disabled) { e.preventDefault(); v.click(); } } });

  /* carte dans la discussion */
  V.langueCarte = function (param) {
    var p = norm(param || ""), sug = LANGUES.filter(function (x) { return p && norm(x.nom).indexOf(p.split(" ")[0]) === 0; })[0];
    var s = serie(), act = G.act && G.l[G.act];
    return '<div class="outil lgcarte"><p class="ot">' + (act ? "Ta série : 🔥 " + s + " jour" + (s > 1 ? "s" : "") + " · " + lg(G.act).f + " " + lg(G.act).nom : "Quelle langue veux-tu apprendre ?") + "</p>" +
      (act ? '<button type="button" class="btn main" data-lg-ouvrir="' + G.act + '">Continuer mon ' + esc(lg(G.act).nom.toLowerCase()) + "</button>" : "") +
      '<div class="lg-mini">' + (sug ? [sug] : LANGUES.slice(0, 8)).map(function (x) { return '<button type="button" data-lg-ouvrir="' + x.id + '"><span>' + x.f + "</span>" + x.nom + "</button>"; }).join("") + (sug ? "" : '<button type="button" data-lg-ouvrir="">Autres</button>') + "</div>" +
      '<p class="ap">Leçons de 5 minutes, série de jours, points et révision des mots ratés, comme sur Duolingo.</p></div>';
  };
  V.recharge = V.recharge || {};
  V.recharge.langue = function () { try { G = JSON.parse(localStorage.getItem(KEY)) || G; } catch (e) {} if (!S && !document.getElementById("v-langue").hidden) vue(); };
  V.langueVue = vue;
  if (V.renderChat) { try { V.renderChat(); if (location.hash === "#langue") V.go("langue"); } catch (e) {} }
})();
