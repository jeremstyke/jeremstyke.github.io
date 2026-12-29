/* Vide ta tête - créateur de QR code repris de qrcodegratuit.org (QR Code Panda) : 16 types, couleurs, dégradé, logo,
   formes, légende, suivi UTM, réseaux détectés, PNG HD, SVG et copie. Tout se fait sur l'appareil. */
(function () {
  "use strict";
  var V = window.VTT, B = "qr/";
  var TYPES = [
    ["url", "Lien"], ["url", "PDF", "pdf", "Lien de ton PDF", "drive.google.com/..."], ["wifi", "Wi-Fi"], ["vcard", "Contact"],
    ["url", "Menu", "menu", "Lien de ton menu en ligne", "monresto.fr/menu"], ["url", "Avis Google", "avis", "Lien d'avis de ta fiche Google", "g.page/r/.../review"],
    ["url", "Instagram", "instagram", "Lien de ton profil Instagram", "instagram.com/ton-compte"], ["url", "Facebook", "facebook", "Lien de ta page Facebook", "facebook.com/ta-page"],
    ["url", "WhatsApp", "whatsapp", "Lien WhatsApp (wa.me + ton numéro)", "wa.me/33612345678"], ["url", "YouTube", "youtube", "Lien de ta chaîne ou vidéo", "youtube.com/@ta-chaine"],
    ["url", "Google Maps", "maps", "Lien Google Maps de l'adresse", "maps.app.goo.gl/..."], ["url", "Mariage", "mariage", "Lien de ton album, site ou liste", "monmariage.fr"],
    ["text", "Texte"], ["email", "E-mail"], ["sms", "SMS"], ["tel", "Téléphone"]
  ];
  var PRESETS = ["#12151c,#12151c,#ffffff", "#5B4BC4,#241F3A,#ffffff", "#2f45e0,#12151c,#ffffff", "#0d6e4f,#0d6e4f,#f1fbf6", "#7a1f3d,#7a1f3d,#fff6f8", "#b45309,#7c2d12,#fffbeb"];
  var LOGOS = ["facebook.svg", "instagram.svg", "linkedin.png", "pinterest.svg", "snapchat.svg", "spotify.svg", "telegram.svg", "tiktok.svg", "whatsapp.svg", "x.svg", "youtube.svg",
    "ic-lien.svg", "ic-menu.svg", "ic-avis.svg", "ic-lieu.svg", "ic-mail.svg", "ic-tel.svg", "ic-contact.svg", "ic-document.svg", "ic-photo.svg", "ic-video.svg", "ic-musique.svg", "ic-cadeau.svg", "ic-mariage.svg", "ic-coeur.svg", "ic-cafe.svg", "ic-pizza.svg", "ic-panier.svg", "ic-paiement.svg", "ic-calendrier.svg", "ic-billet.svg", "ic-maison.svg"];
  var RESEAUX = [
    [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook", "#1877f2", "#1877f2", "Suivez-nous sur Facebook"],
    [/(^|\.)instagram\.com$/, "Instagram", "#c13584", "#833ab4", "Suivez-nous sur Instagram", "#f56040"],
    [/(^|\.)(wa\.me|whatsapp\.com)$/, "WhatsApp", "#128c4a", "#075e54", "Écrivez-nous sur WhatsApp"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube", "#d40000", "#12151c", "Abonnez-vous sur YouTube"],
    [/(^|\.)tiktok\.com$/, "TikTok", "#12151c", "#e1306c", "Suivez-nous sur TikTok"],
    [/(^|\.)linkedin\.com$/, "LinkedIn", "#0a66c2", "#0a66c2", "Retrouvez-nous sur LinkedIn"],
    [/(^|\.)(x\.com|twitter\.com)$/, "X", "#12151c", "#12151c", "Suivez-nous sur X"],
    [/(^|\.)pinterest\.[a-z.]+$/, "Pinterest", "#c8001e", "#c8001e", "Suivez-nous sur Pinterest"],
    [/(^|\.)(maps\.google\.[a-z.]+|maps\.app\.goo\.gl|g\.page)$/, "Google Maps", "#1a73e8", "#d93025", "Laissez-nous un avis"],
    [/(^|\.)(open\.spotify\.com|spotify\.com)$/, "Spotify", "#12151c", "#1db954", "Écoutez-nous sur Spotify"],
    [/(^|\.)(t\.me|telegram\.me)$/, "Telegram", "#229ed9", "#229ed9", "Rejoignez-nous sur Telegram"],
    [/(^|\.)snapchat\.com$/, "Snapchat", "#12151c", "#12151c", "Ajoutez-nous sur Snapchat", null, "#fffc00"]
  ];
  var LOGO_R = { googlemaps: "ic-lieu.svg", linkedin: "linkedin.png" };

  function html() {
    var sel = function (id, opts, def) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === def ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>"; };
    var f = function (id, lab, type, ph) { return '<label class="cv-f"><span>' + lab + '</span><input id="' + id + '" type="' + (type || "text") + '" placeholder="' + (ph || "") + '" autocomplete="off"></label>'; };
    var z = function (id, lab, ph) { return '<label class="cv-f"><span>' + lab + '</span><textarea id="' + id + '" rows="3" placeholder="' + (ph || "") + '"></textarea></label>'; };
    return '<div class="qp-apercu"><div id="q-qr" class="qp-qr"></div><p id="q-leg" class="qp-leg" hidden></p><p id="q-vide" class="qp-vide">Écris quelque chose pour créer ton QR code.</p><p id="q-alerte" class="qp-alerte" hidden>Contraste faible : certains téléphones risquent de ne pas lire ce code. Garde des points foncés sur un fond clair.</p>' +
      '<div class="qp-btns" id="q-btns"><button type="button" class="btn main" id="q-png">Télécharger en PNG (HD)</button><div class="row2"><button type="button" class="btn ghost" id="q-svg">SVG (impression)</button><button type="button" class="btn ghost" id="q-cp">Copier l\'image</button></div></div></div>' +
      '<div class="qp-onglets" role="tablist">' + TYPES.map(function (t, i) { return '<button type="button" role="tab" data-qt="' + i + '" aria-selected="' + (i ? "false" : "true") + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      '<div class="cv-sec qp-champs">' +
      '<div data-qp="url">' + f("q-url", "Site ou lien", "url", "exemple.fr") + '<div id="q-res" class="qp-res" hidden><span>Lien <b id="q-resnom"></b> détecté : logo, couleurs et légende ajoutés.</span><button type="button" class="lien" id="q-resok">Retirer ce style</button></div></div>' +
      '<div data-qp="text" hidden>' + z("q-text", "Ton texte", "Écris un texte") + "</div>" +
      '<div data-qp="wifi" hidden>' + f("q-ssid", "Nom du réseau (SSID)") + '<div class="g2"><label class="cv-f"><span>Sécurité</span>' + sel("q-sec", [["WPA", "WPA / WPA2 / WPA3"], ["WEP", "WEP"], ["nopass", "Aucune"]], "WPA") + "</label>" + f("q-pass", "Mot de passe") + '</div><label class="cv-chk"><input id="q-hid" type="checkbox"> Réseau masqué</label></div>' +
      '<div data-qp="vcard" hidden><div class="g2">' + f("q-first", "Prénom") + f("q-last", "Nom") + "</div>" + f("q-org", "Entreprise") + '<div class="g2">' + f("q-tel", "Téléphone", "tel") + f("q-mail", "E-mail", "email") + "</div>" + f("q-site", "Site web", "url") + "</div>" +
      '<div data-qp="email" hidden>' + f("q-to", "Destinataire", "email") + f("q-subj", "Objet") + z("q-body", "Message") + "</div>" +
      '<div data-qp="sms" hidden>' + f("q-smsnum", "Numéro", "tel") + z("q-smsmsg", "Message") + "</div>" +
      '<div data-qp="tel" hidden>' + f("q-telnum", "Numéro", "tel") + "</div></div>" +
      '<details class="cv-sec" open><summary>Couleurs</summary><div class="qp-presets">' + PRESETS.map(function (p) { var c = p.split(","); return '<button type="button" data-qpre="' + p + '" aria-label="Couleurs ' + c[0] + '" style="background:linear-gradient(135deg,' + c[0] + " 50%," + c[2] + ' 50%)"></button>'; }).join("") + '</div>' +
      '<div class="qp-coul"><label>Points<input id="q-fg" type="color" value="#12151c"></label><label>Coins<input id="q-eye" type="color" value="#12151c"></label><label>Fond<input id="q-bg" type="color" value="#ffffff"></label><label id="q-fg2w" hidden>2e couleur<input id="q-fg2" type="color" value="#5B4BC4"></label></div>' +
      '<label class="cv-chk"><input id="q-grad" type="checkbox"> Dégradé</label><label class="cv-chk"><input id="q-transp" type="checkbox"> Fond transparent</label></details>' +
      '<details class="cv-sec"><summary>Logo au centre</summary><label class="btn ghost petit qp-file">Ajouter mon logo<input id="q-logo" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden></label><div class="qp-gal" id="q-gal">' +
      LOGOS.map(function (l) { return '<button type="button" data-ql="' + l + '" aria-pressed="false" title="' + l.replace(/^ic-/, "").replace(/\.\w+$/, "") + '"><img src="' + B + "logos/" + l + '" alt="" loading="lazy" width="36" height="36"></button>'; }).join("") + '</div><button type="button" class="lien" id="q-logox" hidden>Retirer le logo</button></details>' +
      '<details class="cv-sec"><summary>Formes</summary><div class="g3"><label class="cv-f"><span>Points</span>' + sel("q-dots", [["square", "Carrés"], ["dots", "Ronds"], ["rounded", "Arrondis"], ["extra-rounded", "Très arrondis"], ["classy", "Élégants"], ["classy-rounded", "Élégants arrondis"]], "rounded") + '</label><label class="cv-f"><span>Coins</span>' + sel("q-seye", [["square", "Carrés"], ["extra-rounded", "Arrondis"], ["dot", "Cercles"]], "extra-rounded") + '</label><label class="cv-f"><span>Centre</span>' + sel("q-seyed", [["square", "Carré"], ["dot", "Rond"]], "square") + "</label></div></details>" +
      '<details class="cv-sec"><summary>Texte sous le code</summary><label class="cv-chk"><input id="q-ton" type="checkbox"> Légende sous le code</label><input id="q-cap" class="qp-cap" maxlength="28" placeholder="Scannez-moi"></details>' +
      '<details class="cv-sec"><summary>Suivi des visites (UTM)</summary><label class="cv-chk"><input id="q-uon" type="checkbox"> Suivre les visites dans tes statistiques</label><div id="q-ubox" hidden>' + f("q-ucamp", "Nom de la campagne", "text", "ex. flyer-noel") + '<div class="g2">' + f("q-usrc", "Source", "text", "qrcode") + f("q-umed", "Support", "text", "qr") + '</div><p class="ap" id="q-uprev" style="word-break:break-all"></p></div></details>';
  }

  var pret = false, type = "url", logo = null, logoAuto = null, styleAuto = null, styleRetire = null, detecte = null, qr = null, jeton = 0;
  function $(id) { return document.getElementById(id); }
  function v(id) { var e = $(id); return e ? e.value.trim() : ""; }
  function eq(s) { return String(s).replace(/([\\;,:"])/g, "\\$1"); }
  function contenu() {
    switch (type) {
      case "url": var u = v("q-url"); if (!u) return ""; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
        if ($("q-uon").checked) {
          var tags = [["utm_source", v("q-usrc") || "qrcode"], ["utm_medium", v("q-umed") || "qr"], ["utm_campaign", v("q-ucamp")]].filter(function (t) { return t[1]; })
            .map(function (t) { return t[0] + "=" + encodeURIComponent(t[1].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-")); }).join("&");
          var h = u.indexOf("#"), hash = h > -1 ? u.slice(h) : ""; if (h > -1) u = u.slice(0, h);
          u = u + (u.indexOf("?") > -1 ? "&" : "?") + tags + hash;
        }
        return u;
      case "text": return v("q-text");
      case "wifi": if (!v("q-ssid")) return ""; var sec = v("q-sec");
        return "WIFI:T:" + sec + ";S:" + eq(v("q-ssid")) + ";" + (sec === "nopass" ? "" : "P:" + eq(v("q-pass")) + ";") + ($("q-hid").checked ? "H:true;" : "") + ";";
      case "vcard": if (!v("q-first") && !v("q-last") && !v("q-tel") && !v("q-mail")) return "";
        var c = ["BEGIN:VCARD", "VERSION:3.0", "N:" + v("q-last") + ";" + v("q-first") + ";;;", "FN:" + (v("q-first") + " " + v("q-last")).trim()];
        if (v("q-org")) c.push("ORG:" + v("q-org")); if (v("q-tel")) c.push("TEL:" + v("q-tel")); if (v("q-mail")) c.push("EMAIL:" + v("q-mail")); if (v("q-site")) c.push("URL:" + v("q-site"));
        c.push("END:VCARD"); return c.join("\n");
      case "email": if (!v("q-to")) return ""; var q = []; if (v("q-subj")) q.push("subject=" + encodeURIComponent(v("q-subj"))); if (v("q-body")) q.push("body=" + encodeURIComponent(v("q-body")));
        return "mailto:" + v("q-to") + (q.length ? "?" + q.join("&") : "");
      case "sms": return v("q-smsnum") ? "SMSTO:" + v("q-smsnum") + ":" + v("q-smsmsg") : "";
      case "tel": return v("q-telnum") ? "tel:" + v("q-telnum").replace(/\s/g, "") : "";
    }
    return "";
  }
  function lum(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return 1; var n = parseInt(m[1], 16), r = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]; }
  function options(size) {
    var fg = $("q-fg").value, grad = $("q-grad").checked, fg2 = $("q-fg2").value, eye = $("q-eye").value;
    var dots = { type: $("q-dots").value, color: fg };
    if (grad) dots.gradient = { type: "linear", rotation: Math.PI / 4, colorStops: [{ offset: 0, color: fg }, { offset: 1, color: fg2 }] };
    return { width: size, height: size, type: "canvas", margin: Math.round(size * 0.04), data: contenu() || "https://jdjweb.app/videtatete/", image: logo || undefined,
      qrOptions: { errorCorrectionLevel: logo ? "H" : "M" }, imageOptions: { crossOrigin: "anonymous", margin: Math.round(size * 0.01), imageSize: 0.36, hideBackgroundDots: true },
      dotsOptions: dots, backgroundOptions: { color: $("q-transp").checked ? "transparent" : $("q-bg").value },
      cornersSquareOptions: grad ? { type: $("q-seye").value, color: eye, gradient: { type: "radial", colorStops: [{ offset: 0, color: fg2 }, { offset: 1, color: eye }] } } : { type: $("q-seye").value, color: eye },
      cornersDotOptions: grad ? { type: $("q-seyed").value, color: fg, gradient: { type: "radial", colorStops: [{ offset: 0, color: fg }, { offset: 1, color: fg2 }] } } : { type: $("q-seyed").value, color: eye } };
  }
  function maj() {
    if (!qr) return;
    var c = contenu();
    $("q-vide").hidden = !!c; $("q-qr").classList.toggle("flou", !c);
    qr.update(options(300));
    var a = lum($("q-bg").value), b = lum($("q-fg").value), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    $("q-alerte").hidden = !(ratio < 3 || b > a) || $("q-transp").checked;
    $("q-leg").textContent = $("q-ton").checked ? (v("q-cap") || "Scannez-moi") : ""; $("q-leg").hidden = !$("q-ton").checked; $("q-leg").style.color = $("q-eye").value;
    $("q-btns").classList.toggle("off", !c);
    $("q-uprev").textContent = type === "url" && $("q-uon").checked && c ? c : "";
  }
  function marquer(f) { document.querySelectorAll("#q-gal button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.ql === f ? "true" : "false"); }); }
  function choisirLogo(f, auto) {
    logoAuto = auto || null; var j = ++jeton;
    fetch(B + "logos/" + f).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (bl) {
      var rd = new FileReader(); rd.onload = function () { if (j !== jeton) return; logo = rd.result; $("q-logox").hidden = false; marquer(f); maj(); }; rd.readAsDataURL(bl);
    }).catch(function () {});
  }
  function styleDefaut() {
    $("q-fg").value = "#12151c"; $("q-eye").value = "#12151c"; $("q-bg").value = "#ffffff"; $("q-grad").checked = false; $("q-fg2w").hidden = true; $("q-ton").checked = false; $("q-cap").value = "";
    if (logoAuto) { logo = null; logoAuto = null; jeton++; marquer(null); $("q-logox").hidden = true; }
    maj();
  }
  function appliquer(r) {
    $("q-fg").value = r[2]; $("q-eye").value = r[3]; $("q-bg").value = r[6] || "#ffffff";
    $("q-grad").checked = !!r[5]; if (r[5]) $("q-fg2").value = r[5]; $("q-fg2w").hidden = !r[5];
    $("q-ton").checked = true; $("q-cap").value = r[4]; styleAuto = r[1]; maj();
    if (!logo || logoAuto) { var k = r[1].toLowerCase().replace(/[^a-z]/g, ""); choisirLogo(LOGO_R[k] || LOGOS.filter(function (x) { return x.replace(/\.\w+$/, "") === k; })[0] || k + ".svg", r[1]); }
  }
  function detecter() {
    var r = null;
    if (type === "url") { try { var h = new URL(contenu()).hostname.replace(/^www\./, ""); RESEAUX.forEach(function (x) { if (!r && x[0].test(h)) r = x; }); } catch (e) {} }
    detecte = r; if (r) $("q-resnom").textContent = r[1];
    if (r && styleAuto !== r[1] && styleRetire !== r[1]) appliquer(r);
    else if (!r && styleAuto) { styleAuto = null; styleRetire = null; styleDefaut(); }
    $("q-res").hidden = !r; $("q-resok").textContent = styleAuto ? "Retirer ce style" : "Remettre le style";
  }
  function legende() { return $("q-ton").checked ? (v("q-cap") || "Scannez-moi") : ""; }
  function png(cb, taille) {
    var size = taille || 1024, cap = legende(), h = cap ? Math.round(size * 0.16) : 0;
    new QRCodeStyling(options(size)).getRawData("png").then(function (blob) {
      var img = new Image(); img.onload = function () {
        var cv = document.createElement("canvas"); cv.width = size; cv.height = size + h; var g = cv.getContext("2d");
        g.fillStyle = $("q-transp").checked ? "rgba(0,0,0,0)" : $("q-bg").value; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, size, size);
        if (cap) { g.fillStyle = $("q-eye").value; g.font = "700 " + Math.round(size * 0.075) + "px system-ui, -apple-system, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(cap, size / 2, size + h / 2 - size * 0.01, size * 0.92); }
        cv.toBlob(cb, "image/png");
      }; img.src = URL.createObjectURL(blob);
    });
  }
  function enregistrer(blob, ext) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "qr-code-" + type + "." + ext; document.body.appendChild(a); a.click(); a.remove(); }

  var lib;
  function charge() { if (window.QRCodeStyling) return Promise.resolve(); if (!lib) lib = new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = B + "qr-code-styling.js"; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); return lib; }
  function init(pre) {
    var z = $("qpZone"); if (!z) return;
    if (!pret) {
      z.innerHTML = html(); pret = true;
      z.addEventListener("input", function (e) { if (e.target.id === "q-url") detecter(); maj(); });
      z.addEventListener("change", function (e) {
        var t = e.target;
        if (t.id === "q-uon") $("q-ubox").hidden = !t.checked;
        if (t.id === "q-grad") $("q-fg2w").hidden = !t.checked;
        if (t.id === "q-sec") $("q-pass").closest("label").hidden = t.value === "nopass";
        if (t.id === "q-logo" && t.files && t.files[0]) { var f = t.files[0]; if (f.size > 5e6) { V.toast("Image trop lourde (5 Mo maximum)."); t.value = ""; return; } var r = new FileReader(); r.onload = function () { logo = r.result; logoAuto = null; jeton++; marquer(null); $("q-logox").hidden = false; maj(); }; r.readAsDataURL(f); }
        maj();
      });
      z.addEventListener("click", function (e) {
        var b;
        if ((b = e.target.closest("[data-qt]"))) {
          var t = TYPES[+b.dataset.qt]; type = t[0];
          z.querySelectorAll("[data-qt]").forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
          z.querySelectorAll("[data-qp]").forEach(function (p) { p.hidden = p.dataset.qp !== type; });
          if (type === "url") { var lab = $("q-url").closest("label").querySelector("span"); lab.textContent = t[3] || "Site ou lien"; $("q-url").placeholder = t[4] || "exemple.fr"; }
          detecter(); maj(); return;
        }
        if ((b = e.target.closest("[data-qpre]"))) { var p = b.dataset.qpre.split(","); $("q-fg").value = p[0]; $("q-eye").value = p[1]; $("q-bg").value = p[2]; $("q-grad").checked = false; $("q-fg2w").hidden = true; maj(); return; }
        if ((b = e.target.closest("[data-ql]"))) { if (b.getAttribute("aria-pressed") === "true") $("q-logox").click(); else choisirLogo(b.dataset.ql); return; }
        if (e.target.id === "q-logox") { logo = null; logoAuto = null; jeton++; $("q-logo").value = ""; e.target.hidden = true; marquer(null); maj(); return; }
        if (e.target.id === "q-resok") { var r = detecte; if (!r) return; if (styleAuto) { styleRetire = r[1]; styleAuto = null; styleDefaut(); } else { styleRetire = null; appliquer(r); } detecter(); return; }
        if (!contenu()) return;
        if (e.target.id === "q-png") png(function (bl) { enregistrer(bl, "png"); });
        if (e.target.id === "q-svg") {
          var o = options(1024); o.type = "svg";
          new QRCodeStyling(o).getRawData("svg").then(function (bl) { return bl.text(); }).then(function (svg) {
            var cap = legende();
            if (cap) { var inner = svg.replace(/^[\s\S]*?<svg/, '<svg x="0" y="0"'), t = cap.replace(/[<>&"]/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]; });
              svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1188" viewBox="0 0 1024 1188">' + ($("q-transp").checked ? "" : '<rect width="1024" height="1188" fill="' + $("q-bg").value + '"/>') + inner + '<text x="512" y="1112" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="77" fill="' + $("q-eye").value + '">' + t + "</text></svg>"; }
            enregistrer(new Blob([svg], { type: "image/svg+xml" }), "svg");
          });
        }
        if (e.target.id === "q-cp") {
          var bt = e.target;
          if (!(navigator.clipboard && window.ClipboardItem)) { V.toast("Copie non disponible ici : télécharge l'image."); return; }
          png(function (bl) { navigator.clipboard.write([new ClipboardItem({ "image/png": bl })]).then(function () { bt.textContent = "Image copiée"; setTimeout(function () { bt.textContent = "Copier l'image"; }, 1600); }).catch(function () { V.toast("Copie impossible : télécharge l'image."); }); });
        }
      });
    }
    charge().then(function () {
      if (!qr) { qr = new QRCodeStyling(options(300)); qr.append($("q-qr")); }
      if (pre) {
        var u = /^(https?:\/\/|www\.)|^[a-z0-9-]+\.[a-z]{2,}(\/|$)/i.test(pre);
        var i = u ? 0 : 12; $("qpZone").querySelector('[data-qt="' + i + '"]').click();
        $(u ? "q-url" : "q-text").value = pre; detecter();
      }
      maj();
    }).catch(function () { V.toast("Le créateur de QR code n'a pas pu se charger. Vérifie ta connexion."); });
  }
  var attente = "";
  V.qrOuvrir = function (pre) { attente = pre || ""; V.go("qr"); };
  V.qrVue = function () { var p = attente; attente = ""; init(p); };
  V.qrCarte = function (param) { return '<div class="outil"><p class="ot">Créateur de QR code</p><p class="ap">16 types (lien, Wi-Fi, contact, menu, avis Google, réseaux...), couleurs, dégradé, logo, formes, légende, PNG HD et SVG.</p><button type="button" class="btn main" data-qr-ouvrir="' + String(param || "").replace(/"/g, "&quot;") + '">Ouvrir le créateur de QR code</button></div>'; };
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-qr-ouvrir]"); if (b) V.qrOuvrir(b.dataset.qrOuvrir); });
  if (location.hash === "#qr" && V.go) V.go("qr");
})();
