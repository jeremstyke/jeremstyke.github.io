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
      ("Peut-on imprimer le livre d'or en ligne ?", "Oui : le mur s'exporte en PDF, que vous pouvez imprimer ou faire relier. Avec Premium, le mur est gardé à vie et accepte aussi les vidéos.")],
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
<li><b>Passez en Premium</b> (4,99 € une seule fois) si vous voulez aussi les vidéos des invités et garder le mur à vie.</li>
</ul>
<p>Le mur de souvenirs fonctionne aussi pour la suite : un <a href="../mur-anniversaire-messages-photos/">mur d'anniversaire</a>, ou un mur pour l'<a href="../souvenirs-de-bebe-en-ligne/">arrivée de bébé</a> quelques années plus tard.</p>"""),
 ],
)


def appliquer(GUIDES):
    for g in GUIDES:
        for k in ("fr", "en"):
            a = ARTICLES.get((g["id"], k))
            if a: g[k].update(a)
