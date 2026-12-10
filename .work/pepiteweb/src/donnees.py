# Pépite web : données des fiches. Les notes viennent de l'analyse (table ms_sites, fichier analyses.json).
SITES = [
dict(slug="qr-code-gratuit", logo="/pepiteweb/img/logos/qr-code-gratuit.webp", nom="QR Code Gratuit", url="https://qrcodegratuit.org", cat="Outils en ligne", maison=True,
 accroche="Un générateur de QR code gratuit, sans inscription, dont les codes ne s'arrêtent jamais.",
 outils=["Claude", "GitHub Pages", "Supabase", "Railway", "Replicate"],
 texte="""<p>QR Code Gratuit crée des QR codes en quelques secondes, sans compte et sans limite. Sa promesse tient en une phrase : les codes statiques contiennent directement votre lien, ils sont fabriqués dans votre navigateur et ne passent par aucun serveur. Ils ne peuvent donc pas être coupés au bout d'une période d'essai, contrairement aux codes « gratuits » de certains générateurs qui redirigent vers une page payante après quelques jours.</p>
<p>Le site va bien au-delà du simple lien. On peut créer un QR code Wi-Fi qui connecte un invité sans lui dicter le mot de passe, une carte de contact, un SMS ou un e-mail prêt à envoyer. La personnalisation est gratuite : couleurs, forme des points, logo au centre, texte sous le code. Pour les commerces et les associations, la génération en masse transforme une liste ou un fichier Excel en dizaines de codes d'un coup.</p>
<p>Avec un compte gratuit, les codes dynamiques permettent de changer la destination après impression et de compter les scans, sans période d'essai. Le site propose aussi des QR codes artistiques générés par intelligence artificielle, et une série de guides pratiques sur les usages des QR codes, du menu de restaurant au faire-part.</p>"""),
dict(slug="pdf-demarches", logo="/pepiteweb/img/logos/pdf-demarches.webp", nom="PDF Démarches", url="https://pdfdemarches.fr", cat="Démarches et administration", maison=True,
 accroche="Pour préparer ses documents aux bonnes tailles avant de les envoyer à la CAF, aux impôts ou à l'ANTS.",
 outils=["Claude", "GitHub Pages", "Supabase", "Resend"],
 texte="""<p>PDF Démarches règle un problème que beaucoup découvrent au pire moment : le site d'un organisme refuse un justificatif parce qu'il est trop lourd ou dans le mauvais format. Le site propose une page par organisme (CAF, impôts, ANTS, France Travail, MDPH et d'autres) avec la taille et les formats attendus, et un outil déjà réglé pour réduire un PDF ou une photo à la bonne taille.</p>
<p>Point important pour des documents aussi personnels qu'un avis d'imposition ou une pièce d'identité : la réduction se fait sur l'appareil de l'utilisateur. Les fichiers ne sont pas envoyés sur un serveur pour être transformés. Un outil prépare aussi plusieurs pièces d'un coup, avec un fichier par justificatif, bien nommé et à la bonne taille.</p>
<p>Le site regroupe d'autres outils utiles aux démarches, comme un créateur de CV gratuit, et des guides qui expliquent pas à pas les démarches courantes. Il héberge aussi Lundi Entrepreneur, une lettre hebdomadaire gratuite pour créer et gérer son entreprise.</p>"""),
dict(slug="qui-offre-a-qui", logo="/pepiteweb/img/logos/qui-offre-a-qui.webp", nom="Qui offre à qui", url="https://qui-offre-a-qui.fr", cat="Vie pratique", maison=True,
 accroche="Le tirage au sort de cadeaux en ligne, gratuit et sans compte, pour un Secret Santa entre amis, en famille ou au bureau.",
 outils=["Claude", "GitHub Pages", "Supabase", "Resend"],
 texte="""<p>Qui offre à qui remplace le chapeau et les petits papiers. L'organisateur entre les prénoms des participants, le budget et la date de l'échange, indique au besoin des exclusions (un couple qui ne veut pas se tirer, par exemple), puis lance le tirage. Chaque participant reçoit son résultat en secret, par e-mail, ou par un lien privé à envoyer sur WhatsApp ou par SMS pour ceux qui ne veulent pas donner leur adresse.</p>
<p>L'organisateur n'est pas exclu du jeu : il ne voit pas les résultats des autres, seulement qui a déjà ouvert le sien, ce qui permet de relancer les retardataires sans rien dévoiler. Il n'y a aucun compte à créer, et le service est gratuit.</p>
<p>Le site aide aussi à trouver quoi offrir, avec des idées classées par budget, de 5 à 100 euros, des guides par type de personne et des listes d'envies que les participants peuvent remplir. Il sert toute l'année : échange du Nouvel An, anniversaire commun, départ en retraite, ange gardien entre collègues.</p>"""),
dict(slug="les-oiseaux-du-jardin", logo="/pepiteweb/img/logos/les-oiseaux-du-jardin.webp", nom="Les oiseaux du jardin", url="https://lesoiseauxdujardin.fr", cat="Maison et jardin", maison=True, partenaires=True,
 accroche="Des guides pour nourrir, loger et observer les oiseaux du jardin sans leur nuire.",
 outils=["Claude", "GitHub Pages", "Supabase"],
 texte="""<p>Les oiseaux du jardin s'adresse à tous ceux qui veulent accueillir les mésanges, rouges-gorges et autres moineaux chez eux, mais sans faire d'erreur. Le site est organisé par thème : nourrir les oiseaux (quelles graines, quelle mangeoire, à quelle saison), les loger (choisir et placer un nichoir), et les observer (jumelles, caméras de nichoir et mangeoires connectées).</p>
<p>Ses guides insistent sur ce qu'il ne faut pas faire autant que sur le matériel : les aliments à éviter, l'hygiène des mangeoires, l'emplacement qui protège des chats. Les comparatifs aident à choisir un équipement selon son jardin ou son balcon.</p>
<p>Le site contient des liens partenaires vers des boutiques en ligne : il peut toucher une commission sur certains achats, sans surcoût pour le lecteur.</p>"""),
dict(slug="vieillir-chez-soi", logo="/pepiteweb/img/logos/vieillir-chez-soi.webp", nom="Vieillir chez soi", url="https://vieillir-chez-soi.fr", cat="Santé et bien-être", maison=True, partenaires=True,
 accroche="Des guides pour adapter la maison d'un proche âgé et l'aider à rester chez lui en sécurité.",
 outils=["Claude", "GitHub Pages", "Supabase"],
 texte="""<p>Vieillir chez soi accompagne les familles qui veulent permettre à un parent ou un grand-parent de rester à son domicile le plus longtemps possible. Le site est organisé pièce par pièce et besoin par besoin : la salle de bain avec les sièges de douche et les barres d'appui, les déplacements avec les déambulateurs et rollators, la communication avec les téléphones adaptés aux seniors.</p>
<p>Chaque guide explique comment choisir un équipement selon la situation de la personne, et les points de sécurité à vérifier. L'objectif est concret : limiter les risques de chute et garder de l'autonomie au quotidien.</p>
<p>Le site contient des liens partenaires vers des boutiques en ligne : il peut toucher une commission sur certains achats, sans surcoût pour le lecteur.</p>"""),
dict(slug="ma-liste-bebe", logo="/pepiteweb/img/logos/ma-liste-bebe.webp", nom="Ma liste bébé", url="https://malistebebe.fr", cat="Shopping", maison=True, partenaires=True,
 accroche="Une checklist gratuite pour préparer sa liste de naissance pièce par pièce, et des conseils de parents.",
 outils=["Claude", "GitHub Pages", "Supabase"],
 texte="""<p>Ma liste bébé aide les futurs parents à faire leur liste de naissance sans rien oublier et sans acheter l'inutile. Le cœur du site est une checklist gratuite d'articles triés pièce par pièce : la chambre, la toilette, le repas, les sorties.</p>
<p>Des guides accompagnent les étapes clés : quoi prévoir avant la naissance, ce qui peut attendre, et comment comparer les différents services de listes en ligne. Des outils gratuits complètent l'ensemble pour organiser sa liste et la partager.</p>
<p>Le site contient des liens partenaires vers des boutiques en ligne : il peut toucher une commission sur certains achats, sans surcoût pour le lecteur.</p>"""),
dict(slug="ma-liste-mariage", logo="/pepiteweb/img/logos/ma-liste-mariage.webp", nom="Ma liste mariage", url="https://malistedemariage.fr", cat="Shopping", maison=True, partenaires=True,
 accroche="Une checklist gratuite d'idées de cadeaux pour composer sa liste de mariage en quelques minutes.",
 outils=["Claude", "GitHub Pages", "Supabase"],
 texte="""<p>Ma liste mariage aide les futurs mariés à composer une liste de cadeaux qui leur ressemble. Le site propose une checklist gratuite d'idées triées pièce par pièce, de la cuisine au salon, pour ne rien oublier et éviter les doublons.</p>
<p>Des guides expliquent comment préparer sa liste sereinement, quand la partager avec les invités et comment comparer les services de listes en ligne. Des outils gratuits permettent d'organiser et de partager sa liste.</p>
<p>Le site contient des liens partenaires vers des boutiques en ligne : il peut toucher une commission sur certains achats, sans surcoût pour le lecteur.</p>"""),
]

