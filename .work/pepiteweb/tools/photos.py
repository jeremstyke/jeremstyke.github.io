# Télécharge les photos de tools/photos.txt depuis Openverse (CC0 / domaine public), 1600 px de large max,
# dans assets/photos/<slug>.jpg (+ <slug>.json : source, auteur, licence). Lancé par GitHub Actions.
import os, io, re, json, urllib.request, urllib.parse
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'pepiteweb', 'img', 'photos'); os.makedirs(OUT, exist_ok=True)
H = {'User-Agent': 'pepiteweb photos (contact juryjeremy@gmail.com)'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=60).read()
lignes = []
for l in open(os.path.join(ROOT, '.work', 'pepiteweb', 'tools', 'photos.txt'), encoding='utf-8'):
    l = l.strip()
    if not l or l.startswith('#'): continue
    p = [x.strip() for x in l.split('|')]
    lignes.append((p[0], p[1], int(p[2]) if len(p) > 2 and p[2] else 0))
utilises = set()
for f in os.listdir(OUT):
    if f.endswith('.json'):
        try: utilises.add(json.load(open(os.path.join(OUT, f)))['id'])
        except Exception: pass
rapport = []
for slug, q, rang in lignes:
    if q.startswith('='): continue
    meta_f = os.path.join(OUT, slug + '.json'); dest = os.path.join(OUT, slug + '.jpg')
    if os.path.exists(meta_f) and os.path.exists(dest):
        m = json.load(open(meta_f))
        if m.get('q') == q and m.get('rang') == rang and m.get('src') == 'rawpixel': continue
        utilises.discard(m.get('id'))
    try:
        u = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'license': 'cc0,pdm', 'source': 'rawpixel', 'aspect_ratio': 'wide', 'mature': 'false', 'page_size': 20})
        res = json.loads(get(u))['results']
        BAD = re.compile(r'png|sticker|vintage|illustration|drawing|print|museum|negative|postcard|engraving|poster|reagan|president', re.I)
        libres = [r for r in res if r['id'] not in utilises and not BAD.search(r.get('title') or '')]
        ok = False
        for r in libres[rang:]:
            try:
                im = Image.open(io.BytesIO(get(r['url']))).convert('RGB')
                if im.width < 1000: continue
                if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
                im.save(dest, 'JPEG', quality=82, optimize=True, progressive=True)
                p2 = im.resize((800, round(im.height * 800 / im.width)), Image.LANCZOS)
                p2.save(dest[:-4] + '-800.webp', 'WEBP', quality=78)
                im.save(dest[:-4] + '.webp', 'WEBP', quality=80)
                json.dump({'id': r['id'], 'q': q, 'rang': rang, 'titre': r.get('title'), 'auteur': r.get('creator'), 'licence': r.get('license'), 'source': r.get('foreign_landing_url'), 'w': im.width, 'h': im.height, 'src': 'rawpixel'}, open(meta_f, 'w'), ensure_ascii=False)
                utilises.add(r['id']); ok = True
                rapport.append(f'ok {slug} {r.get("title")} ({r.get("license")}) {im.width}x{im.height}')
                break
            except Exception as e:
                continue
        if not ok: rapport.append(f'ECHEC {slug} aucune photo utilisable pour « {q} »')
    except Exception as e:
        rapport.append(f'ECHEC {slug} {e}')
import shutil
for slug, q, rang in lignes:
    if q.startswith('='):
        src = os.path.join(OUT, q[1:].strip() + '.jpg')
        if os.path.exists(src):
            shutil.copyfile(src, os.path.join(OUT, slug + '.jpg'))
            json.dump({'id': 'copie', 'q': q, 'rang': rang}, open(os.path.join(OUT, slug + '.json'), 'w'))
            rapport.append(f'ok {slug} copie de {q[1:].strip()}')
        else: rapport.append(f'ECHEC {slug} : {q[1:].strip()} absente')
for f in os.listdir(OUT):
    if f.endswith('.id'): os.remove(os.path.join(OUT, f))
open(os.path.join(OUT, 'rapport.txt'), 'w').write('\n'.join(rapport) + '\n')
print('\n'.join(rapport))
