// Vérificateur de QR code : lit le code dans le navigateur (photo, capture ou caméra) et analyse le lien avant de l'ouvrir.
// Rien n'est envoyé : la lecture et l'analyse se font sur l'appareil.
(function () {
  var EN = document.documentElement.lang === "en";
  function t(fr, en) { return EN ? en : fr; }
  function $(id) { return document.getElementById(id); }
  function hit(b) { try { window.qrHit && window.qrHit("etape", b); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var RACC = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "ow.ly", "buff.ly", "tiny.cc", "s.id", "rebrand.ly", "bl.ink", "short.io", "qrco.de", "qr.codes", "l.ead.me", "linktr.ee", "urlz.fr", "lc.cx", "v.gd", "shorturl.com", "t.ly", "tiny.one"];
  var TLD = ["xyz", "top", "click", "live", "icu", "buzz", "rest", "cyou", "sbs", "cfd", "monster", "quest", "zip", "mov", "lol", "gq", "tk", "ml", "cf", "ga", "work", "support", "help"];
  // Marques souvent imitées et leurs domaines officiels
  var MARQUES = [
    ["ameli", ["ameli.fr"]], ["impots", ["impots.gouv.fr"]], ["antai", ["antai.gouv.fr"]], ["caf", ["caf.fr"]], ["franceconnect", ["franceconnect.gouv.fr"]],
    ["laposte", ["laposte.fr", "laposte.net"]], ["colissimo", ["colissimo.fr", "laposte.fr"]], ["chronopost", ["chronopost.fr"]], ["mondialrelay", ["mondialrelay.fr"]], ["dhl", ["dhl.com", "dhl.fr"]], ["ups", ["ups.com"]], ["fedex", ["fedex.com"]], ["usps", ["usps.com"]],
    ["paypal", ["paypal.com", "paypal.fr", "paypal.me"]], ["amazon", ["amazon.fr", "amazon.com", "amazon.co.uk", "amazon.de", "amzn.to"]], ["netflix", ["netflix.com"]], ["apple", ["apple.com", "icloud.com"]], ["microsoft", ["microsoft.com", "live.com", "office.com"]], ["google", ["google.com", "google.fr", "g.page", "goo.gl"]],
    ["creditagricole", ["credit-agricole.fr"]], ["credit-agricole", ["credit-agricole.fr"]], ["bnp", ["bnpparibas", "mabanque.bnpparibas"]], ["societegenerale", ["societegenerale.fr"]], ["labanquepostale", ["labanquepostale.fr"]], ["boursorama", ["boursorama.com", "boursobank.com"]], ["lcl", ["lcl.fr"]], ["creditmutuel", ["creditmutuel.fr"]], ["caisse-epargne", ["caisse-epargne.fr"]],
    ["orange", ["orange.fr", "orange.com"]], ["sfr", ["sfr.fr"]], ["bouygues", ["bouyguestelecom.fr"]], ["edf", ["edf.fr"]], ["engie", ["engie.fr"]], ["sncf", ["sncf-connect.com", "sncf.com"]], ["vinted", ["vinted.fr", "vinted.com"]], ["leboncoin", ["leboncoin.fr"]], ["irs", ["irs.gov"]], ["dmv", ["dmv.ca.gov", "dmv.org"]]
  ];
  var MOTS = ["amende", "paiement", "payer", "regler", "facture", "rembours", "verif", "verify", "login", "signin", "connexion", "identif", "carte", "card", "securite", "security", "update", "suspend", "bloque", "blocked", "colis", "parcel", "fine", "toll", "parking", "stationnement", "wallet", "crypto"];

  function domaineRacine(h) { var p = h.split("."); if (p.length <= 2) return h; var deux = p.slice(-2).join("."); if (/^(co|com|gouv|org|ac|gov)\.[a-z]{2}$/.test(deux)) return p.slice(-3).join("."); return deux; }
  function sansAccents(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  function analyser(txt) {
    txt = (txt || "").trim();
    var out = { txt: txt, type: "texte", niveau: 0, points: [] };
    function p(n, fr, en) { out.points.push({ n: n, m: t(fr, en) }); if (n > out.niveau) out.niveau = n; }
    if (/^WIFI:/i.test(txt)) { out.type = "wifi"; var s = /S:((?:\\.|[^;])*)/.exec(txt); p(0, "C'est un accès Wi-Fi" + (s ? " au réseau « " + s[1] + " »" : "") + ". Le scanner connecte votre téléphone à ce réseau.", "This is Wi-Fi access" + (s ? " to the network \"" + s[1] + "\"" : "") + ". Scanning connects your phone to this network."); p(1, "Évitez les réseaux Wi-Fi inconnus dans les lieux publics pour vos paiements et vos comptes.", "Avoid unknown public Wi-Fi networks for payments and accounts."); return out; }
    if (/^BEGIN:VCARD/i.test(txt)) { out.type = "contact"; p(0, "C'est une fiche contact : le scanner propose d'ajouter un contact à votre téléphone.", "This is a contact card: scanning offers to add a contact to your phone."); return out; }
    if (/^(tel:)/i.test(txt)) { out.type = "tel"; p(1, "Le code lance un appel vers " + txt.slice(4) + ". Vérifiez que ce numéro est bien celui de l'entreprise (les numéros surtaxés commencent souvent par 08 ou 09).", "The code starts a call to " + txt.slice(4) + ". Check this is really the company's number."); return out; }
    if (/^(sms:|smsto:)/i.test(txt)) { out.type = "sms"; p(1, "Le code prépare un SMS. Lisez bien le numéro et le message avant d'envoyer : certains SMS sont surtaxés.", "The code prepares a text message. Read the number and message before sending: some texts are premium-rate."); return out; }
    if (/^mailto:/i.test(txt)) { out.type = "mail"; p(0, "Le code prépare un e-mail. Rien ne part sans que vous appuyiez sur Envoyer.", "The code prepares an email. Nothing is sent until you tap Send."); return out; }
    var u = null; try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(txt) ? txt : "https://" + txt); } catch (e) {}
    if (!u || !/^https?:$/.test(u.protocol) || !/\./.test(u.hostname)) { if (/^[a-z][a-z0-9+.-]*:/i.test(txt)) { out.type = "autre"; p(2, "Ce code ouvre une application ou un protocole inhabituel (" + esc(txt.split(":")[0]) + "). Ne l'ouvrez que si vous savez ce que c'est.", "This code opens an app or an unusual protocol (" + esc(txt.split(":")[0]) + "). Only open it if you know what it is."); } else { p(0, "C'est un simple texte, il n'ouvre rien.", "This is plain text, it opens nothing."); } return out; }
    out.type = "lien"; out.url = u;
    var h = u.hostname.toLowerCase(), racine = domaineRacine(h), hs = sansAccents(h).replace(/[^a-z0-9.-]/g, "");
    out.domaine = racine;
    if (u.protocol === "http:") p(1, "Le lien n'est pas sécurisé (http et non https) : ce que vous tapez sur la page peut être intercepté.", "The link is not secure (http, not https): what you type on the page can be intercepted.");
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || /^\[/.test(h)) p(2, "Le lien pointe vers une adresse IP au lieu d'un nom de site : c'est très inhabituel pour un site honnête.", "The link points to an IP address instead of a website name: very unusual for an honest site.");
    if (/(^|\.)xn--/.test(h)) p(2, "Le nom du site contient des caractères spéciaux déguisés (punycode) : il peut imiter un site connu avec des lettres qui se ressemblent.", "The site name contains disguised special characters (punycode): it may imitate a known site with look-alike letters.");
    if (RACC.indexOf(racine) > -1 || RACC.indexOf(h) > -1) p(1, "C'est un lien raccourci (" + racine + ") : la vraie destination est cachée. Beaucoup de sites honnêtes en utilisent, mais vous ne savez pas où il mène vraiment.", "This is a shortened link (" + racine + "): the real destination is hidden. Many honest sites use them, but you can't tell where it really goes.");
    if (/^(r\.)?qrcodegratuit\.org$/.test(h) && /^\/r\//.test(u.pathname)) p(0, "C'est un QR code dynamique de QR Code Panda : il redirige vers le site choisi par son créateur.", "This is a QR Code Panda dynamic code: it redirects to the site chosen by its creator.");
    var tld = racine.split(".").pop(); if (TLD.indexOf(tld) > -1) p(1, "L'extension « ." + tld + " » est peu chère et très utilisée par les faux sites. Ce n'est pas une preuve, mais restez prudent.", "The \"." + tld + "\" extension is cheap and widely used by fake sites. Not proof, but be careful.");
    if (u.username || /@/.test(u.href.split("?")[0].replace(/^https?:\/\//, "").split("/")[0])) p(2, "Le lien contient un « @ » avant le nom du site : c'est une technique pour faire croire qu'on va sur un autre site.", "The link contains an \"@\" before the site name: a trick to make you think you're going to another site.");
    if (h.split(".").length > 4) p(1, "Le nom du site est très long, avec beaucoup de sous-parties : le vrai site est seulement la fin, « " + racine + " ».", "The site name is very long with many parts: the real site is only the end, \"" + racine + "\".");
    var off = /\.gouv\.fr$/.test(h) || /\.gov$/.test(h);
    MARQUES.forEach(function (m) {
      var toks = hs.split(/[.-]/); if (off || !toks.some(function (k) { return k === m[0].replace(/-/g, "") || k === m[0] || (m[0].length >= 6 && k.indexOf(m[0].replace(/-/g, "")) > -1); }) && hs.indexOf(m[0] + "-") === -1) return;
      var bon = m[1].some(function (d) { return h === d || h.slice(-(d.length + 1)) === "." + d || racine.indexOf(d) === 0; });
      if (!bon) p(2, "Le lien contient « " + m[0] + " » mais le site est « " + racine + " », qui n'est pas le site officiel (" + m[1][0] + "). C'est le signe classique d'un faux site.", "The link contains \"" + m[0] + "\" but the site is \"" + racine + "\", which is not the official site (" + m[1][0] + "). A classic sign of a fake site.");
    });
    var chemin = sansAccents(decodeURIComponent((u.pathname + u.search).replace(/%(?![0-9a-f]{2})/gi, "")));
    var mot = MOTS.filter(function (w) { return chemin.indexOf(w) > -1 || hs.indexOf(w) > -1; })[0];
    if (mot) p(1, "Le lien parle de « " + mot + " » : un QR code collé dans la rue ou reçu par courrier qui demande un paiement ou vos identifiants est souvent une arnaque. Passez plutôt par le site officiel tapé vous-même.", "The link mentions \"" + mot + "\": a QR code on the street or in the mail asking for payment or your login is often a scam. Go through the official site, typed yourself.");
    if (off) p(0, "Le site se termine par « " + (/\.gouv\.fr$/.test(h) ? ".gouv.fr" : ".gov") + " » : c'est un site officiel de l'État.", "The site ends with \"" + (/\.gov$/.test(h) ? ".gov" : ".gouv.fr") + "\": an official government site.");
    if (!out.points.length) p(0, "Aucun signe d'arnaque connu dans ce lien. Vérifiez quand même que « " + racine + " » est bien le site que vous attendiez.", "No known scam sign in this link. Still check that \"" + racine + "\" is the site you expected.");
    return out;
  }

  function afficher(r) {
    var V = [[t("Rien d'anormal détecté", "Nothing unusual found"), "ok"], [t("Prudence", "Be careful"), "att"], [t("Danger probable", "Likely dangerous"), "dgr"]][r.niveau];
    var lien = r.type === "lien" ? r.url.href : r.txt;
    var dom = r.domaine ? esc(lien).replace(esc(r.url.hostname), '<mark>' + esc(r.url.hostname) + '</mark>') : esc(lien);
    $("v-res").innerHTML = '<div class="v-verdict v-' + V[1] + '"><b>' + V[0] + '</b></div>' +
      '<p class="v-lbl">' + (r.type === "lien" ? t("Ce QR code mène vers :", "This QR code leads to:") : t("Contenu du QR code :", "QR code content:")) + '</p><p class="v-lien">' + dom + '</p>' +
      (r.domaine ? '<p class="petit">' + t("Le vrai site est la partie surlignée, juste avant le premier « / ».", "The real site is the highlighted part, just before the first \"/\".") + '</p>' : "") +
      '<ul class="v-pts">' + r.points.map(function (x) { return '<li class="n' + x.n + '">' + x.m + "</li>"; }).join("") + '</ul>' +
      '<div class="v-act">' + (r.type === "lien" ? '<a class="btn ' + (r.niveau ? "s" : "") + '" href="' + esc(lien) + '" target="_blank" rel="noopener noreferrer nofollow">' + (r.niveau === 2 ? t("Ouvrir quand même", "Open anyway") : t("Ouvrir le lien", "Open the link")) + '</a>' : "") +
      '<button type="button" class="btn s" id="v-copie">' + t("Copier", "Copy") + '</button><button type="button" class="btn s" id="v-autre">' + t("Vérifier un autre code", "Check another code") + '</button></div>';
    $("v-res").hidden = false; $("v-depart").hidden = true; if ($("v-pub")) $("v-pub").hidden = false;
    $("v-copie").onclick = function () { try { navigator.clipboard.writeText(lien); this.textContent = t("Copié", "Copied"); } catch (e) {} };
    $("v-autre").onclick = function () { $("v-res").hidden = true; if ($("v-pub")) $("v-pub").hidden = true; $("v-depart").hidden = false; $("v-err").hidden = true; };
    $("v-res").scrollIntoView({ block: "nearest", behavior: "smooth" });
    hit("verif:" + V[1] + ":" + r.type);
  }

  function lireImage(src) {
    var c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    var tailles = [1000, 1600, 700];
    for (var i = 0; i < tailles.length; i++) {
      var k = Math.min(1, tailles[i] / Math.max(src.width, src.height)); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
      g.drawImage(src, 0, 0, c.width, c.height);
      var d = g.getImageData(0, 0, c.width, c.height), r = jsQR(d.data, c.width, c.height, { inversionAttempts: "attemptBoth" });
      if (r && r.data) return r.data;
    }
    return null;
  }
  function erreur(m) { $("v-err").textContent = m; $("v-err").hidden = false; }

  $("v-fichier").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return; $("v-err").hidden = true;
    var im = new Image(); im.onload = function () { var d = lireImage(im); URL.revokeObjectURL(im.src); if (d) afficher(analyser(d)); else { erreur(t("Aucun QR code trouvé sur cette image. Recadrez sur le code ou prenez une photo plus nette.", "No QR code found in this image. Crop to the code or take a sharper photo.")); hit("verif:illisible"); } };
    im.onerror = function () { erreur(t("Image illisible.", "Unreadable image.")); };
    im.src = URL.createObjectURL(f); this.value = "";
  });

  var flux = null, boucle = 0;
  function stop() { if (flux) flux.getTracks().forEach(function (x) { x.stop(); }); flux = null; cancelAnimationFrame(boucle); $("v-cam").hidden = true; }
  $("v-scan").addEventListener("click", function () {
    $("v-err").hidden = true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return erreur(t("L'appareil photo n'est pas accessible ici. Importez plutôt une photo du QR code.", "The camera isn't available here. Upload a photo of the QR code instead."));
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }).then(function (s) {
      flux = s; var v = $("v-video"); v.srcObject = s; v.setAttribute("playsinline", ""); v.play(); $("v-cam").hidden = false;
      var c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
      (function tour() {
        if (!flux) return;
        if (v.readyState >= 2 && v.videoWidth) {
          var k = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
          g.drawImage(v, 0, 0, c.width, c.height); var d = g.getImageData(0, 0, c.width, c.height), r = jsQR(d.data, c.width, c.height, { inversionAttempts: "dontInvert" });
          if (r && r.data) { stop(); afficher(analyser(r.data)); return; }
        }
        boucle = requestAnimationFrame(tour);
      })();
    }).catch(function () { erreur(t("Accès à l'appareil photo refusé. Vous pouvez aussi importer une photo ou une capture d'écran du QR code.", "Camera access denied. You can also upload a photo or screenshot of the QR code.")); });
  });
  $("v-stop").addEventListener("click", stop);
  $("v-ok").addEventListener("click", function () { var x = $("v-txt").value.trim(); if (x) afficher(analyser(x)); });
  $("v-txt").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("v-ok").click(); } });
  window.qrAnalyser = analyser;
})();
