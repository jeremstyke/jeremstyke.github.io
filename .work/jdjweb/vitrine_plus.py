# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : ajouts à l'accueil de jdjweb.app, appliqués par app.py au moment du build.
#  1. Bloc « Derniers articles » : le dernier article de chaque site (6 au maximum), lu dans les pages
#     (date « datePublished », titre, image de partage). CVLibre et Qui offre à qui sont lus dans leurs dépôts.
#  2. Animations : entrée de l'accueil, icônes qui flottent, apparition au défilement, compteurs, survols.
#     Tout est coupé si le visiteur a demandé moins d'animations (prefers-reduced-motion).
import os, shutil, re, glob, html, subprocess, tempfile

# dossier ou dépôt -> (nom du site, logo, couleur, adresse de base, dossier des sources)
SITES_LOC = {
    'qrcodepanda': ('QR Code Panda', 'qr', '#2D3FD3'),
    'jetboxmail': ('Jetbox Mail', 'jetbox', '#2852B8'),
    'monsuivibebe': ('Tibou : suivi bébé', 'msb', '#5B4BDB'),   # 2 janv. 2027 : guides de l'appli
    'memecointycoon': ('Meme Coin Tycoon', 'mct', '#4A1690'),   # 2 janv. 2027 : guides du jeu (EN et FR)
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


# 2 janv. 2027 (Jeremy) : les 4 sites affiliés n'apparaissent jamais sur JDJWeb (accueil, derniers articles, blog)
AFFILIES = ('lesoiseauxdujardin', 'malistebebe', 'malistedemariage', 'vieillir-chez-soi', 'vieillirchezsoi', 'listedenaissance')

def articles(dest):
    return [a for a in _articles(dest) if not any(x in (a.get('url', '') + a.get('img', '')) for x in AFFILIES)]

def _articles(dest):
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
                # 1er janv. 2027 : l'image de la carte est recopiée sur jdjweb.app (l'image chargée depuis l'autre site
                # ne s'affichait pas sur iPhone)
                img = a.get('img') or ''
                if img.startswith(dom):
                    chemin = img[len(dom):].split('?')[0].split('#')[0]
                    src = os.path.join(cible, chemin.lstrip('/'))
                    if chemin and '..' not in chemin and os.path.isfile(src):
                        dst = os.path.join(dest, 'ext', depot.lower().replace('.', '-'), chemin.lstrip('/'))
                        os.makedirs(os.path.dirname(dst), exist_ok=True)
                        if not os.path.exists(dst): shutil.copy(src, dst)
                        a['img'] = 'https://jdjweb.app/ext/%s/%s' % (depot.lower().replace('.', '-'), chemin.lstrip('/'))
                a.update(site=nom, logo=logo, c=c); tous.append(a)
    return tous


def hors_saison(a):
    # 29 déc 2026 : plus d'articles de Noël sur la vitrine entre le 26 décembre et le 31 octobre
    import datetime
    d = datetime.date.today()
    if (d.month == 12 and d.day >= 26) or d.month <= 10:
        return bool(re.search(r'no[eë]l|christmas|xmas|secret-santa|pere-noel', (a.get('url', '') + ' ' + a.get('title', '')).lower()))
    return False


def choisir(tous, lang, n=6):
    ok = sorted([a for a in tous if a['lang'] == lang and not hors_saison(a)], key=lambda a: (a['date'], a['url']), reverse=True)
    pris, sites = [], set()
    for a in ok:                       # d'abord le dernier article de chaque site
        if a['site'] not in sites:
            pris.append(a); sites.add(a['site'])
    pris = pris[:n]
    if len(pris) < n:                  # peu de sites dans cette langue : on complète à tour de rôle entre les sites
        par = {}
        for a in ok:
            if a not in pris: par.setdefault(a['site'], []).append(a)
        while len(pris) < n and any(par.values()):
            for s in list(par):
                if par[s] and len(pris) < n: pris.append(par[s].pop(0))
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
 /* 28 déc 2026 (Jeremy : « ça rentre pas ») : sur téléphone, le menu passe sous le logo et défile si besoin */
 @media (max-width:640px){.bar{flex-wrap:wrap;gap:12px;padding:16px 0}.bar>span{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:8px!important}.bar>span::-webkit-scrollbar{display:none}.bar .sw{white-space:nowrap;font-size:14px;padding:6px 12px}}
.sl.ext{grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr))}.sl.ext .go{white-space:nowrap}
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
 .fan img:nth-child(5){animation-delay:.75s,1.9s;animation-duration:.9s,7.4s}.fan img:nth-child(6){animation-delay:.85s,2.3s;animation-duration:.9s,6.2s}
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


