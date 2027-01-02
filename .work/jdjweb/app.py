# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : construit le site jdjweb.app (dépôt jeremstyke/jdjweb) : la vitrine à la racine,
# et chaque site dessous (jdjweb.app/pdfdemarches/, /notecork/, /qrcodepanda/, les guides d'achat, /cleantab/).
# Usage (depuis la racine de jeremstyke.github.io) : python3 .work/jdjweb/app.py DOSSIER_DU_DEPOT_JDJWEB
import os, sys, re, glob, shutil, subprocess
HOST = 'https://jdjweb.app'
ICI = os.path.dirname(os.path.abspath(__file__))

# PWA (28 déc 2026) : le service worker ne gère que la vitrine et le blog (réseau d'abord, copie hors ligne) ;
# les sous-sites (Jetbox Mail, NoteCork, Hoplien, CleanTab...) gardent leur propre service worker et ne passent jamais par celui-ci.
SW = """const C='jdj-v1';const OK=p=>p==='/'||p==='/en/'||p.startsWith('/blog/')||p.startsWith('/en/blog/');
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/en/'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jdj-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;const u=new URL(r.url);if(u.origin!==location.origin||!OK(u.pathname))return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(u.pathname,cl))}return res}).catch(()=>caches.match(u.pathname).then(m=>m||caches.match(u.pathname.startsWith('/en/')?'/en/':'/'))))});
"""
PWA_HEAD = ('<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-title" content="JDJWeb"><meta name="apple-mobile-web-app-status-bar-style" content="default">'
            # pas de bannière : on bloque la mini-barre d'installation de Chrome
            '<script>addEventListener("beforeinstallprompt",function(e){e.preventDefault()});'
            'if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(function(){})})</script>')

