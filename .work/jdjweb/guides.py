# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : les 4 guides d'achat déménagent sous jeremstyke.github.io/jdjweb/<slug>/.
# Usage : python3 guides.py build   -> construit les 4 sites dans jdjweb/<slug>/ (à lancer depuis la racine de jeremstyke.github.io)
#         python3 guides.py redirect DOCS_DIR SLUG -> remplace chaque page de DOCS_DIR par un renvoi vers la même page sur JDJWeb
import os, sys, shutil, subprocess, tempfile, glob, re
# 28 déc 2026 : la même construction sert pour jeremstyke.github.io/jdjweb/ (par défaut) et pour jdjweb.app
# (JDJ_HOST=https://jdjweb.app JDJ_PREFIX= JDJ_OUT=dossier).
HOST = os.environ.get('JDJ_HOST', 'https://jeremstyke.github.io')
PRE = os.environ.get('JDJ_PREFIX', '/jdjweb')
OUT = os.environ.get('JDJ_OUT', 'jdjweb')
GH = 'https://jeremstyke.github.io'   # icônes des applis et logos : toujours servis ici
NEWROOT = HOST + PRE + '/'
SITES = {
 # slug : (domaine, variable BASE, source)
 'lesoiseauxdujardin': ('lesoiseauxdujardin.fr', 'LOJ_BASE', 'work:.work/lesoiseauxdujardin'),
 'vieillirchezsoi': ('vieillir-chez-soi.fr', 'VCS_BASE', 'work:.work/vieillirchezsoi'),
 'malistebebe': ('malistebebe.fr', 'LDN_BASE', 'repo:listedenaissance'),
 'malistemariage': ('malistedemariage.fr', 'LMM_BASE', 'repo:malistemariage'),
}
OLDDOMS = {d: s for s, (d, _, _) in SITES.items()}
OLDDOMS['viellirchezsoi.fr'] = 'vieillirchezsoi'
def fix_links(root):
    for f in glob.glob(os.path.join(root, '**', '*'), recursive=True):
        if not f.endswith(('.html', '.xml', '.txt', '.js', '.json', '.webmanifest')): continue
        t = open(f, encoding='utf-8', errors='ignore').read(); o = t
        for d, s in OLDDOMS.items():
            t = t.replace('https://www.' + d + '/', NEWROOT + s + '/').replace('https://' + d + '/', NEWROOT + s + '/')
            t = t.replace('https://www.' + d + '"', NEWROOT + s + '/"').replace('https://' + d + '"', NEWROOT + s + '/"')
        if t != o: open(f, 'w', encoding='utf-8').write(t)
def fix_root(root, slug):
    import re
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        t = open(f, encoding='utf-8').read()
        cible = PRE + '/' + slug + '/'
        t2 = re.sub(r'((?:href|src|action)=")/(?!/|' + re.escape(cible.lstrip('/')) + ')', lambda m: m.group(1) + cible, t)
        if t2 != t: open(f, 'w', encoding='utf-8').write(t2)
# 28 déc 2026 (Jeremy) : pastille JDJWeb ; au survol (ou au clavier), un panneau montre toutes les applis et tous les sites.
J = HOST + PRE   # adresse de base des sites JDJWeb
APPS_B = [('cvlibre', 'CVLibre'), ('quioffreaqui', 'Qui offre à qui'), ('qrcodepanda', 'QR Code Panda'), ('jetboxmail', 'Jetbox Mail'), ('dailyblocks', 'Daily Blocks')]
SITES_B = [('CVLibre', 'https://cvlibre.com/', 'cvlibre'), ('Qui offre à qui', 'https://qui-offre-a-qui.fr/', 'qoaq'),
           ('PDF Démarches', J + '/pdfdemarches/', 'demarches'), ('QR Code Panda', J + '/qrcodepanda/', 'qr'),
           ('NoteCork', J + '/notecork/', 'notecork'), ('Jetbox Mail', J + '/jetboxmail/', 'jetbox'),
           ('Hoplien', J + '/hoplien/', 'hoplien'), ('SurfSwap', J + '/surfswap/', 'surfswap'), ('CleanTab', J + '/cleantab/', 'cleantab'),
           ('Les oiseaux du jardin', J + '/lesoiseauxdujardin/', 'oiseaux'), ('Ma liste bébé', J + '/malistebebe/', 'bebe'),
           ('Ma liste mariage', J + '/malistemariage/', 'mariage'), ('Vieillir chez soi', J + '/vieillirchezsoi/', 'vieillir')]
