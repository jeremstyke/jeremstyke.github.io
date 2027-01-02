# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « pour le site, tu dois faire des super belles images de partage pour toutes les pages »).
# Fabrique les images de partage (1200 x 630) du site de Tibou : suivi bébé dans monsuivibebe-src/og/ (à lancer en local, Playwright).
# msb.py les copie et les relie à chaque page (og:image, twitter:card).
import html as H, json, os, sys
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, 'monsuivibebe-src'); OUT = os.path.join(SRC, 'og'); os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, ICI)
from msb_accueil import NUAGE
import base64
U = lambda p: 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()   # données intégrées : set_content ne lit pas les fichiers locaux
FOND = [('#FFE3D3', '#C4501F'), ('#D6F2E6', '#1D7A60'), ('#E6E1FF', '#5B4BDB'), ('#DCEBFF', '#2D6FC0'), ('#FFE0EA', '#B8325A'), ('#FFF1C9', '#8A6400')]

BASE = '''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fredoka;src:url(%(f_fredoka)s)}
@font-face{font-family:Nunito;font-weight:600;src:url(%(f_n6)s)}
@font-face{font-family:Nunito;font-weight:800;src:url(%(f_n8)s)}
*{box-sizing:border-box;margin:0}html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:Nunito,sans-serif;color:#23214A;position:relative;background:%(fond)s}
.txt{position:absolute;left:64px;top:56px;width:%(lt)spx;bottom:56px;display:flex;flex-direction:column}
.marque{display:flex;align-items:center;gap:12px;font:600 26px Fredoka,sans-serif;color:#23214A}.marque svg{width:58px;height:44px}
h1{font:600 %(taille)spx/1.08 Fredoka,sans-serif;letter-spacing:-.5px;margin-top:34px}h1 em{font-style:normal;color:#5B4BDB}
.sous{font-size:25px;line-height:1.35;color:#55547A;margin-top:18px;font-weight:600}
.puces{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto}.puces span{background:#fff;border-radius:999px;padding:10px 18px;font-weight:800;font-size:19px;box-shadow:0 4px 14px rgba(35,33,74,.08)}
.puces span.v{background:#5B4BDB;color:#fff}
.url{position:absolute;right:56px;bottom:38px;font-weight:800;font-size:20px;color:#55547A}
.pill{display:inline-block;align-self:flex-start;border-radius:999px;padding:8px 16px;font-weight:800;font-size:18px;margin-top:30px}
.tel{position:absolute;width:300px;height:650px;border-radius:52px;background:#1B1A2E;padding:11px;box-shadow:0 30px 60px rgba(35,33,74,.28)}
.tel img{width:100%%;height:100%%;object-fit:cover;object-position:top;border-radius:42px;display:block}
.rond{position:absolute;border-radius:50%%;opacity:.55}
</style></head><body>%(corps)s</body></html>'''

def rendre(pg, nom, corps, fond='linear-gradient(135deg,#EEF4FF 0%,#E6E1FF 100%)', lt=600, taille=60):
    pg.set_content(BASE % {'fond': fond, 'corps': corps, 'lt': lt, 'taille': taille, **POLICES}, wait_until='load')
    pg.evaluate('document.fonts.ready')
    pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(OUT, nom + '.jpg'), type='jpeg', quality=86)

POLICE = lambda f: 'data:font/ttf;base64,' + base64.b64encode(open('/root/.fonts/' + f, 'rb').read()).decode()
POLICES = {'f_fredoka': POLICE('fredoka-latin-600-normal.ttf'), 'f_n6': POLICE('nunito-latin-600-normal.ttf'), 'f_n8': POLICE('nunito-latin-800-normal.ttf')}

def marque(): return '<div class="marque">%sTibou : suivi bébé</div>' % NUAGE
def tel(img, x, y, rot): return '<div class="tel" style="left:%dpx;top:%dpx;transform:rotate(%sdeg)"><img src="%s"></div>' % (x, y, rot, U(os.path.join(SRC, 'og-src', img + '.webp')))
def deco(c1='#FFD9C7', c2='#CFE8FF'): return '<div class="rond" style="width:420px;height:420px;background:%s;right:-90px;top:-120px"></div><div class="rond" style="width:300px;height:300px;background:%s;right:360px;bottom:-170px"></div>' % (c1, c2)

