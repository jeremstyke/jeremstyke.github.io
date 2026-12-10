# Pages « Résilier [marque] », lot 2 (10 déc 2026 au soir). Faits vérifiés le 10 déc 2026.
PAGES = []

def stream(nom, ou):
    return f"""
<h2>Où avez-vous souscrit ? C'est là qu'il faut résilier</h2>
<p>Le piège le plus courant avec {nom} : chercher le bouton de résiliation au mauvais endroit. Un abonnement se résilie toujours <b>chez celui qui vous prélève</b> :</p>
<ul>
<li><b>Paiement direct à {nom}</b> (carte bancaire, PayPal) : depuis votre compte {nom}, sur le site ou dans l'appli ({ou}).</li>
<li><b>Paiement par Apple</b> (abonnement pris depuis un iPhone ou un iPad) : Réglages, votre nom, Abonnements, puis {nom} et « Annuler l'abonnement ». Sur Mac, c'est dans l'App Store, Réglages du compte, Abonnements, Gérer.</li>
<li><b>Paiement par Google Play</b> (Android) : Google Play Store, votre profil, Paiements et abonnements, Abonnements.</li>
<li><b>Abonnement inclus dans une box ou un forfait</b> (Orange, SFR, Bouygues Telecom, Free...) : dans l'espace client de l'opérateur, rubrique des options ou des services TV et musique.</li>
</ul>
<p>Pour savoir qui vous prélève, regardez votre relevé bancaire : le libellé du prélèvement indique {nom}, Apple, Google ou le nom de votre opérateur.</p>

<h2>Quand faut-il une lettre ?</h2>
<p>Pour {nom}, la résiliation en ligne suffit presque toujours. La lettre de cette page sert dans trois cas :</p>
<ul>
<li>vous <b>n'arrivez plus à accéder à votre compte</b> (adresse e-mail perdue, compte piraté) et les prélèvements continuent ;</li>
<li>vous avez été <b>prélevé après votre résiliation</b> et voulez une demande écrite et datée de remboursement ;</li>
<li>vous voulez une <b>trace écrite</b> de votre demande, par exemple avant de contester un prélèvement auprès de votre banque.</li>
</ul>
<p>Dans ces cas, indiquez dans la lettre l'adresse e-mail du compte, la date de début de l'abonnement si vous la connaissez, et les dates des prélèvements contestés. Joignez une copie du relevé bancaire.</p>

<h2>Prélevé après la résiliation ?</h2>
<p>Vérifiez d'abord que la résiliation a bien été faite au bon endroit (voir plus haut) et que vous n'avez pas un deuxième compte. Ensuite, demandez le remboursement au service client, preuve de résiliation à l'appui (e-mail de confirmation ou capture d'écran). Si rien ne bouge, votre banque peut vous aider : pour un prélèvement SEPA autorisé, le remboursement est possible sans discussion pendant 8 semaines après le débit ; pour un prélèvement que vous n'aviez pas autorisé, la contestation est possible jusqu'à 13 mois. Pour un paiement par carte, adressez-vous à votre banque pour une opposition ou une contestation.</p>
<p>Depuis le 1er juin 2023, un abonnement que l'on peut souscrire en ligne doit pouvoir être résilié en ligne, en quelques clics, sans avoir à appeler ni à écrire. Si le bouton de résiliation est introuvable ou ne fonctionne pas, gardez des captures d'écran : elles vous serviront en cas de réclamation.</p>
"""

PAGES.append(dict(
slug="netflix", nom="Netflix", cat="streaming",
title="Résilier Netflix : en ligne, date de fin et lettre si besoin (2026)",
desc="Résilier Netflix : où cliquer, jusqu'à quand vous gardez l'accès, abonnement via Apple, Google ou votre box, prélèvement après résiliation. Lettre gratuite.",
h1="Résilier son abonnement Netflix",
lead="La résiliation se fait en ligne en une minute. Voici où cliquer selon votre façon de payer, et quoi faire si vous êtes encore prélevé.",
pre={"dest": "Netflix\nService client", "contrat": "d'abonnement Netflix", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun, résiliable à tout moment"),
      ("Date de fin", "Fin de la période de facturation en cours"),
      ("Où", "Page Compte de Netflix, ou chez Apple, Google ou votre opérateur"),
      ("Vos données", "Gardées 24 mois après la fermeture")],
body="""
<p>Netflix est sans engagement : vous pouvez arrêter quand vous voulez, sans frais. La seule vraie question est <b>où</b> résilier, car si vous payez par votre box ou par Apple, ce n'est pas sur Netflix que ça se passe. Voici la démarche selon votre cas, ce que vous gardez après, et une lettre pour les situations où le bouton ne suffit pas.</p>

<h2>Comment résilier Netflix</h2>
<ol>
<li>Connectez-vous sur netflix.com (ou dans l'appli) avec le compte qui paie.</li>
<li>Ouvrez la page <b>Compte</b>.</li>
<li>Choisissez <b>Annuler l'abonnement</b>, puis confirmez avec <b>Compléter l'annulation</b>.</li>
</ol>
<p>Netflix vous indique ensuite la date à laquelle votre compte sera fermé. Vous la retrouvez aussi dans l'<b>historique de paiement</b>. Attention : se déconnecter ou supprimer l'application ne résilie pas l'abonnement. Seule l'annulation depuis le compte arrête les paiements.</p>

<h2>Jusqu'à quand pouvez-vous regarder ?</h2>
<p>Si vous annulez en cours de mois, vous gardez l'accès jusqu'à la fin de la période de facturation déjà payée. Il n'y a pas de remboursement au prorata : autant résilier quelques jours avant la date de renouvellement, et profiter du mois payé jusqu'au bout.</p>
<p>Netflix conserve ensuite votre historique, vos profils et vos recommandations pendant <b>24 mois</b> après la fermeture du compte, selon son centre d'aide. Si vous revenez pendant cette période, vous retrouvez tout. Si vous voulez au contraire que tout soit effacé, Netflix propose aussi la suppression du compte, qui intervient à la fin de la période payée.</p>

<h2>Netflix inclus dans une box ou une offre TV</h2>
<p>Si Netflix vous est facturé par votre opérateur ou dans une offre groupée, la résiliation peut dépendre de cette offre. Certaines offres TV incluent Netflix avec une période d'engagement : dans ce cas, c'est l'offre entière qui se résilie, à son échéance. Regardez votre facture : si Netflix y apparaît, passez par l'espace client de l'opérateur ou du distributeur.</p>

<h2>Frais encore prélevés après l'annulation</h2>
<p>Le centre d'aide de Netflix conseille, si des frais continuent après une annulation, de vérifier que l'annulation est bien complétée sur la bonne adresse e-mail, puis de <b>changer votre mot de passe</b> : une autre personne qui utilise votre compte pourrait l'avoir réactivé.</p>
""" + stream("Netflix", "page Compte, Annuler l'abonnement"),
faq=[
("Comment résilier Netflix ?", "Sur netflix.com, page Compte, Annuler l'abonnement, puis Compléter l'annulation. Si vous payez par Apple, Google ou votre box, la résiliation se fait chez eux."),
("Est-ce que Netflix rembourse le mois en cours ?", "Non. Vous gardez l'accès jusqu'à la fin de la période déjà payée, puis le compte est fermé."),
("Combien de temps Netflix garde-t-il mes profils ?", "24 mois après la fermeture du compte, selon le centre d'aide de Netflix."),
],
sources=[("Centre d'aide Netflix : comment annuler Netflix", "https://help.netflix.com/fr/node/407"),
         ("Centre d'aide Netflix : frais prélevés après l'annulation", "https://help.netflix.com/fr/node/124418"),
         ("Centre d'aide Netflix : suppression du compte", "https://help.netflix.com/fr/node/126558")],
))

