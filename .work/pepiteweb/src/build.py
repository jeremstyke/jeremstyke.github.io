# Pépite web : annuaire de sites analysés + blog. python3 build.py -> écrit /pepiteweb/ de jeremstyke.github.io.
import os, json, html, shutil, re, datetime
from donnees import SITES, OUTILS, CHECKS
from categories import CATEGORIES, SLUG_CAT
from blog import ARTICLES

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, "..", "..", ".."))
OUT = os.path.join(RACINE, "pepiteweb")
BASE = "/pepiteweb"                       # "" le jour où le site a son domaine
DOMAIN = "https://jeremstyke.github.io"   # puis https://pepiteweb.fr
FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/masolution"
SB = "https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1"
ANON = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe"
CONTACT = "contact@pdfdemarches.fr"
NOM = "Pépite web"
e = html.escape
ANALYSES = json.load(open(os.path.join(ICI, "analyses.json")))
MOIS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"]
def date_fr(d): y, m, j = map(int, d[:10].split("-")); return f"{j} {MOIS[m-1]} {y}"
PHOTOS = os.path.join(OUT, "img", "photos")

def photo(slug):
    """Chemins des photos téléchargées par l'Action (conservées entre deux builds)."""
    f = os.path.join(PHOTOS, slug + ".json")
    if not os.path.exists(f) or not os.path.exists(os.path.join(PHOTOS, slug + "-800.webp")): return None
    m = json.load(open(f)); m["base"] = f"{BASE}/img/photos/{slug}"; return m

CSS = """
:root{--encre:#14213d;--or:#f5b700;--or-f:#fff6d6;--fond:#f1f3f8;--ligne:#dce1ea;--doux:#4a5568;--vert:#0f7b4f;--ambre:#b25e09;--rouge:#b42318;--blanc:#fff}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--blanc);color:var(--encre);font:17px/1.65 "Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--encre)}img{max-width:100%;height:auto;display:block}
:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
.w{max-width:1120px;margin:0 auto;padding:0 20px}.lect{max-width:740px}
h1,h2,h3{font-family:"Familjen Grotesk",system-ui,sans-serif;line-height:1.12;letter-spacing:-.4px;margin:0}
header.h{background:var(--encre);color:#fff}
header.h .w{display:flex;align-items:center;justify-content:space-between;gap:14px;height:66px}
.logo{display:flex;align-items:center;gap:9px;color:#fff;text-decoration:none;font:700 22px/1 "Familjen Grotesk",system-ui,sans-serif}
nav.n{display:flex;gap:18px;align-items:center}nav.n a{color:#fff;text-decoration:none;font-weight:700;font-size:16px}
nav.n a.cta{background:var(--or);color:var(--encre);padding:9px 13px;border-radius:9px;white-space:nowrap}
.fil{font-size:14px;color:var(--doux);margin:18px 0 0}.fil a{color:var(--doux)}
/* accueil */
.hero{background:var(--encre);color:#fff;padding:46px 0 56px}
.hero h1{font-size:clamp(34px,6vw,60px);max-width:820px}
.hero p.sous{color:#c9d1e3;font-size:20px;max-width:640px;margin:14px 0 26px}
.ana{display:flex;gap:10px;max-width:680px;flex-wrap:wrap}
.ana input{flex:1 1 300px;font:inherit;font-size:18px;padding:15px 16px;border-radius:12px;border:2px solid transparent}
.ana button,.btn{background:var(--or);color:var(--encre);border:0;border-radius:12px;padding:15px 20px;font:700 18px/1 "Familjen Grotesk",system-ui,sans-serif;cursor:pointer;text-decoration:none;display:inline-block}
.btn.sombre{background:var(--encre);color:#fff}
.hero small{display:block;color:#9aa6c2;margin-top:10px;font-size:14px}
#res{margin-top:22px}
.res{background:#fff;color:var(--encre);border-radius:16px;padding:22px;max-width:860px}
.res .tete{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
section.bloc{padding:44px 0}section.bloc h2{font-size:clamp(26px,4vw,36px);margin-bottom:6px}
.intro{color:var(--doux);margin:0 0 22px;max-width:680px}
.cartes{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.c{border:1px solid var(--ligne);border-radius:16px;padding:18px;text-decoration:none;color:inherit;display:flex;gap:16px;align-items:flex-start;background:#fff}
.c:hover{border-color:var(--encre)}.c h3{font-size:21px}.c p{margin:6px 0 0;color:var(--doux);font-size:15px}
.c .cat{font-size:13px;font-weight:700;color:var(--doux)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.chip{font-size:13px;background:var(--fond);border-radius:999px;padding:3px 10px;text-decoration:none;color:var(--encre)}
a.chip:hover{background:var(--or-f)}
.cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.cc{position:relative;border-radius:16px;overflow:hidden;min-height:150px;background:var(--encre);color:#fff;text-decoration:none;display:flex;align-items:flex-end}
.cc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.62}
.cc span{position:relative;padding:16px;font:700 21px/1.15 "Familjen Grotesk",system-ui,sans-serif;text-shadow:0 1px 8px rgba(0,0,0,.45)}
.cc small{display:block;font:400 14px/1.3 "Atkinson Hyperlegible",sans-serif;margin-top:4px}
.cc.vide{background:#2a3a5e}
/* pépite (note) */
.pep{flex:none;position:relative;width:64px;height:58px}.pep svg{position:absolute;inset:0}
.pep b{position:absolute;inset:0;display:grid;place-items:center;font:700 19px/1 "Familjen Grotesk",sans-serif;color:var(--encre);padding-top:3px}
.pep.grand{width:132px;height:118px}.pep.grand b{font-size:38px}.pep.grand b i{font-style:normal;font-size:14px;display:block;text-align:center}
/* fiche */
.fiche-tete{background:var(--fond);padding:10px 0 34px;border-bottom:1px solid var(--ligne)}
.ft{display:flex;gap:26px;align-items:center;flex-wrap:wrap;margin-top:18px}
.ft h1{font-size:clamp(34px,5vw,52px)}.ft .acc{font-size:19px;color:var(--doux);margin:8px 0 14px;max-width:640px}
.grille{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:40px;padding:34px 20px 60px}
.grille h2{font-size:28px;margin:34px 0 10px}.grille h2:first-child{margin-top:0}
aside .boite{border:1px solid var(--ligne);border-radius:16px;padding:18px;margin-bottom:16px}
aside h3{font-size:18px;margin-bottom:8px}
.groupe{margin:18px 0}.groupe h3{font-size:19px;margin-bottom:6px}
.ck{display:grid;grid-template-columns:28px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--ligne)}
.ck .i{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:14px;margin-top:2px}
.ck .i.ok{background:var(--vert)}.ck .i.ko{background:var(--rouge)}.ck .i.na{background:#98a2b3}
.ck p{margin:2px 0 0;font-size:15px;color:var(--doux)}.ck .fix{color:var(--rouge)}
.mesures{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0}.mesures div{background:var(--fond);border-radius:12px;padding:10px 14px;font-size:15px}.mesures b{display:block;font-size:20px}
.note{font-size:14px;color:var(--doux);border-left:3px solid var(--or);padding-left:12px;margin:18px 0}
textarea,input,select{font:inherit;width:100%;padding:11px 12px;border:1px solid #c4ccd9;border-radius:10px;background:#fff}
label{display:block;font-weight:700;margin:14px 0 6px}label small{display:block;font-weight:400;color:var(--doux);font-size:14px}
.etoiles{display:flex;gap:4px;flex-direction:row-reverse;justify-content:flex-end}.etoiles input{display:none}
.etoiles label{margin:0;font-size:32px;color:#cbd2de;cursor:pointer;line-height:1}
.etoiles input:checked~label,.etoiles label:hover,.etoiles label:hover~label{color:var(--or)}
.avis{border-top:1px solid var(--ligne);padding:14px 0}.avis .s{color:var(--or);letter-spacing:2px}
.hp{position:absolute;left:-5000px}.msg{font-weight:700;margin-top:10px}
code.emb{display:block;background:var(--fond);border-radius:10px;padding:10px;font-size:12px;word-break:break-all;margin-top:8px}
/* blog */
.art h1{font-size:clamp(32px,5vw,48px);margin:18px 0 10px}.art h2{font-size:28px;margin:36px 0 10px}
.art .meta{color:var(--doux);font-size:15px}.art figure{margin:22px 0}.art figcaption{font-size:13px;color:var(--doux);margin-top:6px}
.sponso{display:inline-block;background:var(--or-f);border:1px solid var(--or);border-radius:8px;padding:2px 8px;font-size:13px;font-weight:700}
footer.f{background:var(--encre);color:#c9d1e3;padding:34px 0 46px;font-size:15px}footer.f a{color:#fff;margin-right:16px;display:inline-block;margin-bottom:6px}
@media (max-width:860px){.grille{grid-template-columns:1fr;gap:10px}.pep.grand{width:104px;height:93px}.pep.grand b{font-size:30px}.ft{gap:16px}nav.n a.lien{display:none}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
"""

