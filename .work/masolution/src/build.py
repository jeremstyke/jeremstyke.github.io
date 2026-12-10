# Ma solution : site statique. python3 build.py -> écrit dans /masolution/ de jeremstyke.github.io (BASE) en attendant le domaine.
import os, html, json, datetime, shutil
from articles import ARTICLES
import re
from extras import EXTRA, LIENS, LIRE
ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(ICI, "..", "..", "..", "masolution"))
BASE = "/masolution"            # mettre "" le jour où le site passe sur son domaine
DOMAIN = "https://jeremstyke.github.io"  # puis https://masolution.fr
FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/masolution"
CONTACT = "contact@pdfdemarches.fr"
MOIS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]
def date_fr(d): y,m,j = map(int, d.split("-")); return f"{j} {MOIS[m-1]} {y}"
e = html.escape

CSS = """
:root{--fond:#f3f5f9;--encre:#101828;--doux:#475467;--ligne:#dde3ec;--carte:#fff;--pb:#b42318;--pb-f:#fef3f2;--so:#0f766e;--so-f:#ecfdf8;--mark:#fde68a}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--fond);color:var(--encre);font:17px/1.65 "Source Sans 3",system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--so)}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
.w{max-width:1080px;margin:0 auto;padding:0 20px}.lect{max-width:720px}
header.h{border-bottom:1px solid var(--ligne);background:#fff}
header.h .w{display:flex;align-items:center;justify-content:space-between;height:64px}
.logo{font:800 22px/1 "Bricolage Grotesque",system-ui,sans-serif;color:var(--encre);text-decoration:none;letter-spacing:-.5px}
.logo b{background:var(--mark);padding:0 4px;border-radius:4px}
nav.n a{color:var(--encre);text-decoration:none;font-weight:600;margin-left:18px}
nav.n a.cta{background:var(--encre);color:#fff;padding:9px 14px;border-radius:10px;white-space:nowrap}
h1,h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;letter-spacing:-.6px;line-height:1.15}
.hero{padding:56px 0 30px}.hero h1{font-size:clamp(34px,6vw,58px);margin:0 0 14px;max-width:820px}
.hero p{font-size:20px;color:var(--doux);max-width:640px;margin:0}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:0;border-radius:16px;overflow:hidden;border:1px solid var(--ligne);margin:22px 0}
.duo>div{padding:18px 20px}.duo .p{background:var(--pb-f)}.duo .s{background:var(--so-f)}
.tag{display:inline-block;font:700 13px/1 system-ui,sans-serif;letter-spacing:.2px;padding:6px 9px;border-radius:7px;margin-bottom:8px}
.p .tag{background:var(--pb);color:#fff}.s .tag{background:var(--so);color:#fff}
.liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:18px;padding:10px 0 40px}
.c{background:var(--carte);border:1px solid var(--ligne);border-radius:16px;padding:20px;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:10px}
.c:hover{border-color:var(--so)}.c h2{font-size:21px;margin:0}.c .m{font-size:14px;color:var(--doux)}
.c .pb{font-size:15px;color:var(--doux);border-left:3px solid var(--pb);padding-left:10px}
.c .sv{font-size:14px;font-weight:700;color:var(--so);margin-top:auto}
article h1{font-size:clamp(30px,5vw,44px);margin:34px 0 8px}article h2{font-size:26px;margin:34px 0 8px}
.meta{color:var(--doux);font-size:15px}
.site{background:#fff;border:2px solid var(--encre);border-radius:16px;padding:20px;margin:30px 0;display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.site strong{font:800 20px/1.2 "Bricolage Grotesque",system-ui,sans-serif}.btn{background:var(--encre);color:#fff;text-decoration:none;font-weight:700;padding:12px 16px;border-radius:11px;display:inline-block}
.note{font-size:14px;color:var(--doux);background:#fff;border:1px dashed var(--ligne);border-radius:12px;padding:12px 14px}
.lire{display:grid;gap:14px;margin:34px 0}.lire h2{margin:0}.bande{background:var(--encre);color:#fff;border-radius:18px;padding:28px;margin:10px 0 50px}.bande h2{margin:0 0 8px;font-size:28px}.bande p{color:#d0d5dd;margin:0 0 16px}
.bande .btn{background:var(--mark);color:var(--encre)}
form label{display:block;font-weight:700;margin:16px 0 6px}form small{display:block;color:var(--doux);font-weight:400;font-size:14px}
input,textarea{width:100%;font:inherit;padding:11px 12px;border:1px solid #c5ccd8;border-radius:10px;background:#fff}textarea{min-height:140px}
button.go{margin-top:20px;background:var(--encre);color:#fff;border:0;border-radius:11px;padding:14px 18px;font:700 17px/1 inherit;cursor:pointer}
.hp{position:absolute;left:-5000px}.msg{margin-top:14px;font-weight:700}
footer.f{border-top:1px solid var(--ligne);padding:26px 0 40px;color:var(--doux);font-size:15px}footer.f a{color:var(--doux);margin-right:14px}
@media (max-width:640px){nav.n a.cta{padding:8px 11px;font-size:15px}.duo{grid-template-columns:1fr}nav.n a:not(.cta){display:none}.hero{padding:36px 0 20px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
"""

