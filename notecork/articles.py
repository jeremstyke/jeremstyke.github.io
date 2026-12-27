# NoteCork : vrais articles SEO (19 déc 2026, demande de Jeremy), 1 200 à 1 500 mots, qui remplacent les petits guides aux mêmes adresses.
# Chaque article complète un guide de guides.py (même id) : title, desc, h1, intro remplacés, plus des sections longues (article).
# Mots-clés visés (Ubersuggest, France) notés en tête de chaque article.

ARTICLES = {}

# Livre d'or de mariage : « mots / textes / message livre d'or mariage » (~700 recherches/mois cumulées), « livre d'or mariage original » (590),
# « alternative livre d'or mariage » (140). Concurrence faible.
ARTICLES[("livredor", "fr")] = dict(
 title="Livre d'or de mariage : 60 idées de messages et la version en ligne | NoteCork",
 desc="Quoi écrire dans un livre d'or de mariage ? 60 idées de messages (courts, tendres, drôles, famille, amis) et un livre d'or en ligne gratuit avec QR code, photos et vidéos.",
 h1="Livre d'or de mariage : 60 idées de messages et la version en ligne",
 intro="Le livre d'or, c'est le souvenir que les mariés relisent des années plus tard. Voici comment le réussir : des idées de messages à copier ou à adapter, des idées originales pour faire participer tout le monde, et une version en ligne où les invités laissent un mot et leurs photos en flashant un QR code.",
 faq=[("Que mettre dans un livre d'or de mariage ?", "Un mot pour les mariés : un souhait pour leur vie à deux, un souvenir partagé avec eux, un conseil, ou simplement un merci pour la fête. Une ou deux phrases sincères suffisent, avec votre prénom."),
      ("Comment faire un livre d'or de mariage original ?", "Posez une question aux invités (un conseil pour les mariés, un pronostic pour dans 10 ans), demandez une photo avec les mariés, ou utilisez un livre d'or en ligne avec QR code pour récolter mots, photos et vidéos."),
      ("Le livre d'or en ligne remplace-t-il le livre papier ?", "Il peut le remplacer ou le compléter. Beaucoup de couples gardent un petit livre papier à l'entrée et ajoutent un QR code sur les tables pour les photos et les invités qui préfèrent écrire sur leur téléphone."),
      ("Les invités doivent-ils installer une appli ?", "Non. Ils flashent le QR code avec l'appareil photo de leur téléphone et le mur s'ouvre dans le navigateur, sans compte."),
      ("Peut-on imprimer le livre d'or en ligne ?", "Oui : le mur s'exporte en PDF, que vous pouvez imprimer ou faire relier. Avec la formule Mariage (14,99 € une seule fois), il est gardé à vie et accepte aussi les vidéos.")],
 article=[
  ("Livre d'or papier ou livre d'or en ligne ?", """
<p>Le livre d'or papier a un charme fou, mais il a deux défauts que tous les mariés connaissent : à la fin de la soirée, il reste souvent à moitié vide, et la moitié des messages ressemblent à « Félicitations aux mariés ! ». Les invités passent devant entre deux verres, n'ont pas d'idée, et la file d'attente décourage.</p>
<p>Le livre d'or en ligne règle ces deux problèmes. Chaque invité écrit depuis son téléphone, à sa table, au moment où il en a envie, et peut ajouter une photo prise pendant la soirée. Les personnes absentes peuvent aussi participer de loin, ce qui fait souvent très plaisir aux grands-parents et aux amis expatriés.</p>
<p>Les deux ne s'opposent pas. Une formule qui marche très bien : un joli livre papier à l'entrée pour ceux qui aiment écrire à la main, et un QR code sur chaque table qui mène au <a href="/fr/">mur de souvenirs NoteCork</a> pour les mots et les photos.</p>"""),
  ("Comment l'installer le jour J", """
<ul>
<li><b>Un QR code sur chaque table</b>, glissé dans le marque-place ou dans un petit cadre, avec une phrase simple : « Laissez-nous un souvenir ! ». NoteCork crée cette carte toute prête, avec le nom de votre mur.</li>
<li><b>Un panneau à l'entrée</b> ou près du bar à cocktails, là où les invités attendent.</li>
<li><b>Le lien dans le faire-part ou le message de remerciement</b>, pour ceux qui veulent écrire avant ou après.</li>
<li><b>Un rappel par les témoins</b> au moment du dessert : c'est là que les invités ont le plus d'idées.</li>
</ul>
<p>Pensez à tester le QR code la veille avec plusieurs téléphones, et à prévoir une petite phrase pour les personnes qui n'ont pas l'habitude : « Ouvrez l'appareil photo et visez le carré ».</p>"""),
  ("Quoi écrire dans un livre d'or de mariage : 60 idées", """
<p>Le meilleur message est court, sincère et personnel. Prenez une idée ci-dessous, ajoutez un détail qui vous appartient (un souvenir, un surnom, une anecdote), et signez avec votre prénom.</p>
<h3>Messages courts et simples</h3>
<ul>
<li>Que votre amour grandisse un peu plus chaque jour. Merci pour cette journée magnifique !</li>
<li>Tous nos vœux de bonheur, aujourd'hui et pour toutes les années à venir.</li>
<li>Quelle belle fête, et quel beau couple. Longue vie aux mariés !</li>
<li>Merci de nous avoir invités à partager ce moment. On vous aime !</li>
<li>Deux cœurs, une seule maison, mille souvenirs à venir.</li>
<li>Vous étiez faits l'un pour l'autre, maintenant c'est officiel.</li>
<li>Que la vie vous garde toujours aussi complices qu'aujourd'hui.</li>
<li>Une journée parfaite pour un couple parfait. Félicitations !</li>
<li>Plein de rires, de voyages et de projets à deux : c'est tout ce qu'on vous souhaite.</li>
<li>Merci pour l'émotion, les rires et la piste de danse !</li>
</ul>
<h3>Messages tendres et émouvants</h3>
<ul>
<li>Vous voir vous dire oui aujourd'hui restera l'un des plus beaux souvenirs de notre vie.</li>
<li>L'amour ne se voit pas, sauf aujourd'hui dans vos yeux. Prenez soin l'un de l'autre.</li>
<li>Je vous souhaite d'avoir toujours quelqu'un à qui tenir la main dans les jours difficiles, et quelqu'un avec qui rire dans les beaux jours.</li>
<li>Que votre maison soit pleine de rires, de musique et de gens qui vous aiment.</li>
<li>On dit que le mariage, c'est choisir la même personne tous les jours. Vous avez bien choisi.</li>
<li>Merci de nous montrer à quoi ressemble un amour simple et vrai.</li>
<li>Que les années ne fassent qu'ajouter des souvenirs, jamais de distance.</li>
<li>Vous avez transformé une journée en souvenir pour la vie. Merci du fond du cœur.</li>
<li>Gardez toujours cette façon de vous regarder.</li>
<li>Puisse votre histoire être encore plus belle que cette journée.</li>
</ul>
<h3>Messages drôles</h3>
<ul>
<li>Félicitations ! Maintenant, vous avez quelqu'un à accuser pour toute votre vie.</li>
<li>Rappel officiel : la télécommande se partage aussi.</li>
<li>On a fait les comptes : il ne vous reste que 50 ans de vaisselle à vous partager.</li>
<li>Bravo pour le « oui ». Le plus dur reste de choisir le film le vendredi soir.</li>
<li>Promis, on ne montrera pas les vidéos de la piste de danse… sauf au repas de Noël.</li>
<li>Le secret d'un mariage heureux ? Toujours dire « tu as raison » (et le penser une fois sur deux).</li>
<li>Merci pour le buffet. On reviendra pour les noces de coton.</li>
<li>Vous êtes officiellement mariés : la liste de courses devient un document juridique.</li>
<li>On vous souhaite autant d'amour que de photos prises ce soir. Donc beaucoup.</li>
<li>Pronostic : premier désaccord sur la déco du salon avant la fin du mois.</li>
</ul>
<h3>De la part de la famille</h3>
<ul>
<li>Te voir si heureuse aujourd'hui est le plus beau cadeau qu'une maman puisse recevoir.</li>
<li>Bienvenue dans la famille ! On avait hâte que ce soit officiel.</li>
<li>Mon petit frère est marié, je ne m'en remets pas. Soyez heureux, vous le méritez.</li>
<li>Vos grands-parents sont fiers de vous. Que votre amour dure aussi longtemps que le nôtre.</li>
<li>Une famille qui s'agrandit, c'est un bonheur qui se multiplie.</li>
<li>Tu as toujours su ce que tu voulais. Aujourd'hui, on comprend pourquoi.</li>
<li>Merci d'avoir réuni toute la famille pour un si beau jour.</li>
<li>De ton parrain qui t'a vu grandir : bon vent pour cette nouvelle aventure.</li>
</ul>
<h3>De la part des amis</h3>
<ul>
<li>Des soirées étudiantes à votre mariage, quel chemin ! On sera là pour la suite.</li>
<li>Témoin un jour, témoin toujours. Je vous aime fort.</li>
<li>On a parié sur vous dès le premier soir, et on a gagné.</li>
<li>Merci de nous avoir offert la plus belle fête de l'année.</li>
<li>Pour la prochaine étape, on attend l'invitation à la crémaillère.</li>
<li>Restez ce couple qui donne envie de croire en l'amour.</li>
<li>Toutes ces années d'amitié pour en arriver là : vous voir heureux, c'est notre fierté.</li>
<li>Rendez-vous dans 10 ans pour relire ce message (et refaire la fête).</li>
</ul>
<h3>De la part des collègues</h3>
<ul>
<li>Toute l'équipe vous souhaite beaucoup de bonheur. Profitez bien de la lune de miel !</li>
<li>Félicitations ! On promet de ne pas vous appeler pendant le voyage de noces.</li>
<li>Merci d'avoir partagé ce grand jour avec nous. Tous nos vœux aux mariés.</li>
<li>Que votre vie à deux soit aussi bien organisée que vos projets au bureau.</li>
<li>Un grand bravo, et une longue vie pleine de jolis souvenirs.</li>
<li>Toute l'équipe lève son verre à votre bonheur.</li>
</ul>
<h3>Pour un mot vraiment personnel</h3>
<ul>
<li>Racontez votre premier souvenir avec l'un des mariés.</li>
<li>Donnez un conseil que vous auriez aimé recevoir le jour de votre mariage.</li>
<li>Décrivez le moment de la journée qui vous a le plus ému.</li>
<li>Souhaitez-leur une chose précise : un voyage, une maison, un rêve dont ils vous ont parlé.</li>
<li>Écrivez ce que vous aimez chez chacun des deux.</li>
<li>Laissez une petite photo de vous avec eux, même ancienne.</li>
<li>Faites un pronostic pour leurs 10 ans de mariage.</li>
<li>Terminez par un simple « On vous aime », ça suffit souvent.</li>
</ul>"""),
  ("Idées pour un livre d'or de mariage original", """
<p>Un livre d'or original, c'est surtout un livre d'or qui donne une idée aux invités. Une question précise débloque tout le monde :</p>
<ul>
<li><b>Le conseil pour les mariés</b> : « Votre meilleur conseil pour un mariage heureux ? »</li>
<li><b>La capsule du temps</b> : « Écrivez un message à lire pour nos 10 ans de mariage. »</li>
<li><b>Le défi photo</b> : « Postez une photo de vous avec l'un des mariés pendant la soirée. »</li>
<li><b>Le souvenir commun</b> : « Racontez votre meilleur souvenir avec nous. »</li>
<li><b>Les pronostics</b> : premier enfant, première dispute, premier voyage…</li>
</ul>
<p>Sur un mur NoteCork, vous pouvez créer une colonne par question (par exemple « Petits mots », « Photos », « Conseils »), et chacun dépose son post-it dans la bonne colonne. Les invités réagissent aux messages des autres avec un cœur ou un rire, ce qui donne envie d'en écrire un à son tour.</p>"""),
  ("Après le mariage : garder tous les souvenirs", """
<p>Le lendemain, relire tous les messages est un vrai moment de bonheur. Avec un livre d'or en ligne, vous les retrouvez tous au même endroit, avec les photos prises par les invités, que vous n'auriez peut-être jamais vues autrement.</p>
<ul>
<li><b>Exportez le mur en PDF</b> pour l'imprimer ou le faire relier avec votre album.</li>
<li><b>Fermez le mur</b> quand vous voulez : il reste visible, mais plus personne ne peut ajouter de message.</li>
<li><b>Choisissez la formule Mariage</b> (14,99 € une seule fois) si vous voulez aussi les vidéos des invités et garder le livre d'or à vie.</li>
</ul>
<p>Le livre d'or vous suit aussi après le grand jour : vous pourrez en créer un pour fêter votre premier anniversaire de mariage, et y ajouter les photos d'hier et d'aujourd'hui.</p>"""),
 ],
)


