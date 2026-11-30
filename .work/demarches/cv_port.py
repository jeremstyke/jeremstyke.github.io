# 30 nov 2026 (Jeremy) : le créateur de CV et la lettre de motivation de CVLibre passent sur pdfdemarches.fr (étape 1 de la fusion).
# Copie les pages et leurs fichiers depuis le dépôt cvlibre-site, puis les adapte (marque, liens, en-tête, pied de page, consentement et mesure d'audience de PDF Démarches).
# Usage : git -C cvlibre-site archive 726de85^ creer-un-cv lettre-de-motivation assets | tar -x -C /tmp/cvsrc ; python3 cv_port.py /tmp/cvsrc
import os, re, sys, shutil, html, json
SRC = sys.argv[1]  # dossier extrait de cvlibre-site AVANT la redirection (git archive 726de85^), pas le dépôt actuel qui ne contient plus que des redirections
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
APP = os.path.join(SITE, "cv-app")
B = "https://pdfdemarches.fr"
os.makedirs(os.path.join(APP, "fonts"), exist_ok=True)
for f in ["style.css", "cv.css", "letter.css", "builder.js", "render.js", "letter.js", "aibar.js", "pass.js"]:
    s = open(os.path.join(SRC, "assets", f), encoding="utf-8").read()
    s = s.replace('"/mon-espace/?pass=1"', '"/compte/"').replace("'/mon-espace/?pass=1'", "'/compte/'").replace('"/mon-espace/?', '"/compte/?').replace('"/mon-espace/"', '"/compte/"')
    open(os.path.join(APP, f), "w", encoding="utf-8").write(s)
for f in os.listdir(os.path.join(SRC, "assets", "fonts")):
    shutil.copy(os.path.join(SRC, "assets", "fonts", f), os.path.join(APP, "fonts", f))

ref = open(os.path.join(SITE, "index.html"), encoding="utf-8").read()
head_ads = re.search(r'<script src="/assets/consent\.js[^\n]*', ref).group(0)  # consentement, mesure d'audience et AdSense de PDF Démarches

NAV = ('<nav class="nav" aria-label="Navigation principale">'
       '<a href="/">Outils PDF</a><a href="/creer-un-cv/">CV</a><a href="/lettre-de-motivation/">Lettre de motivation</a>'
       '<a href="/modeles/">Modèles</a><a href="/guides/">Guides</a><a href="/mes-documents/">Mes documents</a>'
       '<a class="btn btn-sm" href="/compte/">Mon compte</a></nav>')
BRAND = '<a class="brand" href="/" aria-label="PDF Démarches, accueil"><span class="b1">PDF</span><span class="b2">Démarches</span></a>'
FOOT = ('<footer class="foot"><div class="wrap foot-in">'
        '<p class="foot-brand"><strong>PDF Démarches</strong> : vos papiers au bon format, vos courriers et votre CV, gratuitement. '
        'L\'IA vous aide à remplir, reformuler et adapter votre CV et à écrire votre lettre de motivation : vous relisez et corrigez toujours le résultat.</p>'
        '<nav aria-label="Liens utiles"><a href="/creer-un-cv/">Créer mon CV</a><a href="/lettre-de-motivation/">Lettre de motivation</a>'
        '<a href="/">Compresser un PDF</a><a href="/modeles/">Modèles de lettres</a><a href="/guides/">Guides</a><a href="/compte/">Mon compte</a>'
        '<a href="/mentions-legales/">Mentions légales</a><a href="/confidentialite/">Confidentialité</a><a href="/conditions-de-vente/">Conditions de vente</a>'
        '<a href="#" onclick="window.cvlCookies&&window.cvlCookies();return false">Cookies</a></nav>'
        '<p class="disclaimer" style="font-size:13px;opacity:.8">PDF Démarches France est un site indépendant, sans lien avec les administrations.</p>'
        '</div></footer>')
HIDE = ('<style>#acc-btn,#after-acc,#nav-acc,#nav-out,.mode-sw,#cty,.after-box:has(#after-don),[data-pass]{display:none!important}'
        '.top{background:#162033;border-bottom:0}.top .nav a{color:#fff}.top .nav a.btn{background:#E9C46A;color:#162033;border-color:#E9C46A}.brand,.brand .b1,.brand .b2{color:#fff!important;background:none!important}.brand .b1{font-weight:800}'
        '@media(max-width:760px){.top .nav a:not(.btn){display:none}}</style>')
DROP = ["account.js", "auth.js", "nav.js", "push.js", "support.js", "stats.js", "consent.js", "supabase.min.js"]

