# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « fais un vrai mini-site, un truc très joli ») : page d'accueil de jdjweb.app/monsuivibebe/
import html as H

NUAGE = ('<svg viewBox="0 0 58 44" aria-hidden="true"><path d="M14 40h32a11 11 0 0 0 1-22 14 14 0 0 0-27-3A11 11 0 0 0 14 40z" fill="#fff" stroke="#C9D6F5" stroke-width="2"/>'
         '<circle cx="25" cy="27" r="2.4" fill="#5B5880"/><circle cx="36" cy="27" r="2.4" fill="#5B5880"/><path d="M28 32q2.5 2 5 0" fill="none" stroke="#5B5880" stroke-width="2" stroke-linecap="round"/>'
         '<circle cx="20" cy="32" r="3" fill="#FFC9B8"/><circle cx="42" cy="32" r="3" fill="#FFC9B8"/></svg>')
APPLE = ('<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.6zM14.1 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z"/></svg>')

# 2 janv. 2027 (Jeremy : « bientôt sur l'App Store et télécharger sur Android, les deux à la suite ») : la PWA sur tibou-app.com/app/
ANDROID = ('<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M6 18c0 .6.4 1 1 1h1v3.5c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5V19h2v3.5c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5V19h1c.6 0 1-.4 1-1V8H6v10zM3.5 8C2.7 8 2 8.7 2 9.5v7c0 .8.7 1.5 1.5 1.5S5 17.3 5 16.5v-7C5 8.7 4.3 8 3.5 8zm17 0c-.8 0-1.5.7-1.5 1.5v7c0 .8.7 1.5 1.5 1.5s1.5-.7 1.5-1.5v-7c0-.8-.7-1.5-1.5-1.5zm-4.97-5.84 1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48A5.84 5.84 0 0 0 12 1c-.96 0-1.86.23-2.66.63L7.85.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31A5.98 5.98 0 0 0 6 7h12c0-1.99-.97-3.75-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z"/></svg>')
BOUTON_ANDROID = '<a class="store" href="https://tibou-app.com/app/">%s<span><small>Dès maintenant sur</small>Android</span></a>' % ANDROID


def tel(img, alt, cls=''):
    return '<figure class="tel %s"><img src="/monsuivibebe/captures/%s.webp" alt="%s" width="390" height="844" decoding="async"></figure>' % (cls, img, H.escape(alt))

