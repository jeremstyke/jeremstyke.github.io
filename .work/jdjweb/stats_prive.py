# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : page de stats détaillées PRIVÉE, jdjweb.app/stats/ (noindex, lien discret en bas de l'accueil).
# Les chiffres viennent des fonctions jdj_stats_prive(cle) des deux projets Supabase : sans la bonne clé, elles ne renvoient rien.
# La clé arrive par le lien envoyé à Jeremy (#k=...), puis reste dans ce navigateur (localStorage). Aucune clé dans ce fichier.

PAGE = r'''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stats JDJWeb</title><meta name="robots" content="noindex,nofollow"><link rel="icon" href="/favicon.ico"><meta name="theme-color" content="#2F5BEA">
<style>
:root{--bg:#F6F5F2;--ink:#14161B;--mu:#5D6270;--card:#fff;--line:#E5E2DA;--b:#2F5BEA;--ok:#1F8A4C;--ko:#C2412D}
@media (prefers-color-scheme:dark){:root{--bg:#121318;--ink:#EEF0F4;--mu:#A3A8B4;--card:#1B1D24;--line:#2A2D36}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.w{max-width:1100px;margin:0 auto;padding:18px 16px 60px}
h1{font-size:24px;margin:0}h2{font-size:19px;margin:30px 0 12px}h3{font-size:16px;margin:0}
.top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.mu{color:var(--mu);font-size:13px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px}
.k{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px}.k b{display:block;font-size:28px;line-height:1.1;font-variant-numeric:tabular-nums}.k span{color:var(--mu);font-size:13px}
.tr{display:inline-block;font-size:12px;font-weight:700;border-radius:99px;padding:2px 7px;margin-left:6px;vertical-align:middle}.up{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}.dn{background:color-mix(in srgb,var(--ko) 15%,transparent);color:var(--ko)}
.box{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px}
svg{display:block;width:100%;height:auto}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.c{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;border-top:4px solid var(--c,var(--b))}
.ch{display:flex;align-items:center;gap:10px}.ch img{width:30px;height:30px;border-radius:8px}.ch .big{margin-left:auto;text-align:right}.ch .big b{font-size:24px;font-variant-numeric:tabular-nums}
.row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 10px}.row div{background:color-mix(in srgb,var(--c,var(--b)) 7%,transparent);border-radius:10px;padding:6px 8px}.row b{display:block;font-variant-numeric:tabular-nums}.row span{font-size:11.5px;color:var(--mu)}
.src{display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--line);margin:4px 0 6px}.src i{display:block;height:100%}
.leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--mu)}.leg em{font-style:normal;display:inline-flex;align-items:center;gap:5px}.leg em:before{content:"";width:9px;height:9px;border-radius:3px;background:var(--d)}
details{margin-top:8px}summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--b)}ol{margin:6px 0 0;padding-left:20px;font-size:13px}ol li{display:flex;justify-content:space-between;gap:10px}ol li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apps{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.ap{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px}.ap img{width:44px;height:44px;border-radius:11px}.ap div{font-size:13px;color:var(--mu)}.ap b{color:var(--ink);font-size:15px}
button{font:700 14px system-ui,-apple-system,sans-serif;border:0;border-radius:12px;padding:10px 14px;background:#FFC93C;color:#14161B;cursor:pointer}
.login{max-width:360px;margin:20vh auto;text-align:center}.login input{width:100%;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line);margin:12px 0;background:var(--card);color:var(--ink)}
#err{color:var(--ko)}
.tw{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.tb{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.tb th,.tb td{padding:11px 10px;border-bottom:1px solid var(--line);text-align:right;font-size:15px}
.tb th{text-align:left;font-weight:600}.tb thead td,.tb thead th{font-size:12.5px;color:var(--mu);font-weight:700;padding:9px 10px}
.tb tbody tr:last-child th,.tb tbody tr:last-child td{border-bottom:1px solid var(--line)}
.tb tfoot th,.tb tfoot td{font-weight:800;border-bottom:0}
.tb td.hl{font-weight:800;color:var(--b)}.tb thead td.hl{color:var(--b)}
.nm{display:flex;align-items:center;gap:9px;min-width:0}.nm img{width:26px;height:26px;border-radius:7px;flex:none}.nm span{overflow:hidden;text-overflow:ellipsis}
.nm small{display:block;color:var(--mu);font-size:12px;font-weight:500}
tr.si{cursor:pointer}tr.si:hover,tr.si.open{background:color-mix(in srgb,var(--c) 7%,transparent)}
tr.si th span span:after{content:" ›";color:var(--mu)}tr.si.open th span span:after{content:" ⌄"}
tr.dt td{padding:0 8px 10px;text-align:left;background:color-mix(in srgb,var(--line) 30%,transparent)}tr.dt .c{border-top-width:0;border-radius:0 0 14px 14px}
tr.dt .ch{display:none}tr.dt .row{display:none}tr.dt .c{padding-top:12px}
.k.hl b{color:var(--b)}
@media (max-width:520px){.tb th,.tb td{padding:10px 6px;font-size:14px}.nm img{width:22px;height:22px}.kpis{grid-template-columns:repeat(2,1fr)}}
</style></head><body><div class="w" id="app"><p class="mu">Chargement…</p></div>
<script>
(function(){
var A=document.getElementById('app'),H='https://jdjweb.app',G='https://jeremstyke.github.io',f=new Intl.NumberFormat('fr-FR');
var m=location.hash.match(/k=([A-Za-z0-9_-]{20,})/);try{if(m){localStorage.setItem('jdj_k',m[1]);history.replaceState(null,'',location.pathname)}}catch(e){}
var K='';try{K=localStorage.getItem('jdj_k')||''}catch(e){}
var SITES={cvlibre:['CVLibre','cvlibre','#2F5BEA'],cvlibre_en:['CVLibre (anglais)','cvlibre','#5B7BEF'],qoaq:['Qui offre à qui','qoaq','#1F7A57'],demarches:['PDF Démarches','demarches','#17784A'],oiseaux:['Les oiseaux du jardin','oiseaux','#3F7D3A'],
jetbox:['Jetbox Mail','jetbox','#2852B8'],qrcode:['QR Code Panda','qr','#2D3FD3'],vieillir:['Vieillir chez soi','vieillir','#2F7D8C'],bebe:['Ma liste bébé','bebe','#D9668A'],hop:['Hoplien','hoplien','#2F4BFF'],
mariage:['Ma liste mariage','mariage','#B0814F'],surfswap:['SurfSwap','surfswap','#6B46C1'],notecork:['NoteCork','notecork','#B07A2A']};
var SRC=[['moteurs','Google et moteurs','#2F5BEA'],['reseaux','Réseaux et pubs','#E8A53A'],['sites','Autres sites','#1F8A4C'],['direct','Direct','#9AA0AE'],['autres','Autres provenances','#B8BCC6'],['interne','Interne','#D6D3CB']];
function login(msg){A.innerHTML='<div class="login"><h1>Stats JDJWeb</h1><p class="mu">Page privée. Ouvre le lien reçu, ou colle ta clé.</p><input id="kk" type="password" autocomplete="current-password" placeholder="Clé"><button id="go">Voir les stats</button><p id="err">'+(msg||'')+'</p></div>';
 document.getElementById('go').onclick=function(){var v=document.getElementById('kk').value.trim();try{localStorage.setItem('jdj_k',v)}catch(e){}K=v;load()}}
function rpc(u,k){return fetch(u+'/rest/v1/rpc/jdj_stats_prive',{method:'POST',headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json'},body:JSON.stringify({cle:K})}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
function tr(a,b){if(!b)return '';var p=Math.round((a-b)/b*100);return '<span class="tr '+(p>=0?'up':'dn')+'">'+(p>=0?'+':'')+p+' %</span>'}
function E(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function chart(days){var W=1000,Hh=220,P=28,n=days.length;if(!n)return '';var max=Math.max.apply(null,days.map(function(d){return d.t}))||1,bw=(W-P*2)/n;
 var s='<svg viewBox="0 0 '+W+' '+(Hh+30)+'" role="img" aria-label="Visites par jour">';
 [0,.5,1].forEach(function(g){var y=P+(Hh-P)*(1-g);s+='<line x1="'+P+'" x2="'+(W-P)+'" y1="'+y+'" y2="'+y+'" stroke="currentColor" opacity=".12"/><text x="0" y="'+(y+4)+'" font-size="12" fill="currentColor" opacity=".55">'+f.format(Math.round(max*g))+'</text>'});
 days.forEach(function(d,i){var h=(Hh-P)*d.t/max,x=P+i*bw+bw*.15;s+='<rect x="'+x+'" y="'+(Hh-h)+'" width="'+(bw*.7)+'" height="'+h+'" rx="3" fill="#2F5BEA"><title>'+d.day+' : '+f.format(d.t)+' visites</title></rect>';
  if(i%5==0||i==n-1)s+='<text x="'+(x+bw*.35)+'" y="'+(Hh+18)+'" font-size="12" text-anchor="middle" fill="currentColor" opacity=".55">'+d.day.slice(8,10)+'/'+d.day.slice(5,7)+'</text>'});
 return s+'</svg>'}
function card(key,o){var m=SITES[key]||[key,'',''],S=o.sources||{},tot=0;SRC.forEach(function(x){tot+=S[x[0]]||0});
 var bar=tot?SRC.map(function(x){return '<i style="width:'+((S[x[0]]||0)/tot*100)+'%;background:'+x[2]+'" title="'+x[1]+'"></i>'}).join(''):'';
 var leg=tot?SRC.filter(function(x){return S[x[0]]}).map(function(x){return '<em style="--d:'+x[2]+'">'+x[1]+' '+Math.round(S[x[0]]/tot*100)+' %</em>'}).join(''):'';
 var top=(o.top||[]).map(function(p){return '<li><span>'+E(p[0])+'</span><b>'+f.format(p[1])+'</b></li>'}).join(''),refs=(o.refs||[]).map(function(p){return '<li><span>'+E(p[0])+'</span><b>'+f.format(p[1])+'</b></li>'}).join('');
 return '<div class="c" style="--c:'+m[2]+'"><div class="ch">'+(m[1]?'<img src="'+H+'/logos/'+m[1]+'.png" alt="">':'')+'<h3>'+m[0]+'</h3><div class="big"><b>'+f.format(o.j30||0)+'</b>'+tr(o.j30||0,o.p30||0)+'<div class="mu">visites sur 30 jours</div></div></div>'+
 '<div class="row"><div><b>'+f.format(o.auj||0)+'</b><span>aujourd\'hui</span></div><div><b>'+f.format(o.hier||0)+'</b><span>hier</span></div><div><b>'+f.format(o.j7||0)+'</b><span>7 jours</span></div><div><b>'+(o.mobile!=null?o.mobile+' %':'-')+'</b><span>mobile</span></div></div>'+
 '<div class="mu">'+[o.uniques!=null?f.format(o.uniques)+' visiteurs uniques':'',o.pages!=null?f.format(o.pages)+' pages vues':'',o.amazon?f.format(o.amazon)+' clics Amazon (aujourd\'hui '+(o.amazon_auj||0)+', hier '+(o.amazon_hier||0)+')':''].filter(Boolean).join(' · ')+'</div>'+
 (bar?'<div class="src">'+bar+'</div><div class="leg">'+leg+'</div>':'')+(o.extra||'')+
 (o.top_auj&&o.top_auj.length?'<details><summary>Pages vues hier et aujourd\'hui</summary><ol>'+o.top_auj.map(function(p){return '<li><span>'+E(p[0])+'</span><b>'+f.format(p[1])+'</b></li>'}).join('')+'</ol></details>':'')+(top?'<details><summary>Pages les plus vues (30 jours)</summary><ol>'+top+'</ol></details>':'')+(refs?'<details><summary>D\'où ils viennent</summary><ol>'+refs+'</ol></details>':'')+'</div>'}
function load(){if(!K)return login();
 Promise.all([rpc('https://txvrlvcxfnylnrpdrxtt.supabase.co','sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe'),rpc('https://zltqrnflowxkycrjmhbx.supabase.co','sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr')]).then(function(r){
  var a=r[0],c=r[1];if(!a||!a.ok)return login(a?'Clé incorrecte.':'Impossible de charger les stats, réessaie.');c=c&&c.ok?c:null;
  var S=a.sites||{},byday={};(a.jours||[]).forEach(function(d){byday[d.day]=(byday[d.day]||0)+(+d.total||0)});
  if(c){(c.jours||[]).forEach(function(d){byday[d.day]=(byday[d.day]||0)+(+d.fr||0)+(+d.en||0)});
   var ac=c.actions||{},ret=c.retours||{},nouv=ret.nouveau||0,rev=0;Object.keys(ret).forEach(function(k){if(k.indexOf('retour')==0)rev+=ret[k]});
   S.cvlibre={j30:c.fr.j30,p30:c.fr.p30,j7:c.fr.j7,auj:c.fr.auj,hier:c.fr.hier,top:c.fr.top,top_auj:c.fr.top_auj,sources:{moteurs:c.fr.google,autres:Math.max(0,c.fr.j30-c.fr.google)},
    extra:'<div class="mu" style="margin-top:8px">'+f.format(ac.cv_start||0)+' CV commencés · '+f.format((ac.pdf||0)+(ac.pdf_direct||0))+' PDF · '+f.format(ac.word||0)+' Word · '+f.format((ac.lettre_pdf||0)+(ac.word_lettre||0))+' lettres · '+f.format(ac.offre_recherche||0)+' recherches d\'offres'+'<br>CV commencés : aujourd\'hui '+((c.actions_auj||{}).cv_start||0)+', hier '+((c.actions_hier||{}).cv_start||0)+' · PDF : aujourd\'hui '+(((c.actions_auj||{}).pdf||0)+((c.actions_auj||{}).pdf_direct||0))+', hier '+(((c.actions_hier||{}).pdf||0)+((c.actions_hier||{}).pdf_direct||0))+(nouv?' · '+Math.round(rev/(rev+nouv)*100)+' % de visiteurs qui reviennent':'')+'</div>'};
   S.cvlibre_en={j30:c.en.j30,p30:c.en.p30,j7:c.en.j7,auj:c.en.auj,hier:c.en.hier,top:c.en.top,sources:{moteurs:c.en.google,autres:Math.max(0,c.en.j30-c.en.google)}}}
  var days=Object.keys(byday).sort().slice(-30).map(function(d){return{day:d,t:byday[d]}});
  var keys=Object.keys(S).sort(function(x,y){return(S[y].j30||0)-(S[x].j30||0)});
  var sum=function(k){return keys.reduce(function(t,x){return t+(+S[x][k]||0)},0)},t30=sum('j30'),p30=sum('p30'),t7=sum('j7'),tau=sum('auj'),thi=sum('hier'),pv=sum('pages');
  var mob=0,mw=0;keys.forEach(function(x){if(S[x].mobile!=null){mob+=S[x].mobile*(S[x].j30||0);mw+=S[x].j30||0}});mob=mw?Math.round(mob/mw):null;
  var mo=0,so=0;keys.forEach(function(x){var s=S[x].sources||{};mo+=s.moteurs||0;so+=(s.moteurs||0)+(s.reseaux||0)+(s.sites||0)+(s.direct||0)+(s.autres||0)});
  var X=a.apps||{};
  var now=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  var N=function(v){return v==null?'<span class="mu">-</span>':f.format(v)};
  var rows=keys.map(function(x,i){var o=S[x],m=SITES[x]||[x,'',''];
   return '<tr class="si" data-i="'+i+'" style="--c:'+m[2]+'"><th><span class="nm">'+(m[1]?'<img src="'+H+'/logos/'+m[1]+'.png" alt="">':'')+'<span>'+m[0]+'</span></span></th><td class="hl">'+N(o.auj)+'</td><td>'+N(o.hier)+'</td><td>'+N(o.j7)+'</td><td>'+N(o.j30)+'</td></tr>'+
    '<tr class="dt" id="d'+i+'" hidden><td colspan="5">'+card(x,o)+'</td></tr>'}).join('');
  var apps=[];
  if(c)apps.push(['cvlibre','CVLibre','ouvertures de l\'appli iPhone',c.appli.auj,c.appli.hier,c.appli.ouvertures]);
  apps.push(['quioffreaqui','Qui offre à qui','tirages (site et appli)',X.tirages_auj,X.tirages_hier,X.tirages30]);
  apps.push(['jetboxmail','Jetbox Mail','boîtes ouvertes (site, extension, bot)',X.boites_auj,X.boites_hier,X.boites30]);
  apps.push(['qrcodepanda','QR Code Panda','scans de QR dynamiques',null,null,X.qr_scans30]);
  apps.push(['dailyblocks','Daily Blocks','parties enregistrées',null,null,X.db_parties30]);
  A.innerHTML='<div class="top"><h1>Stats JDJWeb</h1><a class="mu" href="/">Accueil</a></div><div class="mu">Mis à jour à '+now+'. Tes propres visites ne sont pas comptées.</div>'+
   '<div class="kpis"><div class="k hl"><b>'+f.format(tau)+'</b><span>aujourd\'hui</span></div><div class="k"><b>'+f.format(thi)+'</b><span>hier</span></div><div class="k"><b>'+f.format(t7)+'</b><span>7 jours</span></div><div class="k"><b>'+f.format(t30)+'</b><span>30 jours</span></div></div>'+
   '<h2>Visites par site</h2><div class="tw"><table class="tb"><thead><tr><th>Site</th><td class="hl">Auj.</td><td>Hier</td><td>7 j</td><td>30 j</td></tr></thead><tbody>'+rows+'</tbody>'+
   '<tfoot><tr><th>Total</th><td class="hl">'+f.format(tau)+'</td><td>'+f.format(thi)+'</td><td>'+f.format(t7)+'</td><td>'+f.format(t30)+'</td></tr></tfoot></table></div>'+
   '<p class="mu">Touche un site pour voir le détail : d\'où viennent les gens, mobile, pages vues.</p>'+
   '<h2>Applis et services</h2><p class="mu">Seule la ligne CVLibre vient de l\'appli iPhone. Les autres chiffres sont ceux des serveurs, partagés entre le site, l\'appli, l\'extension et le bot.</p><div class="tw"><table class="tb"><thead><tr><th>Service</th><td class="hl">Auj.</td><td>Hier</td><td>30 j</td></tr></thead><tbody>'+
    apps.map(function(a){return '<tr><th><span class="nm"><img src="'+G+'/apps/'+a[0]+'/icon-96.png" alt=""><span>'+a[1]+'<small>'+a[2]+'</small></span></span></th><td class="hl">'+N(a[3])+'</td><td>'+N(a[4])+'</td><td>'+N(a[5])+'</td></tr>'}).join('')+'</tbody></table></div>'+
   '<h2>Visites par jour</h2><div class="box">'+chart(days)+'</div>'+
   '<p class="mu" style="margin-top:24px"><a href="#" id="out" class="mu">Oublier la clé sur cet appareil</a></p>';
  [].forEach.call(document.querySelectorAll('tr.si'),function(r){r.onclick=function(){var d=document.getElementById('d'+r.dataset.i);d.hidden=!d.hidden;r.classList.toggle('open',!d.hidden)}});
  document.getElementById('out').onclick=function(e){e.preventDefault();try{localStorage.removeItem('jdj_k')}catch(x){}K='';login()};
 })}
load();
})();
</script></body></html>'''


def ecrire(dest):
    import os
    os.makedirs(os.path.join(dest, 'stats'), exist_ok=True)
    open(os.path.join(dest, 'stats', 'index.html'), 'w', encoding='utf-8').write(PAGE)
