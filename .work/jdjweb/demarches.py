# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : PDF Démarches déménage sous jeremstyke.github.io/jdjweb/pdfdemarches/.
# Usage (depuis la racine de jeremstyke.github.io) :
#   python3 .work/jdjweb/demarches.py build            -> copie .work/demarches/site dans jdjweb/pdfdemarches/ avec les liens réécrits
#   python3 .work/jdjweb/demarches.py redirect DOCS    -> remplace les pages de l'ancien site par un renvoi (sauf « Mes documents »)
import os, sys, re, glob, shutil
SLUG = 'pdfdemarches'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import HOST, PRE, OUT
P = PRE + '/' + SLUG
NEW = HOST + P
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import BADGE, BADGE_EN, place

def build(src='.work/demarches/site', out=OUT + '/' + SLUG, P=P, NEW=NEW, dom=r'(?:www\.)?pdfdemarches\.fr', garder_abs=None, sans_pastille=(), ignore=('CNAME', 'robots.txt', 'ads.txt', '.nojekyll')):
    if os.path.isdir(out): shutil.rmtree(out)
    shutil.copytree(src, out, ignore=shutil.ignore_patterns(*ignore))
    dirs = sorted([d for d in os.listdir(out) if not d.startswith('.')], key=len, reverse=True)  # dossiers et fichiers de la racine
    alt = '|'.join(re.escape(d) for d in dirs)
    rx_q = re.compile(r'''(["'`(=])/((?:%s)(?=[/"'`?#)\s]))''' % alt)   # "/compte/  '/assets/  url(/og/
    deja = re.escape(P.lstrip('/') + '/')   # chemin déjà préfixé
    rx_attr = re.compile(r'((?:href|src|action|content|poster|data-href)=")/(?!/|' + deja + ')')
    rx_srcset = re.compile(r'(srcset="[^"]*)')
    n = 0
    for f in glob.glob(os.path.join(out, '**', '*'), recursive=True):
        if not f.endswith(('.html', '.js', '.css', '.xml', '.txt', '.json', '.webmanifest')): continue
        t = open(f, encoding='utf-8', errors='ignore').read(); o = t
        t = re.sub(r'https?://' + dom + r'(?=[/"\'<\s)#?]|$)' + ('(?!' + garder_abs + ')' if garder_abs else ''), NEW, t)
        if f.endswith(('.html', '.js', '.css', '.json', '.webmanifest')):
            if f.endswith('.html'):
                t = rx_attr.sub(r'\1' + P + '/', t)
                t = re.sub(r'(http-equiv="refresh" content="0; ?url=)/(?!/|' + deja + ')', r'\1' + P + '/', t)
                t = t.replace('location.replace("/"', 'location.replace("%s/"' % P)
                t = rx_srcset.sub(lambda m: re.sub(r'(^|[\s,"])/(?!/|' + deja + ')', r'\1' + P + '/', m.group(1)), t)
            t = rx_q.sub(lambda m: m.group(1) + P + '/' + m.group(2), t)
            # liens construits en JS : href="/' + x  et  href="/"
            t = re.sub(r'''href=(\\?["'])/(?=["'\\])''', lambda m: 'href=' + m.group(1) + P + '/', t)
            t = re.sub(r'''href=(\\?")/(' \+)''', lambda m: 'href=' + m.group(1) + P + '/' + m.group(2), t)
            # les scripts testent le chemin de la page : on leur donne le chemin sans le préfixe JDJWeb
            t = re.sub(r'((?:replaceState|pushState)\([^;]*)', lambda m: m.group(1).replace('location.pathname', 'location.PATHNAME_REEL'), t)
            t = re.sub(r'location\.pathname(?!\s*\+\s*location\.search)', "(location.pathname.replace(/^" + P.replace('/', '\\/') + "(?=\\/)/, '') || '/')", t)
            t = t.replace('location.PATHNAME_REEL', 'location.pathname').replace(P + P, P)
        if f.endswith('consent.js'):
            t = t.replace('location.origin + P', "location.origin + '%s' + P" % P)
        if f.endswith('compte.js'):
            t = t.replace('location.href = dest;', "location.href = '%s' + dest;" % P)
        if f.endswith('lundi.js'):
            t = t.replace('location.hostname.indexOf("pdfdemarches")', 'location.href.indexOf("pdfdemarches")')
        if f.endswith('.html') and '</body>' in t and not any(s in f.replace(os.sep, '/') for s in sans_pastille):
            m = re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', t)   # la langue de la page décide (28 déc 2026)
            fr = m.group(1).lower().startswith('fr') if m else '/en/' not in f.replace(os.sep, '/')
            b = BADGE if fr else BADGE_EN
            t = place(t, b)
        if t != o: open(f, 'w', encoding='utf-8').write(t); n += 1
    print(out, ':', n, 'fichiers réécrits,', len(glob.glob(out + '/**/*.html', recursive=True)), 'pages')

GARDER = ('mes-documents/index.html', 'en/my-documents/index.html')
BANDEAU = ('<div style="position:sticky;top:0;z-index:9999;background:#FFF4D6;color:#3b2f00;border-bottom:1px solid #E8C96A;'
           'padding:12px 16px;font:15px/1.45 system-ui,-apple-system,sans-serif;text-align:center">'
           '<b>PDF Démarches a déménagé.</b> Vos documents enregistrés ici restent sur cet appareil : téléchargez-les, '
           'puis retrouvez le site à sa nouvelle adresse : <a href="%s/mes-documents/" style="color:#1f4fd1;font-weight:700">'
           '%s</a></div>') % (NEW, NEW.split('://')[1])

def redirect(root):
    n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, root).replace(os.sep, '/')
        if rel in GARDER:   # stockage sur l'appareil (IndexedDB) : la page reste utilisable sur l'ancienne adresse
            t = open(f, encoding='utf-8').read()
            if 'a déménagé.</b>' not in t:
                t = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + BANDEAU, t, count=1)
                t = t.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
                open(f, 'w', encoding='utf-8').write(t)
            continue
        r2 = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        url = NEW + '/' + r2
        open(f, 'w', encoding='utf-8').write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>PDF Démarches a déménagé</title>'
            '<link rel="canonical" href="%s"><meta http-equiv="refresh" content="0; url=%s">'
            '<script>location.replace(%r+location.search+location.hash)</script></head>'
            '<body><p>PDF Démarches a déménagé : <a href="%s">%s</a></p></body></html>' % (url, url, url, url, url))
        n += 1
    sm = os.path.join(root, 'sitemap.xml')
    if os.path.exists(sm): os.remove(sm)
    print(n, 'pages renvoyées vers', NEW)

if __name__ == '__main__':
    if sys.argv[1] == 'build': build()
    else: redirect(sys.argv[2])
