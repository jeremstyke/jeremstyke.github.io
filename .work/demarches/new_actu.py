# Crée une actu PDF Démarches (rubrique /actus/, décision de Jeremy du 4 déc 2026).
# Gabarit : guides/taille-max-fichier-france-travail/ sans l'outil. Met à jour actus/actus.json, la page /actus/,
# le bloc « Actus des démarches » de l'accueil (3 dernières) et le sitemap.
# Usage : python3 new_actu.py <fichier_actu.json>
# JSON : slug, title (65 car.), desc (155 car.), crumb, h1, lead (HTML), content (HTML), liens [[texte, href], ...] (3 ou 4),
#        sources (HTML du paragraphe « Sources »), card_t, card_s, date (AAAA-MM-JJ), cat (ex. "CAF", "Handicap", "Emploi")
import html, json, os, re, sys
ROOT = __file__.rsplit("/", 1)[0] + "/site/"
MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
E = lambda s: html.escape(s, quote=False).replace('"', "&quot;")
def jour(d):
    a, m, j = d.split("-"); return f"{int(j)}{'er' if j == '01' else ''} {MOIS[int(m) - 1]} {a}"

# 7 déc 2026 (Jeremy : « les actus, faut faire plus joli avec images et date ») : une vignette illustrée par rubrique.
VIGN = {"CAF": ("👨‍👩‍👧", "#dcebff"), "Aides": ("🎁", "#ffe9d6"), "Banque": ("🏦", "#e3f4ea"), "Emploi": ("💼", "#ece6ff"),
        "Handicap": ("♿", "#dff3f7"), "Impôts": ("💶", "#fff3c9"), "Logement": ("🏠", "#ffe3e3"), "Santé": ("🩺", "#e2f6ef"),
        "Retraite": ("🧓", "#f1e9df"), "Papiers": ("🪪", "#e8ecf4"), "Énergie": ("💡", "#fff1cc"), "Famille": ("👶", "#fde7f1"), "Transport": ("🚗", "#e6eefc")}
def vignette(cat):
    i, c = VIGN.get(cat, ("📰", "#e8ecf4"))
    return f'<span class="actu-img" style="background:{c}" aria-hidden="true">{i}</span>'
def carte(x, pre="", sous=True):
    return (f'<li><a href="{pre}{x["slug"]}/">{vignette(x["cat"])}<span class="actu-txt"><span class="actu-haut"><span class="actu-cat">{E(x["cat"])}</span>'
            f'<time datetime="{x["date"]}">{jour(x["date"])}</time></span><b>{E(x["card_t"])}</b>' + (f'<span class="actu-sous">{E(x["card_s"])}</span>' if sous else "") + '</span></a></li>')

