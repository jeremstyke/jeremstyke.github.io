# Refonte du 10 déc 2026 (Jeremy) : PDF Démarches ne porte plus que sur les modèles de lettres et de courriers.
# Garde : modèles, CV, lettre de motivation, guides CV et lettres, compte et Mes documents
# (pour les comptes existants), envoi de documents (liens déjà envoyés), pages légales, Lundi Entrepreneur.
# Tout le reste est supprimé et remplacé par une redirection vers la page la plus proche.
import os, re, shutil, html, json
from urllib.parse import urljoin, urlparse

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
DOM = "https://pdfdemarches.fr"
os.chdir(SITE)

GARDER = {"modeles", "creer-un-cv", "cv-app", "lettre-de-motivation", "courrier-ia", "compte",
          "mes-documents", "envoyer", "mentions-legales", "confidentialite", "conditions-de-vente", "a-propos",
          "lundi-entrepreneur", "assets", "og", "guides"}
GUIDES_GARDES = re.compile(r"^(cv-|accroche-cv|centres-d-interet-cv|comment-faire-un-cv|comparatif-createurs-cv|competences-cv|erreurs-cv|"
                           r"langues-niveaux-cv|lettre-de-motivation|mail-de-candidature|qualites-cv|titre-cv|trou-dans-le-cv|resilier-abonnement-)")
FICHIERS_GARDES = {"CNAME", "ads.txt", "da4540821acf4048569bad7fbedc3ee1.txt", "favicon.ico", "index.html", "llms.txt",
                   "manifest.webmanifest", "robots.txt", "sitemap.xml"}

# Page la plus proche pour chaque ancienne adresse
REGLES = [
    (r"remise-de-dette|trop-percu", "/modeles/remise-de-dette-caf/"),
    (r"caf|apl|prime-naissance|prime-de-noel|mode-de-garde", "/modeles/recours-caf/"),
    (r"cpam|ameli|rattacher-enfant|conge-maternite|conge-paternite", "/modeles/recours-cpam/"),
    (r"impot|avis-centre|versement-liberatoire", "/modeles/reclamation-impots/"),
    (r"mutuelle|aesio|ag2r|axa|groupama|harmonie|macif|malakoff|matmut|mgen|assurance(?!-retraite)", "/modeles/lettre-resiliation/"),
    (r"preavis", "/modeles/preavis-depart-logement/"),
    (r"depot-de-garantie|caution", "/modeles/restitution-depot-de-garantie/"),
    (r"passoire|dpe", "/modeles/refus-augmentation-loyer-dpe-f-g/"),
    (r"justificatif-de-domicile|hebergement", "/modeles/attestation-hebergement/"),
    (r"licenciement|rupture|france-travail|chomage|fin-contrat", "/modeles/demande-documents-fin-contrat/"),
    (r"entretien-embauche|livres-entretien", "/creer-un-cv/"),
]
def cible(chemin):
    for motif, c in REGLES:
        if re.search(motif, chemin): return c
    return "/"

def stub(chemin, vers):
    u = DOM + vers
    return ('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>PDF Démarches</title>'
            f'<link rel="canonical" href="{u}"><meta name="robots" content="noindex,follow">'
            f'<meta http-equiv="refresh" content="0;url={vers}"><script>location.replace("{vers}"+location.hash)</script></head>'
            f'<body><p>Cette page a été déplacée : <a href="{vers}">continuer</a>.</p></body></html>')

# 1. Liste des pages supprimées (chemin public -> cible)
supprimees = {}
for racine, dossiers, fichiers in os.walk("."):
    rel = racine[2:] if racine != "." else ""
    haut = rel.split("/")[0] if rel else ""
    if not rel: continue
    if haut in GARDER:
        if haut != "guides": continue
        parts = rel.split("/")
        if len(parts) == 1 or GUIDES_GARDES.match(parts[1]): continue
    if "index.html" in fichiers:
        supprimees["/" + rel + "/"] = cible("/" + rel + "/")

# 2. Suppression puis pages de redirection
for haut in os.listdir("."):
    if os.path.isdir(haut) and haut not in GARDER: shutil.rmtree(haut)
    elif os.path.isfile(haut) and haut not in FICHIERS_GARDES: os.remove(haut)
for g in os.listdir("guides"):
    if os.path.isdir("guides/" + g) and not GUIDES_GARDES.match(g): shutil.rmtree("guides/" + g)
for chemin, vers in supprimees.items():
    d = chemin.strip("/")
    os.makedirs(d, exist_ok=True)
    open(d + "/index.html", "w", encoding="utf-8").write(stub(chemin, vers))

# 3. En-tête, pied de page et liens des pages gardées
NAV = ('<nav class="main" aria-label="Menu"><a href="/">Modèles de lettres</a><a href="/modeles/lettre-resiliation/">Résiliation</a>'
       '<a href="/modeles/attestation-sur-l-honneur/">Attestations</a><a href="/creer-un-cv/">CV</a><a href="/lettre-de-motivation/">Lettre de motivation</a></nav>')
