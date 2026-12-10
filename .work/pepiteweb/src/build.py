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
:root{--encre:#1d2433;--doux:#5b6475;--ligne:#e6e8ee;--fond:#f6f7f9;--or:#e2a300;--or-f:#fff6dc;--vert:#12805c;--ambre:#b45f06;--rouge:#c0362c;--blanc:#fff;--r:14px}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--blanc);color:var(--encre);font:16.5px/1.65 "Onest",system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--encre)}img{max-width:100%;height:auto;display:block}
:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
.w{max-width:1100px;margin:0 auto;padding:0 28px}.lect{max-width:720px}
h1,h2,h3{font-family:"Onest",system-ui,sans-serif;font-weight:800;line-height:1.15;letter-spacing:-.02em;margin:0}
header.h{background:#fff;border-bottom:1px solid var(--ligne);position:sticky;top:0;z-index:5}
header.h .w{display:flex;align-items:center;justify-content:space-between;gap:14px;height:62px}
.logo{display:flex;align-items:center;gap:8px;color:var(--encre);text-decoration:none;font-weight:800;font-size:19px;letter-spacing:-.02em}
nav.n{display:flex;gap:22px;align-items:center}nav.n a{color:var(--doux);text-decoration:none;font-weight:600;font-size:15px}nav.n a:hover{color:var(--encre)}
nav.n a.cta{background:var(--encre);color:#fff;padding:8px 13px;border-radius:10px;white-space:nowrap}
.fil{font-size:14px;color:var(--doux);margin:18px 0 0}.fil a{color:var(--doux);text-decoration:none}.fil a:hover{text-decoration:underline}
/* accueil */
.hero{padding:64px 0 54px;background:radial-gradient(circle at 1px 1px,#e9ebf0 1px,transparent 0) 0 0/22px 22px}
.hero .w{max-width:820px;text-align:center}
.hero h1{font-size:clamp(32px,5.6vw,56px)}
.hero p.sous{color:var(--doux);font-size:clamp(17px,2.2vw,20px);max-width:600px;margin:16px auto 28px}
.ana{display:flex;gap:6px;max-width:620px;margin:0 auto;background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:6px;box-shadow:0 12px 36px -12px rgba(29,36,51,.22)}
.ana input{flex:1;min-width:0;font:inherit;font-size:17px;padding:12px 12px;border:0;outline:0;background:transparent}
.ana button,.btn{background:var(--encre);color:#fff;border:0;border-radius:11px;padding:13px 18px;font:700 16px/1 "Onest",system-ui,sans-serif;cursor:pointer;text-decoration:none;display:inline-block;text-align:center}
.btn.or{background:var(--or);color:var(--encre)}.btn.clair{background:#fff;color:var(--encre);border:1px solid var(--ligne)}
.hero small{display:block;color:var(--doux);margin-top:14px;font-size:14px}
#res{margin-top:24px;text-align:left}
.res{background:#fff;border:1px solid var(--ligne);border-radius:var(--r);padding:20px;box-shadow:0 12px 36px -16px rgba(29,36,51,.2)}
.res .tete{display:flex;gap:16px;align-items:center}
section.bloc{padding:56px 0}section.bloc h2{font-size:clamp(24px,3.4vw,32px);margin-bottom:6px}
.intro{color:var(--doux);margin:0 0 24px;max-width:640px}
.cartes{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:14px}
.c{border:1px solid var(--ligne);border-radius:var(--r);padding:18px 18px 18px 16px;text-decoration:none;color:inherit;display:grid;grid-template-columns:44px 1fr auto;gap:14px;align-items:start;background:#fff;transition:border-color .15s,box-shadow .15s}
.c:hover{border-color:#cfd4de;box-shadow:0 8px 24px -14px rgba(29,36,51,.35)}
.c h3{font-size:17px;font-weight:700;letter-spacing:-.01em}.c p{margin:4px 0 0;color:var(--doux);font-size:14.5px;line-height:1.5}
.c .cat{font-size:13px;color:var(--doux)}
.ini{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:19px;color:#fff}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.chip{font-size:13.5px;background:#fff;border:1px solid var(--ligne);border-radius:999px;padding:4px 11px;text-decoration:none;color:var(--encre);font-weight:600}
a.chip:hover{border-color:var(--or);background:var(--or-f)}
.cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.cc{position:relative;border-radius:var(--r);overflow:hidden;aspect-ratio:16/10;background:#2c3446;color:#fff;text-decoration:none;display:flex;align-items:flex-end}
.cc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.cc:hover img{transform:scale(1.04)}
.cc::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(17,22,34,.82),rgba(17,22,34,.05) 60%)}
.cc span{position:relative;z-index:1;padding:14px 16px;font-weight:700;font-size:18px;line-height:1.2}
.cc small{display:block;font-weight:400;font-size:13.5px;opacity:.85;margin-top:3px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--ligne);border-radius:var(--r);background:#fff;margin:-26px auto 0;position:relative;max-width:900px}
.stats div{padding:16px 14px;text-align:center;border-left:1px solid var(--ligne);font-size:13.5px;color:var(--doux);line-height:1.35}.stats div:first-child{border-left:0}.stats b{display:block;font-size:22px;color:var(--encre)}
.etapes{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;counter-reset:e}
.etapes div{border:1px solid var(--ligne);border-radius:var(--r);padding:18px;background:#fff}
.etapes div::before{counter-increment:e;content:counter(e);display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--or-f);color:#8a5a00;font-weight:800;margin-bottom:10px}
.etapes b{display:block;margin-bottom:4px}.etapes p{margin:0;color:var(--doux);font-size:14.5px;line-height:1.5}
.pro{background:var(--encre);color:#fff;border-radius:20px;padding:34px;display:grid;grid-template-columns:1.2fr 1fr;gap:30px;align-items:center}
.pro h2{color:#fff}.pro p{color:#c8cedb}.pro ul{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.pro li{background:rgba(255,255,255,.07);border-radius:12px;padding:11px 14px 11px 40px;position:relative;font-size:15px}
.pro li::before{content:"✓";position:absolute;left:14px;top:10px;color:var(--or);font-weight:800}
.hero .ou{margin-top:18px;font-size:15px;color:var(--doux)}.hero .ou a{font-weight:600}
@media (max-width:760px){.stats{grid-template-columns:repeat(2,1fr);margin:-20px 0 0}.stats div:nth-child(3){border-left:0}.stats div:nth-child(n+3){border-top:1px solid var(--ligne)}.etapes{grid-template-columns:1fr 1fr}.pro{grid-template-columns:1fr;padding:24px}}
@media (max-width:420px){.etapes{grid-template-columns:1fr}}
.barre{display:none}
@media (max-width:760px){body{padding-bottom:92px}.barre{display:flex;position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:20;background:rgba(29,36,51,.94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:20px;padding:7px;box-shadow:0 12px 30px -8px rgba(17,22,34,.5);justify-content:space-between}
.barre a{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;color:#c8cedb;text-decoration:none;font-size:11px;font-weight:600;padding:7px 2px;border-radius:14px}
.barre a svg{width:22px;height:22px}.barre a.on{color:#fff;background:rgba(255,255,255,.1)}.barre a.plus{color:var(--encre);background:var(--or)}}
.connexion{background:var(--fond);border-radius:var(--r);padding:18px}@media (max-width:560px){.connexion .ana{flex-direction:column}.connexion .ana button{width:100%}}
.dofollow{display:inline-flex;align-items:center;gap:6px;background:#e8f5ef;color:var(--vert);border-radius:8px;padding:3px 9px;font-size:13px;font-weight:700}
.site-c{border:1px solid var(--ligne);border-radius:var(--r);padding:18px;margin:14px 0}
.statut{display:inline-block;border-radius:8px;padding:2px 9px;font-size:13px;font-weight:700}
.statut.valide{background:#e8f5ef;color:var(--vert)}.statut.nouveau{background:var(--or-f);color:#8a5a00}
.ini.logo{background:#fff;border:1px solid var(--ligne);overflow:hidden}.ini.logo img{width:100%;height:100%;object-fit:contain}
/* note : anneau */
.note-r{--v:0;--c:var(--vert);flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--v)*1%),#eceef2 0);position:relative}
.note-r::before{content:"";position:absolute;inset:5px;border-radius:50%;background:#fff}
.note-r b{position:relative;font-weight:800;font-size:16px}
.note-r.grand{width:96px;height:96px}.note-r.grand::before{inset:8px}.note-r.grand b{font-size:28px;line-height:1;text-align:center}.note-r.grand b i{display:block;font-style:normal;font-size:12px;font-weight:600;color:var(--doux);margin-top:3px}
/* fiche */
.fiche-tete{padding:6px 0 30px;border-bottom:1px solid var(--ligne)}
.ft{display:grid;grid-template-columns:64px 1fr auto;gap:18px;align-items:center;margin-top:22px}
.ft .ini{width:64px;height:64px;font-size:28px;border-radius:16px}
.ft h1{font-size:clamp(26px,4.2vw,42px)}.ft .cat{color:var(--doux);font-size:14.5px;margin-top:4px}
.ft-bas{margin-top:18px;max-width:760px}.ft-bas .acc{font-size:clamp(16.5px,2vw,19px);color:var(--doux);margin:0 0 18px}
.actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.actions .btn{white-space:nowrap;padding:13px 14px}
.grille{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:48px;padding:36px 28px 70px}
.grille h2{font-size:24px;margin:40px 0 12px}.grille>div>h2:first-child{margin-top:0}
aside .boite{border:1px solid var(--ligne);border-radius:var(--r);padding:18px;margin-bottom:14px;font-size:15px}
aside h3{font-size:16px;margin-bottom:8px}
.groupe{border:1px solid var(--ligne);border-radius:var(--r);padding:4px 18px;margin:12px 0}
.groupe h3{font-size:15px;color:var(--doux);font-weight:700;padding:12px 0 4px}
.ck{display:grid;grid-template-columns:22px 1fr;gap:12px;padding:11px 0;border-top:1px solid var(--ligne)}
.groupe h3+.ck{border-top:0}
.ck .i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:12px;margin-top:2px}
.ck .i.ok{background:var(--vert)}.ck .i.ko{background:var(--rouge)}.ck .i.na{background:#98a2b3}
.ck b{font-weight:600}.ck p{margin:2px 0 0;font-size:14.5px;color:var(--doux);line-height:1.5}.ck .fix{color:var(--rouge)}
.mesures{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}.mesures div{background:var(--fond);border-radius:12px;padding:12px 14px;font-size:13.5px;color:var(--doux)}.mesures b{display:block;font-size:20px;color:var(--encre)}
.cap{margin:22px 0 0;max-width:760px}.cap img{width:100%;border:1px solid var(--ligne);border-radius:14px;box-shadow:0 14px 34px -16px rgba(29,36,51,.35)}
@media (max-width:600px){.cap{max-width:260px;margin:20px auto 0}}
.note{font-size:14px;color:var(--doux);background:var(--fond);border-radius:12px;padding:12px 14px;margin:18px 0}
textarea,input,select{font:inherit;width:100%;padding:11px 12px;border:1px solid #d5d9e2;border-radius:10px;background:#fff}
label{display:block;font-weight:600;margin:16px 0 6px}label small{display:block;font-weight:400;color:var(--doux);font-size:14px}
.etoiles{display:flex;gap:4px;flex-direction:row-reverse;justify-content:flex-end}.etoiles input{display:none}
.etoiles label{margin:0;font-size:30px;color:#d6dae2;cursor:pointer;line-height:1}
.etoiles input:checked~label,.etoiles label:hover,.etoiles label:hover~label{color:var(--or)}
.avis{border-top:1px solid var(--ligne);padding:14px 0}.avis .s{color:var(--or);letter-spacing:1px}
.hp{position:absolute;left:-5000px}.msg{font-weight:600;margin-top:10px}
code.emb{display:block;background:var(--fond);border-radius:10px;padding:10px;font-size:11.5px;word-break:break-all;margin-top:8px}
/* blog */
.art h1{font-size:clamp(28px,4.6vw,44px);margin:18px 0 10px}.art h2{font-size:24px;margin:38px 0 10px}
.art .meta{color:var(--doux);font-size:15px}.art figure{margin:22px 0}.art figcaption{font-size:13px;color:var(--doux);margin-top:6px}
.sponso{display:inline-block;background:var(--or-f);border-radius:6px;padding:1px 7px;font-size:12.5px;font-weight:700}
footer.f{border-top:1px solid var(--ligne);background:var(--fond);color:var(--doux);padding:34px 0 46px;font-size:14.5px}footer.f a{color:var(--encre);margin-right:16px;display:inline-block;margin-bottom:6px;text-decoration:none}footer.f a:hover{text-decoration:underline}
@media (max-width:860px){.grille{grid-template-columns:1fr;gap:6px;padding-top:26px}nav.n a.lien{display:none}}
@media (max-width:560px){.ft{grid-template-columns:52px 1fr;gap:14px}.ft .ini{width:52px;height:52px;font-size:23px}.ft .note-r{grid-column:1/-1;justify-self:start;display:none}.ft-mob{display:flex!important}
.c{grid-template-columns:40px 1fr auto;gap:12px}.ini{width:40px;height:40px}.hero{padding:44px 0 40px}.actions .btn{flex:1}.mesures div{padding:10px}.mesures b{font-size:17px}}
.ft-mob{display:none;align-items:center;gap:12px;margin:16px 0 0;font-size:14.5px;color:var(--doux)}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
"""

def pepite(score, grand=False):
    """La note : un anneau qui se remplit, vert, ambre ou rouge."""
    v = 0 if score is None else score
    c = "var(--vert)" if v >= 80 else "var(--ambre)" if v >= 50 else "var(--rouge)"
    t = ("?" if score is None else str(score)) + ("<i>sur 100</i>" if grand else "")
    return f'<span class="note-r{" grand" if grand else ""}" style="--v:{v};--c:{c}" role="img" aria-label="Note technique : {"?" if score is None else score} sur 100"><b>{t}</b></span>'

TEINTES = ["#2f6fdb", "#12805c", "#c2410c", "#7c3aed", "#0e7490", "#b45309", "#be185d", "#4d7c0f"]
def initiale(s):
    if s.get("logo"): return f'<span class="ini logo"><img src="{e(s["logo"])}" alt="Logo de {e(s["nom"])}" width="64" height="64" loading="lazy"></span>'
    i = sum(map(ord, s["slug"])) % len(TEINTES)
    return f'<span class="ini" style="background:{TEINTES[i]}" aria-hidden="true">{e(s["nom"][0].upper())}</span>'

LOGO = '<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#1d2433"/><g transform="translate(-6.4 -4.2) scale(1.2)"><path d="M15 38c-3-7 2-15 9-18 6-3 10 1 15-1 6-2 12 3 11 10 0 6-3 12-10 14-7 2-12 0-17 0-4 0-6-2-8-5z" fill="#f2b51c"/><path d="M21 30c2-4 6-6 10-5" fill="none" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/></g><path d="M49 8l1.8 4.2L55 14l-4.2 1.8L49 20l-1.8-4.2L43 14l4.2-1.8z" fill="#fff"/></svg>'

TRACK = f"""<script>(function(){{var SB='{SB}/vcs_hits',K='{ANON}';
function ls(k,v){{try{{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}}catch(e){{return null}}}}
if(/[?&]moi=1/.test(location.search))ls('aff_moi','1');
var bot=navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|headless|preview|google-|inspection|pagespeed/i.test(navigator.userAgent);
var vid=ls('aff_vid');if(!vid){{vid=Math.random().toString(36).slice(2,12);ls('aff_vid',vid)}}
var ref=document.referrer?(document.referrer.indexOf(location.host)>-1?'interne':document.referrer.split('/')[2]||''):'';
function hit(k,t){{if(bot||ls('aff_moi')==='1')return;try{{fetch(SB,{{method:'POST',keepalive:true,headers:{{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json',Prefer:'return=minimal'}},body:JSON.stringify({{site:'pepiteweb',kind:k,path:location.pathname.slice(0,290),ref:ref.slice(0,290),dev:/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop',vid:vid,target:(t||'').slice(0,290)}})}})}}catch(e){{}}}}
hit('view');window.pwHit=hit;
document.addEventListener('click',function(ev){{var a=ev.target.closest('a[data-sortie]');if(a)hit('sortie',a.getAttribute('data-sortie'))}});}})();</script>"""

AUTH = f"""<script>(function(){{var FN='{FN}';window.PW={{FN:FN,
s:function(v){{try{{if(v===undefined)return localStorage.getItem('pw_session');if(v===null)localStorage.removeItem('pw_session');else localStorage.setItem('pw_session',v)}}catch(e){{return null}}}},
post:function(d){{if(this.s())d.session=this.s();return fetch(FN,{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(d)}}).then(function(r){{return r.json()}})}},
boite:function(el,texte){{el.innerHTML='<div class="connexion"><p style="margin:0 0 10px">'+texte+'</p><form class="fc"><label for="ce" class="hp">Votre e-mail</label><div class="ana" style="margin:0;box-shadow:none"><input id="ce" type="email" placeholder="votre@email.fr" autocomplete="email" required><button type="submit">Recevoir mon lien</button></div><label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:14.5px;margin:10px 0 0"><input type="checkbox" class="nl" style="width:auto;margin-top:4px"> Je veux recevoir la lettre de Pépite web : les nouvelles pépites, une fois par semaine. Désinscription en un clic.</label><p class="msg" role="status" aria-live="polite"></p><p style="font-size:13.5px;color:var(--doux);margin:6px 0 0">Pas de mot de passe : vous recevez un lien de connexion par e-mail. Le compte se crée tout seul à la première connexion.</p></form></div>';
el.querySelector('form').addEventListener('submit',function(ev){{ev.preventDefault();var m=el.querySelector('.msg'),b=el.querySelector('button');b.disabled=true;m.textContent='Envoi...';
PW.post({{action:'connexion',email:el.querySelector('input[type=email]').value,newsletter:el.querySelector('.nl').checked,suite:location.pathname.replace('{BASE}','')}}).then(function(j){{b.disabled=false;m.textContent=j.ok?'C\\'est envoyé : ouvrez l\\'e-mail et cliquez sur « Me connecter ».':({{email:'Vérifiez votre e-mail.',limite:'Trop de demandes aujourd\\'hui. Revenez demain.'}}[j.raison]||'Envoi impossible. Réessayez.')}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez.'}})}})}}}};
var q=new URLSearchParams(location.search),l=q.get('lien');
PW.pret=l?PW.post({{action:'valider_lien',lien:l}}).then(function(j){{if(j.ok)PW.s(j.session);history.replaceState(null,'',location.pathname+location.hash);return j.ok}}).catch(function(){{return false}}):Promise.resolve(!!PW.s());
PW.pret.then(function(ok){{document.querySelectorAll('[data-espace]').forEach(function(a){{a.textContent=PW.s()?'Mon espace':'Se connecter'}})}});}})();</script>"""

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
<link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20rx%3D%2216%22%20fill%3D%22%231d2433%22%2F%3E%3Cg%20transform%3D%22translate%28-6.4%20-4.2%29%20scale%281.2%29%22%3E%3Cpath%20d%3D%22M15%2038c-3-7%202-15%209-18%206-3%2010%201%2015-1%206-2%2012%203%2011%2010%200%206-3%2012-10%2014-7%202-12%200-17%200-4%200-6-2-8-5z%22%20fill%3D%22%23f2b51c%22%2F%3E%3Cpath%20d%3D%22M21%2030c2-4%206-6%2010-5%22%20fill%3D%22none%22%20stroke%3D%22%23ffe08a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fg%3E%3Cpath%20d%3D%22M49%208l1.8%204.2L55%2014l-4.2%201.8L49%2020l-1.8-4.2L43%2014l4.2-1.8z%22%20fill%3D%22%23fff%22%2F%3E%3C%2Fsvg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style>{lds}</head><body>
<header class="h"><div class="w"><a class="logo" href="{BASE}/">{LOGO}{NOM}</a><nav class="n"><a class="lien" href="{BASE}/#categories">Catégories</a><a class="lien" href="{BASE}/blog/">Blog</a><a class="lien" href="{BASE}/methode/">Méthode</a><a class="lien" href="{BASE}/compte/" data-espace>Mon espace</a><a class="cta" href="{BASE}/inscrire/">Inscrire mon site</a></nav></div></header>
{AUTH}<main>{corps}</main>
<nav class="barre" aria-label="Navigation rapide">{barre(chemin)}</nav>
<footer class="f"><div class="w"><p><a href="{BASE}/">Accueil</a><a href="{BASE}/#categories">Catégories</a><a href="{BASE}/blog/">Blog</a><a href="{BASE}/methode/">Notre méthode</a><a href="{BASE}/inscrire/">Inscrire mon site</a><a href="{BASE}/compte/">Mon espace</a><a href="{BASE}/contact/">Contact</a><a href="{BASE}/a-propos/">À propos</a><a href="{BASE}/mentions-legales/">Mentions légales</a><a href="{BASE}/confidentialite/">Confidentialité</a></p>
<p>{NOM} : l'annuaire des sites francophones analysés sur 17 points, avec les avis vérifiés de leurs visiteurs.</p></div></footer>{TRACK}</body></html>"""

IC = {
 "acc": '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 "cat": '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 "ana": '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 "blog": '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 "plus": '<path d="M12 5v14M5 12h14"/>',
}
def barre(chemin):
    items = [("acc", "Accueil", "/", chemin == "/"), ("cat", "Catégories", "/#categories", chemin.startswith("/categorie")),
             ("ana", "Analyser", "/#u", False), ("blog", "Blog", "/blog/", chemin.startswith("/blog")), ("plus", "Inscrire", "/inscrire/", chemin == "/inscrire/")]
    return "".join(f'<a href="{BASE}{u}" class="{"plus" if k == "plus" else "on" if on else ""}"{" aria-current=page" if on else ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IC[k]}</svg>{t}</a>' for k, t, u, on in items)

def ecrire(chemin, contenu):
    d = os.path.join(OUT, chemin.strip("/")); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(contenu)

def capture(s):
    d = os.path.join(OUT, "img", "captures")
    if not os.path.exists(os.path.join(d, s["slug"] + ".webp")): return ""
    b = f'{BASE}/img/captures/{s["slug"]}'
    m = f'<source media="(max-width:600px)" srcset="{b}-m.webp" width="390" height="760">' if os.path.exists(os.path.join(d, s["slug"] + "-m.webp")) else ""
    return f'<figure class="cap"><picture>{m}<img src="{b}.webp" alt="Capture d’écran de la page d’accueil de {e(s["nom"])}" width="1280" height="800" fetchpriority="high"></picture></figure>'

def score(s): return ANALYSES.get(s["slug"], {}).get("score")
def lien_outil(o): return f'<a class="chip" href="{BASE}/fait-avec/{OUTILS[o][0]}/">{e(o)}</a>' if o in OUTILS else f'<span class="chip">{e(o)}</span>'

def carte(s):
    return f"""<a class="c" href="{BASE}/site/{s['slug']}/">{initiale(s)}<div><h3>{e(s['nom'])}</h3><span class="cat">{e(s['cat'])}</span><p>{e(s['accroche'])}</p></div>{pepite(score(s))}</a>"""

def carte_cat(slug, n):
    nom = CATEGORIES[slug][0]; p = photo(slug)
    img = f'<img src="{p["base"]}-800.webp" alt="{e(CATEGORIES[slug][4])}" width="800" height="{round(800*p["h"]/p["w"])}" loading="lazy">' if p else ""
    return f'<a class="cc{"" if p else " vide"}" href="{BASE}/categorie/{slug}/">{img}<span>{e(nom)}<small>{(str(n) + " site" + ("s" if n > 1 else "")) if n else "Inscrivez le vôtre"}</small></span></a>'

JS_ANA = """<script>
var LIB=__LIB__;
function pep(s){var c=s>=80?'var(--vert)':s>=50?'var(--ambre)':'var(--rouge)';return '<span class="note-r grand" style="--v:'+(s||0)+';--c:'+c+'"><b>'+(s==null?'?':s)+'<i>sur 100</i></b></span>'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
if(location.hash==='#u')setTimeout(function(){document.getElementById('u').focus()},300);
window.addEventListener('hashchange',function(){if(location.hash==='#u')document.getElementById('u').focus()});
document.getElementById('fa').addEventListener('submit',function(ev){ev.preventDefault();var u=document.getElementById('u').value.trim(),r=document.getElementById('res'),b=this.querySelector('button');if(!u)return;
b.disabled=true;r.innerHTML='<div class="res">Analyse en cours, une dizaine de secondes...</div>';
fetch('__FN__',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'analyser',url:u})}).then(function(x){return x.json()}).then(function(j){b.disabled=false;
if(!j.ok){r.innerHTML='<div class="res">'+({url:'Cette adresse ne semble pas valide.',limite:'Vous avez fait beaucoup d\\'analyses aujourd\\'hui. Revenez demain.'}[j.raison]||'Analyse impossible pour le moment.')+'</div>';return}
if(j.score==null){r.innerHTML='<div class="res">Nous n\\'avons pas pu lire ce site ('+esc(j.checks.erreur||'erreur')+'). Il bloque peut-être les robots, ou il est hors ligne.</div>';return}
var ko=LIB.filter(function(l){return j.checks[l[1]]===false}),ok=LIB.filter(function(l){return j.checks[l[1]]===true});
r.innerHTML='<div class="res"><div class="tete">'+pep(j.score)+'<div><h3 style="font-size:19px">'+esc(j.checks.titre_page||u)+'</h3><p style="margin:6px 0 0;color:#4a5568">'+ok.length+' points réussis sur '+(ok.length+ko.length)+'. Réponse du serveur : '+j.checks.temps_ms+' ms.</p></div></div>'+
(ko.length?'<h3 style="margin-top:18px;font-size:20px">À corriger</h3>'+ko.map(function(l){return '<div class="ck"><span class="i ko">✕</span><div><b>'+l[2]+'</b><p>'+l[3]+'</p><p class="fix">'+esc(l[4])+'</p></div></div>'}).join(''):'<p><b>Bravo, tout est bon.</b></p>')+
'<p style="margin-top:16px"><a class="btn" href="__BASE__/inscrire/?url='+encodeURIComponent(u)+'">Inscrire ce site gratuitement</a></p></div>';window.pwHit&&pwHit('analyse',u)}).catch(function(){b.disabled=false;r.innerHTML='<div class="res">Connexion impossible. Réessayez.</div>'})});
</script>"""

def build():
    # garde les photos (téléchargées par l'Action), efface le reste
    gardes = {}
    for sous in ("photos", "captures"):
        d = os.path.join(OUT, "img", sous)
        if os.path.isdir(d):
            t = "/tmp/pw_" + sous; shutil.rmtree(t, ignore_errors=True); shutil.copytree(d, t); gardes[d] = t
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    for d, t in gardes.items(): shutil.copytree(t, d)
    shutil.copytree(os.path.join(ICI, "..", "logos"), os.path.join(OUT, "img", "logos"))
    sites = sorted(SITES, key=lambda s: -(score(s) or 0))
    par_cat = {k: [s for s in sites if SLUG_CAT[s["cat"]] == k] for k in CATEGORIES}
    lib = json.dumps([[g, k, l, p, f] for g, k, l, p, f in CHECKS], ensure_ascii=False)
    urls = []

    # ---------- accueil ----------
    cats_html = "".join(carte_cat(k, len(v)) for k, v in sorted(par_cat.items(), key=lambda kv: -len(kv[1])))
    outils_html = "".join(lien_outil(o) for o in OUTILS)
    acc = f"""<section class="hero"><div class="w"><h1>Les meilleurs sites francophones, vérifiés et notés.</h1>
<p class="sous">Chaque site est analysé sur 17 points et noté par des membres vérifiés. Testez aussi le vôtre, gratuitement et sans inscription.</p>
<form class="ana" id="fa"><label for="u" class="hp">Adresse du site à analyser</label><input id="u" type="text" inputmode="url" placeholder="monsite.fr" autocomplete="url" required><button type="submit">Analyser</button></form>
<small>Sécurité, vitesse, mobile, référencement, mentions légales : le résultat en une dizaine de secondes.</small><div id="res" aria-live="polite"></div>
<p class="ou">ou <a href="#annuaire">parcourez l'annuaire</a></p></div></section>
<div class="w"><div class="stats"><div><b>{len(sites)}</b>sites vérifiés</div><div><b>17</b>points analysés par site</div><div><b>100 %</b>des avis par des membres vérifiés</div><div><b>0 €</b>fiche avec lien dofollow</div></div></div>
<section class="bloc" id="annuaire"><div class="w"><h2>Les pépites de l'annuaire</h2><p class="intro">Des sites vérifiés un par un avant publication, puis analysés automatiquement.</p>
<div class="cartes">{''.join(carte(s) for s in sites)}</div></div></section>
<section class="bloc" id="categories" style="background:var(--fond)"><div class="w"><h2>Parcourir par catégorie</h2><p class="intro">De l'outil en ligne gratuit aux démarches administratives, trouvez le bon site en deux clics.</p><div class="cats">{cats_html}</div></div></section>
<section class="bloc"><div class="w"><h2>Comment ça marche</h2><p class="intro">Pépite web ne se contente pas de lister des sites : il les vérifie, les mesure et laisse la parole aux vrais visiteurs.</p>
<div class="etapes"><div><b>Le site est inscrit</b><p>Son propriétaire le présente gratuitement, avec les outils qui l'ont aidé à le construire.</p></div><div><b>Nous le vérifions</b><p>Chaque site est contrôlé avant publication : en ligne, sérieux, utile.</p></div><div><b>Il est analysé</b><p>17 vérifications automatiques donnent une note sur 100, refaite régulièrement.</p></div><div><b>Les membres donnent leur avis</b><p>Il faut un compte, à l'e-mail vérifié, pour noter un site.</p></div></div></div></section>
<section class="bloc" style="padding-top:10px"><div class="w"><div class="pro"><div><h2>Vous avez un site ? Faites-le connaître.</h2><p>Inscrivez-le gratuitement : il gagne une fiche complète, un lien dofollow vers votre site, et un audit qui vous dit exactement quoi améliorer.</p><p style="margin-bottom:0"><a class="btn or" href="{BASE}/inscrire/">Inscrire mon site gratuitement</a></p></div>
<ul><li>Une fiche détaillée avec un <b style="color:#fff">lien dofollow</b> vers votre site</li><li>Une capture d'écran de votre site, faite par nos soins</li><li>Votre note sur 100 et la liste des corrections à faire</li><li>Des avis vérifiés de vos visiteurs</li><li>Un badge à afficher sur votre site</li><li>Votre site dans la page de chaque outil cité</li></ul></div></div></section>
<section class="bloc" style="padding-top:10px"><div class="w lect"><h2>Ils ont été faits avec</h2><p class="intro">Les propriétaires citent et remercient les outils qui les ont aidés. Découvrez les sites faits avec chacun.</p><div class="chips">{outils_html}</div></div></section>
{JS_ANA.replace('__LIB__', lib).replace('__FN__', FN).replace('__BASE__', BASE)}"""
    hp = photo("accueil")
    ecrire("/", page("/", "Pépite web : annuaire de sites francophones analysés et notés sur 100", "Pépite web : l'annuaire des meilleurs sites francophones, analysés sur 17 points, notés sur 100 et commentés par de vrais visiteurs. Analysez votre site gratuitement.", acc,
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
<div class="ft">{initiale(s)}<div><h1>{e(s['nom'])}</h1><div class="cat">{e(s['cat'])} · {e(s['url'].split('//')[1])}</div></div>{pepite(sc, True)}</div>
{capture(s)}<div class="ft-bas"><div class="ft-mob">{pepite(sc)}<span>Note technique sur 100, sur 17 points vérifiés</span></div><p class="acc" style="margin-top:14px">{e(s['accroche'])}</p>
<div class="actions"><a class="btn" href="{s['url']}/?utm_source=pepiteweb" target="_blank" rel="noopener" data-sortie="{s['slug']}">Visiter le site</a><a class="btn clair" href="#avis">Donner mon avis</a><span class="dofollow" title="Le lien vers ce site transmet sa popularité aux moteurs de recherche">✓ Lien dofollow</span><span id="moy" style="color:var(--doux);font-size:15px"></span></div></div></div></section>
<div class="w grille"><div>
<h2>Présentation de {e(s['nom'])}</h2>{s['texte']}
{"<p class=note>" + " ".join(transp) + "</p>" if transp else ""}
<h2>Fait avec</h2><p>Les outils qui ont servi à construire {e(s['nom'])} :</p><div class="chips">{outils}</div>{merci}
<h2>Analyse technique : {sc if sc is not None else "?"}/100</h2><p>{resume}</p>
<div class="mesures"><div><b>{ch.get('temps_ms', '?')} ms</b>réponse du serveur</div><div><b>{ch.get('poids_ko', '?')} Ko</b>page d'accueil</div><div><b>{nb_ok}/{nb_ok + nb_ko}</b>points réussis</div></div>
{det}<p class="note">L'analyse porte sur la page d'accueil et se refait régulièrement. <a href="{BASE}/methode/">Comment nous calculons la note</a>.</p>
<h2 id="avis">Avis des membres</h2><div id="liste-avis"><p>Chargement des avis...</p></div>
<h3 style="margin-top:26px;font-size:20px">Donner votre avis sur {e(s['nom'])}</h3><p style="color:var(--doux);font-size:15px;margin:4px 0 12px">Réservé aux membres : chaque avis est lié à un compte dont l'e-mail est vérifié.</p>
<div id="zone-avis"></div>
</div><aside>
<div class="boite"><h3>En bref</h3><p style="margin:0">Catégorie : <a href="{BASE}/categorie/{cat_slug}/">{e(s['cat'])}</a><br>Note technique : {sc if sc is not None else "?"}/100<br>Dernière analyse : {date_fr(a['checked_at']) if a else "à venir"}</p></div>
<div class="boite"><h3>Lien dofollow</h3><p style="margin:0;font-size:14.5px">Le lien vers {e(s['nom'])} est un lien <b>dofollow</b> : il transmet de la popularité au site pour son référencement sur Google.</p></div>
<div class="boite"><h3>Vous êtes le propriétaire ?</h3><p style="margin:0 0 6px;font-size:15px">Affichez votre note sur votre site :</p>{badge}<code class="emb">{e(badge)}</code></div>
<div class="boite"><h3>À découvrir aussi</h3>{''.join(f'<p style="margin:8px 0"><a href="{BASE}/site/{v["slug"]}/">{e(v["nom"])}</a> <span style="color:var(--doux)">({score(v)}/100)</span></p>' for v in voisins)}</div>
</aside></div>
<script>(function(){{var S='{s["slug"]}',K='{ANON}';function esc(t){{return String(t).replace(/[&<>"]/g,function(c){{return{{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c]}})}}
var M=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
fetch('{SB}/ms_avis_publics?site_slug=eq.'+S+'&order=created_at.desc',{{headers:{{apikey:K,Authorization:'Bearer '+K}}}}).then(function(r){{return r.json()}}).then(function(a){{var l=document.getElementById('liste-avis');
if(!a.length){{l.innerHTML='<p>Pas encore d\\'avis. Vous connaissez ce site ? Soyez le premier à donner le vôtre.</p>';return}}
var m=a.reduce(function(t,x){{return t+x.note}},0)/a.length;document.getElementById('moy').textContent='★ '+m.toFixed(1).replace('.',',')+'/5 ('+a.length+' avis vérifié'+(a.length>1?'s':'')+')';
l.innerHTML=a.map(function(x){{var d=new Date(x.created_at);return '<div class="avis"><span class="s">'+'★'.repeat(x.note)+'<span style="color:#cbd2de">'+'★'.repeat(5-x.note)+'</span></span> <b>'+esc(x.prenom)+'</b> <span style="color:#5b6475;font-size:14px">le '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()+', membre vérifié</span><p style="margin:6px 0 0;white-space:pre-wrap">'+esc(x.texte)+'</p></div>'}}).join('')}}).catch(function(){{document.getElementById('liste-avis').innerHTML='<p>Les avis n\\'ont pas pu être chargés.</p>'}});
var Z=document.getElementById('zone-avis');
function formAvis(){{Z.innerHTML='<form id="fav" novalidate><label>Votre note</label><div class="etoiles">{''.join(f'<input type="radio" name="note" id="n{i}" value="{i}"><label for="n{i}" title="{i} sur 5">★</label>' for i in range(5, 0, -1))}</div><label for="t">Votre avis<small>Ce que le site vous a apporté, ce qui pourrait être mieux. 40 caractères minimum.</small></label><textarea id="t" name="texte" maxlength="2000" rows="5" required></textarea><label for="p">Votre prénom<small>Il sera affiché avec votre avis.</small></label><input id="p" name="prenom" maxlength="40" autocomplete="given-name" required><p><button class="btn" type="submit" style="margin-top:16px">Publier mon avis</button></p><p class="msg" id="mav" role="status" aria-live="polite"></p></form>';
document.getElementById('fav').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target,m=document.getElementById('mav'),d={{action:'avis',slug:S}};new FormData(f).forEach(function(v,k){{d[k]=v}});
if(!d.note){{m.textContent='Choisissez une note de 1 à 5 étoiles.';return}}if((d.texte||'').length<40){{m.textContent='Votre avis est un peu court : 40 caractères minimum.';return}}
var b=f.querySelector('button');b.disabled=true;m.textContent='Envoi...';
PW.post(d).then(function(j){{b.disabled=false;
if(j.ok){{Z.innerHTML='<p class="note">Merci, votre avis est publié.</p>';window.pwHit&&pwHit('avis',S);setTimeout(function(){{location.reload()}},1200)}}
else if(j.raison==='session'){{PW.s(null);connexionAvis()}}
else m.textContent={{contact:'Indiquez votre prénom.',court:'Votre avis est un peu court.',deja:'Vous avez déjà donné un avis sur ce site.',proprietaire:'Vous ne pouvez pas noter votre propre site.',limite:'Trop d\\'avis envoyés aujourd\\'hui. Revenez demain.'}}[j.raison]||'Une erreur est survenue. Réessayez.'}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez.'}})}})}}
function connexionAvis(){{PW.boite(Z,'Pour garantir des avis authentiques, il faut un compte Pépite web pour noter un site. Entrez votre e-mail pour vous connecter ou créer votre compte en un clic.')}}
PW.pret.then(function(ok){{PW.s()?formAvis():connexionAvis()}});
}})();</script>"""
        ld = [{"@context":"https://schema.org","@type":"WebSite","name":s["nom"],"url":s["url"],"description":s["accroche"],"inLanguage":"fr"}]
        cp = photo(cat_slug)
        ecrire(f"/site/{s['slug']}/", page(f"/site/{s['slug']}/", f"{s['nom']} : avis et analyse ({sc}/100) | {NOM}", f"{s['nom']} : {s['accroche']} Note technique {sc}/100, analyse détaillée sur 17 points et avis vérifiés des visiteurs.", corps, ld,
            image=(f"{BASE}/img/captures/{s['slug']}.jpg" if capture(s) else (cp["base"] + ".jpg") if cp else None), fil=[("Accueil", "/"), (s["cat"], f"/categorie/{cat_slug}/"), (s["nom"], f"/site/{s['slug']}/")]))
        urls.append(f"/site/{s['slug']}/")

    # ---------- catégories ----------
    for k, (nom, titre, desc, intro, alt) in CATEGORIES.items():
        lst = par_cat[k]; p = photo(k)
        img = f'<figure style="margin:0 0 26px"><img src="{p["base"]}.webp" alt="{e(alt)}" width="{p["w"]}" height="{p["h"]}" style="border-radius:18px;max-height:340px;width:100%;object-fit:cover" fetchpriority="high"><figcaption style="font-size:12px;color:var(--doux);margin-top:6px">Photo : {e(p.get("auteur") or "rawpixel")}, {e((p.get("licence") or "cc0").upper())}</figcaption></figure>' if p else ""
        autres = "".join(f'<a class="chip" href="{BASE}/categorie/{x}/">{e(CATEGORIES[x][0])}</a>' for x in CATEGORIES if x != k)
        corps = f"""<div class="w"><p class="fil"><a href="{BASE}/">Accueil</a> › {e(nom)}</p><h1 style="font-size:clamp(32px,5vw,50px);margin:16px 0 14px">{e(titre.split(' : ')[0])}</h1>
{img}<p class="intro" style="font-size:18px">{e(intro)}</p>
{('<div class="cartes">' + ''.join(carte(s) for s in lst) + '</div>') if lst else f'<p><b>Aucun site dans cette catégorie pour l\'instant.</b> Votre site a sa place ici ? L\'inscription est gratuite.</p><p><a class="btn" href="{BASE}/inscrire/">Inscrire mon site</a></p>'}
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
<div class="w"><div class="cartes" style="margin-bottom:30px">{''.join(carte(s) for s in lst)}</div><p class="intro">Vous avez construit votre site avec {e(o)} ? Inscrivez-le et citez-le dans la partie « Fait avec » de votre fiche.</p><p style="margin-bottom:60px"><a class="btn" href="{BASE}/inscrire/">Inscrire mon site</a></p></div>"""
        ecrire(f"/fait-avec/{slug}/", page(f"/fait-avec/{slug}/", f"Sites faits avec {o} : exemples et analyses | {NOM}", f"Découvrez des sites francophones construits avec {o}, analysés sur 17 points et notés sur 100 par {NOM}.", corps, fil=[("Accueil", "/"), (f"Fait avec {o}", f"/fait-avec/{slug}/")]))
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

    # ---------- inscrire / compte / contact ----------
    opts = "".join(f'<option>{e(v[0])}</option>' for v in CATEGORIES.values()) + "<option>Autre</option>"
    champs = f"""<label for="nom">Nom du site</label><input id="nom" name="nom" maxlength="80" required>
<label for="categorie">Catégorie</label><select id="categorie" name="categorie">{opts}</select>
<label for="description">Présentez votre site<small>Ce qu'il fait, à qui il sert, ce qui le rend différent. 150 caractères minimum : c'est la base de votre fiche.</small></label><textarea id="description" name="description" rows="7" maxlength="2000" required></textarea>
<label for="outils">Fait avec<small>Les outils qui vous ont aidé, séparés par des virgules : par exemple Claude, Supabase, WordPress, Canva.</small></label><input id="outils" name="outils" maxlength="400">
<label for="merci">Un mot de remerciement (facultatif)<small>Pour remercier un outil, une personne ou une communauté qui vous a aidé. Il sera affiché sur votre fiche.</small></label><textarea id="merci" name="merci" rows="3" maxlength="600"></textarea>"""
    corps = f"""<div class="w lect"><p class="fil"><a href="{BASE}/">Accueil</a> › Inscrire mon site</p><h1 style="font-size:clamp(28px,4.6vw,44px);margin:16px 0 12px">Inscrire mon site sur {NOM}</h1>
<p style="font-size:18px">L'inscription est <b>gratuite</b>. Votre fiche présente votre site avec <b>un lien dofollow</b>, une capture d'écran, les outils qui vous ont aidé, son analyse technique sur 17 points et les avis de membres vérifiés. Chaque site est vérifié avant publication.</p>
<div id="zone-ins" style="margin:22px 0"></div>
<template id="tpl-ins"><form id="fi" novalidate><label for="url">Adresse du site</label><input id="url" name="url" type="text" inputmode="url" placeholder="https://" maxlength="300" required>{champs}
<label for="logo">Logo du site (obligatoire)<small>Carré de préférence, PNG, JPEG ou WebP, 300 Ko maximum. Il s'affiche sur votre fiche et dans l'annuaire.</small></label><input id="logo" type="file" accept="image/png,image/jpeg,image/webp" required>
<p><button class="btn" type="submit" style="margin-top:18px">Inscrire mon site</button></p><p class="msg" id="mi" role="status" aria-live="polite"></p>
<p style="font-size:14px;color:var(--doux)">En inscrivant votre site, vous recevrez la lettre de {NOM} sur les nouveautés de l'annuaire, liée à votre activité de propriétaire de site. Un lien de désinscription figure dans chaque e-mail et dans votre espace. Vous pourrez changer votre logo depuis <a href="{BASE}/compte/">votre espace</a>. Voir la <a href="{BASE}/confidentialite/">politique de confidentialité</a>.</p></form></template>
<h2 style="font-size:24px;margin:40px 0 10px">Ce que vous obtenez</h2><ul><li>Une fiche détaillée avec un <b>lien dofollow</b> vers votre site</li><li>Une capture d'écran de votre site, faite par nos soins</li><li>Votre note technique sur 100 et la liste des corrections à faire</li><li>Les avis de membres vérifiés</li><li>Un badge de note à afficher sur votre site</li><li>Votre site cité sur la page de chaque outil que vous remerciez</li></ul>
<h2 style="font-size:24px;margin:30px 0 10px">Et ensuite ?</h2><p style="margin-bottom:60px">Votre site est analysé tout de suite. Nous vérifions ensuite qu'il est sérieux et en ligne, puis nous publions sa fiche et vous envoyons le lien. Vous pouvez modifier votre fiche et ajouter votre logo à tout moment depuis votre espace.</p></div>
<script>(function(){{var Z=document.getElementById('zone-ins');
function form(){{Z.innerHTML=document.getElementById('tpl-ins').innerHTML;var q=new URLSearchParams(location.search).get('url');if(q)document.getElementById('url').value=q;
document.getElementById('fi').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target,m=document.getElementById('mi'),d={{action:'inscrire'}};new FormData(f).forEach(function(v,k){{d[k]=v}});
if((d.description||'').length<150){{m.textContent='Présentez votre site en 150 caractères minimum.';return}}
var lf=document.getElementById('logo').files[0];if(!lf){{m.textContent='Ajoutez le logo de votre site.';return}}if(lf.size>300*1024){{m.textContent='Le logo doit peser moins de 300 Ko.';return}}if(!/^image.(png|jpeg|webp)$/.test(lf.type)){{m.textContent='Logo : PNG, JPEG ou WebP.';return}}
var b=f.querySelector('button');b.disabled=true;m.textContent='Inscription et analyse en cours, une dizaine de secondes...';
var rd=new FileReader();rd.onload=function(){{
PW.post(d).then(function(j){{b.disabled=false;
if(j.ok){{PW.post({{action:'logo',id:j.id,image:rd.result}});Z.innerHTML='<div class="note" style="font-size:16px;color:var(--encre)"><b>Merci, votre site est inscrit'+(j.score!=null?' et a obtenu '+j.score+'/100 à sa première analyse':'')+'.</b><br>Vous recevrez le lien de votre fiche par e-mail dès sa publication. <a href="{BASE}/compte/">Voir mon espace</a></div>';window.pwHit&&pwHit('inscription','ok')}}
else if(j.raison==='session'){{PW.s(null);login()}}
else m.textContent={{url:'Vérifiez l\\'adresse du site.',court:'Indiquez le nom du site et une présentation de 150 caractères minimum.',deja:'Ce site est déjà inscrit.',limite:'Trop d\\'inscriptions aujourd\\'hui. Revenez demain.'}}[j.raison]||'Une erreur est survenue. Réessayez.'}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez.'}})}};rd.readAsDataURL(lf)}})}}
function login(){{PW.boite(Z,'<b>Étape 1 : connectez-vous.</b> Un compte gratuit vous permet d\\'inscrire votre site puis de gérer votre fiche.')}}
PW.pret.then(function(){{PW.s()?form():login()}})}})();</script>"""
    ecrire("/inscrire/", page("/inscrire/", f"Inscrire mon site gratuitement : fiche et lien dofollow | {NOM}", f"Inscrivez votre site gratuitement sur {NOM} : fiche détaillée avec lien dofollow, capture d'écran, analyse technique sur 17 points, avis vérifiés et badge de note.", corps, fil=[("Accueil", "/"), ("Inscrire mon site", "/inscrire/")]))
    urls.append("/inscrire/")

    LIB_CK = json.dumps({k: l for g, k, l, p, f in CHECKS}, ensure_ascii=False)
    corps = f"""<div class="w lect"><p class="fil"><a href="{BASE}/">Accueil</a> › Mon espace</p><h1 style="font-size:clamp(28px,4.6vw,42px);margin:16px 0 18px">Mon espace</h1><div id="zone-compte"><p>Chargement...</p></div><div style="height:60px"></div></div>
<template id="tpl-modif"><form class="fm" novalidate>{champs}<p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn" type="submit">Enregistrer</button><button class="btn clair annuler" type="button">Annuler</button></p><p class="msg" role="status" aria-live="polite"></p></form></template>
<script>(function(){{var Z=document.getElementById('zone-compte'),LIB={LIB_CK},CATS=null;
function esc(t){{return String(t==null?'':t).replace(/[&<>"]/g,function(c){{return{{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c]}})}}
function charger(){{PW.post({{action:'moi'}}).then(function(j){{if(!j.ok){{PW.s(null);return login()}}
var h='<p style="color:var(--doux);margin-top:0">Connecté avec <b>'+esc(j.email)+'</b></p><p><a class="btn" href="{BASE}/inscrire/">Inscrire un site</a></p>';
if(!j.sites.length)h+='<p class="note">Vous n\\'avez pas encore de site inscrit. Vous pouvez aussi utiliser votre compte pour noter les sites de l\\'annuaire.</p>';
j.sites.forEach(function(s){{var ko=Object.keys(LIB).filter(function(k){{return s.checks&&s.checks[k]===false}});
h+='<div class="site-c" data-id="'+s.id+'"><div style="display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div style="display:flex;gap:12px;align-items:center">'+(s.logo_url?'<span class="ini logo"><img src="'+esc(s.logo_url)+'" alt=""></span>':'<span class="ini" style="background:#2f6fdb">'+esc((s.nom||'?')[0].toUpperCase())+'</span>')+'<div><b style="font-size:18px">'+esc(s.nom)+'</b><br><span style="color:var(--doux);font-size:14px">'+esc(s.url)+'</span></div></div>'+
'<span class="statut '+s.statut+'">'+(s.statut==='valide'?'Publiée':'En attente de validation')+'</span></div>'+
(s.modif?'<p class="note" style="margin:12px 0 0">Une modification attend notre validation.</p>':'')+
'<p style="margin:12px 0 0">Note technique : <b>'+(s.score==null?'?':s.score)+'/100</b>'+(ko.length?'. À corriger : '+ko.map(function(k){{return LIB[k].toLowerCase()}}).join(', ')+'.':'. Tout est bon.')+'</p>'+
'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">'+(s.statut==='valide'?'<a class="btn clair" href="{BASE}/site/'+s.slug+'/">Voir ma fiche</a>':'')+'<button class="btn clair modif" type="button">Modifier la fiche</button><label class="btn clair" style="margin:0;font-weight:700">'+(s.logo_url?'Changer mon logo':'Ajouter mon logo')+'<input type="file" accept="image/png,image/jpeg,image/webp" class="logo-f" hidden></label></div><div class="zone-m"></div><p class="msg m-logo" role="status" aria-live="polite"></p></div>'}});
h+='<h2 style="font-size:20px;margin:40px 0 10px">La lettre de {NOM}</h2><label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" id="nlc" style="width:auto"'+(j.newsletter?' checked':'')+'> Recevoir les nouvelles pépites, une fois par semaine</label><p class="msg" id="nlm" role="status" aria-live="polite"></p>';
h+='<h2 style="font-size:20px;margin:40px 0 10px">Mon compte</h2><p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn clair" id="dec" type="button">Me déconnecter</button><button class="btn clair" id="sup" type="button" style="color:var(--rouge)">Supprimer mon compte</button></p>';
Z.innerHTML=h;
j.sites.forEach(function(s){{var c=Z.querySelector('[data-id="'+s.id+'"]');
c.querySelector('.modif').addEventListener('click',function(){{var zm=c.querySelector('.zone-m');zm.innerHTML=document.getElementById('tpl-modif').innerHTML;var f=zm.querySelector('form');
var v=s.modif&&s.modif.description?s.modif:s;f.nom.value=v.nom||'';f.categorie.value=v.categorie||'Autre';f.description.value=v.description||'';f.outils.value=(v.outils||[]).join(', ');f.merci.value=v.merci||'';
f.querySelector('.annuler').addEventListener('click',function(){{zm.innerHTML=''}});
f.addEventListener('submit',function(ev){{ev.preventDefault();var m=f.querySelector('.msg'),d={{action:'modifier',id:s.id}};new FormData(f).forEach(function(x,k){{d[k]=x}});
if((d.description||'').length<150){{m.textContent='La présentation doit faire 150 caractères minimum.';return}}m.textContent='Enregistrement...';
PW.post(d).then(function(r){{m.textContent=r.ok?(r.direct?'C\\'est enregistré.':'C\\'est enregistré. La modification sera visible après notre validation.'):'Enregistrement impossible.';if(r.ok)setTimeout(charger,1200)}})}})}});
c.querySelector('.logo-f').addEventListener('change',function(ev){{var fi=ev.target.files[0],m=c.querySelector('.m-logo');if(!fi)return;
if(fi.size>300*1024){{m.textContent='Le logo doit peser moins de 300 Ko.';return}}var rd=new FileReader();rd.onload=function(){{m.textContent='Envoi du logo...';
PW.post({{action:'logo',id:s.id,image:rd.result}}).then(function(r){{m.textContent=r.ok?(r.direct?'Logo ajouté.':'Logo envoyé. Il sera visible après notre validation.'):({{format:'Format accepté : PNG, JPEG ou WebP.',lourd:'Le logo doit peser moins de 300 Ko.'}}[r.raison]||'Envoi impossible.');if(r.ok)setTimeout(charger,1200)}})}};rd.readAsDataURL(fi)}})}});
document.getElementById('nlc').addEventListener('change',function(){{var c=this.checked;PW.post({{action:'newsletter',abonne:c}}).then(function(r){{document.getElementById('nlm').textContent=r.ok?(c?'Vous êtes inscrit à la lettre.':'Vous êtes désinscrit de la lettre.'):'Changement impossible.'}})}});
document.getElementById('dec').addEventListener('click',function(){{PW.post({{action:'deconnexion'}}).then(function(){{PW.s(null);login()}})}});
document.getElementById('sup').addEventListener('click',function(){{var b=this;if(b.dataset.ok!=='1'){{b.dataset.ok='1';b.textContent='Confirmer : supprimer définitivement mon compte et mes fiches';return}}
PW.post({{action:'supprimer_compte'}}).then(function(r){{if(r.ok){{PW.s(null);Z.innerHTML='<p class="note">Votre compte et vos données ont été supprimés.</p>'}}}})}})}}).catch(function(){{Z.innerHTML='<p>Connexion impossible. Réessayez.</p>'}})}}
function login(){{PW.boite(Z,'Connectez-vous pour gérer vos fiches, ajouter votre logo et noter les sites de l\\'annuaire.')}}
PW.pret.then(function(){{PW.s()?charger():login()}})}})();</script>"""
    ecrire("/compte/", page("/compte/", f"Mon espace | {NOM}", f"Gérez vos fiches {NOM}, ajoutez votre logo et suivez la note de votre site.", corps, noindex=True))

    corps = f"""<div class="w lect"><p class="fil"><a href="{BASE}/">Accueil</a> › Contact</p><h1 style="font-size:clamp(28px,4.6vw,42px);margin:16px 0 12px">Nous contacter</h1>
<p style="font-size:18px">Une question sur votre fiche, un avis à signaler, une idée pour l'annuaire, ou un article sponsorisé sur votre site ? Écrivez-nous, nous répondons par e-mail.</p>
<form id="fct" novalidate><div class="hp"><input name="hp" tabindex="-1" autocomplete="off"></div>
<label for="cn">Votre nom</label><input id="cn" name="nom" maxlength="80" autocomplete="name" required>
<label for="cm">Votre e-mail</label><input id="cm" name="email" type="email" maxlength="160" autocomplete="email" required>
<label for="cs">Sujet</label><select id="cs" name="sujet"><option>Question sur ma fiche</option><option>Signaler un avis</option><option>Article sponsorisé</option><option>Partenariat</option><option>Autre</option></select>
<label for="cx">Votre message</label><textarea id="cx" name="message" rows="6" maxlength="4000" required></textarea>
<p><button class="btn" type="submit" style="margin-top:16px">Envoyer le message</button></p><p class="msg" id="mct" role="status" aria-live="polite"></p></form><div style="height:60px"></div></div>
<script>document.getElementById('fct').addEventListener('submit',function(ev){{ev.preventDefault();var f=ev.target,m=document.getElementById('mct'),d={{action:'contact'}};new FormData(f).forEach(function(v,k){{d[k]=v}});
if((d.message||'').length<20){{m.textContent='Votre message est un peu court.';return}}var b=f.querySelector('button');b.disabled=true;m.textContent='Envoi...';
fetch('{FN}',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify(d)}}).then(function(r){{return r.json()}}).then(function(j){{b.disabled=false;
if(j.ok){{f.reset();m.textContent='Merci, votre message est envoyé. Nous vous répondons par e-mail.'}}else m.textContent={{contact:'Vérifiez votre nom et votre e-mail.',court:'Votre message est un peu court.',limite:'Trop de messages aujourd\\'hui. Revenez demain.'}}[j.raison]||'Envoi impossible. Réessayez.'}}).catch(function(){{b.disabled=false;m.textContent='Connexion impossible. Réessayez.'}})}});</script>"""
    ecrire("/contact/", page("/contact/", f"Contact | {NOM}", f"Contactez {NOM} : question sur une fiche, signalement d'un avis, article sponsorisé ou partenariat.", corps, fil=[("Accueil", "/"), ("Contact", "/contact/")]))
    urls.append("/contact/")

    # ---------- méthode ----------
    lignes = ""
    for g in dict.fromkeys(c[0] for c in CHECKS):
        lignes += f"<h2>{e(g)}</h2>" + "".join(f'<div class="ck"><span class="i ok">✓</span><div><b>{e(l)}</b><p>{e(p)}</p><p>Si le point n\'est pas réussi : {e(f)}</p></div></div>' for gg, k, l, p, f in CHECKS if gg == g)
    corps = f"""<article class="w lect art"><p class="fil"><a href="{BASE}/">Accueil</a> › Notre méthode</p><h1>Comment {NOM} note les sites</h1>
<p>Chaque site de l'annuaire reçoit une note technique sur 100. Elle est calculée automatiquement, avec les mêmes règles pour tout le monde, à partir de 17 vérifications faites sur la page d'accueil. La note correspond simplement à la part des points réussis : 16 points sur 17, par exemple, donnent 94/100.</p>
<p>Cette note ne dit pas si un site est utile ou agréable : ce sont les avis des visiteurs qui le disent. Elle mesure ce qu'un robot peut vérifier objectivement : la sécurité, la rapidité, l'adaptation au mobile, les bases du référencement et la transparence. Un point qui n'a pas pu être vérifié, par exemple parce que le serveur ne répond pas à une demande, n'est pas compté.</p>
{lignes}
<h2>Les avis des membres</h2><p>Pour noter un site, il faut un compte Pépite web, dont l'adresse e-mail est vérifiée par un lien de connexion. Chaque membre ne peut laisser qu'un avis par site, et un propriétaire ne peut pas noter son propre site. Les avis qui ne respectent pas la loi ou visent une personne sont retirés.</p>
<h2>L'analyse gratuite</h2><p>Tout le monde peut analyser n'importe quel site depuis la page d'accueil, sans inscription. Le résultat s'affiche tout de suite, avec ce qu'il faut corriger. Rien n'est publié tant que le propriétaire n'inscrit pas son site.</p><p style="margin-bottom:60px"><a class="btn" href="{BASE}/">Analyser un site</a></p></article>"""
    ecrire("/methode/", page("/methode/", f"Notre méthode : 17 vérifications pour noter un site sur 100 | {NOM}", f"Comment {NOM} calcule la note technique des sites : 17 vérifications sur la sécurité, la vitesse, le mobile, le référencement et la confiance.", corps, fil=[("Accueil", "/"), ("Notre méthode", "/methode/")]))
    urls.append("/methode/")

    # ---------- pages légales ----------
    def simple(ch, t, d, h):
        ecrire(ch, page(ch, f"{t} | {NOM}", d, f'<article class="w lect art"><h1>{e(t)}</h1>{h}<div style="height:60px"></div></article>'))
    simple("/a-propos/", "À propos", f"Qui est derrière {NOM} et comment fonctionne l'annuaire.",
        f"<p>{NOM} est un annuaire de sites francophones utiles. Chaque site est vérifié avant publication, analysé automatiquement sur 17 points techniques et commenté par des visiteurs dont l'avis est confirmé par e-mail.</p><p>L'inscription est gratuite et le lien vers chaque site publié est un lien dofollow. Plus tard, une option permettra aux propriétaires qui le souhaitent de faire publier un article complet sur leur site dans notre blog ; ces articles seront toujours marqués comme sponsorisés.</p><p>Certains sites de l'annuaire sont édités par la même équipe que {NOM} : leur fiche l'indique, et ils sont analysés avec exactement la même méthode.</p><p>Notre robot d'analyse s'identifie sous le nom PepiteWebBot. Il lit seulement la page d'accueil, le fichier robots.txt et le sitemap.</p><p>Contact : {CONTACT}.</p>")
    simple("/mentions-legales/", "Mentions légales", f"Mentions légales de {NOM}.",
        f"<h2>Éditeur</h2><p>Particulier, site édité à titre non professionnel. Conformément à l'article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), l'éditeur a choisi de rester anonyme : son identité a été communiquée à l'hébergeur. Contact : {CONTACT}.</p><h2>Hébergement</h2><p>GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. Formulaires, avis et mesure d'audience : Supabase.</p><h2>Avis des visiteurs</h2><p>Les avis expriment l'opinion de leurs auteurs. Pour signaler un avis, écrivez à {CONTACT}.</p><h2>Photos</h2><p>Les photos des catégories proviennent d'Openverse, sous licence CC0 ou domaine public.</p>")
    simple("/confidentialite/", "Politique de confidentialité", f"Données collectées par {NOM} et vos droits.",
        f"<h2>Inscription d'un site</h2><p>Nous conservons l'adresse, le nom, la catégorie, la présentation, les outils cités, le mot de remerciement et l'e-mail. L'e-mail sert uniquement à vous prévenir et n'est jamais affiché.</p><h2>Compte</h2><p>Votre compte repose sur votre adresse e-mail, vérifiée par un lien de connexion. Pas de mot de passe. Vous pouvez supprimer votre compte et vos fiches vous-même depuis Mon espace.</p><h2>Avis</h2><p>Nous conservons le prénom, la note, le texte et l'e-mail du compte. Le prénom, la note et le texte sont publiés ; l'e-mail n'est jamais affiché ni transmis.</p><h2>Lettre d'information</h2><p>Les propriétaires qui inscrivent un site reçoivent la lettre de Pépite web, liée à leur activité. Les autres membres ne la reçoivent que s'ils l'ont demandée en cochant la case prévue. Chaque e-mail contient un lien de désinscription, et l'abonnement se gère aussi dans Mon espace.</p><h2>Logos</h2><p>Les logos envoyés sont stockés chez Supabase et affichés sur la fiche du site.</p><h2>Contact</h2><p>Les messages envoyés depuis la page contact nous parviennent par e-mail et servent uniquement à vous répondre.</p><h2>Analyse gratuite</h2><p>Nous gardons le nom du site analysé, sa note et une empreinte de votre adresse IP, pour limiter les abus. Rien n'est publié.</p><h2>Mesure d'audience</h2><p>Comptage anonyme des pages vues, sans cookie publicitaire.</p><h2>Vos droits</h2><p>Accès, correction, suppression de vos données ou de votre avis : écrivez à {CONTACT}. Vous pouvez aussi saisir la CNIL.</p>")

    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' +
        "".join(f"<url><loc>{DOMAIN}{BASE}{u}</loc>" + (lambda p: f"<image:image><image:loc>{DOMAIN}{p['base']}.jpg</image:loc></image:image>" if p else "")(photo(u.split('/')[2]) if u.startswith('/categorie/') else None) + "</url>" for u in urls) + "</urlset>")
    print("ok", len(urls), "pages indexables ->", OUT)

if __name__ == "__main__":
    build()
