# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : articles sur tous les mini-sites de JDJWeb) : guides de Meme Coin Tycoon,
# jdjweb.app/memecointycoon/guides/ (EN) et /memecointycoon/fr/guides/ (FR). Données : mct-src/guides.json.
# Chaque article : JSON-LD Article (datePublished) et FAQPage, og:image (couverture), hreflang, lien vers le jeu.
# Appelé par mct.build() ; ajoute aussi le bloc « Derniers guides » sur l'accueil du mini-site et son sitemap.
import os, json, html, re, subprocess

ICI = os.path.dirname(os.path.abspath(__file__))
TW = '/home/claude/scratch/tw/node_modules/@twemoji/svg'
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
L = {'en': dict(guides='Guides', all='All guides', latest='Latest guides', read='min read', upd='Updated', play='Play in Telegram',
                cta_h='Practice with virtual cash', cta_p='Free, inside Telegram. Virtual money only: nothing to deposit, nothing to withdraw.',
                faq='Frequently asked questions', list_t='Meme Coin Tycoon guides: memecoins and virtual trading',
                list_d='Guides to understand memecoins and practice trading with virtual cash in Meme Coin Tycoon, the free Telegram game.'),
     'fr': dict(guides='Guides', all='Tous les guides', latest='Derniers guides', read='min de lecture', upd='Mis à jour le', play='Jouer dans Telegram',
                cta_h="S'entraîner avec de l'argent virtuel", cta_p="Gratuit, dans Telegram. Argent virtuel uniquement : rien à déposer, rien à retirer.",
                faq='Questions fréquentes', list_t='Guides Meme Coin Tycoon : memecoins et trading virtuel',
                list_d="Des guides pour comprendre les memecoins et s'entraîner au trading avec de l'argent virtuel dans Meme Coin Tycoon, le jeu Telegram gratuit.")}
CSS_G = """
.art{max-width:760px;margin:0 auto;padding:10px 0 60px}.art h1{font-size:clamp(34px,5vw,52px);margin:10px 0 14px}
.art .meta{color:var(--mute);font-size:14px;margin:0 0 20px}.art .cov{border-radius:22px;margin:0 0 26px;border:1px solid var(--line)}
.art h2{font-size:clamp(24px,3vw,30px);margin:38px 0 12px}.art h3{font-size:20px;margin:24px 0 8px}
.art p,.art li{color:#e9e0fb;font-size:17.5px;line-height:1.7}.art ul{padding-left:22px}.art li{margin:6px 0}
.art a{color:var(--gold)}.art strong{color:#fff}
.box{background:var(--plum);border:1px solid var(--line);border-radius:22px;padding:22px;margin:34px 0}
.box h2{margin:0 0 6px;font-size:24px}.box p{margin:0 0 14px;color:var(--mute)}
.faqg details{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:10px 0}
.faqg summary{font-weight:700;cursor:pointer}.faqg p{margin:8px 0 0}
.gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;list-style:none;padding:0;margin:20px 0}
.gl a{display:block;text-decoration:none;background:var(--plum);border:1px solid var(--line);border-radius:20px;overflow:hidden;height:100%}
.gl a:hover{border-color:var(--gold)}.gl img{aspect-ratio:1200/630;object-fit:cover;width:100%}
.gl b{display:block;padding:14px 16px 4px;font-size:18px;line-height:1.25}.gl span{display:block;padding:0 16px 16px;color:var(--mute);font-size:14.5px}
"""


def _date(d, lang):
    y, m, j = d.split('-')
    return ('%d %s %s' % (int(j), MOIS[int(m) - 1], y)) if lang == 'fr' else ('%s %d, %s' % (MONTHS[int(m) - 1], int(j), y))


def _mots(h):
    return len(re.sub(r'<[^>]+>', ' ', h).split())


def couverture(dest, slug, titre):
    """Couverture 1200x630 dans le style du jeu (Twemoji, CC BY 4.0)."""
    out = os.path.join(dest, slug + '.png')
    if os.path.exists(out):
        return
    def emo(cp, x, y, s):
        p = os.path.join(TW, cp + '.svg')
        if not os.path.exists(p): return ''
        svg = open(p).read()
        inner = re.sub(r'^<svg[^>]*>|</svg>\s*$', '', svg.strip())
        return '<g transform="translate(%d %d) scale(%.3f)">%s</g>' % (x, y, s / 36.0, inner)
    mots, lignes, cur = titre.split(), [], ''
    for w in mots:
        if len(cur + " " + w) > 20 and cur: lignes.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    lignes.append(cur)
    txt = ''.join('<tspan x="70" y="%d">%s</tspan>' % (240 + i * 72, html.escape(l)) for i, l in enumerate(lignes[:3]))
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx="80%%" cy="0%%" r="110%%">'
           '<stop offset="0" stop-color="#5c1cb0"/><stop offset=".6" stop-color="#170533"/></radialGradient></defs>'
           '<rect width="1200" height="630" fill="url(#g)"/>'
           '<text x="70" y="130" font-family="Bricolage Grotesque,Nunito,sans-serif" font-weight="800" font-size="34" fill="#ffd43b">MEME COIN TYCOON</text>'
           '<text font-family="Bricolage Grotesque,Fredoka,sans-serif" font-weight="800" font-size="62" fill="#f7f1ff">%s</text>'
           '%s%s%s</svg>') % (txt, emo('1fa99', 830, 150, 260), emo('1f4c8', 760, 380, 150), emo('1f680', 1010, 60, 120))
    tmp = out + '.svg'
    open(tmp, 'w').write(svg)
    subprocess.run(['rsvg-convert', tmp, '-o', out], check=True)
    os.remove(tmp)


