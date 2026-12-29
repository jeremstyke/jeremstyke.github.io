# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : le site Jetbox Mail (boîte jetable, guides, pages légales) passe sur jdjweb.app/jetboxmail/.
# jetboxmail.com reste actif : les adresses jetables sont en @jetboxmail.com, et l'appli, l'extension et le bot y renvoient.
# Sources : .work/jdjweb/jetbox-src (copie du dossier jet/ du dépôt adresse-temporaire au 28 déc 2026 : c'est ici qu'on modifie le site).
# Le dossier jet/ de adresse-temporaire (servi sur jetboxmail.com par le worker Cloudflare jetboxmail-site) ne contient plus que des renvois.
# Usage : python3 .work/jdjweb/jb.py build              (depuis la racine de jeremstyke.github.io)
#         python3 .work/jdjweb/jb.py redirect DOSSIER   (DOSSIER = clone du dépôt adresse-temporaire : jet/ et racine deviennent des renvois)
import os, sys, re, glob, shutil, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import demarches
from guides import HOST, PRE, OUT
SLUG = 'jetboxmail'
P = PRE + '/' + SLUG
NEW = HOST + P
NOINDEX = '<meta name="robots" content="noindex">'

def build(src=None):
    tmp = tempfile.mkdtemp()
    src = src or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jetbox-src')
    out = OUT + '/' + SLUG
    demarches.build(src=src, out=out, P=P, NEW=NEW, dom=r'(?:www\.)?jetboxmail\.com',
                    ignore=('CNAME', 'robots.txt', 'ads.txt', 'app-ads.txt', '.nojekyll', '404.html'))
    for f in glob.glob(os.path.join(out, '**', '*'), recursive=True):
        if not f.endswith(('.html', '.js', '.webmanifest')): continue
        t = open(f, encoding='utf-8').read(); o = t
        t = t.replace(NOINDEX + '\n', '').replace(NOINDEX, '')   # la copie jet/ était cachée aux moteurs ; ici elle s'indexe
        if f.endswith('t.js'):
            t = t.replace('/jetboxmail\\.com$/.test(location.hostname)', '(/jetboxmail\\.com$/.test(location.hostname)||/^\\/jetboxmail\\//.test(location.pathname))')
        if f.endswith('sw.js'):
            t = t.replace('self.location.hostname !== "jetboxmail.com"', '!/^(jetboxmail\\.com|jdjweb\\.app)$/.test(self.location.hostname)')
            t = t.replace('url: "/" +', 'url: "%s/" +' % P).replace('|| "/";', '|| "%s/";' % P)
        if f.endswith('.webmanifest'):
            t = re.sub(r'"(id|start_url|scope)":\s*"/', lambda m: '"%s": "%s/' % (m.group(1), P), t)
        if t != o: open(f, 'w', encoding='utf-8').write(t)
    shutil.rmtree(tmp, ignore_errors=True)
    import jba; jba.ios_only(out, P, HOST)   # 29 déc 2026 : mini-site de l'appli iPhone seulement

def stub(url, garder_boite=False):
    # garder_boite : la boîte ouverte sur jetboxmail.com (jb.cur, propre à ce domaine) suit sur la nouvelle adresse
    js = 'var u=%r,q=location.search;' % url
    if garder_boite:
        js += 'try{var c=localStorage.getItem("jb.cur");if(c&&!/[?&]a=/.test(q))q+=(q?"&":"?")+"a="+encodeURIComponent(c)}catch(e){}'
    js += 'location.replace(u+q+location.hash)'
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Jetbox Mail</title>'
            '<link rel="canonical" href="%s"><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript>'
            '<script>%s</script></head><body><p>Jetbox Mail: <a href="%s">%s</a></p></body></html>') % (url, url, js, url, url)

def redirect(root):
    jet = os.path.join(root, 'jet')
    n = 0
    for f in glob.glob(os.path.join(jet, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, jet).replace(os.sep, '/')
        if rel == '404.html':
            open(f, 'w', encoding='utf-8').write(
                '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Jetbox Mail</title>' + NOINDEX +
                '<script>location.replace(%r+location.pathname.replace(/^\\/(jet\\/)?/,"")+location.search+location.hash)</script>'
                '</head><body><p><a href="%s/">Jetbox Mail</a></p></body></html>' % (NEW + '/', NEW))
            continue
        r2 = rel[:-len('index.html')] if rel.endswith('index.html') else rel[:-5] if rel.endswith('.html') else rel
        open(f, 'w', encoding='utf-8').write(stub(NEW + '/' + r2, garder_boite=(rel == 'index.html')))
        n += 1
    sm = os.path.join(jet, 'sitemap.xml')
    if os.path.exists(sm): os.remove(sm)
    # pages de adresse-temporaire.fr qui renvoyaient vers jetboxmail.com : directement vers JDJWeb
    m = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        if f.startswith(jet + os.sep) or '/.git/' in f: continue
        t = open(f, encoding='utf-8').read()
        if "location.replace('https://jetboxmail.com" not in t and 'location.replace("https://jetboxmail.com' not in t: continue
        t2 = re.sub(r'https://jetboxmail\.com/?', NEW + '/', t)
        if t2 != t: open(f, 'w', encoding='utf-8').write(t2); m += 1
    print(n, 'pages de jet/ et', m, 'pages de adresse-temporaire.fr renvoyées vers', NEW)

if __name__ == '__main__':
    if sys.argv[1] == 'build': build(sys.argv[2] if len(sys.argv) > 2 else None)
    else: redirect(sys.argv[2])