def extensions(en, host):
    # 28 déc 2026 (Jeremy) : ses extensions Chrome sur la vitrine
    E = [('#2F7DF6', 'CleanTab - Browser Cleaner', 'cleantab',
          'https://chromewebstore.google.com/detail/cleantab-browser-cleaner/eghdcennpmcmcdjkdnbggkeikkikdhod',
          'Clean your browsing data in one click.' if en else 'Nettoie les données de navigation en un clic.', 'EN'),
         ('#2852B8', 'Jetbox Mail', 'jetbox',
          'https://chromewebstore.google.com/detail/adgoombmenkgkbgmiepihfhfepmkplok',
          'A disposable email address from your browser.' if en else 'Une adresse mail jetable depuis ton navigateur.', 'EN')]
    go = 'Install' if en else 'Installer'
    li = ''.join('<a style="--c:%s" href="%s"><img class="lo" src="%s/logos/%s.png" alt="" width="44" height="44"><span class="tx2"><span class="n">%s</span>'
                 '<span class="d">%s</span><span class="lg"><i>%s</i></span></span><span class="go">%s</span></a>' % (c, u, host, lo, html.escape(n), html.escape(d), lg, go)
                 for c, n, lo, u, d, lg in E)
    return ('<!--jdj-ext--><section class="sec" id="extensions"><h2>%s</h2><p class="s">%s</p><div class="sl ext">%s</div></section><!--/jdj-ext-->'
            % ('Chrome extensions' if en else 'Extensions Chrome', 'Free, for Chrome and Edge.' if en else 'Gratuites, pour Chrome et Edge.', li))


def stats(en, host):
    # 29 déc 2026 : seulement les sites encore ouverts (les sites fermés ne sont plus comptés)
    # 28 déc 2026 (Jeremy) : « un truc stats en bas, par site et par appli, très clair ». Chiffres des 30 derniers jours,
    # lus en direct par les fonctions publiques jdj_stats (aucune donnée personnelle). Un chiffre sous 10 n'est pas affiché.
    T = ('JDJWeb in numbers', 'The last 30 days, updated live.', 'visits on our web tools', 'Web tools', 'Visits in 30 days', 'Apps') if en else \
        ('JDJWeb en chiffres', 'Les 30 derniers jours, mis à jour en direct.', 'visites sur nos outils web', 'Outils web', 'Visites sur 30 jours', 'Applis')
    return ('<!--jdj-stats--><section class="sec jst" id="chiffres" hidden><h2>%s</h2><p class="s">%s</p>'
            '<div class="jst-tot"><b id="jst-tot">0</b><span>%s</span></div>'
            '<div class="jst-grid"><div class="jst-box"><h3>%s</h3><p class="jst-k">%s</p><ol class="jst-bars" id="jst-sites"></ol></div>'
            '<div class="jst-box"><h3>%s</h3><div class="jst-apps" id="jst-apps"></div></div></div></section><!--/jdj-stats-->') % T