PAGES.append(dict(
slug="disney-plus", nom="Disney+", cat="streaming",
title="Résilier Disney+ : en ligne, date de fin et lettre si besoin (2026)",
desc="Résilier Disney+ : depuis DisneyPlus.com, date de fin, abonnement via Apple, Google ou un partenaire, pause, prélèvement après résiliation. Lettre gratuite.",
h1="Résilier son abonnement Disney+",
lead="La résiliation se fait sur DisneyPlus.com, depuis un navigateur. Voici les étapes, ce que vous gardez et que faire si vous payez par un partenaire.",
pre={"dest": "Disney+\nService client", "contrat": "d'abonnement Disney+", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun, résiliable à tout moment"),
      ("Date de fin", "Fin de la période d'abonnement en cours"),
      ("Où", "DisneyPlus.com dans un navigateur, ou chez le partenaire qui facture"),
      ("Alternative", "Mettre l'abonnement en pause")],
body="""
<p>Disney+ se résilie à tout moment, et la résiliation prend effet à la fin de la période d'abonnement en cours, selon le centre d'aide de Disney+. Il n'y a pas de frais. La démarche se fait <b>depuis un navigateur web</b> (ordinateur ou téléphone), pas depuis l'application installée sur la télé.</p>

<h2>Comment résilier Disney+</h2>
<ol>
<li>Allez sur <b>DisneyPlus.com</b> dans un navigateur et identifiez-vous.</li>
<li>Ouvrez votre <b>profil</b>, puis <b>Compte</b>.</li>
<li>Sélectionnez votre abonnement, puis <b>Résilier l'abonnement</b>.</li>
<li>Indiquez un motif (le questionnaire est facultatif) et terminez le processus.</li>
</ol>
<p>Vous recevez un e-mail de confirmation : gardez-le. Les paramètres du compte affichent ensuite le statut de l'abonnement et la date de fin.</p>

<h2>Jusqu'à quand gardez-vous l'accès ?</h2>
<p>Vous continuez à profiter de Disney+ jusqu'à la fin de la période déjà payée. Cette date dépend de votre formule : mensuelle, annuelle, ou période promotionnelle. Le centre d'aide précise que si une période minimale convenue dépasse la période de facturation en cours, l'accès continue jusqu'à la fin de cette période minimale. Les guides spécialisés notent qu'aucun remboursement au prorata n'est fait : un abonné annuel qui résilie garde l'accès jusqu'au bout de l'année payée.</p>

<h2>Plutôt une pause ?</h2>
<p>Disney+ propose aussi de <b>mettre l'abonnement en pause</b>. La pause commence au premier jour de la prochaine période de facturation, et vous pouvez regarder jusque-là. À la fin de la pause, l'accès revient et une nouvelle période de facturation commence. C'est utile si vous voulez arrêter un ou deux mois sans perdre votre compte.</p>

<h2>Disney+ facturé par un partenaire</h2>
<p>Si votre abonnement Disney+ est facturé par un partenaire (opérateur, box, Apple, Google), le centre d'aide demande de <b>contacter directement ce partenaire</b>. Le bouton de résiliation de DisneyPlus.com ne fonctionnera pas dans ce cas, ce qui explique la plupart des « je n'arrive pas à résilier ».</p>
<p>À savoir : pour changer la date de renouvellement, Disney+ indique qu'il faut résilier puis se réabonner à la date voulue.</p>
""" + stream("Disney+", "profil, Compte, Résilier l'abonnement"),
faq=[
("Comment résilier Disney+ ?", "Sur DisneyPlus.com dans un navigateur : profil, Compte, votre abonnement, Résilier l'abonnement. Si un partenaire vous facture, contactez-le."),
("Disney+ rembourse-t-il après résiliation ?", "Non en général : vous gardez l'accès jusqu'à la fin de la période déjà payée, sans remboursement au prorata."),
("Peut-on mettre Disney+ en pause ?", "Oui. La pause commence au début de la prochaine période de facturation, et l'accès revient à la fin de la pause."),
],
sources=[("Centre d'aide Disney+ : résilier un abonnement", "https://help.disneyplus.com/fr/article/disneyplus-fr-mc-cancel"),
         ("Centre d'aide Disney+ : le paiement automatique", "https://help.disneyplus.com/fr/article/disneyplus-automatic-payments")],
))

