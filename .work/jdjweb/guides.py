# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : les 4 guides d'achat déménagent sous jeremstyke.github.io/jdjweb/<slug>/.
# Usage : python3 guides.py build   -> construit les 4 sites dans jdjweb/<slug>/ (à lancer depuis la racine de jeremstyke.github.io)
#         python3 guides.py redirect DOCS_DIR SLUG -> remplace chaque page de DOCS_DIR par un renvoi vers la même page sur JDJWeb
import os, sys, shutil, subprocess, tempfile, glob
NEWROOT = 'https://jeremstyke.github.io/jdjweb/'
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
        t2 = re.sub(r'((?:href|src|action)=")/(?!/|jdjweb/)', r'\1/jdjweb/' + slug + '/', t)
        if t2 != t: open(f, 'w', encoding='utf-8').write(t2)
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
        out = os.path.join(top, 'jdjweb', slug)
        if os.path.isdir(out): shutil.rmtree(out)
        shutil.copytree(os.path.join(tmp, 'docs'), out, ignore=shutil.ignore_patterns('CNAME', '.nojekyll', '__pycache__'))
        fix_links(out)
        fix_root(out, slug)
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
    else: redirect(sys.argv[2], sys.argv[3])