# Départ d'un collègue : « message de départ collègue », « carte de départ collègue », « mot de départ retraite ».
ARTICLES[("depart", "fr")] = dict(
 title="Message de départ pour un collègue : 50 idées et une carte collective en ligne | NoteCork",
 desc="Quoi écrire pour le départ d'un collègue ? 50 idées de messages (courts, touchants, drôles, retraite) et une carte de départ collective en ligne, gratuite.",
 h1="Message de départ pour un collègue : 50 idées et une carte collective en ligne",
 intro="Un collègue s'en va, pour un nouveau poste, une mutation ou la retraite, et il faut trouver les bons mots. Voici 50 idées de messages à adapter, la marche à suivre pour organiser une carte de départ collective en secret, même avec une équipe en télétravail, et des idées pour l'offrir le jour du pot.",
 faq=[("Que mettre dans un message de départ pour un collègue ?", "Un merci précis (un dossier, un coup de main, sa bonne humeur), un souvenir partagé et un souhait pour la suite. Deux ou trois phrases sincères valent mieux qu'un long texte passe-partout."),
      ("Comment faire une carte de départ collective quand l'équipe est en télétravail ?", "Créez un mur de départ en ligne et envoyez le lien par mail, Teams, Slack ou WhatsApp. Chacun écrit son mot depuis son téléphone ou son ordinateur, sans compte, et vous offrez le mur le dernier jour."),
      ("Comment garder la carte secrète ?", "N'envoyez le lien qu'aux participants, jamais sur un canal où se trouve la personne qui part. Vous pouvez aussi demander à valider les messages avant qu'ils s'affichent."),
      ("Que dire pour un départ à la retraite ?", "Saluez le parcours, racontez un souvenir de travail et parlez de la suite : les projets, le temps retrouvé, la famille. Évitez les blagues sur l'âge, sauf si vous êtes très proches."),
      ("Peut-on imprimer la carte de départ en ligne ?", "Oui : le mur s'exporte en PDF, que vous pouvez imprimer et glisser avec le cadeau. Le lien reste aussi valable pour que la personne relise les messages quand elle veut.")],
 article=[
  ("Pourquoi une carte de départ collective en ligne ?", """
<p>La carte de départ papier qui passe de bureau en bureau a ses limites : elle n'arrive jamais jusqu'aux collègues en télétravail, elle se retrouve sur le bureau de la personne qui part au mauvais moment, et les derniers à signer n'ont plus que deux centimètres de place pour écrire « Bonne continuation ! ».</p>
<p>Une carte de départ en ligne règle tout ça. Chacun écrit depuis son téléphone ou son ordinateur, sans manquer de place, et peut ajouter une photo d'un séminaire, d'un pot ou d'une réunion mémorable. Les anciens collègues, déjà partis ailleurs, peuvent aussi laisser un mot, ce qui touche souvent beaucoup.</p>
<p>Sur un <a href="/fr/">mur de souvenirs NoteCork</a>, les messages s'affichent comme des cartes épinglées, avec les photos en polaroïds. Le jour du départ, vous offrez le lien : la personne garde tous les mots de l'équipe au même endroit, et peut les relire quand elle veut.</p>"""),
  ("Organiser la carte en secret, étape par étape", """
<ul>
<li><b>Créez le mur une à deux semaines avant le départ</b>, avec le prénom dans le titre, par exemple « Merci Nadia ! ». Choisissez le modèle « Départ ».</li>
<li><b>Envoyez le lien aux bonnes personnes</b> : l'équipe, les services avec qui la personne travaillait, les anciens collègues. Utilisez le partage WhatsApp, le mail ou le chat de l'entreprise, mais jamais un canal où se trouve la personne fêtée.</li>
<li><b>Relancez une fois</b>, quelques jours avant le pot. Un message du type « Il reste trois jours pour laisser un mot à Nadia » suffit.</li>
<li><b>Gardez le contrôle</b> : en tant que créateur, vous pouvez valider les messages avant qu'ils s'affichent, corriger le titre ou fermer le mur une fois terminé.</li>
</ul>
<p>Si la collecte pour le cadeau se fait en parallèle, mettez simplement le lien de la cagnotte dans un post-it épinglé en haut du mur.</p>"""),
  ("50 idées de messages de départ pour un collègue", """
<p>Ces messages sont des points de départ : changez un mot, ajoutez un souvenir précis, et ils deviendront les vôtres.</p>
<h3>Messages courts et sincères</h3>
<ul>
<li>Merci pour tout, l'équipe ne sera plus la même sans toi.</li>
<li>Tu vas nous manquer, et ta bonne humeur encore plus.</li>
<li>Bravo pour ce nouveau départ, tu le mérites.</li>
<li>Merci pour ta patience et tes explications, toujours.</li>
<li>Bonne route, et reste en contact !</li>
<li>Ce fut un vrai plaisir de travailler avec toi.</li>
<li>On garde ta tasse, au cas où tu reviendrais.</li>
<li>Merci d'avoir rendu les lundis plus faciles.</li>
<li>Plein de réussite pour la suite, on n'en doute pas.</li>
<li>Pars tranquille, on prend le relais (on va essayer).</li>
</ul>
<h3>Messages plus touchants</h3>
<ul>
<li>Merci de m'avoir si bien accueilli à mon arrivée, je ne l'ai jamais oublié.</li>
<li>Tu as été un collègue, puis un ami. Ça, ça ne s'arrête pas avec un départ.</li>
<li>J'ai appris énormément à tes côtés, merci de ta générosité.</li>
<li>Ton calme dans les moments de rush va nous manquer plus que tu ne le crois.</li>
<li>Merci pour tous les cafés, les fous rires et les conseils.</li>
<li>Ta nouvelle équipe a beaucoup de chance, j'espère qu'elle le sait.</li>
<li>Tu laisses une trace, et pas seulement sur la machine à café.</li>
<li>Merci d'avoir cru en moi quand je doutais.</li>
<li>On a traversé de sacrés dossiers ensemble, je suis fier de ce qu'on a fait.</li>
<li>Prends soin de toi, et n'oublie pas de faire des pauses, cette fois.</li>
</ul>
<h3>Messages drôles</h3>
<ul>
<li>Qui va maintenant réparer l'imprimante ?</li>
<li>Tu pars avec les codes du wifi ? Il faut qu'on parle.</li>
<li>Félicitations, tu échappes enfin à nos réunions du lundi.</li>
<li>Promets-nous de ne pas dire à ta nouvelle équipe qu'on était les meilleurs. Ils seraient jaloux.</li>
<li>On va enfin pouvoir récupérer ta place de parking.</li>
<li>Merci pour toutes les réponses à « tu as deux minutes ? ». Ce n'était jamais deux minutes.</li>
<li>Ton nouveau bureau a-t-il aussi une plante que personne n'arrose ?</li>
<li>Tu pars, mais tes post-it restent. Ils sont partout.</li>
<li>Bon courage à tes nouveaux collègues pour suivre ton rythme.</li>
<li>Si tu t'ennuies, il nous reste quelques tableurs à corriger.</li>
</ul>
<h3>Pour un départ à la retraite</h3>
<ul>
<li>Bravo pour ce beau parcours, et place au temps pour vous.</li>
<li>Merci pour toutes ces années de travail et de transmission.</li>
<li>Profitez de chaque matin sans réveil, vous l'avez bien mérité.</li>
<li>Vos conseils resteront dans nos têtes longtemps.</li>
<li>Que cette nouvelle vie soit pleine de voyages, de jardin et de petits-enfants.</li>
<li>Vous partez avec notre admiration et notre affection.</li>
<li>Une page se tourne, et la suivante s'annonce passionnante.</li>
<li>Merci d'avoir été la mémoire de la maison, on vous appellera pour les vieux dossiers.</li>
<li>Bonne retraite, et pensez à nous de temps en temps un lundi matin.</li>
<li>Vous avez montré l'exemple, à nous de continuer.</li>
</ul>
<h3>Pour un manager ou un responsable</h3>
<ul>
<li>Merci d'avoir toujours défendu l'équipe.</li>
<li>Vous nous avez fait confiance, et ça a tout changé.</li>
<li>Merci pour votre écoute, même les jours chargés.</li>
<li>On a beaucoup grandi grâce à vous.</li>
<li>Votre porte était toujours ouverte, et ça comptait énormément.</li>
<li>Merci pour les objectifs ambitieux, et pour l'aide pour les atteindre.</li>
<li>Vous laissez une équipe soudée, c'est votre plus belle réussite.</li>
<li>Bonne chance dans ce nouveau défi, ils ont de la chance de vous avoir.</li>
<li>Merci d'avoir fêté chaque réussite, même les petites.</li>
<li>On essaiera de garder le cap que vous avez tracé.</li>
</ul>"""),
  ("Le jour du pot : offrir le mur", """
<p>Le moment de la remise compte autant que les messages. Quelques idées qui marchent bien :</p>
<ul>
<li><b>Le diaporama</b> : lancez-le sur l'écran de la salle de réunion pendant le pot. Les photos et les mots défilent un par un, et tout le monde se retrouve à rire ou à s'émouvoir ensemble.</li>
<li><b>La carte avec QR code</b> : imprimez la carte prête à l'emploi de NoteCork et glissez-la dans le cadeau. La personne la scanne et découvre le mur.</li>
<li><b>Le PDF</b> : exportez le mur en PDF pour en garder une version papier.</li>
<li><b>Le lien en message</b> : pour un départ à distance, envoyez simplement le lien le dernier jour, avec un mot de toute l'équipe.</li>
</ul>
<p>Le mur reste en ligne après le départ : la personne peut le relire dans six mois, un soir de nostalgie. Si l'équipe veut y ajouter des vidéos, la formule payante (14,99 € une seule fois pour ce mur) les débloque.</p>"""),
  ("Les petites erreurs à éviter", """
<ul>
<li><b>Le message générique</b> : « Bonne continuation » seul ne dit rien. Ajoutez toujours un détail qui vous est propre.</li>
<li><b>Les blagues qui piquent</b> : ce qui fait rire à la machine à café peut blesser par écrit, surtout si le départ n'est pas souhaité.</li>
<li><b>Les sujets sensibles</b> : on évite les remarques sur la direction, le salaire ou les raisons du départ.</li>
<li><b>La relance oubliée</b> : sans rappel, beaucoup de collègues remettent à plus tard et oublient.</li>
</ul>
<p>Le même principe marche pour d'autres moments : un <a href="../mur-anniversaire-messages-photos/">mur d'anniversaire</a> pour un collègue qui fête ses 40 ans, ou un <a href="../livre-d-or-mariage-en-ligne/">livre d'or en ligne</a> pour le mariage d'un membre de l'équipe.</p>"""),
 ],
)


