/* Vide ta tête - mini-outils fabriqués par l'IA : affichés dans un cadre isolé, données gardées sur l'appareil, rangés dans « Mes outils » */
(function () {
  "use strict";
  var V = window.VTT, KEY = "vtt.outils1";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var O; try { O = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { O = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) { V.toast("Plus de place sur l'appareil pour garder tes outils."); } }
  function get(id) { return O.filter(function (o) { return o.id === id; })[0]; }
  var enCours = {};

  // petit pont entre l'outil (cadre isolé, sans accès à l'appli) et l'appli : charger et enregistrer ses données, et sa hauteur
  var PONT = '<script>(function(){var R=[];window.vtt={load:function(){return new Promise(function(r){R.push(r);parent.postMessage({vtt:"load"},"*")})},save:function(d){parent.postMessage({vtt:"save",d:JSON.parse(JSON.stringify(d))},"*")}};' +
    'window.addEventListener("message",function(e){if(e.data&&e.data.vtt==="data"){var r=R.shift();if(r)r(e.data.d==null?null:e.data.d)}});' +
    'function h(){var b=document.body;if(!b)return;var s=getComputedStyle(b),r=b.getBoundingClientRect();parent.postMessage({vtt:"h",h:Math.ceil(r.height+(parseFloat(s.marginTop)||0)+(parseFloat(s.marginBottom)||0)+4)},"*")}window.addEventListener("load",h);setInterval(h,700);' +
    'window.alert=function(){};window.confirm=function(){return true};window.prompt=function(){return null};})();<\/script>';
  function page(o) { var h = o.html, i = h.search(/<head[^>]*>/i); return i >= 0 ? h.slice(0, i) + h.slice(i).replace(/<head[^>]*>/i, function (m) { return m + PONT; }) : PONT + h; }
  function cadre(o, grand) { return '<iframe class="ofr' + (grand ? " grand" : "") + '" data-of="' + o.id + '" title="' + esc(o.titre) + '" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads" referrerpolicy="no-referrer" loading="lazy"></iframe>'; }
  function remplir(root) { (root || document).querySelectorAll("iframe.ofr:not([data-ok])").forEach(function (f) { var o = get(f.dataset.of); if (!o) return; f.setAttribute("data-ok", "1"); f.srcdoc = page(o); }); }
  new MutationObserver(function () { remplir(); }).observe(document.body, { childList: true, subtree: true });

  window.addEventListener("message", function (e) {
    var d = e.data; if (!d || !d.vtt) return;
    var f = Array.prototype.slice.call(document.querySelectorAll("iframe.ofr")).filter(function (x) { return x.contentWindow === e.source; })[0];
    if (!f) return; var o = get(f.dataset.of); if (!o) return;
    if (d.vtt === "load") e.source.postMessage({ vtt: "data", d: o.data == null ? null : o.data }, "*");
    else if (d.vtt === "save") { o.data = d.d; o.maj = Date.now(); save(); }
    else if (d.vtt === "h" && !f.classList.contains("grand")) f.style.height = Math.min(Math.max(d.h, 200), 640) + "px";
  });

  function fabrique(k, desc) {
    if (enCours[k]) return;
    enCours[k] = 1; V.renderChat();
    V.call("outil_gen", { dev: V.S.dev, desc: desc }).then(function (j) {
      delete enCours[k];
      var m = V.S.chat[k];
      if (!m) return;
      if (j.error === "quota" || j._s === 429) { m.appErr = "quota"; }
      else if (!j.html) { m.appErr = "ai"; }
      else {
        var o = { id: "o" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), titre: j.titre, emoji: j.emoji, desc: j.description, spec: desc, html: j.html, data: null, cree: Date.now() };
        O.unshift(o); save(); m.appId = o.id; delete m.appErr;
      }
      V.save(); V.renderChat();
    }).catch(function () { delete enCours[k]; var m = V.S.chat[k]; if (m) m.appErr = "ai"; V.save(); V.renderChat(); });
  }

  // carte dans la discussion
  V.outilCarte = function (m, k) {
    var o = m.appId && get(m.appId);
    if (o) return '<div class="outil ocarte"><div class="otete"><span class="oem">' + esc(o.emoji) + '</span><b>' + esc(o.titre) + '</b><button type="button" class="cal" data-of-grand="' + o.id + '">Plein écran</button></div>' + cadre(o) + '<p class="ap">Rangé dans Mes outils (menu ☰). Pour le changer, touche Plein écran puis Modifier.</p></div>';
    if (m.appId && !o) return '<div class="outil"><p class="ap">Cet outil a été supprimé.</p></div>';
    if (!m.param) return "";
    if (m.appErr && !enCours[k]) return '<div class="outil"><p class="ot">L\'outil n\'a pas pu être fabriqué</p><p class="ap">' + (m.appErr === "quota" ? "Tu as atteint la limite du jour." : "Réessaie, ça marche souvent la deuxième fois.") + '</p>' + (m.appErr === "quota" ? "" : '<button type="button" class="btn main" data-of-refaire="' + k + '">Réessayer</button>') + "</div>";
    if (!enCours[k]) setTimeout(function () { fabrique(k, m.param); }, 0);
    return '<div class="outil ofab"><div class="lg-spin"></div><div><b>Je fabrique ton outil...</b><small>Ça prend environ une minute. Tu peux continuer à me parler.</small></div></div>';
  };

  /* plein écran et « Mes outils » */
  var actuel = null;
  function vueOutil(id) {
    var o = get(id), z = $("#ofZone"); if (!z) return;
    if (!o) { z.innerHTML = '<p class="ap">Cet outil n\'existe plus.</p>'; return; }
    actuel = id;
    $("#ofTitre").textContent = o.emoji + " " + o.titre;
    z.innerHTML = cadre(o, true) + '<div class="omod"><textarea id="ofDemande" rows="2" placeholder="Que veux-tu changer ? Ex. : ajoute une catégorie Enfants"></textarea><button type="button" class="btn main" id="ofModifier">Modifier</button></div>';
  }
  function vueListe() {
    var z = $("#ofListe"); if (!z) return;
    z.innerHTML = O.length ? O.map(function (o) { return '<li class="it"><button type="button" class="t lienbloc" data-of-grand="' + o.id + '"><b>' + esc(o.emoji) + " " + esc(o.titre) + "</b><small>" + esc(o.desc || "") + '</small></button><button type="button" class="ib" data-of-suppr="' + o.id + '" aria-label="Supprimer ' + esc(o.titre) + '">✕</button></li>'; }).join("") :
      '<p class="ap">Tu n\'as pas encore d\'outil. Demande-moi par exemple « fais-moi un suivi de mes dépenses », « un minuteur pour mes séances de sport » ou « un suivi de mes habitudes » : je te le fabrique.</p>';
  }
  var suppr = null;
  document.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-of-grand]"))) { V.go("outil"); vueOutil(b.dataset.ofGrand); window.scrollTo(0, 0); return; }
    if ((b = e.target.closest("[data-of-refaire]"))) { var k = +b.dataset.ofRefaire, m = V.S.chat[k]; if (m) { delete m.appErr; fabrique(k, m.param); } return; }
    if ((b = e.target.closest("[data-of-suppr]"))) {
      var id = b.dataset.ofSuppr;
      if (suppr !== id) { suppr = id; b.textContent = "Supprimer ?"; b.classList.add("rouge"); setTimeout(function () { if (suppr === id) { suppr = null; vueListe(); } }, 3000); return; }
      O = O.filter(function (o) { return o.id !== id; }); save(); suppr = null; vueListe(); V.toast("Outil supprimé."); return;
    }
    if (e.target.id === "ofModifier") {
      var o = get(actuel), t = $("#ofDemande").value.trim(); if (!o || !t) return;
      var btn = e.target; btn.disabled = true; btn.textContent = "Je modifie... (environ une minute)";
      V.call("outil_gen", { dev: V.S.dev, desc: o.spec || o.desc, demande: t, html: o.html }).then(function (j) {
        btn.disabled = false; btn.textContent = "Modifier";
        if (!j.html) { V.toast(j.error === "quota" ? "Limite du jour atteinte." : "La modification n'a pas marché, réessaie."); return; }
        o.html = j.html; o.maj = Date.now(); if (j.titre) o.titre = j.titre; if (j.description) o.desc = j.description; save(); vueOutil(o.id); V.toast("C'est modifié.");
      }).catch(function () { btn.disabled = false; btn.textContent = "Modifier"; V.toast("Pas de connexion, réessaie."); });
    }
  });
  V.recharge = V.recharge || {};
  V.recharge.outils = function () { try { O = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { O = []; } if (V.renderChat) V.renderChat(); vueListe(); };
  V.outilsVue = vueListe;
  V.outilVue = function () { if (actuel) vueOutil(actuel); };
  if (V.renderChat) { try { V.renderChat(); var h = location.hash; if (h === "#outils") V.go("outils"); } catch (e) {} }
})();
