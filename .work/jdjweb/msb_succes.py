# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « quand on partage un succès, ça doit faire une page spéciale qui ramène sur l'accueil du site ») :
# jdjweb.app/monsuivibebe/succes/#p=<prénom>&e=<emoji>&t=<titre>&x=<texte>
# Rien n'est envoyé au serveur : la page lit juste le lien et affiche le succès, puis invite à découvrir Tibou.
from msb_accueil import NUAGE, APPLE, BOUTON_ANDROID


def page(store, vivant):
    bouton = ('<a class="store" href="%s">%s<span><small>Télécharger dans</small>l\'App Store</span></a>' % (store, APPLE)) if vivant else \
             ('<span class="store off">%s<span><small>Bientôt dans</small>l\'App Store</span></span>' % APPLE)
    bouton = '<span class="stores">' + bouton + BOUTON_ANDROID + '</span>'
    t = '''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Un nouveau succès | Tibou : suivi bébé</title>
<meta name="description" content="Une première fois de bébé, gardée et partagée avec Tibou : suivi bébé, l'appli gratuite à deux.">
<meta name="robots" content="noindex"><link rel="canonical" href="https://jdjweb.app/monsuivibebe/">
<link rel="icon" href="/monsuivibebe/icone.png"><link rel="apple-touch-icon" href="/monsuivibebe/icone.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Tibou : suivi bébé">
<meta property="og:title" content="Un nouveau succès 🏅"><meta property="og:description" content="Les premières fois de bébé, gardées dans Tibou : suivi bébé. Gratuit grâce à la pub.">
<meta property="og:image" content="https://jdjweb.app/monsuivibebe/succes.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="apple-itunes-app" content="app-id=6855256110">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
:root{--fond:#EEF4FF;--encre:#26244A;--doux:#5F5C84;--violet:#5B4BDB;--vpale:#E6E1FF;--peche:#FFE1D2;--menthe:#D3F0E6;--ciel:#D9EEFF;--miel:#FFF1C9}
*{box-sizing:border-box}body{margin:0;background:var(--fond);color:var(--encre);font:600 17px/1.6 Nunito,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2{font-family:Fredoka,system-ui,sans-serif;font-weight:600;line-height:1.12;margin:0}a{color:var(--violet)}
.w{max-width:760px;margin:0 auto;padding:0 22px}
.ciel{position:relative;overflow:hidden;background:linear-gradient(180deg,#CFE2FF 0%,#E4EEFF 55%,var(--fond) 100%);padding:22px 0 30px}
.ciel .n{position:absolute;width:90px;opacity:.9}.ciel .n svg{width:100%}.n1{left:5%;top:120px}.n2{right:6%;top:50px;width:120px!important}.ciel .w{position:relative;z-index:1}
@media (prefers-reduced-motion:no-preference){.ciel .n{animation:flotte 7s ease-in-out infinite}.n2{animation-delay:-3s}@keyframes flotte{50%{transform:translateY(-10px)}}
 .medaille{animation:pop .7s cubic-bezier(.2,1.6,.4,1) both}@keyframes pop{from{transform:scale(.4);opacity:0}}}
.marque{display:inline-flex;align-items:center;gap:10px;font:600 20px Fredoka,sans-serif;color:var(--encre);text-decoration:none}.marque img{width:40px;height:40px;border-radius:11px}
.carte{background:#fff;border-radius:34px;padding:40px 28px 34px;margin-top:34px;text-align:center;box-shadow:0 30px 60px -30px rgba(38,36,74,.45)}
.medaille{width:132px;height:132px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;font-size:66px;line-height:1;background:radial-gradient(circle at 35% 30%,#FFF6D8,#FFE08A);box-shadow:0 0 0 10px var(--miel)}
.qui{color:var(--violet);font-weight:800;letter-spacing:.2px}
.carte h1{font-size:clamp(34px,6vw,50px);margin:6px 0 10px}
.carte p{color:var(--doux);font-size:19px;margin:0 auto;max-width:28em}
.pitch{margin:40px 0 0;text-align:center}.pitch h2{font-size:clamp(26px,4vw,34px);margin-bottom:10px}.pitch p{color:var(--doux);margin:0 auto 22px;max-width:32em}
.boutons{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.cta{display:inline-flex;align-items:center;justify-content:center;background:var(--violet);color:#fff;text-decoration:none;border-radius:18px;padding:16px 26px;font:800 18px Nunito,sans-serif;min-height:52px;box-shadow:0 14px 28px -12px rgba(91,75,219,.7)}
.stores{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}.store{display:inline-flex;align-items:center;gap:12px;background:var(--encre);color:#fff;text-decoration:none;border-radius:16px;padding:10px 20px 10px 16px;font:700 18px Nunito,sans-serif;line-height:1.1;min-height:52px}
.store small{display:block;font-size:12px;opacity:.8}.store.off{background:#fff;color:var(--encre);border:2px dashed #C9CFEA}
.cta:focus-visible,.store:focus-visible{outline:3px solid var(--encre);outline-offset:3px}
.tuiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:34px 0 0}.tuile{border-radius:22px;padding:18px;text-align:left}.tuile i{font-style:normal;font-size:28px}.tuile b{display:block;font:600 18px Fredoka,sans-serif;margin:4px 0}.tuile span{color:#4a4870;font-size:15px}
footer{margin:50px 0 40px;text-align:center;color:var(--doux);font-size:14px}footer a{color:var(--doux)}
@media (max-width:640px){.tuiles{grid-template-columns:1fr}.n1{display:none}}
</style></head><body>
<div class="ciel"><span class="n n1">%(nuage)s</span><span class="n n2">%(nuage)s</span>
<div class="w"><a class="marque" href="/monsuivibebe/"><img src="/monsuivibebe/icone.png" alt="">Tibou : suivi bébé</a>
<div class="carte"><div class="medaille" id="e" aria-hidden="true">🏅</div>
<div class="qui" id="qui">Un nouveau succès</div>
<h1 id="t">Une belle première fois</h1>
<p id="x">Chaque étape de bébé mérite d'être gardée et fêtée.</p></div>
</div></div>
<main class="w">
<div class="pitch"><h2>Vous aussi, gardez chaque première fois</h2>
<p>Tibou : suivi bébé note les biberons, les couches et les dodos en un geste, à deux, et garde les souvenirs de bébé dans un joli livre. Gratuit (financé par la pub), sans compte.</p>
<div class="boutons"><a class="cta" href="/monsuivibebe/">Découvrir Tibou : suivi bébé</a>%(bouton)s</div></div>
<div class="tuiles">
<div class="tuile" style="background:var(--peche)"><i>🍼</i><b>En un geste</b><span>Biberon, tétée, couche, dodo : noté en une seconde, même d'une main.</span></div>
<div class="tuile" style="background:var(--menthe)"><i>👨‍👩‍👧</i><b>À deux</b><span>L'autre parent voit tout en direct, la nounou aussi.</span></div>
<div class="tuile" style="background:var(--miel)"><i>📸</i><b>Le livre de bébé</b><span>Une photo par jour et les grandes premières, rangées par mois.</span></div>
</div>
<footer><a href="/monsuivibebe/">Tibou : suivi bébé</a> - <a href="/monsuivibebe/guides/">Guides pour les parents</a> - <a href="/monsuivibebe/confidentialite/">Confidentialité</a></footer>
</main>
<script>
(function(){
var q={};location.hash.slice(1).split('&').forEach(function(x){var k=x.split('=');if(k[0])q[k[0]]=decodeURIComponent((k[1]||'').replace(/\\+/g,' '))});
var net=function(s,n){return (s||'').replace(/[\\u0000-\\u001f<>]/g,'').trim().slice(0,n)};
var p=net(q.p,30),e=net(q.e,8),t=net(q.t,60),x=net(q.x,160);
var $=function(i){return document.getElementById(i)};
if(e)$('e').textContent=e;
if(t){$('t').textContent=t;document.title=(p?p+' : ':'')+t+' | Tibou : suivi bébé'}
$('qui').textContent=p?p+' a débloqué un succès':'Un nouveau succès';
if(x)$('x').textContent=x;
})();
</script></body></html>'''
    for k, v in {'nuage': NUAGE, 'bouton': bouton}.items():
        t = t.replace('%%(%s)s' % k, v)
    return t