TRACK = """<script>(function(){var SB='https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/vcs_hits',K='sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
if(/[?&]moi=1/.test(location.search))ls('aff_moi','1');
var bot=navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|headless|preview|google-|inspection|pagespeed/i.test(navigator.userAgent);
var vid=ls('aff_vid');if(!vid){vid=Math.random().toString(36).slice(2,12);ls('aff_vid',vid)}
var ref=document.referrer?(document.referrer.indexOf(location.host)>-1?'interne':document.referrer.split('/')[2]||''):'';
function hit(k,t){if(bot||ls('aff_moi')==='1')return;try{fetch(SB,{method:'POST',keepalive:true,headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({site:'masolution',kind:k,path:location.pathname.slice(0,290),ref:ref.slice(0,290),dev:/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop',vid:vid,target:(t||'').slice(0,290)})})}catch(e){}}
hit('view');window.msHit=hit;
document.addEventListener('click',function(ev){var a=ev.target.closest('a[data-sortie]');if(a)hit('sortie',a.getAttribute('data-sortie'))});})();</script>"""

def page(chemin, titre, desc, corps, ld=None, canon=None):
    canon = canon or f"{DOMAIN}{BASE}{chemin}"
    lds = f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>' if ld else ""
    return f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(titre)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canon}">
<meta property="og:title" content="{e(titre)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}"><meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23101828'/%3E%3Cpath d='M18 34l10 10 18-22' stroke='%23fde68a' stroke-width='8' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>{lds}</head><body>
<header class="h"><div class="w"><a class="logo" href="{BASE}/">Ma <b>solution</b></a><nav class="n"><a href="{BASE}/">Articles</a><a href="{BASE}/a-propos/">À propos</a><a class="cta" href="{BASE}/proposer/">Proposer ma solution</a></nav></div></header>
<main>{corps}</main>
<footer class="f"><div class="w"><p><a href="{BASE}/proposer/">Proposer ma solution</a><a href="{BASE}/a-propos/">À propos</a><a href="{BASE}/mentions-legales/">Mentions légales</a><a href="{BASE}/confidentialite/">Confidentialité</a></p>
<p>Ma solution : des problèmes concrets, les solutions qui marchent, et les sites qui les apportent.</p></div></footer>{TRACK}</body></html>"""

def ecrire(chemin, contenu):
    d = os.path.join(OUT, chemin.strip("/")); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(contenu)

def lien_site(a, label=None):
    rel = "sponsored noopener" if a.get("affilie") else "noopener"
    return f'<a class="btn" href="{e(a["url"])}" rel="{rel}" target="_blank" data-sortie="{a["slug"]}">{e(label or ("Voir " + a["site"]))}</a>'

def carte(a):
    return f"""<a class="c" href="{BASE}/{a['slug']}/"><span class="m">{e(a['cat'])} · {date_fr(a['date'])}</span><h2>{e(a['titre'])}</h2>
