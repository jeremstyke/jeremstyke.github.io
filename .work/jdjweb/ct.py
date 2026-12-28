# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : le site de CleanTab (getcleantab.com) passe sur JDJWeb : jdjweb.app/cleantab/.
# Sources : dépôt jeremstyke/cleantab, dossier site/. La racine de ce dépôt (servie sur getcleantab.com) ne contient plus que des renvois.
# Jeremy (28 déc 2026, 23h05) : « enlève les scripts de pub » : plus de The Moneytizer (bannières et fenêtre de consentement InMobi),
# et plus de Google Analytics (il n'avait plus de fenêtre de consentement). Les liens partenaires (affiliation) restent.
# Usage : python3 .work/jdjweb/ct.py build              (depuis la racine de jeremstyke.github.io)
#         python3 .work/jdjweb/ct.py redirect DOSSIER   (copie servie sur getcleantab.com)
import os, sys, re, glob, shutil, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import demarches
SLUG = 'cleantab'
from guides import HOST, PRE, OUT
P = PRE + '/' + SLUG
NEW = HOST + P

def sans_pub(t):
    t = re.sub(r'<!-- InMobi Choice.*?<!-- End InMobi Choice[^>]*-->\s*', '', t, flags=re.S)
    t = re.sub(r'<div[^>]*>\s*<div id="142280-\d+">.*?</div>\s*</div>', '', t, flags=re.S)
    t = re.sub(r'<div id="142280-\d+">.*?</div>', '', t, flags=re.S)
    t = re.sub(r'<script[^>]*src="[^"]*themoneytizer\.com[^"]*"[^>]*></script>', '', t)
    t = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js\?id=[^"]*"></script>\s*<script>.*?</script>',
               '<script>window.dataLayer=[];function gtag(){}</script>', t, count=1, flags=re.S)
    t = t.replace('<script src="dm-partner.js"></script>', '')   # fichier absent du dépôt
    return t

def build():
    tmp = tempfile.mkdtemp()
    subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/jeremstyke/cleantab', tmp + '/c'], check=True)
    src = tmp + '/c/site' if os.path.isdir(tmp + '/c/site') else tmp + '/c'
    for f in glob.glob(os.path.join(src, '**', '*.html'), recursive=True):
        t = open(f, encoding='utf-8').read(); o = sans_pub(t)
        if o != t: open(f, 'w', encoding='utf-8').write(o)
    demarches.build(src=src, out=OUT + '/' + SLUG, P=P, NEW=NEW, dom=r'(?:www\.)?getcleantab\.com',
                    ignore=('CNAME', 'robots.txt', 'ads.txt', '.nojekyll', '.git', '.github', 'README.md', 'LICENSE', 'google*.html', 'manifest.pdf'))
    # SEO (28 déc 2026) : image de partage par défaut, page technique cachée aux moteurs
    out = OUT + '/' + SLUG
    for f in glob.glob(os.path.join(out, '**', '*.html'), recursive=True):
        h = open(f, encoding='utf-8').read(); o = h
        if os.path.basename(f) == 'tab-rush-embed.html' and 'noindex' not in h:
            h = h.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
        if 'property="og:image"' not in h and '</head>' in h:
            h = h.replace('</head>', '<meta property="og:image" content="%s/logo.png"><meta name="twitter:card" content="summary_large_image"></head>' % NEW, 1)
        if h != o: open(f, 'w', encoding='utf-8').write(h)
    shutil.rmtree(tmp, ignore_errors=True)

def stub(url):
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><title>CleanTab</title>'
            '<link rel="canonical" href="%s"><script>location.replace(%r+location.search+location.hash)</script>'
            '<noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head>'
            '<body><p>CleanTab : <a href="%s">%s</a></p></body></html>') % (url, url, url, url, url)

def redirect(root):
    n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, root).replace(os.sep, '/')
        if rel.startswith('site/') or rel.startswith('google'): continue   # le fichier de validation Google reste tel quel
        r2 = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        open(f, 'w', encoding='utf-8').write(stub(NEW + '/' + r2)); n += 1
    for x in ('sitemap.xml', 'ads.txt'):
        p = os.path.join(root, x)
        if os.path.exists(p): os.remove(p)
    p = os.path.join(root, 'sw.js')   # l'ancien service worker se désinstalle
    open(p, 'w').write("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>{e.waitUntil(self.registration.unregister())});")
    print(n, 'pages renvoyées vers', NEW)

if __name__ == '__main__':
    if sys.argv[1] == 'build': build()
    else: redirect(sys.argv[2])