STATS_JS = r"""<script id="jdj-stats-js">(function(){
var EN=document.documentElement.lang==='en',H='https://jdjweb.app',G='https://jeremstyke.github.io';
var f=new Intl.NumberFormat(EN?'en-US':'fr-FR');
var SITES={cvlibre:['CVLibre','cvlibre','#2F5BEA','https://cvlibre.com/?src=jdjweb'],qoaq:['Qui offre à qui','qoaq','#1F7A57','https://qui-offre-a-qui.fr/?src=jdjweb']};
function rpc(u,k){return fetch(u+'/rest/v1/rpc/jdj_stats',{method:'POST',headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
Promise.all([rpc('https://txvrlvcxfnylnrpdrxtt.supabase.co','sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe'),rpc('https://zltqrnflowxkycrjmhbx.supabase.co','sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr')]).then(function(r){
 var a=r[0]||{},c=r[1]||{},s=Object.assign({},a.sites||{});if(c.visites)s.cvlibre=+c.visites;
 var L=Object.keys(s).filter(function(k){return SITES[k]&&+s[k]>=10}).map(function(k){return [k,+s[k]]}).sort(function(x,y){return y[1]-x[1]});
 if(!L.length)return;
 var tot=L.reduce(function(t,x){return t+x[1]},0),max=L[0][1];
 document.getElementById('jst-sites').innerHTML=L.map(function(x){var m=SITES[x[0]];return '<li style="--c:'+m[2]+';--w:'+Math.max(4,Math.round(x[1]/max*100))+'%"><a href="'+m[3]+'"><img src="'+H+'/logos/'+m[1]+'.png" alt="" width="28" height="28"><span class="jn">'+m[0]+'</span><span class="jb"><i></i></span><b>'+f.format(x[1])+'</b></a></li>'}).join('');
 var APPS=[['cvlibre','CVLibre',c.appli,EN?'app opens':"ouvertures de l'appli"],['quioffreaqui','Qui offre à qui',a.tirages,EN?'gift draws (site and app)':'tirages au sort (site et appli)'],
  ['jetboxmail','Jetbox Mail',a.mails,EN?'emails received':'e-mails reçus'],['qrcodepanda','QR Code Panda',a.scans,EN?'QR code scans':'scans de QR codes'],['dailyblocks','Daily Blocks',a.parties,EN?'games played':'parties jouées']];
 document.getElementById('jst-apps').innerHTML=APPS.filter(function(x){return +x[2]>=10}).map(function(x){return '<div class="jst-app"><img src="'+G+'/apps/'+x[0]+'/icon-96.png" alt="" width="48" height="48"><span><b>'+f.format(+x[2])+'</b><em>'+x[3]+'</em><small>'+x[1]+'</small></span></div>'}).join('');
 var sec=document.getElementById('chiffres');sec.hidden=false;
 var tb=document.getElementById('jst-tot'),go=function(){var t0=null;function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1400),e=1-Math.pow(1-p,3);tb.textContent=f.format(Math.round(tot*e));if(p<1)requestAnimationFrame(st)}requestAnimationFrame(st);sec.classList.add('vu')};
 if(!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){tb.textContent=f.format(tot);sec.classList.add('vu');return}
 var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();go()}},{threshold:.2});io.observe(sec);
});
})();</script>"""

