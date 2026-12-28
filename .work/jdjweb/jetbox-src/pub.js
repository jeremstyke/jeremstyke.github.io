// 3 déc 2026 (Jeremy, 8h24) : plus de vente de pub en direct pour l'instant (page annonceurs et produits Gumroad en veille).
// Le bandeau ne montre que nos annonces maison, sans lien « Mettre votre pub ici » ni encart « Votre pub ici ».
// 3 déc 2026 (Jeremy) : les 2 bannières (468x60 et 300x250) sont remplacées par un seul bandeau collé en bas de l'écran,
// sur toutes les pages qui chargent ce script. Format 320x50 (image 320x50 ou 640x100), affiché jusqu'à 468 px de large.
// Un bandeau payé et validé passe en priorité (jusqu'à 3 en rotation). Sans bandeau payé, le bandeau montre au hasard
// nos propres annonces (NordVPN, Qui offre à qui jusqu'au 31 déc en français) ou « Votre pub ici ».
// Dessous, toujours le lien « Mettre votre pub ici ». Petite croix pour le fermer (pour la visite en cours).
// 3 déc 2026 (Jeremy, 8h30 : « enlève la pub manuelle ») : bandeau coupé sur les 2 sites, plus aucune annonce maison.
// Pour le rallumer, passer OFF à false. Les pubs viendront de The Moneytizer.
var OFF = true;
(function(){
  if (OFF) return;
  if (window.__pubjs) return; window.__pubjs = 1; // le script peut être inclus deux fois sur une page
  var SB = "https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/rpc/", K = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe";
  function rpc(n, b){ return fetch(SB + n, {method: "POST", keepalive: true, headers: {apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json"}, body: JSON.stringify(b || {})}).then(function(r){ return r.json(); }); }
  try { if (localStorage.getItem("at_pro") === "1") return; } catch(e) {}
  try { if (sessionStorage.getItem("at_bas_x") === "1") return; } catch(e) {}
  if (/\/(annonce-valider)\.html/.test(location.pathname)) return;
  var EN = document.documentElement.lang === "en";
  var ANN = EN ? "/advertise.html" : "/annoncer.html";
  var vus = {};
  function vue(id){ if (vus[id]) return; vus[id] = 1; rpc("tm_ad_hit", {p_id: id, p_kind: "v"}).catch(function(){}); }

  var CSS = ''
    + '#basad{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:1px solid #dde2ec;box-shadow:0 -4px 16px rgba(22,33,59,.08);padding:4px 8px calc(4px + env(safe-area-inset-bottom));font-family:inherit}'
    + '#basad .bh{display:flex;justify-content:space-between;align-items:center;max-width:320px;margin:0 auto 3px;font-size:10.5px;line-height:1.2;color:#8a93a8}'
    + '#basad .bh .br{display:flex;align-items:center;gap:6px}#basad .bh a{color:#2852b8;font-weight:600;text-decoration:none}#basad .bh a:hover{text-decoration:underline}'
    + '#basad .bx{width:22px;height:18px;padding:0;border:0;background:none;color:#8a93a8;font-size:18px;line-height:1;cursor:pointer;border-radius:50%}#basad .bx:hover{background:#eef2fa;color:#16213b}'
    + '#basad .bc{display:block;width:320px;max-width:100%;height:50px;margin:0 auto;overflow:hidden;border-radius:8px}'
    + '@media(min-width:700px){#basad .bc{width:468px;height:73px}#basad .bh{max-width:468px}}'
    + '#basad .bc img{display:block;width:100%;height:100%;object-fit:cover}'
    + 'body.basad{padding-bottom:84px}@media(min-width:700px){body.basad{padding-bottom:108px}}'
    + '.nv{display:flex;align-items:center;width:100%;height:100%;box-sizing:border-box;text-decoration:none;color:#fff;overflow:hidden;background:radial-gradient(120% 140% at 100% 0,#3e6ff0 0,#1d3f9e 45%,#0c1a45 100%);padding:0 10px;gap:8px;text-align:left;font-family:inherit}'
    + '.nv:hover{filter:brightness(1.08)}.nv svg{color:#7fe3b8;flex:none;width:26px;height:26px}.nv .nvt{flex:1;min-width:0;line-height:1.2}.nv b{display:block;color:#fff;font-size:13.5px}.nv .nvs{display:none;font-size:12px;color:#c9d6ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.nv .nvc{flex:none;background:#7fe3b8;color:#0c1a45;font-weight:700;border-radius:999px;white-space:nowrap;font-size:12px;padding:6px 10px}'
    + '@media(min-width:700px){.nv{padding:0 14px;gap:12px}.nv svg{width:34px;height:34px}.nv b{font-size:16px}.nv .nvs{display:block}.nv .nvc{font-size:14px;padding:9px 14px}}'
    + '.qq{background:radial-gradient(120% 140% at 100% 0,#e0464f 0,#a51d2d 45%,#4a0b16 100%)}.qq svg{color:#ffd77a}.qq .nvc{background:#ffd77a;color:#4a0b16}.qq .nvs{color:#ffc9c9}'
    + '.pubv2{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;box-sizing:border-box;border:1px dashed #b9c4dc;border-radius:8px;background:linear-gradient(135deg,#f9fafc,#eef2fa);color:#2852b8;text-decoration:none;font-size:12px;line-height:1.3}.pubv2 b{font-size:14px;color:#16213b}.pubv2:hover{border-color:#2852b8}'
    + 'html.pro #basad{display:none!important}';
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  var BOU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4 5.6v6.1c0 4.9 3.4 8.6 8 9.8 4.6-1.2 8-4.9 8-9.8V5.6z" fill="currentColor" opacity=".18"/><path d="M12 2.5 4 5.6v6.1c0 4.9 3.4 8.6 8 9.8 4.6-1.2 8-4.9 8-9.8V5.6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m8.5 12 2.4 2.4 4.6-4.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5" rx="1.6" fill="currentColor" opacity=".18" stroke="currentColor" stroke-width="1.6"/><path d="M2.8 9h18.4v-2.5a1 1 0 0 0-1-1H3.8a1 1 0 0 0-1 1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 5.5v15" stroke="currentColor" stroke-width="1.6"/><path d="M12 5.5C10.5 2.6 7 2.6 7.3 4.6 7.5 5.6 10 5.5 12 5.5zm0 0c1.5-2.9 5-2.9 4.7-.9-.2 1-2.7.9-4.7.9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  function nord(){
    var l = document.createElement("a"); l.className = "nv"; l.target = "_blank"; l.rel = "sponsored noopener";
    l.href = "https://go.nordvpn.net/aff_c?offer_id=15&aff_id=155375&source=" + (EN ? "jetboxmail" : "adresse-temporaire") + "-bandeau";
    l.innerHTML = BOU + (EN
      ? '<span class="nvt"><b>Public Wi-Fi? Stay protected.</b><span class="nvs">NordVPN encrypts your traffic and hides your IP.</span></span><span class="nvc">Try NordVPN</span>'
      : '<span class="nvt"><b>Wi-Fi public&nbsp;? Protégez-vous.</b><span class="nvs">NordVPN chiffre votre trafic et masque votre IP.</span></span><span class="nvc">Essayer NordVPN</span>');
    return l;
  }
  function qoaq(){
    var l = document.createElement("a"); l.className = "nv qq"; l.target = "_blank"; l.rel = "noopener";
    l.href = "https://qui-offre-a-qui.fr/?src=adresse-temporaire-bandeau";
    l.innerHTML = CAD + '<span class="nvt"><b>Père Noël secret : le tirage en ligne</b><span class="nvs">Gratuit, sans compte, chacun reçoit son nom par e-mail.</span></span><span class="nvc">Faire le tirage</span>';
    return l;
  }
  function libre(){
    var l = document.createElement("a"); l.className = "pubv2"; l.href = ANN + "?src=bandeau";
    l.innerHTML = EN ? '<b>Your banner here</b><span>$10 for 30 days</span>' : '<b>Votre bannière ici</b><span>9 € TTC pour 30 jours</span>';
    return l;
  }
  function payee(a){
    var l = document.createElement("a"); l.href = a.link; l.target = "_blank"; l.rel = "sponsored noopener";
    var im = new Image(); im.src = a.img; im.alt = a.alt || (EN ? "Ad" : "Annonce"); im.width = 320; im.height = 50;
    l.appendChild(im); l.onclick = function(){ rpc("tm_ad_hit", {p_id: a.id, p_kind: "c"}).catch(function(){}); };
    vue(a.id); return l;
  }

  var noel = !EN && Date.now() < new Date("2027-01-01T00:00:00+01:00").getTime();
  var bar, box, lab;
  function monte(){
    bar = document.createElement("div"); bar.id = "basad"; bar.setAttribute("role", "complementary"); bar.setAttribute("aria-label", EN ? "Ad" : "Annonce");
    bar.innerHTML = '<div class="bh"><span id="basl"></span><span class="br"><button class="bx" type="button" aria-label="' + (EN ? "Close" : "Fermer") + '">&times;</button></span></div><div class="bc" id="basc"></div>';
    document.body.appendChild(bar); document.body.classList.add("basad");
    box = bar.querySelector("#basc"); lab = bar.querySelector("#basl");
    bar.querySelector(".bx").onclick = function(){ bar.remove(); document.body.classList.remove("basad"); try { sessionStorage.setItem("at_bas_x", "1"); } catch(e) {} };
  }
  function montre(el, loue){ box.innerHTML = ""; box.appendChild(el); lab.textContent = loue ? (EN ? "Ad space for rent" : "Emplacement à louer") : (EN ? "Ad" : "Annonce"); }

  function tourne(ads){
    monte();
    var i = Math.floor(Math.random() * Math.max(1, ads.length)), der = -1;
    var maison = noel ? ["nord", "qoaq"] : ["nord"];
    function pas(){
      if (!document.body.contains(bar)) return;
      if (ads.length) { if (ads.length > 1 || !box.querySelector("img")) montre(payee(ads[i++ % ads.length]), false); return; }
      // sans annonce payée : nos annonces ou « Votre pub ici », au hasard (jamais 2 fois la même annonce maison de suite)
      var j = Math.floor(Math.random() * maison.length); if (maison.length > 1 && j === der) j = (j + 1) % maison.length; der = j;
      montre(maison[j] === "nord" ? nord() : qoaq(), false);
    }
    pas();
    setInterval(function(){ if (!document.hidden) pas(); }, 10000);
  }
  function go(){
    rpc("tm_ad_active").then(function(ads){ tourne((ads || []).filter(function(a){ return a.slot === "bas"; })); }).catch(function(){ tourne([]); });
  }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
