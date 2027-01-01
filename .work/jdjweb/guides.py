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
SITES_B = [('CVLibre', 'https://cvlibre.com/', 'cvlibre'), ('Qui offre à qui', 'https://qui-offre-a-qui.fr/', 'qoaq')]   # 29 déc 2026 : seuls outils web restants   # 29 déc 2026 : sites fermés retirés
# 1er janv. 2027 (Jeremy) : la pastille JDJWeb n'est plus qu'un joli lien vers jdjweb.app (plus de panneau au survol).
CSS_B = ('<style>.jdj-badge{display:flex;justify-content:center;padding:26px 16px 22px}'
 '.jdj-pill{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#14161B!important;text-decoration:none!important;'
 'font:500 13.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;padding:7px 16px 7px 7px;border-radius:999px;border:1px solid #E4E7EE;'
 'box-shadow:0 1px 2px rgba(20,22,27,.06),0 6px 18px rgba(47,91,234,.10);transition:transform .15s,box-shadow .15s}'
 '.jdj-pill:hover{transform:translateY(-1px);box-shadow:0 2px 4px rgba(20,22,27,.08),0 10px 24px rgba(47,91,234,.18)}'
 '.jdj-pill:focus-visible{outline:3px solid #8FA8FF;outline-offset:3px}'
 '.jdj-pill b{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#2F5BEA,#7B4DFF);color:#fff;font:800 13px/1 system-ui,-apple-system,sans-serif}'
 '.jdj-pill span{color:#5B6170}.jdj-pill strong{font-weight:800;color:#14161B;letter-spacing:-.01em}.jdj-pill strong i{font-style:normal;color:#2F5BEA}'
 '@media (prefers-reduced-motion:reduce){.jdj-pill{transition:none}}@media print{.jdj-badge{display:none}}</style>')
def badge(en=False):
    return ('<div class="jdj-badge">' + CSS_B + '<a class="jdj-pill" href="%s%s"><b>J</b><span>%s <strong>JDJ<i>Web</i></strong></span></a><!--/jdj-badge--></div>'
            % (HOST, '/en/' if en else '/', 'Made by' if en else 'Fait par'))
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
