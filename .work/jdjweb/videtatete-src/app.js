/* Vide ta tête (29 déc 2026) : tout reste sur l'appareil (localStorage), aucun serveur. */
(function () {
  "use strict";
  var KEY = "vtt.v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = load();

  function load() {
    try { var j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && j.items) return j; } catch (e) {}
    return { items: [], boxUntil: 0, boxTime: "19:00", draft: "", iosHide: false, n: 0 };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function uid() { S.n = (S.n || 0) + 1; return Date.now().toString(36) + S.n; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- dates ---------- */
  function day0(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function addDays(d, n) { var x = day0(d); x.setDate(x.getDate() + n); return x; }
  function key(d) { var x = day0(d); return x.getFullYear() + "-" + (x.getMonth() + 1) + "-" + x.getDate(); }
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function diffDays(d) { return Math.round((day0(d) - day0(new Date())) / 86400000); }
  function dueLabel(ts) {
    if (!ts) return "";
    var n = diffDays(ts), d = new Date(ts);
    if (n < 0) return "En retard";
    if (n === 0) return "Aujourd'hui";
    if (n === 1) return "Demain";
    if (n < 7) return cap(JOURS[d.getDay()]);
    return cap(JOURS[d.getDay()]) + " " + d.getDate() + " " + MOIS[d.getMonth()];
  }

  /* ---------- tri automatique ---------- */
  var RX_SOUCI = /(peur|stress|angoiss|inquiet|inquièt|anxi|honte|je m'en veux|culpabil|déprim|deprim|marre|épuis|epuis|fatigu|pourvu que|j'arrive pas|je n'arrive pas|tracass|me travaille|j'appréhende|je crains|\bet si\b|seul[e]?\b.*\bsens|triste|énerv|enerv|panique|j'ose pas|je n'ose pas|pas assez d'argent|j'ai mal au)/i;
  var RX_TARD = /^(idée|idee|projet|rêve|reve)\b|un jour|plus tard|peut-être|peut etre|j'aimerais|j'adorerais|ce serait bien|envie de|au printemps|cet été|l'été prochain|cet automne|à l'automne|cet hiver|l'année prochaine|l'an prochain|quand j'aurai|un de ces jours|à essayer|à tester|à lire|à regarder/i;

  function due(s) {
    var t = s.toLowerCase(), now = new Date();
    if (/urgent|aujourd'hui|ce soir|ce matin|cet aprem|cet après-midi|tout à l'heure|tout de suite/.test(t)) return day0(now).getTime();
    if (/après-demain|apres-demain|après demain/.test(t)) return addDays(now, 2).getTime();
    if (/\bdemain\b/.test(t)) return addDays(now, 1).getTime();
    var m = t.match(/dans (\d{1,2}) jours?/); if (m) return addDays(now, +m[1]).getTime();
    if (/cette semaine|d'ici la fin de la semaine/.test(t)) { var k = (7 - now.getDay()) % 7; return addDays(now, k === 0 ? 0 : k).getTime(); }
    if (/semaine prochaine/.test(t)) return addDays(now, 7).getTime();
    for (var i = 0; i < 7; i++) {
      if (new RegExp("\\b" + JOURS[i] + "\\b").test(t)) { var n = (i - now.getDay() + 7) % 7; return addDays(now, n === 0 ? 7 : n).getTime(); }
    }
    m = t.match(/\b(?:le |avant le )(\d{1,2})(?:er)?(?: (janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre))?\b/);
    if (m) {
      var dd = +m[1]; if (dd >= 1 && dd <= 31) {
        var mo = m[2] ? ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"].indexOf(m[2].replace("fevrier","février").replace("aout","août").replace("decembre","décembre")) : now.getMonth();
        var d = new Date(now.getFullYear(), mo, dd); if (day0(d) < day0(now)) d = m[2] ? new Date(now.getFullYear() + 1, mo, dd) : new Date(now.getFullYear(), now.getMonth() + 1, dd);
        return day0(d).getTime();
      }
    }
    return null;
  }
  function classify(s) { if (RX_SOUCI.test(s)) return "lacher"; if (RX_TARD.test(s)) return "tard"; return "faire"; }
  function clean(s) {
    s = s.replace(/^[\s\-*•·>]+/, "").replace(/^(idée|idee)\s*:\s*/i, "").trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function parse(text) {
    return text.replace(/([.!?])\s+/g, "$1\n").split(/\n|;/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 1; }).slice(0, 80);
  }

  /* ---------- navigation ---------- */
  var cur = "vider";
  function go(v, push) {
    cur = v;
    $$(".view").forEach(function (el) { el.hidden = el.dataset.view !== v; });
    var tab = v === "boite" ? "range" : v;
    $$(".tabs button").forEach(function (b) { if (b.dataset.go === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    render();
    if (push !== false && location.hash !== "#" + v) history.pushState(null, "", "#" + v);
    window.scrollTo(0, 0);
  }
  window.addEventListener("popstate", function () { go((location.hash || "#vider").slice(1), false); });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });

  var toastT;
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3200); }

  /* ---------- Vider ---------- */
  var dump = $("#dump");
  dump.value = S.draft || "";
  dump.addEventListener("input", function () { S.draft = dump.value; save(); });
  $("#sortBtn").addEventListener("click", function () {
    var parts = parse(dump.value);
    if (!parts.length) { toast("Écris d'abord ce qui t'encombre."); dump.focus(); return; }
    var w = 0;
    parts.forEach(function (p) {
      var tas = classify(p); if (tas === "lacher") w++;
      S.items.push({ id: uid(), txt: clean(p), tas: tas, due: tas === "faire" ? due(p) : null, done: false, skip: "", at: Date.now() });
    });
    dump.value = ""; S.draft = ""; save();
    go("range");
    toast(parts.length + (parts.length > 1 ? " pensées rangées." : " pensée rangée.") + (w >= 2 ? " On respire 1 minute ?" : ""));
  });

  /* ---------- Rangé ---------- */
  var ICON = {
    ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    mv: '<svg viewBox="0 0 24 24"><path d="M4 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var NEXT = { faire: "tard", tard: "lacher", lacher: "faire" };
  var NOM = { faire: "À faire", tard: "Plus tard", lacher: "Lâcher prise" };
  function liste(tas) { return S.items.filter(function (i) { return i.tas === tas && !i.done; }); }
  function renderRange() {
    var tot = 0;
    ["faire", "tard", "lacher"].forEach(function (tas) {
      var sec = $("#tas-" + tas), L = liste(tas); tot += L.length;
      if (tas === "faire") L.sort(function (a, b) { return (a.due || 9e15) - (b.due || 9e15) || a.at - b.at; });
      sec.hidden = !L.length;
      $("h2 span", sec).textContent = L.length;
      $("ul", sec).innerHTML = L.map(function (i) {
        var lab = dueLabel(i.due);
        return '<li class="it" data-id="' + i.id + '"><span class="t"><b>' + esc(i.txt) + "</b>" + (lab ? '<small class="' + (lab === "En retard" ? "late" : "") + '">' + lab + "</small>" : "") + '</span><span class="acts">' +
          (tas === "faire" ? '<button type="button" class="ib" data-a="ok" aria-label="Fait : ' + esc(i.txt) + '">' + ICON.ok + "</button>" : "") +
          '<button type="button" class="ib" data-a="mv" aria-label="Déplacer vers ' + NOM[NEXT[tas]] + '">' + ICON.mv + "</button>" +
          '<button type="button" class="ib" data-a="x" aria-label="' + (tas === "lacher" ? "Laisser partir" : "Supprimer") + '">' + ICON.x + "</button></span></li>";
      }).join("");
    });
    $("#rangeEmpty").hidden = tot > 0;
    $("#rangeSub").textContent = tot ? tot + (tot > 1 ? " pensées, triées en 3 tas. Une erreur ? Déplace la carte avec la flèche." : " pensée rangée.") : "";
  }
  $("#v-range").addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var id = b.closest("[data-id]").dataset.id, it = S.items.filter(function (i) { return i.id === id; })[0]; if (!it) return;
    if (b.dataset.a === "ok") { it.done = true; toast("Bravo, une de moins."); }
    if (b.dataset.a === "mv") { it.tas = NEXT[it.tas]; if (it.tas === "faire" && !it.due) it.due = due(it.txt); toast("Déplacé vers « " + NOM[it.tas] + " »."); }
    if (b.dataset.a === "x") { var was = it.tas; S.items = S.items.filter(function (i) { return i.id !== id; }); toast(was === "lacher" ? "C'est parti. Tu peux le laisser filer." : "Supprimé."); }
    save(); renderRange();
  });
  function tomorrowAt(hm) { var p = (hm || "19:00").split(":"), d = addDays(new Date(), 1); d.setHours(+p[0] || 19, +p[1] || 0, 0, 0); return d.getTime(); }
  $("#toBox").addEventListener("click", function () {
    var L = liste("lacher"); if (!L.length) return;
    L.forEach(function (i) { i.tas = "boite"; });
    S.boxUntil = tomorrowAt(S.boxTime); save(); go("boite");
  });

  /* ---------- Boîte à soucis ---------- */
  function openBox(auto) {
    var L = S.items.filter(function (i) { return i.tas === "boite"; });
    L.forEach(function (i) { i.tas = "lacher"; }); S.boxUntil = 0; save();
    if (auto && L.length) toast("Ta boîte à soucis s'est rouverte. Relis-les, ou laisse-les partir.");
    return L.length;
  }
  function renderBox() {
    var L = S.items.filter(function (i) { return i.tas === "boite"; }), n = L.length;
    $("#boxTitle").textContent = n ? n + (n > 1 ? " soucis sont à l'abri." : " souci est à l'abri.") : "La boîte est vide.";
    var d = S.boxUntil ? new Date(S.boxUntil) : null;
    $("#boxSub").textContent = n ? "Ils restent fermés jusqu'à " + (diffDays(d) === 1 ? "demain" : "le " + d.getDate() + " " + MOIS_L[d.getMonth()]) + " à\u00a0" + d.getHours() + "\u00a0h\u00a0" + String(d.getMinutes()).padStart(2, "0") + ". Tu n'as pas besoin d'y penser d'ici là." : "Quand un souci te tourne en boucle, range-le ici depuis « Lâcher prise ».";
    $("#boxTime").value = S.boxTime || "19:00";
    $("#boxList").innerHTML = L.map(function (i) { return '<li><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' + esc(i.txt) + "</li>"; }).join("");
    $("#boxOpen").hidden = !n;
    $(".card-row").hidden = !n;
  }
  $("#boxTime").addEventListener("change", function () { S.boxTime = this.value || "19:00"; if (S.boxUntil) S.boxUntil = tomorrowAt(S.boxTime); save(); renderBox(); });
  $("#boxOpen").addEventListener("click", function () { openBox(false); go("range"); });

  /* ---------- Aujourd'hui ---------- */
  function candidats() {
    var k = key(new Date());
    return liste("faire").filter(function (i) { return i.skip !== k; }).sort(function (a, b) { return (a.due || 9e15) - (b.due || 9e15) || a.at - b.at; });
  }
  function why(i) {
    if (!i.due) return "C'est l'une des premières choses que tu as notées. Un petit pas suffit pour commencer.";
    var n = diffDays(i.due);
    if (n < 0) return "Ça a déjà un peu attendu. Le faire aujourd'hui, c'est un poids de moins.";
    if (n === 0) return "C'est pour aujourd'hui. Une fois fait, tu n'y penses plus.";
    if (n === 1) return "C'est pour demain : t'en occuper aujourd'hui, c'est une chose de moins dans ta tête.";
    return "Tu as jusqu'à " + dueLabel(i.due).toLowerCase() + ", mais t'en débarrasser maintenant libère de la place.";
  }
  function renderJour() {
    var d = new Date();
    $("#today").textContent = cap(JOURS[d.getDay()]) + " " + d.getDate() + " " + MOIS_L[d.getMonth()];
    var C = candidats(), p = C[0];
    $("#prio").hidden = !p; $("#prioNone").hidden = !!p;
    if (p) { $("#prioTxt").textContent = p.txt; $("#prioWhy").textContent = why(p); $("#prio").dataset.id = p.id; }
    var nx = C.slice(1, 3);
    $("#nextWrap").hidden = !nx.length;
    $("#nextList").innerHTML = nx.map(function (i) { return '<li class="chk" data-id="' + i.id + '"><button type="button" aria-label="Fait : ' + esc(i.txt) + '"><span></span></button><b>' + esc(i.txt) + "</b></li>"; }).join("");
  }
  function byId(id) { return S.items.filter(function (i) { return i.id === id; })[0]; }
  $("#prioDone").addEventListener("click", function () { var i = byId($("#prio").dataset.id); if (i) { i.done = true; save(); toast("Bravo. C'était le plus important."); renderJour(); } });
  $("#prioSkip").addEventListener("click", function () { var i = byId($("#prio").dataset.id); if (i) { i.skip = key(new Date()); save(); toast("D'accord, on verra demain."); renderJour(); } });
  $("#nextList").addEventListener("click", function (e) { var li = e.target.closest("[data-id]"); if (!li || !e.target.closest("button")) return; var i = byId(li.dataset.id); if (i) { i.done = true; save(); toast("Une de moins."); renderJour(); } });

  /* ---------- Respirer ---------- */
  var mins = 1, timer = null, endAt = 0, inhale = true, orb = $("#orb");
  $$(".durs button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (timer) return;
      mins = +b.dataset.min;
      $$(".durs button").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
      $("#breathBtn").textContent = "Commencer " + mins + " min";
    });
  });
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {} }
  function tick() {
    var left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
    $("#breathLeft").textContent = left ? "Encore " + Math.floor(left / 60) + " min " + String(left % 60).padStart(2, "0") : "";
    if (!left) { stop(); $("#phase").textContent = "Bravo."; toast("Bien joué. Tu peux reprendre tranquillement."); return; }
  }
  function phase() {
    inhale = !inhale;
    orb.classList.toggle("in", inhale);
    $("#phase").textContent = inhale ? "Inspire" : "Expire";
    buzz();
  }
  function start() {
    endAt = Date.now() + mins * 60000; inhale = false; phase();
    timer = { a: setInterval(phase, 5000), b: setInterval(tick, 1000) }; tick();
    $("#breathBtn").textContent = "Arrêter";
  }
  function stop() {
    if (timer) { clearInterval(timer.a); clearInterval(timer.b); }
    timer = null; orb.classList.remove("in"); $("#phase").textContent = "Prêt ?"; $("#breathLeft").textContent = "";
    $("#breathBtn").textContent = "Commencer " + mins + " min";
  }
  $("#breathBtn").addEventListener("click", function () { if (timer) stop(); else start(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && timer) stop(); });

  /* ---------- voix ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    var mic = $("#micBtn"), rec = null; mic.hidden = false;
    mic.addEventListener("click", function () {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = "fr-FR"; rec.continuous = true; rec.interimResults = false;
      rec.onresult = function (e) {
        for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) {
          var t = e.results[i][0].transcript.trim(); if (t) { dump.value += (dump.value && !/\n$/.test(dump.value) ? "\n" : "") + t; S.draft = dump.value; save(); }
        }
      };
      rec.onend = function () { rec = null; mic.classList.remove("on"); mic.setAttribute("aria-label", "Parler au lieu d'écrire"); };
      rec.onerror = function (e) { if (e.error === "not-allowed") toast("Autorise le micro pour parler à l'appli."); };
      try { rec.start(); mic.classList.add("on"); mic.setAttribute("aria-label", "Arrêter d'écouter"); toast("Je t'écoute. Parle librement."); } catch (e) { rec = null; }
    });
  }

  /* ---------- iPhone et installation ---------- */
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (ios && !S.iosHide) $("#iosBar").hidden = false;
  $("#iosClose").addEventListener("click", function () { $("#iosBar").hidden = true; S.iosHide = true; save(); });
  var promptEv = null;
  window.addEventListener("beforeinstallprompt", function (e) { if (ios) return; e.preventDefault(); promptEv = e; $("#installBtn").hidden = false; });
  $("#installBtn").addEventListener("click", function () { if (!promptEv) return; promptEv.prompt(); promptEv = null; $("#installBtn").hidden = true; });
  if (!ios && "serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });

  /* ---------- rendu ---------- */
  function render() {
    if (S.boxUntil && Date.now() >= S.boxUntil) openBox(true);
    if (cur === "range") renderRange();
    if (cur === "jour") renderJour();
    if (cur === "boite") renderBox();
    if (cur !== "respirer" && timer) stop();
  }
  var start0 = (location.hash || "").slice(1);
  go(["vider", "range", "jour", "boite", "respirer"].indexOf(start0) >= 0 ? start0 : (S.items.some(function (i) { return !i.done; }) ? "jour" : "vider"), false);
})();