def main(dest):
    dest = os.path.abspath(dest)
    garde = {'.git', '.github', 'README.md'}
    for x in os.listdir(dest):
        if x in garde: continue
        p = os.path.join(dest, x)
        shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.remove(p)
    env = dict(os.environ, JDJ_HOST=HOST, JDJ_PREFIX='', JDJ_OUT=dest)
    # 29 déc 2026 (Jeremy, « c'est moi le patron ») : FERMETURE des 4 guides d'achat, de NoteCork, de CleanTab (site) et de PDF Démarches.
    # guides.py build, nc et ct ne sont plus construits ; leurs anciennes pages renvoient vers l'accueil (fermes-pages.txt).
    # PDF Démarches est encore construit pour garder /pdfdemarches/compte/ et /pdfdemarches/mes-documents/ (récupérer ses documents,
    # supprimer son compte) ; toutes ses autres pages renvoient vers l'accueil (voir plus bas).
    for s in ('demarches', 'qr', 'jb', 'db', 'mct', 'hopl', 'vtt', 'swp'):   # hp (Hoplien) retiré : fermé le 29 déc 2026   # db : mini-site Daily Blocks (29 déc 2026)
        subprocess.run([sys.executable, os.path.join(ICI, s + '.py'), 'build'], env=env, check=True)
    # 31 déc 2026 (Jeremy) : le mini-site Jetbox Mail revient sur jetboxmail.com (copié par jbx.py dans le dépôt adresse-temporaire).
    # Les anciennes adresses jdjweb.app/jetboxmail/... renvoient vers la même page sur jetboxmail.com.
    jbd = os.path.join(dest, 'jetboxmail')
    for f in glob.glob(os.path.join(jbd, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, jbd).replace(os.sep, '/')
        rel = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        u = 'https://jetboxmail.com/' + rel
        open(f, 'w', encoding='utf-8').write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Jetbox Mail</title>'
            '<link rel="canonical" href="%s"><script>location.replace(%r+location.search+location.hash)</script>'
            '<noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head><body><p><a href="%s">Jetbox Mail</a></p></body></html>' % (u, u, u, u))

    def reecrit(t):
        t = t.replace('https://jeremstyke.github.io/jdjweb/', HOST + '/')
        t = t.replace('/jdjweb/', '/')   # liens, logos et script de langue de la vitrine
        # 1er janv. 2027 (Jeremy) : les pages /apps/ (icônes, pages légales, mentions légales) sont servies par jdjweb.app lui-même
        t = t.replace('<span class="d">jetboxmail.com</span>', '<span class="d">jdjweb/jetboxmail</span>')
        t = re.sub(r'https://(?:www\.)?jetboxmail\.com/', HOST + '/jetboxmail/', t)   # site Jetbox Mail sur JDJWeb (28 déc 2026)
        return t
    # vitrine (accueil FR et EN) et logos ; derniers articles et animations (vitrine_plus.py)
    # SurfSwap : SUPPRIMÉ le 28 déc 2026 (Jeremy, 23h33). Chaque ancienne page renvoie vers l'accueil anglais de JDJWeb.
    FERME_SW = "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>{e.waitUntil(self.registration.unregister())});"
    # 29 déc 2026 : sources supprimées (« supprime tout SurfSwap »), seules les anciennes adresses renvoient vers l'accueil
    SS_PAGES = ['admin.html', 'go/nordvpn.html', 'guides/best-pages-to-promote.html', 'guides/free-traffic-vs-paid-ads.html',
                'guides/how-to-get-free-traffic-to-your-website.html', 'guides/index.html', 'guides/traffic-exchange-tips.html',
                'guides/what-is-a-traffic-exchange.html', 'index.html', 'join.html', 'p.html', 'rules.html', 'surf.html']
    for rel_ss in SS_PAGES:
        d = os.path.join(dest, 'surfswap', rel_ss); os.makedirs(os.path.dirname(d), exist_ok=True)
        u = HOST + '/en/'
        open(d, 'w', encoding='utf-8').write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>SurfSwap</title>'
            '<link rel="canonical" href="%s"><script>location.replace(%r)</script><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head>'
            '<body><p>SurfSwap is closed. <a href="%s">See our apps and websites</a></p></body></html>' % (u, u, u, u))
    open(os.path.join(dest, 'surfswap', 'sw.js'), 'w').write(FERME_SW)
    # Hoplien : FERMÉ le 29 déc 2026 (Jeremy). Les anciennes pages jdjweb.app/hoplien/... renvoient vers l'accueil,
    # sauf les liens courts de Jeremy (hoplien-codes.json) qui renvoient vers leur page de destination.
    import json as _j
    codes = _j.load(open(os.path.join(ICI, 'hoplien-codes.json'), encoding='utf-8'))
    for rel_hp in open(os.path.join(ICI, 'hoplien-pages.txt'), encoding='utf-8').read().splitlines():
        u = codes.get(rel_hp.strip('/'), HOST + '/')
        d = os.path.join(dest, 'hoplien', rel_hp, 'index.html'); os.makedirs(os.path.dirname(d), exist_ok=True)
        open(d, 'w', encoding='utf-8').write('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Hoplien</title>'
            '<link rel="canonical" href="%s"><script>location.replace(%s)</script><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head>'
            '<body><p><a href="%s">JDJWeb</a></p></body></html>' % (u, _j.dumps(u), u, u))
    open(os.path.join(dest, 'hoplien', 'sw.js'), 'w').write(FERME_SW)
    # Sites fermés le 29 déc 2026 : chaque ancienne page renvoie vers l'accueil de JDJWeb
    def renvoi(u, titre='JDJWeb'):
        return ('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>%s</title>'
                '<link rel="canonical" href="%s"><script>location.replace(%s)</script><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head>'
                '<body><p><a href="%s">JDJWeb</a></p></body></html>' % (titre, u, _j.dumps(u), u, u))
    for rel_f in open(os.path.join(ICI, 'fermes-pages.txt'), encoding='utf-8').read().split():
        d = os.path.join(dest, rel_f); os.makedirs(os.path.dirname(d), exist_ok=True)
        # 29 déc 2026 (23h40, Jeremy) : les 4 guides d'achat retournent sur leur propre domaine, sans rien à voir avec JDJWeb :
        # leurs anciennes pages ici renvoient vers la même page sur leur domaine
        dom = {'lesoiseauxdujardin': 'https://lesoiseauxdujardin.fr/', 'malistebebe': 'https://malistebebe.fr/',
               'malistemariage': 'https://malistedemariage.fr/', 'vieillirchezsoi': 'https://vieillir-chez-soi.fr/',
               'cleantab': 'https://getcleantab.com/'}   # 2 janv. 2027 (Jeremy) : CleanTab revient sur son domaine
        t0 = rel_f.split('/', 1)
        if t0[0] in dom:
            r_p = t0[1] if len(t0) > 1 else ''
            r_p = r_p[:-len('index.html')] if r_p.endswith('index.html') else r_p
            if t0[0] == 'cleantab' and r_p.endswith('/'): r_p = r_p.rstrip('/')   # getcleantab.com : pages en .html, servies sans extension
            u_d = dom[t0[0]] + r_p
            open(d, 'w', encoding='utf-8').write('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Redirection</title>'
                '<link rel="canonical" href="%s"><script>location.replace(%s)</script><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head>'
                '<body><p><a href="%s">%s</a></p></body></html>' % (u_d, _j.dumps(u_d), u_d, u_d, u_d))
        else:
            open(d, 'w', encoding='utf-8').write(renvoi(HOST + '/'))
    for s_f in ('notecork', 'cleantab'):
        open(os.path.join(dest, s_f, 'sw.js'), 'w').write(FERME_SW)
    # PDF Démarches : on garde seulement le compte et « mes documents », avec un bandeau de fermeture
    pdf = os.path.join(dest, 'pdfdemarches')
    GARDE = ('compte/index.html', 'mes-documents/index.html')
    BANDEAU = ('<div style="background:#14161B;color:#fff;padding:14px 18px;font:600 15px/1.45 system-ui,sans-serif;text-align:center">'
               'PDF Démarches ferme. Vous pouvez encore récupérer vos documents ici et supprimer votre compte si vous le souhaitez. '
               '<a href="https://jdjweb.app/" style="color:#9FB4FF">Voir nos applis</a></div>')
    if os.path.isdir(pdf):
        for f_p in glob.glob(os.path.join(pdf, '**', '*.html'), recursive=True):
            rel_p = os.path.relpath(f_p, pdf).replace(os.sep, '/')
            if rel_p in GARDE:
                tp = open(f_p, encoding='utf-8').read()
                tp = re.sub(r'(<body[^>]*>)', r'\1' + BANDEAU, tp, count=1)
                tp = re.sub(r'<meta name="robots"[^>]*>', '', tp).replace('</head>', '<meta name="robots" content="noindex"></head>', 1)
                open(f_p, 'w', encoding='utf-8').write(tp)
            elif os.path.basename(f_p) != '404.html':
                open(f_p, 'w', encoding='utf-8').write(renvoi(HOST + '/'))
        for x_p in ('sitemap.xml', 'llms.txt', 'robots.txt'):
            if os.path.exists(os.path.join(pdf, x_p)): os.remove(os.path.join(pdf, x_p))
    sys.path.insert(0, ICI)
    import msb; msb.mini_site(dest)   # mini-site Tibou : avant les derniers articles de l'accueil et la barre JDJWeb
    import vitrine_plus
    arts = vitrine_plus.articles(dest)
    import blog   # blog JDJWeb (28 déc 2026) : /blog/ et /en/blog/
    tous_blog = blog.build(dest, HOST)
    for rel in ('index.html', 'en/index.html'):
        t = open(os.path.join(ICI, 'vitrine', rel), encoding='utf-8').read()   # sources de la vitrine (jdjweb/ ne contient plus que des renvois)
        os.makedirs(os.path.dirname(os.path.join(dest, rel)) or dest, exist_ok=True)
        # images de partage (28 déc 2026 ; refaites avec vitrine/og_make.py)
        lg = 'en' if rel.startswith('en/') else 'fr'
        img = HOST + '/og2-%s.jpg' % lg
        alt = 'JDJWeb : ' + ('simple, useful and free apps and websites' if lg == 'en' else 'des applis et des sites simples, utiles et gratuits')
        t = re.sub(r'<meta (property|name)="(og:image[^"]*|twitter:[^"]*)"[^>]*>\n?', '', t)
        tags = ('<meta property="og:image" content="%s">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
                '<meta property="og:image:alt" content="%s">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="%s">\n') % (img, alt, img)
        if 'og:url' not in t: tags += '<meta property="og:url" content="%s/%s">\n' % (HOST, 'en/' if lg == 'en' else '')
        if 'og:type' not in t: tags += '<meta property="og:type" content="website">\n'
        t = re.sub(r'<link rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*>\n?', '', t)
        tags += ('<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">\n'
                 '<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
                 '<meta name="theme-color" content="#2F5BEA">\n<link rel="manifest" href="%s">\n' % ('/en/manifest.webmanifest' if lg == 'en' else '/manifest.webmanifest') + PWA_HEAD + '\n')
        t = t.replace('</head>', tags + '</head>', 1)
        open(os.path.join(dest, rel), 'w', encoding='utf-8').write(vitrine_plus.appliquer(reecrit(t), lg == 'en', arts, HOST, blog.bloc_accueil(tous_blog, lg == 'en', HOST)))
    for x in os.listdir(os.path.join(ICI, 'vitrine', 'fav')):   # favicon JDJWeb (28 déc 2026)
        if x.endswith(('.png', '.ico')): shutil.copy(os.path.join(ICI, 'vitrine', 'fav', x), os.path.join(dest, x))
    for lg in ('fr', 'en'): shutil.copy(os.path.join(ICI, 'vitrine', 'og2-%s.jpg' % lg), os.path.join(dest, 'og2-%s.jpg' % lg))

    # 28 déc 2026 (Jeremy) : JDJWeb en PWA (installable), SANS bannière d'installation
    import json as _json
    for lg, start, nom in (('fr', '/', 'JDJWeb'), ('en', '/en/', 'JDJWeb')):
        man = {"name": "JDJWeb", "short_name": "JDJWeb", "id": start, "start_url": start + "?src=pwa", "scope": "/", "display": "standalone",
               "lang": lg, "background_color": "#F6F5F1", "theme_color": "#2F5BEA",
               "description": "Toutes nos applis et nos sites, simples, utiles et gratuits." if lg == 'fr' else "All our apps and websites: simple, useful and free.",
               "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"},
                         {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
               "shortcuts": [{"name": "Blog", "url": "/blog/" if lg == 'fr' else "/en/blog/"}, {"name": "Actus" if lg == 'fr' else "News", "url": "/blog/actus/" if lg == 'fr' else "/en/blog/news/"}]}
        d = dest if lg == 'fr' else os.path.join(dest, 'en'); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'manifest.webmanifest'), 'w').write(_json.dumps(man, ensure_ascii=False, indent=1))
    open(os.path.join(dest, 'sw.js'), 'w').write(SW)
    shutil.copytree('jdjweb/logos', os.path.join(dest, 'logos'))
    sys.path.insert(0, ICI)
    os.environ.update(JDJ_HOST=HOST, JDJ_PREFIX='')
    import guides
    # 28 déc 2026 (Jeremy) : fine barre « JDJWeb » en haut de chaque page des sous-sites (celles qui ont la pastille),
    # lien vers l'accueil de jdjweb.app. Pas sur la vitrine, ni sur CVLibre et Qui offre à qui (domaines à part).
    BAR_CSS = ('<style>.jdj-top{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#14161B;padding:0 14px;height:30px;'
               'font:400 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;position:relative;z-index:2147483000}'
               '.jdj-top a{color:#fff!important;text-decoration:none!important;display:inline-flex;align-items:center;gap:7px}'
               '.jdj-top a:hover span,.jdj-top a:focus-visible span{text-decoration:underline!important}'
               '.jdj-top a:focus-visible{outline:2px solid #8FA8FF;outline-offset:2px;border-radius:4px}'
               '.jdj-top b{display:grid;place-items:center;width:17px;height:17px;border-radius:5px;background:#2F5BEA;font-size:10px;font-weight:800}'
               '.jdj-top strong{font-weight:700;letter-spacing:.01em}.jdj-top .jdj-tous{color:#C9CEDA!important}'
               '.jdj-menu{display:flex;gap:14px}@media(max-width:360px){.jdj-menu{gap:10px}}'
               '@media print{.jdj-top{display:none}}</style>')
    def barre(en):
        accueil = HOST + ('/en/' if en else '/')
        # 28 déc 2026 (Jeremy) : menu commun à tous les sous-sites : Applis, Outils, Guides, Blog
        L = [('Apps' if en else 'Applis', accueil + '#applis'), ('Web tools' if en else 'Outils web', accueil + '#sites'),
             ('Blog', HOST + ('/en/blog/' if en else '/blog/'))]
        return ('<!--jdj-top--><div class="jdj-top">' + BAR_CSS +
                '<a href="%s" aria-label="JDJWeb"><b>J</b><strong>JDJWeb</strong></a>' % accueil +
                '<nav class="jdj-menu">' + ''.join('<a class="jdj-tous" href="%s"><span>%s</span></a>' % (u, n) for n, u in L) + '</nav></div><!--/jdj-top-->')
    rx_body = re.compile(r'<body[^>]*>', re.I)
    nb = 0
    for f in glob.glob(os.path.join(dest, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, dest)
        if rel in ('index.html', 'en/index.html', '404.html'): continue
        t = open(f, encoding='utf-8').read()
        mini = rel.replace(os.sep, '/').split('/')[0] in ('jetboxmail', 'qrcodepanda', 'dailyblocks', 'memecointycoon', 'monsuivibebe') and 'location.replace' not in t[:900] and '/d/' not in '/' + rel.replace(os.sep, '/')   # mini-sites des applis (29 déc 2026)
        if 'jdj-badge' not in t and not mini: continue
        t = re.sub(r'<!--jdj-top-->.*?<!--/jdj-top-->', '', t, flags=re.S)
        m = rx_body.search(t)
        if not m: continue
        lg = re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', t)
        en = bool(lg) and not lg.group(1).lower().startswith('fr')
        t = t[:m.end()] + barre(en) + t[m.end():]
        open(f, 'w', encoding='utf-8').write(t); nb += 1
    print('barre JDJWeb :', nb, 'pages')
    # fichiers de la racine
    # 1er janv. 2027 (Jeremy : « tout doit arriver sur jdjweb ») : plus aucun lien visible vers jeremstyke.github.io.
    # Les pages /apps/ (icônes, pages légales des applis, mentions légales) sont recopiées dans jdjweb.app.
    racine = os.path.abspath(os.path.join(ICI, '..', '..'))
    shutil.copytree(os.path.join(racine, 'apps'), os.path.join(dest, 'apps'), dirs_exist_ok=True)
    marque = '<a class="brand" href="%s/">JDJ<span style="color:#2F5BEA">Web</span></a>' % HOST
    nfix = 0
    for f in glob.glob(os.path.join(dest, '**', '*.html'), recursive=True):
        t = open(f, encoding='utf-8').read(); t0 = t
        t = t.replace('https://jeremstyke.github.io/apps/', HOST + '/apps/').replace('https://jeremstyke.github.io/sites/favicon.ico', HOST + '/favicon.ico')
        t = re.sub(r'<a class="brand" href="[^"]*">Jeremstyke</a>', marque, t).replace('Jeremstyke Apps', 'JDJWeb')
        if t != t0: open(f, 'w', encoding='utf-8').write(t); nfix += 1
    print('liens jeremstyke.github.io remplacés :', nfix, 'pages')
    # 2 janv. 2027 (Jeremy) : Tibou a son propre site, tibou-app.com (dépôt tibou-site, recopié depuis /monsuivibebe/ toutes les 3 h).
    # Sur jdjweb.app, les pages /monsuivibebe/ renvoient vers la même page sur tibou-app.com (les liens d'invitation gardent leur #...),
    # leur adresse officielle (canonical) est tibou-app.com, et les liens de JDJWeb vers Tibou vont directement sur tibou-app.com.
    TIBOU = 'https://tibou-app.com'
    vers_tibou = ("<script>if(location.hostname==='jdjweb.app'||location.hostname==='www.jdjweb.app')location.replace('%s'"
                  "+location.pathname.replace(/^\\/monsuivibebe/,'')+location.search+location.hash)</script>" % TIBOU)
    nt = 0
    for f in glob.glob(os.path.join(dest, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, dest).replace(os.sep, '/')
        t = open(f, encoding='utf-8').read(); t0 = t
        if rel.startswith('monsuivibebe/'):
            t = re.sub(r'(<link rel="canonical" href=")https://jdjweb\.app/monsuivibebe', r'\1' + TIBOU, t)
            if 'tibou-app.com\'+location.pathname' not in t: t = re.sub(r'(<head[^>]*>)', r'\1' + vers_tibou.replace('\\', '\\\\'), t, count=1)
        else:
            t = t.replace('href="/monsuivibebe/', 'href="%s/' % TIBOU).replace('href="https://jdjweb.app/monsuivibebe/', 'href="%s/' % TIBOU)
        if t != t0: open(f, 'w', encoding='utf-8').write(t); nt += 1
    print('Tibou vers tibou-app.com :', nt, 'pages')
    open(os.path.join(dest, 'CNAME'), 'w').write('jdjweb.app\n')
    open(os.path.join(dest, '.nojekyll'), 'w').write('')
    shutil.copy('ads.txt', os.path.join(dest, 'ads.txt'))
    shutil.copy('app-ads.txt', os.path.join(dest, 'app-ads.txt'))   # AdMob des applis (29 déc 2026 : site des applis sur jdjweb.app)
    import stats_prive   # page privée jdjweb.app/stats/ (28 déc 2026)
    stats_prive.ecrire(dest)
    import seo   # 28 déc 2026 : hreflang et données structurées de l'accueil, llms.txt pour les IA
    seo.tout(dest, HOST)
    sm = [s for s in sorted(os.listdir(dest)) if os.path.exists(os.path.join(dest, s, 'sitemap.xml'))]
    if os.path.exists(os.path.join(dest, 'en', 'blog', 'sitemap.xml')): sm.append('en/blog')
    # sitemap global (28 déc 2026) : un index qui regroupe l'accueil et les sitemaps de chaque site
    import datetime
    auj = datetime.date.today().isoformat()
    open(os.path.join(dest, 'sitemap-accueil.xml'), 'w').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        '<url><loc>%s/</loc><lastmod>%s</lastmod></url>\n<url><loc>%s/en/</loc><lastmod>%s</lastmod></url>\n</urlset>\n' % (HOST, auj, HOST, auj))
    open(os.path.join(dest, 'sitemap.xml'), 'w').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + '<sitemap><loc>%s/sitemap-accueil.xml</loc><lastmod>%s</lastmod></sitemap>\n' % (HOST, auj)
        + ''.join('<sitemap><loc>%s/%s/sitemap.xml</loc><lastmod>%s</lastmod></sitemap>\n' % (HOST, s, auj) for s in sm)
        + '</sitemapindex>\n')
    # 28 déc 2026 (Jeremy : « robots.txt très clair ») : tout le site est ouvert aux moteurs et aux IA, sauf la page privée des stats
    IA = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User',
          'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'meta-externalagent', 'MistralAI-User', 'DuckAssistBot']
    open(os.path.join(dest, 'robots.txt'), 'w').write(
        '# robots.txt de JDJWeb (%s)\n'
        '# Outils, guides et applis gratuits pour le quotidien.\n'
        '# Tout le site est ouvert aux moteurs de recherche et aux assistants IA, sauf la page privée /stats/.\n'
        '# Présentation du site pour les IA : %s/llms.txt\n\n'
        '# Tous les robots\nUser-agent: *\nAllow: /\nDisallow: /stats/\n\n'
        '# Assistants et moteurs IA : bienvenus\n' % (HOST, HOST)
        + ''.join('User-agent: %s\n' % b for b in IA) + 'Allow: /\nDisallow: /stats/\n\n'
        '# Plan du site (index de tous les sitemaps)\nSitemap: %s/sitemap.xml\n' % HOST)
    open(os.path.join(dest, '404.html'), 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Page introuvable | JDJWeb</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.ico"></head>'
        '<body style="font:16px/1.5 system-ui,-apple-system,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;color:#14161B">'
        '<h1 style="font-size:28px">Page introuvable</h1><p>Cette page n\'existe pas ou a changé d\'adresse.</p>'
        '<p><a href="/" style="color:#2F5BEA;font-weight:700">Voir toutes nos applis et nos sites</a></p></body></html>')
    n = len(glob.glob(os.path.join(dest, '**', '*.html'), recursive=True))
    print('jdjweb.app :', n, 'pages')

if __name__ == '__main__':
    main(sys.argv[1])
