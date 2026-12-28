# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : ajouts à l'accueil de jdjweb.app, appliqués par app.py au moment du build.
#  1. Bloc « Derniers articles » : le dernier article de chaque site (6 au maximum), lu dans les pages
#     (date « datePublished », titre, image de partage). CVLibre et Qui offre à qui sont lus dans leurs dépôts.
#  2. Animations : entrée de l'accueil, icônes qui flottent, apparition au défilement, compteurs, survols.
#     Tout est coupé si le visiteur a demandé moins d'animations (prefers-reduced-motion).
import os, re, glob, html, subprocess, tempfile

# dossier ou dépôt -> (nom du site, logo, couleur, adresse de base, dossier des sources)
SITES_LOC = {
    'lesoiseauxdujardin': ('Les oiseaux du jardin', 'oiseaux', '#3F7D3A'),
    'malistebebe': ('Ma liste bébé', 'bebe', '#D9668A'),
    'malistemariage': ('Ma liste mariage', 'mariage', '#B0814F'),
    'vieillirchezsoi': ('Vieillir chez soi', 'vieillir', '#2F7D8C'),
    'hoplien': ('Hoplien', 'hoplien', '#2F4BFF'),
    'pdfdemarches': ('PDF Démarches', 'demarches', '#17784A'),
    'notecork': ('NoteCork', 'notecork', '#B07A2A'),
    'qrcodepanda': ('QR Code Panda', 'qr', '#2D3FD3'),
    'jetboxmail': ('Jetbox Mail', 'jetbox', '#2852B8'),
}
SITES_EXT = {   # dépôt -> (nom, logo, couleur, domaine)
    'qui-offre-a-qui': ('Qui offre à qui', 'qoaq', '#1F7A57', 'https://qui-offre-a-qui.fr'),
    'cvlibre-site': ('CVLibre', 'cvlibre', '#2F5BEA', 'https://cvlibre.com'),
}
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']


def _meta(t, prop):
    m = re.search(r'<meta[^>]+(?:property|name)="%s"[^>]+content="([^"]*)"' % re.escape(prop), t) or \
        re.search(r'<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="%s"' % re.escape(prop), t)
    return html.unescape(m.group(1)).strip() if m else ''


def _lire(f, base_url, racine):
    try:
        t = open(f, encoding='utf-8', errors='ignore').read()
    except Exception:
        return None
    m = re.search(r'"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})', t)
    if not m or 'http-equiv="refresh"' in t or re.search(r'<meta[^>]+name="robots"[^>]+noindex', t):
        return None
    titre = _meta(t, 'og:title')
    if not titre:
        mt = re.search(r'<title>(.*?)</title>', t, re.S)
        titre = html.unescape(mt.group(1)).strip() if mt else ''
    titre = re.split(r'\s+[|]\s+', titre)[0].strip()
    if not titre:
        return None
    url = ''
    mc = re.search(r'<link[^>]+rel="canonical"[^>]+href="([^"]+)"', t)
    if mc:
        url = mc.group(1)
    if not url:
        rel = os.path.relpath(f, racine).replace(os.sep, '/')
        url = base_url + '/' + (rel[:-10] if rel.endswith('index.html') else rel)
    lg = re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', t)
    return {'date': m.group(1), 'titre': titre, 'url': url, 'img': _meta(t, 'og:image'),
            'lang': (lg.group(1)[:2].lower() if lg else 'fr')}


def articles(dest):
    tous = []
    for d, (nom, logo, c) in SITES_LOC.items():
        racine = os.path.join(dest, d)
        if not os.path.isdir(racine):
            continue
        for f in glob.glob(os.path.join(racine, '**', '*.html'), recursive=True):
            a = _lire(f, 'https://jdjweb.app/' + d, racine)
            if a:
                a.update(site=nom, logo=logo, c=c); tous.append(a)
    tmp = tempfile.mkdtemp()
    for depot, (nom, logo, c, dom) in SITES_EXT.items():
        cible = os.path.join(tmp, depot)
        r = subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/jeremstyke/%s.git' % depot, cible],
                           capture_output=True)
        if r.returncode:
            print('articles : dépôt illisible', depot); continue
        for f in glob.glob(os.path.join(cible, '**', '*.html'), recursive=True):
            if '/.git/' in f or '/_' in f.replace(cible, ''):
                continue
            a = _lire(f, dom, cible)
            if a and a['url'].startswith(dom):
                a.update(site=nom, logo=logo, c=c); tous.append(a)
    return tous