def pepite(score, grand=False):
    """La pépite : un éclat d'or facetté, avec la note dedans."""
    s = "?" if score is None else str(score)
    coul = "#f5b700" if score is None or score >= 80 else "#f8c94a" if score >= 50 else "#f3d58b"
    t = f'{s}<i>/100</i>' if grand else s
    return f'''<span class="pep{' grand' if grand else ''}" role="img" aria-label="Note technique : {s} sur 100"><svg viewBox="0 0 66 60" aria-hidden="true"><path d="M14 6 44 2 62 20 58 46 34 58 8 50 2 26Z" fill="{coul}"/><path d="M14 6 30 20 44 2M30 20 62 20M30 20 34 58M30 20 2 26M30 20 8 50" stroke="#14213d" stroke-opacity=".14" stroke-width="1.5" fill="none"/><path d="M14 6 44 2 30 20Z" fill="#fff" fill-opacity=".35"/></svg><b>{t}</b></span>'''

LOGO = '<svg width="30" height="27" viewBox="0 0 66 60" aria-hidden="true"><path d="M14 6 44 2 62 20 58 46 34 58 8 50 2 26Z" fill="#f5b700"/><path d="M14 6 44 2 30 20Z" fill="#fff" fill-opacity=".4"/></svg>'

TRACK = f"""<script>(function(){{var SB='{SB}/vcs_hits',K='{ANON}';
function ls(k,v){{try{{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}}catch(e){{return null}}}}
if(/[?&]moi=1/.test(location.search))ls('aff_moi','1');
var bot=navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|headless|preview|google-|inspection|pagespeed/i.test(navigator.userAgent);
var vid=ls('aff_vid');if(!vid){{vid=Math.random().toString(36).slice(2,12);ls('aff_vid',vid)}}
var ref=document.referrer?(document.referrer.indexOf(location.host)>-1?'interne':document.referrer.split('/')[2]||''):'';
function hit(k,t){{if(bot||ls('aff_moi')==='1')return;try{{fetch(SB,{{method:'POST',keepalive:true,headers:{{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json',Prefer:'return=minimal'}},body:JSON.stringify({{site:'pepiteweb',kind:k,path:location.pathname.slice(0,290),ref:ref.slice(0,290),dev:/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop',vid:vid,target:(t||'').slice(0,290)}})}})}}catch(e){{}}}}
hit('view');window.pwHit=hit;
document.addEventListener('click',function(ev){{var a=ev.target.closest('a[data-sortie]');if(a)hit('sortie',a.getAttribute('data-sortie'))}});}})();</script>"""

def page(chemin, titre, desc, corps, ld=None, image=None, noindex=False, fil=None):
    canon = f"{DOMAIN}{BASE}{chemin}"
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in (ld or []))
    if fil:
        items = [{"@type": "ListItem", "position": i + 1, "name": n, "item": f"{DOMAIN}{BASE}{u}"} for i, (n, u) in enumerate(fil)]
        lds += f'<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":items}, ensure_ascii=False)}</script>'
    og_img = f'<meta property="og:image" content="{DOMAIN}{image}"><meta name="twitter:card" content="summary_large_image">' if image else ""
    return f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(titre)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canon}">{'<meta name="robots" content="noindex,follow">' if noindex else ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="{NOM}"><meta property="og:title" content="{e(titre)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}"><meta property="og:locale" content="fr_FR">{og_img}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 66 60'%3E%3Cpath d='M14 6 44 2 62 20 58 46 34 58 8 50 2 26Z' fill='%23f5b700'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Familjen+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>{CSS}</style>{lds}</head><body>
