/* Vide ta tête (29 déc 2026) : les notes restent sur l'appareil (localStorage). Seuls les messages de la discussion passent par l'IA (fonction vtt), sans être gardés. */
(function () {
  "use strict";
  var KEY = "vtt.v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = load();

  function load() {
    try { var j = JSON.parse(localStorage.getItem(KEY) || "null"); if (j && j.items) return j; } catch (e) {}
    return { items: [], boxUntil: 0, boxTime: "19:00", draft: "", iosHide: false, n: 0, chat: [] };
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
  function hLabel(h) { if (!h) return ""; var p = h.split(":"); return " à " + (+p[0]) + "\u00a0h" + (p[1] !== "00" ? "\u00a0" + p[1] : ""); }
  function dueLabel(ts, h) { var l = dueLabel0(ts); return l && h ? l + hLabel(h) : l; }
  function dueLabel0(ts) {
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

  /* ---------- Vider : discussion avec l'IA ---------- */
  var API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/vtt";
  if (!S.dev) { S.dev = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); save(); }
  if (!S.chat) S.chat = [];
  var COUL = { faire: "#5B4BC4", tard: "#8FB8DE", lacher: "#C9B8F0" };
  var dump = $("#dump"), chat = $("#chat"), busy = false;
  dump.value = S.draft || "";
  dump.addEventListener("input", function () { S.draft = dump.value; save(); });
  dump.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } });

  function pad2(n) { return String(n).padStart(2, "0"); }
  function ics(i) {
    var d = new Date(i.due), ymd = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()), st, en, al;
    if (i.heure) {
      var p = i.heure.split(":"), s = new Date(d); s.setHours(+p[0], +p[1], 0, 0); var e = new Date(s.getTime() + 3600000);
      var f = function (x) { return x.getFullYear() + pad2(x.getMonth() + 1) + pad2(x.getDate()) + "T" + pad2(x.getHours()) + pad2(x.getMinutes()) + "00"; };
      st = "DTSTART:" + f(s); en = "DTEND:" + f(e); al = "-PT30M";
    } else {
      var n = new Date(d); n.setDate(n.getDate() + 1);
      st = "DTSTART;VALUE=DATE:" + ymd; en = "DTEND;VALUE=DATE:" + n.getFullYear() + pad2(n.getMonth() + 1) + pad2(n.getDate()); al = "PT9H";
    }
    var txt = String(i.txt).replace(/[\\,;]/g, function (c) { return "\\" + c; }).replace(/\n/g, " ");
    var c = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JDJWeb//Vide ta tete//FR", "BEGIN:VEVENT", "UID:" + i.id + "@videtatete", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      st, en, "SUMMARY:" + txt, "DESCRIPTION:Rappel de Vide ta tête", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + txt, "TRIGGER:" + al, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(c);
  }
  function fromYmd(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }

  function bulle(m) {
    if (m.r === "me") return '<div class="msg me">' + esc(m.t) + "</div>";
    var h = '<div class="msg ai">' + esc(m.t) + "</div>";
    if (m.aide) h += '<div class="help">Tu n\'es pas seul. Tu peux appeler le <a href="tel:3114">3114</a>, gratuit, 24 h/24, pour parler à quelqu\'un. En cas d\'urgence, appelle le <a href="tel:15">15</a> ou le <a href="tel:112">112</a>.</div>';
    var got = (m.got || []).map(byId).filter(Boolean);
    if (got.length) h += '<div class="got"><p>J\'ai rangé ' + (got.length > 1 ? "ces " + got.length + " choses" : "ça") + " pour toi :</p><ul>" + got.map(function (i) {
      var lab = i.due ? dueLabel(i.due, i.heure) : NOM[i.tas];
      return '<li><i style="background:' + (COUL[i.tas] || "#C9B8F0") + '"></i><span>' + esc(i.txt) + "<small>" + esc(lab) + "</small></span>" +
        (i.due ? '<a class="cal" href="' + ics(i) + '" download="rappel.ics">' + ICON.cal + "Calendrier</a>" : "") + "</li>";
    }).join("") + "</ul></div>";
    return h;
  }
  function renderChat() {
    var L = S.chat.length ? S.chat : [{ r: "ai", t: "Qu'est-ce qui t'encombre ? Écris tout, dans le désordre. Je te réponds, je range pour toi et je repère ce qu'il ne faut pas oublier." }];
    chat.innerHTML = L.map(bulle).join("") + (busy ? '<div class="msg ai wait" aria-label="L\'IA écrit"><span>●</span> <span>●</span> <span>●</span></div>' : "");
    $("#newChat").hidden = !S.chat.length;
    $("#sendBtn").disabled = busy;
    $("#sendBtn").textContent = busy ? "Je réfléchis..." : "Envoyer";
  }
  function bas() { var last = chat.lastElementChild; if (last) last.scrollIntoView({ block: "end", behavior: "smooth" }); }
  function send() {
    var txt = dump.value.trim();
    if (busy) return;
    if (!txt) { toast("Écris d'abord ce qui t'encombre."); dump.focus(); return; }
    S.chat.push({ r: "me", t: txt.slice(0, 3000) }); dump.value = ""; S.draft = ""; busy = true; save(); renderChat(); bas();
    var msgs = S.chat.slice(-12).map(function (m) { return { role: m.r === "me" ? "user" : "assistant", content: m.t }; });
    fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dev: S.dev, msgs: msgs }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        busy = false;
        if (x.s === 429) { S.chat.pop(); dump.value = txt; S.draft = txt; save(); renderChat(); toast("Tu as utilisé tes messages du jour avec l'IA. Tu peux ranger sans l'IA, ou revenir demain."); return; }
        if (x.s !== 200 || !x.j.reponse) throw new Error("ai");
        var ids = (x.j.ranger || []).map(function (r) {
          var it = { id: uid(), txt: clean(r.txt), tas: r.tas, due: r.date ? fromYmd(r.date) : null, heure: r.date ? r.heure : null, done: false, skip: "", at: Date.now() };
          S.items.push(it); return it.id;
        });
        S.chat.push({ r: "ai", t: x.j.reponse, got: ids, aide: !!x.j.aide });
        if (S.chat.length > 40) S.chat = S.chat.slice(-40);
        save(); renderChat(); bas();
      })
      .catch(function () { busy = false; S.chat.pop(); dump.value = txt; S.draft = txt; save(); renderChat(); toast("Je n'arrive pas à joindre l'IA. Vérifie ta connexion et réessaie."); });
  }
  $("#sendBtn").addEventListener("click", send);
  $("#newChat").addEventListener("click", function () { S.chat = []; save(); renderChat(); toast("Nouvelle discussion. Ce qui est rangé reste rangé."); });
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
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>'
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
        var lab = dueLabel(i.due, i.heure);
        return '<li class="it" data-id="' + i.id + '"><span class="t"><b>' + esc(i.txt) + "</b>" + (lab ? '<small class="' + (lab === "En retard" ? "late" : "") + '">' + lab + "</small>" : "") + '</span><span class="acts">' +
          (i.due && tas === "faire" ? '<a class="ib" href="' + ics(i) + '" download="rappel.ics" aria-label="Ajouter au calendrier : ' + esc(i.txt) + '">' + ICON.cal + "</a>" : "") +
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
    var R = S.items.filter(function (i) { return !i.done && i.due && diffDays(i.due) === 0 && i.tas === "faire"; }).sort(function (a, b) { return (a.heure || "99") < (b.heure || "99") ? -1 : 1; });
    $("#rappels").hidden = !R.length;
    $("#rapList").innerHTML = R.map(function (i) { return "<li><span>" + esc(i.txt) + "</span>" + (i.heure ? "<small>" + esc(hLabel(i.heure).replace(" à ", "")) + "</small>" : "") + "</li>"; }).join("");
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
    if (cur === "vider") renderChat();
    if (cur === "range") renderRange();
    if (cur === "jour") renderJour();
    if (cur === "boite") renderBox();
    if (cur !== "respirer" && timer) stop();
  }
  (function () {
    var k = key(new Date()); if (S.rapDay === k) return;
    var n = S.items.filter(function (i) { return !i.done && i.due && diffDays(i.due) === 0 && i.tas === "faire"; }).length;
    if (n) { S.rapDay = k; save(); setTimeout(function () { toast(n > 1 ? n + " choses à ne pas oublier aujourd'hui." : "1 chose à ne pas oublier aujourd'hui."); }, 600); }
  })();
  var start0 = (location.hash || "").slice(1);
  go(["vider", "range", "jour", "boite", "respirer"].indexOf(start0) >= 0 ? start0 : (S.items.some(function (i) { return !i.done; }) ? "jour" : "vider"), false);
})();