OUTILS = {
 "Claude": ("claude", "https://claude.ai", "l'assistant d'intelligence artificielle d'Anthropic, utilisé pour écrire du code, rédiger des contenus et automatiser des tâches."),
 "GitHub Pages": ("github-pages", "https://pages.github.com", "le service de GitHub qui héberge gratuitement des sites statiques directement depuis un dépôt de code."),
 "Supabase": ("supabase", "https://supabase.com", "une plateforme open source qui fournit une base de données PostgreSQL, l'authentification, le stockage de fichiers et des fonctions serveur."),
 "Resend": ("resend", "https://resend.com", "un service d'envoi d'e-mails pour les développeurs, utilisé pour les e-mails de confirmation et de notification."),
 "Railway": ("railway", "https://railway.com", "une plateforme qui déploie et héberge des applications et des services sans gérer de serveur soi-même."),
 "Replicate": ("replicate", "https://replicate.com", "un service qui permet d'utiliser des modèles d'intelligence artificielle, par exemple de génération d'images, par une simple API."),
}

CATS = ["Outils en ligne", "Démarches et administration", "Vie pratique", "Shopping", "Voyage et transport", "Cuisine", "Emploi et formation", "Santé et bien-être", "Loisirs et culture", "Créer et gérer un site", "Finances", "Maison et jardin", "Autre"]

