# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « quand on invite notre parent, ça doit faire une super belle page ») :
# jdjweb.app/monsuivibebe/rejoindre/#f=<famille>&r=parent|garde&de=<prénom de celui qui invite>
# Le prénom et l'âge du bébé viennent de la RPC publique msb_invitation (prénoms seulement).
from msb_accueil import NUAGE, APPLE, BOUTON_ANDROID, tel

SUPA = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/rpc/msb_invitation'
CLE = 'sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe'   # clé publique (publishable)


def page(store, vivant, mail):
    bouton = ('<a class="store" href="%s">%s<span><small>Télécharger dans</small>l\'App Store</span></a>' % (store, APPLE)) if vivant else \
             ('<span class="store off">%s<span><small>Bientôt dans</small>l\'App Store</span></span>' % APPLE)
    bouton = '<span class="stores">' + bouton + BOUTON_ANDROID + '</span>'
    t = '''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tu es invité à suivre bébé | Tibou : suivi bébé</title>
<meta name="description" content="On t'invite à suivre bébé dans Tibou : suivi bébé. Biberons, couches et dodos partagés en direct. Gratuit (financé par la pub), sans compte.">
<meta name="robots" content="noindex"><link rel="canonical" href="https://jdjweb.app/monsuivibebe/rejoindre/">
<link rel="icon" href="/monsuivibebe/icone.png"><link rel="apple-touch-icon" href="/monsuivibebe/icone.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tibou : suivi bébé">
<meta property="og:title" content="Tu es invité à suivre bébé 🍼"><meta property="og:description" content="Biberons, couches et dodos partagés en direct, dans l'appli gratuite Tibou : suivi bébé.">
<meta property="og:image" content="https://jdjweb.app/monsuivibebe/invitation.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="apple-itunes-app" content="app-id=6855256110">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
:root{--fond:#EEF4FF;--encre:#26244A;--doux:#5F5C84;--violet:#5B4BDB;--vpale:#E6E1FF;--peche:#FFE1D2;--menthe:#D3F0E6;--ciel:#D9EEFF;--rose:#FFE0EA;--miel:#FFF1C9}
*{box-sizing:border-box}body{margin:0;background:var(--fond);color:var(--encre);font:600 17px/1.6 Nunito,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:Fredoka,system-ui,sans-serif;font-weight:600;line-height:1.12;margin:0}a{color:var(--violet)}
.w{max-width:1080px;margin:0 auto;padding:0 22px}
.ciel{position:relative;overflow:hidden;background:linear-gradient(180deg,#CFE2FF 0%,#E4EEFF 55%,var(--fond) 100%);padding:22px 0 40px}
.ciel .n{position:absolute;width:90px;opacity:.9;z-index:0}.ciel .w{position:relative;z-index:1}.ciel .n svg{width:100%}.n1{left:6%;top:90px}.n2{right:8%;top:40px;width:120px!important}.n3{right:30%;top:300px;width:64px!important;opacity:.6!important}
@media (prefers-reduced-motion:no-preference){.ciel .n{animation:flotte 7s ease-in-out infinite}.n2{animation-delay:-3s!important}.n3{animation-delay:-5s!important}@keyframes flotte{50%{transform:translateY(-10px)}}}
.marque{display:flex;align-items:center;gap:10px;font:600 20px Fredoka,sans-serif;color:var(--encre);text-decoration:none;position:relative}.marque img{width:40px;height:40px;border-radius:11px}
.hero{position:relative;display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center;padding-top:34px}
.carteb{display:inline-flex;align-items:center;gap:14px;background:#fff;border-radius:22px;padding:10px 20px 10px 10px;box-shadow:0 16px 34px -18px rgba(38,36,74,.4);margin-bottom:22px}
.carteb .av{width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font:600 26px Fredoka,sans-serif;color:#fff;background:var(--violet)}
.carteb .av+.av{margin-left:-24px;border:3px solid #fff}.carteb b{display:block;font:600 19px Fredoka,sans-serif}.carteb #age{display:block;color:var(--doux);font-size:14px}#avs{display:flex}
.hero h1{font-size:clamp(36px,5.4vw,60px);letter-spacing:-.4px}.hero h1 em{font-style:normal;color:var(--violet)}
.hero .sous{font-size:19px;color:var(--doux);margin:16px 0 26px;max-width:32em}
.cta{display:inline-flex;align-items:center;justify-content:center;gap:10px;background:var(--violet);color:#fff;text-decoration:none;border-radius:18px;padding:17px 28px;font:800 19px Nunito,sans-serif;box-shadow:0 14px 28px -12px rgba(91,75,219,.7);min-height:56px}
.cta:focus-visible,.store:focus-visible,.copier:focus-visible{outline:3px solid var(--encre);outline-offset:3px}
.stores{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}.store{display:inline-flex;align-items:center;gap:12px;background:var(--encre);color:#fff;text-decoration:none;border-radius:16px;padding:12px 22px 12px 18px;font:700 19px Nunito,sans-serif;line-height:1.1}
.store small{display:block;font-size:12px;font-weight:700;opacity:.8}.store.off{background:#fff;color:var(--encre);border:2px dashed #C9CFEA}
.vis{position:relative;height:560px}.tel{margin:0;position:absolute;width:262px;border-radius:44px;background:#1c1b2b;padding:9px;box-shadow:0 30px 60px -20px rgba(38,36,74,.45)}
.tel img{display:block;width:100%;height:auto;border-radius:36px}.vis .a{left:50%;transform:translateX(-50%) rotate(-3deg);z-index:2}
.bulle{position:absolute;z-index:3;background:#fff;border-radius:18px;padding:10px 14px;font-weight:800;font-size:14px;box-shadow:0 12px 28px -12px rgba(38,36,74,.35);white-space:nowrap}
.bulle.b1{left:0;top:110px}.bulle.b2{right:0;bottom:90px}
.etapes{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:40px 0}
.etape{background:#fff;border-radius:28px;padding:28px}.etape .num{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font:600 22px Fredoka,sans-serif;background:var(--vpale);color:var(--violet);margin-bottom:14px}
.etape h2{font-size:24px;margin-bottom:8px}.etape p{color:var(--doux);margin:0 0 18px}
.copier{background:none;border:2px solid var(--vpale);border-radius:14px;padding:11px 16px;font:800 15px Nunito,sans-serif;color:var(--encre);cursor:pointer;min-height:44px;margin-top:12px}
.aide{font-size:14px;color:var(--doux);margin-top:10px}
.titre2{font-size:clamp(28px,3.4vw,38px);text-align:center;margin:60px 0 26px}
.tuiles{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.tuile{border-radius:26px;padding:24px}.tuile i{font-style:normal;font-size:32px;display:block;margin-bottom:8px}
.tuile b{display:block;font:600 20px Fredoka,sans-serif;margin-bottom:6px}.tuile span{color:#4a4870}
.rass{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:40px 0 0}.rass span{background:#fff;border-radius:999px;padding:9px 16px;font-weight:800;font-size:15px}
.err{background:#fff;border-radius:28px;padding:30px;margin:30px 0;display:none}
footer{margin:60px 0 40px;text-align:center;color:var(--doux);font-size:14px}footer a{color:var(--doux)}
@media (max-width:860px){.n3,.n1{display:none}.n2{top:70px!important;width:90px!important}.hero{grid-template-columns:1fr;text-align:left}.vis{height:480px}.etapes,.tuiles{grid-template-columns:1fr}.tel{width:230px}.bulle.b1{left:2%;top:40px}}
</style></head><body>
<div class="ciel"><span class="n n1">%(nuage)s</span><span class="n n2">%(nuage)s</span><span class="n n3">%(nuage)s</span>
<div class="w"><a class="marque" href="/monsuivibebe/"><img src="/monsuivibebe/icone.png" alt="">Tibou : suivi bébé</a>
<div class="hero"><div>
<div class="carteb" id="bebe" hidden><span id="avs"></span><span><b id="nom"></b><span id="age"></span></span></div>
<h1 id="titre">Tu es invité à suivre <em>bébé</em></h1>
<p class="sous" id="sous">Biberons, couches, dodos, soins : tout ce qui est noté apparaît chez toi en direct. Plus besoin de demander « il a mangé quand ? ».</p>
<a class="cta" id="ouvrir" href="monsuivibebe://rejoindre">Rejoindre le suivi</a>
<p class="aide" id="aide">Le bouton ouvre l'appli. Pas encore installée ? Commence par l'étape 1 juste en dessous.</p>
</div>
<div class="vis" aria-hidden="true">%(tel)s<span class="bulle b1">🍼 Biberon 150 ml, il y a 2 h</span><span class="bulle b2">😴 Dort depuis 45 min</span></div>
</div></div></div>
<main class="w">
<div class="err" id="err"><h2>Ce lien d'invitation est incomplet</h2><p class="aide" style="font-size:17px">Demande à la personne qui t'a invité de te renvoyer le lien depuis l'onglet Famille de l'appli.</p></div>
<div class="etapes" id="etapes">
<div class="etape"><div class="num">1</div><h2>Installe l'appli</h2><p>Gratuite grâce à la pub, sans compte, sans e-mail. Juste ton prénom.</p>%(bouton)s</div>
<div class="etape"><div class="num">2</div><h2>Ouvre l'invitation</h2><p>Reviens sur cette page et touche le bouton : tu arrives directement dans le suivi.</p>
<a class="cta" id="ouvrir2" href="monsuivibebe://rejoindre">Rejoindre le suivi</a><br>
<button class="copier" id="copier" type="button">Copier le lien</button>
<p class="aide">Si le bouton ne marche pas : copie le lien, puis dans l'appli touche « J'ai reçu une invitation » et colle-le.</p></div>
</div>
<h2 class="titre2" id="t2">Ce que vous partagerez</h2>
<div class="tuiles" id="tuiles">
<div class="tuile" style="background:var(--peche)"><i>🍼</i><b>Les repas</b><span>Biberon, tétée, quantité, heure : tu sais quand vient le prochain.</span></div>
<div class="tuile" style="background:var(--menthe)"><i>😴</i><b>Le sommeil</b><span>Il dort depuis combien de temps ? Tu le vois sans réveiller personne.</span></div>
<div class="tuile" style="background:var(--ciel)"><i>💊</i><b>Les soins</b><span>Dernier médicament donné, à quelle heure. Fini les doubles doses.</span></div>
</div>
<div class="rass"><span>💜 Gratuit, financé par la pub</span><span>🔒 Sans compte</span><span>🇪🇺 Données en Europe</span><span>🌙 Pensé pour la nuit</span></div>
<footer><a href="/monsuivibebe/">Tibou : suivi bébé</a> - <a href="/monsuivibebe/confidentialite/">Confidentialité</a> - <a href="/monsuivibebe/assistance/">Assistance</a></footer>
</main>
<script>
(function(){
var q={};location.hash.slice(1).split('&').forEach(function(x){var k=x.split('=');if(k[0])q[k[0]]=decodeURIComponent(k[1]||'')});
var $=function(i){return document.getElementById(i)};
if(!/^[0-9a-f-]{36}$/i.test(q.f||'')){$('err').style.display='block';$('etapes').style.display='none';$('ouvrir').style.display='none';$('aide').style.display='none';return}
var garde=q.r==='garde',r=garde?'garde':'parent',lien='monsuivibebe://rejoindre?f='+q.f+'&r='+r;
$('ouvrir').href=$('ouvrir2').href=lien;
var de=(q.de||'').replace(/[<>&"]/g,'').slice(0,30);
function nom(b){return (b.prenom||'').trim()||'bébé'}
function age(n){if(!n)return '';var d=new Date(n+'T12:00:00'),j=Math.floor((Date.now()-d)/864e5);if(isNaN(j)||j<0)return '';if(j<7)return j===0?'Né aujourd\\'hui':j===1?'1 jour':j+' jours';if(j<60)return Math.floor(j/7)+' semaines';var m=Math.floor(j/30.44);return m<24?m+' mois':Math.floor(m/12)+' ans'}
function texte(noms){var liste=noms.length>1?noms.slice(0,-1).join(', ')+' et '+noms[noms.length-1]:noms[0];
 var qui=de?de+' t\\'invite':'Tu es invité';
 $('titre').innerHTML='';$('titre').appendChild(document.createTextNode(qui+(garde?' à garder ':' à suivre ')));var em=document.createElement('em');em.textContent=liste;$('titre').appendChild(em);
 document.title=(de?de+' t\\'invite':'Tu es invité')+' à suivre '+liste+' | Tibou : suivi bébé';
 if(garde){$('sous').textContent='Pendant que tu gardes '+liste+', note les biberons, les couches et les dodos en un geste. Les parents voient tout en direct, et toi, tu as l\\'essentiel à savoir sous les yeux.';$('t2').textContent='Ce que tu auras sous la main'}
 else $('sous').textContent='Biberons, couches, dodos, soins : tout ce qui est noté pour '+liste+' apparaîtra chez toi en direct. Plus besoin de demander « il a mangé quand ? ».';}
texte(['bébé']);
var cols=['#5B4BDB','#E8779A','#2BA58A','#F0A23B','#3B8EDB','#9B59D0'];
fetch('%(supa)s',{method:'POST',headers:{'apikey':'%(cle)s','Authorization':'Bearer %(cle)s','Content-Type':'application/json'},body:JSON.stringify({f:q.f})})
.then(function(x){return x.json()}).then(function(d){if(!d||!d.bebes)return;var bs=d.bebes.slice(0,6),noms=bs.map(nom);texte(noms);
 var avs=$('avs');bs.slice(0,3).forEach(function(b,i){var a=document.createElement('span');a.className='av';a.style.background=cols[i];a.textContent=nom(b).charAt(0).toUpperCase();avs.appendChild(a)});
 $('nom').textContent=noms.join(' et ');var ag=bs.length===1?age(bs[0].naissance):bs.length+' bébés';$('age').textContent=ag+(d.nb>1?(ag?' · ':'')+d.nb+' personnes suivent déjà':'');$('bebe').hidden=false})
.catch(function(){});
$('copier').onclick=function(){var t=location.href,b=this;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Lien copié'},function(){prompt('Copie ce lien :',t)})};
})();
</script></body></html>'''
    for k, v in {'nuage': NUAGE, 'tel': tel('accueil', "L'accueil de l'appli", 'a'), 'bouton': bouton, 'supa': SUPA, 'cle': CLE}.items():
        t = t.replace('%%(%s)s' % k, v)
    return t
