# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : construit le site jdjweb.app (dépôt jeremstyke/jdjweb) : la vitrine à la racine,
# et chaque site dessous (jdjweb.app/pdfdemarches/, /notecork/, /qrcodepanda/, les guides d'achat, /surfswap/).
# Usage (depuis la racine de jeremstyke.github.io) : python3 .work/jdjweb/app.py DOSSIER_DU_DEPOT_JDJWEB
import os, sys, re, glob, shutil, subprocess
HOST = 'https://jdjweb.app'
ICI = os.path.dirname(os.path.abspath(__file__))

def main(dest):
    dest = os.path.abspath(dest)
    garde = {'.git', '.github', 'README.md'}
    for x in os.listdir(dest):
        if x in garde: continue
        p = os.path.join(dest, x)
        shutil.rmtree(p) if os.path.isdir(p) and not os.path.islink(p) else os.remove(p)
    env = dict(os.environ, JDJ_HOST=HOST, JDJ_PREFIX='', JDJ_OUT=dest)
    subprocess.run([sys.executable, os.path.join(ICI, 'guides.py'), 'build'], env=env, check=True)
    for s in ('demarches', 'qr', 'nc', 'hp', 'jb'):
        subprocess.run([sys.executable, os.path.join(ICI, s + '.py'), 'build'], env=env, check=True)

    def reecrit(t):
        t = t.replace('https://jeremstyke.github.io/jdjweb/', HOST + '/')
        t = t.replace('/jdjweb/', '/')   # liens, logos et script de langue de la vitrine
        t = t.replace('"/apps/', '"https://jeremstyke.github.io/apps/')
        t = t.replace('<span class="d">jetboxmail.com</span>', '<span class="d">jdjweb/jetboxmail</span>')
        t = re.sub(r'https://(?:www\.)?jetboxmail\.com/', HOST + '/jetboxmail/', t)   # site Jetbox Mail sur JDJWeb (28 déc 2026)
        return t
    # vitrine (accueil FR et EN) et logos ; derniers articles et animations (vitrine_plus.py)
    sys.path.insert(0, ICI)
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
                 '<meta name="theme-color" content="#2F5BEA">\n')
        t = t.replace('</head>', tags + '</head>', 1)
        open(os.path.join(dest, rel), 'w', encoding='utf-8').write(vitrine_plus.appliquer(reecrit(t), lg == 'en', arts, HOST, blog.bloc_accueil(tous_blog, lg == 'en', HOST)))
    for x in os.listdir(os.path.join(ICI, 'vitrine', 'fav')):   # favicon JDJWeb (28 déc 2026)
        if x.endswith(('.png', '.ico')): shutil.copy(os.path.join(ICI, 'vitrine', 'fav', x), os.path.join(dest, x))
    for lg in ('fr', 'en'): shutil.copy(os.path.join(ICI, 'vitrine', 'og2-%s.jpg' % lg), os.path.join(dest, 'og2-%s.jpg' % lg))
    shutil.copytree('jdjweb/logos', os.path.join(dest, 'logos'))
    # SurfSwap (copie fixe dans .work/jdjweb/surfswap-src)
    shutil.copytree(os.path.join(ICI, 'surfswap-src'), os.path.join(dest, 'surfswap'))
    sys.path.insert(0, ICI)
    os.environ.update(JDJ_HOST=HOST, JDJ_PREFIX='')
    import guides
    for f in glob.glob(os.path.join(dest, 'surfswap', '**', '*'), recursive=True):
        if not f.endswith(('.html', '.js', '.json', '.webmanifest', '.xml', '.txt', '.css')): continue
        t = open(f, encoding='utf-8').read(); o = t
        t = t.replace('https://jeremstyke.github.io/jdjweb/surfswap/', HOST + '/surfswap/').replace('/jdjweb/surfswap/', '/surfswap/')
        if f.endswith('.html') and 'jdj-badge' in t: t = guides.place(t, guides.BADGE_EN)
        if t != o: open(f, 'w', encoding='utf-8').write(t)
    # 28 déc 2026 (Jeremy) : fine barre « JDJWeb » en haut de chaque page des sous-sites (celles qui ont la pastille),
    # lien vers l'accueil de jdjweb.app. Pas sur la vitrine, ni sur CVLibre et Qui offre à qui (domaines à part).
    BAR_CSS = ('<style>.jdj-top{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#14161B;padding:0 14px;height:30px;'
               'font:400 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;position:relative;z-index:2147483000}'
               '.jdj-top a{color:#fff!important;text-decoration:none!important;display:inline-flex;align-items:center;gap:7px}'
               '.jdj-top a:hover span,.jdj-top a:focus-visible span{text-decoration:underline!important}'
               '.jdj-top a:focus-visible{outline:2px solid #8FA8FF;outline-offset:2px;border-radius:4px}'
               '.jdj-top b{display:grid;place-items:center;width:17px;height:17px;border-radius:5px;background:#2F5BEA;font-size:10px;font-weight:800}'
               '.jdj-top strong{font-weight:700;letter-spacing:.01em}.jdj-top .jdj-tous{color:#C9CEDA!important}'
               '@media(max-width:380px){.jdj-top .jdj-tous span{display:none}}'
               '@media print{.jdj-top{display:none}}</style>')
    def barre(en):
        accueil = HOST + ('/en/' if en else '/')
        tous = 'All our apps and sites' if en else 'Toutes nos applis et nos sites'
        return ('<!--jdj-top--><div class="jdj-top">' + BAR_CSS +
                '<a href="%s" aria-label="JDJWeb"><b>J</b><strong>JDJWeb</strong></a>' % accueil +
                '<a class="jdj-tous" href="%s"><span>%s</span></a></div><!--/jdj-top-->' % (accueil, tous))
    rx_body = re.compile(r'<body[^>]*>', re.I)
    nb = 0
    for f in glob.glob(os.path.join(dest, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, dest)
        if rel in ('index.html', 'en/index.html', '404.html'): continue
        t = open(f, encoding='utf-8').read()
        if 'jdj-badge' not in t: continue
        t = re.sub(r'<!--jdj-top-->.*?<!--/jdj-top-->', '', t, flags=re.S)
        m = rx_body.search(t)
        if not m: continue
        lg = re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', t)
        en = bool(lg) and not lg.group(1).lower().startswith('fr')
        t = t[:m.end()] + barre(en) + t[m.end():]
        open(f, 'w', encoding='utf-8').write(t); nb += 1
    print('barre JDJWeb :', nb, 'pages')
    # fichiers de la racine
    open(os.path.join(dest, 'CNAME'), 'w').write('jdjweb.app\n')
    open(os.path.join(dest, '.nojekyll'), 'w').write('')
    shutil.copy('ads.txt', os.path.join(dest, 'ads.txt'))
    import stats_prive   # page privée jdjweb.app/stats/ (28 déc 2026)
    stats_prive.ecrire(dest)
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
    open(os.path.join(dest, 'robots.txt'), 'w').write('User-agent: *\nAllow: /\nDisallow: /stats/\n\nSitemap: %s/sitemap.xml\n' % HOST)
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