STATS_CSS = """<style id="jdj-stats-css">
.jst-tot{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:4px 0 22px}
.jst-tot b{font:800 clamp(44px,7vw,68px)/1 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:#2F5BEA}
.jst-tot span{font-size:19px;color:var(--muted)}
.jst-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:16px}
.jst-box{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px 20px 14px}
.jst-box h3{font-size:20px;margin:0}.jst-k{color:var(--muted);font-size:13.5px;margin:2px 0 12px}
.jst-bars{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.jst-bars a{display:grid;grid-template-columns:28px minmax(0,150px) 1fr auto;align-items:center;gap:10px;padding:7px 6px;border-radius:12px;text-decoration:none}
.jst-bars a:hover{background:color-mix(in srgb,var(--c) 8%,transparent)}
.jst-bars img{border-radius:8px}.jst-bars .jn{font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jst-bars .jb{height:10px;border-radius:99px;background:color-mix(in srgb,var(--c) 12%,transparent);overflow:hidden}
.jst-bars .jb i{display:block;height:100%;width:0;border-radius:99px;background:var(--c);transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.jst.vu .jst-bars .jb i{width:var(--w)}
.jst-bars b{font-variant-numeric:tabular-nums;font-size:15px;min-width:52px;text-align:right}
.jst-apps{display:grid;gap:10px;margin-top:12px}
.jst-app{display:flex;gap:14px;align-items:center;padding:10px;border:1px solid var(--line);border-radius:16px}
.jst-app img{border-radius:12px;flex:none}.jst-app span{display:flex;flex-direction:column}
.jst-app b{font:800 26px/1.05 'Bricolage Grotesque',system-ui,sans-serif;font-variant-numeric:tabular-nums}
.jst-app em{font-style:normal;font-size:14.5px}.jst-app small{color:var(--muted);font-size:12.5px;font-weight:700}
@media (max-width:820px){.jst-grid{grid-template-columns:1fr}.jst-bars a{grid-template-columns:28px minmax(0,120px) 1fr auto}}
@media (prefers-reduced-motion:reduce){.jst-bars .jb i{transition:none}}
</style>"""


DRAPEAUX = {'FR': ('🇫🇷', 'Français', 'French'), 'EN': ('🇬🇧', 'English', 'English'), 'ES': ('🇪🇸', 'Español', 'Spanish'),
            'DE': ('🇩🇪', 'Deutsch', 'German'), 'IT': ('🇮🇹', 'Italiano', 'Italian'), 'PT': ('🇵🇹', 'Português', 'Portuguese')}


def appliquer(t, en, arts, host, blog_html=''):
    # 28 déc 2026 (Jeremy) : langues avec un drapeau et le nom de la langue, plutôt que FR / EN
    for code, (fl, nom_fr, nom_en) in DRAPEAUX.items():
        t = t.replace('<i>%s</i>' % code, '<i>%s %s</i>' % (fl, nom_fr))   # nom de la langue dans sa propre langue
    t = re.sub(r'<!--jdj-ext-->.*?<!--/jdj-ext-->', '', t, flags=re.S)
    t = re.sub(r'<!--jdj-stats-->.*?<!--/jdj-stats-->', '', t, flags=re.S)
    t = re.sub(r'<(style|script) id="jdj-stats-(css|js)">.*?</(style|script)>', '', t, flags=re.S)
    k = t.find('<section class="sec" id="sites"')
    # 29 déc 2026 (Jeremy) : extensions Chrome dépubliées, plus de section Extensions sur la vitrine
    t = re.sub(r'<!--jdj-arts-->.*?<!--/jdj-arts-->', '', t, flags=re.S)
    t = re.sub(r'<style id="jdj-plus">.*?</style>', '', t, flags=re.S)
    t = re.sub(r'<script id="jdj-plus-js">.*?</script>', '', t, flags=re.S)
    t = re.sub(r'<!--jdj-blog-->.*?<!--/jdj-blog-->', '', t, flags=re.S)
    b = blog_html + bloc(choisir(arts, 'en' if en else 'fr'), en, host)   # blog JDJWeb avant les articles des autres sites (28 déc 2026)
    if blog_html and 'class="sw" href="#blog"' not in t:
        t = re.sub(r'(<a class="sw" href="#guides">[^<]*</a>)', r'\1<a class="sw" href="#blog">Blog</a>', t, count=1)
    i = t.rfind('<footer')
    if i > 0:
        t = t[:i] + b + stats(en, host) + t[i:]
    if 'jdj-priv' not in t:   # lien discret vers les stats privées (28 déc 2026)
        t = re.sub(r'(<footer>.*?)(</footer>)', lambda m: m.group(1) + '<a class="jdj-priv" href="/stats/" rel="nofollow" style="opacity:.45;text-decoration:none;font-size:12px">Stats</a>' + m.group(2), t, count=1, flags=re.S)
    t = t.replace('</head>', CSS + STATS_CSS + '</head>', 1)
    t = t.replace('</body>', JS + STATS_JS + '</body>', 1)
    return t