def page(g):
    T = open(ROOT + "guides/taille-max-fichier-france-travail/index.html").read()
    URL = f"https://pdfdemarches.fr/actus/{g['slug']}/"
    s = T
    s = re.sub(r"<title>.*?</title>", f"<title>{E(g['title'])}</title>", s)
    for k, v in (("name=\"description\"", g["desc"]), ("property=\"og:description\"", g["desc"]), ("property=\"og:title\"", g["title"])):
        s = re.sub(r'(<meta ' + re.escape(k) + r' content=")[^"]*', lambda m, v=v: m.group(1) + E(v), s)
    s = s.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">')
    s = s.replace("https://pdfdemarches.fr/guides/taille-max-fichier-france-travail/", URL)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Actus", "item": "https://pdfdemarches.fr/actus/"}, {"@type": "ListItem", "position": 3, "name": g["crumb"], "item": URL}]},
        {"@type": "NewsArticle", "headline": g["h1"], "description": g["desc"], "inLanguage": "fr-FR", "datePublished": g["date"], "dateModified": g.get("maj", g["date"]), "author": {"@type": "Organization", "name": "PDF Démarches", "url": "https://pdfdemarches.fr/la-redaction/"}, "publisher": {"@type": "Organization", "name": "PDF Démarches France", "logo": {"@type": "ImageObject", "url": "https://pdfdemarches.fr/assets/apple-touch-icon.png"}}, "image": f"https://pdfdemarches.fr/og/actus-{g['slug']}.png", "mainEntityOfPage": URL}]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
    s = s.replace('<a href="../../guides/">Guides</a> › <span>Taille maximum France Travail</span>', f'<a href="../../actus/">Actus</a> › <span>{E(g["crumb"])}</span>')
    s = re.sub(r"<h1>.*?</h1>", f'<h1>{E(g["h1"])}</h1>\n<p class="actu-meta"><span class="actu-cat">{E(g["cat"])}</span> Publié le <time datetime="{g["date"]}">{jour(g["date"])}</time>{" · mis à jour le " + jour(g["maj"]) if g.get("maj") else ""}</p>', s, count=1)
    s = re.sub(r'<p class="lead">.*?</p>', lambda m: f'<p class="lead">{g["lead"]}</p>', s, count=1, flags=re.S)
    s = re.sub(r'\n<div class="tool" data-tool[^\n]*</div>\n', "\n", s, count=1)
    liens = "".join(f'<li><a href="{h}">{E(t)}</a></li>' for t, h in g["liens"])
    a = s.index('<div class="content">'); b = s.index('<div class="promo">')
    body = ('<div class="content">\n' + g["content"] + f'\n<div class="box liens-utiles"><b>Sur le même sujet</b><ul>{liens}</ul></div>\n'
            + g["sources"] + '\n<p class="actu-plus"><a href="../../actus/">Toutes les actus des démarches</a> · <a href="../../la-redaction/">Comment nous écrivons nos actus</a></p>\n</div>\n\n')
    s = s[:a] + body + s[b:]
    if "application/rss+xml" not in s: s = s.replace("</head>", '<link rel="alternate" type="application/rss+xml" title="Actus des démarches" href="/actus/feed.xml">\n</head>', 1)
    assert "—" not in s and "–" not in s, "tiret long interdit"
    os.makedirs(ROOT + "actus/" + g["slug"], exist_ok=True)
    open(ROOT + "actus/" + g["slug"] + "/index.html", "w").write(s)
    import subprocess; subprocess.run(["python3", __file__.rsplit("/", 1)[0] + "/fix_hero_img.py", ROOT + "actus/" + g["slug"] + "/index.html"])  # image en tête = image de la page
    return URL, len(re.sub(r"<[^>]+>", " ", g["lead"] + g["content"]).split())

