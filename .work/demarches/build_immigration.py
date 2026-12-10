# Construit la rubrique Immigration de PDF Démarches en français et en anglais (8 déc 2026).
# Usage : python3 build_immigration.py   (relançable)
import html, json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__))
S = D + "/site/"
B = "https://pdfdemarches.fr"
sys.path.insert(0, D)
from immigration_data import FR, DATE
from immigration_data_en import EN
from immigration_plus import PLUS_FR, PLUS_EN
for g in FR: g['content'] += '\n' + PLUS_FR[g['slug']]
for g in EN: g['content'] += '\n' + PLUS_EN[g['slug']]
E = lambda s: html.escape(s, quote=False)

# ---------- Français : guides ----------
def carte(u, t, s): return f'<a class="card" href="{u}"><b>{E(t)}</b><span>{E(s)}</span></a>'
for i, g in enumerate(FR):
    autres = [FR[(i + k) % len(FR)] for k in (1, 2, 3)]
    voir = carte("/immigration/", "Immigration en France", "Tous les guides titre de séjour, visa, nationalité") + "".join(carte(f"/guides/{a['slug']}/", a["card_t"], a["card_s"]) for a in autres) \
        + carte("/anef-titre-de-sejour/", "Pièces pour l'ANEF", "Au bon format et au bon poids")
    en = next(e for e in EN if e["fr"] == g["slug"])
    j = dict(g, rub="immigration", tool_size="2m", tool_label="ANEF", tool_full=False, date=DATE, voir=voir,
             sources=f'<p class="note">{E(g["sources"])} <a href="/en/immigration/{en["slug"]}/" hreflang="en" lang="en">Read this guide in English</a>.</p>')
    p = f"/tmp/imm_{g['slug']}.json"; json.dump(j, open(p, "w"), ensure_ascii=False)
    subprocess.run(["python3", D + "/new_guide.py", p], check=True)

# ---------- Français : page rubrique /immigration/ ----------
def gabarit(titre, desc, url, h1, lead, corps, crumb):
    s = open(S + "questions/index.html", encoding="utf-8").read()
    s = re.sub(r"<title>.*?</title>", f"<title>{titre}</title>", s, count=1)
    s = re.sub(r'(<meta (?:name|property)="(?:description|og:description)" content=")[^"]*', lambda m: m.group(1) + desc, s)
    s = re.sub(r'(<meta property="og:(?:title|image:alt)" content=")[^"]*', lambda m: m.group(1) + h1, s)
    s = s.replace("https://pdfdemarches.fr/questions/", "https://pdfdemarches.fr/" + url)
    s = s.replace('"name": "Questions"', f'"name": "{crumb}"')
    s = re.sub(r'<script[^>]*src="[^"]*questions\.js[^"]*"[^>]*></script>', "", s)
    main = (f'<main class="wrap">\n<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../">Accueil</a> › <span>{crumb}</span></nav>\n'
            f'<h1>{h1}</h1>\n<p class="lead">{lead}</p>\n<div class="content">\n{corps}\n</div>\n</main>')
    return s[:s.index("<main")] + main + s[s.index("</main>") + 7:]

grille = lambda items: '<div class="grid">' + "".join(carte(u, t, s) for u, t, s in items) + "</div>"
ordre = ["valider-visa-long-sejour-vls-ts", "titre-de-sejour-premiere-demande", "renouvellement-titre-de-sejour", "prix-titre-de-sejour-2026",
         "examen-civique-titre-de-sejour", "etudiant-etranger-apres-diplome", "regroupement-familial", "carte-de-resident-10-ans", "naturalisation-francaise-dossier"]
