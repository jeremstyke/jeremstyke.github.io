# 10 déc 2026 : textes alignés sur le nouveau PDF Démarches (modèles de lettres, sans IA, sans pub, sans outils PDF), titres et descriptions SEO.
import os, re, html
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site"); os.chdir(SITE)
REMPL = [
    (", l'IA qui reformule vos expériences et un PDF sans filigrane", ", un PDF sans filigrane"),
    ("sans inscription, l'IA reformule vos expériences et le PDF est", "sans inscription, et le PDF est"),
    (" avec l'IA (33 modèles", " (33 modèles"),
    ("Gratuit, avec l'IA, PDF prêt", "Gratuit, PDF prêt"),
    ("lettre de motivation</a> avec l'IA.", "lettre de motivation</a>."),
    ("Notez la date d'envoi dans Mon dossier, et si", "Notez la date d'envoi, et si"),
    (" Le site est financé par la publicité.", ""), ("Lettre de motivation avec l'IA</a>", "Lettre de motivation gratuite</a>"),
    ("Les outils PDF, les modèles et les calculateurs restent utilisables sans compte.", "Les modèles de lettres restent utilisables sans compte."),
    ("Les outils PDF, les modèles de lettres, les calculateurs et « Mes documents » sont gratuits", "Les modèles de lettres, le CV et « Mes documents » sont gratuits"),
    (", et l'IA vous aide à remplir les rubriques", ""), ("Rédigée avec l'IA, gratuite", "Gratuite, prête à télécharger en PDF"), (" Le site vit de la publicité.", ""),
    ("<li><b>L'IA sans limite</b> pour vos lettres et vos courriers.</li><li><b>Pas de publicité.</b></li>", ""),
]
n = 0
for r, _, fs in os.walk("."):
    for f in fs:
        if not f.endswith(".html"): continue
        p = os.path.join(r, f); s = open(p, encoding="utf-8").read()
        if 'http-equiv="refresh"' in s: continue
        o = s
        for a, b in REMPL: s = s.replace(a, b)
        s = re.sub(r'<(div|p)[^>]*>\s*<b>Option IA\s*:</b>.*?</\1>\s*', "", s, flags=re.S)
        s = re.sub(r"<li><b>Option IA</b>.*?</li>", "", s, flags=re.S)
        s = re.sub(r"<p>[^<]*(?:(?!</p>).)*?href=\"(?:\.\./)*#outils\"(?:(?!</p>).)*</p>\s*", "", s, flags=re.S)
        s = re.sub(r"<h2>Ensuite</h2><p>Une fois votre document créé.*?</p>", "", s, flags=re.S)
        if s != o: open(p, "w", encoding="utf-8").write(s); n += 1

def meta(p, titre=None, desc=None):
    s = open(p, encoding="utf-8").read()
    if titre:
        s = re.sub(r"<title>.*?</title>", f"<title>{html.escape(titre, quote=False)}</title>", s, count=1)
        s = re.sub(r'(<meta property="og:title" content=")[^"]*"', lambda m: m.group(1) + html.escape(titre) + '"', s)
    if desc:
        s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*"', lambda m: m.group(1) + html.escape(desc) + '"', s)
    open(p, "w", encoding="utf-8").write(s)
meta("index.html", "Modèles de lettres gratuits à remplir en PDF | PDF Démarches",
     "Modèles de lettres gratuits : résiliation, attestation sur l'honneur, autorisation parentale, préavis, réclamation. Remplissez et téléchargez en PDF.")
meta("en/index.html", "French letter templates explained in English | PDF Démarches",
     "Free French letter templates explained in English for expats: cancel a contract, notice to leave, deposit, CAF appeal. Download in French as a PDF.")
d = "Lettre au diagnostiqueur pour contester un DPE : modèle gratuit à remplir et télécharger en PDF, avec les points à vérifier et les recours possibles."
if os.path.exists("modeles/contestation-dpe-diagnostiqueur/index.html") and len(re.search(r'<meta name="description" content="([^"]*)"', open("modeles/contestation-dpe-diagnostiqueur/index.html").read()).group(1)) > 160:
    meta("modeles/contestation-dpe-diagnostiqueur/index.html", None, d)
# Lettre de motivation : introduction sans IA
p = "lettre-de-motivation/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r"Indiquez le poste et collez l'annonce\. L'IA rédige une première version à partir de votre parcours\. Relisez-la, corrigez-la, puis téléchargez-la en PDF\.",
           "Remplissez vos coordonnées, celles du recruteur et le texte de votre lettre, puis téléchargez-la en PDF, prête à envoyer.", s)
s = re.sub(r"\s*Le texte est généré par une intelligence artificielle : vous restez responsable de ce que vous envoyez\.", "", s)
open(p, "w", encoding="utf-8").write(s)
# Pages utilitaires : pas dans Google
for p in ["courrier-ia/retour/index.html", "envoyer/index.html"]:
    if not os.path.exists(p): continue
    s = open(p, encoding="utf-8").read()
    u = "https://pdfdemarches.fr/" + os.path.dirname(p) + "/"
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{u}">', s)
    if '<link rel="canonical"' not in s: s = s.replace("</title>", f'</title><link rel="canonical" href="{u}">', 1)
    if "noindex" not in s: s = s.replace("</title>", '</title><meta name="robots" content="noindex">', 1)
    open(p, "w", encoding="utf-8").write(s)
print(n, "pages corrigées")
