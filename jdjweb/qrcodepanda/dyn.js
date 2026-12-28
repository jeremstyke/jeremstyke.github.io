// QR codes dynamiques : connexion par code e-mail, liste des codes, création, modification, stats (avec pub Systeme.io 10 s par jour)
(function () {
  var IC = {
    dl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>',
    stats: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/></svg>',
    ia: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>'
  };
  var API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qrdyn";
  var SITE = "https://qrcodegratuit.org";
  var PUB_SEC = 10; // durée de la pub avant les stats détaillées (une fois par jour)
  var EN = document.documentElement.lang === "en", LOC = EN ? "en-US" : "fr-FR";
  var t = function (fr, en) { return EN ? en : fr; };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var hit = function (a, b) { if (window.qrHit) window.qrHit(a, b); };
  var T = lsGet("qrd_t");
  var MSG = EN ? { email: "Invalid email address.", limite: "Too many requests. Try again in an hour.", expire: "Code expired. Ask for a new one.", essais: "Too many attempts. Ask for a new code.", code: "Wrong code.", vide: "Enter a link.", long: "Link too long.", invalide: "Invalid link.", protocole: "The link must start with http or https.", boucle: "This link points to QR Code Panda itself.", interdit: "This website is not accepted.", dangereux: "Google flags this link as dangerous.", max: "You created 50 QR codes in 24 hours (anti-spam limit). Try again tomorrow.", jeton: "Session expired, please log in again.", serveur: "Server error, please try again." }
    : { email: "Adresse e-mail invalide.", limite: "Trop de demandes. Réessayez dans une heure.", expire: "Code expiré. Demandez-en un nouveau.", essais: "Trop d'essais. Demandez un nouveau code.", code: "Code incorrect.", vide: "Entrez un lien.", long: "Lien trop long.", invalide: "Lien invalide.", protocole: "Le lien doit commencer par http ou https.", boucle: "Ce lien pointe vers QR Code Panda lui-même.", interdit: "Ce site n'est pas accepté.", dangereux: "Ce lien est signalé comme dangereux par Google.", max: "Vous avez créé 50 QR codes en 24 h (limite anti-spam). Réessayez demain.", jeton: "Session expirée, reconnectez-vous.", serveur: "Erreur du serveur, réessayez." };
  function api(o) {
    if (T && !o.t) o.t = T;
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, raison: "serveur" }; })
      .then(function (j) { if (j && j.raison === "jeton") { T = null; lsSet("qrd_t", null); } return j; });
  }
  function err(el, j) { el.textContent = MSG[j && j.raison] || t("Une erreur est survenue.", "Something went wrong."); el.hidden = false; }
  function lien(id) { return SITE + "/r/" + id; }
  try { var dq = new URLSearchParams(location.search).get("dest"); if (dq && $("n-dest")) { $("n-dest").value = dq.slice(0, 500); lsSet("qrd_dest", dq.slice(0, 500)); } else if ($("n-dest") && lsGet("qrd_dest")) $("n-dest").value = lsGet("qrd_dest"); } catch (e) {}
  function qrOpts(data, size, S) {
    S = S || {};
    var fg = S.fg || "#12151c", eye = S.eye || fg;
    var dots = { type: S.dots || "rounded", color: fg };
    if (S.grad && S.fg2) dots.gradient = { type: "linear", rotation: Math.PI / 4, colorStops: [{ offset: 0, color: fg }, { offset: 1, color: S.fg2 }] };
    var lg = S.logo ? (/^data:/.test(S.logo) ? S.logo : "/jdjweb/qrcodepanda/logos/" + S.logo) : undefined;
    return { width: size, height: size, type: "canvas", data: data, margin: Math.round(size * 0.04), image: lg,
      qrOptions: { errorCorrectionLevel: lg ? "H" : "M" }, imageOptions: { crossOrigin: "anonymous", margin: Math.round(size * 0.01), imageSize: 0.36, hideBackgroundDots: true },
      dotsOptions: dots, cornersSquareOptions: { type: S.eyes || "extra-rounded", color: eye }, cornersDotOptions: { type: S.eyedot || "square", color: eye },
      backgroundOptions: { color: S.transp ? "transparent" : (S.bg || "#ffffff") } };
  }


  // ---------- Offres payantes (Gumroad) ----------
  var GUM = "https://jeremstyke.gumroad.com/l/";
  function gum(perm, email) { return GUM + perm + "?wanted=true" + (email ? "&compte=" + encodeURIComponent(email) : ""); }
  var OFFRES = false; // Pro désactivé (code gardé pour plus tard)
  var PACK = "wbliap"; // 9 déc 2026 : pack de 20 images IA à 2,99 € TTC (paiement unique), le reste reste gratuit
  function offre(j) {
    var o = $("c-offre"); if (!o) return;
    if (!OFFRES && !j.pro) { o.innerHTML = ""; return; } // 9 déc 17h57 : pack retiré, tout gratuit
    if (false) {
      o.innerHTML = '<div class="of-carte of-pack-seul"><p class="esp-h">' + t("Images IA", "AI images") + "</p>" +
        '<p>' + t("1 image IA offerte par jour, pour tout le monde.", "1 free AI image a day, for everyone.") + (j.credits ? " " + t("Images de votre pack : ", "Images from your pack: ") + "<b>" + j.credits + "</b>." : "") + "</p>" +
        '<p class="of-btns"><a class="btn s" data-o="pack" href="' + gum(PACK, j.email) + '">' + t("20 images IA de plus : 2,99 € TTC", "20 more AI images: €2.99") + "</a></p>" +
        '<p class="petit">' + t("Chaque image IA nous coûte cher à produire. Ce pack paie vos images et soutient le site, pour que le reste reste gratuit pour tout le monde. Paiement unique, sans abonnement, sans date limite. Payez avec l'e-mail de ce compte : les images s'ajoutent toutes seules. Une image qui ne se scanne pas ne vous coûte rien, et vous pouvez refaire 5 images ratées par pack.", "One-time payment, no subscription, no expiry. Pay with this account's email: the images are added automatically. An image that doesn't scan costs you nothing.") + "</p></div>";
      o.querySelectorAll("[data-o]").forEach(function (a) { a.addEventListener("click", function () { hit("etape", "offre:" + a.getAttribute("data-o")); }); });
      return;
    }
    var dt = j.pro_jusqu ? new Date(j.pro_jusqu).toLocaleDateString(LOC, { day: "numeric", month: "long", year: "numeric" }) : "";
    if (j.pro) {
      o.innerHTML = '<div class="of-pro"><p class="of-badge">Pro</p><p><b>' + t("Vous êtes Pro", "You are Pro") + "</b> " + t("jusqu'au ", "until ") + esc(dt) + "</p>" +
        '<p class="petit">' + t("Images IA restantes ce mois-ci : ", "AI images left this month: ") + "<b>" + (j.pro_ia_reste || 0) + "</b>. " + t("Pas de pub, historique complet des stats.", "No ads, full stats history.") + "</p>" +
        (j.pro_sub ? '<p class="petit"><a href="https://app.gumroad.com/subscriptions/' + encodeURIComponent(j.pro_sub) + '/manage" target="_blank" rel="noopener">' + t("Gérer ou résilier mon abonnement", "Manage or cancel my subscription") + "</a></p>" : "") + "</div>";
      return;
    }
    o.innerHTML = '<div class="of-carte"><p class="esp-h">' + t("Passer Pro", "Go Pro") + "</p>" +
      '<ul class="of-liste"><li>' + t("100 images IA par mois", "100 AI images a month") + "</li><li>" + t("Aucune pub ni attente de 10 secondes", "No ads and no 10-second wait") + "</li><li>" + t("Historique complet des stats (au-delà de 90 jours)", "Full stats history (beyond 90 days)") + "</li></ul>" +
      '<div class="of-btns"><a class="btn" data-o="pro-mois" href="' + gum("kxpxqe", j.email) + '">' + t("4,99 € par mois", "€4.99 a month") + '</a><a class="btn s" data-o="pro-an" href="' + gum("ugbowk", j.email) + '">' + t("39 € par an (2 mois offerts)", "€39 a year (2 months free)") + "</a></div>" +
      '<p class="petit of-pack">' + (j.credits ? t("Crédits d'images IA : ", "AI image credits: ") + "<b>" + j.credits + "</b>. " : "") + t("Juste quelques images ? ", "Just a few images? ") + '<a data-o="pack" href="' + gum("jilebj", j.email) + '">' + t("20 images IA pour 2,99 € TTC, sans abonnement", "20 AI images for €2.99, no subscription") + "</a></p>" +
      '<p class="petit">' + t("Tout le reste reste gratuit pour toujours. Payez avec l'e-mail de ce compte : c'est activé tout seul.", "Everything else stays free forever. Pay with this account's email: it turns on by itself.") + "</p></div>";
    o.querySelectorAll("[data-o]").forEach(function (a) { a.addEventListener("click", function () { hit("etape", "offre:" + a.getAttribute("data-o")); }); });
  }
  if (lsGet("qrd_pro") === "1") document.documentElement.classList.add("pro");
  // ---------- Page compte ----------
  var app = $("dyn-app");
  if (app) {
    var em = "";
    function vueConnexion() {
      $("dyn-login").hidden = false; $("dyn-compte").hidden = true;
      $("l-etape1").hidden = false; $("l-etape2").hidden = true;
    }
    $("l-envoyer").addEventListener("click", function () {
      var b = this; em = $("l-email").value.trim(); $("l-err").hidden = true; b.disabled = true;
      api({ action: "connexion", email: em, lang: EN ? "en" : "fr" }).then(function (j) {
        b.disabled = false;
        if (!j.ok) return err($("l-err"), j.raison ? j : { raison: "serveur" });
        $("l-etape1").hidden = true; $("l-etape2").hidden = false; $("l-qui").textContent = em; $("l-code").focus();
        hit("etape", "dyn:code_envoye");
      });
    });
    $("l-valider").addEventListener("click", function () {
      var b = this; $("l-err2").hidden = true; b.disabled = true;
      api({ action: "verifier", email: em, code: $("l-code").value, lang: EN ? "en" : "fr" }).then(function (j) {
        b.disabled = false;
        if (!j.ok) return err($("l-err2"), j);
        T = j.t; lsSet("qrd_t", T); hit("etape", "dyn:connecte"); charger();
      });
    });
    $("l-retour").addEventListener("click", vueConnexion);
    [["l-email", "l-envoyer"], ["l-code", "l-valider"]].forEach(function (p) { $(p[0]).addEventListener("keydown", function (e) { if (e.key === "Enter") $(p[1]).click(); }); });

    function court(u) { try { var x = new URL(u); return (x.hostname.replace(/^www\./, "") + x.pathname + x.search).replace(/\/$/, ""); } catch (e) { return u; } }
    function afficher(j) {
      $("dyn-login").hidden = true; $("dyn-compte").hidden = false;
      if (j.email) { $("c-email").textContent = j.email; $("c-init").textContent = j.email.charAt(0).toUpperCase(); }
      if (typeof j.rapport === "boolean" && $("c-rapport")) $("c-rapport").checked = j.rapport;
      lsSet("qrd_pro", j.pro ? "1" : null); document.documentElement.classList.toggle("pro", !!j.pro);
      offre(j);
      var tot = j.codes.reduce(function (a, c) { return a + (c.scans || 0); }, 0);
      $("c-nb").textContent = j.codes.length.toLocaleString(LOC);
      $("c-mois").textContent = (j.mois || 0).toLocaleString(LOC);
      $("c-total").textContent = tot.toLocaleString(LOC);
      $("n-form").hidden = false; $("n-max").hidden = true;
      var L = $("c-liste"); L.innerHTML = "";
      $("c-vide").hidden = j.codes.length > 0;
      j.codes.forEach(function (c) {
        var d = document.createElement("div"); d.className = "qcarte";
        var n = c.scans || 0;
        d.innerHTML = '<div class="qc-haut"><div class="qc-qr"></div><div class="qc-info"><p class="qc-nom">' + esc(c.nom || t("Sans nom", "Untitled")) + '</p>' +
          '<a class="qc-dest" href="' + esc(c.dest) + '" target="_blank" rel="noopener nofollow" title="' + esc(c.dest) + '">' + esc(court(c.dest)) + '</a>' +
          '<p class="qc-scans"><b>' + n.toLocaleString(LOC) + '</b> scan' + (n > 1 ? "s" : "") + '</p></div></div>' +
          '<div class="qc-actions"><a class="qa qa-pri" data-a="perso" href="' + t('/', '/jdjweb/qrcodepanda/en/') + '?u=' + encodeURIComponent(lien(c.id)) + '">' + t('Personnaliser', 'Customize') + '</a><button type="button" class="qa qa-dl" data-a="png">' + IC.dl + t('Télécharger', 'Download') + '</button></div>' +
          '<div class="qc-mini"><a class="qm" href="stats/#' + c.id + '">' + IC.stats + '<span>' + t('Stats', 'Stats') + '</span></a><button type="button" class="qm" data-a="edit">' + IC.edit + '<span>' + t('Modifier', 'Edit') + '</span></button>' +
          '<a class="qm qm-ia" href="' + t('/', '/jdjweb/qrcodepanda/en/') + '?u=' + encodeURIComponent(lien(c.id)) + '&ia=1" data-a="perso">' + IC.ia + '<span>' + t('Image IA', 'AI image') + '</span></a>' +
          '<details class="qa-plus"><summary class="qm" aria-label="' + t('Plus d\'actions', 'More actions') + '">' + IC.plus + '<span>' + t('Plus', 'More') + '</span></summary><div class="qa-menu"><button type="button" data-a="svg">' + t('Télécharger en SVG (impression)', 'Download SVG (print)') + '</button><button type="button" data-a="copie">' + t('Copier l\'adresse du code', 'Copy the code address') + '</button><button type="button" class="esp-danger" data-a="del">' + t('Supprimer', 'Delete') + '</button></div></details></div>' +
          '<div class="dedit" hidden><label>' + t('Nom', 'Name') + '<input type="text" maxlength="60" value="' + esc(c.nom) + '"></label><label>' + t('Nouveau lien', 'New link') + '<input type="url" inputmode="url" value="' + esc(c.dest) + '"></label><p class="petit">' + t('Le QR code déjà imprimé mènera aussitôt vers le nouveau lien.', 'The printed QR code will lead to the new link right away.') + '</p><button type="button" class="btn" data-a="save">' + t('Enregistrer', 'Save') + '</button> <button type="button" class="lienbtn" data-a="edit">' + t('Annuler', 'Cancel') + '</button> <span class="erreur" hidden></span></div>';
        L.appendChild(d);
        var artImg = null;
        if (c.style && c.style.art) {
          // QR code IA gardé dans le compte : on affiche et on télécharge l'image IA
          d.querySelector(".qc-qr").innerHTML = '<div class="qc-art-att"></div>';
          api({ action: "art_get", id: c.id }).then(function (r) {
            if (r.ok && r.image) { artImg = r.image; d.querySelector(".qc-qr").innerHTML = '<img class="qc-art" alt="" src="' + r.image + '">'; }
            else new QRCodeStyling(qrOpts(lien(c.id), 160, c.style)).append(d.querySelector(".qc-qr"));
          });
        } else new QRCodeStyling(qrOpts(lien(c.id), 160, c.style)).append(d.querySelector(".qc-qr"));
        d.addEventListener("click", function (e) {
          var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (!a) return;
          var plus = d.querySelector(".qa-plus"); if (plus && a !== "edit") plus.open = false;
          if (a === "png" && artImg) { var al = document.createElement("a"); al.href = artImg; al.download = "qr-code-ia-" + (c.nom || c.id).toLowerCase().normalize("NFD").replace(/[^\w]+/g, "-").slice(0, 40) + ".jpg"; document.body.appendChild(al); al.click(); al.remove(); hit("qr", "dyn:png_ia"); return; }
          if (a === "png" || a === "svg") { new QRCodeStyling(Object.assign(qrOpts(lien(c.id), 1024, c.style), { type: a === "svg" ? "svg" : "canvas" })).download({ name: "qr-code-" + (c.nom || c.id).toLowerCase().normalize("NFD").replace(/[^\w]+/g, "-").slice(0, 40), extension: a }); hit("qr", "dyn:" + a); }
          if (a === "perso") { try { sessionStorage.setItem("qrd_edit", JSON.stringify({ id: c.id, nom: c.nom || "", style: c.style || null })); } catch (x) {} }
          if (a === "copie") { try { navigator.clipboard.writeText(lien(c.id)); e.target.textContent = t("Adresse copiée", "Address copied"); } catch (x) {} }
          if (a === "edit") { var ed = d.querySelector(".dedit"); ed.hidden = !ed.hidden; if (plus) plus.open = false; }
          if (a === "save") {
            var ins = d.querySelectorAll(".dedit input"), er = d.querySelector(".dedit .erreur"); er.hidden = true;
            api({ action: "modifier", id: c.id, nom: ins[0].value, dest: ins[1].value }).then(function (r) { if (!r.ok) return err(er, r); hit("etape", "dyn:modifie"); afficher(Object.assign({ email: j.email }, r)); });
          }
          if (a === "del") {
            if (!window.confirm(t("Supprimer ce QR code ? Les codes déjà imprimés ne marcheront plus.", "Delete this QR code? Printed codes will stop working."))) return;
            api({ action: "supprimer", id: c.id }).then(function (r) { if (r.ok) afficher(Object.assign({ email: j.email }, r)); });
          }
        });
      });
    }
    function charger() {
      if (!T) return vueConnexion();
      api({ action: "moi" }).then(function (j) { if (!j.ok) return vueConnexion(); afficher(j); });
    }
    $("n-creer").addEventListener("click", function () {
      var b = this; $("n-err").hidden = true; b.disabled = true;
      api({ action: "creer", nom: $("n-nom").value, dest: $("n-dest").value }).then(function (j) {
        b.disabled = false;
        if (!j.ok) return err($("n-err"), j);
        hit("qr", "dyn:cree"); try { window.qrCompter && window.qrCompter(1); } catch (x) {}
        if (j.id) { try { sessionStorage.setItem("qrd_edit", JSON.stringify({ id: j.id, nom: $("n-nom").value || "", style: null, neuf: true })); } catch (x) {} location.href = t("/", "/jdjweb/qrcodepanda/en/") + "?u=" + encodeURIComponent(lien(j.id)); return; }
        $("n-nom").value = ""; $("n-dest").value = ""; lsSet("qrd_dest", null); afficher(j);
      });
    });
    if ($("c-rapport")) $("c-rapport").addEventListener("change", function () { var c = this; api({ action: "rapport_pref", on: c.checked }).then(function (r) { if (!r.ok) c.checked = !c.checked; }); });
    // Retour de Gumroad après l'achat du pack (?pack=1) : expliquer qu'il faut se connecter avec l'e-mail du paiement
    if (/[?&]pack=1/.test(location.search)) {
      var pk = document.createElement("p"); pk.className = "rap-ok pack-ok"; pk.setAttribute("role", "status");
      pk.innerHTML = t("<b>Merci pour votre achat !</b> Vos 20 images IA sont ajoutées au compte de l'e-mail utilisé pour le paiement. Connectez-vous juste en dessous avec cet e-mail (vous recevez un code, pas de mot de passe), puis créez vos images depuis le <a href=\"/#sec-ia\">générateur</a>.", "<b>Thanks for your purchase!</b> Your 20 AI images were added to the account of the email you paid with. Log in below with that email, then create your images from the <a href=\"/#sec-ia\">generator</a>.");
      app.insertBefore(pk, app.firstChild); hit("etape", "pack:retour");
    }
    // Lien « Ne plus recevoir ces e-mails » du bilan mensuel
    (function () {
      var m = /[?&]desabo=([A-Za-z0-9_-]+\.[a-f0-9]{32})/.exec(location.search); if (!m) return;
      api({ action: "desabo", j: m[1] }).then(function (r) {
        var p = document.createElement("p"); p.className = "rap-ok"; p.setAttribute("role", "status");
        p.textContent = r.ok ? t("C'est fait : vous ne recevrez plus le bilan mensuel. Vos QR codes continuent de marcher.", "Done: you won't get the monthly report anymore. Your QR codes keep working.") : t("Ce lien ne marche pas. Connectez-vous et décochez la case du bilan mensuel.", "This link doesn't work. Log in and untick the monthly report box.");
        app.insertBefore(p, app.firstChild);
        try { history.replaceState(null, "", (location.pathname.replace(/^\/jdjweb\/qrcodepanda(?=\/)/, '') || '/')); } catch (e) {}
      });
    })();
    $("c-sortir").addEventListener("click", function () { T = null; lsSet("qrd_t", null); lsSet("qrd_pro", null); document.documentElement.classList.remove("pro"); vueConnexion(); });
    $("c-suppr").addEventListener("click", function () {
      if (!window.confirm(t("Supprimer votre compte et tous vos QR codes dynamiques ? Les codes déjà imprimés ne marcheront plus. Cette action est définitive.", "Delete your account and all your dynamic QR codes? Printed codes will stop working. This cannot be undone."))) return;
      api({ action: "supprimer_compte" }).then(function (j) { if (j.ok) { T = null; lsSet("qrd_t", null); vueConnexion(); window.alert(t("Votre compte a été supprimé.", "Your account has been deleted.")); } });
    });
    charger();
  }

  // ---------- Page stats ----------
  var st = $("dyn-stats");
  if (st) {
    var id = (location.hash || "").replace("#", "");
    var jour = new Date().toISOString().slice(0, 10);
    function montrer() {
      $("s-pub").hidden = true; $("s-pub").classList.remove("ia-plein"); document.documentElement.classList.remove("ia-bloque");
      if (!T) { $("s-msg").innerHTML = t('Connectez-vous d\'abord sur la page <a href="../">QR code dynamique</a>.', 'Log in first on the <a href="../">dynamic QR code</a> page.'); $("s-msg").hidden = false; return; }
      api({ action: "stats", id: id }).then(function (j) {
        if (!j.ok) { $("s-msg").innerHTML = t('QR code introuvable. <a href="../">Retour à mes QR codes</a>', 'QR code not found. <a href="../">Back to my QR codes</a>'); $("s-msg").hidden = false; return; }
        $("s-corps").hidden = false;
        $("s-nom").textContent = j.code.nom || t("Sans nom", "Untitled");
        $("s-dest").textContent = j.code.dest;
        $("s-total").textContent = (j.code.scans || 0).toLocaleString(LOC);
        $("s-mois").textContent = j.mois.toLocaleString(LOC);
        $("s-dernier").textContent = j.code.dernier_scan ? new Date(j.code.dernier_scan).toLocaleString(LOC, { dateStyle: "medium", timeStyle: "short" }) : t("jamais", "never");
        // 30 derniers jours
        var m = {}; j.jours.forEach(function (x) { m[x.day] = x.n; });
        var jrs = [], max = 1;
        for (var i = 29; i >= 0; i--) { var dt = new Date(Date.now() - i * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }); var n = m[dt] || 0; jrs.push([dt, n]); if (n > max) max = n; }
        var t30 = jrs.reduce(function (a, x) { return a + x[1]; }, 0);
        $("s-30").textContent = t30.toLocaleString(LOC);
        $("s-barres").innerHTML = jrs.map(function (x) { return '<div class="barre" title="' + x[0].split("-").reverse().join("/") + " : " + x[1] + ' scan(s)"><i style="height:' + Math.round(x[1] / max * 100) + '%"></i></div>'; }).join("");
        function liste(el, o, nom) {
          var ks = Object.keys(o || {}).sort(function (a, b) { return o[b] - o[a]; }).slice(0, 8), tot = ks.reduce(function (a, k) { return a + o[k]; }, 0);
          $(el).innerHTML = ks.length ? ks.map(function (k) { return '<li><span>' + esc(nom(k)) + '</span><b>' + Math.round(o[k] / tot * 100) + ' %</b></li>'; }).join("") : '<li class="petit">' + t('Pas encore de données', 'No data yet') + '</li>';
        }
        var OS = { iphone: "iPhone", android: "Android", windows: "Windows", mac: "Mac", linux: "Linux", autre: t("Autre", "Other") };
        var PAYS = EN ? { "Europe/Paris": "France", "Europe/Brussels": "Belgium", "Europe/Zurich": "Switzerland", "Europe/London": "United Kingdom", "Europe/Dublin": "Ireland", "America/New_York": "United States (East)", "America/Chicago": "United States (Central)", "America/Denver": "United States (Mountain)", "America/Los_Angeles": "United States (West)", "America/Toronto": "Canada", "America/Vancouver": "Canada", "Australia/Sydney": "Australia", "Asia/Kolkata": "India", "Europe/Berlin": "Germany", "Europe/Madrid": "Spain", "Europe/Rome": "Italy" } : { "Europe/Paris": "France", "Europe/Brussels": "Belgique", "Europe/Zurich": "Suisse", "America/Montreal": "Canada", "America/Toronto": "Canada", "Europe/Luxembourg": "Luxembourg", "Africa/Casablanca": "Maroc", "Africa/Algiers": "Algérie", "Africa/Tunis": "Tunisie", "Europe/London": "Royaume-Uni", "Europe/Madrid": "Espagne", "Europe/Berlin": "Allemagne", "Europe/Rome": "Italie", "Indian/Reunion": "La Réunion", "America/Martinique": "Martinique", "America/Guadeloupe": "Guadeloupe" };
        liste("s-os", j.det.os, function (k) { return OS[k] || k; });
        liste("s-pays", j.det.tz, function (k) { return PAYS[k] || k.split("/").pop().replace(/_/g, " "); });
        var h = j.det.heure || {}, hm = 1; for (var k in h) if (h[k] > hm) hm = h[k];
        var hh = ""; for (var x = 0; x < 24; x++) hh += '<div class="barre" title="' + x + ' h : ' + (h[x] || 0) + ' scan(s)"><i style="height:' + Math.round((h[x] || 0) / hm * 100) + '%"></i></div>';
        $("s-heures").innerHTML = hh;
        // Scans uniques sur 30 jours
        var mu = {}; j.jours.forEach(function (x) { mu[x.day] = x.u || 0; });
        $("s-uniq").textContent = jrs.reduce(function (a, x) { return a + (mu[x[0]] || 0); }, 0).toLocaleString(LOC);
        // Jours de la semaine (90 jours), lundi en premier
        var NJ = EN ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"], sem = [0, 0, 0, 0, 0, 0, 0];
        j.jours.forEach(function (x) { var d = new Date(x.day + "T12:00:00Z").getUTCDay(); sem[(d + 6) % 7] += x.n; });
        var sm = Math.max.apply(null, sem.concat([1]));
        $("s-semaine").innerHTML = sem.map(function (n, i) { return '<div class="sj"><div class="barre" title="' + NJ[i] + " : " + n + ' scan(s)"><i style="height:' + Math.round(n / sm * 100) + '%"></i></div><span>' + NJ[i] + "</span></div>"; }).join("");
        var DN = null; try { DN = new Intl.DisplayNames([LOC], { type: "language" }); } catch (e) {}
        liste("s-langue", j.det.langue, function (k) { var n = DN ? DN.of(k) : k; return n ? n.charAt(0).toUpperCase() + n.slice(1) : k; });
        var NAV = { safari: "Safari", chrome: "Chrome", firefox: "Firefox", edge: "Edge", samsung: "Samsung Internet", autre: t("Autre", "Other") };
        liste("s-nav", j.det.nav, function (k) { return NAV[k] || k; });
        // Export CSV (séparateur ; pour Excel en français)
        $("s-csv").onclick = function () {
          var sep = EN ? "," : ";", L2 = [[t("date", "date"), "scans", t("scans uniques", "unique scans")].join(sep)];
          j.jours.forEach(function (x) { L2.push([x.day, x.n, x.u || 0].join(sep)); });
          L2.push(""); L2.push([t("type", "type"), t("valeur", "value"), "scans"].join(sep));
          var TY = { os: t("téléphone", "phone"), tz: t("fuseau horaire", "time zone"), heure: t("heure", "hour"), langue: t("langue", "language"), nav: t("navigateur", "browser") };
          Object.keys(j.det || {}).forEach(function (k) { Object.keys(j.det[k]).forEach(function (v) { L2.push([TY[k] || k, '"' + String(v).replace(/"/g, '""') + '"', j.det[k][v]].join(sep)); }); });
          var bl = new Blob(["\ufeff" + L2.join("\r\n")], { type: "text/csv;charset=utf-8" });
          var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "stats-qr-" + (j.code.nom || id).toLowerCase().normalize("NFD").replace(/[^\w]+/g, "-").slice(0, 40) + ".csv"; document.body.appendChild(a); a.click(); a.remove();
          hit("etape", "dyn:csv");
        };
      });
    }
    if ((lsGet("qrd_pub") === jour || lsGet("qrd_pro") === "1") && !/[?&]voirpub=1/.test(location.search)) montrer();
    else {
      $("s-pub").hidden = false;
      // Interstitiel plein écran
      var sp = $("s-pub"); if (!sp.querySelector(".ia-carte")) { var w = document.createElement("div"); w.className = "ia-carte"; while (sp.firstChild) w.appendChild(sp.firstChild); sp.appendChild(w); }
      sp.classList.add("ia-plein"); document.documentElement.classList.add("ia-bloque");
      // Un seul partenaire affiché, tiré au hasard (Systeme.io 2 fois sur 3)
      var pubs = document.querySelectorAll("#s-pub .promo"), choix = Math.random() < 0.67 ? "sio" : "vpn";
      [].forEach.call(pubs, function (p) { p.hidden = p.getAttribute("data-partenaire") !== choix; var a = p.querySelector("a"); if (a) a.addEventListener("click", function () { hit("etape", "dyn:pub_clic:" + choix); }); });
      hit("etape", "dyn:pub_vue:" + choix);
      var n = PUB_SEC, tour = 2 * Math.PI * 19, ring = $("s-anneau");
      ring.style.strokeDasharray = tour; ring.style.strokeDashoffset = 0;
      $("s-compte").textContent = n;
      var it = setInterval(function () {
        n--; $("s-compte").textContent = Math.max(n, 0); ring.style.strokeDashoffset = tour * (1 - n / PUB_SEC);
        if (n <= 0) { clearInterval(it); lsSet("qrd_pub", jour); $("s-compte").textContent = "✓"; $("s-voir").disabled = false; $("s-voir").focus(); }
      }, 1000);
      $("s-voir").addEventListener("click", montrer);
    }
  }
})();
