# 7 déc 2026 (Jeremy : « le site est trop brouillon ») : le site rangé derrière 5 portes,
# les mêmes dans le menu et sur l'accueil. Relançable sans risque (idempotent).
import os, re, sys
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "site")
P = lambda *a: os.path.join(root, *a)

MENU = ('<a href="/modeles/">Courriers</a><a href="/guides/">Démarches</a><a href="/calculateurs/">Calculs</a>'
        '<a href="/agences/">Agences</a><a href="/outils/">Outils</a><a href="/mes-documents/">Mes documents</a>')
PORTES = [
    ("/modeles/", "✉️", "Écrire un courrier", "Lettres types à remplir : CAF, impôts, logement, travail"),
    ("/guides/", "📚", "Comprendre une démarche", "Guides, questions des usagers et actus"),
    ("/calculateurs/", "🧮", "Calculer mes droits", "Préavis, congés, salaire, délais"),
    ("/agences/", "📍", "Trouver mon agence", "Caf, CPAM, France Travail, impôts, préfecture : adresse, horaires, avis"),
    ("/outils/", "🛠️", "Outils", "PDF, photos, CV, lettre de motivation, courrier expliqué par l'IA"),
]
TUILES = '<nav class="cats" aria-labelledby="cats-t"><h2 id="cats-t">Que cherchez-vous ?</h2><ul>' + "".join(
    f'<li><a href="{u}"><span class="cat-i" aria-hidden="true">{i}</span><b>{t}</b><small>{s}</small></a></li>' for u, i, t, s in PORTES) + "</ul></nav>"

def menu(s):
    def rep(m):
        lang = re.search(r'<a class="lang".*?</a>', m.group(2))
        return m.group(1) + MENU + (lang.group(0) if lang else "") + "</nav>"
    return re.sub(r'(<nav class="main"[^>]*>)(.*?)</nav>', rep, s, count=1, flags=re.S)

PIED = ('<nav class="pied-portes" aria-label="Rubriques">' + "".join(f'<a href="{u}">{t}</a>' for u, _, t, _ in PORTES) + '</nav>\n'
        '<nav class="pied-site" aria-label="Le site"><a href="/a-propos/">À propos</a><a href="mailto:contact@pdfdemarches.fr" rel="noopener">Contact</a>'
        '<a href="/mentions-legales/">Mentions légales</a><a href="/confidentialite/">Confidentialité</a><a href="/conditions-de-vente/">Conditions de vente</a>'
        '<a href="#" onclick="if(window.cvlCookies)cvlCookies();return false">Cookies</a></nav>')

def pied(s):
    # 7 déc 2026 (Jeremy : « le pied de page est horrible, trop de trucs ») : 5 portes + liens légaux, au lieu de 6 colonnes de liens.
    return re.sub(r'<div class="cols">.*?</div></div>', lambda m: PIED, s, count=1, flags=re.S)

def gabarit(titre, desc, url, h1, lead, corps, crumb):
    s = open(P("questions", "index.html"), encoding="utf-8").read()
    s = re.sub(r"<title>.*?</title>", f"<title>{titre}</title>", s, count=1)
    s = re.sub(r'(<meta (?:name|property)="(?:description|og:description)" content=")[^"]*', lambda m: m.group(1) + desc, s)
    s = re.sub(r'(<meta property="og:(?:title|image:alt)" content=")[^"]*', lambda m: m.group(1) + h1, s)
    s = s.replace("https://pdfdemarches.fr/questions/", "https://pdfdemarches.fr/" + url)
    s = s.replace('"name": "Questions"', f'"name": "{crumb}"')
    s = re.sub(r'<script[^>]*src="[^"]*questions\.js[^"]*"[^>]*></script>', "", s)
    main = (f'<main class="wrap">\n<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../">Accueil</a> › <span>{crumb}</span></nav>\n'
            f'<h1>{h1}</h1>\n<p class="lead">{lead}</p>\n<div class="content">\n{corps}\n</div>\n</main>')
    return s[:s.index("<main")] + main + s[s.index("</main>") + 7:]

def liste(items):
    return '<div class="grid">' + "".join(f'<a class="card" href="{u}"><b>{t}</b><span>{d}</span></a>' for u, t, d in items) + "</div>"

AGENCES = [("/avis-caf/", "Caf", "Les accueils Caf de votre département"), ("/avis-cpam/", "CPAM (Assurance maladie)", "Les accueils CPAM"),
           ("/avis-france-travail/", "France Travail", "Les agences France Travail"), ("/avis-centre-impots/", "Centres des impôts", "Les services des impôts des particuliers"),
           ("/avis-prefecture/", "Préfectures et sous-préfectures", "Titres de séjour, permis, cartes grises")]
