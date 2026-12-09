# Lundi Entrepreneur, la lettre du lundi de PDF Démarches, hébergée sur pdfdemarches.fr/lundi-entrepreneur/ (9 déc 2026, décision de Jeremy).
# Relançable. Lettres dans lundi_lettres.py (statut "brouillon" = page non indexée, "publiee" = dans l'archive et le sitemap).
import os, re, html, datetime, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, "site"); sys.path.insert(0, D)
from lundi_lettres import LETTRES
B = "https://pdfdemarches.fr"
E = lambda s: html.escape(s, quote=False)
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
def date_fr(d):
    x = datetime.date.fromisoformat(d); return f"{x.day} {MOIS[x.month - 1]} {x.year}"

def gabarit(titre, desc, url, h1, lead, corps, crumb, robots=None):
    s = open(os.path.join(S, "questions", "index.html"), encoding="utf-8").read()
    s = re.sub(r"<title>.*?</title>", f"<title>{E(titre)}</title>", s, count=1)
    s = re.sub(r'(<meta (?:name|property)="(?:description|og:description)" content=")[^"]*', lambda m: m.group(1) + E(desc), s)
    s = re.sub(r'(<meta property="og:(?:title|image:alt)" content=")[^"]*', lambda m: m.group(1) + E(h1), s)
    s = s.replace("https://pdfdemarches.fr/questions/", B + "/" + url)
    s = s.replace('"name": "Questions"', f'"name": "{crumb}"')
    s = re.sub(r'<script[^>]*src="[^"]*questions\.js[^"]*"[^>]*></script>', "", s)
    if robots:
        s = re.sub(r'<meta name="robots"[^>]*>', "", s)
        s = s.replace("<head>", f'<head><meta name="robots" content="{robots}">', 1)
    pre = "../" * url.count("/")
    main = (f'<main class="wrap">\n<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="/">Accueil</a> › '
            + ("" if url == "lundi-entrepreneur/" else '<a href="/lundi-entrepreneur/">Lundi Entrepreneur</a> › ')
            + f'<span>{E(crumb)}</span></nav>\n<h1>{E(h1)}</h1>\n<p class="lead">{E(lead)}</p>\n<div class="content">\n{corps}\n</div>\n</main>')
    return s[:s.index("<main")] + main + s[s.index("</main>") + 7:]

def w(url, contenu):
    p = os.path.join(S, url, "index.html"); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(contenu)

# Formulaire (même encart que sur les guides entreprise, mêmes règles : case non cochée, double confirmation)
FORM = open(os.path.join(D, "lundi_form.py"), encoding="utf-8").read()
ENCART = re.search(r'ENCART = """(.*?)"""', FORM, re.S).group(1)

pub = sorted([l for l in LETTRES if l["statut"] == "publiee"], key=lambda x: x["date"], reverse=True)
prochaine = next((l for l in sorted(LETTRES, key=lambda x: x["date"]) if l["date"] >= datetime.date.today().isoformat()), None)

RUBRIQUES = [("L'échéance", "Urssaf, impôts, CFE, TVA : la date de la semaine et comment la régler vite."),
    ("L'actu", "Les nouvelles règles et réformes qui vous concernent, avec la source officielle."),
    ("Le chiffre", "Plafonds, cotisations, seuils de TVA : les montants qui s'appliquent vraiment."),
    ("L'idée client", "Avis Google, relances, prix : une idée concrète à tester dans la semaine."),
    ("L'argent", "Impayés, trésorerie, banque : les bons réflexes pour dormir tranquille."),
    ("L'outil", "Un calculateur, un modèle de lettre ou un guide, gratuits sur PDF Démarches.")]