def main():
    lot = json.load(open(os.path.join(ICI, '..', 'bebe-app', 'src', 'lib', 'guides.json'), encoding='utf-8'))['guides']
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
        # accueil
        rendre(pg, 'accueil', deco() + '<div class="txt">' + marque() + '<h1>Suivre son bébé ne devrait <em>jamais</em> être payant.</h1><div class="sous">Biberons, couches, dodos et santé en un geste, partagés en direct à deux.</div><div class="puces"><span>Gratuit</span><span>À deux en direct</span><span class="v">Android dès maintenant</span></div></div>' + tel('nuit', 900, 60, 7) + tel('accueil', 700, 40, -5), lt=560)
        # invitation
        rendre(pg, 'invitation', deco('#FFE0EA', '#D6F2E6') + '<div class="txt">' + marque() + '<h1>Tu es invité à suivre bébé 🍼</h1><div class="sous">Biberons, couches et dodos partagés en direct, dans l\'appli gratuite.</div><div class="puces"><span>Sans compte obligatoire</span><span class="v">Rejoindre le suivi</span></div></div>' + tel('accueil', 800, 50, -4), lt=600)
        # succès
        med = ''.join('<div style="position:absolute;left:%dpx;top:%dpx;width:150px;height:150px;border-radius:50%%;background:#fff;display:grid;place-items:center;font-size:76px;box-shadow:0 14px 30px rgba(35,33,74,.14);transform:rotate(%ddeg)">%s</div>' % (x, y, r, e) for x, y, r, e in [(760, 90, -8, '🏅'), (950, 170, 6, '🌙'), (800, 300, 4, '🍼'), (990, 380, -6, '💯')])
        rendre(pg, 'succes', deco('#FFF1C9', '#E6E1FF') + '<div class="txt">' + marque() + '<h1>Un nouveau succès pour bébé !</h1><div class="sous">Ses premières fois et ses petites victoires, gardées à vie et partagées en famille.</div><div class="puces"><span>Gratuit</span><span class="v">Découvrir l\'appli</span></div></div>' + med, lt=620)
        # guides (liste)
        couv = ''.join('<img src="%s" style="position:absolute;left:%dpx;top:%dpx;width:330px;border-radius:22px;box-shadow:0 18px 40px rgba(35,33,74,.2);transform:rotate(%ddeg)">' % (U(os.path.join(SRC, 'guides', g + '.webp')), x, y, r) for g, x, y, r in [('mois-1', 700, 50, -6), ('sommeil-en-securite', 840, 210, 5), ('mois-4', 660, 360, 3)])
        rendre(pg, 'guides', deco('#D6F2E6', '#FFE3D3') + '<div class="txt">' + marque() + '<h1>Les guides des jeunes parents</h1><div class="sous">Un guide pour chaque mois de bébé : sommeil, biberons, fièvre, vaccins, diversification.</div><div class="puces"><span>%d guides</span><span>Gratuit</span></div></div>' % len(lot) + couv, lt=560)
        # confidentialité et assistance
        carte = lambda e, t, x, y: '<div style="position:absolute;left:%dpx;top:%dpx;background:#fff;border-radius:24px;padding:18px 22px;font-weight:800;font-size:22px;display:flex;gap:14px;align-items:center;box-shadow:0 14px 30px rgba(35,33,74,.12)"><span style="font-size:34px">%s</span>%s</div>' % (x, y, e, t)
        rendre(pg, 'confidentialite', deco('#DCEBFF', '#E6E1FF') + '<div class="txt">' + marque() + '<h1>Tes données restent dans ta famille</h1><div class="sous">Pas de revente, photos privées, serveur en Europe. Tu peux tout supprimer quand tu veux.</div></div>' + carte('🔒', 'Photos privées', 730, 120) + carte('🇪🇺', 'Serveur en Europe', 790, 250) + carte('🗑️', 'Tout supprimer en 1 geste', 700, 380), lt=600)
        rendre(pg, 'assistance', deco('#FFE3D3', '#D6F2E6') + '<div class="txt">' + marque() + '<h1>Une question ? On t\'aide.</h1><div class="sous">Inviter l\'autre parent, changer de téléphone, retrouver ses photos : les réponses simples.</div></div>' + carte('👨‍👩‍👧', 'Inviter l\'autre parent', 720, 120) + carte('📱', 'Changer de téléphone', 780, 250) + carte('💬', 'Nous écrire', 740, 380), lt=600)
        # un par guide
        for i, g in enumerate(lot):
            f, c = FOND[i % len(FOND)]
            img = os.path.join(SRC, 'guides', g['id'] + '.webp')
            pill = ('Guide du mois' if g.get('mois') else 'Guide pratique')
            corps = ('<div class="rond" style="width:380px;height:380px;background:#fff;right:-60px;top:-90px;opacity:.5"></div>'
                     '<img src="%s" style="position:absolute;right:46px;top:150px;width:560px;border-radius:28px;box-shadow:0 24px 50px rgba(35,33,74,.22);transform:rotate(3deg)">' % U(img) +
                     '<div class="txt">' + marque() + '<span class="pill" style="background:#fff;color:%s">%s %s</span><h1 style="margin-top:20px">%s</h1><div class="sous" style="display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">%s</div><div class="puces"><span>Gratuit</span><span class="v">tibou-app.com</span></div></div>' % (c, g['emoji'], pill, H.escape(g['titre']), H.escape(g['resume'])))
            taille = 56 if len(g['titre']) < 28 else 46
            rendre(pg, 'guide-' + g['id'], corps, fond=f, lt=520, taille=taille)
        # blog (2 janv. 2027)
        from msb_blog_data import ARTICLES
        rendre(pg, 'blog', deco('#FFE0EA', '#DCEBFF') + '<div class="txt">' + marque() + '<h1>Le blog des jeunes parents</h1><div class="sous">Comparatifs d\'applis de suivi bébé, allaitement, organisation à deux.</div><div class="puces"><span>Conseils simples</span><span class="v">tibou-app.com</span></div></div>'
               + ''.join('<div style="position:absolute;left:%dpx;top:%dpx;width:170px;height:170px;border-radius:44px;background:#fff;display:grid;place-items:center;font-size:90px;box-shadow:0 18px 36px rgba(35,33,74,.14);transform:rotate(%ddeg)">%s</div>' % (x, y, r, a['emoji']) for (x, y, r), a in zip([(720, 80, -6), (930, 150, 5), (760, 320, 4), (960, 380, -5)], ARTICLES)), lt=580)
        for i, a in enumerate(ARTICLES):
            f, c = FOND[(i + 2) % len(FOND)]
            corps = ('<div class="rond" style="width:420px;height:420px;background:#fff;right:-80px;top:-110px;opacity:.55"></div>'
                     '<div style="position:absolute;right:110px;top:150px;width:330px;height:330px;border-radius:90px;background:#fff;display:grid;place-items:center;font-size:190px;box-shadow:0 26px 50px rgba(35,33,74,.16);transform:rotate(4deg)">%s</div>' % a['emoji'] +
                     '<div class="txt">' + marque() + '<span class="pill" style="background:#fff;color:%s">%s</span><h1 style="margin-top:20px">%s</h1><div class="puces"><span>Blog</span><span class="v">tibou-app.com</span></div></div>' % (c, H.escape(a['tag']), H.escape(a['titre'])))
            rendre(pg, 'blog-' + a['id'], corps, fond=f, lt=600, taille=50 if len(a['titre']) < 60 else 44)
        b.close()
    print('images de partage :', len(os.listdir(OUT)))

if __name__ == '__main__':
    main()
