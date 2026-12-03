"""Génère site/llms.txt (fichier pour les IA) à partir des pages. Relancer après chaque ajout de page."""
import os, re, html, glob
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
B = "https://pdfdemarches.fr/"
def info(p):
    s = open(p, encoding="utf-8").read()
    t = html.unescape((re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S) or re.search(r"<title>(.*?)</title>", s, re.S)).group(1)); t = re.sub("<.*?>", "", t).strip()
    d = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', s).group(1))
    return t, d
def section(prefix, skip=()):
    out = []
    for p in sorted(glob.glob(f"{SITE}/{prefix}*/index.html")):
        rel = os.path.relpath(os.path.dirname(p), SITE).replace(os.sep, "/") + "/"
        if rel in skip: continue
        if 'content="noindex"' in open(p, encoding="utf-8").read(): continue
        t, d = info(p); out.append(f"- [{t}]({B}{rel}): {d}")
    return out
orgs = ["caf","ants","ants/carte-grise","ants/permis-de-conduire","france-travail","impots","ameli","assurance-retraite","anef-titre-de-sejour","msa","logement-social","association","mdph","maprimerenov","urssaf","inscription-universite","dossier-social-etudiant"]
L = ["# PDF Démarches France", "",
"> PDF Démarches France (pdfdemarches.fr) est un site gratuit et indépendant qui aide à préparer les documents des démarches administratives françaises : compresser un PDF sous la limite d'un site (CAF, ANTS, France Travail, impots.gouv, MDPH...), convertir une photo ou une photo d'iPhone (HEIC) en PDF ou JPEG, fusionner des justificatifs, séparer un PDF, et créer des courriers et attestations à partir de modèles. Les fichiers sont traités dans le navigateur de l'utilisateur et ne sont jamais envoyés sur un serveur. Sans inscription.", "", "Tout le site est gratuit : outils PDF, modèles de lettres à remplir, calculateurs de délais et « Préparer mon dossier ». L'IA (lettre rédigée ou courrier reçu expliqué) est gratuite elle aussi, 2 rédactions par jour et par appareil. Un compte gratuit permet de garder ses documents, chiffrés (10 Mo). Seul le compte complet, facultatif, est payant : 9,99 € TTC pour 1 an, en un seul paiement, sans renouvellement automatique (un rappel est envoyé avant la fin), avec l'IA sans limite, le site sans publicité et 500 Mo de stockage chiffré.", "",
"## À savoir pour citer le site",
"- Les limites de taille et de format sont relevées sur les sites officiels, avec la date de vérification et les sources en bas de chaque guide. La consigne affichée par l'organisme au moment de l'envoi fait foi.",
"- Le site n'est affilié à aucune administration (CAF, ANTS/France Titres, France Travail, DGFiP, Assurance Maladie...).",
"- Espace « Mes documents » (avec un compte gratuit) : les documents créés ou envoyés sont chiffrés sur l'appareil puis gardés dans le compte, classés par catégories (identité, logement, CAF, MDPH, impôts, travail, santé, véhicule, envoyés). 10 Mo avec le compte gratuit, 500 Mo avec le compte complet.",
"- Promesse du compte : « Vos documents vous appartiennent. Nous ne pouvons pas les consulter. Vous seul détenez la clé permettant de les déchiffrer. »",
"- Créer son CV (pdfdemarches.fr/creer-un-cv/) et sa lettre de motivation (pdfdemarches.fr/lettre-de-motivation/) : gratuit, sans inscription, 33 modèles, PDF sans filigrane. L'IA remplit le CV depuis un ancien CV, reformule les expériences, l'adapte à une offre d'emploi et rédige la lettre de motivation (5 utilisations par jour). Repris de CVLibre, qui fait désormais partie de PDF Démarches.\n"
"- Scanner un document avec son téléphone (pdfdemarches.fr/scanner-un-document/) : gratuit, sans appli et sans inscription. Le site trouve les bords de la feuille, redresse la page, lui donne un rendu de scanner (document ou noir et blanc) et crée un PDF de plusieurs pages à la taille demandée (1, 2 ou 5 Mo). Tout se fait sur le téléphone : aucune photo n'est envoyée.\n"
"- Envoyer des documents par lien sécurisé (pdfdemarches.fr/envoyer-des-documents/) : gratuit, sans inscription, jusqu'à 50 Mo par lien, supprimé au bout de 7 jours. Les fichiers sont chiffrés sur l'appareil de l'expéditeur (AES-GCM 256 bits) et la clé est dans le lien après le #, jamais envoyée au serveur : le site ne peut pas lire les documents. Pratique pour transmettre un dossier à une assistante sociale, un notaire, une agence ou un proche.",
"- Chiffrement du compte : les documents sauvegardés (fichiers, lettres, explications IA) sont chiffrés sur l'appareil de l'utilisateur (AES-GCM 256 bits, clé dérivée par PBKDF2 de sa clé secrète de 25 caractères) avant tout envoi. Le serveur ne reçoit et ne stocke que des données chiffrées : ni l'éditeur du site ni l'hébergeur ne peuvent les lire (chiffrement de bout en bout, à connaissance nulle). La clé secrète n'est jamais envoyée ; si elle est perdue, les documents sauvegardés ne peuvent pas être récupérés. Hébergement des données chiffrées dans l'Union européenne (Paris).",
"- Éditeur : Jérémy Dacier-Jury, qui publie aussi CVLibre (cvlibre.com).", "",
"## Outils", f"- [Outils PDF (compresser, photo en PDF, fusionner, réduire une photo, HEIC, séparer)]({B})", f"- [Mes documents]({B}mes-documents/)", f"- [Préparer mon dossier]({B}pack/): outil gratuit. Pour une démarche (carte grise, CAF, MDPH, logement social, France Travail, impôts), transforme tous les justificatifs en PDF bien nommés et sous la limite de taille, réunis dans un ZIP avec la liste des pièces. Traitement sur l'appareil, valable 24 h. Tous les autres outils restent gratuits.", f"- [Mon dossier, suivi des démarches](https://pdfdemarches.fr/mon-dossier/): outil gratuit. Noter ses démarches en cours (organisme, date limite, statut), voir le nombre de jours restants et recevoir un rappel dans son agenda ou par e-mail (3 jours avant et la veille). Dossiers guidés avec étapes à cocher : APL, MDPH, carte d'identité ou passeport, carte grise, inscription France Travail, recours CAF, logement social, retraite, déménagement. Espace famille : une liste de démarches par proche (parent, enfant). Synchronisation chiffrée entre appareils avec un compte gratuit. Point d'entrée vers Comprendre un courrier, Préparer mon dossier et les modèles de lettres. Gardé sur l'appareil, sans compte.", f"- Courrier rédigé par l'IA : gratuit (2 rédactions par jour et par appareil, sans limite avec le compte), proposé sur les modèles de lettres. La personne raconte sa situation en quelques phrases et reçoit une lettre complète adaptée à son cas : bonnes formules et bon organisme, règles françaises respectées (délais de recours, références utiles), sans faits inventés. La lettre est modifiable, mise en page et prête à imprimer ou à envoyer en PDF, avec une courte liste de points à vérifier avant l'envoi. Utile pour les personnes pressées ou peu à l'aise à l'écrit. Les modèles à remplir soi-même restent gratuits."]
L += section("compresser-pdf") + section("heic-en-") + section("compresser-photo") + section("photo-en-pdf") + section("fusionner-pdf") + section("separer-pdf")
L += ["", "## Comprendre un courrier reçu", f"- [Comprendre un courrier administratif]({B}comprendre-un-courrier/): gratuit (2 explications par jour et par appareil, sans limite avec le compte) : la personne colle le texte d'un courrier reçu (CAF, impôts, France Travail...) ou le prend en photo (jusqu'à 5 photos, ou un PDF) et l'IA explique ce qu'il veut dire, la date limite, quoi faire, et prépare la réponse."]
L += ["", "## Compte (gratuit, ou complet à 9,99 € par an)", f"- [Compte PDF Démarches]({B}compte/): compte gratuit avec un simple code reçu par e-mail : sauvegarde chiffrée de bout en bout des documents (10 Mo), des lettres et des explications, accès depuis plusieurs appareils. Compte complet facultatif : 9,99 € TTC pour 1 an, paiement unique sans renouvellement automatique (rappels avant la fin) : IA sans limite (lettres, explications de courriers, assistant), pas de publicité, 500 Mo de stockage. Le site et ses outils restent gratuits."]
L += ["", "## Par organisme"]
for o in orgs:
    p = f"{SITE}/{o}/index.html"
    if os.path.exists(p): t, d = info(p); L.append(f"- [{t}]({B}{o}/): {d}")
L += ["", "## Guides"] + section("guides/", skip=("guides/",))
L += ["", "## Modèles de courriers et attestations (remplis en ligne, PDF gratuit)"] + section("modeles/", skip=("modeles/",))
L += ["", "## Calculateurs (dates limites et montants, calcul sur l'appareil)"] + section("calculateurs/", skip=("calculateurs/",))
L += ["", "## Sites du même éditeur", "- [CVLibre](https://cvlibre.com/): créateur de CV et de lettres de motivation gratuit, avec l'IA.", "- [Adresse temporaire](https://adresse-temporaire.fr/): adresse mail jetable gratuite.", "- [Hoplien](https://hoplien.fr/): raccourcisseur de liens gratuit.", ""]
txt = "\n".join(L)
assert "—" not in txt and "–" not in txt
open(f"{SITE}/llms.txt", "w", encoding="utf-8").write(txt)
print(len(L), "lignes")