PAGES.append(dict(
slug="amazon-prime", nom="Amazon Prime", cat="streaming",
title="Résilier Amazon Prime : remboursement et démarche (2026)",
desc="Résilier Amazon Prime : depuis votre compte, remboursement si vous n'avez pas utilisé les avantages, abonnement via Apple ou Google, lettre si besoin.",
h1="Résilier son abonnement Amazon Prime",
lead="Amazon Prime se résilie en ligne, et peut même être remboursé si vous n'avez pas utilisé les avantages. Voici comment.",
pre={"dest": "Amazon\nService client Amazon Prime", "contrat": "Amazon Prime", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun, résiliable à tout moment"),
      ("Remboursement", "Intégral si aucun avantage Prime utilisé, partiel sinon selon l'usage"),
      ("Où", "Votre compte Amazon, rubrique Prime, ou Apple et Google si vous payez par eux"),
      ("Inclus", "Prime Video fait partie de Prime")],
body="""
<p>Amazon Prime regroupe plusieurs services : livraison rapide gratuite, Prime Video, Prime Music, Prime Reading. Le résilier est gratuit et possible à tout moment. Sa particularité : Amazon peut vous <b>rembourser</b> la période en cours si vous n'avez pas utilisé les avantages.</p>

<h2>Comment résilier Amazon Prime</h2>
<ol>
<li>Connectez-vous à votre compte Amazon (site ou application).</li>
<li>Ouvrez la gestion de votre abonnement <b>Prime</b> (rubrique Votre compte, puis Prime).</li>
<li>Choisissez de <b>mettre fin à l'abonnement</b> et suivez les étapes de confirmation : Amazon propose plusieurs écrans pour vous retenir, allez jusqu'au bout.</li>
</ol>
<p>Vous recevez une confirmation par e-mail. Pendant un essai gratuit, la résiliation évite tout débit à la fin de l'essai.</p>

<h2>Le remboursement</h2>
<p>Les conditions de Prime prévoient deux situations, reprises par les guides spécialisés :</p>
<ul>
<li><b>Aucun avantage Prime utilisé</b> depuis le dernier paiement (pas de livraison Prime, pas de vidéo, etc.) : le remboursement est <b>intégral</b>.</li>
<li><b>Avantages déjà utilisés</b> : Amazon peut accorder un remboursement <b>partiel</b>, calculé selon l'usage qui en a été fait, ou laisser l'abonnement actif jusqu'à la fin de la période payée.</li>
</ul>
<p>Conseil : si votre abonnement annuel vient d'être renouvelé sans que vous le vouliez, résiliez tout de suite, avant de passer une commande ou de regarder une vidéo. C'est le moment où le remboursement intégral est le plus probable.</p>

<h2>Prime Video seul ?</h2>
<p>En France, Prime Video est inclus dans l'abonnement Amazon Prime : résilier Prime coupe aussi Prime Video. Les chaînes ajoutées dans Prime Video (abonnements tiers comme certaines chaînes payantes) se gèrent à part, dans la rubrique des chaînes de Prime Video : pensez à les arrêter aussi, elles ne s'arrêtent pas forcément avec Prime.</p>

<h2>Prime pris par Apple, Google ou une box</h2>
<p>Si vous vous êtes abonné depuis un iPhone avec un paiement Apple, ou sur Android avec un paiement Google Play, la résiliation se fait dans les réglages d'abonnement de l'appareil, et non sur Amazon. Si Prime est offert ou facturé par votre opérateur, passez par son espace client.</p>
""" + stream("Amazon Prime", "Votre compte, Prime, mettre fin à l'abonnement"),
faq=[
("Amazon Prime rembourse-t-il ?", "Oui, intégralement si vous n'avez utilisé aucun avantage Prime depuis le dernier paiement. Sinon, un remboursement partiel peut être accordé selon l'usage."),
("Résilier Prime arrête-t-il Prime Video ?", "Oui, Prime Video est inclus dans Amazon Prime. Les chaînes ajoutées dans Prime Video se résilient à part."),
("Où résilier Prime pris sur iPhone ?", "Dans les réglages de l'iPhone : votre nom, Abonnements, si le paiement passe par Apple."),
],
sources=[("Echos du Net : résilier Amazon Prime", "https://www.echosdunet.net/tv/streaming/amazon/resiliation"),
         ("Tom's Guide : Amazon Prime, comment se désabonner", "https://www.tomsguide.fr/amazon-prime-comment-se-desabonner/")],
))