<header class="h"><div class="w"><a class="logo" href="{BASE}/">{LOGO}{NOM}</a><nav class="n"><a class="lien" href="{BASE}/#categories">Catégories</a><a class="lien" href="{BASE}/blog/">Blog</a><a class="lien" href="{BASE}/methode/">Méthode</a><a class="cta" href="{BASE}/inscrire/">Inscrire mon site</a></nav></div></header>
<main>{corps}</main>
<footer class="f"><div class="w"><p><a href="{BASE}/">Accueil</a><a href="{BASE}/#categories">Catégories</a><a href="{BASE}/blog/">Blog</a><a href="{BASE}/methode/">Notre méthode</a><a href="{BASE}/inscrire/">Inscrire mon site</a><a href="{BASE}/a-propos/">À propos</a><a href="{BASE}/mentions-legales/">Mentions légales</a><a href="{BASE}/confidentialite/">Confidentialité</a></p>
<p>{NOM} : l'annuaire des sites français analysés sur 17 points, avec les avis vérifiés de leurs visiteurs.</p></div></footer>{TRACK}</body></html>"""

def ecrire(chemin, contenu):
    d = os.path.join(OUT, chemin.strip("/")); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(contenu)

def score(s): return ANALYSES.get(s["slug"], {}).get("score")
def lien_outil(o): return f'<a class="chip" href="{BASE}/fait-avec/{OUTILS[o][0]}/">{e(o)}</a>' if o in OUTILS else f'<span class="chip">{e(o)}</span>'

def carte(s):
    return f"""<a class="c" href="{BASE}/site/{s['slug']}/">{pepite(score(s))}<div><span class="cat">{e(s['cat'])}</span><h3>{e(s['nom'])}</h3><p>{e(s['accroche'])}</p></div></a>"""

def carte_cat(slug, n):
    nom = CATEGORIES[slug][0]; p = photo(slug)
    img = f'<img src="{p["base"]}-800.webp" alt="{e(CATEGORIES[slug][4])}" width="800" height="{round(800*p["h"]/p["w"])}" loading="lazy">' if p else ""
    return f'<a class="cc{"" if p else " vide"}" href="{BASE}/categorie/{slug}/">{img}<span>{e(nom)}<small>{(str(n) + " site" + ("s" if n > 1 else "")) if n else "Inscrivez le vôtre"}</small></span></a>'

JS_ANA = """<script>
var LIB=__LIB__;
function pep(s){var c=s==null?'#f5b700':s>=80?'#f5b700':s>=50?'#f8c94a':'#f3d58b';return '<span class="pep grand"><svg viewBox="0 0 66 60" aria-hidden="true"><path d="M14 6 44 2 62 20 58 46 34 58 8 50 2 26Z" fill="'+c+'"/><path d="M14 6 44 2 30 20Z" fill="#fff" fill-opacity=".35"/></svg><b>'+(s==null?'?':s)+'<i>/100</i></b></span>'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
document.getElementById('fa').addEventListener('submit',function(ev){ev.preventDefault();var u=document.getElementById('u').value.trim(),r=document.getElementById('res'),b=this.querySelector('button');if(!u)return;
b.disabled=true;r.innerHTML='<div class="res">Analyse en cours, une dizaine de secondes...</div>';
fetch('__FN__',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'analyser',url:u})}).then(function(x){return x.json()}).then(function(j){b.disabled=false;
if(!j.ok){r.innerHTML='<div class="res">'+({url:'Cette adresse ne semble pas valide.',limite:'Vous avez fait beaucoup d\\'analyses aujourd\\'hui. Revenez demain.'}[j.raison]||'Analyse impossible pour le moment.')+'</div>';return}
if(j.score==null){r.innerHTML='<div class="res">Nous n\\'avons pas pu lire ce site ('+esc(j.checks.erreur||'erreur')+'). Il bloque peut-être les robots, ou il est hors ligne.</div>';return}
var ko=LIB.filter(function(l){return j.checks[l[1]]===false}),ok=LIB.filter(function(l){return j.checks[l[1]]===true});
r.innerHTML='<div class="res"><div class="tete">'+pep(j.score)+'<div><h3 style="font-size:24px">'+esc(j.checks.titre_page||u)+'</h3><p style="margin:6px 0 0;color:#4a5568">'+ok.length+' points réussis sur '+(ok.length+ko.length)+'. Réponse du serveur : '+j.checks.temps_ms+' ms.</p></div></div>'+
(ko.length?'<h3 style="margin-top:18px;font-size:20px">À corriger</h3>'+ko.map(function(l){return '<div class="ck"><span class="i ko">✕</span><div><b>'+l[2]+'</b><p>'+l[3]+'</p><p class="fix">'+esc(l[4])+'</p></div></div>'}).join(''):'<p><b>Bravo, tout est bon.</b></p>')+
'<p style="margin-top:16px"><a class="btn sombre" href="__BASE__/inscrire/?url='+encodeURIComponent(u)+'">Inscrire ce site gratuitement</a></p></div>';window.pwHit&&pwHit('analyse',u)}).catch(function(){b.disabled=false;r.innerHTML='<div class="res">Connexion impossible. Réessayez.</div>'})});
</script>"""