def index(items):
    T = open(ROOT + "guides/index.html").read()
    s = T
    titre = "Actus des démarches : CAF, aides, impôts, ANTS"
    desc = "Les nouveautés qui changent vos démarches : dates de versement, aides, nouvelles règles CAF, France Travail, impôts, ANTS. Expliquées simplement, avec les bons outils."
    s = re.sub(r"<title>.*?</title>", f"<title>{E(titre)}</title>", s)
    for k, v in (("name=\"description\"", desc), ("property=\"og:description\"", desc), ("property=\"og:title\"", titre)):
        s = re.sub(r'(<meta ' + re.escape(k) + r' content=")[^"]*', lambda m, v=v: m.group(1) + E(v), s)
    s = s.replace("https://pdfdemarches.fr/guides/", "https://pdfdemarches.fr/actus/").replace("https://pdfdemarches.fr/og/guides.png", "https://pdfdemarches.fr/og/actus.png")
    s = s.replace('<meta property="og:image:alt" content="Guides pratiques">', '<meta property="og:image:alt" content="Actus des démarches">')
    ld = {"@context": "https://schema.org", "@graph": [{"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Actus", "item": "https://pdfdemarches.fr/actus/"}]},
                                                                {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"https://pdfdemarches.fr/actus/{x['slug']}/"} for i, x in enumerate(items[:30])]}]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
    s = s.replace("<span>Guides</span></nav>", "<span>Actus</span></nav>")
    s = re.sub(r"<h1>.*?</h1>", "<h1>Actus des démarches</h1>", s, count=1)
    s = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">Ce qui change pour vos démarches, expliqué simplement : dates de versement, aides, nouvelles règles de la CAF, de France Travail, des impôts ou de l\'ANTS. Chaque actu renvoie vers le guide, le modèle ou l\'outil qui vous fait gagner du temps.</p>', s, count=1, flags=re.S)
    lignes = "".join(carte(x) for x in items)
    a = s.index('<div class="content">'); b = s.index('<div class="promo">')
    s = s[:a] + f'<div class="content">\n<ul class="actus">{lignes}</ul>\n<p>Vous cherchez une explication plus complète ? Voir aussi nos <a href="../guides/">guides pratiques</a> et les <a href="../guides/dates-versement-caf/">dates de versement</a>.</p>\n</div>\n' + s[b:]
    s = re.sub(r'<p id="g-plus".*?</p>\n?', '', s, count=1, flags=re.S)
    s = s.replace('<ul class="actus">' + lignes + '</ul>', '<ul class="actus">' + lignes + '</ul>\n<p class="actu-plus" style="font-size:14px"><a href="/la-redaction/">Comment nous écrivons nos actus</a> · <a href="/actus/feed.xml">Flux RSS</a></p>', 1)
    if "application/rss+xml" not in s: s = s.replace("</head>", '<link rel="alternate" type="application/rss+xml" title="Actus des démarches" href="/actus/feed.xml">\n</head>', 1)
    os.makedirs(ROOT + "actus", exist_ok=True)
    open(ROOT + "actus/index.html", "w").write(s)

def accueil(items):
    p = ROOT + "index.html"; s = open(p).read()
    bloc = '<!--actus--><h2>Actus des démarches</h2><ul class="actus court">' + "".join(
        carte(x, "actus/") for x in items[:3]) + '</ul><p><a href="actus/">Toutes les actus</a></p><!--/actus-->\n'
    if "<!--actus-->" in s:
        s = re.sub(r"<!--actus-->.*?<!--/actus-->\n?", lambda m: bloc, s, flags=re.S)
    else:
        s = s.replace("<h2>Dates et calendriers</h2>", bloc + "<h2>Dates et calendriers</h2>", 1)
    open(p, "w").write(s)

def sitemap(url, d):
    sm = open(ROOT + "sitemap.xml").read()
    if url not in sm:
        sm = sm.replace("</urlset>", f"<url><loc>{url}</loc><lastmod>{d}</lastmod><priority>0.6</priority></url></urlset>")
    sm = re.sub(r"(<url><loc>https://pdfdemarches.fr/actus/</loc><lastmod>)[^<]*", lambda m: m.group(1) + d, sm)
    if "https://pdfdemarches.fr/actus/</loc>" not in sm:
        sm = sm.replace("</urlset>", f"<url><loc>https://pdfdemarches.fr/actus/</loc><lastmod>{d}</lastmod><priority>0.7</priority></url></urlset>")
    open(ROOT + "sitemap.xml", "w").write(sm)

if __name__ == "__main__" and sys.argv[1:] == ["--listes"]:
    items = json.load(open(ROOT + "actus/actus.json")); index(items); accueil(items); print("listes refaites"); sys.exit()
if __name__ == "__main__":
    g = json.load(open(sys.argv[1]))
    url, n = page(g)
    jf = ROOT + "actus/actus.json"
    items = json.load(open(jf)) if os.path.exists(jf) else []
    items = [x for x in items if x["slug"] != g["slug"]] + [{k: g[k] for k in ("slug", "card_t", "card_s", "date", "cat")}]
    items.sort(key=lambda x: x["date"], reverse=True)
    json.dump(items, open(jf, "w"), ensure_ascii=False, indent=1)
    index(items); accueil(items); sitemap(url, g["date"])
    import subprocess; subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "build_news.py")])
    print("ok", url, n, "mots")