def accueil(store, vivant, guides, mail):
    bouton = ('<a class="store" href="%s">%s<span><small>Télécharger dans</small>l\'App Store</span></a>' % (store, APPLE)) if vivant else \
             ('<span class="store off">%s<span><small>Bientôt dans</small>l\'App Store</span></span>' % APPLE)
    bouton = '<span class="stores">' + bouton + BOUTON_ANDROID + '</span>'
    mois = [g for g in guides if g.get('mois')][:6]
    prat = [g for g in guides if not g.get('mois')][:6]
    lien = lambda g: '<a class="gd" href="/monsuivibebe/guides/%s/"><i>%s</i><span><b>%s</b>%s</span></a>' % (g['id'], g['emoji'], H.escape(g['titre']), H.escape(g['resume']))
    faq = [
        ("C'est vraiment gratuit ?", "Oui, toutes les fonctions sont gratuites. L'appli est financée par une petite publicité discrète, jamais la nuit ni pendant que tu notes. En parrainant une autre famille, tu gagnes même un mois sans pub."),
        ("Faut-il créer un compte ?", "Non. Un prénom suffit. Pour partager le suivi, tu envoies un lien d'invitation à l'autre parent, à la nounou ou aux grands-parents."),
        ("Comment l'autre parent voit-il mes notes ?", "Tout se synchronise en quelques secondes entre les téléphones de la famille. Ce que l'un note, l'autre le voit tout de suite."),
        ("Et si j'ai des jumeaux ?", "Tu peux suivre jusqu'à 6 bébés dans la même famille. Chacun a ses notes, ses stats, sa courbe et ses guides."),
        ("L'appli calcule-t-elle les doses de médicaments ?", "Non, jamais. Elle affiche la dernière prise et le dernier poids noté, pour éviter une double dose, mais la dose vient toujours de la notice ou de l'ordonnance."),
        ("Où sont mes données ?", "Sur ton téléphone et sur un serveur en Europe, accessibles seulement avec le lien de ta famille. Tu peux tout supprimer à tout moment depuis l'appli."),
    ]
    return '''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tibou : suivi bébé, l'appli gratuite pour suivre bébé à deux</title>
<meta name="description" content="Biberons, couches, dodos, soins, médicaments et poids notés en un geste, synchronisés entre les parents. Mode nuit, stats, PDF pour le pédiatre et un guide pour chaque mois. Gratuit, sans compte.">
<link rel="canonical" href="https://jdjweb.app/monsuivibebe/"><link rel="icon" href="/monsuivibebe/icone.png"><link rel="apple-touch-icon" href="/monsuivibebe/icone.png">
<meta property="og:title" content="Tibou : suivi bébé. Suivre son bébé ne devrait jamais être payant"><meta property="og:description" content="L'appli gratuite pour noter biberons, couches et dodos à deux, en un geste.">
<meta property="og:image" content="https://jdjweb.app/monsuivibebe/captures/accueil.webp"><meta property="og:url" content="https://jdjweb.app/monsuivibebe/">
<meta name="apple-itunes-app" content="app-id=6855256110">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"MobileApplication","name":"Tibou : suivi bébé","operatingSystem":"iOS","applicationCategory":"HealthApplication","offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"},"url":"https://jdjweb.app/monsuivibebe/","inLanguage":"fr"}</script>
<style>
:root{--fond:#EEF4FF;--encre:#26244A;--doux:#5F5C84;--violet:#5B4BDB;--vpale:#E6E1FF;--peche:#FFE1D2;--pecheE:#B4501F;--menthe:#D3F0E6;--mentheE:#1C7A65;--ciel:#D9EEFF;--cielE:#2467A8;--rose:#FFE0EA;--roseE:#B0305A;--miel:#FFF1C9;--mielE:#8A6400;--nuit:#14131C}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--fond);color:var(--encre);font:600 17px/1.6 Nunito,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:Fredoka,system-ui,sans-serif;font-weight:600;line-height:1.12;margin:0}a{color:var(--violet)}
.w{max-width:1120px;margin:0 auto;padding:0 22px}
.nav{display:flex;align-items:center;justify-content:space-between;padding:18px 0}.marque{display:flex;align-items:center;gap:10px;font:600 20px Fredoka,sans-serif;color:var(--encre);text-decoration:none}.marque svg{width:46px}
.nav nav a{font-weight:800;color:var(--doux);text-decoration:none;margin-left:22px;font-size:15px}.nav nav a:hover{color:var(--violet)}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center;padding:34px 0 70px}
.hero h1{font-size:clamp(40px,5.6vw,68px);letter-spacing:-.5px}.hero h1 em{font-style:normal;color:var(--violet)}
.lead{font-size:20px;color:var(--doux);margin:20px 0 28px;max-width:34ch}
.stores{display:flex;flex-wrap:wrap;gap:12px;justify-content:inherit}.store{display:inline-flex;align-items:center;gap:12px;background:var(--encre);color:#fff;text-decoration:none;border-radius:16px;padding:12px 22px 12px 18px;font:700 19px Nunito,sans-serif;line-height:1.1}
.store small{display:block;font-size:12px;font-weight:700;opacity:.8}.store.off{background:#fff;color:var(--encre);border:2px dashed #C9CFEA}
.puces{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}.puces span{background:#fff;border-radius:999px;padding:7px 14px;font-size:14px;font-weight:800;color:var(--doux)}
.scene{position:relative;height:620px}
.tel{margin:0;position:absolute;width:270px;border-radius:44px;background:#1c1b2b;padding:9px;box-shadow:0 30px 60px -20px rgba(38,36,74,.45),0 8px 20px -8px rgba(38,36,74,.25)}
.tel img{display:block;width:100%;height:auto;border-radius:36px}
.scene .a{left:6%;top:10px;z-index:2;transform:rotate(-4deg)}.scene .b{right:2%;top:70px;transform:rotate(5deg)}
.bulle{position:absolute;z-index:3;white-space:nowrap;background:#fff;border-radius:18px;padding:10px 14px;font-weight:800;font-size:14px;box-shadow:0 12px 28px -12px rgba(38,36,74,.35);display:flex;gap:8px;align-items:center}
.bulle.b1{left:-2%;top:330px}.bulle.b2{right:0;top:20px}.bulle.b3{right:10%;bottom:40px}
.bande{background:var(--encre);color:#fff;border-radius:32px;padding:42px 40px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin:10px 0 90px}
.bande b{display:block;font:600 26px Fredoka,sans-serif;margin-bottom:4px}.bande p{margin:0;color:#C9C6E6}
section{margin:0 0 100px}.titre{max-width:640px;margin-bottom:34px}.titre h2{font-size:clamp(32px,4vw,46px)}.titre p{color:var(--doux);font-size:19px;margin:12px 0 0}
.tuiles{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.tuile{border-radius:28px;padding:24px}.tuile i{font-style:normal;font-size:30px;display:block;margin-bottom:8px}.tuile h3{font-size:22px;margin-bottom:6px}.tuile p{margin:0;font-size:16px}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}.duo.inv>:first-child{order:2}
.duo .vis{position:relative;height:630px}.duo .vis .tel{left:50%;transform:translateX(-50%) rotate(-2deg)}
.duo h2{font-size:clamp(30px,3.6vw,42px);margin-bottom:14px}.duo p{color:var(--doux);font-size:18px}
.liste{list-style:none;padding:0;margin:20px 0 0}.liste li{display:flex;gap:12px;margin-bottom:12px;font-size:17px}.liste li:before{content:"";flex:none;width:22px;height:22px;margin-top:3px;border-radius:50%;background:var(--vpale) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='%235B4BDB' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
.nuitbloc{background:var(--nuit);color:#ECE8F4;border-radius:40px;padding:70px 56px;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center;position:relative;overflow:hidden}
.nuitbloc:before{content:"";position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 12% 20%,#fff8 50%,transparent),radial-gradient(1.5px 1.5px at 30% 70%,#fff6 50%,transparent),radial-gradient(1px 1px at 48% 12%,#fff8 50%,transparent),radial-gradient(1.5px 1.5px at 85% 30%,#fff7 50%,transparent),radial-gradient(1px 1px at 70% 85%,#fff6 50%,transparent)}
.nuitbloc h2{color:#fff;font-size:clamp(30px,3.6vw,42px);margin-bottom:14px}.nuitbloc p{color:#A7A3BE;font-size:18px}.nuitbloc .vis{position:relative;height:630px}.nuitbloc .tel{left:50%;transform:translateX(-50%) rotate(3deg)}
.gds{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:26px}
.gd{display:flex;gap:14px;align-items:center;background:#fff;border-radius:22px;padding:16px;text-decoration:none;color:var(--encre);transition:transform .15s}.gd:hover{transform:translateY(-2px)}
.gd i{font-style:normal;font-size:26px;flex:none;width:52px;height:52px;border-radius:16px;background:var(--fond);display:flex;align-items:center;justify-content:center}.gd b{display:block;font-size:16px}.gd span{font-size:14px;color:var(--doux)}
.voir{display:inline-block;margin-top:18px;font-weight:800}
details{background:#fff;border-radius:22px;padding:4px 22px;margin-bottom:10px}summary{cursor:pointer;font:600 19px Fredoka,sans-serif;padding:16px 0;list-style:none;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}summary:after{content:"+";color:var(--violet);font-size:24px;line-height:1}details[open] summary:after{content:"\\2212"}details p{margin:0 0 18px;color:var(--doux)}
.fin{text-align:center;background:var(--vpale);border-radius:40px;padding:64px 24px}.fin svg{width:96px}.fin h2{font-size:clamp(32px,4vw,48px);margin:12px 0}.fin p{color:var(--doux);font-size:19px;margin:0 0 26px}
footer{padding:40px 0 60px;color:var(--doux);font-size:15px;display:flex;flex-wrap:wrap;gap:18px;justify-content:space-between}footer a{color:var(--doux);font-weight:800;text-decoration:none;margin-right:18px}
a:focus-visible,summary:focus-visible{outline:3px solid var(--violet);outline-offset:3px;border-radius:8px}
@media (max-width:900px){.hero,.duo,.nuitbloc{grid-template-columns:1fr}.duo.inv>:first-child{order:0}.scene{height:560px;max-width:460px;margin:0 auto}.tuiles{grid-template-columns:1fr 1fr}.bande{grid-template-columns:1fr;padding:32px 28px}.gds{grid-template-columns:1fr}.nuitbloc{padding:46px 24px}.nav nav{display:none}}
@media (max-width:560px){.tuiles{grid-template-columns:1fr}.tel{width:240px}.scene{height:560px}.scene .b,.bulle.b2{display:none}.scene .a{left:50%;transform:translateX(-50%) rotate(-3deg)}.bulle.b3{right:0;bottom:10px}.duo .vis,.nuitbloc .vis{height:520px}.bulle.b1{left:0;top:330px}.hero{padding-top:10px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.gd{transition:none}}
</style></head><body>
<div class="w">
<header class="nav"><a class="marque" href="/monsuivibebe/">''' + NUAGE + '''Tibou : suivi bébé</a>
<nav><a href="#fonctions">Fonctions</a><a href="#nuit">Mode nuit</a><a href="/monsuivibebe/guides/">Guides</a><a href="#questions">Questions</a></nav></header>

<main>
<div class="hero">
  <div>
    <h1>Suivre son bébé ne devrait <em>jamais</em> être payant.</h1>
    <p class="lead">Biberons, couches, dodos, soins et santé : tout se note en un geste, et toute la famille voit la même chose en direct.</p>
    ''' + bouton + '''
    <div class="puces"><span>Gratuit, financé par la pub</span><span>Sans compte</span><span>À deux en direct</span><span>Android dès maintenant</span><span>iPhone bientôt</span></div>
  </div>
  <div class="scene">
    ''' + tel('accueil', "Écran d'accueil de Tibou : suivi bébé, avec le prochain biberon, boutons Biberon, Couche, Dodo", 'a') + tel('stats', 'Écran des statistiques de la semaine', 'b') + '''
    <div class="bulle b1">🍼 Biberon noté, 150 ml</div><div class="bulle b2">✨ Il fait ses nuits !</div><div class="bulle b3">👵 Mamie a noté : couche 💧</div>
  </div>
</div>

<div class="bande">
  <div><b>1 appui</b><p>Le biberon reprend ta dernière quantité. Un appui long pour les détails.</p></div>
  <div><b>En direct</b><p>Ce que l'un des parents note, l'autre le voit dans la seconde.</p></div>
  <div><b>0 €</b><p>Toutes les fonctions gratuites, financées par la pub. Pas d'abonnement, pas de piège.</p></div>
</div>

<section id="fonctions">
  <div class="titre"><h2>Tout le quotidien de bébé, au même endroit</h2><p>Des gros boutons pensés pour une main, à 3 h du matin, un biberon dans l'autre.</p></div>
  <div class="tuiles">
    <div class="tuile" style="background:var(--peche)"><i>🍼</i><h3>Biberons</h3><p>Quantité, lait infantile ou maternel, et l'heure du prochain biberon prévue selon ses habitudes.</p></div>
    <div class="tuile" style="background:var(--menthe)"><i>💧</i><h3>Couches</h3><p>Pipi, caca ou les deux, en un geste. Le compte de la journée se fait tout seul.</p></div>
    <div class="tuile" style="background:var(--vpale)"><i>🌙</i><h3>Dodos</h3><p>Un appui quand il s'endort, un autre au réveil. L'appli repère quand il fait ses nuits.</p></div>
    <div class="tuile" style="background:var(--ciel)"><i>🛁</i><h3>Soins</h3><p>Bain, nez, crème, ongles, cordon : des cases à cocher, pré-remplies avec ta routine.</p></div>
    <div class="tuile" style="background:var(--rose)"><i>💊</i><h3>Médicaments</h3><p>La dernière prise visible par toute la famille, pour ne jamais donner deux doses.</p></div>
    <div class="tuile" style="background:var(--miel)"><i>⚖️</i><h3>Poids et vaccins</h3><p>La courbe de poids en un coup d'œil, et chaque vaccin noté comme dans le carnet.</p></div>
  </div>
</section>

<section class="duo">
  <div class="vis">''' + tel('famille', "Écran Famille : les parents et la personne qui garde l'enfant") + '''</div>
  <div>
    <h2>À deux, et même à trois avec la nounou</h2>
    <p>Invite l'autre parent avec un simple lien. Pour la nounou ou les grands-parents, il existe une version très simple : l'essentiel à savoir et de gros boutons pour noter.</p>
    <ul class="liste"><li>Synchronisé en quelques secondes, sans compte ni mot de passe</li><li>« Marie a noté : paracétamol à 16 h 40 » s'affiche sur l'accueil</li><li>Jumeaux ou frères et sœurs : jusqu'à 6 bébés</li><li>Une note libre sur chaque moment : « un peu mal au ventre »</li></ul>
  </div>
</section>

<section class="nuitbloc" id="nuit">
  <div>
    <h2>La nuit, l'appli se fait toute douce</h2>
    <p>Dès que tu notes que bébé s'endort, toute l'appli passe en couleurs sombres et chaudes, pour noter un biberon sans te réveiller complètement ni éblouir bébé. À son réveil, elle repasse en mode jour toute seule.</p>
    <ul class="liste" style="color:#ECE8F4"><li>Automatique quand bébé dort, ou d'un appui sur la lune</li><li>Pas de publicité la nuit</li><li>Les mêmes boutons qu'en journée</li></ul>
  </div>
  <div class="vis">''' + tel('nuit', "L'accueil de Tibou : suivi bébé en mode nuit") + '''</div>
</section>

<section class="duo inv">
  <div class="vis">''' + tel('sante', "Écran Santé avec l'export PDF pour le médecin") + '''</div>
  <div>
    <h2>Un PDF tout prêt pour le pédiatre</h2>
    <p>Avant la consultation, crée en un appui une page claire avec le poids, les vaccins, les médicaments, le résumé des biberons, couches et sommeil, et tes notes. À envoyer par e-mail ou à montrer sur ton téléphone.</p>
    <ul class="liste"><li>Sur 7 jours, 30 jours ou 3 mois</li><li>Les stats de la semaine comparées à la précédente</li><li>L'appli ne calcule jamais de dose : elle t'aide à noter, pas à soigner</li></ul>
  </div>
</section>

<section class="duo">
  <div>
    <h2>Un guide pour chaque mois de bébé</h2>
    <p>Chaque mois, le guide qui correspond à son âge arrive en premier : ce qu'il découvre, ses repas, son sommeil, les rendez-vous à prévoir. Et des guides pratiques autour, écrits simplement.</p>
    <div class="gds">''' + ''.join(lien(g) for g in (mois[:2] + prat[:4])) + '''</div>
    <a class="voir" href="/monsuivibebe/guides/">Voir tous les guides</a>
  </div>
  <div class="vis">''' + tel('guides', "Écran des guides : le guide du mois de bébé") + '''</div>
</section>

<section id="questions">
  <div class="titre"><h2>Questions fréquentes</h2></div>
  ''' + ''.join('<details><summary>%s</summary><p>%s</p></details>' % (H.escape(q), H.escape(r)) for q, r in faq) + '''
</section>

<div class="fin">''' + NUAGE + '''<h2>Prêt à souffler un peu ?</h2><p>Gratuit grâce à la pub, sans compte, et partagé avec toute la famille.</p>''' + bouton + '''</div>
</main>

<footer><div><a href="/monsuivibebe/guides/">Guides</a><a href="/monsuivibebe/confidentialite/">Confidentialité</a><a href="/monsuivibebe/assistance/">Assistance</a><a href="mailto:''' + mail + '''?subject=Mon%20suivi%20b%C3%A9b%C3%A9">Contact</a></div>
<div>Tibou : suivi bébé aide à noter, mais ne remplace pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</div></footer>
</div></body></html>'''
