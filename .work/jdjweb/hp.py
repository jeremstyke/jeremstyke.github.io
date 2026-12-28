# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : les pages de Hoplien (accueil, compte, guides) passent sur jdjweb.app/hoplien/.
# hoplien.fr ne sert plus qu'aux liens courts (hoplien.fr/<code>, résolus par 404.html et la fonction SQL hop_go).
# Les sources restent dans le dépôt jeremstyke/hoplien, dossier site/ (python3 site/_build/build.py).
# Usage : python3 .work/jdjweb/hp.py build              (depuis la racine de jeremstyke.github.io)
#         python3 .work/jdjweb/hp.py redirect DOSSIER   (copie servie sur hoplien.fr)
import os, sys, re, glob, shutil, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import demarches
from guides import HOST, PRE, OUT
SLUG = 'hoplien'
P = PRE + '/' + SLUG
NEW = HOST + P
OLD = 'https://hoplien.fr'

def build():
    tmp = tempfile.mkdtemp()
    subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/jeremstyke/hoplien', tmp + '/h'], check=True)
    src = tmp + '/h/site' if os.path.isdir(tmp + '/h/site') else tmp + '/h'
    out = OUT + '/' + SLUG
    demarches.build(src=src, out=out, P=P, NEW=NEW, dom=r'(?:www\.)?hoplien\.fr',
                    ignore=('CNAME', 'robots.txt', 'ads.txt', '.nojekyll', '.git', '.github', '*.py', '*.md', '_build', '_config.yml',
                            '__pycache__', '404.html', 'server.json'))
    # les liens courts créés et affichés restent en hoplien.fr/<code>
    for f in glob.glob(os.path.join(out, 'assets', '*.js')):
        t = open(f, encoding='utf-8').read()
        t2 = t.replace(NEW + '/', OLD + '/')
        if t2 != t: open(f, 'w', encoding='utf-8').write(t2)
    shutil.rmtree(tmp, ignore_errors=True)

def redirect(root):
    n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, root).replace(os.sep, '/')
        if rel == '404.html':   # liens courts : restent ici ; toute autre adresse part vers JDJWeb
            t = open(f, encoding='utf-8').read()
            if 'jdjweb-hop' not in t:
                t = t.replace('<head>', '<head><script id="jdjweb-hop">if(!/^\\/[a-z0-9][a-z0-9-]{1,38}[a-z0-9]\\/?$/i.test(location.pathname))location.replace(%r+location.pathname.replace(/^\\//,"")+location.search+location.hash)</script>' % (NEW + '/'), 1)
                open(f, 'w', encoding='utf-8').write(t)
            continue
        r2 = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        url = NEW + '/' + r2
        open(f, 'w', encoding='utf-8').write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Hoplien</title>'
            '<link rel="canonical" href="%s"><meta http-equiv="refresh" content="0; url=%s">'
            '<script>location.replace(%r+location.search+location.hash)</script></head>'
            '<body><p>Hoplien : <a href="%s">%s</a></p></body></html>' % (url, url, url, url, url))
        n += 1
    sm = os.path.join(root, 'sitemap.xml')
    if os.path.exists(sm): os.remove(sm)
    print(n, 'pages renvoyées vers', NEW)

if __name__ == '__main__':
    if sys.argv[1] == 'build': build()
    else: redirect(sys.argv[2])