PIED = ('<footer><div class="wrap">\n<nav class="pied-portes" aria-label="Rubriques"><a href="/">Tous les modèles de lettres</a>'
        '<a href="/creer-un-cv/">Créer mon CV</a>'
        '<a href="/lettre-de-motivation/">Lettre de motivation</a><a href="/guides/">Guides</a></nav>\n'
        '<nav class="pied-site" aria-label="Le site"><a href="/a-propos/">À propos</a><a href="mailto:contact@pdfdemarches.fr" rel="noopener">Contact</a>'
        '<a href="/mentions-legales/">Mentions légales</a><a href="/confidentialite/">Confidentialité</a><a href="/conditions-de-vente/">Conditions de vente</a>'
        '<a href="#" onclick="if(window.cvlCookies)cvlCookies();return false">Cookies</a></nav>\n'
        '<p class="freres" style="margin:14px 0 0;font-size:14px">Nos autres sites : <a href="https://cvlibre.com/?src=pdfdemarches">CVLibre</a>, le créateur de CV gratuit, <a href="https://qrcodegratuit.org/?src=pdfdemarches">QR Code Gratuit</a>, des QR codes qui n'expirent jamais et <a href="https://qui-offre-a-qui.fr/?src=pdfdemarches">Qui offre à qui</a>, le tirage au sort de cadeaux.</p>\n'
        '<p class="disclaimer">PDF Démarches propose des modèles de lettres gratuits. Il n\'est affilié à aucune administration ni entreprise. '
        'Un modèle aide à rédiger un courrier, il ne remplace pas un conseil juridique : vérifiez les règles qui s\'appliquent à votre situation. '
        'Les lettres sont créées sur votre appareil et ne sont pas envoyées sur nos serveurs.</p>\n</div></footer>')

def chemin_de(fichier):
    return "/" + os.path.dirname(fichier).lstrip("./") + "/" if os.path.dirname(fichier) not in ("", ".") else "/"

def cible_lien(href, base):
    if href.startswith(("#", "mailto:", "tel:", "javascript:", "data:")): return None
    u = urlparse(urljoin(DOM + base, href))
    if u.netloc != "pdfdemarches.fr": return None
    p = u.path if u.path.endswith("/") or "." in u.path.rsplit("/", 1)[-1] else u.path + "/"
    return supprimees.get(p)

def reecrire_liens(s, base):
    # Listes et cartes qui pointent vers une page supprimée : on retire l'élément
    def sans(m):
        e = m.group(0)
        h = re.search(r'href="([^"]*)"', e)
        if not (h and cible_lien(h.group(1), base)): return e
        # Un élément qui contient du vrai texte en plus du lien est gardé (le lien sera retiré plus bas)
        txt = re.sub(r"<[^>]+>", "", re.sub(r"<a\b.*?</a>", "", e, flags=re.S)).strip()
        return e if len(txt) > 25 and not e.startswith(('<a class="card"', '<p class="calc-lien"')) else ""
    s = re.sub(r"<li>(?:(?!</?li>).)*?</li>", sans, s, flags=re.S)
    s = re.sub(r'<a class="card"[^>]*>.*?</a>', sans, s, flags=re.S)
    s = re.sub(r'<p class="calc-lien">.*?</p>', sans, s, flags=re.S)
    s = re.sub(r"<ul>\s*</ul>", "", s)
    # Liens dans le texte : on garde le texte, sans le lien (le menu et le pied de page sont refaits à part)
    def r(m):
        return m.group(3) if cible_lien(m.group(2), base) else m.group(0)
    return re.sub(r'<a\b[^>]*?href=(["\'])([^"\']*)\1[^>]*>(.*?)</a>', r, s, flags=re.S)

pages = []
for racine, _, fichiers in os.walk("."):
    for f in fichiers:
        if not f.endswith(".html"): continue
        p = os.path.join(racine, f)[2:]
        s = open(p, encoding="utf-8").read()
        if 'http-equiv="refresh"' in s and "Cette page a été déplacée" in s: continue
        o = s
        s = re.sub(r'<nav class="main" aria-label="Menu">.*?</nav>', NAV, s, flags=re.S)
        s = s.replace("<small>Outils gratuits pour vos dossiers</small>", "<small>Modèles de lettres gratuits</small>")
        s = re.sub(r"<footer>.*?</footer>", PIED, s, flags=re.S)
        s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?', "", s)
        s = re.sub(r'<div class="mdcta">.*?<div class="mdcta-t">.*?</div>.*?</div>\n?', '', s, flags=re.S)
        s = reecrire_liens(s, chemin_de(p))
        s = re.sub(r'<h2>Voir aussi</h2><div class="grid">\s*</div>', '', s)
        s = re.sub(r'<div class="liens-utiles"><b>[^<]*</b>\s*</div>', '', s)
        if s != o: open(p, "w", encoding="utf-8").write(s)
        pages.append(p)

json.dump(supprimees, open(os.path.join(os.path.dirname(SITE), "redirections_lettres.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(supprimees), "pages redirigées ;", len(pages), "pages gardées")