CSS_B = ('<style>.jdj-badge{position:relative;display:flex;justify-content:center;padding:22px 16px 18px;font:400 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif}'
 '.jdj-badge *{box-sizing:border-box}'
 '.jdj-pill{display:inline-flex;align-items:center;gap:8px;background:#14161B;color:#fff!important;text-decoration:none!important;font:700 13px/1 system-ui,-apple-system,sans-serif;padding:9px 14px 9px 10px;border-radius:999px;box-shadow:0 4px 14px rgba(20,22,27,.18)}'
 '.jdj-pill b{display:grid;place-items:center;width:20px;height:20px;border-radius:6px;background:#2F5BEA;font-size:11px;color:#fff}'
 '.jdj-pop{position:absolute;left:50%;bottom:calc(100% - 14px);transform:translate(-50%,6px);width:min(600px,94vw);max-height:70vh;overflow:auto;background:#fff;color:#14161B;border:1px solid #E4E7EE;border-radius:18px;box-shadow:0 18px 50px rgba(20,22,27,.22);padding:16px 16px 12px;opacity:0;visibility:hidden;transition:opacity .15s,transform .15s,visibility .15s;z-index:2147483000;text-align:left}'
 '.jdj-badge:hover .jdj-pop,.jdj-badge:focus-within .jdj-pop{opacity:1;visibility:visible;transform:translate(-50%,0)}'
 '.jdj-pop h3{margin:0 0 8px;font:700 12.5px/1.2 system-ui,-apple-system,sans-serif;color:#5B6170;letter-spacing:0}'
 '.jdj-g{display:grid;gap:4px;margin:0 0 12px;padding:0;list-style:none}.jdj-ga{grid-template-columns:repeat(5,1fr)}.jdj-gs{grid-template-columns:repeat(3,1fr)}'
 '.jdj-g a{display:flex;align-items:center;gap:8px;padding:6px;border-radius:10px;color:#14161B!important;text-decoration:none!important;font:600 13px/1.2 system-ui,-apple-system,sans-serif}'
 '.jdj-g a:hover,.jdj-g a:focus{background:#F1F3F8}.jdj-ga a{flex-direction:column;text-align:center;font-size:12px}'
 '.jdj-g img{width:28px;height:28px;border-radius:8px;flex:none;margin:0;border:0}.jdj-ga img{width:44px;height:44px;border-radius:11px}'
 '.jdj-all{display:block;text-align:center;font:700 13px/1 system-ui,-apple-system,sans-serif;color:#2F5BEA!important;text-decoration:none!important;padding:6px}'
 '@media (max-width:520px){.jdj-ga{grid-template-columns:repeat(3,1fr)}.jdj-gs{grid-template-columns:repeat(2,1fr)}}'
 '@media (prefers-reduced-motion:reduce){.jdj-pop{transition:none}}</style>')
def badge(en=False):
    tx = ('Applis iPhone et iPad', 'Sites', 'Tout voir sur JDJWeb', 'JDJWeb : toutes nos applis et nos sites', '/', '/apps/') if not en else \
         ('iPhone and iPad apps', 'Websites', 'See everything on JDJWeb', 'JDJWeb: all our apps and websites', '/en/', '/apps/en/')
    apps = ''.join('<li><a href="%s%s%s/"><img src="%s/apps/%s/icon-96.png" alt="" loading="lazy" width="44" height="44">%s</a></li>' % (GH, tx[5], s, GH, s, n) for s, n in APPS_B)
    sites = ''.join('<li><a href="%s"><img src="%s/jdjweb/logos/%s.png" alt="" loading="lazy" width="28" height="28">%s</a></li>' % (u, GH, l, n) for n, u, l in SITES_B)
    return ('<div class="jdj-badge">' + CSS_B +
            '<a class="jdj-pill" href="%s%s" title="%s"><b>J</b>JDJ<span style="color:#8FA8FF;margin-left:-6px">Web</span></a>' % (J, tx[4], tx[3]) +
            '<div class="jdj-pop"><h3>%s</h3><ul class="jdj-g jdj-ga">%s</ul><h3>%s</h3><ul class="jdj-g jdj-gs">%s</ul><a class="jdj-all" href="%s%s">%s</a></div>' % (tx[0], apps, tx[1], sites, J, tx[4], tx[2]) +
            '<!--/jdj-badge--></div>')
BADGE = badge()
BADGE_EN = badge(True)
def place(t, badge=BADGE):
    # 28 déc 2026 (Jeremy : « trop bas ») : la pastille va juste au-dessus du pied de page, sinon avant </body>
    t = re.sub(r'<div class="jdj-badge".*?<!--/jdj-badge--></div>', '', t, flags=re.S)
    t = re.sub(r'<div class="jdj-badge"[^>]*><a [^>]*>.*?</a></div>', '', t, flags=re.S)   # ancienne pastille simple
    i = t.rfind('<footer')
    if i < 0: i = t.rfind('</body>')
    if i < 0: return t
    return t[:i] + badge + t[i:]