PAGES.append(dict(
slug="spotify", nom="Spotify", cat="streaming",
title="Résilier Spotify Premium : en ligne, Famille, Duo et lettre si besoin",
desc="Résilier Spotify Premium : où cliquer, ce qui se passe à la date de facturation, abonnements Famille et Duo, Premium via un opérateur. Lettre gratuite si besoin.",
h1="Résilier son abonnement Spotify Premium",
lead="Spotify Premium s'annule depuis votre compte. Vous gardez vos playlists et repassez à la version gratuite à la prochaine date de facturation.",
pre={"dest": "Spotify\nService client", "contrat": "Spotify Premium", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun, résiliable à tout moment"),
      ("Date de fin", "Prochaine date de facturation, puis version gratuite"),
      ("Où", "Page de compte Spotify, Gérer votre abonnement"),
      ("Vos playlists", "Conservées")],
body="""
<p>Annuler Spotify Premium ne supprime pas votre compte : il repasse simplement à la version gratuite, avec publicités. Vos playlists et vos titres sauvegardés restent là. Voici comment faire selon votre abonnement.</p>

<h2>Comment annuler Spotify Premium</h2>
<ol>
<li>Connectez-vous à votre <b>page de compte</b> Spotify, sur le site (l'appli renvoie vers le site pour cette démarche).</li>
<li>Allez dans <b>Gérer votre abonnement</b>.</li>
<li>Sélectionnez <b>Annuler l'abonnement</b> et confirmez.</li>
</ol>
<p>Selon le centre d'aide de Spotify, votre abonnement Premium est maintenu jusqu'à votre prochaine date de facturation, puis le compte rebascule sur le service gratuit.</p>

<h2>Pendant un essai gratuit</h2>
<p>Attention : si vous annulez pendant une période d'essai gratuit, le compte bascule <b>immédiatement</b> sur la version gratuite, et l'essai ne peut pas être réactivé. Si vous voulez profiter de l'essai jusqu'au bout, notez la date de fin et annulez juste avant.</p>

<h2>Abonnement Famille ou Duo</h2>
<ul>
<li><b>Vous êtes le gestionnaire</b> : suivez les mêmes étapes. Prévenez les membres : ils perdent Premium à la prochaine date de paiement.</li>
<li><b>Vous êtes membre</b> : les étapes ci-dessus vous retirent de l'abonnement, mais ne l'annulent pas. Seul le gestionnaire peut l'annuler ou changer le moyen de paiement.</li>
</ul>
<p>Si vous résiliez un abonnement Famille, les comptes supervisés pour les jeunes membres basculent aussi vers le service gratuit financé par la publicité.</p>

<h2>Spotify inclus avec votre opérateur</h2>
<p>Si l'option pour changer ou annuler n'apparaît pas, c'est que votre abonnement est associé à une société tierce, par exemple votre opérateur téléphonique ou votre fournisseur internet. Il faut alors résilier l'option dans l'espace client de cet opérateur.</p>

<h2>Supprimer complètement son compte</h2>
<p>Pour ne plus rien avoir chez Spotify, il faut d'abord annuler Premium, puis demander la fermeture du compte gratuit. Spotify envoie un lien qui permet de le réactiver pendant 7 jours. Ensuite, les données sont supprimées et les livres audio achetés ne sont plus accessibles.</p>
""" + stream("Spotify", "page de compte, Gérer votre abonnement, Annuler l'abonnement"),
faq=[
("Comment résilier Spotify Premium ?", "Sur votre page de compte Spotify : Gérer votre abonnement, puis Annuler l'abonnement. Premium reste actif jusqu'à la prochaine date de facturation."),
("Est-ce que je perds mes playlists ?", "Non. Le compte repasse à la version gratuite et garde vos playlists et titres sauvegardés."),
("Je ne vois pas le bouton pour annuler, pourquoi ?", "Votre abonnement est sans doute payé par un opérateur ou une autre société : résiliez l'option dans son espace client."),
],
sources=[("Assistance Spotify : annuler son abonnement Premium", "https://support.spotify.com/fr/article/how-to-cancel-your-subscription/"),
         ("Assistance Spotify : fermer son compte", "https://support.spotify.com/dz-fr/article/how-can-i-close-my-spotify-account/?ref=related")],
))

PAGES.append(dict(
slug="deezer", nom="Deezer", cat="streaming",
title="Résilier Deezer Premium : site, Apple, Google ou opérateur (2026)",
desc="Résilier Deezer Premium : depuis Gérer mon abonnement, via l'App Store, Google Play ou votre opérateur, date de fin et lettre si vous êtes encore prélevé.",
h1="Résilier son abonnement Deezer",
lead="Deezer se résilie là où vous payez : sur Deezer, chez Apple, chez Google ou chez votre opérateur. Voici les étapes pour chaque cas.",
pre={"dest": "Deezer\nService client", "contrat": "Deezer Premium", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun, renouvelé chaque mois"),
      ("Date de fin", "Fin de la période payée, puis version gratuite"),
      ("Sur Deezer", "Gérer mon abonnement, puis Résilier mon abonnement"),
      ("Sinon", "Apple, Google Play ou espace client de l'opérateur")],
body="""
<p>Deezer est l'un des services où l'on se trompe le plus souvent d'endroit pour résilier, parce qu'il est vendu de plusieurs façons : directement, dans l'App Store, sur Google Play, et inclus dans des offres d'opérateurs. Résilier au mauvais endroit, c'est continuer à payer.</p>

<h2>Abonnement pris directement chez Deezer</h2>
<ol>
<li>Connectez-vous sur deezer.com ou dans l'application.</li>
<li>Ouvrez <b>Gérer mon abonnement</b>.</li>
<li>Choisissez <b>Résilier mon abonnement</b> et confirmez.</li>
</ol>
<p>Vous recevez un e-mail de confirmation. Vous gardez Premium (ou Famille, Duo, Étudiant) jusqu'à la fin de la période déjà payée, puis le compte passe en version gratuite, avec publicité et des limites d'usage.</p>

<h2>Abonnement pris sur iPhone (Apple)</h2>
<p>Si vous vous êtes abonné depuis l'application Deezer sur iPhone avec un paiement Apple, Deezer n'a pas la main sur votre abonnement. Résiliez dans les <b>Réglages</b> de l'iPhone : votre nom, <b>Abonnements</b>, Deezer, <b>Annuler l'abonnement</b>. Deezer précise d'ailleurs que le prix est un peu plus élevé via l'App Store, car il inclut la commission d'Apple.</p>

<h2>Abonnement pris sur Android (Google Play)</h2>
<p>Ouvrez le <b>Google Play Store</b>, touchez votre profil, puis <b>Paiements et abonnements</b>, <b>Abonnements</b>, Deezer, et <b>Annuler l'abonnement</b>.</p>

<h2>Deezer inclus avec votre forfait ou votre box</h2>
<p>Plusieurs opérateurs ont proposé Deezer en option ou inclus dans un forfait. Dans ce cas, annuler sur Deezer ne suffit pas : c'est l'<b>option chez l'opérateur</b> qu'il faut désactiver, depuis son espace client. Sur les forums d'Orange par exemple, des abonnés expliquent avoir résilié l'option Deezer Premium directement dans la liste de leurs options.</p>

<h2>Le droit de rétractation</h2>
<p>Selon les guides spécialisés, les conditions générales de l'offre Premium excluent le droit de rétractation pour ce service numérique : ne comptez pas sur un remboursement des jours déjà payés. Résiliez plutôt quelques jours avant la date de renouvellement.</p>
""" + stream("Deezer", "Gérer mon abonnement, Résilier mon abonnement"),
faq=[
("Comment résilier Deezer ?", "Là où vous payez : sur Deezer (Gérer mon abonnement), dans les abonnements Apple ou Google Play, ou dans l'espace client de votre opérateur."),
("Je suis encore prélevé alors que j'ai résilié Deezer", "Vérifiez que vous n'avez pas un abonnement chez Apple, Google ou votre opérateur, en plus ou à la place de l'abonnement Deezer."),
("Que devient mon compte après la résiliation ?", "Il passe en version gratuite à la fin de la période payée. Vos playlists restent sur le compte."),
],
sources=[("Resilier.com : se désabonner de Deezer", "https://www.resilier.com/guides/loisirs-shopping/resiliation-abonnement-deezer"),
         ("Assistance Apple : résilier un abonnement", "https://support.apple.com/fr-afri/HT202039"),
         ("Sharesub : résilier son abonnement Deezer", "https://www.sharesub.com/cms/fr/comment-resilier-son-abonnement-deezer/")],
))