F = {g["slug"]: g for g in FR}
corps = ("<p>Visa, titre de séjour, examen civique, famille, nationalité : les démarches des étrangers en France, expliquées simplement, avec la liste des papiers et les prix 2026. "
         'Les démarches se font sur l\'ANEF, le site officiel <a href="https://administration-etrangers-en-france.interieur.gouv.fr" rel="noopener">administration-etrangers-en-france.interieur.gouv.fr</a>.</p>'
         '<p><a href="/en/immigration/" hreflang="en" lang="en">🇬🇧 This section in English</a></p>'
         "<h2>Arriver et obtenir son titre</h2>" + grille([(f"/guides/{s}/", F[s]["card_t"], F[s]["card_s"]) for s in ordre[:4]]) +
         "<h2>Rester durablement</h2>" + grille([(f"/guides/{s}/", F[s]["card_t"], F[s]["card_s"]) for s in ordre[4:]]) +
         "<h2>Les outils pour votre dossier</h2>" + grille([
             ("/anef-titre-de-sejour/", "Pièces pour l'ANEF", "Réduire et convertir vos justificatifs"),
             ("/comprendre-un-courrier/", "Comprendre un courrier", "L'IA explique un courrier de la préfecture"),
             ("/pack/", "Préparer mon dossier", "Tous les justificatifs au bon format"),
             ("/scanner-un-document/", "Scanner un document", "Avec votre téléphone, sans appli"),
             ("/mon-dossier/", "Mon dossier", "Ne ratez plus une date d'expiration"),
             ("/avis-prefecture/", "Trouver ma préfecture", "Adresse, horaires et avis")]) +
         '<p class="note">Ces guides sont vérifiés sur service-public.gouv.fr et immigration.interieur.gouv.fr. Ils ne remplacent pas un conseil juridique personnalisé : '
         "pour un refus ou une situation complexe, rapprochez-vous d'une association d'aide aux étrangers ou d'un avocat.</p>")
os.makedirs(S + "immigration", exist_ok=True)
open(S + "immigration/index.html", "w").write(gabarit(
    "Immigration en France 2026 : titre de séjour, visa, naturalisation", "Titre de séjour, visa long séjour, examen civique, regroupement familial, carte de résident, naturalisation : étapes, papiers à fournir et prix 2026.",
    "immigration/", "Immigration en France : vos démarches", "Titre de séjour, visa, famille, nationalité : les étapes et les papiers, vérifiés sur les sites officiels.", corps, "Immigration"))

# ---------- English ----------
sys.path.insert(0, D + "/en-src")
os.environ.setdefault("X", "1")
import tpl
tpl.V.update({"css": "20261207u", "consent": "20261208a"})
tpl.head.__globals__["V"] = tpl.V
NAVI = ("/en/immigration/", "Immigration")
if NAVI not in tpl.NAV: tpl.NAV.insert(0, NAVI)

def card_en(u, t, s): return f'<a class="card" href="{u}"><b>{E(t)}</b><span>{E(s)}</span></a>'
for i, g in enumerate(EN):
    path = f"/en/immigration/{g['slug']}/"
    fr = f"/guides/{g['fr']}/"
    autres = [EN[(i + k) % len(EN)] for k in (1, 2, 3)]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": B + "/en/"},
            {"@type": "ListItem", "position": 2, "name": "Immigration", "item": B + "/en/immigration/"},
            {"@type": "ListItem", "position": 3, "name": g["card_t"], "item": B + path}]},
        tpl.faq_ld(g["faq"]),
        {"@type": "Article", "headline": g["h1"], "description": g["desc"], "inLanguage": "en", "datePublished": DATE, "dateModified": DATE,
         "author": {"@type": "Organization", "name": "PDF Démarches"}, "publisher": {"@type": "Organization", "name": "PDF Démarches"}, "mainEntityOfPage": B + path}]}
    main = (f'<main class="wrap">\n<nav class="crumbs" aria-label="Breadcrumb"><a href="/en/">Home</a> › <a href="/en/immigration/">Immigration</a> › <span>{E(g["card_t"])}</span></nav>\n'
            f'<h1>{E(g["h1"])}</h1>\n<p class="lead">{E(g["lead"])}</p>\n'
            '<p class="outil-lien" style="margin:14px 0;padding:10px 14px;background:#f3f7f5;border-radius:10px;font-size:15px">📎 Documents to upload to ANEF? <a href="/en/prepare-my-file/">Put them in the right format</a>, free and on your device.</p>\n'
            f'<div class="content">\n{g["content"]}\n{tpl.faq_html(g["faq"])}\n<p class="note">{E(g["sources"])} <a href="{fr}" hreflang="fr" lang="fr">Lire ce guide en français</a>.</p>\n'
            '<h2>See also</h2><div class="grid">' + card_en("/en/immigration/", "Immigration in France", "All guides: permits, visas, citizenship")
            + "".join(card_en(f"/en/immigration/{a['slug']}/", a["card_t"], a["card_s"]) for a in autres)
            + card_en("/en/understand-a-letter/", "Understand a French letter", "The AI explains it in plain English") + "</div>\n</div>\n</main>\n")
    tpl.page(path, fr, g["title"], g["desc"], main, og="accueil", ld=ld)

