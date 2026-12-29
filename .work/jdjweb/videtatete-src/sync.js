/* Vide ta tête - synchronise avec le compte les données gardées sur l'appareil : mini-outils, CV, langues.
   Chaque changement est noté avec son heure ; la version la plus récente gagne (fonction serveur vtt-plus). */
(function () {
  "use strict";
  var V = window.VTT, API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/vtt-plus";
  var CLES = { outils: "vtt.outils1", cv: "vtt.cv1", langue: "vtt.langue1", pins: "vtt.pins1" }, PAR_LS = {}, MK = "vtt.synct";
  Object.keys(CLES).forEach(function (c) { PAR_LS[CLES[c]] = c; });
  var M; try { M = JSON.parse(localStorage.getItem(MK)) || {}; } catch (e) { M = {}; }
  function noteM() { try { localStorage.setItem(MK, JSON.stringify(M)); } catch (e) {} }
  var ecrireLS = Storage.prototype.setItem, enPull = false, tPush = null;
  // chaque écriture d'une de ces données sur l'appareil est datée, puis envoyée au compte quelques secondes plus tard
  Storage.prototype.setItem = function (k, v) {
    ecrireLS.call(this, k, v);
    if (this === window.localStorage && PAR_LS[k] && !enPull) { M[PAR_LS[k]] = Date.now(); noteM(); clearTimeout(tPush); tPush = setTimeout(pousse, 3000); }
  };
  function appel(a, b) {
    b = b || {}; b.a = a; b.t = V.S.tok;
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json().catch(function () { return {}; }); });
  }
  function pousse() {
    if (!V.S.tok) return;
    Object.keys(CLES).forEach(function (c) {
      if (!M[c] || (M[c + "_s"] && M[c + "_s"] >= M[c])) return;
      var v; try { v = JSON.parse(localStorage.getItem(CLES[c])); } catch (e) { return; }
      var t = M[c];
      appel("data_set", { cle: c, valeur: v, when: t }).then(function (j) { if (j.ok || j.plus_recent) { M[c + "_s"] = t; noteM(); if (j.plus_recent) tire(); } });
    });
  }
  function tire() {
    if (!V.S.tok) return Promise.resolve();
    return appel("data_get").then(function (j) {
      if (!j || !j.data) return;
      Object.keys(j.data).forEach(function (c) {
        var d = j.data[c]; if (!CLES[c] || !d || d.v == null) return;
        if (!M[c] || d.t > M[c]) {
          enPull = true; try { localStorage.setItem(CLES[c], JSON.stringify(d.v)); } catch (e) {} enPull = false;
          M[c] = d.t; M[c + "_s"] = d.t; noteM();
          if (V.recharge && V.recharge[c]) V.recharge[c]();
        }
      });
      // données déjà sur l'appareil avant la synchronisation : envoyées si le compte n'a rien
      Object.keys(CLES).forEach(function (c) { if (!M[c] && !j.data[c] && localStorage.getItem(CLES[c])) { M[c] = Date.now(); noteM(); } });
      pousse();
    }).catch(function () {});
  }
  V.syncPlus = tire;
  // au démarrage, puis toutes les 2 minutes et quand on revient sur l'appli
  setTimeout(tire, 1500);
  setInterval(tire, 120000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tire(); });
})();
