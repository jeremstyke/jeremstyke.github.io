# -*- coding: utf-8 -*-
# 31 déc 2026 (Jeremy) : le mini-site Jetbox Mail revient sur son domaine jetboxmail.com (liens vers l'appli iOS et la mini app Telegram).
# jetboxmail.com est servi par le worker Cloudflare « jetboxmail-site » à partir du dossier jet/ du dépôt adresse-temporaire.
# Ce script construit le mini-site (mêmes sources que jdjweb : jetbox-src + jba.py) pour jetboxmail.com et le copie dans jet/.
# Les pages copiées portent la balise noindex (la copie adresse-temporaire.fr/jet/ reste cachée ; le worker la retire sur jetboxmail.com).
# jdjweb.app/jetboxmail/... renvoie vers jetboxmail.com (voir app.py).
# Usage : python3 .work/jdjweb/jbx.py /chemin/du/clone/adresse-temporaire   (depuis la racine de jeremstyke.github.io)
import os, re, sys, glob, shutil, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bandeau   # 2 janv. 2027 : même bandeau JDJWeb que sur jdjweb.app
ICI = os.path.dirname(os.path.abspath(__file__))
GARDER = {'tg', 'app-ads.txt', 'ads.txt', '1bd8c8377a47ff093f479d26ad3a5b4d.txt'}   # mini app Telegram, fichiers AdMob / vérification
NOINDEX = '<meta name="robots" content="noindex">'

def main(repo):
    jet = os.path.join(repo, 'jet')
    tmp = tempfile.mkdtemp()
    env = dict(os.environ, JDJ_HOST='https://jetboxmail.com', JDJ_PREFIX='', JDJ_OUT=tmp)
    subprocess.run([sys.executable, os.path.join(ICI, 'jb.py'), 'build'], env=env, check=True)
    src = os.path.join(tmp, 'jetboxmail')
    for f in glob.glob(os.path.join(src, '**', '*'), recursive=True):
        if not f.endswith(('.html', '.js', '.webmanifest', '.xml', '.txt')): continue
        t = open(f, encoding='utf-8').read(); o = t
        t = t.replace('https://jetboxmail.com/jetboxmail/', 'https://jetboxmail.com/').replace('https://jetboxmail.com/jetboxmail', 'https://jetboxmail.com')
        t = t.replace('"/jetboxmail/', '"/').replace("'/jetboxmail/", "'/").replace('"/jetboxmail"', '"/"').replace("'/jetboxmail'", "'/'")
        t = t.replace('(/jetboxmail\\.com$/.test(location.hostname)||/^\\/jetboxmail\\//.test(location.pathname))', '/jetboxmail\\.com$/.test(location.hostname)')
        if f.endswith('.html') and NOINDEX not in t:
            t = t.replace('<head>', '<head>' + NOINDEX, 1) if '<head>' in t else t.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + NOINDEX, 1)
        if f.endswith('.html') and 'jdj-top' not in t:
            m = re.search(r'<body[^>]*>', t)
            if m: t = t[:m.end()] + bandeau.html(en=True) + t[m.end():]
        if t != o: open(f, 'w', encoding='utf-8').write(t)
    # 404 du worker
    open(os.path.join(src, '404.html'), 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' + NOINDEX + '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Page not found - Jetbox Mail</title></head><body style="font-family:system-ui;text-align:center;padding:60px 20px">'
        '<h1>Page not found</h1><p><a href="/">Back to Jetbox Mail</a></p></body></html>')
    for x in os.listdir(jet):
        if x in GARDER: continue
        p = os.path.join(jet, x)
        shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    for x in os.listdir(src):
        if x in GARDER: continue
        s, d = os.path.join(src, x), os.path.join(jet, x)
        shutil.copytree(s, d) if os.path.isdir(s) else shutil.copy(s, d)
    shutil.rmtree(tmp, ignore_errors=True)
    print('jetboxmail.com :', len(glob.glob(os.path.join(jet, '**', '*.html'), recursive=True)), 'pages dans', jet)

if __name__ == '__main__':
    main(sys.argv[1])