def appliquer(GUIDES):
    for g in GUIDES:
        for k in ("fr", "en"):
            a = ARTICLES.get((g["id"], k))
            if a: g[k].update(a)

# 20 déc 2026 : QR code de mariage (guide qrcode), article original
ARTICLES[("qrcode", "fr")] = dict(
 title="QR code mariage : le livre d'or sur les tables, idées et carte à imprimer | NoteCork",
 desc="Comment utiliser un QR code au mariage pour le livre d'or : où le placer, quoi écrire sur la carte, 30 idées de phrases et une carte à imprimer prête, gratuite.",
 h1="QR code de mariage : le livre d'or sur chaque table",
 intro="Un petit carré imprimé sur la table, et chaque invité peut laisser un mot, une photo ou une vidéo aux mariés depuis son téléphone. Voici comment bien utiliser le QR code de mariage pour le livre d'or : où le poser, quoi écrire à côté, comment l'imprimer, et des idées de phrases pour donner envie de participer.",
 faq=[("Comment faire un QR code pour un livre d'or de mariage ?", "Créez votre livre d'or en ligne sur NoteCork, puis touchez « QR code » : une carte aux couleurs du mariage, avec le nom des mariés et le QR code, est prête à imprimer. Le QR code mène directement à votre livre d'or."),
      ("Les invités doivent-ils télécharger une appli ?", "Non. Ils ouvrent l'appareil photo de leur téléphone, visent le carré et touchent le lien qui apparaît. Le livre d'or s'ouvre dans le navigateur, sans compte ni mot de passe."),
      ("Où placer le QR code le jour du mariage ?", "Sur chaque table, dans un petit cadre ou glissé dans le marque-place, et une fois à l'entrée ou près du bar. Les tables restent le meilleur endroit : c'est là que les invités ont le temps d'écrire."),
      ("Les messages laissés par QR code sont-ils publics ?", "Non. Seules les personnes qui ont le lien ou le QR code peuvent voir le livre d'or. Vous pouvez aussi choisir de valider chaque message avant qu'il s'affiche."),
      ("Peut-on garder le livre d'or après le mariage ?", "Oui. Le livre d'or est gardé à vie, même en gratuit, et vous pouvez l'exporter en PDF pour l'imprimer ou en faire un album.")],
 article=[
  ("Pourquoi un QR code pour le livre d'or ?", """
<p>Le livre d'or papier posé sur une table à l'entrée a un problème que beaucoup de mariés découvrent le lendemain : il reste souvent à moitié vide. Les invités passent devant en arrivant, ils n'ont pas encore d'idée, il y a la queue, et ils se disent qu'ils reviendront plus tard. Puis la soirée passe.</p>
<p>Le QR code renverse la situation. Au lieu d'attendre que les invités aillent au livre d'or, c'est le livre d'or qui vient à eux, à leur table, au moment où ils ont le temps : entre deux plats, pendant les discours, au dessert. Chacun écrit depuis son propre téléphone, sans attendre son tour, et peut ajouter une photo prise dans la journée.</p>
<p>Autre avantage : les invités qui écrivent mal ou qui sont timides devant une page blanche se lancent plus facilement sur un écran. Et les messages arrivent tous au même endroit, lisibles, classés, prêts à être relus. Pour les mariés, c'est l'assurance de retrouver des dizaines de petits mots au lieu de quelques signatures.</p>
<p>Le QR code ne remplace pas forcément le livre papier. Beaucoup de couples gardent un joli carnet à l'entrée pour ceux qui aiment écrire à la main, et ajoutent un QR code sur chaque table pour tous les autres. Les deux se complètent très bien.</p>"""),
  ("Où placer le QR code le jour J", """
<p>L'endroit compte autant que le QR code lui-même. Un carré caché derrière un bouquet ne sera jamais flashé. Voici les emplacements qui marchent le mieux.</p>
<ul>
<li><b>Sur chaque table</b>, dans un petit cadre doré ou sur un chevalet. C'est l'emplacement le plus efficace, parce que les invités y restent longtemps assis.</li>
<li><b>Dans le marque-place</b> : une petite carte glissée sous la serviette ou à côté du prénom de chaque invité. Personne ne peut la manquer.</li>
<li><b>Au dos du menu</b> : les invités le lisent forcément, et le QR code y trouve naturellement sa place.</li>
<li><b>À l'entrée de la salle ou près du bar</b>, sur un panneau plus grand, pour ceux qui attendent pendant le vin d'honneur.</li>
<li><b>Près de la table des photos</b>, si vous avez un coin photo ou un photobooth : c'est le moment idéal pour partager une photo dans le livre d'or.</li>
<li><b>Dans le message de remerciement</b> envoyé après le mariage, pour les invités qui n'ont pas eu le temps d'écrire pendant la fête et pour ceux qui n'ont pas pu venir.</li>
</ul>
<p>Un conseil : demandez aux témoins de rappeler l'existence du livre d'or au moment du dessert ou juste après les discours. Une phrase au micro suffit, et c'est souvent à ce moment-là que les plus beaux messages arrivent.</p>"""),
  ("Quoi écrire à côté du QR code : 30 idées de phrases", """
<p>Un QR code seul ne dit pas ce qu'il cache. Une petite phrase à côté donne envie de le flasher et explique quoi faire. Choisissez le ton qui vous ressemble.</p>
<h3>Phrases simples et claires</h3>
<ul>
<li>Laissez-nous un petit mot !</li>
<li>Flashez-moi pour signer notre livre d'or.</li>
<li>Un mot, une photo, un souvenir : c'est par ici.</li>
<li>Notre livre d'or est dans votre téléphone.</li>
<li>Visez le carré avec votre appareil photo, et écrivez-nous.</li>
<li>Partagez vos photos de la journée avec nous.</li>
<li>Votre message compte pour nous, laissez-le ici.</li>
<li>Signez notre livre d'or sans quitter votre chaise.</li>
<li>Un petit mot pour les mariés ? Scannez ici.</li>
<li>Vos photos et vos mots, tous au même endroit.</li>
</ul>
<h3>Phrases tendres</h3>
<ul>
<li>Vos mots resteront avec nous pour toujours.</li>
<li>Aidez-nous à garder ce jour en mémoire.</li>
<li>Un souvenir, un vœu, un conseil : on lira tout, promis.</li>
<li>Écrivez-nous ce que vous nous souhaitez pour la suite.</li>
<li>Laissez une trace de ce beau jour dans notre histoire.</li>
<li>Dans quelques années, on relira vos messages avec émotion.</li>
<li>Merci d'être là. Racontez-nous votre plus beau moment de la journée.</li>
<li>Chaque mot sera un trésor pour nous.</li>
<li>Votre présence est notre plus beau cadeau, votre message sera le deuxième.</li>
<li>Partagez votre souvenir préféré avec nous.</li>
</ul>
<h3>Phrases drôles</h3>
<ul>
<li>Ce carré ne mord pas. Flashez-le.</li>
<li>Pas de stylo ? Pas d'excuse !</li>
<li>Votre téléphone sert enfin à quelque chose de beau.</li>
<li>Promis, on ne corrigera pas les fautes.</li>
<li>Conseils conjugaux bienvenus, même les mauvais.</li>
<li>Photos floues acceptées, surtout après minuit.</li>
<li>Scannez avant le dessert, après on ne garantit rien.</li>
<li>Le seul livre d'or où on peut écrire en dansant.</li>
<li>Vos pronostics pour nos 10 ans de mariage ? On les garde précieusement.</li>
<li>Livre d'or 2.0 : même mamie peut le faire !</li>
</ul>
<p>Pour aller plus loin, notre guide <a href="../livre-d-or-mariage-en-ligne/">livre d'or de mariage en ligne</a> propose aussi des idées de messages à donner aux invités qui sèchent devant leur écran.</p>"""),
  ("Créer et imprimer la carte QR code", """
<p>Avec NoteCork, tout se fait en quelques minutes depuis votre téléphone ou votre ordinateur.</p>
<ul>
<li><b>Créez le livre d'or</b> depuis l'<a href="/fr/">accueil de NoteCork</a> et donnez-lui le nom des mariés. Aucun compte n'est obligatoire.</li>
<li><b>Touchez « QR code »</b> : une carte prête à imprimer apparaît, aux couleurs d'un faire-part de mariage, avec vos prénoms, une petite phrase et le QR code.</li>
<li><b>Téléchargez-la</b> et imprimez-la chez vous ou chez un imprimeur, en autant d'exemplaires que de tables.</li>
<li><b>Gardez le lien de gestion</b> que vous recevez à la création : il vous permet de valider les messages, de changer les réglages et d'exporter le livre d'or.</li>
</ul>
<h3>Les bons réflexes pour l'impression</h3>
<ul>
<li>Ne réduisez pas trop le QR code : un carré bien visible se lit tout de suite, même dans une salle un peu sombre.</li>
<li>Gardez un fort contraste : un QR code foncé sur fond clair se lit beaucoup mieux qu'un dessin pastel sur fond doré.</li>
<li>Évitez le papier très brillant, qui fait des reflets sous les lumières de la salle.</li>
<li>Testez une carte imprimée avec plusieurs téléphones avant d'imprimer toute la série.</li>
<li>Ajoutez une petite ligne pour les moins habitués : « Ouvrez l'appareil photo et visez le carré ».</li>
</ul>"""),
  ("Pendant et après le mariage", """
<p>Le soir même, vous pouvez jeter un œil aux premiers messages depuis votre téléphone, ou laisser la surprise pour le lendemain. Beaucoup de couples aiment projeter le livre d'or en diaporama pendant la soirée : chaque nouveau message apparaît à l'écran, et cela encourage les autres invités à participer.</p>
<p>Si vous préférez garder le contrôle, activez la validation des messages : rien ne s'affiche tant que vous n'avez pas accepté. C'est utile pour les grands mariages, où tout le monde ne se connaît pas.</p>
<p>Après la fête, le QR code continue de marcher. Les invités qui rentrent tard peuvent écrire le lendemain, et le lien peut être ajouté à votre message de remerciement. Les proches qui n'ont pas pu venir, comme un grand-parent malade ou un ami à l'étranger, peuvent eux aussi laisser un mot.</p>
<p>Enfin, pensez au souvenir. Le livre d'or est gardé à vie, même en gratuit, et vous pouvez l'exporter en PDF pour l'imprimer et le relier, à côté de l'album photo. Si vous voulez aussi recevoir les vidéos des invités, ou plus de 50 messages, la formule Mariage les débloque en une seule fois, sans abonnement.</p>
<p>Un QR code, une jolie carte et une phrase qui donne envie : il n'en faut pas plus pour que votre livre d'or se remplisse de vrais souvenirs.</p>"""),
 ])