def articles():
    return json.load(open(os.path.join(ICI, 'mct-src', 'guides.json'), encoding='utf-8'))


def build(base, P, URL, HOST, CSS, TG, play, tete_pied):
    """base : dossier de sortie du mini-site ; tete_pied(lang, title, desc, canon, alts, og, extra_head) -> (haut, bas)."""
    e = html.escape
    lot = sorted(articles(), key=lambda a: a['date'], reverse=True)
    # couvertures faites en local (Twemoji + rsvg-convert) et gardées dans mct-src/guides-img, recopiées au build
    src_img = os.path.join(ICI, 'mct-src', 'guides-img'); os.makedirs(src_img, exist_ok=True)
    for a in lot:
        if os.path.isdir(TW): couverture(src_img, a['en']['slug'], a['en']['h1'])
    img_dir = os.path.join(base, 'guides', 'img')
    import shutil; shutil.copytree(src_img, img_dir, dirs_exist_ok=True)
    urls = []
    for lang in ('en', 'fr'):
        t = L[lang]; pre = '' if lang == 'en' else 'fr/'
        cartes = []
        for a in lot:
            x = a[lang]; oth = a['fr' if lang == 'en' else 'en']
            canon = '%s/%sguides/%s/' % (URL, pre, x['slug'])
            alts = {lang: canon, ('fr' if lang == 'en' else 'en'): '%s/%sguides/%s/' % (URL, '' if lang == 'fr' else 'fr/', oth['slug'])}
            og = '%s/guides/img/%s.png' % (URL, a['en']['slug'])
            faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(r)) for q, r in x['faq'])
            ld = [{'@context': 'https://schema.org', '@type': 'Article', 'headline': x['h1'], 'description': x['desc'], 'image': og,
                   'datePublished': a['date'], 'dateModified': a['date'], 'inLanguage': lang, 'mainEntityOfPage': canon,
                   'publisher': {'@type': 'Organization', 'name': 'JDJWeb', 'url': HOST + '/'}},
                  {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for q, r in x['faq']]}]
            extra = ''.join('<script type="application/ld+json">%s</script>' % json.dumps(j, ensure_ascii=False).replace('<', '\\u003c') for j in ld)
            haut, bas = tete_pied(lang, x['title'], x['desc'], canon, alts, og, extra)
            lien = play('src_guide_' + x['slug'][:20].replace('-', '_'))
            corps = ('<article class="art"><p class="meta"><a href="%s/%sguides/">%s</a> · %s %s · %d %s</p><h1>%s</h1>'
                     '<img class="cov" src="%s" alt="%s" width="1200" height="630">%s'
                     '<div class="box"><h2>%s</h2><p>%s</p><a class="btn" href="%s">%s%s</a></div>'
                     '<section class="faqg"><h2>%s</h2>%s</section></article>') % (
                P, pre, t['guides'], t['upd'], _date(a['date'], lang), max(3, round(_mots(x['body']) / 220)), t['read'], e(x['h1']),
                og, e(x['h1']), x['body'], e(t['cta_h']), e(t['cta_p']), lien, TG, e(t['play']), e(t['faq']), faq)
            d = os.path.join(base, pre, 'guides', x['slug']); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(haut + corps + bas)
            urls.append(canon)
            cartes.append('<li><a href="%s/%sguides/%s/"><img src="%s/guides/img/%s.png" alt="" width="1200" height="630" loading="lazy"><b>%s</b><span>%s</span></a></li>' % (
                P, pre, x['slug'], P, a['en']['slug'], e(x['h1']), e(x['lead'])))
        canon = '%s/%sguides/' % (URL, pre)
        haut, bas = tete_pied(lang, t['list_t'], t['list_d'], canon, {'en': URL + '/guides/', 'fr': URL + '/fr/guides/'}, URL + '/a/icon.png', '')
        d = os.path.join(base, pre, 'guides'); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(
            haut + '<main class="art" style="max-width:1060px"><h1>%s</h1><p class="meta">%s</p><ul class="gl">%s</ul></main>' % (e(t['all']), e(t['list_d']), ''.join(cartes)) + bas)
        urls.append(canon)
        # bloc « Derniers guides » sur l'accueil du mini-site (3 derniers, avant la FAQ)
        acc = os.path.join(base, pre, 'index.html')
        if os.path.exists(acc):
            h = open(acc, encoding='utf-8').read()
            bloc = ('<section class="s" id="guides"><h2>%s</h2><ul class="gl">%s</ul><p><a href="%s/%sguides/" style="color:var(--gold);font-weight:700">%s</a></p></section>'
                    % (e(t['latest']), ''.join(cartes[:3]), P, pre, e(t['all'])))
            i = h.rfind('<section class="s"><h2>')   # la FAQ est la dernière section .s
            if i > 0 and 'id="guides"' not in h:
                h = h[:i] + bloc + h[i:]
                open(acc, 'w', encoding='utf-8').write(h)
    urls += [URL + '/', URL + '/fr/']
    open(os.path.join(base, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join('<url><loc>%s</loc></url>\n' % u for u in urls) + '</urlset>\n')
    return urls