def port(slug, title, desc):
    s = open(os.path.join(SRC, slug, "index.html"), encoding="utf-8").read()
    s = re.sub(r'<!-- Pas de pub AdSense[^>]*-->', '', s)
    s = re.sub(r'<script[^>]*src="[^"]*(' + "|".join(re.escape(d) for d in DROP) + r')[^"]*"[^>]*></script>', '', s)
    s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?', '', s)
    s = re.sub(r'<title>.*?</title>', '<title>' + html.escape(title, quote=False) + '</title>', s, flags=re.S)
    E = lambda x: html.escape(x, quote=True)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + E(desc), s)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + E(desc), s)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(title), s)
    s = s.replace("https://cvlibre.com/" + slug + "/", B + "/" + slug + "/").replace("https://cvlibre.com/assets/og.png", B + "/og/" + slug + ".png")
    s = s.replace('href="/assets/style.css', 'href="/cv-app/style.css').replace('href="/assets/cv.css', 'href="/cv-app/cv.css').replace('href="/assets/letter.css', 'href="/cv-app/letter.css')
    s = s.replace('href="/assets/fonts/', 'href="/cv-app/fonts/')
    s = re.sub(r'<link rel="icon"[^>]*>', '', s); s = re.sub(r'<link rel="apple-touch-icon"[^>]*>', '', s)
    s = s.replace("<meta charset=\"utf-8\">", '<meta charset="utf-8">' + head_ads + '\n<link rel="icon" href="/favicon.ico">', 1)
    for f in ["builder.js", "render.js", "letter.js", "aibar.js", "pass.js"]:
        s = s.replace('src="/assets/' + f, 'src="/cv-app/' + f)
    s = re.sub(r'<a class="brand"[^>]*>.*?</a>', BRAND, s, count=1, flags=re.S)
    s = re.sub(r'<nav class="nav"[^>]*>.*?</nav>', NAV, s, count=1, flags=re.S)
    s = re.sub(r'<footer class="foot">.*?</footer>', FOOT, s, count=1, flags=re.S)
    s = s.replace("</head>", HIDE + "\n</head>", 1)
    s = s.replace("</body>", '<script src="/cv-app/garder.js?v=1" defer></script>\n</body>', 1)  # garder le CV ou la lettre dans le compte PDF Démarches
    # liens vers des pages pas encore déménagées
    for a, b in [('href="/cgv/"', 'href="/conditions-de-vente/"'), ('href="/blog/"', 'href="/guides/"'), ('href="/courriers/"', 'href="/modeles/"'),
                 ('href="/offres-emploi/"', 'href="https://cvlibre.com/offres-emploi/"'), ('href="/mon-espace/?pass=1"', 'href="/compte/"'), ('href="/mon-espace/"', 'href="/compte/"'),
                 ('href="/modele-cv-word/"', 'href="https://cvlibre.com/modele-cv-word/"'), ('href="/recruteurs/"', 'href="https://cvlibre.com/recruteurs/"')]:
        s = s.replace(a, b)
    s = s.replace("CVLibre : créateur de CV", "PDF Démarches : créateur de CV").replace("CVLibre", "PDF Démarches")
    s = s.replace('class="b1">CV</span><span class="b2">libre</span>', 'class="b1">PDF</span><span class="b2">Démarches</span>')
    # Promos CVLibre : plus de Pass ni d'encart vers PDF Démarches (on y est).
    s = re.sub(r'<div class="wrap" style="margin:28px auto"><div style="background:linear-gradient\(135deg,#1f4fd1,#5a2fd1\)[^>]*>.*?</div></div>\n?', '', s, flags=re.S)
    s = re.sub(r'PDF Démarches est gratuit\.</strong> Le site est financé par la publicité et par le Pass PDF Démarches, facultatif : [^<]*</p><p><a class="btn btn-sm" href="/compte/" data-pass>Découvrir le Pass</a></p>',
               'PDF Démarches est gratuit.</strong> L\'IA du CV et de la lettre : 5 utilisations par jour, gratuites.</p>', s)
    assert "—" not in s and "–" not in s, slug
    os.makedirs(os.path.join(SITE, slug), exist_ok=True)
    open(os.path.join(SITE, slug, "index.html"), "w", encoding="utf-8").write(s)
    return s

port("creer-un-cv", "Créer mon CV gratuit avec l'IA | PDF Démarches",
     "Créez votre CV gratuit : l'IA le remplit depuis l'ancien, reformule vos expériences et l'adapte à une offre. 33 modèles, PDF sans filigrane, sans inscription.")
port("lettre-de-motivation", "Lettre de motivation gratuite avec l'IA | PDF Démarches",
     "Rédigez votre lettre de motivation gratuitement avec l'IA, à partir de votre CV et de l'offre d'emploi. Modifiable, PDF prêt à envoyer, sans inscription.")
sm = open(os.path.join(SITE, "sitemap.xml"), encoding="utf-8").read()
for slug in ["creer-un-cv", "lettre-de-motivation"]:
    u = B + "/" + slug + "/"
    if u not in sm: sm = sm.replace("</urlset>", "<url><loc>" + u + "</loc><lastmod>2026-11-30</lastmod><priority>0.9</priority></url></urlset>")
open(os.path.join(SITE, "sitemap.xml"), "w", encoding="utf-8").write(sm)
print("ok")