ARTICLES[("photosmariage", "fr")] = dict(
 title="Récupérer les photos des invités du mariage : album partagé et QR code | NoteCork",
 desc="Comment récupérer toutes les photos prises par les invités de votre mariage : album partagé, QR code sur les tables, message de relance et 25 idées de phrases.",
 h1="Récupérer les photos des invités du mariage",
 intro="Le soir du mariage, des centaines de photos dorment dans les téléphones des invités : les fous rires du vin d'honneur, la piste de danse, la grand-mère qui ouvre le bal. Le photographe ne peut pas être partout. Voici comment récupérer toutes ces photos simplement, au même endroit, sans relancer chaque invité un par un.",
 faq=[
  ("Comment récupérer les photos des invités après un mariage ?", "Le plus simple est de créer un album partagé avant le jour J, puis de donner son lien à tout le monde : un QR code sur les tables pendant la fête, et un message WhatsApp ou un e-mail le lendemain. Chaque invité dépose ses photos depuis son téléphone, sans compte."),
  ("Faut-il une application pour un album photo de mariage ?", "Non. Avec NoteCork, le QR code ou le lien s'ouvre dans le navigateur du téléphone. Les invités n'installent rien, ce qui évite de perdre ceux qui ne veulent pas créer de compte."),
  ("Quand envoyer le lien de l'album aux invités ?", "Deux fois : pendant la fête, grâce au QR code sur les tables, puis le lendemain ou dans les deux jours, quand les invités regardent leurs photos. C'est souvent à ce moment-là qu'ils en ajoutent le plus."),
  ("Peut-on séparer les photos par moment de la journée ?", "Oui. Le modèle « Photos des invités » propose une colonne par moment : cérémonie, vin d'honneur, soirée. Vous pouvez les renommer ou en ajouter, par exemple pour la mairie ou le brunch du lendemain."),
  ("Peut-on mettre les photos et le livre d'or au même endroit ?", "Oui. Vous pouvez garder un livre d'or pour les messages et un album pour les photos, ou laisser les invités joindre une photo à leur message dans le livre d'or. Les deux se partagent avec un QR code."),
 ],
 article=[
  ("Pourquoi les photos des invités se perdent", """<p>Le lendemain d'un mariage, beaucoup de couples font le même constat : tout le monde a pris des photos, mais personne ne les a envoyées. Certaines arrivent dans un groupe WhatsApp, d'autres sur les réseaux sociaux, d'autres restent pour toujours dans la galerie d'un téléphone. Et quand on les demande trois semaines plus tard, la moitié des invités ont oublié, ou ne savent plus lesquelles ils ont prises.</p>
<p>Ces photos ont pourtant une valeur particulière. Le photographe s'occupe des grands moments et des portraits. Les invités, eux, captent tout le reste : la table des cousins, le discours raté du témoin, les enfants sous la nappe, les amis de longue date qui se retrouvent. Ce sont souvent les images qui font le plus rire, des années après.</p>
<p>Pour les récupérer, il faut deux choses : un seul endroit où tout le monde dépose ses photos, et un moyen très simple d'y accéder, au bon moment.</p>"""),
  ("Les solutions possibles, et leurs limites", """<p>Plusieurs méthodes existent, chacune avec ses défauts :</p>
<ul><li><strong>Le groupe WhatsApp</strong> : pratique sur le moment, mais les photos sont compressées, noyées dans les messages, et tout le monde n'est pas dans le groupe.</li>
<li><strong>Le mot-dièse sur les réseaux sociaux</strong> : seuls les invités qui publient en public y participent, et les photos ne vous appartiennent pas vraiment.</li>
<li><strong>Les appareils jetables sur les tables</strong> : charmants, mais il faut faire développer les pellicules, et beaucoup de photos sont ratées.</li>
<li><strong>Les dossiers partagés</strong> : efficaces, mais ils demandent souvent un compte, et beaucoup d'invités abandonnent avant d'arriver au bout.</li></ul>
<p>Le plus important est que l'ajout d'une photo prenne quelques secondes, sans compte ni application. Chaque étape en plus fait perdre des invités, surtout les plus âgés.</p>"""),
  ("Créer un album photo partagé pour le mariage", """<p>Sur NoteCork, créez un mur à partir du modèle « Photos des invités ». Il est déjà prêt avec trois colonnes : cérémonie, vin d'honneur et soirée. Donnez-lui le nom des mariés, par exemple « Les photos de Léa et Thomas ». Vous pouvez renommer les colonnes ou en ajouter une pour la mairie, les préparatifs ou le brunch du lendemain.</p>
<p>Une fois l'album créé, vous obtenez un lien et un QR code. Les invités les ouvrent dans le navigateur de leur téléphone, choisissent la colonne et ajoutent leurs photos, avec un petit mot s'ils le souhaitent. Ils n'ont rien à installer, et vous voyez les photos arriver au fur et à mesure.</p>
<p>Si vous avez aussi un <a href="../livre-d-or-mariage-en-ligne/">livre d'or en ligne</a>, vous pouvez garder les deux côte à côte : un pour les messages, un pour les photos. Ou bien laisser les invités joindre une photo à leur message dans le livre d'or.</p>"""),
  ("Où placer le QR code le jour J", """<p>Le QR code est la clé : il transforme l'envie de partager en geste immédiat. Quelques emplacements qui marchent bien :</p>
<ul><li>Sur chaque table, dans un petit cadre ou au dos du marque-place.</li>
<li>À côté du livre d'or ou du photobooth, là où les invités prennent déjà des photos.</li>
<li>Au bar ou près du buffet du vin d'honneur, où l'on attend quelques minutes.</li>
<li>Sur le menu ou le plan de table.</li>
<li>Sur un panneau à l'entrée de la salle, avec une phrase courte.</li></ul>
<p>Pour aller plus loin sur l'impression et la carte, notre guide sur le <a href="../qr-code-mariage/">QR code de mariage</a> explique comment préparer une carte aux couleurs du mariage.</p>"""),
  ("25 idées de phrases pour inviter à partager les photos", """<p>Une phrase sympathique à côté du QR code fait toute la différence. Voici des idées originales à reprendre ou à adapter :</p>
<ol><li>Vos photos, nos souvenirs : partagez-les ici.</li>
<li>Vous avez saisi un joli moment ? Déposez-le dans notre album.</li>
<li>Le photographe ne peut pas être partout. Vous, si.</li>
<li>Flashez, ajoutez vos photos, c'est tout.</li>
<li>Nos plus beaux souvenirs sont peut-être dans votre téléphone.</li>
<li>Une photo floue, une photo drôle, une photo ratée : on les veut toutes.</li>
<li>Aidez-nous à revivre la soirée : partagez vos photos.</li>
<li>Pas besoin d'appli : visez, flashez, partagez.</li>
<li>Vous êtes nos photographes officiels ce soir.</li>
<li>Chaque photo compte, même celle de la piste de danse à 2 h du matin.</li>
<li>Envoyez-nous vos plus beaux clichés de la cérémonie.</li>
<li>Le vin d'honneur en images : à vous de jouer.</li>
<li>Un selfie avec les mariés ? Il a sa place dans l'album.</li>
<li>Partagez vos photos ce soir ou demain matin, l'album reste ouvert.</li>
<li>On a hâte de voir la soirée à travers vos yeux.</li>
<li>Votre meilleure photo de la journée, c'est par ici.</li>
<li>Photographes amateurs bienvenus.</li>
<li>Gardez vos photos, mais partagez-en une copie avec nous.</li>
<li>Ce soir, l'album, c'est vous qui le faites.</li>
<li>Un QR code, quelques secondes, des souvenirs pour toujours.</li>
<li>Les enfants aussi peuvent déposer leurs dessins et leurs photos.</li>
<li>De la mairie au dessert : déposez toutes vos photos ici.</li>
<li>Pour nous, vos photos valent tous les cadeaux.</li>
<li>Les plus belles photos seront peut-être dans notre album papier.</li>
<li>Merci de partager ces moments avec nous, en vrai et en photos.</li></ol>"""),
  ("Les moments que les invités photographient le mieux", """<p>Les invités ont un avantage sur le photographe : ils sont partout à la fois, et les gens ne posent pas devant eux. Vous pouvez leur glisser quelques idées, sur la carte du QR code ou dans le programme de la journée, pour que l'album couvre toute la fête :</p>
<ul><li>Les préparatifs, du côté de la mariée comme du marié, que le photographe ne voit pas toujours.</li>
<li>L'arrivée des invités et les retrouvailles devant la mairie ou l'église.</li>
<li>Les tables pendant le repas, avec les voisins de table et les enfants.</li>
<li>Les coulisses : les témoins qui répètent leur discours, le traiteur, la décoration.</li>
<li>La piste de danse, tard dans la soirée, quand le photographe est déjà parti.</li>
<li>Le lendemain, si un brunch ou un déjeuner est prévu.</li></ul>
<p>Un conseil simple à transmettre : tenir le téléphone à l'horizontale, s'approcher plutôt que zoomer, et ne pas hésiter à multiplier les prises. Rappelez aussi, gentiment, que pendant la cérémonie les téléphones restent discrets, pour laisser le photographe travailler et profiter du moment. L'album, lui, reste ouvert toute la soirée et les jours suivants : il n'y a aucune urgence à partager tout de suite.</p>"""),
  ("Après le mariage : relancer et garder les photos", """<p>Le lendemain, beaucoup d'invités font défiler leurs photos et en découvrent de très belles. C'est le moment idéal pour envoyer un message court dans le groupe WhatsApp ou par e-mail, avec le lien de l'album. Par exemple : « Merci pour cette journée magique ! Si vous avez des photos, déposez-les ici, on serait si heureux de les voir. » Vous pouvez reprendre ce message dans vos remerciements, quelques jours plus tard.</p>
<p>Pensez aussi aux invités qui n'ont pas pu venir : avec le lien, ils découvrent les photos et peuvent laisser un mot dans le livre d'or.</p>
<p>Enfin, gardez une trace. Prenez le temps de trier les photos, choisissez vos préférées pour un album papier ou un mur de cadres, et conservez l'album en ligne comme un souvenir commun. Si vous voulez aussi recevoir les vidéos des invités, la formule Mariage les débloque en une seule fois, sans abonnement.</p>
<p>Un album prêt avant le jour J, un QR code sur les tables, un petit message le lendemain : c'est souvent suffisant pour retrouver, au même endroit, la journée vue par tous ceux qui l'ont partagée avec vous.</p>"""),
 ],
)

