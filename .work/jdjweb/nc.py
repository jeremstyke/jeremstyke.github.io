# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : NoteCork passe sur JDJWeb : jeremstyke.github.io/jdjweb/notecork/.
# Les sources restent dans le dépôt jeremstyke/notecork, dossier site/ (python3 site/build.py).
# La racine de ce dépôt (servie sur notecork.com) ne contient plus que des renvois. Les murs gardés dans le navigateur
# des visiteurs (nc_murs) sont emmenés une fois vers la nouvelle adresse par le lien #import=... (déjà géré par compte.js).
# Usage : python3 .work/jdjweb/nc.py build              (depuis la racine de jeremstyke.github.io)
#         python3 .work/jdjweb/nc.py redirect DOSSIER   (copie servie sur notecork.com)
#         python3 .work/jdjweb/nc.py miroir DOSSIER     (ancien miroir jeremstyke.github.io/notecork, même navigateur : simple renvoi)
import os, sys, re, glob, shutil, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import demarches
SLUG = 'notecork'
from guides import HOST, PRE, OUT
P = PRE + '/' + SLUG
NEW = HOST + P
LANGS = ('fr', 'de', 'es', 'it', 'pt')

def build():
    tmp = tempfile.mkdtemp()
    subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/jeremstyke/notecork', tmp + '/n'], check=True)
    src = tmp + '/n/site' if os.path.isdir(tmp + '/n/site') else tmp + '/n'
    demarches.build(src=src, out=OUT + '/' + SLUG, P=P, NEW=NEW, dom=r'(?:www\.)?notecork\.com', sans_pastille=('/board/',),
                    ignore=('CNAME', 'robots.txt', 'ads.txt', '.nojekyll', '.git', '.github', '*.py', '*.md', 'backend', 'tools', '__pycache__'))
    shutil.rmtree(tmp, ignore_errors=True)

def stub(url, home, emporter):
    js = ''
    if emporter:   # une seule fois, sans lien de mur dans l'adresse : on emmène la liste des murs de cet appareil
        js = ('try{var m=localStorage.getItem("nc_murs");if(!location.hash&&m&&m!=="{}"&&!localStorage.getItem("nc_jdjweb")){'
              'localStorage.setItem("nc_jdjweb","1");location.replace(%r+"#import="+encodeURIComponent(btoa(unescape(encodeURIComponent(m)))));'
              'throw 0}}catch(e){if(e===0)throw e}' % home)
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><title>NoteCork</title>'
            '<link rel="canonical" href="%s"><script>%slocation.replace(%r+location.search+location.hash)</script>'
            '<noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head>'
            '<body><p>NoteCork : <a href="%s">%s</a></p></body></html>') % (url, js, url, url, url, url)

def redirect(root, emporter=True):
    n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, root).replace(os.sep, '/')
        if rel.startswith('site/'): continue
        r2 = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        seg = r2.split('/')[0]
        home = NEW + '/' + (seg + '/' if seg in LANGS else '')
        open(f, 'w', encoding='utf-8').write(stub(NEW + '/' + r2, home, emporter))
        n += 1
    # sw.js est gardé : il ne met pas les pages en cache (réseau d'abord) et il porte les notifications déjà acceptées
    p = os.path.join(root, 'sitemap.xml')
    if os.path.exists(p): os.remove(p)
    print(n, 'pages renvoyées vers', NEW)

if __name__ == '__main__':
    if sys.argv[1] == 'build': build()
    elif sys.argv[1] == 'miroir': redirect(sys.argv[2], emporter=False)
    else: redirect(sys.argv[2])
