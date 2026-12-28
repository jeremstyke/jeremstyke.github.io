/* QR Forever : tout se passe dans le navigateur. Rien n'est envoyé à un serveur. */
(function () {
  "use strict";
  var L = window.QR_UI ? "en" : (document.documentElement.lang === "fr" ? "fr" : "en"); // interface traduite (i18n.js) : messages en anglais
  var T = {
    fr: { scan: "Scannez-moi", low: "Contraste faible : certains téléphones risquent de ne pas lire ce code. Gardez des points foncés sur fond clair.",
      empty: "Écrivez quelque chose pour créer votre QR code.", copied: "Image copiée", logoBig: "Image trop lourde (5 Mo maximum).", file: "qr-code" },
    en: { scan: "Scan me", low: "Low contrast: some phones may not read this code. Keep dark dots on a light background.",
      empty: "Type something to create your QR code.", copied: "Image copied", logoBig: "Image too large (5 MB max).", file: "qr-code" }
  }[L];
  function $(id) { return document.getElementById(id); }
  function v(id) { var e = $(id); return e ? e.value.trim() : ""; }
  function esc(s) { return String(s).replace(/([\\;,:"])/g, "\\$1"); }

  var type = "url", logo = null, art = null, artData = null;

  function contenu() {
    switch (type) {
      case "url": var u = v("f-url"); if (!u) return ""; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
        if ($("u-on").checked) {
          var tags = [["utm_source", v("u-src") || "qrcode"], ["utm_medium", v("u-med") || "qr"], ["utm_campaign", v("u-camp")]]
            .filter(function (t) { return t[1]; }).map(function (t) { return t[0] + "=" + encodeURIComponent(t[1].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-")); }).join("&");
          var h = u.indexOf("#"), hash = h > -1 ? u.slice(h) : ""; if (h > -1) u = u.slice(0, h);
          u = u + (u.indexOf("?") > -1 ? "&" : "?") + tags + hash;
        }
        return u;
      case "text": return v("f-text");
      case "wifi": if (!v("f-ssid")) return "";
        var sec = v("f-sec");
        return "WIFI:T:" + sec + ";S:" + esc(v("f-ssid")) + ";" + (sec === "nopass" ? "" : "P:" + esc(v("f-pass")) + ";") + ($("f-hidden").checked ? "H:true;" : "") + ";";
      case "vcard": if (!v("f-first") && !v("f-last") && !v("f-tel") && !v("f-mail")) return "";
        var c = ["BEGIN:VCARD", "VERSION:3.0", "N:" + v("f-last") + ";" + v("f-first") + ";;;", "FN:" + (v("f-first") + " " + v("f-last")).trim()];
        if (v("f-org")) c.push("ORG:" + v("f-org"));
        if (v("f-tel")) c.push("TEL:" + v("f-tel"));
        if (v("f-mail")) c.push("EMAIL:" + v("f-mail"));
        if (v("f-site")) c.push("URL:" + v("f-site"));
        c.push("END:VCARD"); return c.join("\n");
      case "email": if (!v("f-to")) return "";
        var q = []; if (v("f-subj")) q.push("subject=" + encodeURIComponent(v("f-subj"))); if (v("f-body")) q.push("body=" + encodeURIComponent(v("f-body")));
        return "mailto:" + v("f-to") + (q.length ? "?" + q.join("&") : "");
      case "sms": if (!v("f-smsnum")) return ""; return "SMSTO:" + v("f-smsnum") + ":" + v("f-smsmsg");
      case "tel": return v("f-telnum") ? "tel:" + v("f-telnum").replace(/\s/g, "") : "";
    }
    return "";
  }

  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return 1;
    var n = parseInt(m[1], 16), rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function options(size) {
    var fg = $("c-fg").value, bg = $("c-bg").value, grad = $("c-grad").checked, fg2 = $("c-fg2").value;
    var dots = { type: $("s-dots").value, color: fg };
    if (grad) dots.gradient = { type: "linear", rotation: Math.PI / 4, colorStops: [{ offset: 0, color: fg }, { offset: 1, color: fg2 }] };
    return {
      width: size, height: size, type: "canvas", margin: Math.round(size * 0.04),
      data: contenu() || (location.origin + (location.pathname.replace(/^\/jdjweb\/qrcodepanda(?=\/)/, '') || '/')),
      image: logo || undefined,
      qrOptions: { errorCorrectionLevel: logo ? "H" : "M" },
      imageOptions: { crossOrigin: "anonymous", margin: Math.round(size * 0.01), imageSize: 0.36, hideBackgroundDots: true },
      dotsOptions: dots,
      backgroundOptions: { color: $("c-transp").checked ? "transparent" : bg },
      cornersSquareOptions: grad ? { type: $("s-eye").value, color: $("c-eye").value, gradient: { type: "radial", colorStops: [{ offset: 0, color: fg2 }, { offset: 1, color: $("c-eye").value }] } } : { type: $("s-eye").value, color: $("c-eye").value },
      cornersDotOptions: grad ? { type: $("s-eyedot").value, color: fg, gradient: { type: "radial", colorStops: [{ offset: 0, color: fg }, { offset: 1, color: fg2 }] } } : { type: $("s-eyedot").value, color: $("c-eye").value }
    };
  }

  $("alerte").textContent = T.low;
  var qr = new QRCodeStyling(options(300));
  qr.append($("qr"));

  function montrerArt() {
    var im = $("qr").querySelector(".art-img"), cv = $("qr").querySelector("canvas");
    if (art) {
      if (!im) { im = document.createElement("img"); im.className = "art-img"; im.alt = L === "fr" ? "QR code sur votre photo" : "QR code on your photo"; $("qr").appendChild(im); }
      im.src = art; if (cv) cv.style.display = "none";
    } else { if (im) im.remove(); if (cv) cv.style.display = ""; }
    document.body.classList.toggle("mode-art", !!art);
  }
  function maj() {
    var c = contenu();
    if (art && c !== artData) { art = null; artData = null; }
    var sl = $("sec-logo"); if (sl) { sl.classList.toggle("logo-off", !!art); var li = $("logo"); if (li) li.disabled = !!art; }
    $("vide").hidden = !!c;
    $("qr").classList.toggle("flou", !c);
    qr.update(options(300));
    var ratio = (Math.max(lum($("c-bg").value), lum($("c-fg").value)) + 0.05) / (Math.min(lum($("c-bg").value), lum($("c-fg").value)) + 0.05);
    var inverse = lum($("c-fg").value) > lum($("c-bg").value);
    $("alerte").hidden = !(ratio < 3 || inverse) || $("c-transp").checked;
    var cap = v("t-cap");
    $("legende").textContent = $("t-on").checked ? (cap || T.scan) : "";
    $("legende").hidden = !$("t-on").checked;
    $("legende").style.color = $("c-eye").value;
    $("btns").classList.toggle("off", !c);
    $("u-prev").textContent = (type === "url" && $("u-on").checked && c) ? c : "";
    montrerArt();
  }

  // Onglets de type
  [].forEach.call(document.querySelectorAll("[data-type]"), function (b) {
    b.addEventListener("click", function (e) {
      type = b.dataset.type;
      [].forEach.call(document.querySelectorAll("[data-type]"), function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      [].forEach.call(document.querySelectorAll("[data-panel]"), function (p) { p.hidden = p.dataset.panel !== type; });
      if (type === "url") {
        var lab = document.querySelector('label[for="f-url"]');
        if (!lab.dataset.def) { lab.dataset.def = lab.textContent; $("f-url").dataset.def = $("f-url").placeholder; }
        lab.textContent = b.dataset.lab || lab.dataset.def;
        $("f-url").placeholder = b.dataset.ph || $("f-url").dataset.def;
        $("u-aide").hidden = !b.dataset.aide; if (b.dataset.aide) $("u-aide-a").href = b.dataset.aide;
        if (b.dataset.u && window.qrHit) qrHit("etape", "usage:" + b.dataset.u);
      }
      maj();
      var f = document.querySelector('[data-panel="' + type + '"] input, [data-panel="' + type + '"] textarea'); if (f && e && e.isTrusted) f.focus();
    });
  });
  document.addEventListener("input", maj);
  document.addEventListener("change", maj);
  $("u-on").addEventListener("change", function () { $("u-box").hidden = !this.checked; });
  $("c-grad").addEventListener("change", function () { $("c-fg2").parentNode.parentNode.hidden = !this.checked; });
  $("f-sec").addEventListener("change", function () { $("f-pass").parentNode.hidden = this.value === "nopass"; });


  // Détection du type de lien : propose les couleurs de la plateforme et une légende (sans logo de marque)
  var RESEAUX = [
    [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook", "#1877f2", "#1877f2", "Suivez-nous sur Facebook", "Follow us on Facebook"],
    [/(^|\.)instagram\.com$/, "Instagram", "#c13584", "#833ab4", "Suivez-nous sur Instagram", "Follow us on Instagram", "#f56040"],
    [/(^|\.)(wa\.me|whatsapp\.com)$/, "WhatsApp", "#128c4a", "#075e54", "Écrivez-nous sur WhatsApp", "Message us on WhatsApp"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube", "#d40000", "#12151c", "Abonnez-vous sur YouTube", "Subscribe on YouTube"],
    [/(^|\.)tiktok\.com$/, "TikTok", "#12151c", "#e1306c", "Suivez-nous sur TikTok", "Follow us on TikTok"],
    [/(^|\.)linkedin\.com$/, "LinkedIn", "#0a66c2", "#0a66c2", "Retrouvez-nous sur LinkedIn", "Find us on LinkedIn"],
    [/(^|\.)(x\.com|twitter\.com)$/, "X", "#12151c", "#12151c", "Suivez-nous sur X", "Follow us on X"],
    [/(^|\.)pinterest\.[a-z.]+$/, "Pinterest", "#c8001e", "#c8001e", "Suivez-nous sur Pinterest", "Follow us on Pinterest"],
    [/(^|\.)(maps\.google\.[a-z.]+|maps\.app\.goo\.gl|g\.page)$/, "Google Maps", "#1a73e8", "#d93025", "Laissez-nous un avis", "Leave us a review"],
    [/(^|\.)(open\.spotify\.com|spotify\.com)$/, "Spotify", "#12151c", "#1db954", "Écoutez-nous sur Spotify", "Listen on Spotify"],
    [/(^|\.)(t\.me|telegram\.me)$/, "Telegram", "#229ed9", "#229ed9", "Rejoignez-nous sur Telegram", "Join us on Telegram"],
    [/(^|\.)snapchat\.com$/, "Snapchat", "#12151c", "#12151c", "Ajoutez-nous sur Snapchat", "Add us on Snapchat", null, "#fffc00"]
  ];
  // Lien d'un réseau détecté : logo, couleurs et légende appliqués tout seuls ; un bouton les retire
  var detecte = null, logoAuto = null, styleAuto = null, styleRetire = null;
  function styleDefaut() {
    $("c-fg").value = "#12151c"; $("c-eye").value = "#12151c"; $("c-bg").value = "#ffffff";
    $("c-grad").checked = false; $("c-fg2").parentNode.parentNode.hidden = true;
    $("t-on").checked = false; $("t-cap").value = "";
    if (logoAuto) { logo = null; logoAuto = null; choisirLogo.n = (choisirLogo.n || 0) + 1; marquer(null); $("logo-x").hidden = true; }
    maj();
  }
  function appliquer(r) {
    $("c-fg").value = r[2]; $("c-eye").value = r[3]; $("c-bg").value = r[9] || "#ffffff";
    $("c-grad").checked = !!r[6]; if (r[6]) $("c-fg2").value = r[6]; $("c-fg2").parentNode.parentNode.hidden = !r[6];
    $("t-on").checked = true; $("t-cap").value = L === "fr" ? r[4] : r[5];
    styleAuto = r[1]; maj();
    if (!logo || logoAuto) logoReseau(r[1], true);
    try { window.qrHit && window.qrHit("etape", "style:" + r[1]); } catch (e) {}
  }
  function detecter() {
    var r = null;
    if (type === "url") { try { var h = new URL(contenu()).hostname.replace(/^www\./, ""); RESEAUX.forEach(function (x) { if (!r && x[0].test(h)) r = x; }); } catch (e) {} }
    detecte = r;
    if (r) $("reseau-nom").textContent = r[1];
    if (r && styleAuto !== r[1] && styleRetire !== r[1]) appliquer(r);
    else if (!r && styleAuto) { styleAuto = null; styleRetire = null; styleDefaut(); }
    $("reseau").hidden = !r;
    $("reseau-ok").textContent = styleAuto ? (L === "fr" ? "Retirer ce style" : "Remove this style") : (L === "fr" ? "Remettre le style" : "Apply the style");
  }
  $("reseau-ok").addEventListener("click", function () {
    var r = detecte; if (!r) return;
    if (styleAuto) { styleRetire = r[1]; styleAuto = null; styleDefaut(); }
    else { styleRetire = null; appliquer(r); }
    detecter();
  });
  document.addEventListener("input", function (e) { if (e.target && e.target.id === "f-url") detecter(); });

  // Préréglages de couleurs
  [].forEach.call(document.querySelectorAll("[data-preset]"), function (b) {
    b.addEventListener("click", function () {
      var p = b.dataset.preset.split(","); $("c-fg").value = p[0]; $("c-eye").value = p[1]; $("c-bg").value = p[2]; $("c-grad").checked = false; $("c-fg2").parentNode.parentNode.hidden = true; maj();
    });
  });

  // Logo : lu en local, jamais envoyé
  $("logo").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    if (f.size > 5e6) { alert(T.logoBig); this.value = ""; return; }
    var r = new FileReader(); r.onload = function () { logo = r.result; logoAuto = null; $("logo-x").hidden = false; maj(); }; r.readAsDataURL(f);
  });
  $("logo-x").addEventListener("click", function () { logo = null; logoAuto = null; $("logo").value = ""; this.hidden = true; marquer(null); maj(); });

  // Galerie : toutes les images du dossier /logos/ (liste dans /logos/index.json), un clic les place au centre
  var GAL = [];
  function marquer(f) { [].forEach.call(document.querySelectorAll("#galerie button"), function (b) { b.setAttribute("aria-pressed", b.dataset.f === f ? "true" : "false"); }); }
  function choisirLogo(f, auto) {
    logoAuto = auto || null; var jeton = (choisirLogo.n = (choisirLogo.n || 0) + 1);
    fetch("/jdjweb/qrcodepanda/logos/" + f).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (bl) {
      var rd = new FileReader(); rd.onload = function () { if (jeton !== choisirLogo.n || (auto && logoAuto !== auto)) return; logo = rd.result; $("logo").value = ""; $("logo-x").hidden = false; marquer(f); maj(); }; rd.readAsDataURL(bl);
    }).catch(function () {});
    try { window.qrHit && window.qrHit("etape", "logo:" + f); } catch (e) {}
  }
  var gal = $("galerie");
  if (gal) fetch("/jdjweb/qrcodepanda/logos/index.json").then(function (r) { return r.json(); }).then(function (l) {
    GAL = l;
    // Galerie : seulement les logos des réseaux sociaux (les icônes ic-* restent utilisables en interne)
    gal.innerHTML = l.filter(function (f) { return !/^ic-/.test(f); }).map(function (f) { var n = f.replace(/^ic-/, "").replace(/\.\w+$/, ""); return '<button type="button" data-f="' + f + '" aria-pressed="false" title="' + n + '"><img src="/jdjweb/qrcodepanda/logos/' + f + '" alt="' + n + '" loading="lazy" width="40" height="40"></button>'; }).join("");
    [].forEach.call(gal.querySelectorAll("button"), function (b) { b.addEventListener("click", function () { if (b.getAttribute("aria-pressed") === "true") { $("logo-x").click(); } else choisirLogo(b.dataset.f); }); });
  }).catch(function () {});
  var LOGO_R = { googlemaps: "ic-lieu.svg", linkedin: "linkedin.png" };
  function logoReseau(nom, auto) {
    var k = nom.toLowerCase().replace(/[^a-z]/g, "");
    var f = LOGO_R[k] || GAL.filter(function (x) { return x.replace(/\.\w+$/, "").toLowerCase().replace(/[^a-z]/g, "") === k; })[0] || (k + ".svg");
    choisirLogo(f, auto ? nom : null);
  }

  // Téléchargements, avec la légende sous le code si elle est activée
  function mesure(action) {
    var o = [type];
    if (logo) o.push("logo");
    if ($("t-on").checked) o.push("legende");
    if ($("c-grad").checked) o.push("degrade");
    if (type === "url" && $("u-on").checked) o.push("utm");
    if (detecte) o.push("reseau:" + detecte[1]);
    try { window.qrHit && window.qrHit("qr", action + "|" + o.join("|")); } catch (e) {}
    try { var cle = type + "|" + (contenu() || ""); if (!dejaCompte[cle]) { dejaCompte[cle] = 1; window.qrCompter && window.qrCompter(1); } } catch (e) {}
  }
  var dejaCompte = {};
  function nom() { return T.file + "-" + type; }
  function legende() { return $("t-on").checked ? (v("t-cap") || T.scan) : ""; }
  function png(cb, taille) {
    var size = taille || 1024, cap = legende(), h = cap ? Math.round(size * 0.16) : 0;
    var q = new QRCodeStyling(options(size));
    (art ? fetch(art).then(function (r) { return r.blob(); }) : q.getRawData("png")).then(function (blob) {
      var img = new Image(); img.onload = function () {
        var cv = document.createElement("canvas"); cv.width = size; cv.height = size + h; var g = cv.getContext("2d");
        g.fillStyle = $("c-transp").checked ? "rgba(0,0,0,0)" : $("c-bg").value; g.fillRect(0, 0, cv.width, cv.height);
        g.drawImage(img, 0, 0, size, size);
        if (cap) { g.fillStyle = $("c-eye").value; g.font = "700 " + Math.round(size * 0.075) + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(cap, size / 2, size + h / 2 - size * 0.01, size * 0.92); }
        cv.toBlob(cb, "image/png");
      }; img.src = URL.createObjectURL(blob);
    });
  }
  function save(blob, ext) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom() + "." + ext; document.body.appendChild(a); a.click(); a.remove(); }
  // Après un téléchargement : idées pour imprimer et afficher le code (liens Amazon), jamais avant
  function apresDl() {
    var a = document.querySelector(".promo-amz"); if (!a || !a.hidden) return;
    setTimeout(function () { a.hidden = false; a.classList.add("amz-in"); try { window.qrHit && window.qrHit("etape", "amz:vu"); } catch (e) {} }, 700);
  }
  // Après un téléchargement d'un QR code classique vers un lien : proposer la version modifiable (compte gratuit), une fois par session
  function pousseDyn() {
    var a = $("dyn-pousse"); if (!a || !a.hidden || type !== "url") return;
    var u = v("f-url"); if (!u || /\/r\/[a-z0-9]{6}$/.test(u)) return;
    try { if (sessionStorage.getItem("qrc_pd")) return; sessionStorage.setItem("qrc_pd", "1"); } catch (e) {}
    var l = $("dyn-pousse-a"); l.href = l.getAttribute("href").split("?")[0] + "?dest=" + encodeURIComponent(u) + "#creer";
    l.addEventListener("click", function () { try { window.qrHit && window.qrHit("etape", "dyn:pousse-clic"); } catch (e) {} });
    setTimeout(function () { a.hidden = false; try { window.qrHit && window.qrHit("etape", "dyn:pousse-vu"); } catch (e) {} }, 400);
  }
  ["dl-png", "dl-svg", "cp-png"].forEach(function (id) { var b = $(id); if (b) b.addEventListener("click", function () { if (contenu()) { apresDl(); if (!art) pousseDyn(); } }); });
  $("dl-png").addEventListener("click", function () { if (contenu()) { mesure("png"); png(function (b) { save(b, "png"); }); } });
  $("dl-svg").addEventListener("click", function () {
    if (!contenu()) return;
    if (art) { mesure("png-art"); png(function (b) { save(b, "png"); }); return; }
    mesure("svg");
    var o = options(1024); o.type = "svg";
    new QRCodeStyling(o).getRawData("svg").then(function (blob) { return blob.text(); }).then(function (svg) {
      var cap = legende();
      if (cap) {
        var inner = svg.replace(/^[\s\S]*?<svg/, "<svg x=\"0\" y=\"0\"");
        var t = cap.replace(/[<>&"]/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]; });
        svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1188" viewBox="0 0 1024 1188">' +
          ($("c-transp").checked ? "" : '<rect width="1024" height="1188" fill="' + $("c-bg").value + '"/>') + inner +
          '<text x="512" y="1112" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-weight="700" font-size="77" fill="' + $("c-eye").value + '">' + t + "</text></svg>";
      }
      save(new Blob([svg], { type: "image/svg+xml" }), "svg");
    });
  });
  if (navigator.clipboard && window.ClipboardItem) {
    $("cp-png").hidden = false;
    $("cp-png").addEventListener("click", function () {
      var b = this; if (!contenu()) return; mesure("copie");
      png(function (blob) { navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(function () { var t = b.textContent; b.textContent = T.copied; setTimeout(function () { b.textContent = t; }, 1600); }).catch(function () {}); });
    });
  }
  // Code à intégrer : image PNG incluse dans le code (rien à héberger), cliquable vers le lien
  function codeInt() {
    var c = contenu(); if (!c) { $("emb-code").value = ""; return; }
    $("emb-code").value = ""; $("emb-code").placeholder = L === "fr" ? "Préparation du code..." : "Preparing the code...";
    png(function (blob) {
      var rd = new FileReader(); rd.onload = function () {
        var e = function (x) { return x.replace(/[&<>"]/g, function (k) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[k]; }); };
        var img = '<img src="' + rd.result + '" alt="QR code' + (type === "url" ? " : " + e(c) : "") + '" width="200" style="display:block;max-width:100%;height:auto;border:0">';
        var h = type === "url" ? '<a href="' + e(c) + '" target="_blank" rel="noopener">' + img + "</a>" : img;
        if ($("emb-credit").checked) h += L === "fr" ? '\n<p style="margin:4px 0 0;font:12px/1.4 sans-serif">QR code créé avec <a href="https://jeremstyke.github.io/jdjweb/qrcodepanda/">QR Code Panda</a></p>' : '\n<p style="margin:4px 0 0;font:12px/1.4 sans-serif">QR code made with <a href="https://jeremstyke.github.io/jdjweb/qrcodepanda/en/">QR Code Panda</a></p>';
        $("emb-code").value = '<div class="qr-code" style="display:inline-block;text-align:center">' + h + "</div>";
      }; rd.readAsDataURL(blob);
    }, 400);
  }
  $("emb").addEventListener("click", function () {
    if (!contenu()) return;
    var o = $("emb-box").hidden; $("emb-box").hidden = !o; this.setAttribute("aria-expanded", o ? "true" : "false");
    if (o) { mesure("integrer"); codeInt(); }
  });
  $("emb-credit").addEventListener("change", codeInt);
  $("emb-cp").addEventListener("click", function () {
    var b = this, ta = $("emb-code"); if (!ta.value) return;
    var ok = function () { var x = b.textContent; b.textContent = L === "fr" ? "Code copié" : "Code copied"; setTimeout(function () { b.textContent = x; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(ok).catch(function () { ta.select(); });
    else { ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} }
    try { window.qrHit && window.qrHit("etape", "integrer:copie"); } catch (e) {}
  });
  document.addEventListener("input", function () { if (!$("emb-box").hidden) { clearTimeout(codeInt.t); codeInt.t = setTimeout(codeInt, 500); } });
  document.addEventListener("change", function (e) { if (!$("emb-box").hidden && e.target.id !== "emb-credit") { clearTimeout(codeInt.t); codeInt.t = setTimeout(codeInt, 500); } });

  // Pages par usage : ouvrir le bon onglet et proposer la légende
  try { var pu = new URLSearchParams(location.search).get("u"); if (pu && /^https:\/\/qrcodegratuit\.org\/r\/[a-z0-9]{6}$/.test(pu)) { $("f-url").value = pu; } } catch (e) {}
  var st = document.body.dataset.start;
  if (st) { var us = document.body.dataset.usage; var tb = us ? document.querySelector('[data-u="' + us + '"]') : document.querySelector('[data-type="' + st + '"]'); if (tb && (st !== "url" || us)) tb.click(); if (document.body.dataset.cap) { $("t-cap").placeholder = document.body.dataset.cap; $("t-cap").value = document.body.dataset.cap; $("t-on").checked = true; } }
  // Case « Lien modifiable + statistiques » : bascule vers le QR code dynamique avec le lien déjà rempli
  (function () {
    var c = $("u-dyn"); if (!c) return;
    if (/\/r\/[a-z0-9]{6}$/.test(v("f-url"))) { c.parentNode.hidden = true; return; }
    c.addEventListener("change", function () {
      if (!c.checked) return;
      try { window.qrHit && window.qrHit("etape", "dyn:case"); } catch (e) {}
      var u = v("f-url"), cible = L === "fr" ? "/jdjweb/qrcodepanda/qr-code-dynamique/" : "/jdjweb/qrcodepanda/en/dynamic-qr-code/";
      location.href = cible + (u ? "?dest=" + encodeURIComponent(u) : "") + "#creer";
    });
  })();
  // Design d'un QR code dynamique : arrivée depuis « Personnaliser » dans le compte
  (function () {
    var ed = null; try { ed = JSON.parse(sessionStorage.getItem("qrd_edit") || "null"); } catch (e) {}
    var pu2 = ""; try { pu2 = new URLSearchParams(location.search).get("u") || ""; } catch (e) {}
    var m = /\/r\/([a-z0-9]{6})$/.exec(pu2); if (!m) return;
    var tok = null; try { tok = localStorage.getItem("qrd_t"); } catch (e) {}
    if (!tok) return;
    if (!ed || ed.id !== m[1]) ed = { id: m[1], nom: "", style: null };
    var F = L === "fr";
    var compte = F ? "/jdjweb/qrcodepanda/qr-code-dynamique/" : "/jdjweb/qrcodepanda/en/dynamic-qr-code/";
    $("f-url").value = pu2; $("f-url").readOnly = true;
    var S = ed.style || {};
    if (S.fg) $("c-fg").value = S.fg; if (S.eye) $("c-eye").value = S.eye; if (S.bg) $("c-bg").value = S.bg;
    $("c-transp").checked = !!S.transp; $("c-grad").checked = !!S.grad; if (S.fg2) $("c-fg2").value = S.fg2; $("c-fg2").parentNode.parentNode.hidden = !S.grad;
    if (S.dots) $("s-dots").value = S.dots; if (S.eyes) $("s-eye").value = S.eyes; if (S.eyedot) $("s-eyedot").value = S.eyedot;
    if (S.logo) { if (/^data:/.test(S.logo)) { logo = S.logo; $("logo-x").hidden = false; } else choisirLogo(S.logo); }
    try { $("plus").open = true; } catch (e) {}
    // Même page que le générateur classique, avec « QR code dynamique » sélectionné
    var ch = document.querySelectorAll(".choix .choix-item");
    if (ch.length === 2) {
      ch[0].classList.remove("actif"); ch[0].removeAttribute("aria-current"); ch[0].style.cursor = "pointer";
      ch[0].addEventListener("click", function () { try { sessionStorage.removeItem("qrd_edit"); } catch (e) {} location.href = F ? "/" : "/jdjweb/qrcodepanda/en/"; });
      ch[1].classList.add("actif"); ch[1].setAttribute("aria-current", "true"); ch[1].setAttribute("href", compte);
      var fl = ch[1].querySelector(".choix-fleche"); if (fl) fl.hidden = true;
    }
    var og = document.querySelector(".onglets"); if (og) og.hidden = true;
    var b = document.createElement("div"); b.className = "dynmode";
    b.innerHTML = '<p><b>' + (ed.neuf ? (F ? "QR code dynamique créé" : "Dynamic QR code created") : (F ? "Design de votre QR code dynamique" : "Design of your dynamic QR code")) + (ed.nom ? " « " + ed.nom.replace(/[<>&]/g, "") + " »" : "") + '</b><br>' +
      (F ? "Choisissez couleurs, formes et logo, puis enregistrez : le design sera gardé dans votre compte. Le lien se change depuis le compte." : "Pick colors, shapes and logo, then save: the design is kept in your account. The link is changed from your account.") + '</p>' +
      '<button type="button" class="btn" id="dyn-save">' + (F ? "Enregistrer le design" : "Save the design") + '</button> <a href="' + compte + '">' + (F ? "Retour à mes QR codes" : "Back to my QR codes") + '</a> <span id="dyn-ok" class="petit" role="status"></span>';
    $("btns").parentNode.insertBefore(b, $("btns"));
    function petitLogo(cb) {
      var sel = document.querySelector('#galerie button[aria-pressed="true"]');
      if (sel) return cb(sel.dataset.f);
      if (!logo) return cb("");
      if (!/^data:/.test(logo)) return cb("");
      var im = new Image(); im.onload = function () { var k = Math.min(1, 256 / Math.max(im.width, im.height)); var cv = document.createElement("canvas"); cv.width = Math.round(im.width * k) || 256; cv.height = Math.round(im.height * k) || 256; cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL("image/png")); };
      im.onerror = function () { cb(""); }; im.src = logo;
    }
    $("dyn-save").addEventListener("click", function () {
      var bt = this, ok = $("dyn-ok"); bt.disabled = true; ok.textContent = "";
      petitLogo(function (lg) {
        var st = { fg: $("c-fg").value, eye: $("c-eye").value, bg: $("c-bg").value, transp: $("c-transp").checked, grad: $("c-grad").checked, fg2: $("c-fg2").value, dots: $("s-dots").value, eyes: $("s-eye").value, eyedot: $("s-eyedot").value, logo: lg };
        fetch("https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qrdyn", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "style", t: tok, id: ed.id, style: st }) })
          .then(function (r) { return r.json(); }).catch(function () { return { ok: false }; })
          .then(function (j) {
            bt.disabled = false;
            if (j.ok) { ok.innerHTML = (F ? "Design enregistré. " : "Design saved. ") + '<a href="' + compte + '">' + (F ? "Voir mes QR codes" : "See my QR codes") + "</a>"; try { sessionStorage.setItem("qrd_edit", JSON.stringify({ id: ed.id, nom: ed.nom, style: st })); window.qrHit && window.qrHit("etape", "dyn:design"); } catch (e) {} }
            else ok.textContent = j.raison === "jeton" ? (F ? "Session expirée, reconnectez-vous dans votre compte." : "Session expired, log in again.") : (F ? "Ça n'a pas marché, réessayez." : "That didn't work, try again.");
          });
      });
    });
  })();
  maj();
})();
try{if(matchMedia('(min-width:861px)').matches)document.getElementById('plus').open=true}catch(e){}
try{if(matchMedia('(min-width:861px)').matches)document.querySelectorAll('details.bloc').forEach(function(d){d.open=true})}catch(e){}
/* Vidéo de démo : chargée et lancée seulement quand elle arrive à l'écran (ne ralentit pas la page) */
(function () {
  var v = document.querySelector(".demo video"); if (!v) return;
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function go() { if (!v.src) { v.src = v.getAttribute("data-src"); v.load(); } if (!reduit) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { v.controls = true; }); } else v.controls = true; }
  v.addEventListener("error", function () { v.controls = true; }, true);
  if (!("IntersectionObserver" in window)) return go();
  new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else if (v.src) v.pause(); }); }, { rootMargin: "100px" }).observe(v);
})();