# Les 17 vérifications : groupe, libellé, pourquoi, comment corriger.
CHECKS = [
 ("Sécurité", "https", "Connexion sécurisée (HTTPS)", "Sans HTTPS, le navigateur affiche « Non sécurisé » et les échanges peuvent être lus sur un Wi-Fi public.", "Activez le certificat SSL gratuit proposé par votre hébergeur (souvent Let's Encrypt)."),
 ("Sécurité", "redirection", "Redirection vers HTTPS", "Un visiteur qui tape l'adresse en http doit être envoyé automatiquement vers la version sécurisée.", "Activez la redirection HTTPS chez votre hébergeur. Sur GitHub Pages, cochez « Enforce HTTPS » dans les réglages Pages du dépôt."),
 ("Rapidité", "rapide", "Réponse du serveur rapide", "Une page qui tarde à répondre fait fuir les visiteurs avant même l'affichage.", "Activez un cache, allégez la page d'accueil ou changez pour un hébergement plus rapide."),
 ("Rapidité", "leger", "Page d'accueil légère", "Un code HTML trop lourd ralentit l'affichage, surtout sur téléphone.", "Retirez le code inutile et chargez le contenu secondaire plus tard."),
 ("Mobile et accessibilité", "mobile", "Adapté aux téléphones", "Sans la balise viewport, la page s'affiche en tout petit sur mobile.", "Ajoutez <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> dans l'en-tête."),
 ("Mobile et accessibilité", "langue", "Langue déclarée", "Les lecteurs d'écran et les moteurs de recherche ont besoin de connaître la langue de la page.", "Ajoutez l'attribut lang=\"fr\" à la balise html."),
 ("Mobile et accessibilité", "images", "Images décrites", "Le texte alternatif décrit les images aux personnes malvoyantes et aux moteurs de recherche.", "Ajoutez un attribut alt à chaque image, vide (alt=\"\") pour une image purement décorative."),
 ("Référencement", "titre", "Titre de page", "C'est le titre qui s'affiche dans les résultats de Google et dans l'onglet du navigateur.", "Donnez à chaque page un titre clair dans la balise title."),
 ("Référencement", "description", "Description pour Google", "La meta description sert souvent de texte sous le titre dans les résultats de recherche.", "Ajoutez une meta description de une à deux phrases qui donne envie de cliquer."),
 ("Référencement", "h1", "Titre principal (H1)", "Le titre H1 dit aux lecteurs et aux moteurs de quoi parle la page.", "Mettez le titre principal de la page dans une balise h1."),
 ("Référencement", "canonique", "Adresse canonique", "Elle indique à Google quelle adresse est la version officielle d'une page, pour éviter les doublons.", "Ajoutez <link rel=\"canonical\" href=\"adresse-de-la-page\"> dans l'en-tête."),
 ("Référencement", "indexable", "Visible par Google", "Une balise noindex oubliée retire la page des résultats de recherche.", "Retirez la balise robots noindex de la page d'accueil."),
 ("Référencement", "sitemap", "Plan du site (sitemap)", "Le sitemap liste les pages du site pour que les moteurs les trouvent plus vite.", "Publiez un fichier sitemap.xml et indiquez son adresse dans robots.txt."),
 ("Partage et image", "partage", "Aperçu sur les réseaux", "Les balises Open Graph donnent un titre et une image quand le lien est partagé.", "Ajoutez les balises og:title et og:image dans l'en-tête."),
 ("Partage et image", "favicon", "Icône du site", "La petite icône aide à reconnaître le site dans les onglets et les favoris.", "Ajoutez une icône avec <link rel=\"icon\">."),
 ("Confiance", "mentions", "Mentions légales", "En France, tout site doit permettre d'identifier son éditeur ou son hébergeur.", "Ajoutez une page de mentions légales, accessible depuis toutes les pages."),
 ("Confiance", "confidentialite", "Politique de confidentialité", "Elle explique quelles données sont collectées et comment, comme le demande le RGPD.", "Ajoutez une page de confidentialité, accessible depuis toutes les pages."),
]