ARTICLES[("messagesmaries", "fr")] = dict(
 title="Messages pour les mariés : 40 idées de vœux pour une carte de mariage | NoteCork",
 desc="Que écrire aux mariés sur une carte ou dans le livre d'or ? 40 idées de messages de mariage : touchants, drôles, courts, pour un ami, la famille ou un collègue.",
 h1="Messages pour les mariés : que écrire sur une carte de mariage",
 intro="Le stylo au-dessus de la carte, la file qui attend derrière vous au livre d'or, et rien ne vient. C'est la situation la plus courante des mariages. Pourtant, un bon message pour les mariés tient en trois phrases : des félicitations, un souvenir, un vœu. Voici une méthode simple et 40 idées de messages à reprendre ou à adapter, selon votre lien avec les mariés.",
 faq=[
  ("Que écrire sur une carte de mariage ?", "Commencez par des félicitations, ajoutez un souvenir ou un détail qui vous lie aux mariés, puis terminez par un vœu pour leur vie à deux. Trois ou quatre phrases suffisent, et le message gagne toujours à être signé de votre prénom."),
  ("Quelle est la phrase la plus simple à écrire aux mariés ?", "« Félicitations à tous les deux, et tout notre bonheur pour la suite ! » fonctionne dans toutes les situations, même pour un collègue ou un invité que vous connaissez peu."),
  ("Peut-on écrire un message drôle pour un mariage ?", "Oui, si vous connaissez bien les mariés et que la blague ne vise personne. Évitez les allusions aux ex, au divorce ou à l'argent, et gardez une phrase sincère pour finir."),
  ("Faut-il tutoyer ou vouvoyer les mariés ?", "Faites comme d'habitude avec eux. Si vous vouvoyez l'un des deux, vous pouvez écrire « à vous deux », qui marche dans les deux cas."),
  ("Peut-on laisser un message aux mariés sans être présent ?", "Oui. Avec un livre d'or en ligne, les invités absents ouvrent le lien et laissent leur mot, avec une photo s'ils le veulent. Les mariés retrouvent tous les messages au même endroit."),
 ],
 article=[
  ("La méthode en trois temps", """<p>Un message de mariage n'a pas besoin d'être long ni très original. Ce que les mariés relisent avec émotion, des années après, ce sont les mots qui leur ressemblent. La méthode la plus sûre tient en trois temps :</p>
<ul><li><strong>Les félicitations</strong> : une première phrase simple, « Félicitations à vous deux ! » ou « Quelle belle journée ! ».</li>
<li><strong>Le souvenir</strong> : un détail qui vous lie aux mariés, ou un moment de la journée. C'est ce qui rend le message unique.</li>
<li><strong>Le vœu</strong> : une phrase tournée vers l'avenir, pour leur couple, leurs projets, leur maison ou leurs voyages.</li></ul>
<p>Terminez par votre prénom, et ceux de votre famille si vous écrivez à plusieurs. Dans un livre d'or, une signature vague comme « tes amis » devient vite un mystère dix ans plus tard.</p>
<p>Un conseil pratique : préparez votre message avant d'arriver au mariage. Une phrase notée dans le téléphone, et vous n'aurez plus qu'à l'adapter avec un détail de la journée, la robe, le discours du témoin ou la première danse.</p>"""),
  ("Messages courts et simples", """<p>Parfaits pour une carte jointe au cadeau, un collègue ou un mot rapide dans le livre d'or :</p>
<ul><li>Félicitations à tous les deux, et tout notre bonheur pour la suite !</li>
<li>Merci pour cette journée magnifique. Longue vie aux mariés !</li>
<li>Tous nos vœux de bonheur pour cette nouvelle aventure à deux.</li>
<li>Que cette belle journée soit la première d'une longue série.</li>
<li>Un grand oui, et une belle vie devant vous. Félicitations !</li>
<li>Vous étiez rayonnants aujourd'hui. Restez comme ça !</li>
<li>Plein d'amour, de rires et de voyages pour la suite.</li>
<li>Deux prénoms, une même histoire. Tous nos vœux !</li>
<li>Que votre amour grandisse un peu plus chaque année.</li>
<li>Merci pour la fête, la danse et le gâteau. Tout notre bonheur !</li></ul>"""),
  ("Messages touchants pour les mariés", """<p>Pour la famille proche, les amis de longue date ou quand on veut simplement dire les choses :</p>
<ul><li>Vous voir vous dire oui aujourd'hui, c'était voir deux personnes que l'on aime se trouver pour de bon.</li>
<li>On savait depuis le premier jour que vous étiez faits l'un pour l'autre. Aujourd'hui, c'est officiel.</li>
<li>Que votre maison soit toujours pleine de rires, d'amis et de bons repas.</li>
<li>Le plus beau dans votre histoire, c'est la façon dont vous vous regardez. Gardez ce regard.</li>
<li>Merci de nous avoir laissés être témoins de ce moment. Nous ne l'oublierons pas.</li>
<li>Puissiez-vous traverser les années main dans la main, les jours de soleil comme les jours de pluie.</li>
<li>Aujourd'hui commence le plus beau des voyages. Bonne route à vous deux.</li>
<li>Que chaque anniversaire de mariage vous rappelle à quel point ce jour était beau.</li>
<li>Il y a des couples qui donnent envie de croire à l'amour. Vous en faites partie.</li>
<li>Nous vous souhaitons une vie simple et pleine, faite de petits bonheurs et de grands projets.</li></ul>"""),
  ("Messages drôles et légers", """<p>À réserver aux mariés que vous connaissez bien, et toujours avec une phrase sincère pour finir :</p>
<ul><li>Félicitations ! Maintenant, vous avez quelqu'un avec qui partager la télécommande pour toujours.</li>
<li>Le mariage, c'est comme le Wi-Fi : invisible, mais on s'en rend compte quand il manque. Restez connectés !</li>
<li>Vous avez dit oui devant témoins, impossible de revenir en arrière. Tous nos vœux !</li>
<li>Conseil d'expert : dites « tu as raison » souvent, et « je t'aime » encore plus souvent.</li>
<li>Merci pour la fête. Nos pieds ne vous remercient pas, mais nous si !</li>
<li>Rendez-vous dans 50 ans pour les noces d'or. On réserve déjà la piste de danse.</li>
<li>Qu'il y ait toujours du chocolat dans les placards et du rire à la maison.</li>
<li>Félicitations ! Vous avez officiellement trouvé quelqu'un qui supporte vos chansons sous la douche.</li>
<li>Que votre amour dure plus longtemps que le discours du témoin.</li>
<li>Pour info, on a pris trois parts de gâteau. Tout notre bonheur aux mariés !</li></ul>"""),
  ("Messages selon votre lien avec les mariés", """<p><strong>Pour un ami ou une amie</strong> :</p>
<ul><li>On a tout vécu ensemble, et aujourd'hui je te vois heureux comme jamais. Merci de m'avoir laissé une place dans cette journée.</li>
<li>Des soirées étudiantes à ton mariage, quel chemin ! Je suis tellement fier de toi. Tout mon bonheur à vous deux.</li>
<li>Tu m'as parlé de lui (ou d'elle) dès le premier rendez-vous, et je savais déjà. Félicitations, mon ami.</li>
<li>Promis, je serai toujours là pour les dîners du samedi et les coups de main pour les déménagements.</li></ul>
<p><strong>Pour la famille</strong> :</p>
<ul><li>Te voir dire oui aujourd'hui a ému toute la famille. Bienvenue à (prénom), qui fait désormais partie des nôtres.</li>
<li>Ma petite sœur s'est mariée, et je ne m'en remets pas. Je vous souhaite tout le bonheur du monde.</li>
<li>Grand-père et grand-mère seraient si fiers de vous voir aujourd'hui. Nous le sommes pour eux.</li>
<li>Mon fils, ma belle-fille : que votre vie soit aussi belle que cette journée.</li></ul>
<p><strong>Pour un collègue ou une connaissance</strong> :</p>
<ul><li>Félicitations pour votre mariage ! Toute l'équipe vous souhaite beaucoup de bonheur.</li>
<li>Merci pour l'invitation et pour cette belle fête. Tous nos vœux de bonheur aux mariés.</li></ul>
"""),
  ("Ce qu'il vaut mieux éviter", """<p>Quelques pièges reviennent souvent dans les livres d'or :</p>
<ul><li><strong>Les allusions aux ex, au divorce ou aux statistiques</strong> : même en plaisantant, elles tombent mal le jour J.</li>
<li><strong>Les blagues privées incompréhensibles</strong> : l'un des deux mariés, ou les familles, risquent de ne pas comprendre.</li>
<li><strong>Les questions sur les enfants</strong> : « Et maintenant, le bébé ? » met souvent mal à l'aise.</li>
<li><strong>Le message sans signature</strong> : dans dix ans, personne ne saura qui a écrit « Bravo, c'était top ».</li>
<li><strong>Le roman</strong> : un livre d'or se partage, et la file attend derrière vous. Gardez les longues déclarations pour une lettre.</li></ul>
<p>En cas de doute, la phrase la plus simple reste la meilleure. Les mariés retiendront surtout que vous avez pris le temps d'écrire.</p>"""),
  ("Recueillir tous les messages dans un livre d'or en ligne", """<p>Le livre d'or papier a un défaut : beaucoup d'invités ne le voient jamais, ou passent devant au moment où la file est trop longue. Un <a href="../livre-d-or-mariage-en-ligne/">livre d'or de mariage en ligne</a> règle le problème. Chaque invité scanne un QR code posé sur sa table et écrit son message depuis son téléphone, quand il en a envie, avec une photo s'il le souhaite.</p>
<p>Sur NoteCork, le modèle « Livre d'or de mariage » est prêt en un clic, sans compte pour les invités. Les mariés voient les messages arriver pendant la soirée, et les invités absents peuvent aussi laisser leur mot grâce au lien. Notre guide sur le <a href="../qr-code-mariage/">QR code de mariage</a> explique où le placer pour que tout le monde participe.</p>
<p>Pour aider les invités qui ne savent pas quoi écrire, une astuce marche très bien : glissez deux ou trois idées de cette page sur la carte du QR code, ou une question simple, comme « Un vœu pour nos dix ans de mariage ? ». Les messages deviennent plus personnels, et plus nombreux.</p>
<p>Le livre d'or reste gardé à vie, même en gratuit, et peut être exporté en PDF pour l'imprimer à côté de l'album photo. La formule Mariage débloque en une seule fois les vidéos et plus de 50 messages, sans abonnement. Et pour les photos de la journée, pensez aussi à <a href="../recuperer-photos-invites-mariage/">récupérer les photos des invités</a> dans un album partagé.</p>"""),
 ],
)