def choisir(tous, lang, n=6):
    ok = sorted([a for a in tous if a['lang'] == lang], key=lambda a: (a['date'], a['url']), reverse=True)
    pris, sites = [], set()
    for a in ok:                       # d'abord le dernier article de chaque site
        if a['site'] not in sites:
            pris.append(a); sites.add(a['site'])
    pris = pris[:n]
    if len(pris) < 3:                  # peu de sites dans cette langue : on complète avec les suivants
        for a in ok:
            if a not in pris and len(pris) < n:
                pris.append(a)
    return sorted(pris, key=lambda a: a['date'], reverse=True)


def _date(d, en):
    a, m, j = d.split('-')
    return ('%s %d, %s' % (MONTHS[int(m) - 1], int(j), a)) if en else ('%d %s %s' % (int(j), MOIS[int(m) - 1], a))


def bloc(liste, en, host):
    if not liste:
        return ''
    E = lambda x: html.escape(x, quote=True)
    cartes = ''
    for a in liste:
        sep = '&' if '?' in a['url'] else '?'
        img = ('<img class="ai" src="%s" alt="" loading="lazy" width="600" height="315">' % E(a['img'])) if a['img'] else \
              '<span class="ai ai0"><img src="%s/logos/%s.png" alt="" width="56" height="56"></span>' % (host, a['logo'])
        cartes += ('<a class="art" style="--c:%s" href="%s%ssrc=jdjweb">%s<span class="ab">'
                   '<span class="as"><img src="%s/logos/%s.png" alt="" width="22" height="22">%s</span>'
                   '<span class="at">%s</span><time datetime="%s">%s</time></span></a>') % (
            a['c'], E(a['url']), sep, img, host, a['logo'], E(a['site']), E(a['titre']), a['date'], _date(a['date'], en))
    titre = 'Latest articles' if en else 'Derniers articles'
    sous = 'The newest page from each of our sites.' if en else 'La dernière page publiée sur chacun de nos sites.'
    return ('<!--jdj-arts--><section class="sec arts" id="articles"><h2>%s</h2><p class="s">%s</p>'
            '<div class="arl">%s</div></section><!--/jdj-arts-->') % (titre, sous, cartes)


CSS = '''<style id="jdj-plus">
.arl{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.art{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;text-decoration:none;color:var(--ink)}
.art .ai{display:block;width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;background:color-mix(in srgb,var(--c) 14%,var(--card))}
.art .ai0{display:grid;place-items:center}.art .ai0 img{border-radius:14px}
.art .ab{display:flex;flex-direction:column;gap:8px;padding:14px 16px 16px;flex:1}
.art .as{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;color:color-mix(in srgb,var(--c) 75%,var(--ink))}
.art .as img{border-radius:6px}
.art .at{font:700 18px/1.25 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.01em}
.art time{margin-top:auto;font-size:13.5px;color:var(--muted)}
.art:focus-visible{outline:3px solid var(--c);outline-offset:3px}
@media (max-width:820px){.arl{grid-template-columns:1fr 1fr}}
@media (max-width:540px){.arl{grid-template-columns:1fr}.hero:before{width:340px;height:340px;top:auto;bottom:0}}
@media (prefers-reduced-motion:no-preference){
 .hero{position:relative}
 .hero:before{content:"";position:absolute;z-index:-1;right:-6%;top:-10%;width:520px;height:520px;max-width:90vw;border-radius:50%;
  background:radial-gradient(circle at 35% 35%,color-mix(in srgb,#2F5BEA 22%,transparent),transparent 62%),radial-gradient(circle at 70% 65%,color-mix(in srgb,#E8A53A 18%,transparent),transparent 60%);
  filter:blur(10px);pointer-events:none;animation:jdjBlob 14s ease-in-out infinite alternate}
 @keyframes jdjBlob{0%{translate:0 0;scale:1}50%{translate:-40px 30px;scale:1.08}100%{translate:20px -20px;scale:.96}}
 .hero h1 .w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.06em;margin-bottom:-.06em}
 .hero h1 .w>span{display:inline-block;translate:0 105%;animation:jdjUp .8s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i)*55ms + 80ms)}
 @keyframes jdjUp{to{translate:0 0}}
 .hero p{opacity:0;animation:jdjFade .9s .55s ease forwards}
 @keyframes jdjFade{from{opacity:0;translate:0 14px}to{opacity:1;translate:0 0}}
 .fan img{opacity:0;animation:jdjFan .9s cubic-bezier(.2,.9,.25,1.25) forwards,jdjFlo 6s ease-in-out infinite}
 .fan img:nth-child(1){animation-delay:.35s,1.3s}.fan img:nth-child(2){animation-delay:.45s,2.1s;animation-duration:.9s,7s}
 .fan img:nth-child(3){animation-delay:.55s,1.6s;animation-duration:.9s,5.4s}.fan img:nth-child(4){animation-delay:.65s,2.5s;animation-duration:.9s,6.6s}
 .fan img:nth-child(5){animation-delay:.75s,1.9s;animation-duration:.9s,7.4s}
 @keyframes jdjFan{from{opacity:0;translate:0 70px;scale:.5}to{opacity:1;translate:0 0;scale:1}}
 @keyframes jdjFlo{0%,100%{opacity:1;translate:0 0}50%{opacity:1;translate:0 -10px}}
 html.jdj-an .rv{opacity:0;translate:0 26px;transition:opacity .7s ease,translate .7s cubic-bezier(.2,.8,.2,1);transition-delay:var(--d,0ms)}
 html.jdj-an .rv.on{opacity:1;translate:0 0}
 .app,.sl a,.art,.num{transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s ease,border-color .2s ease}
 .app:hover{transform:translateY(-5px);box-shadow:0 22px 44px rgba(20,22,27,.12)}
 .app .top img{transition:transform .45s cubic-bezier(.2,.9,.25,1.3)}.app:hover .top img{transform:rotate(-6deg) scale(1.06)}
 .sl a:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(20,22,27,.10)}
 .sl a .go{transition:transform .3s ease}.sl a:hover .go{transform:translateX(4px)}
 .art:hover{transform:translateY(-5px);box-shadow:0 20px 40px rgba(20,22,27,.13);border-color:var(--c)}
 .art .ai{transition:transform .6s cubic-bezier(.2,.8,.2,1)}.art:hover .ai{transform:scale(1.04)}
 .store{position:relative;overflow:hidden}
 .store:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);translate:-120% 0}
 .store:hover:after{translate:120% 0;transition:translate .7s ease}
 .num b.pop{animation:jdjPop .5s ease}
 @keyframes jdjPop{50%{scale:1.08}}
}
</style>'''

