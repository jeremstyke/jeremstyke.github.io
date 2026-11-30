# 30 nov 2026 (Jeremy) : les articles du blog CVLibre (CV, lettre de motivation, entretien) deviennent des guides de PDF Démarches.
# Source : le dépôt cvlibre-site AVANT la redirection (commit parent de « CVLibre rejoint PDF Démarches »).
# Usage : python3 blog_port.py /chemin/cvlibre-site <commit_source>
import os, re, sys, json, html, subprocess
SRC, REV = sys.argv[1], sys.argv[2]
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
B = "https://pdfdemarches.fr"
tpl = open(os.path.join(SITE, "guides/contacter-la-caf/index.html"), encoding="utf-8").read()
def git(path): return subprocess.run(["git", "-C", SRC, "show", REV + ":" + path], capture_output=True, text=True).stdout
slugs = [l.split("/")[-1] for l in subprocess.run(["git", "-C", SRC, "ls-tree", "-d", "--name-only", REV, "blog/"], capture_output=True, text=True).stdout.split()]
LIENS = [('href="/offres-emploi/"', 'href="/france-travail/"'), ('href="/courriers/"', 'href="/modeles/"'), ('href="/modele-cv-word/"', 'href="/creer-un-cv/"'),
         ('href="/mon-espace/?pass=1"', 'href="/compte/"'), ('href="/mon-espace/"', 'href="/compte/"'), ('href="/blog/"', 'href="/guides/"'),
         ('href="/mail-de-candidature/"', 'href="/lettre-de-motivation/"'), ('href="/relance-apres-entretien/"', 'href="/lettre-de-motivation/"'),
         ('href="/rupture-conventionnelle/"', 'href="/calculateurs/indemnite-rupture-conventionnelle/"'), ('href="/lettre-de-demission/"', 'href="/modeles/lettre-de-demission/"'),
         ('href="/recruteurs/"', 'href="/creer-un-cv/"'), ('href="/cgv/"', 'href="/conditions-de-vente/"')]
E = lambda x: html.escape(x, quote=True)
faits = []
for slug in slugs:
    s = git("blog/" + slug + "/index.html")
    if not s or "<article" not in s: continue
    t = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1)).replace(" | CVLibre", "").replace("CVLibre", "PDF Démarches").strip()
    d = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1)).replace("CVLibre", "PDF Démarches")
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S).group(1)
    sf = re.search(r'<p class="standfirst">(.*?)</p>', s, re.S)
    a = re.search(r"<article[^>]*>", s); body = s[a.end():s.find("</article>")]
    body = re.sub(r"<p>Votre CV est prêt&nbsp;\? Cherchez parmi les <a href=\"/offres-emploi/\">[^<]*</a>[^<]*</p>", "", body)
    for x, y in LIENS: body = body.replace(x, y)
    body = re.sub(r'href="/blog/([a-z0-9-]+)/"', r'href="/guides/\1/"', body)
    body = body.replace("CVLibre", "PDF Démarches").replace("cvlibre.com", "pdfdemarches.fr")
    ld = re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
    faq = None
    for j in ld:
        try: g = json.loads(j)
        except Exception: continue
        for n in (g.get("@graph") or [g]):
            if n.get("@type") == "FAQPage": faq = n
    U = B + "/guides/" + slug + "/"
    graph = [{"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": B + "/"}, {"@type": "ListItem", "position": 2, "name": "Guides", "item": B + "/guides/"}, {"@type": "ListItem", "position": 3, "name": html.unescape(re.sub("<[^>]+>", "", h1)), "item": U}]},
             {"@type": "Article", "headline": html.unescape(re.sub("<[^>]+>", "", h1)), "description": d, "inLanguage": "fr", "datePublished": "2026-11-13", "dateModified": "2026-11-30", "mainEntityOfPage": U, "author": {"@type": "Organization", "name": "PDF Démarches"}, "publisher": {"@type": "Organization", "name": "PDF Démarches"}}]
    if faq: graph.append(faq)
    p = tpl
    p = re.sub(r"<title>.*?</title>", "<title>" + html.escape(t, quote=False) + "</title>", p, flags=re.S)
    for k in ['name="description"', 'property="og:description"', 'name="twitter:description"']:
        p = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + E(d), p)
    for k in ['property="og:title"', 'name="twitter:title"']:
        p = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + E(t), p)
    p = p.replace(B + "/guides/contacter-la-caf/", U).replace("og/guides-contacter-la-caf.png", "og/guides-" + slug + ".png")
    p = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False) + "</script>", p, flags=re.S)
    p = re.sub(r'<nav class="crumbs".*?</nav>', '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../../">Accueil</a> › <a href="../">Guides</a> › <span>' + re.sub("<[^>]+>", "", h1) + '</span></nav>', p, count=1, flags=re.S)
    p = re.sub(r"<h1>.*?</h1>", "<h1>" + h1 + "</h1>", p, count=1, flags=re.S)
    p = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">' + (sf.group(1) if sf else E(d)) + "</p>", p, count=1, flags=re.S)
    cta = ('<div class="box packpromo"><b>Faites votre CV gratuitement :</b> <a href="/creer-un-cv/">créez votre CV</a> avec l\'IA (33 modèles, PDF sans filigrane, sans inscription) '
           'et <a href="/lettre-de-motivation/">rédigez votre lettre de motivation</a>.</div>')
    p = re.sub(r'<div class="tool" data-tool[^>]*>.*?</div>', lambda m: cta, p, count=1, flags=re.S)
    a2 = p.index('<div class="content">'); b2 = p.index('<div class="promo">')
    p = p[:a2] + '<div class="content">\n' + body.strip() + '\n<div class="box liens-utiles"><b>Sur le même sujet</b><ul><li><a href="/creer-un-cv/">Créer mon CV gratuitement</a></li><li><a href="/lettre-de-motivation/">Lettre de motivation avec l\'IA</a></li><li><a href="/france-travail/">Envoyer ses documents à France Travail</a></li><li><a href="/guides/">Tous les guides</a></li></ul></div>\n</div>\n\n' + p[b2:]
    p = p.replace("—", ", ").replace("–", "-")
    os.makedirs(os.path.join(SITE, "guides", slug), exist_ok=True)
    open(os.path.join(SITE, "guides", slug, "index.html"), "w", encoding="utf-8").write(p)
    faits.append(slug)
sm = open(os.path.join(SITE, "sitemap.xml"), encoding="utf-8").read()
for slug in faits:
    u = B + "/guides/" + slug + "/"
    if u not in sm: sm = sm.replace("</urlset>", "<url><loc>" + u + "</loc><lastmod>2026-11-30</lastmod><priority>0.6</priority></url></urlset>")
open(os.path.join(SITE, "sitemap.xml"), "w", encoding="utf-8").write(sm)
open("/tmp/blog_slugs.txt", "w").write("\n".join(faits))
print(len(faits), "guides")