ARTICLES[("evjf", "fr")] = dict(
    title="Idées EVJF et EVG : 40 activités, défis et souvenirs | NoteCork",
    desc="Idées d'EVJF et d'EVG pour tous les budgets : activités, défis drôles mais bienveillants, organisation pas à pas et un mur de souvenirs à offrir aux mariés.",
    h1="Idées EVJF et EVG : activités, défis et souvenirs de la fête",
    intro="Un enterrement de vie de jeune fille ou de garçon réussi ne se mesure ni au budget ni au nombre de défis. Il réussit quand la personne fêtée se sent entourée, rit beaucoup et repart avec des souvenirs qu'elle a envie de garder. Voici une méthode simple pour l'organiser, plus de 40 idées d'activités et de défis, et une façon de rassembler toutes les photos et les petits mots des amis.",
    faq=[
        ("Combien de temps avant le mariage organiser l'EVJF ?", "L'idéal est un à deux mois avant le mariage. Cela laisse le temps de récupérer après la fête et évite de mélanger l'EVJF avec les derniers préparatifs, souvent stressants."),
        ("Qui paie l'EVJF ou l'EVG ?", "En général, les participants se partagent les frais et la personne fêtée ne paie rien. Annoncez un budget par personne dès le départ pour que chacun puisse dire oui ou non sans gêne."),
        ("Combien de personnes inviter ?", "Entre 6 et 12 personnes, c'est souvent le plus simple à organiser. Au-delà, les réservations deviennent compliquées et il est plus difficile que chacun passe du temps avec la personne fêtée."),
        ("Faut-il garder la surprise ?", "Gardez la surprise sur le programme, mais pas forcément sur la date. Prévenez la personne fêtée de bloquer le week-end, et demandez discrètement à son entourage ce qu'elle n'aimerait surtout pas faire."),
        ("Comment garder un souvenir de l'EVJF ?", "Créez un mur de souvenirs partagé avant la fête. Chaque participant y dépose ses photos et un petit mot, et vous offrez le lien à la personne fêtée, par exemple le jour du mariage."),
    ],
    article=[
        ("Organiser un EVJF en 5 étapes", """<p>La plupart des EVJF ratés le sont pour la même raison : un programme pensé pour le groupe, et pas pour la personne fêtée. Avant de réserver quoi que ce soit, prenez dix minutes pour poser les bases.</p>
<ul><li><strong>Fixez la date tôt</strong> : un sondage entre les participants, deux ou trois dates possibles, et on garde celle qui convient au plus grand nombre.</li>
<li><strong>Annoncez un budget par personne</strong> : 50 €, 150 € ou 300 €, peu importe, mais dites-le dès le départ. C'est la meilleure façon d'éviter les tensions.</li>
<li><strong>Interrogez l'entourage</strong> : le ou la partenaire, la famille proche. Ce que la personne adore, ce qu'elle déteste, ce qui la mettrait mal à l'aise.</li>
<li><strong>Choisissez un fil rouge</strong> : un thème, une couleur, une destination ou un souvenir commun. Cela donne une cohérence à la journée sans demander beaucoup d'efforts.</li>
<li><strong>Prévoyez un endroit pour les souvenirs</strong> : un mur partagé où chacun dépose photos et messages, créé avant la fête pour que même les absents puissent participer.</li></ul>"""),
        ("Des idées d'activités pour tous les budgets", """<p>Mélangez une activité qui fait bouger, un moment calme et un bon repas : c'est la recette d'une journée équilibrée. Voici des idées classées par budget.</p>
<p><strong>Petit budget (moins de 50 € par personne)</strong></p>
<ul><li>Pique-nique géant dans un parc, avec nappe, fleurs et jeux en bois</li>
<li>Soirée karaoké à la maison avec les chansons de son adolescence</li>
<li>Rallye photo dans sa ville, avec une liste de clichés à réaliser</li>
<li>Atelier fait maison : couronnes de fleurs, bougies ou bracelets</li>
<li>Randonnée suivie d'un apéro au coucher du soleil</li>
<li>Soirée jeux de société et pizzas maison</li>
<li>Blind test sur les films et séries préférés de la personne fêtée</li></ul>
<p><strong>Budget moyen (50 à 150 € par personne)</strong></p>
<ul><li>Cours de cuisine, de pâtisserie ou de cocktails</li>
<li>Escape game, suivi d'un dîner au restaurant</li>
<li>Après-midi au spa ou au hammam</li>
<li>Initiation au paddle, au kayak ou à l'accrobranche</li>
<li>Atelier de dégustation de vins ou de bières artisanales</li>
<li>Séance photo avec un photographe, en tenue assortie</li>
<li>Cours de danse : salsa, pole dance, claquettes ou danse de salon</li></ul>
<p><strong>Gros budget (plus de 150 € par personne)</strong></p>
<ul><li>Week-end dans un gîte avec piscine, à la campagne ou à la mer</li>
<li>City trip dans une capitale européenne</li>
<li>Journée au parc d'attractions avec nuit à l'hôtel</li>
<li>Croisière ou location d'un bateau à la journée</li>
<li>Stage de pilotage ou baptême de parachute en tandem</li>
<li>Séjour au ski ou en chalet</li></ul>"""),
        ("Des défis drôles et bienveillants", """<p>Les défis font partie de la tradition, mais ils doivent faire rire la personne fêtée, pas la mettre mal à l'aise. Une bonne règle : chaque défi doit pouvoir être refusé sans conséquence, et rien ne doit être publié sans son accord.</p>
<ul><li>Obtenir un conseil de mariage auprès d'un couple marié depuis plus de 30 ans</li>
<li>Faire une photo avec cinq inconnus qui forment un cœur avec leurs mains</li>
<li>Convaincre un serveur de chanter « joyeux anniversaire »... de mariage</li>
<li>Réciter les prénoms de tous les invités du mariage sans se tromper</li>
<li>Deviner trois anecdotes sur son ou sa partenaire, recueillies à l'avance</li>
<li>Apprendre une phrase d'amour dans cinq langues auprès de passants</li>
<li>Imiter la demande en mariage devant tout le groupe</li>
<li>Collectionner les signatures d'inconnus sur un t-shirt ou un voile</li>
<li>Prendre un selfie avec quelqu'un qui porte le même prénom que son ou sa partenaire</li>
<li>Faire goûter un plat à l'aveugle et deviner tous les ingrédients</li>
<li>Envoyer un message vocal tendre à son ou sa partenaire devant tout le monde</li>
<li>Trouver un objet de chaque couleur de l'arc-en-ciel en moins de 20 minutes</li>
<li>Répondre au quiz des amis : « Qui la connaît le mieux ? »</li>
<li>Danser trente secondes sur la chanson choisie par le groupe</li></ul>
<p>Pour un EVG, les mêmes idées fonctionnent très bien. Ajoutez un petit tournoi sportif, un concours de pétanque ou un barbecue géant, et vous avez une journée complète.</p>"""),
        ("Les petites attentions qui font la différence", """<p>Ce sont souvent les détails qui marquent le plus. Ils coûtent peu et montrent que la journée a été pensée pour la personne fêtée.</p>
<ul><li><strong>Un accessoire commun</strong> : bandeaux, t-shirts, lunettes ou bracelets assortis, pour reconnaître le groupe en photo.</li>
<li><strong>Une playlist</strong> faite à partir des chansons que chaque participant associe à la personne fêtée.</li>
<li><strong>Un message des absents</strong> : une vidéo ou un petit mot de ceux qui n'ont pas pu venir, lu pendant le repas.</li>
<li><strong>Un carnet de conseils</strong> où chacun écrit un conseil, drôle ou sérieux, pour la vie à deux.</li>
<li><strong>Un temps calme</strong> : un brunch le lendemain, sans programme, pour se raconter la veille.</li></ul>"""),
        ("Les erreurs à éviter", """<p>Quelques pièges reviennent souvent, et ils sont faciles à éviter avec un peu d'anticipation.</p>
<ul><li><strong>Un programme trop chargé</strong> : trois activités par jour suffisent largement. Gardez du temps pour discuter, manger et souffler.</li>
<li><strong>Des défis humiliants</strong> : ce qui fait rire le groupe peut blesser la personne fêtée. Au moindre doute, on oublie le défi.</li>
<li><strong>Un budget annoncé trop tard</strong> : rien n'est plus gênant que de découvrir la facture à la fin du week-end. Faites une cagnotte dès le départ.</li>
<li><strong>Trop d'alcool</strong> : prévoyez de l'eau, un vrai repas et un retour organisé. Personne n'a envie de passer le lendemain au lit.</li>
<li><strong>Des photos publiées sans accord</strong> : partagez-les dans un espace privé, et laissez la personne fêtée choisir ce qui sort du groupe.</li>
<li><strong>Oublier les absents</strong> : un collègue loin, une grand-mère, une amie enceinte qui ne peut pas suivre le rythme. Un petit mot ou une vidéo de leur part fait toujours plaisir.</li></ul>
<p>Enfin, désignez une ou deux personnes responsables de l'organisation. Un groupe de discussion à quinze où tout le monde décide de tout finit rarement par une réservation.</p>"""),
        ("Rassembler les photos et les messages de la fête", """<p>Le lendemain d'un EVJF, les photos sont éparpillées dans dix téléphones et les petits mots dans plusieurs groupes de discussion. Le plus simple est de prévoir un seul endroit avant même la fête.</p>
<p>Sur un <a href="/fr/">mur de souvenirs NoteCork</a>, chaque participant ajoute ses photos et un message depuis son téléphone, sans créer de compte. Les absents peuvent aussi écrire un mot. Vous pouvez afficher le lien sous forme de QR code pendant la fête, comme on le fait pour un <a href="/fr/guides/qr-code-mariage/">QR code de mariage</a>.</p>
<p>Et le plus beau cadeau, c'est de garder ce mur pour le grand jour : la personne fêtée le retrouve avec les <a href="/fr/guides/messages-maries/">messages des invités au mariage</a> et le <a href="/fr/guides/livre-d-or-mariage-en-ligne/">livre d'or en ligne</a>. Pour la suite, notre guide pour <a href="/fr/guides/recuperer-photos-invites-mariage/">récupérer les photos des invités</a> vous aidera à tout réunir après la cérémonie.</p>"""),
    ],
)

