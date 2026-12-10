# Crée un guide PDF Démarches à partir du gabarit guides/taille-max-fichier-france-travail/ (en-tête, outil, pied de page).
# Usage : python3 new_guide.py <fichier_guide.json>
# JSON : slug, title, desc, crumb, h1, lead, tool_mode, tool_size, tool_label, tool_full (true = outil complet, sinon simple lien), content (HTML entre l'outil et la FAQ),
#        rub (rubrique de l'index : fichiers, dossiers, dates, contact, logement, cv ; défaut fichiers),
#        faq [[q, r], ...], sources (HTML du paragraphe « Vérifié le »), voir (HTML des cartes), card_t, card_s, date
import html, json, re, sys
ROOT = __file__.rsplit("/", 1)[0] + "/site/"
g = json.load(open(sys.argv[1]))
T = open(ROOT + "guides/taille-max-fichier-france-travail/index.html").read()
E = lambda s: html.escape(s, quote=False).replace('"', "&quot;")
URL = f"https://pdfdemarches.fr/guides/{g['slug']}/"
s = T
s = re.sub(r"<title>.*?</title>", f"<title>{E(g['title'])}</title>", s)
s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + E(g["desc"]), s)
s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + E(g["desc"]), s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(g["title"]), s)
s = s.replace("https://pdfdemarches.fr/guides/taille-max-fichier-france-travail/", URL)
ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Guides", "item": "https://pdfdemarches.fr/guides/"}, {"@type": "ListItem", "position": 3, "name": g["crumb"], "item": URL}]},
    {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in g["faq"]]},
    {"@type": "Article", "headline": g["h1"], "description": g["desc"], "inLanguage": "fr-FR", "datePublished": g["date"], "dateModified": g["date"], "author": {"@type": "Organization", "name": "PDF Démarches"}, "publisher": {"@type": "Organization", "name": "PDF Démarches France"}, "mainEntityOfPage": URL}]}
s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
s = re.sub(r"<span>Taille maximum France Travail</span>", f"<span>{E(g['crumb'])}</span>", s)
s = re.sub(r"<h1>.*?</h1>", f"<h1>{E(g['h1'])}</h1>", s)
s = re.sub(r'<p class="lead">.*?</p>', f'<p class="lead">{g["lead"]}</p>', s, flags=re.S)
s = re.sub(r'data-mode="[^"]*" data-size="[^"]*" data-label="[^"]*"', f'data-mode="{g["tool_mode"]}" data-size="{g["tool_size"]}" data-label="{E(g["tool_label"])}"', s)
# 7 déc 2026 (Jeremy) : l'outil complet seulement sur les guides de fichiers ("tool_full": true), sinon un simple lien
if not g.get("tool_full"):
    _u, _t = {"compress": ("/compresser-pdf/", "📄 Un fichier trop lourd pour le site ? <a href=\"{u}\">Réduisez votre PDF en ligne</a>, gratuit et sans envoi de vos fichiers."), "topdf": ("/photo-en-pdf/", "📷 Des papiers à envoyer en ligne ? <a href=\"{u}\">Transformez vos photos en PDF</a>, gratuit et sans envoi de vos fichiers."), "merge": ("/fusionner-pdf/", "📎 Plusieurs documents à envoyer ? <a href=\"{u}\">Rassemblez-les en un seul PDF</a>, gratuit et sans envoi de vos fichiers.")}.get(g.get("tool_mode"), ("/compresser-pdf/", "📄 Un fichier trop lourd pour le site ? <a href=\"{u}\">Réduisez votre PDF en ligne</a>, gratuit et sans envoi de vos fichiers."))
    s = re.sub(r'<div class="tool" data-tool[^>]*>.*?</div>', lambda m: '<p class="outil-lien" style="margin:14px 0;padding:10px 14px;background:#f3f7f5;border-radius:10px;font-size:15px">' + _t.format(u="../.." + _u) + "</p>", s, count=1, flags=re.S)
faq = "".join(f"<details><summary>{E(q)}</summary><p>{E(r)}</p></details>" for q, r in g["faq"])
a = s.index('<div class="content">'); b = s.index('<div class="promo">')
body = ('<div class="content">\n' + g["content"] + '\n<h2>Questions fréquentes</h2>' + faq + "\n" + g["sources"] + "\n"
        + '<h2>Voir aussi</h2><div class="grid">' + g["voir"] + "</div>\n</div>\n\n")
s = s[:a] + body + s[b:]
assert "—" not in s and "–" not in s, "tiret long interdit"
import os
os.makedirs(ROOT + "guides/" + g["slug"], exist_ok=True)
open(ROOT + "guides/" + g["slug"] + "/index.html", "w").write(s)
import subprocess; subprocess.run(["python3", __file__.rsplit("/", 1)[0] + "/fix_hero_img.py", ROOT + "guides/" + g["slug"] + "/index.html"])  # image en tête = image de la page
# carte en tête de l'index des guides
ix = open(ROOT + "guides/index.html").read()
card = f'<a class="card" href="../guides/{g["slug"]}/"><b>{E(g["card_t"])}</b><span>{E(g["card_s"])}</span></a>'
if card not in ix:
    rub = g.get("rub", "fichiers")  # fichiers, dossiers, dates, contact, logement, cv
    mark = f'<div class="grid" data-rub="{rub}">'
    assert mark in ix, "rubrique inconnue : " + rub
    ix = ix.replace(mark, mark + card, 1)
    open(ROOT + "guides/index.html", "w").write(ix)
sm = open(ROOT + "sitemap.xml").read()
if URL not in sm:
    sm = sm.replace("</urlset>", f"<url><loc>{URL}</loc><lastmod>{g['date']}</lastmod><priority>0.7</priority></url></urlset>")
    open(ROOT + "sitemap.xml", "w").write(sm)
print("ok", URL, len(re.sub(r"<[^>]+>", " ", body).split()), "mots")
