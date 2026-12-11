# Génère les pages /resilier/<marque>/ et /resilier/ (10 déc 2026, Jeremy)
import html, json, re, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from resilier_sport import PAGES as P1
from resilier_telecom import PAGES as P2
from resilier_lot2 import PAGES as P3
from resilier_auto import PAGES as P4
import resilier_extra as X
from resilier_envoi import ENVOI
# 10 déc 2026 (Jeremy) : pas de pages pour les abonnements qui se résilient seulement en ligne (streaming) : redirigées.
PAGES = [p for p in P1 + P2 + P3 + P4 if p['cat'] != 'streaming']
for _p in PAGES:
    _p['body'] += {'sport': X.sport, 'telecom': X.tel, 'tv': X.tv, 'assurance': X.assu, 'streaming': (lambda n: '')}[_p['cat']](_p['nom'])
    if _p in P3 or _p in P4: _p['body'] += {'sport': X.sport2, 'telecom': X.tel2, 'assurance': X.assu2, 'streaming': X.stream2}[_p['cat']](_p['nom'])
S = os.path.join(os.path.dirname(__file__), 'site')
T = open(os.path.join(S, 'modeles/lettre-resiliation/index.html')).read()
BASE = 'https://pdfdemarches.fr'
FORMS_V = '30'

head_end = T.index('</head>')
top_start = T.index('<body>')
main_start = T.index('<main class="wrap">')
main_end = T.index('</main>') + len('</main>')
HEAD = T[:head_end]
BODY_TOP = T[top_start:main_start]
TAIL = T[main_end:]

def e(s): return html.escape(s, quote=True)

STYLE = """<style>.bref{background:#fff;border:1px solid #dfe5ee;border-radius:14px;padding:16px 18px;margin:0 0 18px}.bref h2{margin:0 0 10px;font-size:1.15rem}.bref dl{margin:0;display:grid;grid-template-columns:minmax(110px,32%) 1fr;gap:8px 14px}.bref dt{font-weight:700}.bref dd{margin:0}.bref .go{display:inline-block;margin-top:14px}@media(max-width:560px){.bref dl{grid-template-columns:1fr}.bref dd{margin-bottom:6px}}.src li{margin:4px 0}.envoi{background:#FBF3DF;border:2px solid #E8C77A;border-radius:14px;padding:16px 18px;margin:0 0 18px}.envoi h2{margin:0 0 8px;font-size:1.15rem}.envoi address{font-style:normal;font-weight:700;font-size:1.08rem;line-height:1.5;margin:0 0 8px}.envoi p{margin:0}</style>"""

def head(title, desc, url, crumbs, faq=None):
    h = HEAD
    h = re.sub(r'<title>.*?</title>', '<title>' + e(title) + '</title>', h, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + e(desc) + '">', h)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + url + '">', h)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + e(title) + '">', h)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + e(desc) + '">', h)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="' + url + '">', h)
    h = h.replace('og:type" content="website"', 'og:type" content="article"')
    _og = BASE + '/og/' + url.replace(BASE, '').strip('/').replace('/', '-') + '.png'
    h = re.sub(r'<meta property="og:image" content="[^"]*">', '<meta property="og:image" content="' + _og + '">', h)
    h = re.sub(r'<meta name="twitter:image" content="[^"]*">', '<meta name="twitter:image" content="' + _og + '">', h)
    h = re.sub(r'<meta property="og:image:alt" content="[^"]*">', '<meta property="og:image:alt" content="' + e(title) + '">', h)
    h = h.replace('href="../../assets/', 'href="/assets/').replace('href="../../manifest', 'href="/manifest')
    graph = [{"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + u} for i, (n, u) in enumerate(crumbs)]}]
    if faq:
        graph.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False) + '</script>', h, flags=re.S)
    return h + STYLE + '\n'

def tail():
    t = TAIL.replace('src="../../assets/', 'src="/assets/')
    return t

def autres(slug):
    out = []
    for p in PAGES:
        if p['slug'] == slug: continue
        out.append('<a class="card" href="/resilier/%s/"><b>Résilier %s</b><span>%s</span></a>' % (p['slug'], e(p['nom']), {'sport': 'Salle de sport', 'telecom': 'Box et mobile', 'tv': 'Télévision', 'assurance': 'Assurance et mutuelle', 'streaming': 'Streaming et musique'}[p['cat']]))
    return '<div class="grid">' + ''.join(out) + '</div>'

def envoi(p, court=False):
    adr, note = ENVOI[p['slug']]
    return '<section class="envoi" aria-label="Où envoyer"><h2>Où envoyer votre lettre %s</h2>%s<p>%s</p></section>' % (e(p['nom']), ('<address>' + adr + '</address>') if adr else '', note)