# 26 déc 2026 : rétroplanning et liste des préparatifs du mariage (tâche 1 article par jour)
ARTICLES[("retroplanning", "fr")] = dict(
    title="Rétroplanning de mariage : la liste des préparatifs mois par mois | NoteCork",
    desc="Rétroplanning de mariage de 12 mois à la veille du jour J : réservations, invités, tenues, déroulé, et une liste des préparatifs à partager avec vos témoins.",
    h1="Rétroplanning de mariage : la liste des préparatifs, mois par mois",
    intro="Un mariage se prépare comme un grand projet : des dizaines de petites tâches, des réservations à faire au bon moment et plusieurs personnes qui aident. Le plus simple pour ne rien oublier est un rétroplanning, c'est-à-dire un calendrier qui part de la date du mariage et remonte dans le temps. Voici un modèle complet, période par période, et une façon simple de le partager avec vos témoins et vos proches pour que chacun sache ce qu'il a à faire.",
    faq=[
        ("Combien de temps faut-il pour préparer un mariage ?", "Il n'y a pas de durée obligatoire, mais beaucoup de couples commencent 12 à 18 mois avant, surtout pour réserver le lieu et les prestataires les plus demandés. Un mariage plus simple peut se préparer en quelques mois."),
        ("Par quoi commencer les préparatifs ?", "Par trois décisions : le budget, le nombre approximatif d'invités et la date. Elles conditionnent le choix du lieu, qui est souvent la première réservation."),
        ("Quelles démarches faire à la mairie ?", "Pour un mariage civil en France, il faut déposer un dossier à la mairie avant la cérémonie, puis les bans sont publiés. Renseignez-vous tôt auprès de votre mairie et sur service-public.fr, car les pièces demandées et les délais dépendent de votre situation."),
        ("Comment répartir les tâches avec les témoins ?", "Donnez à chacun des tâches précises et datées, plutôt qu'un vague « tu nous aides ». Une liste partagée où chacun coche ce qu'il a fait évite les relances et les oublis."),
        ("Que faire la veille du mariage ?", "Le moins possible : vérifier les dernières livraisons, préparer les tenues, confier les alliances et le déroulé à une personne de confiance, puis se reposer."),
    ],
    article=[
        ("Pourquoi faire un rétroplanning de mariage", """<p>Un rétroplanning part de la date finale et remonte vers aujourd'hui. Au lieu de vous demander « qu'est-ce que je fais en premier ? », vous vous demandez « qu'est-ce qui doit être prêt à telle date ? ». C'est la méthode des chefs de projet, et elle marche très bien pour un mariage.</p>
<p>Ses avantages sont simples. Vous voyez d'un coup d'œil ce qui est urgent et ce qui peut attendre. Vous évitez la course des dernières semaines, où tout semble devoir être fait en même temps. Et surtout, vous pouvez le partager : vos témoins, vos parents ou vos amis savent exactement où vous en êtes et comment aider.</p>
<p>Le modèle ci-dessous suppose une préparation d'environ un an. Si vous avez moins de temps, gardez le même ordre et resserrez les périodes : les réservations d'abord, les détails ensuite.</p>"""),
        ("De 12 à 6 mois avant : les grandes décisions", """<ul>
<li><strong>Fixer le budget</strong> : ce que vous pouvez dépenser, qui participe, et ce qui compte le plus pour vous (le repas, la musique, les photos).</li>
<li><strong>Faire une première liste d'invités</strong> : un nombre approximatif suffit à ce stade, il guide le choix du lieu.</li>
<li><strong>Choisir la date</strong> et vérifier les disponibilités de vos proches indispensables.</li>
<li><strong>Réserver le lieu de réception</strong>, souvent la première réservation car les lieux recherchés partent vite.</li>
<li><strong>Réserver les prestataires clés</strong> : traiteur, photographe, musique ou DJ.</li>
<li><strong>Choisir vos témoins</strong> et leur annoncer la nouvelle.</li>
<li><strong>Envoyer un « save the date »</strong> aux invités, surtout s'ils viennent de loin.</li>
</ul>
<p>À cette étape, créez votre liste partagée. Une colonne par période, une carte par tâche : vous la compléterez au fil des mois.</p>"""),
        ("De 6 à 2 mois avant : les détails et les invitations", """<ul>
<li><strong>Choisir les tenues</strong> et prévoir les essayages et retouches.</li>
<li><strong>Préparer le dossier de mariage civil</strong> à la mairie, en vérifiant les pièces et les délais sur service-public.fr ou auprès de votre mairie.</li>
<li><strong>Envoyer les faire-part</strong> avec une date limite de réponse.</li>
<li><strong>Choisir la décoration</strong>, les fleurs et le thème si vous en avez un.</li>
<li><strong>Prévoir le livre d'or</strong> : papier, en ligne avec un QR code sur les tables, ou les deux.</li>
<li><strong>Organiser l'hébergement</strong> des invités qui viennent de loin.</li>
<li><strong>Laisser les témoins organiser l'EVJF ou l'EVG</strong>, idéalement un à deux mois avant le mariage. Notre guide des <a href="../idees-evjf/">idées d'EVJF et d'EVG</a> peut les aider.</li>
<li><strong>Choisir les alliances</strong> et prévoir le temps de fabrication ou de mise à taille.</li>
</ul>"""),
        ("Le dernier mois et la dernière semaine", """<p>C'est la période où tout se concrétise. Les grandes réservations sont faites, il reste à tout confirmer et à organiser le jour J.</p>
<ul>
<li><strong>Relancer les invités</strong> qui n'ont pas répondu et arrêter la liste.</li>
<li><strong>Faire le plan de table</strong> et transmettre le nombre final au traiteur.</li>
<li><strong>Écrire le déroulé du jour J</strong> heure par heure, avec un numéro à appeler pour chaque prestataire.</li>
<li><strong>Imprimer le QR code du livre d'or</strong> et le poser sur les tables, avec une phrase pour inviter chacun à laisser un mot.</li>
<li><strong>Préparer les enveloppes de paiement</strong> des prestataires réglés le jour même.</li>
<li><strong>Faire un dernier essayage</strong> des tenues.</li>
<li><strong>La veille</strong> : vérifier les livraisons, confier les alliances et le déroulé à une personne de confiance, et dormir.</li>
</ul>"""),
        ("Partager la liste avec vos témoins", """<p>Un rétroplanning n'est vraiment utile que s'il est vivant et partagé. Une liste sur papier ou dans un fichier envoyé par mail est vite dépassée : personne ne sait qui a fait quoi. Une liste en ligne, que tout le monde ouvre depuis son téléphone, règle ce problème.</p>
<p>Voici une organisation simple avec un mur de post-it en ligne :</p>
<ul>
<li><strong>Une colonne par période</strong> : 12 à 6 mois, 6 à 2 mois, dernier mois, jour J.</li>
<li><strong>Une carte par tâche</strong>, avec le prénom de la personne chargée de la faire.</li>
<li><strong>Une couleur par personne</strong> pour voir d'un coup d'œil qui fait quoi.</li>
<li><strong>Le lien partagé dans le groupe WhatsApp</strong> des témoins, pour que chacun le retrouve en un clic.</li>
</ul>
<p>Le jour J, le même lien peut servir de livre d'or : vous imprimez le QR code sur les tables, et vos invités y laissent leurs messages et leurs photos. Retrouvez des idées de mots à leur proposer dans notre guide du <a href="../livre-d-or-mariage/">livre d'or de mariage</a>.</p>"""),
        ("Idées de tâches à confier à vos proches", """<ul>
<li>Récupérer les réponses des invités et tenir la liste à jour.</li>
<li>Organiser l'EVJF ou l'EVG.</li>
<li>Préparer une partie de la décoration ou des marque-places.</li>
<li>S'occuper du livre d'or et rappeler aux invités de laisser un mot.</li>
<li>Être le contact des prestataires le jour J.</li>
<li>Gérer le covoiturage des invités sans voiture.</li>
<li>Préparer un discours ou une surprise pendant le repas.</li>
<li>Rassembler les photos des invités après le mariage.</li>
<li>Veiller sur les alliances jusqu'à la cérémonie.</li>
<li>Prévoir une petite trousse de secours : épingles, mouchoirs, pansements, chargeur.</li>
</ul>
<p>Plus une tâche est précise et datée, plus elle a de chances d'être faite sans relance. Et vous, vous profitez davantage des derniers jours avant le mariage. Pour commencer votre liste, <a href="/fr/">créez un mur gratuit</a> et partagez-le dès aujourd'hui.</p>"""),
    ],
)