<p class="pb">{e(a['probleme'])}</p><span class="sv">La solution : {e(a['site'])}</span></a>"""

def build():
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    arts = sorted(ARTICLES, key=lambda a: a["date"], reverse=True)
    par = {a["slug"]: a for a in arts}
    def lier(h):
        def r(m):
            assert m.group(1) in par, m.group(1)
            return f'<a href="{BASE}/{m.group(1)}/">{m.group(2)}</a>'
        return re.sub(r"\[\[([a-z0-9-]+)\|([^\]]+)\]\]", r, h)
    for a in arts:
        if "_ok" not in a:
            a["corps"] = lier(a["corps"] + "\n" + EXTRA.get(a["slug"], "") + "\n" + LIENS.get(a["slug"], "")); a["_ok"] = 1
    accueil = f"""<section class="hero w"><h1>Un problème, une solution qui marche, et le site qui l'apporte.</h1>
<p>Chaque article part d'un vrai problème du web ou du quotidien, explique comment le régler, et présente l'outil ou le site qui a trouvé la solution.</p></section>
<section class="w"><div class="liste">{''.join(carte(a) for a in arts)}</div>
<div class="bande"><h2>Vous avez résolu un problème avec votre site ?</h2><p>Racontez le problème, votre solution et votre site. Si votre proposition aide nos lecteurs, nous en faisons un article, gratuitement.</p><a class="btn" href="{BASE}/proposer/">Proposer ma solution</a></div></section>"""
    ecrire("/", page("/", "Ma solution : des problèmes concrets et les solutions qui marchent", "Des articles qui partent d'un vrai problème, expliquent la solution et présentent le site qui l'apporte. Proposez la vôtre gratuitement.", accueil,
        {"@context":"https://schema.org","@type":"WebSite","name":"Ma solution","url":f"{DOMAIN}{BASE}/"}))
    for a in arts:
        note = ("<p class=\"note\">Transparence : ce site est édité par la même équipe que Ma solution.</p>" if a.get("maison") else
                "<p class=\"note\">Lien partenaire : si vous vous inscrivez par ce lien, Ma solution peut toucher une commission, sans surcoût pour vous. Cela ne change pas notre avis.</p>" if a.get("affilie") else "")
        corps = f"""<article class="w lect"><p class="meta">{e(a['cat'])} · publié le {date_fr(a['date'])}</p><h1>{e(a['titre'])}</h1>
<div class="duo"><div class="p"><span class="tag">Le problème</span><p style="margin:0">{e(a['probleme'])}</p></div><div class="s"><span class="tag">La solution</span><p style="margin:0">{e(a['solution'])}</p></div></div>
{a['corps']}
<div class="site"><div><span class="meta">Le site qui apporte la solution</span><br><strong>{e(a['site'])}</strong></div>{lien_site(a)}</div>{note}
<section class="lire"><h2>À lire aussi</h2>{''.join(carte(par[x]) for x in LIRE.get(a['slug'], []))}</section>
<div class="bande" style="margin-top:30px"><h2>Votre site résout un problème ?</h2><p>Présentez-le gratuitement sur Ma solution.</p><a class="btn" href="{BASE}/proposer/">Proposer ma solution</a></div></article>"""
        ld = {"@context":"https://schema.org","@type":"Article","headline":a["titre"],"description":a["desc"],"datePublished":a["date"],"dateModified":a["date"],"inLanguage":"fr","author":{"@type":"Organization","name":"Ma solution"},"publisher":{"@type":"Organization","name":"Ma solution"},"mainEntityOfPage":f"{DOMAIN}{BASE}/{a['slug']}/"}
        ecrire(f"/{a['slug']}/", page(f"/{a['slug']}/", a["titre"] + " | Ma solution", a["desc"], corps, ld))
    form = f"""<section class="w lect"><h1 style="font-size:clamp(30px,5vw,44px);margin:34px 0 8px">Proposer ma solution</h1>
