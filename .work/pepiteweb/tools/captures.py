# Captures d'écran des sites de l'annuaire, faites par GitHub Actions :
# pepiteweb/img/captures/<slug>.webp et .jpg (ordinateur 1280x800) et <slug>-m.webp (mobile).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))
from donnees import SITES
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'pepiteweb', 'img', 'captures'); os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for s in SITES:
        for suf, vp, dsf in (('', {'width': 1280, 'height': 800}, 1), ('-m', {'width': 390, 'height': 760}, 2)):
            pg = b.new_page(viewport=vp, device_scale_factor=dsf)
            try:
                pg.goto(s['url'] + '/?moi=1', wait_until='networkidle', timeout=45000); pg.wait_for_timeout(1500)
                png = os.path.join(OUT, s['slug'] + suf + '.png'); pg.screenshot(path=png)
                im = Image.open(png).convert('RGB')
                if suf: im = im.resize((390, 760), Image.LANCZOS)
                im.save(png[:-4] + '.webp', 'WEBP', quality=80); im.save(png[:-4] + '.jpg', 'JPEG', quality=82); os.remove(png)
                print('ok', s['slug'], suf)
            except Exception as e:
                print('ECHEC', s['slug'], suf, e)
            pg.close()
    b.close()