def add_badge(root, badge=BADGE):
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        t = open(f, encoding='utf-8').read()
        if '</body>' not in t: continue
        open(f, 'w', encoding='utf-8').write(place(t, badge))
def pastille(root):
    # 28 déc 2026 (Jeremy) : pastille JDJWeb sur les sites qui gardent leur domaine (CVLibre, Qui offre à qui, Hoplien).
    # Seulement sur les pages qui ont un pied de page (pas les renvois ni les outils plein écran), langue d'après <html lang>.
    n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        if os.path.basename(f) == '404.html' or '/.git/' in f: continue
        t = open(f, encoding='utf-8').read()
        if '<footer' not in t: continue
        m = re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', t)
        b = BADGE if (m.group(1).lower().startswith('fr') if m else True) else BADGE_EN
        t2 = place(t, b)
        if t2 != t: open(f, 'w', encoding='utf-8').write(t2); n += 1
    print(n, 'pages avec la pastille')
def build():
    top = os.getcwd()
    for slug, (dom, var, src) in SITES.items():
        tmp = tempfile.mkdtemp()
        kind, p = src.split(':', 1)
        if kind == 'work':
            s = os.path.join(top, p)
            shutil.copytree(os.path.join(s, 'src'), os.path.join(tmp, 'src'))
            for x in ('assets', 'og'):
                if os.path.isdir(os.path.join(s, x)): shutil.copytree(os.path.join(s, x), os.path.join(tmp, x))
            for x in ('sujets.md', 'tops.md', 'especes.md'):
                if os.path.exists(os.path.join(s, x)): shutil.copy(os.path.join(s, x), tmp)
            if slug == 'vieillirchezsoi':  # images et og gardées dans l'ancien dossier du site
                os.makedirs(os.path.join(tmp, 'docs'), exist_ok=True)
                for x in ('assets', 'og'):
                    if os.path.isdir(os.path.join(top, 'vieillirchezsoi', x)): shutil.copytree(os.path.join(top, 'vieillirchezsoi', x), os.path.join(tmp, 'docs', x))
        else:
            subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/jeremstyke/' + p, tmp + '/r'], check=True)
            shutil.copytree(os.path.join(tmp, 'r', 'src'), os.path.join(tmp, 'src'))
            if os.path.isdir(os.path.join(tmp, 'r', 'docs', 'assets')):
                os.makedirs(os.path.join(tmp, 'docs'), exist_ok=True)
                shutil.copytree(os.path.join(tmp, 'r', 'docs', 'assets'), os.path.join(tmp, 'docs', 'assets'))
            for x in os.listdir(os.path.join(tmp, 'r')):
                if x.endswith('.md') or x.endswith('.json'): shutil.copy(os.path.join(tmp, 'r', x), tmp)
        env = dict(os.environ, **{var: NEWROOT + slug})
        subprocess.run([sys.executable, 'src/build.py'], cwd=tmp, env=env, check=True)
        out = os.path.join(top, OUT, slug)
        if os.path.isdir(out): shutil.rmtree(out)
        shutil.copytree(os.path.join(tmp, 'docs'), out, ignore=shutil.ignore_patterns('CNAME', '.nojekyll', '__pycache__'))
        fix_links(out)
        fix_root(out, slug)
        add_badge(out)
        print(slug, 'ok', len(glob.glob(os.path.join(out, '**', 'index.html'), recursive=True)), 'pages')
        shutil.rmtree(tmp, ignore_errors=True)
def redirect(root, slug):
    new = NEWROOT + slug + '/'; n = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        rel = os.path.relpath(f, root).replace(os.sep, '/')
        rel = rel[:-len('index.html')] if rel.endswith('index.html') else rel
        url = new + rel
        open(f, 'w', encoding='utf-8').write(
            '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Le site a déménagé</title>'
            '<link rel="canonical" href="%s"><meta http-equiv="refresh" content="0; url=%s">'
            '<script>location.replace(%r+location.search+location.hash)</script></head>'
            '<body><p>Le site a déménagé : <a href="%s">%s</a></p></body></html>' % (url, url, url, url, url))
        n += 1
    sm = os.path.join(root, 'sitemap.xml')
    if os.path.exists(sm): os.remove(sm)
    print(n, 'pages renvoyées vers', new)
if __name__ == '__main__':
    if sys.argv[1] == 'build': build()
    elif sys.argv[1] == 'pastille': pastille(sys.argv[2])
    elif sys.argv[1] == 'badge_en': add_badge(sys.argv[2], BADGE_EN)
    else: redirect(sys.argv[2], sys.argv[3])
