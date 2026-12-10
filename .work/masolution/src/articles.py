# Articles de Ma solution. Chaque article : un problème, la solution, le site qui l'apporte.
# Les 3 premiers (10 déc 2026) présentent les sites de la même équipe : c'est dit dans l'article (transparence).
ARTICLES = [
dict(slug="qr-code-qui-arrete-de-marcher", date="2026-12-10", cat="Outils web",
titre="Mon QR code ne marche plus au bout de 14 jours : pourquoi, et comment l'éviter",
desc="Beaucoup de générateurs « gratuits » coupent votre QR code après un essai. Pourquoi ça arrive, comment le réparer, et la solution qui ne s'arrête jamais.",
probleme="Vous avez créé un QR code gratuit, imprimé vos flyers ou votre menu, et deux semaines plus tard le code ouvre une page qui vous demande de payer un abonnement.",
solution="Utiliser un QR code statique, qui contient directement votre lien : il ne dépend d'aucun service et ne peut pas être coupé. C'est ce que propose QR Code Gratuit, sans inscription.",
site="QR Code Gratuit", url="https://qrcodegratuit.org/?utm_source=masolution", maison=True,
corps="""<h2>Ce qui se passe vraiment</h2>
<p>Il existe deux sortes de QR codes. Le <b>QR code statique</b> contient votre lien directement dans son dessin : quand on le scanne, le téléphone va droit sur votre site. Le <b>QR code dynamique</b> contient un lien vers le service qui l'a créé, et ce service redirige ensuite vers votre site.</p>
<p>Le dynamique a un avantage réel : on peut changer la destination après l'impression et compter les scans. Mais il a aussi un point faible : si le service arrête la redirection, votre code imprimé ne mène plus nulle part. C'est exactement ce que font certains générateurs : ils créent par défaut un code dynamique « gratuit », puis coupent la redirection à la fin d'une période d'essai et demandent un abonnement pour la rétablir.</p>
<h2>Comment savoir quel QR code vous avez</h2>
<p>Scannez votre code et regardez l'adresse qui s'affiche avant d'ouvrir la page. Si c'est l'adresse de votre site, le code est statique : il ne peut pas être coupé. Si c'est l'adresse du générateur, avec une suite de lettres et de chiffres, le code est dynamique : il dépend de ce service.</p>
<h2>Que faire si votre code est déjà coupé</h2>
<ul><li><b>Ne payez pas dans la précipitation.</b> Lisez les conditions : souvent, l'abonnement se renouvelle tout seul et coûte bien plus cher que prévu.</li>
<li><b>Créez un nouveau code statique</b> vers votre vrai lien, et collez-le par-dessus l'ancien sur vos supports : une étiquette autocollante suffit pour un menu ou une vitrine.</li>
<li><b>Si vous avez payé sans le vouloir</b>, résiliez par écrit, et voyez avec votre banque pour un prélèvement non autorisé. Vous pouvez aussi signaler la pratique sur SignalConso, le site de la DGCCRF.</li></ul>
<h2>La solution : un QR code qui ne dépend de personne</h2>
<p>Pour un lien qui ne changera pas (votre site, votre page Instagram, votre menu en ligne), un code statique suffit et ne s'arrêtera jamais. C'est le choix par défaut sur <b>QR Code Gratuit</b> : le code est créé dans votre navigateur, il contient votre lien, et rien ne passe par les serveurs du site. Même si le site disparaissait un jour, votre code continuerait de marcher.</p>
<p>Le site permet aussi de personnaliser le code sans payer : couleurs, forme des points, logo au centre, texte en dessous. Il fait aussi les QR codes Wi-Fi, carte de contact, SMS ou e-mail, et la génération en masse depuis une liste ou un fichier Excel.</p>
<h2>Et si vous avez vraiment besoin de changer le lien plus tard ?</h2>
<p>Le code dynamique reste utile, par exemple pour un menu qui change souvent d'adresse. L'important est de savoir chez qui il est hébergé, et à quelles conditions. Sur QR Code Gratuit, les codes dynamiques sont gratuits avec un compte gratuit, avec les statistiques de scans, sans période d'essai.</p>
<h2>Les bons réflexes avant d'imprimer</h2>
<ul><li>Scannez le code avec deux téléphones différents.</li>
<li>Vérifiez l'adresse qui s'affiche au scan.</li>
<li>Gardez des points foncés sur un fond clair, et une marge blanche autour.</li>
<li>Imprimez une épreuve à la taille réelle avant une grande série.</li></ul>"""),

dict(slug="pdf-trop-lourd-caf", date="2026-12-10", cat="Démarches",
titre="La CAF refuse mon PDF trop lourd : la solution en 30 secondes",
desc="Sur caf.fr, un envoi ne doit pas dépasser 10 Mo. Comment réduire un PDF ou une photo sans rien installer, et sans envoyer vos documents sur un serveur.",
probleme="Vous devez envoyer un justificatif à la CAF, mais le site refuse votre fichier : trop lourd. Souvent un scan ou une photo de téléphone, qui pèse plusieurs mégaoctets.",
solution="Réduire le fichier avant l'envoi, en visant environ 1 Mo par document. PDF Démarches le fait gratuitement, directement sur votre appareil, avec la bonne taille déjà réglée pour la CAF.",
site="PDF Démarches", url="https://pdfdemarches.fr/caf/?utm_source=masolution", maison=True,
corps="""<h2>Les règles de la CAF</h2>
<p>Sur caf.fr ou dans l'application « Caf - Mon Compte », l'ensemble des fichiers d'un même envoi ne doit pas dépasser <b>10 Mo</b>. Les formats acceptés sont le PDF, le JPG, le JPEG, le PNG et le GIF, avec un seul type de document par envoi. Un nombre de pages maximum est aussi fixé pour chaque document : une carte d'identité compte par exemple deux pages, recto et verso.</p>
<p>Le bon réglage est donc de viser environ <b>1 Mo par fichier</b>. Vous pouvez ainsi joindre plusieurs documents sans dépasser la limite de l'envoi.</p>
<h2>Pourquoi vos fichiers sont si lourds</h2>
<p>Une photo prise avec un téléphone récent pèse souvent 3 à 5 Mo. Un scan en haute résolution, en couleur, peut dépasser 10 Mo pour quelques pages. Ces fichiers sont bien plus précis que nécessaire pour qu'un agent lise un justificatif.</p>
<h2>La solution : réduire le fichier avant l'envoi</h2>
<p>Réduire un PDF consiste à recompresser les images qu'il contient. Le texte reste lisible, mais le fichier devient beaucoup plus léger. Sur <b>PDF Démarches</b>, la page CAF propose un outil où la taille maximale est déjà réglée :</p>
<ul><li>Choisissez votre PDF ou vos photos avec le bouton, ou glissez-les dans le cadre.</li>
<li>Vérifiez la taille maximale proposée pour la CAF.</li>
<li>Cliquez sur le bouton pour réduire, puis téléchargez le fichier. Son nom est nettoyé, sans accents ni espaces.</li></ul>
<p>Point important pour des documents personnels : la réduction se fait <b>sur votre appareil</b>. Vos fichiers ne sont pas envoyés sur un serveur pour être transformés.</p>
<h2>Envoyer le document dans Mon Compte</h2>
<p>Dans Mon Compte, ouvrez « Mes démarches », puis l'onglet des documents à transmettre. Ajoutez le fichier réduit, vérifiez avec l'aperçu que tout est lisible, puis continuez. Le document envoyé apparaît ensuite dans votre espace.</p>
<h2>Plusieurs justificatifs à envoyer ?</h2>
<p>La CAF préfère un fichier par document plutôt qu'un gros PDF qui mélange tout. Si vous avez plusieurs pièces à préparer, PDF Démarches propose aussi un outil qui les prépare d'un coup : un PDF par pièce, bien nommé et à la bonne taille. Le site fait la même chose pour d'autres organismes, comme les impôts, l'ANTS, France Travail ou la MDPH, avec leurs limites à eux.</p>
<h2>Les erreurs à éviter</h2>
<ul><li><b>Réduire trop fort</b> : vérifiez que le texte reste lisible avant d'envoyer.</li>
<li><b>Mélanger plusieurs documents</b> dans un seul fichier, alors que la CAF attend un fichier par pièce.</li>
<li><b>Envoyer une photo floue ou de travers</b> : mieux vaut refaire la photo bien à plat, à la lumière du jour.</li></ul>"""),

dict(slug="tirage-secret-santa-a-distance", date="2026-12-10", cat="Vie pratique",
titre="Organiser un Secret Santa quand on ne peut pas se réunir : la solution",
desc="Collègues en télétravail, famille éloignée : comment tirer les noms au sort en ligne, sans que personne ne triche, et organiser l'échange à distance.",
probleme="Vous voulez organiser un Père Noël secret, mais tout le monde n'est pas au même endroit. Impossible de tirer les noms dans un chapeau, et l'organisateur ne veut pas connaître tous les résultats.",
solution="Faire le tirage en ligne : chacun reçoit son résultat en secret, par e-mail ou par lien privé. Qui offre à qui le fait gratuitement, sans créer de compte.",
site="Qui offre à qui", url="https://qui-offre-a-qui.fr/?utm_source=masolution", maison=True,
corps="""<h2>Pourquoi le chapeau ne suffit plus</h2>
<p>Le tirage dans un chapeau a deux défauts. Il faut que tout le monde soit présent, ce qui devient rare avec le télétravail et les familles éloignées. Et quand l'organisateur tire les papiers lui-même pour les absents, il connaît une partie des résultats, ce qui gâche la surprise pour lui.</p>
<h2>La solution : un tirage en ligne</h2>
<p>Sur <b>Qui offre à qui</b>, l'organisateur entre les prénoms des participants, le budget et la date de l'échange, puis lance le tirage. Chaque participant reçoit son résultat en secret, par e-mail ou par un lien privé, et découvre à qui il doit faire un cadeau. Personne n'a besoin de créer de compte, et c'est gratuit.</p>
<p>L'organisateur peut suivre qui a déjà ouvert son résultat, sans voir les noms tirés. Il peut donc relancer les retardataires sans rien savoir des associations.</p>
<h2>Organiser l'échange à distance</h2>
<ul><li><b>Livraison directe</b> : chacun fait livrer le cadeau chez son destinataire. Il faut connaître son adresse : demandez-la discrètement à l'organisateur.</li>
<li><b>Livraison au bureau</b> : pratique entre collègues, les cadeaux attendent à l'accueil.</li>
<li><b>Dépôt chez l'organisateur</b>, qui redistribue tout le jour de la rencontre.</li></ul>
<p>Pour l'ouverture, un créneau de 30 minutes en visio suffit : chacun ouvre son cadeau devant la caméra et essaie de deviner qui le lui offre.</p>
<h2>Les pièges à éviter</h2>
<ul><li><b>Commander trop tard</b> : en décembre, comptez au moins une semaine de livraison.</li>
<li><b>Un budget flou</b> : fixez un montant clair, et dites si les frais de port sont compris.</li>
<li><b>Des cadeaux fragiles ou périssables</b> : préférez ce qui voyage bien.</li></ul>
<h2>Pas d'idée de cadeau ?</h2>
<p>Le même site propose des idées classées par budget, de 5 à 100 euros, et un assistant qui suggère des idées à partir d'une courte description de la personne. Il permet aussi aux participants de noter leurs envies, pour éviter les cadeaux qui finissent au fond d'un placard.</p>
<h2>Et en dehors de Noël ?</h2>
<p>Le même principe marche pour un échange de cadeaux au Nouvel An, un anniversaire commun, un départ en retraite ou un jeu de l'ange gardien entre collègues. Le tirage reste secret, et l'organisateur peut participer comme les autres.</p>"""),
dict(slug="vendre-en-ligne-sans-payer-cinq-outils", date="2026-12-10", cat="Vendre en ligne",
titre="Vendre en ligne sans payer cinq abonnements : la solution tout-en-un",
desc="Page de vente, e-mails, paiement, formation : quand les abonnements s'additionnent avant même la première vente. Une solution gratuite pour démarrer.",
probleme="Vous voulez vendre un produit, une formation ou un service en ligne. Il vous faut une page de vente, un outil d'e-mails, un paiement, parfois un espace membre : autant d'abonnements qui s'additionnent avant même votre première vente.",
solution="Regrouper tout dans un seul outil qui a une offre gratuite pour démarrer. Systeme.io réunit pages de vente, e-mails, paiements et formations, avec un plan gratuit sans carte bancaire.",
site="Systeme.io", url="https://systeme.io/fr?sa=saf63423d0e3bb82b406a7beae792cc107", maison=False, affilie=True,
corps="""<h2>Le piège des outils qui s'empilent</h2>
<p>Quand on lance une activité en ligne, on commence souvent par un outil pour créer sa page, puis un autre pour envoyer des e-mails, un troisième pour encaisser, un quatrième pour héberger une formation. Chacun a son abonnement, ses réglages et ses connexions à maintenir. Le budget grimpe avant même d'avoir vendu quoi que ce soit, et une connexion qui casse entre deux outils peut faire perdre des ventes sans que vous le sachiez.</p>
<h2>La solution : un seul outil pour tout</h2>
<p><b>Systeme.io</b> est une plateforme qui regroupe dans un même compte les tunnels de vente (pages de capture et de vente), l'e-mailing, les automatisations, les formations en ligne, le blog et la boutique, sur une même liste de contacts. L'éditeur indique que toutes les fonctionnalités sont disponibles sur tous les plans, y compris le gratuit : les plans payants augmentent seulement les limites (nombre de contacts, de tunnels, de formations).</p>
<p>Le plan gratuit, sans carte bancaire, inclut selon le site de l'éditeur jusqu'à 2 000 contacts et des e-mails illimités. Pour quelqu'un qui teste une idée, c'est souvent assez pour savoir si le produit se vend avant de payer quoi que ce soit.</p>
<h2>Pour qui c'est adapté</h2>
<ul><li><b>Formateurs et coachs</b> qui veulent vendre une formation en ligne avec un espace membre.</li>
<li><b>Créateurs de produits numériques</b> : guides, modèles, ateliers.</li>
<li><b>Indépendants</b> qui veulent une page de présentation et une liste d'e-mails sans technique.</li></ul>
<p>Si vous avez déjà une boutique e-commerce avec beaucoup de produits physiques et de stock, un outil spécialisé dans l'e-commerce restera sans doute plus adapté.</p>
<h2>Comment démarrer sans se perdre</h2>
<ul><li>Créez un compte gratuit et commencez par une seule page : une page de capture qui propose un contenu gratuit contre une adresse e-mail.</li>
<li>Écrivez une courte suite d'e-mails de bienvenue, envoyée automatiquement aux nouveaux inscrits.</li>
<li>Ajoutez ensuite votre page de vente et le paiement, une fois que vous avez quelques dizaines d'inscrits.</li>
<li>Ne passez à un plan payant que lorsque vous atteignez vraiment une limite.</li></ul>
<h2>Les points à vérifier avant de vous lancer</h2>
<ul><li><b>Les limites du plan gratuit</b> : vérifiez sur la page des tarifs de l'éditeur le nombre de pages, de tunnels et de formations inclus, qui peuvent évoluer.</li>
<li><b>Votre nom de domaine</b> : pour paraître sérieux, reliez votre propre domaine plutôt qu'une adresse de l'éditeur.</li>
<li><b>Les règles d'e-mailing</b> : n'envoyez des e-mails qu'aux personnes qui se sont inscrites, avec un lien de désinscription dans chaque message.</li></ul>""",
),

dict(slug="mon-site-n-apparait-pas-sur-google", date="2026-12-10", cat="Référencement",
titre="Mon site n'apparaît pas sur Google : comment trouver pourquoi, gratuitement",
desc="Votre site ou une page reste introuvable sur Google ? L'outil gratuit de Google vous dit si elle est indexée, pourquoi elle ne l'est pas, et comment la faire explorer.",
probleme="Votre site est en ligne depuis des semaines, mais quand vous tapez son nom ou le titre d'une page dans Google, rien n'apparaît. Vous ne savez pas si Google le connaît, s'il est bloqué ou s'il faut juste attendre.",
solution="Utiliser la Search Console, l'outil gratuit de Google pour les propriétaires de sites. Son outil d'inspection d'URL indique si une page est indexée, pourquoi elle ne l'est pas, et permet de demander son exploration.",
site="Google Search Console", url="https://search.google.com/search-console", maison=False,
corps="""<h2>Pourquoi une page peut rester invisible</h2>
<p>Pour apparaître dans les résultats, une page doit d'abord être découverte par Google, puis explorée, puis ajoutée à son index. Un problème à n'importe quelle étape la rend invisible : Google ne connaît pas encore la page, elle est bloquée par un réglage du site, elle est considérée comme une copie d'une autre page, ou elle n'a pas encore été traitée.</p>
<h2>La solution : la Search Console</h2>
<p>La <b>Search Console</b> est l'outil gratuit de Google qui aide les propriétaires de sites à comprendre comment leur contenu apparaît dans la recherche. Une fois votre site ajouté et vérifié, vous avez accès à deux outils essentiels :</p>
<ul><li><b>L'outil d'inspection d'URL</b> : il donne l'état d'indexation actuel d'une page, permet de tester la version en ligne, et de demander à Google d'explorer la page.</li>
<li><b>Le rapport sur les sitemaps</b> : envoyer votre sitemap, la liste de vos pages, peut accélérer la découverte de votre site.</li></ul>
<h2>Pas à pas pour une page introuvable</h2>
<ul><li>Ajoutez votre site dans la Search Console et suivez la vérification proposée.</li>
<li>Collez l'adresse de la page dans la barre d'inspection en haut de l'écran.</li>
<li>Lisez l'état : la page est indexée, ou non, avec la raison donnée par Google.</li>
<li>Si une erreur est indiquée, corrigez-la, puis testez la version en ligne de la page.</li>
<li>S'il n'y a pas d'erreur, demandez l'indexation avec le bouton prévu.</li></ul>
<p>Google précise qu'il n'existe pas de bouton pour faire retraiter tout un site d'un coup : la demande se fait page par page. Pour beaucoup de pages, le sitemap est la bonne méthode. Et même avec une demande, la prise en compte prend souvent quelques jours.</p>
<h2>Les causes les plus fréquentes</h2>
<ul><li><b>Le site est trop récent</b> : Google n'a pas encore découvert les pages. Envoyez le sitemap et faites des liens entre vos pages.</li>
<li><b>Une page en double</b> : Google n'affiche que la version qu'il juge principale. L'inspection d'URL vous dit quelle page il a retenue.</li>
<li><b>Un blocage involontaire</b> : une balise ou un réglage qui interdit l'indexation, souvent oublié après la création du site.</li>
<li><b>Une page trop pauvre</b> : une page presque vide ou très proche d'une autre a moins de chances d'être indexée.</li></ul>
<h2>Bon à savoir</h2>
<p>La Search Console est gratuite et ne nécessite aucune compétence technique pour l'inspection d'URL. Elle ne fait pas monter un site dans les résultats à elle seule : elle vous dit ce qui bloque, et c'est à vous de corriger. Bing propose un outil équivalent, Bing Webmaster Tools, utile pour être aussi visible sur Bing.</p>""",
),

dict(slug="site-non-securise-https-gratuit", date="2026-12-10", cat="Sécurité",
titre="Mon site affiche « Non sécurisé » : obtenir un certificat HTTPS gratuit",
desc="Le navigateur affiche « Non sécurisé » à côté de votre adresse ? Un certificat HTTPS gratuit règle le problème. Ce qu'il faut savoir sur Let's Encrypt.",
probleme="Quand on ouvre votre site, le navigateur affiche « Non sécurisé » à côté de l'adresse. Vos visiteurs hésitent, surtout sur une page avec un formulaire, et vous pensez qu'un certificat coûte cher.",
solution="Installer un certificat HTTPS gratuit de Let's Encrypt, une autorité de certification à but non lucratif, renouvelé automatiquement. La plupart des hébergeurs le proposent en un clic.",
site="Let's Encrypt", url="https://letsencrypt.org/fr/", maison=False,
corps="""<h2>Pourquoi ce message apparaît</h2>
<p>Un site en HTTP simple échange les données en clair entre le visiteur et le serveur. Les navigateurs le signalent avec la mention « Non sécurisé ». En HTTPS, la connexion est chiffrée grâce à un certificat, et le message disparaît. Pour un site avec un formulaire de contact, une connexion ou un paiement, c'est indispensable.</p>
<h2>La solution : un certificat gratuit</h2>
<p><b>Let's Encrypt</b> est une autorité de certification gérée par l'ISRG, un organisme à but non lucratif. Elle délivre gratuitement des certificats HTTPS depuis 2015. Ses certificats ont une durée de vie courte, 90 jours par défaut aujourd'hui, et l'organisme a annoncé des durées encore plus courtes dans les années qui viennent. C'est voulu : le renouvellement doit être automatique, pour que personne n'oublie de le faire.</p>
<h2>Comment l'installer</h2>
<ul><li><b>Chez la plupart des hébergeurs</b>, c'est une option à activer dans l'espace client, souvent appelée « SSL gratuit » ou « Let's Encrypt ». Le renouvellement est alors géré par l'hébergeur.</li>
<li><b>Sur un serveur que vous gérez vous-même</b>, un client ACME comme Certbot obtient le certificat et le renouvelle automatiquement.</li>
<li><b>Sur les hébergements de sites statiques</b> (GitHub Pages, Netlify, Cloudflare Pages...), le HTTPS est généralement activé automatiquement avec votre nom de domaine.</li></ul>
<h2>Après l'installation</h2>
<ul><li>Redirigez toutes les adresses en HTTP vers leur version HTTPS, pour que personne n'arrive sur l'ancienne.</li>
<li>Vérifiez qu'aucune image ou script n'est encore chargé en HTTP : le navigateur afficherait un avertissement de « contenu mixte ».</li>
<li>Mettez à jour l'adresse de votre site dans vos outils (Search Console, réseaux sociaux, signature d'e-mail).</li></ul>
<h2>Les erreurs à éviter</h2>
<ul><li><b>Un renouvellement manuel</b> : avec des certificats de quelques semaines, un oubli coupe votre site. Automatisez.</li>
<li><b>Payer un certificat inutile</b> : pour un site vitrine ou un blog, un certificat gratuit chiffre la connexion aussi bien qu'un certificat payant classique.</li>
<li><b>Oublier les sous-domaines</b> : www et la version sans www doivent tous les deux être couverts.</li></ul>""",
),

dict(slug="site-trop-lent-mesurer-gratuitement", date="2026-12-10", cat="Performance",
titre="Mon site est trop lent : le mesurer gratuitement et savoir quoi corriger",
desc="Un site lent fait fuir les visiteurs. PageSpeed Insights, l'outil gratuit de Google, mesure la vitesse réelle de vos pages et dit quoi améliorer.",
probleme="Votre site met plusieurs secondes à s'afficher, surtout sur téléphone. Des visiteurs repartent avant la fin du chargement, mais vous ne savez pas ce qui ralentit la page.",
solution="Mesurer la page avec PageSpeed Insights, l'outil gratuit de Google : il donne les données de vrais visiteurs sur mobile et ordinateur, et des suggestions précises pour corriger.",
site="PageSpeed Insights", url="https://pagespeed.web.dev/", maison=False,
corps="""<h2>Ce que mesure PageSpeed Insights</h2>
<p><b>PageSpeed Insights</b> analyse une page à la fois, sur mobile et sur ordinateur, et suggère des améliorations. Il donne deux sortes de résultats : des mesures de laboratoire, faites au moment du test, et des données de vrais visiteurs, collectées sur les 28 derniers jours quand le site a assez de trafic.</p>
<h2>Les trois chiffres à surveiller</h2>
<p>Google regroupe trois mesures sous le nom de Core Web Vitals. Voici les seuils d'une « bonne » expérience indiqués par Google :</p>
<ul><li><b>LCP</b> (affichage du plus gros élément de la page) : 2,5 secondes ou moins.</li>
<li><b>INP</b> (réactivité quand on touche ou clique) : 200 millisecondes ou moins.</li>
<li><b>CLS</b> (stabilité visuelle, quand des éléments bougent pendant le chargement) : 0,1 ou moins.</li></ul>
<p>Au-delà de 4 secondes pour le LCP, 500 millisecondes pour l'INP ou 0,25 pour le CLS, Google classe le résultat comme médiocre.</p>
<h2>Pas à pas</h2>
<ul><li>Ouvrez PageSpeed Insights et collez l'adresse de la page la plus visitée de votre site.</li>
<li>Regardez d'abord l'onglet mobile : c'est souvent là que le site est le plus lent.</li>
<li>Lisez la section des données réelles si elle existe, puis la liste des suggestions.</li>
<li>Corrigez une chose à la fois, puis refaites le test.</li></ul>
<h2>Les corrections qui marchent le plus souvent</h2>
<ul><li><b>Des images trop lourdes</b> : redimensionnez-les à leur taille d'affichage et utilisez un format moderne comme le WebP.</li>
<li><b>Trop d'extensions ou de scripts</b> : sur un site WordPress, chaque extension ajoute du code. Désactivez celles qui ne servent plus.</li>
<li><b>Des éléments qui bougent</b> : donnez une taille fixe aux images et aux emplacements de publicité pour éviter les décalages.</li>
<li><b>Un hébergement saturé</b> : si le serveur répond lentement, aucune optimisation ne suffira. Un cache ou un meilleur hébergement peut tout changer.</li></ul>
<h2>Bon à savoir</h2>
<p>Les mêmes mesures apparaissent dans le rapport Core Web Vitals de la Search Console, pour suivre tout le site plutôt qu'une page. Un bon score ne garantit pas une bonne place dans Google, mais une page rapide garde plus de visiteurs.</p>""",
),
]
