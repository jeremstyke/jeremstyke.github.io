"""Crée une page modèle à partir de modeles/recours-caf. Usage : python3 new_modele.py data.json (liste de modèles)."""
import json, sys, re, html, os
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
E = lambda s: html.escape(s, quote=False).replace('"', "&quot;")
tpl = open(f"{SITE}/modeles/recours-caf/index.html", encoding="utf-8").read()
for m in json.load(open(sys.argv[1], encoding="utf-8")):
    s = tpl
    url = f"https://pdfdemarches.fr/modeles/{m['slug']}/"
    s = re.sub(r"<title>.*?</title>", f"<title>{E(m['title'])}</title>", s)
    s = s.replace('content="Contester une décision de la CAF : lettre de recours gratuite"', f'content="{E(m["title"])}"')
    s = re.sub(r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*"', lambda x: x.group(1) + E(m["desc"]) + '"', s)
    s = s.replace("https://pdfdemarches.fr/modeles/recours-caf/", url)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Modèles", "item": "https://pdfdemarches.fr/modeles/"}, {"@type": "ListItem", "position": 3, "name": m["crumb"], "item": url}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in m["faq"]]}]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda x: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
    s = s.replace("<span>Recours CAF</span></nav>", f"<span>{E(m['crumb'])}</span></nav>")
    s = re.sub(r"<h1>.*?</h1>", f"<h1>{E(m['h1'])}</h1>", s)
    s = re.sub(r'<p class="lead">.*?</p>', f'<p class="lead">{m["lead"]}</p>', s)
    s = s.replace('data-form="recourscaf"', f'data-form="{m["form"]}"')
    faq = "".join(f"<details><summary>{E(q)}</summary><p>{E(r)}</p></details>" for q, r in m["faq"])
    content = m["content"] + '<div class="box box">Ce modèle vous aide à rédiger le document. Il ne remplace pas un conseil juridique : vérifiez toujours les règles et les pièces demandées dans votre situation.</div>\n<h2>Questions fréquentes</h2>' + faq + "\n"
    # Le gabarit garde l'encart « Mon dossier » (mdcta) en tête du contenu (format du 3 déc 2026).
    a = s.index('<div class="content">') + len('<div class="content">')
    if s[a] == "\n": a += 1
    if s.startswith('<div class="mdcta">', a): a = s.index('</a></div>', a) + len('</a></div>')
    b = s.index('<h2>Voir aussi</h2>')
    s = s[:a] + content + s[b:]
    s = re.sub(r'<h2>Voir aussi</h2><div class="grid">.*?</div>', lambda x: '<h2>Voir aussi</h2><div class="grid">' + m["voir"] + "</div>", s, flags=re.S)
    if m.get("promo"): s = re.sub(r'<div class="promo">.*?</div>', lambda x: '<div class="promo">' + m["promo"] + "</div>", s, flags=re.S)
    # Retire ce qui est propre au recours CAF dans le gabarit (lien calculateur, encart Mon dossier pointé sur le recours CAF).
    s = s.replace('<p class="calc-lien">🧮 <a href="../../calculateurs/delai-recours-caf/">Calculer la date limite de votre recours</a></p>', '')
    s = s.replace('href="/mon-dossier/?g=recours-caf#guides"', 'href="/mon-dossier/#suivi"').replace("cta-mon-dossier:modele-recours-caf", "cta-mon-dossier:modele-" + m["slug"])
    os.makedirs(f"{SITE}/modeles/{m['slug']}", exist_ok=True)
    open(f"{SITE}/modeles/{m['slug']}/index.html", "w", encoding="utf-8").write(s)
    sm = open(f"{SITE}/sitemap.xml", encoding="utf-8").read()
    if url not in sm:
        sm = sm.replace("</urlset>", f"<url><loc>{url}</loc><lastmod>2026-11-28</lastmod></url>\n</urlset>")
        open(f"{SITE}/sitemap.xml", "w", encoding="utf-8").write(sm)
    print("ok", m["slug"])