PAGES.append(dict(
slug="l-appart-fitness", nom="L'Appart Fitness", cat="sport",
title="Résilier L'Appart Fitness : préavis de 2 mois et lettre gratuite",
desc="Résilier L'Appart Fitness : formules sans engagement, préavis de deux mois, lettre au club, motifs légitimes. Lettre de résiliation gratuite à remplir.",
h1="Résilier son abonnement L'Appart Fitness",
lead="Des formules sans engagement, mais un préavis de deux mois : voici comment bien calculer sa date de fin et écrire au club.",
pre={"dest": "L'Appart Fitness [ville du club]\nAdresse de votre club", "contrat": "d'abonnement L'Appart Fitness", "ref": "", "motif": ""},
bref=[("Préavis", "2 mois après réception de la demande (selon La Poste)"),
      ("Engagement", "Formules Soft, Tempo et Privilège sans engagement"),
      ("Comment", "Lettre de résiliation au club"),
      ("Adresse", "Celle de votre club")],
body="""
<p>L'Appart Fitness compte plus de 120 clubs en France. Selon le guide de résiliation de La Poste, l'enseigne commercialise trois formules sans engagement, Soft, Tempo et Privilège, que l'on peut résilier à tout moment. La contrepartie, c'est un <b>préavis de deux mois</b> après la réception de votre demande. Voici comment l'anticiper.</p>

<h2>Comment résilier L'Appart Fitness</h2>
<p>L'enseigne demande une <b>lettre de résiliation</b>, adressée au club où vous êtes inscrit. Envoyez-la en recommandé avec avis de réception : c'est la date de réception par le club qui fait démarrer le préavis, et l'avis de réception en est la preuve.</p>
<ol>
<li>Retrouvez l'<b>adresse de votre club</b> (sur votre contrat ou sur la page du club sur le site de l'enseigne) et votre <b>numéro d'adhérent</b>.</li>
<li>Remplissez la lettre plus bas : remplacez « [ville du club] » et l'adresse.</li>
<li>Signez, imprimez et envoyez en recommandé avec avis de réception, ou en ligne avec La Poste à partir du PDF.</li>
</ol>

<h2>Le préavis de deux mois</h2>
<p>Deux mois, c'est long : pendant ce temps, les prélèvements continuent. Exemple : si votre club reçoit votre lettre le 15 janvier, votre abonnement prend fin vers le 15 mars, et vous payez janvier, février et la première moitié de mars selon le rythme de prélèvement du club. Si vous savez que vous allez arrêter (déménagement prévu, changement de salle), écrivez le plus tôt possible.</p>
<p>Des contrats plus anciens prévoyaient d'autres règles (un engagement de 12 mois suivi d'un préavis plus court). Les conditions générales de l'enseigne ont changé au fil du temps : en cas de doute, celles qui s'appliquent sont celles de <b>votre</b> contrat, que le club doit pouvoir vous remettre.</p>

<h2>Partir plus vite pour un motif légitime</h2>
<p>Les conditions générales prévoient plusieurs motifs de résiliation particuliers (raisons médicales, déménagement, raisons professionnelles notamment). Si vous êtes dans l'un de ces cas, citez-le dans la case « Motif » de la lettre et joignez le justificatif : certificat médical, justificatif de nouvelle adresse, attestation de l'employeur. Demandez au club quel préavis s'applique dans votre situation.</p>
<p>La recommandation n° 87-03 de la Commission des clauses abusives, consacrée aux clubs de sport, rappelle qu'un adhérent doit pouvoir mettre fin à son contrat pour un motif sérieux et légitime. Vous pouvez la citer si le club refuse sans raison.</p>

<h2>Après la résiliation</h2>
<ul>
<li>Rendez votre <b>badge</b> à l'accueil si le club le demande : un badge perdu ou abîmé peut être facturé selon les conditions générales.</li>
<li>Gardez l'avis de réception et la réponse du club jusqu'au dernier prélèvement.</li>
</ul>
""",
faq=[
("Quel est le préavis pour résilier L'Appart Fitness ?", "Deux mois après la réception de la demande, selon le guide de résiliation de La Poste. Vérifiez votre contrat, des contrats plus anciens prévoyaient d'autres règles."),
("L'Appart Fitness est-il sans engagement ?", "Les formules Soft, Tempo et Privilège sont sans engagement : vous pouvez résilier à tout moment, en respectant le préavis."),
("Où envoyer la lettre ?", "Au club où vous êtes inscrit, en recommandé avec avis de réception."),
],
sources=[("La Poste : résilier L'Appart Fitness", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-appart-fitness")],
))

PAGES.append(dict(
slug="on-air", nom="On Air", cat="sport",
title="Résilier On Air Fitness : préavis de 2 mois et lettre gratuite",
desc="Résilier un abonnement On Air : sans engagement, préavis de deux mois qui démarre le mois suivant, lettre recommandée à la salle. Lettre gratuite à remplir.",
h1="Résilier son abonnement On Air Fitness",
lead="Les abonnements On Air sont sans engagement, mais le préavis de deux mois se calcule d'une façon particulière. Voici comment ne pas payer un mois de trop.",
pre={"dest": "On Air [ville de la salle]\nAdresse de votre salle", "contrat": "d'abonnement On Air", "ref": "", "motif": ""},
bref=[("Préavis", "2 mois, à partir du 1er jour du mois suivant la réception"),
      ("Engagement", "Aucun pour l'abonnement prélevé"),
      ("Comment", "Lettre recommandée avec avis de réception"),
      ("Adresse", "Celle de votre salle On Air")],
body="""
<p>On Air mise sur un concept fitness, musique et ambiance « club ». Côté contrat, les abonnements prélevés sont <b>sans engagement</b> : vous pouvez partir quand vous voulez. Mais il faut respecter un <b>préavis de deux mois</b>, et ce préavis ne démarre pas le jour où vous écrivez.</p>

<h2>Comment résilier On Air</h2>
<p>La résiliation se fait par <b>courrier recommandé avec avis de réception</b>, envoyé à l'adresse de votre salle On Air. Le guide de resilier.fr, qui s'appuie sur les conditions générales, précise qu'il s'agit d'une obligation : un simple e-mail ou un message à l'accueil ne suffit pas à faire démarrer le préavis.</p>
<ol>
<li>Notez votre <b>numéro d'adhérent</b> et l'<b>adresse de votre salle</b> (contrat, application ou site d'On Air).</li>
<li>Remplissez la lettre ci-dessous en remplaçant la ville et l'adresse.</li>
<li>Envoyez-la en recommandé avec avis de réception, au guichet ou en ligne avec La Poste.</li>
</ol>

<h2>Le calcul du préavis</h2>
<p>D'après les conditions générales reprises par resilier.fr, le préavis de deux mois <b>débute le premier jour du mois suivant la réception de votre lettre</b>. Concrètement :</p>
<ul>
<li>lettre reçue le 3 mars : le préavis commence le 1er avril et se termine fin mai ;</li>
<li>lettre reçue le 30 mars : même résultat, fin mai.</li>
</ul>
<p>Autrement dit, envoyer sa lettre en début ou en fin de mois revient au même pour la date de fin : l'important est qu'elle arrive <b>avant la fin du mois</b>. Une lettre reçue le 2 avril décale tout d'un mois.</p>

<h2>Abonnement payé d'avance</h2>
<p>Les conditions générales d'On Air distinguent l'abonnement à durée indéterminée prélevé périodiquement et l'abonnement à durée déterminée payé comptant. Un abonnement payé d'avance s'arrête à la fin de la période achetée ; il ne se résilie pas en cours de route, sauf motif prévu par le contrat.</p>

<h2>Partir plus vite</h2>
<p>Certains guides indiquent un préavis réduit dans des situations particulières (raisons médicales, déménagement, par exemple). Si c'est votre cas, citez le motif dans la lettre, joignez un justificatif et demandez au club d'appliquer les conditions prévues pour votre situation.</p>

<h2>Après la résiliation</h2>
<ul>
<li>Gardez l'avis de réception : c'est lui qui prouve le mois de départ du préavis.</li>
<li>Vérifiez vos relevés après la date de fin et réclamez tout prélèvement en trop.</li>
<li>Si vous changez simplement de salle On Air (déménagement dans une autre ville du réseau), demandez au club si un transfert est possible avant de résilier.</li>
</ul>
""",
faq=[
("Quel est le préavis On Air ?", "Deux mois, qui commencent le premier jour du mois suivant la réception de votre lettre."),
("Peut-on résilier On Air par e-mail ?", "Les conditions générales demandent un courrier recommandé avec avis de réception à la salle."),
("On Air est-il sans engagement ?", "Oui pour l'abonnement prélevé : vous pouvez partir à tout moment, avec le préavis de deux mois."),
],
sources=[("Resilier.fr : résilier un contrat On Air", "https://www.resilier.fr/on-air.php"),
         ("Lettre-resiliation.com : résilier un abonnement On Air", "https://www.lettre-resiliation.com/guides/loisirs/resiliation-on-air.html")],
))

PAGES.append(dict(
slug="vita-liberte", nom="Vita Liberté", cat="sport",
title="Résilier Vita Liberté : préavis, engagement et lettre gratuite",
desc="Résilier Vita Liberté : formules Freedom sans engagement, Classique et Full avec engagement, préavis de deux mois, lettre au club. Lettre gratuite.",
h1="Résilier son abonnement Vita Liberté",
lead="Un réseau de clubs franchisés, des formules avec ou sans engagement et un préavis de deux mois : les points à vérifier avant d'écrire.",
pre={"dest": "Vita Liberté [ville du club]\nAdresse de votre club", "contrat": "d'abonnement Vita Liberté", "ref": "", "motif": ""},
bref=[("Préavis", "2 mois, sauf mention contraire dans votre contrat"),
      ("Sans engagement", "Freedom et Freedom Full"),
      ("Avec engagement", "Classique et Full"),
      ("Adresse", "Celle de votre club (franchise)")],
body="""
<p>Vita Liberté est un <b>réseau de franchises indépendantes</b> : chaque club gère ses contrats. La lettre de résiliation part donc à <b>votre club</b>, pas à un siège national. Selon le guide de La Poste, le préavis est de <b>deux mois</b>, sauf mention contraire dans votre contrat.</p>

<h2>Les formules</h2>
<ul>
<li><b>Freedom</b> et <b>Freedom Full</b> : sans engagement, résiliables à tout moment.</li>
<li><b>Classique</b> et <b>Full</b> : avec une période d'engagement, en général de 12 mois minimum, puis reconduction tacite.</li>
</ul>
<p>Pendant l'engagement, partir sans motif prévu au contrat laisse les mensualités restantes à payer. Après l'engagement, la résiliation est possible à tout moment, avec le préavis.</p>
<p>Comme les tarifs et les options varient d'un club à l'autre, gardez une copie de votre contrat : c'est lui qui fait foi en cas de désaccord, pas la brochure de l'enseigne.</p>

<h2>Comment résilier Vita Liberté</h2>
<ol>
<li>Retrouvez votre <b>contrat</b> : formule, date de début, durée d'engagement, préavis exact.</li>
<li>Notez l'<b>adresse de votre club</b> et votre <b>numéro d'adhérent</b>.</li>
<li>Remplissez la lettre ci-dessous (ville et adresse du club à compléter).</li>
<li>Envoyez-la en <b>recommandé avec avis de réception</b>, comme le recommande La Poste.</li>
</ol>

<h2>Calculer la date de fin</h2>
<p>Avec un préavis de deux mois, une lettre reçue par le club le 10 février met fin au contrat vers le 10 avril. Si vous êtes engagé jusqu'au 30 juin et voulez partir à cette date, votre lettre doit arriver au club <b>avant le 30 avril</b>. Une lettre reçue plus tard prolonge le contrat, et les mensualités de cette période restent dues.</p>

<h2>Partir pendant l'engagement</h2>
<p>Les cas admis dépendent de votre contrat. Les guides de résiliation citent en particulier l'incapacité médicale à pratiquer le sport, pour laquelle une suspension ou une résiliation peut être demandée sur justificatif, et le déménagement loin de tout club du réseau. Joignez toujours le justificatif et citez le motif dans la case prévue de la lettre.</p>
<p>En cas de refus, la recommandation n° 87-03 de la Commission des clauses abusives sur les clubs de sport rappelle qu'un adhérent doit pouvoir résilier pour un motif sérieux et légitime.</p>

<h2>Après la résiliation</h2>
<ul>
<li>Rendez votre carte ou badge si le club le demande.</li>
<li>Gardez l'avis de réception et la réponse du club jusqu'au dernier prélèvement.</li>
<li>Si votre club a changé de propriétaire ou fermé, écrivez quand même à son adresse et gardez la preuve : vos droits restent ceux de votre contrat. En cas de fermeture définitive du club, les prélèvements doivent cesser.</li>
</ul>
""",
faq=[
("Quel est le préavis Vita Liberté ?", "Deux mois, sauf mention contraire dans votre contrat d'abonnement, selon le guide de La Poste."),
("Quelles formules Vita Liberté sont sans engagement ?", "Freedom et Freedom Full. Les formules Classique et Full comportent une période d'engagement."),
("Où envoyer la lettre de résiliation ?", "Au club où vous êtes inscrit, car Vita Liberté est un réseau de franchises indépendantes."),
],
sources=[("La Poste : résilier Vita Liberté", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-vita-liberte"),
         ("Resilier.fr : résilier un contrat Vita Liberté", "https://www.resilier.fr/vita-liberte.php")],
))

PAGES.append(dict(
slug="red-by-sfr", nom="RED by SFR", cat="telecom",
title="Résilier RED by SFR (forfait ou RED Box) : démarche et lettre",
desc="Résilier un forfait RED by SFR ou une RED Box : espace client, appli RED & Moi, RIO, frais de 59 € pour la box, adresse de résiliation. Lettre gratuite.",
h1="Résilier RED by SFR (forfait mobile ou RED Box)",
lead="Tout est sans engagement chez RED : le forfait mobile se résilie sans frais, la RED Box avec des frais de fermeture. Voici la marche à suivre.",
pre={"dest": "RED by SFR\nService Résiliation\nTSA 30103\n69947 Lyon Cedex 20", "contrat": "RED Box", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun, mobile comme box"),
      ("Frais", "Mobile : aucun. RED Box : 59 € de frais de résiliation"),
      ("En ligne", "Espace client RED ou appli RED & Moi"),
      ("Délai", "10 jours au plus après la demande")],
body="""
<p>RED by SFR est la marque 100 % en ligne de SFR. Ses offres actuelles sont <b>sans engagement</b> : vous pouvez partir quand vous voulez. Le forfait mobile se résilie sans frais ; la RED Box (fibre, THD, ADSL) entraîne des frais de résiliation de <b>59 €</b>, selon les guides tarifaires relevés en 2026.</p>

<h2>Résilier un forfait mobile RED</h2>
<ul>
<li><b>Vous gardez votre numéro</b> : appelez le 3179 depuis votre mobile pour obtenir votre RIO, et donnez-le à votre nouvel opérateur. Il résilie RED pour vous, sans démarche de votre part.</li>
<li><b>Vous abandonnez votre numéro</b> : depuis votre espace client sur red.sfr.fr, rubrique « Offre et équipements », puis « Résilier », ou depuis l'application <b>RED &amp; Moi</b>, rubrique « Mon offre ». La résiliation est effective sous 10 jours.</li>
</ul>

<h2>Résilier une RED Box</h2>
<p>La RED Box se résilie depuis l'espace client RED ou par courrier recommandé. Si vous changez de fournisseur internet en gardant votre numéro de fixe, le nouvel opérateur peut aussi s'en charger avec votre RIO fixe.</p>
<p>Par courrier, plusieurs guides de résiliation indiquent l'adresse <b>RED by SFR, Service Résiliation, TSA 30103, 69947 Lyon Cedex 20</b>, valable pour le mobile et la box. Comme SFR utilise plusieurs adresses selon les offres, vérifiez celle affichée dans votre espace client avant d'envoyer. La lettre ci-dessous est préremplie pour la RED Box ; pour le mobile, écrivez « forfait mobile RED » dans la case « Contrat ».</p>

<h2>Les frais</h2>
<ul>
<li><b>Forfait mobile</b> : aucun frais de résiliation, quel que soit le moment.</li>
<li><b>RED Box</b> : 59 € de frais de résiliation (fermeture de la ligne), prélevés sur la dernière facture, sauf motif légitime reconnu par l'opérateur.</li>
<li><b>Matériel non rendu</b> : la box et ses accessoires doivent être restitués, sinon ils sont facturés selon la grille tarifaire.</li>
</ul>
<p>Si RED modifie votre contrat (hausse de prix par exemple), vous avez 4 mois à partir de l'information pour résilier sans les frais de résiliation de la box, si vous n'avez pas accepté expressément les nouvelles conditions.</p>

<h2>Rendre la RED Box</h2>
<p>La procédure de retour figure dans l'espace client, rubrique « Offre et équipements ». Gardez la preuve de dépôt jusqu'à la clôture du compte. Pensez aussi à récupérer vos factures : elles restent consultables un temps dans l'espace client après la résiliation.</p>
<h2>Passer de RED à SFR, ou l'inverse</h2>
<p>Changer de forfait mobile entre RED et SFR n'est pas une résiliation : la demande se fait depuis l'espace client, sans changer de numéro. Pour la box, en revanche, il faut résilier l'une avant de souscrire l'autre, avec les frais de clôture et le retour du matériel.</p>
""",
faq=[
("Combien coûte la résiliation RED by SFR ?", "Rien pour un forfait mobile. Pour une RED Box, 59 € de frais de résiliation selon les guides tarifaires relevés en 2026."),
("Comment résilier un forfait RED en gardant son numéro ?", "Demandez votre RIO au 3179 et donnez-le au nouvel opérateur : il résilie RED pour vous."),
("Quelle est l'adresse de résiliation RED by SFR ?", "Plusieurs guides indiquent RED by SFR, Service Résiliation, TSA 30103, 69947 Lyon Cedex 20. Vérifiez dans votre espace client."),
],
sources=[("Lettre-resiliation.com : résilier RED by SFR", "https://www.lettre-resiliation.com/guides/internet-mobile-tv/mobile-internet-box-red.html"),
         ("Resilier.fr : résilier RED by SFR", "https://www.resilier.fr/sfr-mobile-serie-red.php"),
         ("Echos du Net : résiliation RED by SFR", "https://www.echosdunet.net/red/resiliation"),
         ("Arcep : résiliation du contrat par le consommateur", "https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/quelles-sont-les-conditions-et-consequences-de-la-resiliation-du-contrat-par-le-consommateur.html")],
))

PAGES.append(dict(
slug="sosh", nom="Sosh", cat="telecom",
title="Résilier Sosh (forfait ou box) : démarche, frais et lettre",
desc="Résilier un forfait mobile Sosh ou la box Sosh : en ligne depuis l'espace client, RIO, frais de la box, adresse de résiliation. Lettre gratuite à remplir.",
h1="Résilier Sosh (forfait mobile ou box)",
lead="Sosh est sans engagement et se gère surtout en ligne. Voici où cliquer, ce que coûte la box, et quand une lettre reste utile.",
pre={"dest": "Orange\nService client Sosh\nService résiliation\n33734 Bordeaux Cedex 9", "contrat": "box Sosh", "ref": "", "motif": ""},
bref=[("Engagement", "Aucun"),
      ("En ligne", "Espace client Sosh ou appli MySosh, Offre et options, Résilier"),
      ("Par courrier (La Poste)", "Orange, Service client Sosh, Service résiliation, 33734 Bordeaux Cedex 9"),
      ("Frais", "Mobile : aucun. Box : frais de résiliation affichés dans l'espace client")],
body="""
<p>Sosh, la marque en ligne d'Orange, propose des forfaits mobiles et une box <b>sans engagement</b>. La démarche se fait principalement en ligne, et le service client passe par le tchat de l'espace client. La lettre reste possible, notamment si vous voulez une preuve postale.</p>

<h2>Résilier en ligne</h2>
<ol>
<li>Connectez-vous à votre espace client Sosh ou à l'application <b>MySosh</b>.</li>
<li>Ouvrez la rubrique <b>Offre et options</b> (ou « Contrats et options »).</li>
<li>Choisissez <b>Résilier votre offre</b>, indiquez le motif et confirmez.</li>
</ol>
<p>La résiliation prend effet dans les 10 jours, comme le prévoit la loi pour les contrats de téléphone et d'internet. Gardez l'e-mail de confirmation.</p>

<h2>Garder son numéro</h2>
<p>Pour un forfait mobile, le plus simple est la portabilité : demandez votre RIO au 3179, souscrivez chez le nouvel opérateur, et la résiliation de Sosh se fait automatiquement au transfert du numéro. Dans ce cas, la date d'effet suit le transfert, pas une demande faite dans l'espace client.</p>

<h2>Résilier par courrier</h2>
<p>Le guide de La Poste donne l'adresse <b>Orange, Service client Sosh, Service résiliation, 33734 Bordeaux Cedex 9</b>, pour internet comme pour le mobile. La lettre ci-dessous est préremplie avec cette adresse et la box Sosh ; pour un forfait mobile, écrivez « forfait mobile Sosh » dans la case « Contrat ». Indiquez votre numéro de ligne et votre numéro client.</p>

<h2>Les frais</h2>
<ul>
<li><b>Forfait mobile</b> : résiliation sans frais.</li>
<li><b>Box Sosh</b> : des frais de résiliation s'appliquent à la fermeture de la ligne. Les montants relevés varient selon les guides et les dates (50 €, 60 €, puis 69 € annoncés depuis le 19 novembre 2026 dans la presse spécialisée) : le montant exact est affiché dans votre espace client au moment de résilier, et figure dans vos documents contractuels.</li>
</ul>
<p><b>Changement de contrat</b> : si Sosh vous notifie une modification de ses conditions (hausse de prix par exemple), vous avez 4 mois pour résilier sans ces frais, si vous n'avez pas accepté expressément les nouvelles conditions. En ligne, choisissez le motif « modification contractuelle » (ou « autre motif légitime ») et joignez le courriel reçu.</p>

<h2>Le service client Sosh</h2>
<p>Sosh n'a ni boutique ni standard téléphonique classique : le service client passe par le tchat de l'espace client. Si vous n'arrivez pas à résilier en ligne, le courrier recommandé à l'adresse indiquée plus haut reste la solution, avec la date de l'avis de réception comme preuve.</p>

<h2>Rendre la box</h2>
<p>Après la résiliation, renvoyez la box et le décodeur selon la procédure indiquée dans l'espace client, et gardez la preuve de dépôt. Un matériel non rendu peut être facturé.</p>
""",
faq=[
("Comment résilier Sosh ?", "En ligne depuis l'espace client ou l'appli MySosh : Offre et options, puis Résilier votre offre. Ou par portabilité avec votre RIO, ou par courrier."),
("Combien coûte la résiliation de la box Sosh ?", "Des frais de résiliation s'appliquent ; leur montant exact est affiché dans votre espace client. Le forfait mobile se résilie sans frais."),
("Quelle est l'adresse de résiliation Sosh ?", "Selon La Poste : Orange, Service client Sosh, Service résiliation, 33734 Bordeaux Cedex 9."),
],
sources=[("La Poste : résilier Sosh", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-sosh"),
         ("Selectra : résiliation Sosh, frais de 69 €", "https://selectra.info/telecom/actualites/marche/sosh-resiliation-69-euros-19-novembre"),
         ("Lettre-resiliation.com : résilier Sosh", "https://www.lettre-resiliation.com/guides/internet-mobile-tv/resiliation-internet-mobile-sosh.html")],
))