def page(p):
    url = BASE + '/resilier/' + p['slug'] + '/'
    crumbs = [("Accueil", "/"), ("Résilier un abonnement", "/resilier/"), ("Résilier " + p['nom'], "/resilier/" + p['slug'] + "/")]
    h = head(p['title'], p['desc'], url, crumbs, p['faq'])
    m = ['<main class="wrap">',
         '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="/">Accueil</a> › <a href="/resilier/">Résilier un abonnement</a> › <span>%s</span></nav>' % e(p['nom']),
         '<h1>%s</h1>' % e(p['h1']),
         '<p class="lead">%s</p>' % e(p['lead']),
         '<section class="bref" aria-labelledby="bref-t"><h2 id="bref-t">%s en bref</h2><dl>%s</dl><a class="go" href="#lettre">Remplir ma lettre de résiliation</a></section>' % (e(p['nom']), ''.join('<dt>%s</dt><dd>%s</dd>' % (e(a), e(b)) for a, b in p['bref'])),
         envoi(p),
         '<div class="content">' + p['body'].strip() + '</div>',
         '<h2 id="lettre">Votre lettre de résiliation %s</h2>' % e(p['nom']),
         '<p>Les informations sur %s sont déjà remplies : vérifiez l\'adresse, ajoutez vos coordonnées et votre numéro de client, puis téléchargez le PDF. Rien n\'est envoyé sur Internet.</p>' % e(p['nom']),
         '<div class="formbox" data-form="resiliation" data-pre="%s"><p>Chargement du formulaire...</p></div><script src="/assets/forms.js?v=%s" defer></script>' % (e(json.dumps(p['pre'], ensure_ascii=False)), FORMS_V),
         '<div class="content">',
         '<h2>Questions fréquentes</h2>' + ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(a)) for q, a in p['faq']),
         '<h2>Sources</h2><p>Informations vérifiées le ' + p.get('verif', '10 décembre 2026') + '. Les conditions peuvent changer : en cas de doute, votre contrat fait foi.</p><ul class="src">' + ''.join('<li><a href="%s" rel="noopener" target="_blank">%s</a></li>' % (e(u), e(t)) for t, u in p['sources']) + '</ul>',
         '<h2>Résilier un autre abonnement</h2>' + autres(p['slug']),
         '<p>Un autre contrat ? Utilisez le <a href="/modeles/lettre-resiliation/">modèle de lettre de résiliation</a> général.</p>',
         '</div>', '</main>']
    return h + '</head>\n' + BODY_TOP + '\n'.join(m) + tail()

def index():
    url = BASE + '/resilier/'
    title = "Résilier un abonnement : démarches et lettres par marque"
    desc = "Résilier Basic-Fit, Fitness Park, Free, SFR, Orange, Sosh, Canal+ et d'autres : préavis, adresse et lettre gratuite."
    crumbs = [("Accueil", "/"), ("Résilier un abonnement", "/resilier/")]
    h = head(title, desc, url, crumbs)
    groupes = [("Salles de sport", 'sport'), ("Box internet et forfaits mobiles", 'telecom'), ("Télévision", 'tv'), ("Assurances et mutuelles", 'assurance'), ("Streaming et musique", 'streaming')]
    blocs = ''
    for t, c in groupes:
        cards = ''.join('<a class="card" href="/resilier/%s/"><b>Résilier %s</b><span>%s</span></a>' % (p['slug'], e(p['nom']), e(p['bref'][0][1] if p['bref'][0][0] == 'Préavis' else p['bref'][0][0] + ' : ' + p['bref'][0][1])) for p in PAGES if p['cat'] == c)
        if cards: blocs += '<h2>%s</h2><div class="grid">%s</div>' % (t, cards)
    m = ['<main class="wrap">',
         '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="/">Accueil</a> › <span>Résilier un abonnement</span></nav>',
         '<h1>Résilier un abonnement : les démarches par marque</h1>',
         '<p class="lead">Préavis, adresse de résiliation, frais et lettre déjà adressée, à remplir et télécharger en PDF gratuitement.</p>',
         '<div class="content">', blocs,
         '<h2>Avant de résilier, trois réflexes</h2><ul><li><b>Retrouvez votre date de fin d\'engagement</b> : elle décide si vous pouvez partir sans frais.</li><li><b>Gardez une preuve</b> : e-mail de confirmation, capture d\'écran ou avis de réception d\'une lettre recommandée.</li><li><b>Ne coupez pas seulement le prélèvement</b> à la banque : le contrat continuerait, et les sommes resteraient dues.</li></ul>',
         '<p>Votre abonnement n\'est pas dans la liste ? Le <a href="/modeles/lettre-resiliation/">modèle de lettre de résiliation</a> fonctionne pour tous les contrats.</p>',
         '</div>', '</main>']
    return h + '</head>\n' + BODY_TOP + '\n'.join(m) + tail()

def mots(p):
    t = re.sub(r'<[^>]+>', ' ', p['body'] + ' '.join(q + ' ' + a for q, a in p['faq']) + ' '.join(b for _, b in p['bref']))
    return len(t.split())

if __name__ == '__main__':
    os.makedirs(os.path.join(S, 'resilier'), exist_ok=True)
    for p in PAGES:
        d = os.path.join(S, 'resilier', p['slug']); os.makedirs(d, exist_ok=True)
        x = page(p)
        assert '—' not in x and '–' not in x, p['slug']
        open(os.path.join(d, 'index.html'), 'w').write(x)
        print(p['slug'], mots(p))
    open(os.path.join(S, 'resilier', 'index.html'), 'w').write(index())