<p>Vous avez rencontré un problème, et votre site, votre outil ou votre service l'a réglé ? Racontez-le. Si votre proposition aide vraiment nos lecteurs, nous en tirons un article qui présente le problème, votre solution et votre site, avec un lien vers lui. <b>C'est gratuit.</b></p>
<p class="note">Chaque proposition est lue avant publication. Nous écrivons l'article à partir de vos réponses et pouvons les reformuler. Toutes les propositions ne sont pas retenues.</p>
<form id="f" novalidate><div class="hp"><label>Ne pas remplir <input name="hp" tabindex="-1" autocomplete="off"></label></div>
<label for="titre">Le titre de votre solution<small>Par exemple : « Mon site était trop lent, voici comment je l'ai rendu deux fois plus rapide »</small></label><input id="titre" name="titre" maxlength="140" required>
<label for="probleme">Le problème<small>Qui le rencontre, à quel moment, ce que ça coûte. 80 caractères minimum.</small></label><textarea id="probleme" name="probleme" maxlength="3000" required></textarea>
<label for="solution">Votre solution<small>Comment vous l'avez réglé, étape par étape, et ce que fait votre site ou votre outil. 120 caractères minimum.</small></label><textarea id="solution" name="solution" maxlength="4000" required></textarea>
<label for="resultat">Le résultat (facultatif)<small>Ce qui a changé après : temps gagné, chiffres, retours de clients.</small></label><textarea id="resultat" name="resultat" maxlength="1500" style="min-height:90px"></textarea>
<label for="site">L'adresse de votre site</label><input id="site" name="site" type="url" placeholder="https://" maxlength="300" required>
<label for="prenom">Votre prénom</label><input id="prenom" name="prenom" maxlength="60" autocomplete="given-name" required>
<label for="email">Votre e-mail<small>Pour vous prévenir de la publication. Il n'est jamais affiché.</small></label><input id="email" name="email" type="email" maxlength="160" autocomplete="email" required>
<button class="go" type="submit">Envoyer ma proposition</button><p class="msg" id="msg" role="status" aria-live="polite"></p>
<p class="meta">En envoyant ce formulaire, vous acceptez que vos réponses soient utilisées pour écrire l'article. Voir la <a href="{BASE}/confidentialite/">politique de confidentialité</a>.</p></form></section>
<script>document.getElementById('f').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target,m=document.getElementById('msg'),b=f.querySelector('button');
var d={{}};new FormData(f).forEach(function(v,k){{d[k]=v}});if(d.site&&!/^https?:\\/\\//i.test(d.site))d.site='https://'+d.site;
if((d.probleme||'').length<80||(d.solution||'').length<120||(d.titre||'').length<10){{m.textContent='Développez un peu plus le titre, le problème et la solution.';return}}
b.disabled=true;m.textContent='Envoi...';fetch('{FN}',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(d)}}).then(function(r){{return r.json()}}).then(function(j){{
if(j.ok){{f.reset();m.textContent='Merci ! Votre proposition est bien arrivée. Vous recevrez un e-mail de confirmation.';window.msHit&&msHit('proposition','ok');}}
else{{b.disabled=false;m.textContent={{contact:'Vérifiez votre prénom et votre e-mail.',site:'Vérifiez l\\'adresse de votre site.',court:'Développez un peu plus le titre, le problème et la solution.',limite:'Vous avez déjà envoyé plusieurs propositions aujourd\\'hui. Revenez demain.'}}[j.raison]||'Une erreur est survenue. Réessayez dans un instant.'}}}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez dans un instant.'}})}});</script>"""
    ecrire("/proposer/", page("/proposer/", "Proposer ma solution | Ma solution", "Présentez gratuitement le problème que votre site résout et votre solution. Si votre proposition aide nos lecteurs, nous en faisons un article.", form))
    apropos = f"""<section class="w lect"><h1 style="font-size:clamp(30px,5vw,44px);margin:34px 0 8px">À propos</h1>
<p>Ma solution publie des articles courts et concrets construits toujours de la même façon : un problème réel, la solution qui marche, et le site ou l'outil qui l'apporte.</p>
<h2>D'où viennent les articles</h2><p>Une partie des articles vient de propositions envoyées par des créateurs de sites et d'outils, lues et choisies avant publication. Les autres sont écrits par la rédaction, à partir d'informations vérifiées sur les sites officiels des outils présentés.</p>
<h2>Nos règles</h2><ul><li>La publication d'une proposition est gratuite.</li><li>Nous ne publions que des solutions qui existent vraiment et que nous pouvons vérifier.</li><li>Quand un site présenté est édité par la même équipe que Ma solution, ou quand un lien est un lien partenaire, nous l'indiquons dans l'article.</li><li>Si un jour une présentation est payée, elle sera clairement marquée comme sponsorisée.</li></ul>
<h2>Nous écrire</h2><p>Une erreur dans un article, une question : {CONTACT}.</p></section>"""
    ecrire("/a-propos/", page("/a-propos/", "À propos | Ma solution", "Comment Ma solution choisit et écrit ses articles, et ses règles de transparence.", apropos))
    ml = f"""<section class="w lect"><h1 style="font-size:clamp(30px,5vw,44px);margin:34px 0 8px">Mentions légales</h1>
<h2>Éditeur</h2><p>Particulier, site édité à titre non professionnel. Conformément à l'article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), l'éditeur a choisi de rester anonyme : son identité a été communiquée à l'hébergeur. Contact : {CONTACT}.</p>
<h2>Hébergement</h2><p>GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Formulaire et mesure d'audience : Supabase.</p>
<h2>Liens</h2><p>Les articles contiennent des liens vers des sites tiers, dont l'éditeur n'est pas responsable. Certains liens peuvent être des liens partenaires, signalés dans l'article.</p></section>"""
    ecrire("/mentions-legales/", page("/mentions-legales/", "Mentions légales | Ma solution", "Mentions légales du site Ma solution.", ml))
    conf = f"""<section class="w lect"><h1 style="font-size:clamp(30px,5vw,44px);margin:34px 0 8px">Politique de confidentialité</h1>
<h2>Le formulaire « Proposer ma solution »</h2><p>Nous conservons ce que vous envoyez (titre, problème, solution, résultat, adresse du site, prénom et e-mail) pour lire votre proposition et, si elle est retenue, écrire l'article. Votre e-mail sert uniquement à vous prévenir de la réception et de la publication. Il n'est jamais affiché ni transmis. Les propositions non retenues sont supprimées au bout d'un an.</p>
<h2>Mesure d'audience</h2><p>Nous comptons les pages vues de façon anonyme, sans cookie publicitaire : un identifiant aléatoire stocké dans votre navigateur, la page visitée, le site d'où vous venez et le type d'appareil.</p>
<h2>Vos droits</h2><p>Vous pouvez demander l'accès, la correction ou la suppression de vos données en écrivant à {CONTACT}. Vous pouvez aussi saisir la CNIL.</p></section>"""
    ecrire("/confidentialite/", page("/confidentialite/", "Confidentialité | Ma solution", "Comment Ma solution utilise les données du formulaire et de la mesure d'audience.", conf))
    urls = ["/", "/proposer/", "/a-propos/"] + [f"/{a['slug']}/" for a in arts]
    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{DOMAIN}{BASE}{u}</loc></url>" for u in urls) + "</urlset>")
    print("ok", len(arts), "articles ->", OUT)

if __name__ == "__main__":
    build()