rub = "<ul>" + "".join(f"<li><b>{E(t)}</b> : {E(d)}</li>" for t, d in RUBRIQUES) + "</ul>"
arch = ("".join(f'<a class="card" href="/lundi-entrepreneur/{l["slug"]}/"><b>{E(l["titre"])}</b><span>Lundi {date_fr(l["date"])}</span></a>' for l in pub))
corps = (ENCART + "\n<h2>Ce que vous recevez chaque lundi</h2>" + rub
    + (f'<h2>Prochaine lettre : lundi {date_fr(prochaine["date"])}</h2><p>{E(prochaine["titre"])}</p>' if prochaine else "")
    + (f'<h2>Les lettres précédentes</h2><div class="grid">{arch}</div>' if pub else "")
    + "<h2>Nos engagements</h2><ul><li><b>Gratuit</b>, et ça le restera.</li><li><b>Une fois par semaine</b>, le lundi matin, jamais plus.</li>"
      "<li><b>Vérifié</b> : chaque information vient des sites officiels (service-public.fr, urssaf.fr, impots.gouv.fr).</li>"
      "<li><b>Transparent</b> : si un lien nous rapporte une commission, c'est écrit à côté.</li><li><b>Votre adresse reste chez nous</b> : ni vendue, ni prêtée. Désinscription en un clic.</li></ul>")
w("lundi-entrepreneur", gabarit("Lundi Entrepreneur : la lettre gratuite du lundi pour les indépendants | PDF Démarches",
    "Chaque lundi matin, une lettre courte et vérifiée pour les indépendants et petites entreprises : échéances, nouvelles règles, chiffres, idées clients et argent. Gratuit.",
    "lundi-entrepreneur/", "Lundi Entrepreneur, la lettre du lundi",
    "Chaque lundi matin, 5 minutes pour faire avancer votre entreprise : les échéances, les nouvelles règles, les chiffres qui comptent, et des idées concrètes pour trouver des clients et mieux gérer votre argent.",
    corps, "Lundi Entrepreneur"))

for l in LETTRES:
    p = l["statut"] == "publiee"
    w(f"lundi-entrepreneur/{l['slug']}", gabarit(f"{l['titre']} | Lundi Entrepreneur", l["chapo"][:155], f"lundi-entrepreneur/{l['slug']}/",
        l["titre"], l["chapo"], f'<p class="note">Lettre n°{l["num"]} · lundi {date_fr(l["date"])}</p>\n' + l["corps"] + "\n" + ENCART,
        f"Lettre n°{l['num']}", None if p else "noindex,nofollow"))

for slug, titre, texte in [
    ("confirmation", "C'est confirmé !", "<p>Votre inscription à Lundi Entrepreneur est confirmée. La prochaine lettre arrivera lundi matin dans votre boîte.</p><p>Astuce : ajoutez l'expéditeur PDF Démarches à vos contacts pour qu'elle ne tombe pas dans les indésirables.</p>"),
    ("desinscription", "Vous êtes désinscrit", "<p>Vous ne recevrez plus Lundi Entrepreneur. Une erreur ? Vous pouvez vous réinscrire à tout moment sur <a href=\"/lundi-entrepreneur/\">la page de la lettre</a>.</p>"),
    ("lien-invalide", "Ce lien ne marche plus", "<p>Ce lien a expiré ou a déjà été utilisé. Pour vous inscrire, recommencez depuis <a href=\"/lundi-entrepreneur/\">la page de la lettre</a>.</p>")]:
    w(f"lundi-entrepreneur/{slug}", gabarit(f"{titre} | Lundi Entrepreneur", titre, f"lundi-entrepreneur/{slug}/", titre, "", texte, titre, "noindex"))

# Sitemap : la page de la lettre et les lettres publiées
sm = os.path.join(S, "sitemap.xml"); s = open(sm, encoding="utf-8").read()
for u in ["lundi-entrepreneur/"] + [f"lundi-entrepreneur/{l['slug']}/" for l in pub]:
    if f"<loc>{B}/{u}</loc>" not in s:
        s = s.replace("</urlset>", f"<url><loc>{B}/{u}</loc></url></urlset>")
open(sm, "w", encoding="utf-8").write(s)

# Confidentialité : préciser la lettre du lundi (une fois)
cp = os.path.join(S, "confidentialite", "index.html"); c = open(cp, encoding="utf-8").read()
if "Lundi Entrepreneur" not in c:
    c = c.replace("Les e-mails sont envoyés avec Resend.</p>", "Les e-mails sont envoyés avec Resend. Pour Lundi Entrepreneur, la lettre du lundi, l'inscription se fait en cochant la case puis en confirmant par e-mail ; une inscription jamais confirmée est effacée après 30 jours.</p>", 1)
    open(cp, "w", encoding="utf-8").write(c)
print("lundi-entrepreneur :", len(LETTRES), "lettre(s),", len(pub), "publiée(s)")
