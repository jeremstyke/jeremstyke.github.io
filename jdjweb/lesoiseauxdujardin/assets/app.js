(function(){
  var SITE = 'oiseaux';
  var SB = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/vcs_hits';
  var KEY = 'sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe';
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } }
  if (/[?&]moi=1/.test(location.search)) ls('loj_moi', '1');
  if (/[?&]moi=0/.test(location.search)) ls('loj_moi', '0');
  var bot = (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|google-|googleother|inspection|mediapartners|pagespeed|gtmetrix/i.test(navigator.userAgent));
  var vid = ls('loj_vid'); if (!vid) { vid = Math.random().toString(36).slice(2, 12); ls('loj_vid', vid); }
  var dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
  var ref = document.referrer ? (document.referrer.indexOf(location.host) > -1 ? 'interne' : document.referrer.split('/')[2] || '') : '';
  function hit(kind, target){
    if (bot || ls('loj_moi') === '1') return;
    var body = JSON.stringify({site: SITE, kind: kind, path: location.pathname.slice(0, 290), ref: ref.slice(0, 290), dev: dev, vid: vid, target: (target || '').slice(0, 290)});
    try { fetch(SB, {method: 'POST', keepalive: true, headers: {'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'}, body: body}); } catch(e){}
  }
  hit('view');
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="amazon.fr"]');
    if (a) { var m = a.href.match(/[?&]k=([^&]+)/); hit('amz', m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : a.href.split('?')[0]); }
  }, true);
  // Guide PDF contre e-mail
  document.querySelectorAll('.pdf-form').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var mail = f.email.value.trim(); if (!/^\S+@\S+\.\S+$/.test(mail)) return;
      var btn = f.querySelector('button'); btn.disabled = true;
      function ok(){ f.querySelector('.pdf-ok').hidden = false; btn.hidden = true; hit('lead', f.dataset.src); }
      if (ls('loj_moi') === '1') { ok(); return; }
      fetch(SB.replace('vcs_hits', 'vcs_leads'), {method: 'POST', headers: {'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'},
        body: JSON.stringify({email: mail.slice(0, 200), news: f.news.checked, source: SITE + '-' + f.dataset.src})}).then(ok, ok);
    });
  });
  document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('a[href$=".pdf"]'); if (a) hit('pdf', location.pathname); });
  var tb = document.getElementById('txt-size');
  if (tb) {
    var big = document.documentElement.classList.contains('big');
    tb.setAttribute('aria-pressed', big ? 'true' : 'false');
    tb.addEventListener('click', function(){
      big = document.documentElement.classList.toggle('big');
      tb.setAttribute('aria-pressed', big ? 'true' : 'false');
      ls('loj_big', big ? '1' : '0');
    });
  }
})();

/* Encart Audible (18 déc 2026) : un seul par page, sur les pages de contenu, jamais si la page a déjà un lien Audible. */
(function(){try{
  var m=document.querySelector('main')||document.body; if(!m||document.getElementById('aud-box'))return;
  if(document.querySelector('a[href*="audible"]'))return;
  var ps=m.querySelectorAll('p'); if(ps.length<6)return;
  var hs=m.querySelectorAll('h2'), ref=hs.length>=3?hs[2]:(hs.length?hs[hs.length-1]:null);
  if(ref){var ins=m.querySelectorAll('input,select,textarea,button[type=submit]');for(var i=0;i<ins.length;i++){if(ins[i].compareDocumentPosition(ref)&4){ref=null;break;}}} /* outil avant ce titre : l'encart va en bas */
  var d=document.createElement('aside'); d.id='aud-box';
  d.setAttribute('style','margin:26px 0;padding:18px 20px;border-radius:14px;background:#fff7e6;border:1px solid #f3d9a4;color:#3b2a06;font-size:16px;line-height:1.55');
  d.innerHTML='<div style="font-weight:800;font-size:18px;margin:0 0 6px">🎧 La nature à écouter</div><p style="margin:0 0 12px">Envie d&#39;en apprendre plus sur les oiseaux et la nature en promenade ou au jardin ? Avec l&#39;essai gratuit d&#39;Audible, vous avez un livre audio offert, c&#39;est résiliable à tout moment, et vous le gardez même après.</p><a href="https://www.amazon.fr/hz/audible/mlp?actionCode=AMSTM1450129210001&tag=lesoiseauxdujardin-21" rel="sponsored nofollow noopener" target="_blank" data-aud="oiseaux" style="display:inline-block;background:#f59e0b;color:#1f1300;font-weight:800;padding:11px 18px;border-radius:10px;text-decoration:none">Essayer Audible gratuitement</a><div style="font-size:12.5px;color:#7a6234;margin-top:8px">Lien partenaire Amazon : le site peut toucher une commission, sans frais pour vous.</div>';
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(d,ref); else m.appendChild(d);
}catch(e){}})();
