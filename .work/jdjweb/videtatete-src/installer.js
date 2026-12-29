/* Oyla - installer l'appli sur l'écran d'accueil (avec une petite vidéo animée qui montre comment faire
   dans le navigateur de la personne) et activer les notifications. Sur iPhone, les notifications marchent
   seulement quand l'appli est ajoutée à l'écran d'accueil (iOS 16.4 et plus). */
(function () {
  "use strict";
  var V = window.VTT;
  var KEY = "BOSx982fPNR2bt3-i4OvZz3Bd6lpmkWlAEKcMqh3V_KtLKxsq1btZKqPXzXWOBAeTnnsjF3wBP43fyJGMyiZ5qE";
  function $(s, r) { return (r || document).querySelector(s); }
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var installe = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  var dansAppli = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|LinkedInApp|Twitter|GSA\//.test(ua) || (android && /; wv\)/.test(ua));
  var nav = (function () {
    if (ios) return dansAppli ? "ios-appli" : /CriOS/.test(ua) ? "ios-chrome" : /FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua) ? "ios-autre" : "ios-safari";
    if (android) return dansAppli ? "and-appli" : /SamsungBrowser/.test(ua) ? "and-samsung" : /Firefox/.test(ua) ? "and-firefox" : "and-chrome";
    if (/Edg\//.test(ua)) return "pc-edge";
    if (/Firefox/.test(ua)) return "pc-firefox";
    if (/Chrome|Chromium/.test(ua)) return "pc-chrome";
    if (/Safari/.test(ua) && /Macintosh/.test(ua)) return "pc-safari";
    return "pc-chrome";
  })();
  var promptEv = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); promptEv = e; majBouton(); });
  window.addEventListener("appinstalled", function () { promptEv = null; installe = true; majBouton(); V.toast("Appli installée. Tu la trouves sur ton écran d'accueil."); });
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").then(function () { silence(); }).catch(function () {}); });

  /* ---------- la petite vidéo (animation) ---------- */
  var ICONE = '<img src="icon-192.png" alt="">';
  var PAGE = '<div class="ph-page"><div class="ph-logo">' + ICONE + '</div><b>Oyla</b><i></i><i></i><i class="c"></i></div>';
  var HOME = '<div class="ph-home" data-de="H"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span class="app" data-cible="H">' + ICONE + "<small>Oyla</small></span></div>";
  function scene(k) {
    var S = {
      "ios-safari": {
        cap: ["Touche le bouton Partager en bas (le carré avec une flèche). Si tu ne le vois pas, touche d'abord « ••• ».", "Fais défiler et choisis « Sur l'écran d'accueil ».", "Touche « Ajouter » en haut à droite.", "C'est fait ! Ouvre Oyla depuis ton écran d'accueil."],
        html: PAGE + '<div class="ph-bb"><span>‹</span><span>›</span><span class="ph-url">jdjweb.app</span><span class="ic" data-cible="0">' + PARTAGE + "</span><span>•••</span></div>" + FEUILLE_IOS + DIALOG_IOS + HOME
      },
      "ios-chrome": {
        cap: ["Touche le bouton Partager en haut, à droite de l'adresse.", "Choisis « Sur l'écran d'accueil » (fais défiler si besoin).", "Touche « Ajouter » en haut à droite.", "C'est fait ! Ouvre Oyla depuis ton écran d'accueil."],
        html: '<div class="ph-bh"><span class="ph-url">jdjweb.app</span><span class="ic" data-cible="0">' + PARTAGE + "</span></div>" + PAGE + FEUILLE_IOS + DIALOG_IOS + HOME
      },
      "ios-autre": {
        cap: ["Ton navigateur ne sait pas installer d'appli. Touche le menu « ••• ».", "Choisis « Ouvrir dans Safari ».", "Dans Safari : Partager, puis « Sur l'écran d'accueil », puis « Ajouter ».", "C'est fait ! Ouvre Oyla depuis ton écran d'accueil."],
        html: '<div class="ph-bh"><span class="ph-url">jdjweb.app</span><span class="ic" data-cible="0">•••</span></div>' + PAGE + '<div class="ph-menu" data-de="1" data-a="1"><p>Copier le lien</p><p class="ok" data-cible="1">🧭 Ouvrir dans Safari</p><p>Partager</p></div>' + FEUILLE_IOS.replace('data-de="1" data-a="1"', 'data-de="2" data-a="2"').replace('data-cible="1"', 'data-cible="2"') + HOME,
        lien: true
      },
      "and-chrome": {
        cap: ["Touche les 3 points en haut à droite.", "Choisis « Installer l'appli » (ou « Ajouter à l'écran d'accueil »).", "Touche « Installer ».", "C'est fait ! Oyla est sur ton écran d'accueil."],
        html: '<div class="ph-bh"><span class="ph-url">jdjweb.app</span><span class="ic" data-cible="0">⋮</span></div>' + PAGE + '<div class="ph-menu dr" data-de="1" data-a="1"><p>Nouvel onglet</p><p>Historique</p><p>Partager</p><p class="ok" data-cible="1">📲 Installer l\'appli</p><p>Paramètres</p></div>' + DIALOG_AND + HOME
      },
      "and-samsung": {
        cap: ["Touche le menu ☰ en bas à droite.", "Choisis « Ajouter page à ».", "Choisis « Écran d'accueil », puis « Ajouter ».", "C'est fait ! Oyla est sur ton écran d'accueil."],
        html: PAGE + '<div class="ph-bb"><span>‹</span><span>›</span><span>⌂</span><span>❐</span><span class="ic" data-cible="0">☰</span></div><div class="ph-menu bas" data-de="1" data-a="1"><p>Favoris</p><p class="ok" data-cible="1">➕ Ajouter page à</p><p>Historique</p></div><div class="ph-menu bas" data-de="2" data-a="2"><p>Favoris</p><p class="ok" data-cible="2">📱 Écran d\'accueil</p></div>' + HOME
      },
      "and-firefox": {
        cap: ["Touche les 3 points du menu.", "Choisis « Ajouter à l'écran d'accueil » (ou « Installer »).", "Touche « Ajouter ».", "C'est fait ! Oyla est sur ton écran d'accueil."],
        html: PAGE + '<div class="ph-bb"><span class="ph-url">jdjweb.app</span><span class="ic" data-cible="0">⋮</span></div><div class="ph-menu bas" data-de="1" data-a="1"><p>Partager</p><p class="ok" data-cible="1">📲 Ajouter à l\'écran d\'accueil</p><p>Paramètres</p></div>' + DIALOG_AND.replace("Installer</b>", "Ajouter</b>") + HOME
      },
      "and-appli": {
        cap: ["Tu es dans une appli (Facebook, Instagram...). Touche le menu ⋮ en haut à droite.", "Choisis « Ouvrir dans Chrome » (ou « Ouvrir dans le navigateur »).", "Dans Chrome : ⋮ puis « Installer l'appli ».", "C'est fait ! Oyla est sur ton écran d'accueil."],
        html: '<div class="ph-bh"><span class="ph-url">jdjweb.app</span><span class="ic" data-cible="0">⋮</span></div>' + PAGE + '<div class="ph-menu dr" data-de="1" data-a="1"><p>Copier le lien</p><p class="ok" data-cible="1">🌐 Ouvrir dans Chrome</p></div>' + DIALOG_AND.replace('data-de="2" data-a="2"', 'data-de="2" data-a="2"') + HOME,
        lien: true
      },
      "pc-chrome": {
        cap: ["Clique sur l'icône d'installation à droite de la barre d'adresse.", "Clique sur « Installer ».", "C'est fait ! Oyla s'ouvre comme une vraie appli, et tu la retrouves dans tes applis."],
        pc: true,
        html: '<div class="pc-barre"><i></i><i></i><i></i><span class="ph-url">jdjweb.app/videtatete</span><span class="ic" data-cible="0">⊕</span></div>' + PAGE + '<div class="pc-pop" data-de="1" data-a="1"><b>Installer l\'application ?</b><span>' + ICONE + ' Oyla</span><p><i>Annuler</i><b class="ok" data-cible="1">Installer</b></p></div><div class="pc-app" data-de="H"><div class="pc-tt" data-cible="H">' + ICONE + " Oyla</div>" + PAGE + "</div>"
      },
      "pc-safari": {
        cap: ["Dans la barre de menus, clique sur « Fichier ».", "Clique sur « Ajouter au Dock ».", "C'est fait ! Oyla est dans ton Dock."],
        pc: true,
        html: '<div class="pc-barre"><b class="ic" data-cible="0">Fichier</b><span class="ph-url">jdjweb.app/videtatete</span></div>' + PAGE + '<div class="ph-menu pcm" data-de="1" data-a="1"><p>Nouvelle fenêtre</p><p class="ok" data-cible="1">Ajouter au Dock...</p><p>Fermer</p></div><div class="pc-dock" data-de="H"><span></span><span></span><span class="app" data-cible="H">' + ICONE + "</span><span></span></div>"
      },
      "pc-firefox": {
        cap: ["Firefox ne sait pas installer d'appli sur ordinateur.", "Ouvre cette page dans Chrome ou Edge, puis clique sur l'icône d'installation dans la barre d'adresse.", "Ou garde simplement cette page dans tes favoris : tout marche aussi ici."],
        pc: true, lien: true,
        html: '<div class="pc-barre"><i></i><i></i><i></i><span class="ph-url">jdjweb.app/videtatete</span><span class="ic" data-cible="0">☆</span></div>' + PAGE + '<div class="pc-pop" data-de="1"><b>Chrome ou Edge</b><span>' + ICONE + ' Installer Oyla</span><p><b class="ok" data-cible="1">Installer</b></p></div>'
      }
    };
    S["pc-edge"] = S["pc-chrome"];
    S["ios-appli"] = { cap: ["Tu es dans une appli (Instagram, Facebook...). Touche « ••• » ou le menu en haut à droite.", "Choisis « Ouvrir dans le navigateur » (ou « Ouvrir dans Safari »).", "Dans Safari : Partager, puis « Sur l'écran d'accueil », puis « Ajouter ».", "C'est fait ! Ouvre Oyla depuis ton écran d'accueil."], html: S["ios-autre"].html.replace("🧭 Ouvrir dans Safari", "🧭 Ouvrir dans le navigateur"), lien: true };
    return S[k];
  }
  var PARTAGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11v9h12v-9"/></svg>';
  var FEUILLE_IOS = '<div class="ph-feuille" data-de="1" data-a="1"><div class="ph-apps"><span></span><span></span><span></span><span></span></div><p>Copier</p><p>Ajouter aux favoris</p><p>Ajouter à la liste de lecture</p><p class="ok" data-cible="1">Sur l\'écran d\'accueil <span>⊞</span></p></div>';
  var DIALOG_IOS = '<div class="ph-dialog" data-de="2" data-a="2"><p><i>Annuler</i><b>Écran d\'accueil</b><b class="ok" data-cible="2">Ajouter</b></p><div>' + ICONE + "<span>Oyla<small>jdjweb.app</small></span></div></div>";
  var DIALOG_AND = '<div class="ph-dialog and" data-de="2" data-a="2"><b>Installer l\'appli ?</b><div>' + ICONE + '<span>Oyla<small>jdjweb.app</small></span></div><p><i>Annuler</i><b class="ok" data-cible="2">Installer</b></p></div>';

  var tAnim = null;
  function joue(z, sc) {
    var ph = $(".ph", z), caps = z.querySelectorAll(".ins-et li"), doigt = $(".doigt", z), n = sc.cap.length, i = 0;
    function etape() {
      if (!document.body.contains(z)) { clearTimeout(tAnim); return; }
      var cle = i === n - 1 && $('[data-cible="H"]', ph) ? "H" : String(i);
      ph.querySelectorAll("[data-de]").forEach(function (el) {
        var de = el.dataset.de, a = el.dataset.a, on;
        if (de === "H") on = cle === "H"; else on = cle !== "H" && i >= +de && (a == null || i <= +a);
        el.classList.toggle("vis", on);
      });
      caps.forEach(function (li, k) { li.classList.toggle("on", k === i); });
      var c = $('[data-cible="' + cle + '"]', ph);
      doigt.classList.remove("tap");
      if (c) {
        setTimeout(function () {
          var r = c.getBoundingClientRect(), p = ph.getBoundingClientRect();
          doigt.style.transform = "translate(" + (r.left - p.left + r.width / 2 - 14) + "px," + (r.top - p.top + r.height / 2 - 6) + "px)";
          doigt.style.opacity = cle === "H" ? "0" : "1";
          setTimeout(function () { doigt.classList.add("tap"); c.classList.add("presse"); setTimeout(function () { c.classList.remove("presse"); }, 350); }, 700);
        }, 60);
      }
      i = (i + 1) % n;
      tAnim = setTimeout(etape, i === 0 ? 3400 : 2400);
    }
    doigt.style.transform = "translate(120px,300px)"; doigt.style.opacity = "0";
    setTimeout(etape, 400);
  }
  function installer(note, force) {
    var z = $("#insModal"); if (!z) { z = document.createElement("div"); z.id = "insModal"; z.className = "ins-modal"; document.body.appendChild(z); }
    clearTimeout(tAnim);
    if (installe) {
      z.innerHTML = '<div class="ins-bg" data-insx></div><div class="ins-boite"><button type="button" class="x" data-insx aria-label="Fermer">×</button><p class="ot">L\'appli est déjà installée 👍</p><p class="ap">Tu utilises Oyla depuis ton écran d\'accueil.</p>' + (V.notifLigne ? V.notifLigne() : "") + "</div>";
      z.hidden = false; return;
    }
    var autre = force && force.slice(0, 3) !== nav.slice(0, 3), sc = scene(autre ? force : nav);
    if (autre) note = force.slice(0, 3) === "ios" ? "Sur ton iPhone, ouvre jdjweb.app/videtatete dans Safari, puis suis ces étapes." : "Sur ton téléphone Android, ouvre jdjweb.app/videtatete dans Chrome, puis suis ces étapes.";
    z.innerHTML = '<div class="ins-bg" data-insx></div><div class="ins-boite" role="dialog" aria-modal="true" aria-labelledby="insT"><button type="button" class="x" data-insx aria-label="Fermer">×</button>' +
      '<p class="ot" id="insT">Installe Oyla</p><p class="ap">' + (note || "Elle s'ouvre comme une vraie appli, en plein écran, avec tes notifications.") + "</p>" +
      (promptEv ? '<button type="button" class="btn main" id="insGo">📲 Installer maintenant</button><p class="ap petit">Ou fais-le à la main :</p>' : "") +
      '<div class="ins-video' + (sc.pc ? " pc" : "") + '" aria-hidden="true"><div class="ph">' + sc.html + '<span class="doigt"></span></div></div>' +
      '<ol class="ins-et">' + sc.cap.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ol>" +
      (sc.lien ? '<button type="button" class="btn ghost" id="insCopie">Copier le lien de la page</button>' : "") +
      '<button type="button" class="lien" data-insx>J\'ai compris</button></div>';
    z.hidden = false;
    joue(z, sc);
    if ($("#insGo")) $("#insGo").onclick = function () { var p = promptEv; promptEv = null; p.prompt(); p.userChoice.then(function (c) { if (c.outcome === "accepted") { z.hidden = true; clearTimeout(tAnim); } }).catch(function () {}); };
    if ($("#insCopie")) $("#insCopie").onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(location.origin + location.pathname) : Promise.reject()).then(function () { V.toast("Lien copié. Colle-le dans " + (ios ? "Safari." : "Chrome.")); }).catch(function () { V.toast(location.origin + location.pathname); }); };
  }
  V.installer = installer;
  function majBouton() {
    var b = $("#installBtn"); if (b) { b.hidden = installe; b.textContent = "Installer l'appli"; }
    var bar = $("#iosBar");
    if (bar) {
      var cache = false; try { cache = localStorage.getItem("vtt.insX") === "1"; } catch (e) {}
      if (!installe && !cache && (ios || android)) { bar.hidden = false; $("p", bar).innerHTML = "<b>Mets Oyla sur ton écran d'accueil</b> pour l'ouvrir comme une appli et recevoir tes messages. <button type=\"button\" class=\"lien blanc\" data-installer>Voir comment</button>"; }
      else bar.hidden = true;
    }
  }

  /* ---------- notifications ---------- */
  var gere = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  function b64(s) { var p = "=".repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function etat() {
    if (ios && !installe) return "installer";
    if (!gere) return "non";
    return Notification.permission === "granted" ? (abonne ? "ok" : "ok") : Notification.permission === "denied" ? "refuse" : "demander";
  }
  var abonne = false;
  function abonner() {
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) }); });
    }).then(function (sub) { return V.chatAppel("push_sub", { sub: sub.toJSON() }); }).then(function (j) { abonne = !!j.ok; return abonne; });
  }
  function activer() {
    var e = etat();
    if (e === "installer") { installer("Sur iPhone, les notifications marchent une fois l'appli sur ton écran d'accueil. Ensuite, ouvre-la et touche « Activer les notifications »."); return; }
    if (e === "non") { V.toast("Ton navigateur ne gère pas les notifications. Installe l'appli ou essaie Chrome."); return; }
    if (e === "refuse") { V.toast(ios ? "Notifications bloquées : Réglages > Notifications > Oyla." : "Notifications bloquées : autorise-les dans les réglages du site (le cadenas à côté de l'adresse)."); return; }
    if (!V.S.tok) { V.toast("Crée ton compte d'abord."); V.go("moi"); return; }
    Notification.requestPermission().then(function (p) {
      if (p !== "granted") { V.toast("Notifications pas activées."); rafraichir(); return; }
      abonner().then(function (ok) { V.toast(ok ? "Notifications activées 🔔" : "Activation impossible, réessaie."); rafraichir(); }).catch(function () { V.toast("Activation impossible, réessaie."); });
    });
  }
  function silence() { if (gere && V.S.tok && Notification.permission === "granted" && !(ios && !installe)) abonner().catch(function () {}); }
  function rafraichir() { if (V.cur() === "messages" && V.messagesVue) V.messagesVue(); if (V.cur() === "profil" && V.profilVue) V.profilVue(); }
  V.notifSilence = silence;
  V.notifBandeau = function () {
    if (!V.S.tok) return "";
    var x = false; try { x = localStorage.getItem("vtt.notifX") === "1"; } catch (e) {} if (x) return "";
    var e = etat();
    if (e === "installer") return '<div class="notif-b"><span>🔔</span><p><b>Active les notifications</b>Ajoute d\'abord l\'appli à ton écran d\'accueil.</p><button type="button" class="btn main petit" data-installer>Comment</button><button type="button" class="x" data-notifx aria-label="Fermer">×</button></div>';
    if (e === "demander") return '<div class="notif-b"><span>🔔</span><p><b>Ne rate aucun message</b>Active les notifications.</p><button type="button" class="btn main petit" data-notif>Activer</button><button type="button" class="x" data-notifx aria-label="Fermer">×</button></div>';
    return "";
  };
  V.notifLigne = function () {
    var e = etat();
    if (e === "ok") return '<p class="ap">🔔 Notifications activées sur cet appareil.</p>';
    if (e === "refuse") return '<p class="ap">🔕 Notifications bloquées. ' + (ios ? "Réglages > Notifications > Oyla." : "Autorise-les dans les réglages du site.") + "</p>";
    return '<button type="button" class="btn main" data-notif>🔔 Activer les notifications</button>';
  };
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest("[data-installer]") || t.closest("#installBtn")) { installer(); return; }
    if (t.closest("[data-insx]")) { var z = $("#insModal"); if (z) z.hidden = true; clearTimeout(tAnim); return; }
    if (t.closest("[data-notif]")) { activer(); return; }
    if (t.closest("[data-notifx]")) { try { localStorage.setItem("vtt.notifX", "1"); } catch (er) {} rafraichir(); return; }
    if (t.closest("#iosClose")) { try { localStorage.setItem("vtt.insX", "1"); } catch (er) {} }
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var z = $("#insModal"); if (z && !z.hidden) { z.hidden = true; clearTimeout(tAnim); } } });
  window.addEventListener("hashchange", function () { var z = $("#insModal"); if (z && !z.hidden) { z.hidden = true; clearTimeout(tAnim); } });
  majBouton();
  // ouverture depuis l'appli installée : on remet l'abonnement à jour
  setTimeout(silence, 2500);
})();