JS = '''<script id="jdj-plus-js">(function(){
if(!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var h=document.querySelector('.hero h1');
if(h&&!h.querySelector('.w')){var i=0;h.innerHTML=h.textContent.trim().split(/\\s+/).map(function(w){return '<span class="w"><span style="--i:'+(i++)+'">'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span></span>'}).join(' ')}
if(!('IntersectionObserver' in window))return;
document.documentElement.classList.add('jdj-an');
var els=[].slice.call(document.querySelectorAll('#applis,.grid .app,.sec>h2,.sec>p.s,.nums,.sl>a,.arl>.art'));
els.forEach(function(e){e.classList.add('rv');var p=e.parentNode,k=[].indexOf.call(p.children,e);e.style.setProperty('--d',Math.min(k,8)*70+'ms')});
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});
els.forEach(function(e){io.observe(e)});
setTimeout(function(){els.forEach(function(e){e.classList.add('on')})},6000);
[].forEach.call(document.querySelectorAll('.num b'),function(b){
 var done=false;new MutationObserver(function(){if(done)return;var t=b.textContent.replace(/[^0-9]/g,'');if(!t)return;done=true;
  var n=+t,f=new Intl.NumberFormat(document.documentElement.lang==='en'?'en-US':'fr-FR'),t0=null,D=1400;
  function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/D),e=1-Math.pow(1-p,3);b.textContent=f.format(Math.round(n*e));if(p<1)requestAnimationFrame(st);else b.classList.add('pop')}
  requestAnimationFrame(st)}).observe(b,{childList:true,characterData:true,subtree:true})});
})();</script>'''


def appliquer(t, en, arts, host):
    t = re.sub(r'<!--jdj-arts-->.*?<!--/jdj-arts-->', '', t, flags=re.S)
    t = re.sub(r'<style id="jdj-plus">.*?</style>', '', t, flags=re.S)
    t = re.sub(r'<script id="jdj-plus-js">.*?</script>', '', t, flags=re.S)
    b = bloc(choisir(arts, 'en' if en else 'fr'), en, host)
    i = t.rfind('<footer')
    if b and i > 0:
        t = t[:i] + b + t[i:]
    t = t.replace('</head>', CSS + '</head>', 1)
    t = t.replace('</body>', JS + '</body>', 1)
    return t