ARTICLES[("fiancailles", "fr")] = dict(
    title="Messages de félicitations pour des fiançailles : 50 idées | NoteCork",
    desc="Plus de 50 idées de messages de félicitations pour des fiançailles : amis, famille, collègue, version drôle ou émue, et une façon simple de tous les réunir.",
    h1="Messages de félicitations pour des fiançailles : plus de 50 idées",
    intro="Un ami vous annonce ses fiançailles, une cousine montre fièrement sa bague, un collègue partage la nouvelle à la pause : il faut trouver les bons mots, et vite. Un message de fiançailles n'a pas besoin d'être long. Il doit surtout sonner juste et montrer que vous partagez leur joie. Voici plus de 50 idées classées par situation, quelques conseils pour écrire le vôtre, et une façon simple de réunir les mots de tous les proches pour en faire un vrai souvenir.",
    faq=[
        ("Que mettre dans un message de félicitations pour des fiançailles ?", "Trois choses suffisent : des félicitations, un mot personnel sur le couple, et un vœu pour la suite. Deux ou trois phrases sincères valent mieux qu'un long texte générique."),
        ("Faut-il offrir un cadeau pour des fiançailles ?", "Ce n'est pas une obligation. Un message, une carte ou une petite attention suffisent dans la plupart des familles. Si une fête de fiançailles est organisée, un petit cadeau peut faire plaisir."),
        ("Comment féliciter des fiançailles par SMS ou WhatsApp ?", "Restez court et chaleureux : félicitations, un emoji si c'est votre style, et une phrase qui montre que vous êtes vraiment content pour eux. Vous pourrez écrire un mot plus long plus tard, à la fête ou sur une carte."),
        ("Comment réunir les messages de toute la famille ?", "Le plus simple est un mur en ligne partagé par lien. Chaque proche y écrit son message depuis son téléphone, ajoute une photo s'il le souhaite, et les fiancés retrouvent tout au même endroit."),
        ("Peut-on faire un message drôle ?", "Oui, si vous connaissez bien le couple et que l'humour reste tendre. Évitez les blagues sur les ex, l'argent ou la belle-famille, et terminez toujours par un vrai vœu de bonheur."),
    ],
    article=[
        ("Comment écrire un bon message de fiançailles", """<p>Un message de fiançailles réussi tient souvent en quelques lignes. Ce qui compte, ce n'est pas la longueur, c'est la sincérité. Pour ne pas rester bloqué devant votre carte ou votre téléphone, suivez une structure simple en trois temps.</p>
<ul>
<li><strong>Les félicitations</strong> : commencez par l'essentiel. « Félicitations », « Quelle belle nouvelle », « On est tellement heureux pour vous ».</li>
<li><strong>Un mot personnel</strong> : ce que vous aimez chez eux, un souvenir, la façon dont ils se regardent, le jour où vous avez compris que c'était sérieux.</li>
<li><strong>Un vœu pour la suite</strong> : de beaux préparatifs, un mariage à leur image, une longue vie à deux.</li>
</ul>
<p>Adaptez le ton à votre lien avec le couple. Avec un ami proche, vous pouvez être drôle et familier. Avec un collègue ou une connaissance, restez chaleureux mais simple. Et si vous ne connaissez bien que l'un des deux, pensez quand même à nommer l'autre : c'est un détail qui touche beaucoup.</p>"""),
        ("Messages courts pour féliciter des fiancés", """<p>Parfaits pour un SMS, un commentaire sous la photo de la bague ou une petite carte.</p>
<ul>
<li>Félicitations à vous deux, quelle merveilleuse nouvelle !</li>
<li>Vous allez vous marier ! On est fous de joie pour vous.</li>
<li>Toutes nos félicitations pour vos fiançailles. Vous êtes faits l'un pour l'autre.</li>
<li>Une bague, un oui, et beaucoup de bonheur à venir. Bravo !</li>
<li>Quelle belle façon de finir l'année. Félicitations aux futurs mariés !</li>
<li>On l'attendait depuis longtemps, et c'est enfin officiel. Félicitations !</li>
<li>Deux personnes formidables qui se disent oui : que demander de plus ?</li>
<li>Tous nos vœux de bonheur pour cette nouvelle étape.</li>
<li>Félicitations ! Vivement le grand jour pour danser avec vous.</li>
<li>Bienvenue au club des fiancés. Profitez de chaque moment !</li>
<li>La plus belle nouvelle de la semaine. On vous embrasse fort.</li>
<li>Félicitations pour ce oui qui en dit long. Tout le bonheur du monde à vous deux.</li>
</ul>"""),
        ("Messages pour des amis proches", """<p>Avec les amis, vous pouvez vous permettre plus de souvenirs, plus d'émotion et un peu d'humour.</p>
<ul>
<li>Je me souviens du soir où tu m'as parlé de lui pour la première fois. Je savais déjà que c'était différent. Félicitations, je suis tellement heureuse pour vous.</li>
<li>Vous avez traversé les déménagements, les vacances ratées et les soirées jeux trop longues. Le mariage, ce sera facile. Félicitations !</li>
<li>Tu as trouvé quelqu'un qui supporte tes playlists en voiture. Ne le laisse jamais partir. Bravo à vous deux !</li>
<li>Voir mes deux amis préférés se fiancer, c'est un cadeau. Merci de nous faire vivre ça.</li>
<li>Je réserve déjà ma place au premier rang, et ma meilleure tenue pour la piste de danse. Félicitations !</li>
<li>Vous êtes la preuve que les belles histoires existent. On vous aime fort.</li>
<li>Depuis le premier jour, vous formez une équipe incroyable. Hâte de fêter ça avec vous.</li>
<li>Si vous avez besoin de quelqu'un pour goûter les gâteaux ou tester le DJ, je suis volontaire. Félicitations !</li>
<li>Ton sourire quand tu nous as montré la bague restera l'un de mes plus beaux souvenirs de l'année.</li>
<li>On a tout vu de votre histoire, et la suite s'annonce encore plus belle. Félicitations, les amoureux.</li>
</ul>"""),
        ("Messages de la famille", """<p>Parents, grands-parents, frères, sœurs, oncles et tantes : la famille peut écrire des mots plus émus, qui parlent du passé et de l'avenir.</p>
<ul>
<li>Nous sommes si fiers de toi et si heureux d'accueillir bientôt un nouveau membre dans la famille. Félicitations à vous deux.</li>
<li>Petit, tu disais que tu ne te marierais jamais. Nous sommes ravis que tu aies changé d'avis. Tous nos vœux de bonheur.</li>
<li>Ma petite sœur va se marier ! Je suis émue, fière et déjà prête à t'aider pour les préparatifs.</li>
<li>Bienvenue dans la famille. Nous avons tout de suite vu combien vous vous rendiez heureux.</li>
<li>Vos grands-parents vous souhaitent autant d'années de bonheur qu'ils en ont eu ensemble, et même plus.</li>
<li>Que votre amour grandisse chaque jour, comme celui que nous avons pour vous.</li>
<li>Félicitations à notre neveu et à sa future épouse. Nous avons hâte de célébrer votre union.</li>
<li>Mon frère a trouvé quelqu'un d'aussi patient que maman. C'est un miracle, et on est tous très heureux pour vous !</li>
<li>Vous êtes un couple qui nous inspire. Profitez de chaque étape de cette belle aventure.</li>
<li>Toute la famille se joint à nous pour vous souhaiter un bonheur immense.</li>
</ul>"""),
        ("Messages pour un collègue ou une connaissance", """<p>Au travail ou avec une personne que vous connaissez moins, gardez un ton chaleureux, simple et respectueux.</p>
<ul>
<li>Félicitations pour vos fiançailles. Je vous souhaite beaucoup de bonheur à tous les deux.</li>
<li>Quelle belle nouvelle ! Toute l'équipe se réjouit pour toi.</li>
<li>Tous mes vœux de bonheur pour cette nouvelle étape de votre vie.</li>
<li>Félicitations ! Que les préparatifs soient aussi joyeux que l'annonce.</li>
<li>Je suis très heureux pour vous. Profitez bien de cette période unique.</li>
<li>Bravo pour ce beau projet à deux. Le service te souhaite plein de bonheur.</li>
<li>Félicitations aux futurs mariés, et beaucoup de belles choses pour la suite.</li>
<li>Une très belle nouvelle à partager avec vous. Tous nos vœux de bonheur.</li>
</ul>"""),
        ("Messages drôles et tendres", """<p>Pour un couple qui adore rire, un peu d'humour rend le message inoubliable. Gardez-le tendre, et terminez par un vrai vœu.</p>
<ul>
<li>Officiellement, vous n'avez plus d'excuse pour ne pas finir les séries ensemble. Félicitations !</li>
<li>Il a enfin posé la question. On avait commencé à parier sur l'année. Bravo à vous deux !</li>
<li>Vous avez signé pour une vie de « tu as vu où j'ai mis mes clés ? ». Tous nos vœux de bonheur.</li>
<li>Félicitations ! Le plus dur est fait : choisir la personne. Choisir le menu sera plus long.</li>
<li>La bague est magnifique, mais c'est votre sourire qui brille le plus.</li>
<li>Un oui pour la vie, et un oui pour nous inviter à danser jusqu'au bout de la nuit. Félicitations !</li>
<li>Vous formez déjà un vieux couple adorable. Il ne manquait plus que le papier officiel.</li>
<li>Félicitations ! Préparez-vous à entendre « alors, c'est pour quand ? » à chaque repas de famille.</li>
</ul>"""),
        ("Réunir tous les messages en un seul souvenir", """<p>Quand une annonce de fiançailles circule, les félicitations arrivent de partout : SMS, commentaires, appels, cartes, messages vocaux. Quelques semaines plus tard, il est difficile de tout retrouver. Pourtant, ces mots sont précieux, et les fiancés aimeront les relire le jour du mariage ou bien plus tard.</p>
<p>Une idée simple : créer un mur de messages en ligne au nom du couple. Vous partagez le lien dans le groupe de la famille ou des amis, et chacun y laisse son mot depuis son téléphone, avec une photo s'il le souhaite. Les proches éloignés, qui ne pourront pas venir à la fête, participent aussi.</p>
<ul>
<li><strong>Pour une fête de fiançailles</strong> : imprimez le QR code du mur et posez-le sur les tables. Les invités écrivent pendant la soirée.</li>
<li><strong>Pour une surprise</strong> : réunissez les messages en secret pendant une semaine, puis envoyez le lien aux fiancés.</li>
<li><strong>Pour la suite</strong> : le même principe peut servir de livre d'or le jour du mariage. Découvrez des idées de mots dans notre guide du <a href="../livre-d-or-mariage/">livre d'or de mariage</a> et des conseils pour préparer la suite dans notre <a href="../retroplanning-mariage/">rétroplanning de mariage</a>.</li>
</ul>
<p>Avec NoteCork, le mur est prêt en un clic, sans application à installer ni compte à créer pour les invités. Les fiancés gardent tous les mots et toutes les photos au même endroit.</p>"""),
    ],
)