OUTILS = [
    ("PDF et photos", [("/#outils", "Réduire, fusionner ou convertir un PDF", "Au bon poids pour CAF, ANTS, France Travail"),
        ("/compresser-photo/", "Compresser une photo", "JPG ou PNG trop lourd"), ("/modifier-pdf/", "Modifier un PDF", "Écrire, remplir et signer"),
        ("/remplir-un-pdf/", "Remplir un PDF", "Formulaire ou Cerfa"), ("/signer-un-pdf/", "Signer un PDF", "Sans imprimer"),
        ("/scanner-un-document/", "Scanner un document", "Avec votre téléphone, sans appli"), ("/heic-en-jpg/", "Convertir HEIC en JPG", "Photos d'iPhone refusées")]),
    ("Réduire un PDF à une taille précise", [(f"/compresser-pdf-{t}/", f"PDF de {t.replace('-', ' ').replace('ko', 'Ko').replace('mo', 'Mo')}", "Pour un site qui limite le poids des fichiers") for t in ("100-ko", "200-ko", "300-ko", "500-ko", "1-mo", "2-mo", "5-mo")]),
    ("Emploi", [("/creer-un-cv/", "Créer mon CV", "Gratuit, avec l'IA"), ("/lettre-de-motivation/", "Lettre de motivation", "Gratuite, avec l'IA")]),
    ("Courriers et dossiers", [("/comprendre-un-courrier/", "Comprendre un courrier", "L'IA vous explique un courrier de la CAF, des impôts..."),
        ("/pack/", "Préparer mon dossier", "Tous les justificatifs au bon format"), ("/envoyer-des-documents/", "Envoyer des documents", "Par lien sécurisé, avec accusé de lecture"),
        ("/mon-dossier/", "Mon dossier", "Suivre vos démarches"), ("/mes-documents/", "Mes documents", "Vos justificatifs gardés et chiffrés"),
        ("/verifier-iban/", "Vérifier un IBAN", "Validité, clé RIB et BIC")]),
]

def main():
    n = 0
    for d, _, fs in os.walk(root):
        if "/en" in d.replace(root, "", 1)[:3]: continue
        for f in fs:
            if not f.endswith(".html"): continue
            p = os.path.join(d, f); s = open(p, encoding="utf-8").read()
            if 'http-equiv="refresh"' in s or '<nav class="main"' not in s: continue
            t = pied(menu(s))
            if t != s: open(p, "w", encoding="utf-8").write(t); n += 1
    # Accueil : 5 tuiles
    h = open(P("index.html"), encoding="utf-8").read()
    h = re.sub(r'<nav class="cats".*?</nav>', TUILES, h, count=1, flags=re.S)
    # 7 déc 2026 (Jeremy) : on choisit d'abord son administration, l'outil (réglé pour elle) vient ensuite.
    if h.index('id="organismes"') > h.index('<div class="tool" id="outils"'):
        j = h.index('<h2 id="organismes">'); g = h.index('<div class="grid">', j); k = h.index("</div>", g) + 6
        intro, grille = h[j:g], h[g:k]
        cartes = re.findall(r'<a class="card".*?</a>', grille)
        bloc = (intro.replace("<h2 ", '<h2 style="margin-top:6px" ') + '<div class="grid">' + "".join(cartes[:8]) + "</div>"
                + (f'<details class="repli"><summary>Voir les {len(cartes) - 8} autres administrations</summary><div class="grid">' + "".join(cartes[8:]) + "</div></details>" if len(cartes) > 8 else "")
                + '\n<h2 id="reduire" style="margin-top:22px">Ou réduisez directement votre fichier</h2>\n')
        h = h[:j] + h[k:]
        t = h.index('<div class="tool" id="outils"')
        h = h[:t] + bloc + h[t:]
    h = h.replace('<p class="mdh-tool">Réduire ou convertir un fichier :</p>', "")
    open(P("index.html"), "w", encoding="utf-8").write(h)
    # Démarches (/guides/) : accès aux questions, actus et organismes
    g = open(P("guides", "index.html"), encoding="utf-8").read()
    if 'id="g-plus"' not in g:
        g = g.replace('<div class="content">', '<p id="g-plus" class="note">Aussi : <a href="/questions/">les questions des usagers</a> · <a href="/actus/">les actus des démarches</a> · <a href="/#organismes">toutes les démarches par organisme</a></p>\n<div class="content">', 1)
        open(P("guides", "index.html"), "w", encoding="utf-8").write(g)
    # Pages hubs
    os.makedirs(P("agences"), exist_ok=True)
    open(P("agences", "index.html"), "w", encoding="utf-8").write(gabarit(
        "Trouver mon agence Caf, CPAM, France Travail, impôts : adresse et avis", "Adresse, horaires, téléphone et avis des usagers sur les accueils Caf, CPAM, France Travail, centres des impôts et préfectures, partout en France.",
        "agences/", "Trouver mon agence", "Adresse, horaires, téléphone et avis des usagers, pour chaque accueil près de chez vous.", '<div id="dm-loc"></div>\n<h2>Toutes les agences par administration</h2>' + liste(AGENCES), "Agences"))
    os.makedirs(P("outils"), exist_ok=True)
    corps = "".join(f"<h2>{t}</h2>{liste(it)}" for t, it in OUTILS)
    open(P("outils", "index.html"), "w", encoding="utf-8").write(gabarit(
        "Outils gratuits pour vos démarches : PDF, photo, CV, courrier", "Tous les outils gratuits de PDF Démarches : réduire un PDF, compresser une photo, signer, scanner, créer un CV, comprendre un courrier avec l'IA.",
        "outils/", "Tous les outils", "Gratuits, sans inscription, et vos fichiers restent sur votre appareil.", corps, "Outils"))
    print(n, "pages : menu mis à jour")
main()
