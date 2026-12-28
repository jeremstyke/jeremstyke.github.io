// 29 nov 2026 (Jeremy) : mesure d'audience anonyme, comme sur ses autres sites (pages vues, sans cookie ni adresse IP).
(function(){
  var SITE = /jetboxmail\.com$/.test(location.hostname) ? 'jet' : 'tm';
  var SB = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/vcs_hits';
  var KEY = 'sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe';
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } }
  if (/[?&]moi=1/.test(location.search)) ls('aff_moi', '1');
  if (/[?&]moi=0/.test(location.search)) ls('aff_moi', '0');
  if (/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent) || ls('aff_moi') === '1') return;
  var vid = ls('aff_vid'); if (!vid) { vid = Math.random().toString(36).slice(2, 12); ls('aff_vid', vid); }
  var dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
  var ref = document.referrer ? (document.referrer.indexOf(location.host) > -1 ? 'interne' : document.referrer.split('/')[2] || '') : '';
  var p = location.pathname + (/[?&]src=/.test(location.search) ? '?src=' + (location.search.match(/[?&]src=([^&]*)/) || [])[1] : '');
  function hit(kind, target){ try { fetch(SB, {method: 'POST', keepalive: true, headers: {'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'}, body: JSON.stringify({site: SITE, kind: kind, path: p.slice(0, 290), ref: ref.slice(0, 290), dev: dev, vid: vid, target: (target || '').slice(0, 100)})}); } catch(e){} }
  hit('view');
  // 3 déc 2026 (Jeremy) : on compte aussi ce que les gens font vraiment, pour comparer avec PDF Démarches.
  // copie (copier l'adresse), nouvelle, ouvre (ouvrir un message), recu (un message arrive, une fois par visite),
  // envoi (écrire ou répondre), alias, alerte, prive (garder l'adresse), choisir (taper un nom).
  var faits = {};
  function une(kind, target){ if (faits[kind]) return; faits[kind] = 1; hit(kind, target); }
  window.atUne = une;
  var CLIC = {copy: 'copie', 'new': 'nouvelle', csend: 'envoi', 'o-alias': 'alias', push: 'alerte', 'o-alerte': 'alerte', 'o-prive': 'prive', 'o-pro': 'pro', 'o-tg': 'telegram', 'o-fav': 'favoris', 'o-ext': 'extension', 'f-ext': 'extension', 'nr-dom': 'autre_domaine', 'nr-sig': 'refus_signale'};
  document.addEventListener('click', function(e){
    var t = e.target.closest ? e.target.closest('button,a,li') : null; if (!t) return;
    if (CLIC[t.id]) return une(CLIC[t.id]);
    if (t.closest('#list') && t.tagName === 'LI') return une('ouvre');
    if (t.closest('#keep')) return une('prive');
  }, true);
  document.addEventListener('submit', function(e){ if (e.target && e.target.id === 'pickform') une('choisir'); }, true);
  function veille(){
    var l = document.getElementById('list'); if (!l) return;
    var n0 = l.children.length;
    new MutationObserver(function(){ if (l.children.length > n0) une('recu'); n0 = Math.max(n0, l.children.length); }).observe(l, {childList: true});
  }
  // 17 déc 2026 : « recu » est compté par inbox.js (seulement les vrais nouveaux e-mails)
})();