o = {e["fr"]: e for e in EN}
gr = lambda sl: '<div class="grid">' + "".join(card_en(f"/en/immigration/{o[s]['slug']}/", o[s]["card_t"], o[s]["card_s"]) for s in sl) + "</div>"
main = ('<main class="wrap">\n<nav class="crumbs" aria-label="Breadcrumb"><a href="/en/">Home</a> › <span>Immigration</span></nav>\n'
        '<h1>Immigration in France: your paperwork, in English</h1>\n<p class="lead">Visas, residence permits, the civic exam, family, citizenship: what to do, which documents to provide and what it costs in 2026, checked on official French websites.</p>\n'
        '<div class="content">\n<p>Most procedures are done on ANEF, the official portal for foreigners in France: <a href="https://administration-etrangers-en-france.interieur.gouv.fr" rel="noopener">administration-etrangers-en-france.interieur.gouv.fr</a>. The site is in French: these guides explain each step in plain English.</p>'
        '<p><a href="/immigration/" hreflang="fr" lang="fr">🇫🇷 Cette rubrique en français</a></p>'
        "<h2>Arriving and getting your permit</h2>" + gr(ordre[:4]) + "<h2>Staying for the long term</h2>" + gr(ordre[4:]) +
        "<h2>Tools for your file</h2>" + '<div class="grid">' + card_en("/en/understand-a-letter/", "Understand a French letter", "Prefecture or OFII letter explained in English")
        + card_en("/en/prepare-my-file/", "Prepare my file", "Every document in the right format") + card_en("/en/scan-a-document/", "Scan a document", "With your phone, no app")
        + card_en("/en/my-file/", "My file", "Never miss a permit expiry date") + card_en("/en/send-documents/", "Send documents securely", "Encrypted link with read receipt") + "</div>"
        '<p class="note">These guides are checked on service-public.gouv.fr and immigration.interieur.gouv.fr. They are not personalised legal advice: for a refusal or a complex case, contact an organisation that helps foreigners or a lawyer.</p>\n</div>\n</main>\n')
tpl.page("/en/immigration/", "/immigration/", "Immigration in France 2026: residence permit, visa, citizenship in English",
         "French residence permits, long-stay visa validation, civic exam, family reunification, resident card and naturalisation explained in English: steps, documents and 2026 fees.", main, og="accueil")

# ---------- sitemap ----------
sm = open(S + "sitemap.xml").read()
urls = ["/immigration/", "/en/immigration/"] + [f"/en/immigration/{e['slug']}/" for e in EN]
for u in urls:
    if B + u + "<" not in sm:
        sm = sm.replace("</urlset>", f"<url><loc>{B}{u}</loc><lastmod>{DATE}</lastmod><priority>0.7</priority></url></urlset>")
open(S + "sitemap.xml", "w").write(sm)
print("ok", len(FR), "guides FR,", len(EN), "guides EN, 2 rubriques")
