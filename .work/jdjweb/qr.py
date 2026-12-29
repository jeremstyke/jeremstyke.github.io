# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : le site QR (qrcodegratuit.org) passe sur JDJWeb sous la marque QR Code Panda : jeremstyke.github.io/jdjweb/qrcodepanda/.
# Les sources restent dans le dépôt jeremstyke/qrforever (branche main). Les QR codes dynamiques déjà imprimés
# (qrcodegratuit.org/r/<code>) continuent de passer par qrcodegratuit.org (404.html gardé là-bas).
# Usage : python3 .work/jdjweb/qr.py build              (depuis la racine de jeremstyke.github.io)
#         python3 .work/jdjweb/qr.py redirect DOSSIER   (copie du site pour la branche servie sur qrcodegratuit.org)
import os, sys, re, glob, shutil, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import demarches
SLUG = 'qrcodepanda'
from guides import HOST, PRE, OUT
P = PRE + '/' + SLUG
NEW = HOST + P
OLD = 'https://qrcodegratuit.org'

def build():
    tmp = tempfile.mkdtemp()
    subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/jeremstyke/qrforever', tmp + '/q'], check=True)
    out = OUT + '/' + SLUG
    src = tmp + '/q/site' if os.path.isdir(tmp + '/q/site') else tmp + '/q'   # sources dans site/ depuis le 28 déc 2026
    demarches.build(src=src, out=out, P=P, NEW=NEW, dom=r'(?:www\.)?qrcodegratuit\.org', garder_abs=r'/r/',
                    ignore=('CNAME', 'robots.txt', 'ads.txt', '.nojekyll', '.git', '.github', '*.py', '*.md', 'backend', 'tools',
                            '__pycache__', '404.html', 'LICENSE*'))
    for f in ('dyn.js', 'masse.js'):   # adresse des QR codes dynamiques : elle reste qrcodegratuit.org/r/...
        p = os.path.join(out, f)
        if os.path.exists(p):
            t = open(p, encoding='utf-8').read().replace('SITE = "%s"' % NEW, 'SITE = "%s"' % OLD)
            open(p, 'w', encoding='utf-8').write(t)
    m = os.path.join(out, 'site.webmanifest')
    if os.path.exists(m):
        t = open(m, encoding='utf-8').read().replace('"QR Code Gratuit"', '"QR Code Panda"').replace('"QR Gratuit"', '"QR Code Panda"')
        t = t.replace('"start_url":"/"', '"start_url":"%s/","scope":"%s/"' % (P, P))
        open(m, 'w', encoding='utf-8').write(t)
    import jqa; jqa.mini_site(out, P, HOST)   # 29 déc 2026 : mini-site de l'appli iPhone et iPad seulement
    shutil.rmtree(tmp, ignore_errors=True)

def redirect(root):
    n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, root).replace(os.sep, '/')
        if rel == '404.html':   # sert les QR codes dynamiques /r/<code> ; les autres adresses partent vers JDJWeb
            t = open(f, encoding='utf-8').read()
            if 'jdjweb-qr' not in t:
                t = t.replace('<head>', '<head><script id="jdjweb-qr">if(!/^\\/r\\/[a-z0-9]{6}\\/?$/.test(location.pathname))location.replace(%r+location.pathname.replace(/^\\//,"")+location.search+location.hash)</script>' % (NEW + '/'), 1)
                open(f, 'w', encoding='utf-8').write(t)
            continue
        r2 = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        url = NEW + '/' + r2
        open(f, 'w', encoding='utf-8').write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>QR Code Panda a déménagé</title>'
            '<link rel="canonical" href="%s"><meta http-equiv="refresh" content="0; url=%s">'
            '<script>location.replace(%r+location.search+location.hash)</script></head>'
            '<body><p>QR Code Panda a déménagé : <a href="%s">%s</a></p></body></html>' % (url, url, url, url, url))
        n += 1
    sm = os.path.join(root, 'sitemap.xml')
    if os.path.exists(sm): os.remove(sm)
    print(n, 'pages renvoyées vers', NEW)

if __name__ == '__main__':
    if sys.argv[1] == 'build': build()
    else: redirect(sys.argv[2])