def build():
    # garde les photos (téléchargées par l'Action), efface le reste
    garde = None
    if os.path.isdir(PHOTOS):
        garde = "/tmp/pw_photos"; shutil.rmtree(garde, ignore_errors=True); shutil.copytree(PHOTOS, garde)
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    if garde: shutil.copytree(garde, PHOTOS)
    sites = sorted(SITES, key=lambda s: -(score(s) or 0))
    par_cat = {k: [s for s in sites if SLUG_CAT[s["cat"]] == k] for k in CATEGORIES}
    lib = json.dumps([[g, k, l, p, f] for g, k, l, p, f in CHECKS], ensure_ascii=False)
    urls = []

    # ---------- accueil ----------
    cats_html = "".join(carte_cat(k, len(v)) for k, v in sorted(par_cat.items(), key=lambda kv: -len(kv[1])))
    outils_html = "".join(lien_outil(o) for o in OUTILS)
    acc = f"""<section class="hero"><div class="w"><h1>Les pépites du web français, analysées sur 17 points.</h1>
<p class="sous">Des sites utiles, vérifiés un par un, notés sur 100 et commentés par de vrais visiteurs. Testez aussi le vôtre, gratuitement et sans inscription.</p>
<form class="ana" id="fa"><label for="u" class="hp">Adresse du site à analyser</label><input id="u" type="text" inputmode="url" placeholder="Adresse de votre site, par exemple monsite.fr" autocomplete="url" required><button type="submit">Analyser</button></form>
<small>Sécurité, vitesse, mobile, référencement, mentions légales : le résultat en une dizaine de secondes.</small><div id="res" aria-live="polite"></div></div></section>
<section class="bloc"><div class="w"><h2>Les pépites de l'annuaire</h2><p class="intro">Chaque site est vérifié avant publication, puis analysé automatiquement. Les avis sont publiés seulement après confirmation par e-mail.</p>
<div class="cartes">{''.join(carte(s) for s in sites)}</div></div></section>
<section class="bloc" id="categories" style="background:var(--fond)"><div class="w"><h2>Parcourir par catégorie</h2><p class="intro">Douze catégories pour trouver le bon site, de l'outil en ligne gratuit aux démarches administratives.</p><div class="cats">{cats_html}</div></div></section>
<section class="bloc"><div class="w lect"><h2>Ils ont été faits avec</h2><p class="intro">Chaque propriétaire peut citer et remercier les outils qui l'ont aidé à construire son site. Découvrez les sites faits avec chaque outil.</p><div class="chips">{outils_html}</div>
<h2 style="margin-top:40px">Votre site mérite d'y être ?</h2><p>L'inscription est gratuite. Votre fiche présente votre site, ses points forts, les outils que vous avez utilisés, sa note technique avec les points à améliorer, et les avis de vos visiteurs.</p><p><a class="btn sombre" href="{BASE}/inscrire/">Inscrire mon site</a></p></div></section>
{JS_ANA.replace('__LIB__', lib).replace('__FN__', FN).replace('__BASE__', BASE)}"""
    hp = photo("accueil")
    ecrire("/", page("/", "Pépite web : annuaire de sites français analysés et notés sur 100", "Pépite web : l'annuaire des meilleurs sites français, analysés sur 17 points, notés sur 100 et commentés par de vrais visiteurs. Analysez votre site gratuitement.", acc,
        [{"@context":"https://schema.org","@type":"WebSite","name":NOM,"url":f"{DOMAIN}{BASE}/"},{"@context":"https://schema.org","@type":"Organization","name":NOM,"url":f"{DOMAIN}{BASE}/"}],
        image=(hp["base"] + ".jpg") if hp else None)); urls.append("/")

    # ---------- fiches ----------
    for s in sites:
        a = ANALYSES.get(s["slug"], {}); ch = a.get("checks", {}); sc = a.get("score")
        groupes = {}
        for g, k, l, p, f in CHECKS: groupes.setdefault(g, []).append((k, l, p, f))
        nb_ok = sum(1 for _, k, *_ in CHECKS if ch.get(k) is True); nb_ko = sum(1 for _, k, *_ in CHECKS if ch.get(k) is False)
        ko_noms = [l for _, k, l, *_ in CHECKS if ch.get(k) is False]
        resume = (f"Lors de sa dernière analyse, le {date_fr(a['checked_at'])}, {e(s['nom'])} a obtenu <b>{sc}/100</b> : {nb_ok} points réussis sur {nb_ok + nb_ko}. "
                  f"Son serveur a répondu en {ch.get('temps_ms')} millisecondes, et sa page d'accueil pèse {ch.get('poids_ko')} Ko. "
                  + (f"Il reste à corriger : {', '.join(x.lower() for x in ko_noms)}." if ko_noms else "Tous les points vérifiés sont bons.")) if sc is not None else "Ce site n'a pas encore pu être analysé."
        det = ""
        for g, lst in groupes.items():
            det += f'<div class="groupe"><h3>{e(g)}</h3>'
            for k, l, p, f in lst:
                v = ch.get(k); cl, ic = ("ok", "✓") if v is True else ("ko", "✕") if v is False else ("na", "?")
                det += f'<div class="ck"><span class="i {cl}" aria-label="{"réussi" if v else "à corriger" if v is False else "non vérifié"}">{ic}</span><div><b>{e(l)}</b><p>{e(p)}</p>{f"<p class=fix>Comment corriger : {e(f)}</p>" if v is False else ""}</div></div>'
            det += "</div>"
        outils = "".join(lien_outil(o) for o in s.get("outils", []))
        merci = f'<p class="note">« {e(s["merci"])} »</p>' if s.get("merci") else ""
        transp = []
        if s.get("maison"): transp.append(f"Ce site est édité par l'équipe de {NOM}. Il est analysé avec exactement les mêmes 17 vérifications que tous les autres sites de l'annuaire.")
        if s.get("partenaires"): transp.append("Il contient des liens partenaires : il peut toucher une commission sur certains achats, sans surcoût pour le visiteur.")
        voisins = [x for x in sites if x["slug"] != s["slug"]]
        voisins = sorted(voisins, key=lambda x: (x["cat"] != s["cat"], -(score(x) or 0)))[:3]
        cat_slug = SLUG_CAT[s["cat"]]
        badge = f'<a href="{DOMAIN}{BASE}/site/{s["slug"]}/"><img src="{FN}?badge={s["slug"]}" alt="Note {NOM}" width="168" height="28"></a>'
        corps = f"""<section class="fiche-tete"><div class="w"><p class="fil"><a href="{BASE}/">Accueil</a> › <a href="{BASE}/categorie/{cat_slug}/">{e(s['cat'])}</a> › {e(s['nom'])}</p>
<div class="ft">{pepite(sc, True)}<div><h1>{e(s['nom'])}</h1><p class="acc">{e(s['accroche'])}</p>
<a class="btn" href="{s['url']}/?utm_source=pepiteweb" target="_blank" rel="noopener" data-sortie="{s['slug']}">Visiter {e(s['url'].split('//')[1])}</a> <span id="moy" style="margin-left:10px;color:var(--doux)"></span></div></div></div></section>
<div class="w grille"><div>
<h2>Présentation de {e(s['nom'])}</h2>{s['texte']}
{"<p class=note>" + " ".join(transp) + "</p>" if transp else ""}
<h2>Fait avec</h2><p>Les outils qui ont servi à construire {e(s['nom'])} :</p><div class="chips">{outils}</div>{merci}
<h2>Analyse technique : {sc if sc is not None else "?"}/100</h2><p>{resume}</p>
<div class="mesures"><div><b>{ch.get('temps_ms', '?')} ms</b>réponse du serveur</div><div><b>{ch.get('poids_ko', '?')} Ko</b>page d'accueil</div><div><b>{nb_ok}/{nb_ok + nb_ko}</b>points réussis</div></div>
{det}<p class="note">L'analyse porte sur la page d'accueil et se refait régulièrement. <a href="{BASE}/methode/">Comment nous calculons la note</a>.</p>
<h2 id="avis">Avis des visiteurs</h2><div id="liste-avis"><p>Chargement des avis...</p></div>
<h3 style="margin-top:26px;font-size:22px">Donner votre avis sur {e(s['nom'])}</h3>
<form id="fav" novalidate><div class="hp"><input name="hp" tabindex="-1" autocomplete="off"></div>
<label>Votre note</label><div class="etoiles">{''.join(f'<input type="radio" name="note" id="n{i}" value="{i}"><label for="n{i}" title="{i} sur 5">★</label>' for i in range(5, 0, -1))}</div>
<label for="t">Votre avis<small>Ce que le site vous a apporté, ce qui pourrait être mieux. 40 caractères minimum.</small></label><textarea id="t" name="texte" maxlength="2000" rows="5" required></textarea>
<label for="p">Votre prénom</label><input id="p" name="prenom" maxlength="40" autocomplete="given-name" required>
<label for="m">Votre e-mail<small>Pour confirmer que l'avis vient bien de vous. Il n'est jamais affiché.</small></label><input id="m" name="email" type="email" maxlength="160" autocomplete="email" required>
<p><button class="btn sombre" type="submit" style="margin-top:16px">Envoyer mon avis</button></p><p class="msg" id="mav" role="status" aria-live="polite"></p></form>
</div><aside>
<div class="boite"><h3>En bref</h3><p style="margin:0">Catégorie : <a href="{BASE}/categorie/{cat_slug}/">{e(s['cat'])}</a><br>Note technique : {sc if sc is not None else "?"}/100<br>Dernière analyse : {date_fr(a['checked_at']) if a else "à venir"}</p></div>
<div class="boite"><h3>Vous êtes le propriétaire ?</h3><p style="margin:0 0 6px;font-size:15px">Affichez votre note sur votre site :</p>{badge}<code class="emb">{e(badge)}</code></div>
<div class="boite"><h3>À découvrir aussi</h3>{''.join(f'<p style="margin:8px 0"><a href="{BASE}/site/{v["slug"]}/">{e(v["nom"])}</a> <span style="color:var(--doux)">({score(v)}/100)</span></p>' for v in voisins)}</div>
</aside></div>
<script>(function(){{var S='{s["slug"]}',K='{ANON}';function esc(t){{return String(t).replace(/[&<>"]/g,function(c){{return{{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c]}})}}
var M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
fetch('{SB}/ms_avis_publics?site_slug=eq.'+S+'&order=created_at.desc',{{headers:{{apikey:K,Authorization:'Bearer '+K}}}}).then(function(r){{return r.json()}}).then(function(a){{var l=document.getElementById('liste-avis');
if(!a.length){{l.innerHTML='<p>Pas encore d\\'avis. Vous connaissez ce site ? Soyez le premier à donner le vôtre.</p>';return}}
var m=a.reduce(function(t,x){{return t+x.note}},0)/a.length;document.getElementById('moy').textContent='★ '+m.toFixed(1).replace('.',',')+'/5 ('+a.length+' avis vérifié'+(a.length>1?'s':'')+')';
l.innerHTML=a.map(function(x){{var d=new Date(x.created_at);return '<div class="avis"><span class="s">'+'★'.repeat(x.note)+'<span style="color:#cbd2de">'+'★'.repeat(5-x.note)+'</span></span> <b>'+esc(x.prenom)+'</b> <span style="color:#4a5568;font-size:14px">le '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()+', avis vérifié</span><p style="margin:6px 0 0;white-space:pre-wrap">'+esc(x.texte)+'</p></div>'}}).join('')}}).catch(function(){{document.getElementById('liste-avis').innerHTML='<p>Les avis n\\'ont pas pu être chargés.</p>'}});
if(/avis=publie/.test(location.search))document.getElementById('mav').textContent='Merci, votre avis est publié.';
document.getElementById('fav').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target,m=document.getElementById('mav'),d={{action:'avis',slug:S}};new FormData(f).forEach(function(v,k){{d[k]=v}});
if(!d.note){{m.textContent='Choisissez une note de 1 à 5 étoiles.';return}}if((d.texte||'').length<40){{m.textContent='Votre avis est un peu court : 40 caractères minimum.';return}}
var b=f.querySelector('button');b.disabled=true;m.textContent='Envoi...';
fetch('{FN}',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(d)}}).then(function(r){{return r.json()}}).then(function(j){{b.disabled=false;
if(j.ok){{f.reset();m.textContent='Presque fini : ouvrez l\\'e-mail que nous venons de vous envoyer et cliquez sur « Publier mon avis ».';window.pwHit&&pwHit('avis',S)}}
else m.textContent={{contact:'Vérifiez votre prénom et votre e-mail.',court:'Votre avis est un peu court.',deja:'Vous avez déjà donné un avis sur ce site.',limite:'Trop d\\'avis envoyés aujourd\\'hui. Revenez demain.'}}[j.raison]||'Une erreur est survenue. Réessayez.'}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez.'}})}});}})();</script>"""
        ld = [{"@context":"https://schema.org","@type":"WebSite","name":s["nom"],"url":s["url"],"description":s["accroche"],"inLanguage":"fr"}]
        cp = photo(cat_slug)
        ecrire(f"/site/{s['slug']}/", page(f"/site/{s['slug']}/", f"{s['nom']} : avis et analyse ({sc}/100) | {NOM}", f"{s['nom']} : {s['accroche']} Note technique {sc}/100, analyse détaillée sur 17 points et avis vérifiés des visiteurs.", corps, ld,
            image=(cp["base"] + ".jpg") if cp else None, fil=[("Accueil", "/"), (s["cat"], f"/categorie/{cat_slug}/"), (s["nom"], f"/site/{s['slug']}/")]))
        urls.append(f"/site/{s['slug']}/")

    # ---------- catégories ----------
    for k, (nom, titre, desc, intro, alt) in CATEGORIES.items():
        lst = par_cat[k]; p = photo(k)
        img = f'<figure style="margin:0 0 26px"><img src="{p["base"]}.webp" alt="{e(alt)}" width="{p["w"]}" height="{p["h"]}" style="border-radius:18px;max-height:340px;width:100%;object-fit:cover" fetchpriority="high"><figcaption style="font-size:12px;color:var(--doux);margin-top:6px">Photo : {e(p.get("auteur") or "rawpixel")}, {e((p.get("licence") or "cc0").upper())}</figcaption></figure>' if p else ""
        autres = "".join(f'<a class="chip" href="{BASE}/categorie/{x}/">{e(CATEGORIES[x][0])}</a>' for x in CATEGORIES if x != k)
        corps = f"""<div class="w"><p class="fil"><a href="{BASE}/">Accueil</a> › {e(nom)}</p><h1 style="font-size:clamp(32px,5vw,50px);margin:16px 0 14px">{e(titre.split(' : ')[0])}</h1>
{img}<p class="intro" style="font-size:18px">{e(intro)}</p>
{('<div class="cartes">' + ''.join(carte(s) for s in lst) + '</div>') if lst else f'<p><b>Aucun site dans cette catégorie pour l\'instant.</b> Votre site a sa place ici ? L\'inscription est gratuite.</p><p><a class="btn sombre" href="{BASE}/inscrire/">Inscrire mon site</a></p>'}
<h2 style="font-size:26px;margin:44px 0 12px">Les autres catégories</h2><div class="chips" style="margin-bottom:60px">{autres}</div></div>"""
        ld = [{"@context":"https://schema.org","@type":"CollectionPage","name":titre,"description":desc,"url":f"{DOMAIN}{BASE}/categorie/{k}/",
               **({"image":{"@type":"ImageObject","url":f"{DOMAIN}{p['base']}.jpg","width":p["w"],"height":p["h"],"caption":alt}} if p else {}),
               "mainEntity":{"@type":"ItemList","itemListElement":[{"@type":"ListItem","position":i+1,"url":f"{DOMAIN}{BASE}/site/{s['slug']}/","name":s["nom"]} for i, s in enumerate(lst)]}}]
        ecrire(f"/categorie/{k}/", page(f"/categorie/{k}/", f"{titre} | {NOM}", desc, corps, ld, image=(p["base"] + ".jpg") if p else None, noindex=not lst, fil=[("Accueil", "/"), (nom, f"/categorie/{k}/")]))
        if lst: urls.append(f"/categorie/{k}/")

    # ---------- fait avec ----------
    for o, (slug, url, phrase) in OUTILS.items():
        lst = [s for s in sites if o in s.get("outils", [])]
        corps = f"""<div class="w lect"><p class="fil"><a href="{BASE}/">Accueil</a> › Fait avec {e(o)}</p><h1 style="font-size:clamp(32px,5vw,48px);margin:16px 0 12px">Les sites faits avec {e(o)}</h1>
<p class="intro" style="font-size:18px"><a href="{url}" rel="noopener" target="_blank">{e(o)}</a> est {e(phrase)} Voici les sites de l'annuaire dont les propriétaires disent avoir utilisé {e(o)}, avec leur note technique et leurs avis.</p></div>
<div class="w"><div class="cartes" style="margin-bottom:30px">{''.join(carte(s) for s in lst)}</div><p class="intro">Vous avez construit votre site avec {e(o)} ? Inscrivez-le et citez-le dans la partie « Fait avec » de votre fiche.</p><p style="margin-bottom:60px"><a class="btn sombre" href="{BASE}/inscrire/">Inscrire mon site</a></p></div>"""
        ecrire(f"/fait-avec/{slug}/", page(f"/fait-avec/{slug}/", f"Sites faits avec {o} : exemples et analyses | {NOM}", f"Découvrez des sites français construits avec {o}, analysés sur 17 points et notés sur 100 par {NOM}.", corps, fil=[("Accueil", "/"), (f"Fait avec {o}", f"/fait-avec/{slug}/")]))
        urls.append(f"/fait-avec/{slug}/")

    # ---------- blog ----------
    arts = sorted(ARTICLES, key=lambda a: a["date"], reverse=True)
    liste = "".join(f'<a class="c" href="{BASE}/blog/{a["slug"]}/" style="display:block"><span class="cat">{date_fr(a["date"])}{" · <span class=sponso>Sponsorisé</span>" if a.get("sponso") else ""}</span><h3 style="margin-top:6px">{e(a["titre"])}</h3><p>{e(a["desc"])}</p></a>' for a in arts)
    corps = f"""<div class="w lect"><p class="fil"><a href="{BASE}/">Accueil</a> › Blog</p><h1 style="font-size:clamp(32px,5vw,50px);margin:16px 0 12px">Le blog de {NOM}</h1>
<p class="intro" style="font-size:18px">Des articles pratiques autour des sites de l'annuaire : les problèmes qu'ils règlent, et comment en tirer le meilleur.</p>
<div style="display:grid;gap:14px;margin-bottom:60px">{liste or "<p>Les premiers articles arrivent très bientôt.</p>"}</div></div>"""
    ecrire("/blog/", page("/blog/", f"Blog : conseils pratiques et sites utiles | {NOM}", f"Le blog de {NOM} : des articles pratiques sur les problèmes du quotidien et les sites qui les règlent.", corps, noindex=not arts, fil=[("Accueil", "/"), ("Blog", "/blog/")]))
    if arts: urls.append("/blog/")
    par_slug = {s["slug"]: s for s in sites}
    for a in arts:
        def lien(m):
            cible = m.group(1)
            if cible.startswith("site:"): return f'<a href="{BASE}/site/{cible[5:]}/">{m.group(2)}</a>'
            if cible.startswith("blog:"): return f'<a href="{BASE}/blog/{cible[5:]}/">{m.group(2)}</a>'
            return f'<a href="{cible}" rel="noopener" target="_blank">{m.group(2)}</a>'
        corps_a = re.sub(r"\[\[([^|\]]+)\|([^\]]+)\]\]", lien, a["corps"])
        lies = [par_slug[x] for x in a.get("sites", []) if x in par_slug]
        p = photo("blog-" + a["slug"])
        img = f'<figure><img src="{p["base"]}.webp" alt="{e(a.get("alt", a["titre"]))}" width="{p["w"]}" height="{p["h"]}" style="border-radius:16px" fetchpriority="high"><figcaption>Photo : {e(p.get("auteur") or "rawpixel")}, {e((p.get("licence") or "cc0").upper())}</figcaption></figure>' if p else ""
        corps = f"""<article class="w lect art"><p class="fil"><a href="{BASE}/">Accueil</a> › <a href="{BASE}/blog/">Blog</a></p><h1>{e(a["titre"])}</h1>
<p class="meta">Publié le {date_fr(a["date"])} par la rédaction{" · <span class=sponso>Article sponsorisé</span>" if a.get("sponso") else ""}</p>{img}{corps_a}
{('<h2>Les sites cités dans cet article</h2><div class="cartes">' + ''.join(carte(s) for s in lies) + '</div>') if lies else ""}
<p class="note" style="margin:40px 0 60px">{"Cet article est sponsorisé : le site présenté a payé sa publication. Notre analyse technique reste indépendante." if a.get("sponso") else f"Les sites cités sont analysés dans l'annuaire {NOM} avec la même méthode que tous les autres."}</p></article>"""
        ld = [{"@context":"https://schema.org","@type":"BlogPosting","headline":a["titre"],"description":a["desc"],"datePublished":a["date"],"dateModified":a.get("maj", a["date"]),"inLanguage":"fr","author":{"@type":"Organization","name":NOM},"publisher":{"@type":"Organization","name":NOM},"mainEntityOfPage":f"{DOMAIN}{BASE}/blog/{a['slug']}/",**({"image":f"{DOMAIN}{p['base']}.jpg"} if p else {})}]
        ecrire(f"/blog/{a['slug']}/", page(f"/blog/{a['slug']}/", f"{a['titre']} | {NOM}", a["desc"], corps, ld, image=(p["base"] + ".jpg") if p else None, fil=[("Accueil", "/"), ("Blog", "/blog/"), (a["titre"], f"/blog/{a['slug']}/")]))
        urls.append(f"/blog/{a['slug']}/")

    # ---------- inscrire ----------
    opts = "".join(f'<option>{e(v[0])}</option>' for v in CATEGORIES.values()) + "<option>Autre</option>"
    corps = f"""<div class="w lect"><p class="fil"><a href="{BASE}/">Accueil</a> › Inscrire mon site</p><h1 style="font-size:clamp(32px,5vw,48px);margin:16px 0 12px">Inscrire mon site sur {NOM}</h1>
<p style="font-size:18px">L'inscription est <b>gratuite</b>. Votre fiche présentera votre site, les outils qui vous ont aidé à le construire, son analyse technique détaillée sur 17 points et les avis vérifiés de vos visiteurs. Chaque site est vérifié avant publication.</p>
<form id="fi" novalidate><div class="hp"><input name="hp" tabindex="-1" autocomplete="off"></div>
<label for="url">Adresse du site</label><input id="url" name="url" type="text" inputmode="url" placeholder="https://" maxlength="300" required>
<label for="nom">Nom du site</label><input id="nom" name="nom" maxlength="80" required>
<label for="categorie">Catégorie</label><select id="categorie" name="categorie">{opts}</select>
<label for="description">Présentez votre site<small>Ce qu'il fait, à qui il sert, ce qui le rend différent. 150 caractères minimum : c'est la base de votre fiche.</small></label><textarea id="description" name="description" rows="7" maxlength="2000" required></textarea>
<label for="outils">Fait avec<small>Les outils qui vous ont aidé, séparés par des virgules : par exemple Claude, Supabase, WordPress, Canva.</small></label><input id="outils" name="outils" maxlength="400">
<label for="merci">Un mot de remerciement (facultatif)<small>Pour remercier un outil, une personne ou une communauté qui vous a aidé. Il sera affiché sur votre fiche.</small></label><textarea id="merci" name="merci" rows="3" maxlength="600"></textarea>
<label for="email">Votre e-mail<small>Pour vous prévenir de la publication. Il n'est jamais affiché.</small></label><input id="email" name="email" type="email" maxlength="160" autocomplete="email" required>
<p><button class="btn sombre" type="submit" style="margin-top:18px">Inscrire mon site</button></p><p class="msg" id="mi" role="status" aria-live="polite"></p>
<p style="font-size:14px;color:var(--doux)">En envoyant ce formulaire, vous acceptez que ces informations soient utilisées pour créer votre fiche. Voir la <a href="{BASE}/confidentialite/">politique de confidentialité</a>.</p></form>
<h2 style="font-size:26px;margin:40px 0 10px">Et ensuite ?</h2><p>Votre site est analysé tout de suite et vous recevez sa note par e-mail. Nous vérifions ensuite qu'il est sérieux et en ligne, puis nous publions sa fiche et vous envoyons le lien. Vous pourrez afficher votre note sur votre site grâce à un badge.</p>
<p style="margin-bottom:60px">Bientôt : un article complet sur votre site dans notre blog, en option.</p></div>
<script>(function(){{var q=new URLSearchParams(location.search).get('url');if(q)document.getElementById('url').value=q;
document.getElementById('fi').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target,m=document.getElementById('mi'),d={{action:'inscrire'}};new FormData(f).forEach(function(v,k){{d[k]=v}});
if((d.description||'').length<150){{m.textContent='Présentez votre site en 150 caractères minimum.';return}}
var b=f.querySelector('button');b.disabled=true;m.textContent='Inscription et analyse en cours, une dizaine de secondes...';
fetch('{FN}',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(d)}}).then(function(r){{return r.json()}}).then(function(j){{b.disabled=false;
if(j.ok){{f.reset();m.textContent='Merci ! Votre site est inscrit'+(j.score!=null?' et a obtenu '+j.score+'/100 à sa première analyse':'')+'. Vous recevrez le lien de votre fiche par e-mail dès sa publication.';window.pwHit&&pwHit('inscription','ok')}}
else m.textContent={{url:'Vérifiez l\\'adresse du site.',email:'Vérifiez votre e-mail.',court:'Indiquez le nom du site et une présentation de 150 caractères minimum.',deja:'Ce site est déjà inscrit.',limite:'Trop d\\'inscriptions aujourd\\'hui. Revenez demain.'}}[j.raison]||'Une erreur est survenue. Réessayez.'}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez.'}})}});}})();</script>"""
    ecrire("/inscrire/", page("/inscrire/", f"Inscrire mon site gratuitement | {NOM}", f"Inscrivez votre site gratuitement sur {NOM} : fiche détaillée, analyse technique sur 17 points, avis vérifiés et badge de note.", corps, fil=[("Accueil", "/"), ("Inscrire mon site", "/inscrire/")]))
    urls.append("/inscrire/")

    # ---------- méthode ----------
    lignes = ""
    for g in dict.fromkeys(c[0] for c in CHECKS):
        lignes += f"<h2>{e(g)}</h2>" + "".join(f'<div class="ck"><span class="i ok">✓</span><div><b>{e(l)}</b><p>{e(p)}</p><p>Si le point n\'est pas réussi : {e(f)}</p></div></div>' for gg, k, l, p, f in CHECKS if gg == g)
    corps = f"""<article class="w lect art"><p class="fil"><a href="{BASE}/">Accueil</a> › Notre méthode</p><h1>Comment {NOM} note les sites</h1>
<p>Chaque site de l'annuaire reçoit une note technique sur 100. Elle est calculée automatiquement, avec les mêmes règles pour tout le monde, à partir de 17 vérifications faites sur la page d'accueil. La note correspond simplement à la part des points réussis : 16 points sur 17, par exemple, donnent 94/100.</p>
<p>Cette note ne dit pas si un site est utile ou agréable : ce sont les avis des visiteurs qui le disent. Elle mesure ce qu'un robot peut vérifier objectivement : la sécurité, la rapidité, l'adaptation au mobile, les bases du référencement et la transparence. Un point qui n'a pas pu être vérifié, par exemple parce que le serveur ne répond pas à une demande, n'est pas compté.</p>
{lignes}
<h2>Les avis des visiteurs</h2><p>Un avis n'est publié qu'après un clic sur le lien de confirmation reçu par e-mail, pour s'assurer qu'il vient d'une vraie personne. Une même adresse ne peut laisser qu'un avis par site. Les avis qui ne respectent pas la loi ou visent une personne sont retirés.</p>
<h2>L'analyse gratuite</h2><p>Tout le monde peut analyser n'importe quel site depuis la page d'accueil, sans inscription. Le résultat s'affiche tout de suite, avec ce qu'il faut corriger. Rien n'est publié tant que le propriétaire n'inscrit pas son site.</p><p style="margin-bottom:60px"><a class="btn sombre" href="{BASE}/">Analyser un site</a></p></article>"""
    ecrire("/methode/", page("/methode/", f"Notre méthode : 17 vérifications pour noter un site sur 100 | {NOM}", f"Comment {NOM} calcule la note technique des sites : 17 vérifications sur la sécurité, la vitesse, le mobile, le référencement et la confiance.", corps, fil=[("Accueil", "/"), ("Notre méthode", "/methode/")]))
    urls.append("/methode/")

    # ---------- pages légales ----------
    def simple(ch, t, d, h):
        ecrire(ch, page(ch, f"{t} | {NOM}", d, f'<article class="w lect art"><h1>{e(t)}</h1>{h}<div style="height:60px"></div></article>'))
    simple("/a-propos/", "À propos", f"Qui est derrière {NOM} et comment fonctionne l'annuaire.",
        f"<p>{NOM} est un annuaire de sites français utiles. Chaque site est vérifié avant publication, analysé automatiquement sur 17 points techniques et commenté par des visiteurs dont l'avis est confirmé par e-mail.</p><p>L'inscription est gratuite. Plus tard, une option permettra aux propriétaires qui le souhaitent de faire publier un article complet sur leur site dans notre blog ; ces articles seront toujours marqués comme sponsorisés.</p><p>Certains sites de l'annuaire sont édités par la même équipe que {NOM} : leur fiche l'indique, et ils sont analysés avec exactement la même méthode.</p><p>Notre robot d'analyse s'identifie sous le nom PepiteWebBot. Il lit seulement la page d'accueil, le fichier robots.txt et le sitemap.</p><p>Contact : {CONTACT}.</p>")
    simple("/mentions-legales/", "Mentions légales", f"Mentions légales de {NOM}.",
        f"<h2>Éditeur</h2><p>Particulier, site édité à titre non professionnel. Conformément à l'article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), l'éditeur a choisi de rester anonyme : son identité a été communiquée à l'hébergeur. Contact : {CONTACT}.</p><h2>Hébergement</h2><p>GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Formulaires, avis et mesure d'audience : Supabase.</p><h2>Avis des visiteurs</h2><p>Les avis expriment l'opinion de leurs auteurs. Pour signaler un avis, écrivez à {CONTACT}.</p><h2>Photos</h2><p>Les photos des catégories proviennent d'Openverse, sous licence CC0 ou domaine public.</p>")
    simple("/confidentialite/", "Politique de confidentialité", f"Données collectées par {NOM} et vos droits.",
        f"<h2>Inscription d'un site</h2><p>Nous conservons l'adresse, le nom, la catégorie, la présentation, les outils cités, le mot de remerciement et l'e-mail. L'e-mail sert uniquement à vous prévenir et n'est jamais affiché.</p><h2>Avis</h2><p>Nous conservons le prénom, la note, le texte et l'e-mail. Le prénom, la note et le texte sont publiés après confirmation ; l'e-mail n'est jamais affiché ni transmis.</p><h2>Analyse gratuite</h2><p>Nous gardons le nom du site analysé, sa note et une empreinte de votre adresse IP, pour limiter les abus. Rien n'est publié.</p><h2>Mesure d'audience</h2><p>Comptage anonyme des pages vues, sans cookie publicitaire.</p><h2>Vos droits</h2><p>Accès, correction, suppression de vos données ou de votre avis : écrivez à {CONTACT}. Vous pouvez aussi saisir la CNIL.</p>")

    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' +
        "".join(f"<url><loc>{DOMAIN}{BASE}{u}</loc>" + (lambda p: f"<image:image><image:loc>{DOMAIN}{p['base']}.jpg</image:loc></image:image>" if p else "")(photo(u.split('/')[2]) if u.startswith('/categorie/') else None) + "</url>" for u in urls) + "</urlset>")
    print("ok", len(urls), "pages indexables ->", OUT)

if __name__ == "__main__":
    build()
