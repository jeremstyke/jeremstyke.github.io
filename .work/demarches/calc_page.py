"""Crée une page calculateur à partir de calculateurs/preavis-logement (gabarit à jour : pub, cookies, pied de page).
Usage : python3 calc_page.py page.json  (clés : slug, calc, crumb, title, desc, h1, lead, content, faq [[q,r]], voir [[href,titre,texte]], liens [[href,texte]])"""
import json, re, sys, html, os
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
B = 'https://pdfdemarches.fr'
def build(p):
    s = open(SITE + '/calculateurs/preavis-logement/index.html').read()
    url = B + '/calculateurs/' + p['slug'] + '/'
    e = lambda t: html.escape(t, quote=True)
    s = re.sub(r'<title>.*?</title>', '<title>' + html.escape(p['title'], quote=False) + '</title>', s)
    for k in ['name="description"', 'property="og:description"']:
        s = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + e(p['desc']), s)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(p['title']), s)
    s = re.sub(r'(<meta property="og:image:alt" content=")[^"]*', lambda m: m.group(1) + e(p['crumb']), s)
    s = s.replace(B + '/calculateurs/preavis-logement/', url).replace('og/calculateurs-preavis-logement.png', 'og/calculateurs-' + p['slug'] + '.png')
    g = [{"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": B + "/"}, {"@type": "ListItem", "position": 2, "name": "Calculateurs", "item": B + "/calculateurs/"}, {"@type": "ListItem", "position": 3, "name": p['crumb'], "item": url}]},
         {"@type": "WebApplication", "name": p['h1'], "url": url, "applicationCategory": "UtilitiesApplication", "operatingSystem": "Tous", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}, "inLanguage": "fr"},
         {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', r)}} for q, r in p['faq']]}]
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False) + '</script>', s, flags=re.S)
    s = re.sub(r'<span>Fin du préavis de logement</span>', '<span>' + p['crumb'] + '</span>', s)
    s = re.sub(r'<h1>.*?</h1>', '<h1>' + p['h1'] + '</h1>', s)
    s = re.sub(r'<p class="lead">.*?</p>', lambda m: '<p class="lead">' + p['lead'] + '</p>', s, count=1)
    s = s.replace('data-calc="preavis"', 'data-calc="' + p['calc'] + '"')
    a = s.index('<div class="content">\n') + len('<div class="content">\n'); b = s.index('<h2>Voir aussi</h2>')
    c = p['content']
    hs = [m.start() for m in re.finditer(r'<h2>', c)]
    AD = '<div class="ad-in"><ins class="adsbygoogle" style="display:block; text-align:center;" data-ad-layout="in-article" data-ad-format="fluid" data-ad-client="ca-pub-8638687738606649" data-ad-slot="4144662398"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>\n'
    if len(hs) >= 2: c = c[:hs[len(hs) // 2]] + AD + c[hs[len(hs) // 2]:]
    box = '<div class="box liens-utiles"><b>Sur le même sujet</b><ul>' + ''.join('<li><a href="' + h + '">' + t + '</a></li>' for h, t in p['liens']) + '</ul></div>\n'
    faq = '<h2>Questions fréquentes</h2>' + ''.join('<details><summary>' + q + '</summary><p>' + r + '</p></details>' for q, r in p['faq']) + '\n'
    s = s[:a] + c + box + faq + s[b:]
    s = re.sub(r'<h2>Voir aussi</h2><div class="grid">.*?</div>', lambda m: '<h2>Voir aussi</h2><div class="grid">' + ''.join('<a class="card" href="' + h + '"><b>' + t + '</b><span>' + d + '</span></a>' for h, t, d in p['voir']) + '</div>', s, flags=re.S)
    assert '—' not in s and '–' not in s
    assert s.count('3685176599') == 1 and s.count('4144662398') == 1 and s.count('8218096782') == 1
    os.makedirs(SITE + '/calculateurs/' + p['slug'], exist_ok=True)
    open(SITE + '/calculateurs/' + p['slug'] + '/index.html', 'w').write(s)
    sm = open(SITE + '/sitemap.xml').read()
    if url not in sm:
        open(SITE + '/sitemap.xml', 'w').write(sm.replace('</urlset>', '<url><loc>' + url + '</loc><lastmod>2026-11-29</lastmod></url>\n</urlset>'))
    print('ok', p['slug'], len(re.sub('<[^>]+>', ' ', c).split()), 'mots')
for f in sys.argv[1:]: build(json.load(open(f)))
