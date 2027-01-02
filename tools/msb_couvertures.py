# Couvertures illustrées des guides Mon suivi bébé (2 janv. 2027). Illustrations Twemoji (CC BY 4.0).
# Usage : python3 tools/msb_couvertures.py <dossier node_modules/@twemoji/svg>
import json, os, re, subprocess, sys, random
TW = sys.argv[1]
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, '..', '.work', 'bebe-app', 'src', 'lib', 'guides.json')
OUT = os.path.join(ICI, '..', '.work', 'jdjweb', 'monsuivibebe-src', 'guides')
os.makedirs(OUT, exist_ok=True)
FONDS = [('#FFE1D2', '#FFC9B0'), ('#D3F0E6', '#B5E6D4'), ('#E6E1FF', '#CFC6FF'), ('#D9EEFF', '#BEDFFF'), ('#FFE0EA', '#FFC4D6'), ('#FFF1C9', '#FFE39A')]
DECOR = {
 'sommeil-en-securite': ['🌙', '⭐', '🧸', '☁️'], 'combien-de-biberons': ['🍼', '💧', '⏰', '💜'], 'fievre-quand-consulter': ['🌡️', '🩺', '💧', '📞'],
 'coliques-pleurs': ['🤱', '💕', '🎶', '🌙'], 'diversification': ['🥕', '🍎', '🥄', '🥦'], 'poids-premiers-jours': ['⚖️', '📈', '👶', '💜'],
 'vaccins-bebe': ['💉', '🩺', '📘', '⭐'], 'poussees-dentaires': ['🦷', '🧊', '😊', '✨'], 'bain-de-bebe': ['🛁', '🫧', '🦆', '🧴'],
 'preparer-rendez-vous-pediatre': ['🩺', '📄', '📱', '👶'],
}
MOIS = [['👶', '🍼', '💤', '💕'], ['😊', '💉', '🎶', '✨'], ['🙌', '👀', '🧸', '⭐'], ['😄', '🧸', '🥕', '🎈'], ['🔄', '🥄', '🍐', '✨'], ['🪑', '🦷', '📚', '🎨'],
        ['🧸', '👋', '🥣', '⭐'], ['🐛', '🚪', '🥦', '🎈'], ['🐾', '🤏', '🗣️', '🍌'], ['🧍', '👏', '🍝', '🌟'], ['🚶', '👉', '🥘', '💫'], ['🎂', '👣', '🎉', '🎈']]
def code(e):
    cps = [f'{ord(c):x}' for c in e]
    for cand in ['-'.join(cps), '-'.join(c for c in cps if c != 'fe0f')]:
        if os.path.exists(os.path.join(TW, cand + '.svg')): return cand
    raise SystemExit('emoji introuvable ' + e)
def inner(e):
    t = open(os.path.join(TW, code(e) + '.svg')).read()
    return re.sub(r'^.*?<svg[^>]*>|</svg>\s*$', '', t, flags=re.S)
def couv(gid, emos, i):
    a, b = FONDS[i % len(FONDS)]
    r = random.Random(gid)
    nuages = ''.join('<g opacity=".55" transform="translate(%d %d) scale(%.2f)"><path d="M14 40h32a11 11 0 0 0 1-22 14 14 0 0 0-27-3A11 11 0 0 0 14 40z" fill="#fff"/></g>' % (x, y, s)
                     for x, y, s in [(r.randint(40, 300), r.randint(30, 160), 2.4), (r.randint(700, 1000), r.randint(380, 470), 2.0), (r.randint(880, 1060), r.randint(40, 120), 1.6)])
    points = ''.join('<circle cx="%d" cy="%d" r="%d" fill="#fff" opacity=".7"/>' % (r.randint(0, 1200), r.randint(0, 630), r.randint(3, 7)) for _ in range(14))
    grand = '<g transform="translate(384 95) scale(12)">%s</g>' % inner(emos[0])
    petits = ''.join('<g transform="translate(%d %d) rotate(%d 18 18) scale(%.1f)">%s</g>' % (x, y, rot, s, inner(e)) for (x, y, rot, s), e in zip([(170, 330, -12, 4.2), (930, 190, 10, 4.6), (820, 470, -8, 3.2)], emos[1:4]))
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><radialGradient id="g" cx="50%%" cy="45%%" r="70%%"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient></defs>'
           '<rect width="1200" height="630" fill="url(#g)"/>%s%s<circle cx="600" cy="311" r="235" fill="#fff" opacity=".55"/>%s%s</svg>') % (a, b, points, nuages, grand, petits)
    p = os.path.join('/tmp', gid + '.svg'); open(p, 'w').write(svg)
    png = p[:-4] + '.png'
    subprocess.run(['rsvg-convert', '-w', '1200', '-h', '630', p, '-o', png], check=True)
    from PIL import Image
    Image.open(png).convert('RGB').save(os.path.join(OUT, gid + '.webp'), 'WEBP', quality=84)
    Image.open(png).convert('RGB').resize((600, 315), Image.LANCZOS).save(os.path.join(OUT, gid + '-p.webp'), 'WEBP', quality=84)
lot = json.load(open(SRC, encoding='utf-8'))
for i, g in enumerate(lot['guides']):
    emos = MOIS[g['mois'] - 1] if g.get('mois') else DECOR.get(g['id'], [g['emoji'], '⭐', '💜', '☁️'])
    couv(g['id'], emos, i)
print(len(lot['guides']), 'couvertures')
