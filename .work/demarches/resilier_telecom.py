# Pages « Résilier [marque] » : opérateurs et TV (10 déc 2026)
# Faits vérifiés le 10 déc 2026 sur les sources listées dans chaque page.

PAGES = []

REGLES_TEL = """
<h2>Les règles communes à tous les opérateurs</h2>
<ul>
<li><b>10 jours au plus</b> : un contrat de téléphone ou d'internet sans engagement se résilie à tout moment, et la résiliation doit prendre effet dans les 10 jours qui suivent la réception de votre demande (article L224-39 du Code de la consommation).</li>
<li><b>Engagement de 12 mois</b> : si vous partez avant la fin, les mensualités restantes jusqu'au 12e mois sont dues, sauf motif légitime.</li>
<li><b>Engagement de 24 mois</b> : à partir du 13e mois, vous ne payez que <b>le quart</b> des mensualités restantes. Avant le 13e mois, vous payez les mensualités jusqu'au 12e mois, puis le quart des suivantes.</li>
<li><b>Changement d'opérateur</b> : si vous gardez votre numéro avec le code RIO (au 3179 depuis la ligne concernée), c'est le nouvel opérateur qui résilie l'ancien contrat pour vous. Pas de lettre à envoyer dans ce cas.</li>
<li><b>Résiliation en ligne</b> : depuis le 1er juin 2023, un contrat qu'on peut souscrire en ligne doit pouvoir être résilié en ligne, en quelques clics, depuis l'espace client.</li>
<li><b>Hausse de prix ou changement du contrat</b> : quand l'opérateur modifie votre contrat, il doit vous prévenir, et vous avez <b>4 mois</b> à partir de cette information pour résilier sans frais d'engagement, si vous n'avez pas accepté expressément les nouvelles conditions.</li>
</ul>
"""

PAGES.append(dict(
slug="free", nom="Free", cat="telecom",
title="Résilier Free (Freebox ou Free Mobile) : adresse et lettre gratuite",
desc="Résilier une Freebox ou un forfait Free Mobile : adresses de résiliation, délai de 10 jours, frais, retour du matériel. Lettre de résiliation gratuite à remplir.",
h1="Résilier un abonnement Free (Freebox ou Free Mobile)",
lead="Freebox ou forfait mobile : la bonne adresse, les frais à prévoir, le retour de la box et une lettre prête à remplir.",
pre={"dest": "Freebox Résiliation\nPUBLIDISPATCH / FREE RSL\nBP 40090\n91003 Évry Cedex", "contrat": "Freebox", "ref": "", "motif": ""},
bref=[("Délai", "10 jours au plus après réception"),
      ("Freebox (selon La Poste)", "Freebox Résiliation, PUBLIDISPATCH / FREE RSL, BP 40090, 91003 Évry Cedex"),
      ("Free Mobile (selon La Poste)", "Free Mobile, Service Résiliation, 75371 Paris Cedex 08"),
      ("Avant tout", "Pour garder votre numéro, demandez votre RIO au 3179")],
body="""
<p>Chez Free, la box et le mobile sont deux contrats séparés, avec deux adresses de résiliation différentes. Se tromper d'adresse retarde la résiliation de plusieurs jours, et chaque jour compte puisque le délai de 10 jours part de la réception. Voici comment faire, et une lettre déjà adressée pour la Freebox (changez l'adresse si vous résiliez un forfait mobile).</p>

<h2>Résilier une Freebox</h2>
<p>Free invite ses abonnés à appeler le 3244 pour obtenir l'adresse de résiliation. Le guide de La Poste la donne directement : <b>Freebox Résiliation, PUBLIDISPATCH / FREE RSL, BP 40090, 91003 Évry Cedex</b>. D'autres guides citent une adresse à Paris (75371 Paris Cedex 08) : en cas de doute, vérifiez dans votre Espace Abonné ou sur votre dernier courrier de Free, l'adresse peut changer.</p>
<p>Votre lettre doit indiquer votre <b>identifiant Freebox</b> (ou votre numéro de ligne fixe) et votre adresse d'installation. Envoyez-la en recommandé avec avis de réception : la date de réception déclenche le délai de 10 jours.</p>
<p><b>Si vous changez d'opérateur en gardant votre numéro de fixe</b>, vous n'avez rien à envoyer : donnez votre RIO au nouvel opérateur, il s'occupe de la résiliation. La lettre ne sert que si vous arrêtez sans portabilité (départ à l'étranger, emménagement chez quelqu'un, box en double...).</p>

<h2>Résilier un forfait Free Mobile</h2>
<p>Les forfaits Free Mobile sont en général sans engagement. Deux cas :</p>
<ul>
<li><b>Vous gardez votre numéro</b> chez un autre opérateur : appelez le 3179 depuis votre mobile pour recevoir votre RIO, et donnez-le au nouvel opérateur. La résiliation est automatique au moment du transfert.</li>
<li><b>Vous abandonnez votre numéro</b> : envoyez une lettre à <b>Free Mobile, Service Résiliation, 75371 Paris Cedex 08</b> (adresse du guide de La Poste), avec votre numéro de ligne et votre identifiant. Remplacez l'adresse de la lettre ci-dessous par celle-ci, et écrivez « forfait Free Mobile » dans la case « Contrat ».</li>
</ul>
<p>Si vous avez acheté un téléphone payé en plusieurs fois avec le forfait, les échéances restantes du téléphone restent dues : elles ne s'arrêtent pas avec la ligne.</p>

<h2>Les frais à prévoir</h2>
<p>Une Freebox sans engagement se résilie sans pénalité d'engagement, mais des <b>frais de résiliation fixes</b> s'appliquent souvent à la fermeture de la ligne internet. Leur montant figure dans la brochure tarifaire de votre offre : consultez-la dans votre Espace Abonné avant d'envoyer la lettre. Si vous êtes encore engagé, ajoutez les mensualités restantes selon les règles ci-dessous.</p>
<p>Bon à savoir : plusieurs opérateurs, dont Free, remboursent tout ou partie des frais de résiliation de l'ancien opérateur aux nouveaux clients, sur demande et dans un délai limité. Vérifiez les conditions de l'offre que vous souscrivez.</p>

<h2>Le retour de la Freebox</h2>
<p>Le matériel reste la propriété de Free. Après la résiliation, renvoyez le serveur, le player et les accessoires avec le bon de retour disponible dans l'Espace Abonné. Gardez la preuve de dépôt : un matériel non rendu, ou rendu incomplet, peut être facturé.</p>
""" + REGLES_TEL,
faq=[
("Quelle est l'adresse de résiliation de la Freebox ?", "Selon le guide de La Poste : Freebox Résiliation, PUBLIDISPATCH / FREE RSL, BP 40090, 91003 Évry Cedex. Vérifiez sur votre Espace Abonné, l'adresse peut changer."),
("Combien de temps pour résilier Free ?", "La résiliation doit prendre effet au plus tard 10 jours après la réception de votre demande."),
("Faut-il une lettre pour quitter Free Mobile ?", "Non si vous gardez votre numéro : donnez votre RIO (3179) au nouvel opérateur, il résilie pour vous. Oui si vous abandonnez votre numéro."),
],
sources=[("La Poste : résilier Free", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-free"),
         ("La Poste : résilier une Freebox", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-free/box"),
         ("DGCCRF : abonnements téléphoniques et internet", "https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/abonnements-telephoniques-et-internet-comment-bien-analyser-loffre-des-operateurs"),
         ("Arcep : résiliation du contrat par le consommateur", "https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/quelles-sont-les-conditions-et-consequences-de-la-resiliation-du-contrat-par-le-consommateur.html")],
))

PAGES.append(dict(
slug="sfr", nom="SFR", cat="telecom",
title="Résilier SFR (box ou forfait mobile) : adresse et lettre gratuite",
desc="Résilier une box SFR ou un forfait mobile SFR : adresse de résiliation, délai de 10 jours, frais d'engagement, RIO. Lettre de résiliation gratuite à remplir.",
h1="Résilier un abonnement SFR (box ou mobile)",
lead="Espace client, courrier ou portabilité : la bonne méthode selon votre situation, les frais à prévoir et une lettre prête à remplir.",
pre={"dest": "SFR\nService Résiliation\nTSA 30103\n69947 Lyon Cedex 20", "contrat": "box SFR", "ref": "", "motif": ""},
bref=[("Délai", "10 jours au plus après réception"),
      ("Adresse (selon La Poste)", "SFR, Service Résiliation, TSA 30103, 69947 Lyon Cedex 20"),
      ("En ligne", "Rubrique Résiliation de l'espace client SFR"),
      ("Garder son numéro", "RIO au 3179, le nouvel opérateur résilie pour vous")],
body="""
<p>SFR propose plusieurs façons de partir. La plus simple dépend de ce que vous faites de votre numéro et de la date de fin de votre engagement. Voici comment choisir, puis une lettre de résiliation déjà adressée au service résiliation de SFR.</p>

<h2>Trois façons de résilier SFR</h2>
<ol>
<li><b>Changer d'opérateur en gardant votre numéro</b> (mobile ou fixe) : récupérez votre RIO au 3179 depuis la ligne concernée et donnez-le au nouvel opérateur. Il s'occupe de la résiliation, sans lettre de votre part.</li>
<li><b>Résilier en ligne</b> : depuis votre espace client SFR, rubrique « Résiliation ». C'est l'application de l'obligation de résiliation en ligne en vigueur depuis le 1er juin 2023. Gardez l'e-mail de confirmation.</li>
<li><b>Résilier par courrier</b> : lettre recommandée avec avis de réception. C'est la méthode à privilégier si vous invoquez un motif légitime avec un justificatif, ou si vous voulez une preuve datée incontestable.</li>
</ol>

<h2>L'adresse de résiliation SFR</h2>
<p>Le guide de résiliation de La Poste indique la même adresse pour la box et le mobile, avec un service différent :</p>
<ul>
<li>box, fibre, ADSL : <b>Service Client SFR Box et Fibre, Service Résiliation, TSA 30103, 69947 Lyon Cedex 20</b> ;</li>
<li>forfait mobile : <b>SFR Mobile, Service Résiliation, TSA 30103, 69947 Lyon Cedex 20</b>.</li>
</ul>
<p>D'autres guides citent des adresses à Arras ou une autre boîte TSA à Lyon : SFR en utilise plusieurs selon les offres. Avant d'envoyer, vérifiez l'adresse indiquée dans votre espace client, sur vos conditions générales ou en appelant le 1023. La lettre ci-dessous est préremplie avec l'adresse de La Poste ; modifiez-la si votre espace client en donne une autre.</p>
<p>Dans la lettre, indiquez votre <b>numéro client</b> et la <b>ligne</b> à résilier (numéro de mobile ou numéro de ligne fixe). Pour un forfait mobile, remplacez « box SFR » par « forfait mobile SFR » dans la case « Contrat ».</p>

<h2>Les frais de résiliation</h2>
<p><b>Hors engagement</b>, un forfait mobile se résilie sans frais. Une box entraîne en général des <b>frais fixes de fermeture de ligne</b> (59 € pour une box selon plusieurs guides tarifaires relevés en 2026). Le montant exact figure dans la brochure tarifaire de votre offre.</p>
<p><b>Sous engagement</b>, les mensualités restantes s'ajoutent, selon les règles légales rappelées plus bas : la totalité jusqu'au 12e mois, puis le quart des mensualités restantes pour un engagement de 24 mois.</p>
<p><b>Motifs légitimes</b> : SFR, comme les autres opérateurs, accepte de supprimer les frais d'engagement dans certains cas prévus par ses conditions générales (par exemple un déménagement dans une zone où le service n'est pas disponible, une situation de surendettement, un décès). Joignez toujours le justificatif à la lettre et citez le motif dans la case prévue.</p>

<h2>Après la résiliation</h2>
<ul>
<li>Rendez la box, le décodeur et les accessoires selon la procédure de retour indiquée dans votre espace client ou dans l'e-mail de confirmation. Gardez la preuve de dépôt.</li>
<li>Vérifiez votre facture de clôture : elle doit reprendre les frais annoncés, et pas plus.</li>
<li>Si vous aviez un téléphone payé en plusieurs fois, les échéances restent dues jusqu'au bout.</li>
</ul>
""" + REGLES_TEL,
faq=[
("Quelle est l'adresse de résiliation SFR ?", "Le guide de La Poste indique Service Résiliation, TSA 30103, 69947 Lyon Cedex 20, pour la box comme pour le mobile. Vérifiez dans votre espace client, SFR utilise plusieurs adresses."),
("Peut-on résilier SFR en ligne ?", "Oui, depuis l'espace client, rubrique Résiliation. Gardez l'e-mail de confirmation."),
("Combien coûte la résiliation d'une box SFR ?", "Hors engagement, des frais fixes de fermeture (59 € selon les guides tarifaires relevés en 2026). Sous engagement, les mensualités restantes s'ajoutent, sauf motif légitime."),
],
sources=[("La Poste : résilier SFR", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-sfr"),
         ("La Poste : résilier une box SFR", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-sfr/box"),
         ("DGCCRF : abonnements téléphoniques et internet", "https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/abonnements-telephoniques-et-internet-comment-bien-analyser-loffre-des-operateurs"),
         ("Arcep : résiliation du contrat par le consommateur", "https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/quelles-sont-les-conditions-et-consequences-de-la-resiliation-du-contrat-par-le-consommateur.html")],
))

PAGES.append(dict(
slug="bouygues-telecom", nom="Bouygues Telecom", cat="telecom",
title="Résilier Bouygues Telecom (Bbox ou forfait) : adresse et lettre",
desc="Résilier une Bbox ou un forfait Bouygues Telecom : adresse TSA 59013 Chantilly, délai de 10 jours, frais, motifs légitimes. Lettre de résiliation gratuite.",
h1="Résilier un abonnement Bouygues Telecom (Bbox ou mobile)",
lead="Une adresse unique pour la box et le mobile, des frais à anticiper et une lettre déjà adressée.",
pre={"dest": "Bouygues Telecom\nService Clients\nTSA 59013\n60643 Chantilly Cedex", "contrat": "Bbox", "ref": "", "motif": ""},
bref=[("Délai", "10 jours au plus après réception"),
      ("Adresse", "Bouygues Telecom, Service Clients, TSA 59013, 60643 Chantilly Cedex"),
      ("Garder son numéro", "RIO au 3179, le nouvel opérateur résilie pour vous"),
      ("Matériel", "Bbox et décodeur à rendre (boutique ou relais colis)")],
body="""
<p>Bonne nouvelle : chez Bouygues Telecom, une seule adresse sert pour la Bbox et pour le forfait mobile. Elle est reprise de la même façon par La Poste et par tous les guides de résiliation. Voici la démarche complète et une lettre préremplie.</p>

<h2>L'adresse de résiliation Bouygues Telecom</h2>
<p>Envoyez votre lettre en recommandé avec avis de réception à : <b>Bouygues Telecom, Service Clients, TSA 59013, 60643 Chantilly Cedex</b>. C'est l'adresse du service clients, utilisée aussi bien pour une Bbox (fibre, ADSL, 4G) que pour un forfait mobile.</p>
<p>Dans la lettre, indiquez votre <b>numéro de client</b> ou de contrat, et la <b>ligne</b> concernée : le numéro de mobile, ou le numéro de la ligne fixe de la Bbox. Pour un forfait mobile, écrivez « forfait mobile Bouygues Telecom » dans la case « Contrat » au lieu de « Bbox ».</p>

<h2>Lettre, espace client ou portabilité ?</h2>
<ul>
<li><b>Vous partez chez un autre opérateur et gardez votre numéro</b> : demandez votre RIO au 3179 et donnez-le au nouvel opérateur. Bouygues Telecom est résilié automatiquement, sans lettre.</li>
<li><b>Vous arrêtez sans garder le numéro</b> : la lettre recommandée est la solution la plus sûre. L'espace client doit aussi proposer une fonction de résiliation en ligne, obligatoire depuis le 1er juin 2023.</li>
<li><b>Vous déménagez</b> : la Bbox peut souvent être transférée à la nouvelle adresse. Si la nouvelle adresse n'est pas éligible, c'est un motif légitime de résiliation, à justifier (bail ou justificatif de domicile, plus le constat d'inéligibilité).</li>
</ul>

<h2>Les frais à prévoir</h2>
<p>Même sans engagement, la fermeture d'une Bbox entraîne des <b>frais fixes</b>, prélevés sur la dernière facture. Les guides relèvent des montants différents selon les offres et les années : le montant applicable à votre contrat est celui de la brochure tarifaire en vigueur, consultable dans votre espace client.</p>
<p>Sous engagement, les mensualités restantes s'ajoutent (règles légales ci-dessous). Les motifs légitimes, sur justificatif, permettent d'éviter ces mensualités : déménagement dans une zone non couverte, modification du contrat par l'opérateur, décès, situation de surendettement, entre autres selon les conditions générales. Selon plusieurs guides, il vaut mieux appeler le service client pour faire valider le motif avant d'envoyer la lettre, puis joindre le justificatif au courrier.</p>

<h2>B&amp;You et les autres offres</h2>
<p>Les forfaits B&amp;You, la gamme sans engagement de Bouygues Telecom, se gèrent surtout en ligne : la résiliation se fait depuis l'espace client, ou automatiquement par portabilité avec votre RIO. La lettre reste possible à la même adresse de Chantilly si vous préférez une preuve postale.</p>

<h2>Rendre le matériel</h2>
<p>La Bbox, le décodeur et leurs accessoires sont prêtés : rendez-les après la résiliation, en boutique ou en relais colis avec l'étiquette de retour disponible dans l'espace client. Gardez la preuve de dépôt jusqu'à la clôture du compte. Un matériel non rendu peut être facturé, et s'il y avait un dépôt de garantie, il doit être remboursé au plus tard 10 jours après la restitution.</p>
""" + REGLES_TEL,
faq=[
("Quelle est l'adresse pour résilier Bouygues Telecom ?", "Bouygues Telecom, Service Clients, TSA 59013, 60643 Chantilly Cedex, pour la Bbox comme pour le mobile."),
("Combien de temps prend la résiliation Bouygues Telecom ?", "Elle doit prendre effet au plus tard 10 jours après la réception de votre demande."),
("Faut-il rendre la Bbox ?", "Oui, la box et le décodeur sont prêtés. Rendez-les en boutique ou en relais colis et gardez la preuve de dépôt."),
],
sources=[("La Poste : résilier une box Bouygues", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-bouygues/box"),
         ("Justice.fr : résiliation d'un contrat téléphone, internet, télévision", "https://www.justice.fr/fiche/telephone-internet-television-resiliation-contrat"),
         ("DGCCRF : abonnements téléphoniques et internet", "https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/abonnements-telephoniques-et-internet-comment-bien-analyser-loffre-des-operateurs"),
         ("Arcep : résiliation du contrat par le consommateur", "https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/quelles-sont-les-conditions-et-consequences-de-la-resiliation-du-contrat-par-le-consommateur.html")],
))

PAGES.append(dict(
slug="orange", nom="Orange", cat="telecom",
title="Résilier Orange (Livebox ou forfait mobile) : adresse et lettre",
desc="Résilier une Livebox ou un forfait mobile Orange : adresses fibre et ADSL, délai de 10 jours, frais, retour de la Livebox. Lettre de résiliation gratuite.",
h1="Résilier un abonnement Orange (Livebox ou mobile)",
lead="Adresse fibre ou ADSL, frais de résiliation, retour de la Livebox : les étapes, et une lettre déjà adressée.",
pre={"dest": "Orange\nService Clients La Fibre\nTSA 90017\n59878 Lille Cedex 9", "contrat": "Livebox", "ref": "", "motif": ""},
bref=[("Délai", "10 jours au plus après réception"),
      ("Livebox fibre (selon La Poste)", "Orange, Service Clients La Fibre, TSA 90017, 59878 Lille Cedex 9"),
      ("Livebox ADSL (selon La Poste)", "Orange, Service Clients Internet Orange, TSA 10018, 59878 Lille Cedex 9"),
      ("Mobile", "Service client au 3900, espace client ou portabilité (RIO au 3179)")],
body="""
<p>Chez Orange, l'adresse de résiliation d'une Livebox dépend de la technologie : la fibre et l'ADSL ne passent pas par le même service. La lettre ci-dessous est préremplie pour la fibre, le cas le plus fréquent aujourd'hui. Si vous avez encore l'ADSL, remplacez l'adresse par celle indiquée plus bas.</p>

<h2>Résilier une Livebox</h2>
<p>Le guide de résiliation de La Poste donne deux adresses :</p>
<ul>
<li>Livebox <b>fibre</b> : <b>Orange, Service Clients La Fibre, TSA 90017, 59878 Lille Cedex 9</b> ;</li>
<li>Livebox <b>ADSL</b> : <b>Orange, Service Clients Internet Orange, TSA 10018, 59878 Lille Cedex 9</b>.</li>
</ul>
<p>D'autres guides citent des adresses voisines (autres boîtes TSA à Lille, ou Bordeaux) : vérifiez celle qui figure dans votre espace client ou sur votre facture avant d'envoyer, et modifiez la lettre si besoin.</p>
<p>Indiquez votre <b>numéro de ligne fixe</b> ou votre <b>numéro client</b>, et l'adresse d'installation. Envoyez la lettre en recommandé avec avis de réception. Si vous changez d'opérateur en gardant votre numéro de fixe, inutile d'écrire : le nouvel opérateur résilie la Livebox avec votre RIO.</p>

<h2>Résilier un forfait mobile Orange</h2>
<p>Pour un forfait mobile, le plus simple est la portabilité : RIO au 3179, puis souscription chez le nouvel opérateur, qui résilie pour vous. Pour abandonner le numéro, passez par l'espace client, le service client au 3900, ou un courrier recommandé (plusieurs guides indiquent Service Clients Orange, 33732 Bordeaux Cedex 9 ; vérifiez sur votre facture). Pensez aussi aux contrats liés au mobile : une assurance de téléphone ou un téléphone payé en plusieurs fois ne s'arrêtent pas forcément avec la ligne.</p>

<h2>Les frais de résiliation Orange</h2>
<p>Hors engagement, Orange facture des <b>frais fixes</b> à la résiliation d'une offre internet. La grille tarifaire en ligne d'Orange affichait 50 € début novembre 2026, et une hausse a été annoncée dans la presse spécialisée : référez-vous à la grille en vigueur à la date de votre demande. Une Livebox non rendue peut aussi être facturée.</p>
<p>Sous engagement, les mensualités restantes s'ajoutent, sauf motif légitime sur justificatif (licenciement, déménagement dans une zone non couverte, notamment). Citez le motif dans la case prévue de la lettre et joignez le justificatif.</p>

<h2>Et Sosh ?</h2>
<p>Sosh appartient à Orange, mais a son propre service client et son propre espace client en ligne. Les règles légales sont les mêmes (10 jours, portabilité, frais d'engagement), mais l'adresse n'est pas celle d'Orange : utilisez celle indiquée dans votre espace Sosh.</p>

<h2>Le retour de la Livebox</h2>
<p>Après la résiliation, rendez la Livebox, le décodeur TV et leurs accessoires selon la procédure indiquée par Orange (boutique ou envoi postal), généralement dans les 30 jours. Gardez la preuve de dépôt. Si vous aviez versé un dépôt de garantie, il doit vous être remboursé dans les 10 jours qui suivent la restitution du matériel.</p>
""" + REGLES_TEL,
faq=[
("Quelle est l'adresse de résiliation d'une Livebox fibre ?", "Selon le guide de La Poste : Orange, Service Clients La Fibre, TSA 90017, 59878 Lille Cedex 9. Pour l'ADSL : Service Clients Internet Orange, TSA 10018, 59878 Lille Cedex 9."),
("Combien coûte la résiliation d'une Livebox ?", "Hors engagement, des frais fixes (50 € dans la grille en ligne début novembre 2026, une hausse a été annoncée). Sous engagement, les mensualités restantes s'ajoutent, sauf motif légitime."),
("Faut-il rendre la Livebox ?", "Oui. Rendez la box, le décodeur et les accessoires, et gardez la preuve de dépôt. Un dépôt de garantie doit être remboursé sous 10 jours après la restitution."),
],
sources=[("La Poste : résilier une box Orange", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-orange/box"),
         ("Justice.fr : résiliation d'un contrat téléphone, internet, télévision", "https://www.justice.fr/fiche/telephone-internet-television-resiliation-contrat"),
         ("DGCCRF : abonnements téléphoniques et internet", "https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/abonnements-telephoniques-et-internet-comment-bien-analyser-loffre-des-operateurs"),
         ("Arcep : résiliation du contrat par le consommateur", "https://www.arcep.fr/mes-demarches-et-services/consommateurs/fiches-pratiques/quelles-sont-les-conditions-et-consequences-de-la-resiliation-du-contrat-par-le-consommateur.html")],
))

PAGES.append(dict(
slug="canal-plus", nom="Canal+", cat="tv",
title="Résilier Canal+ : préavis, adresse et lettre gratuite (2026)",
desc="Résilier Canal+ avec ou sans engagement : espace client, lettre recommandée TSA 86712 Cergy, préavis d'un mois, loi Chatel. Lettre de résiliation gratuite.",
h1="Résilier son abonnement Canal+",
lead="Sans engagement, quelques clics suffisent. Avec engagement, la date d'échéance et l'avis de Canal+ décident de tout.",
pre={"dest": "Groupe Canal+\nService Résiliation\nTSA 86712\n95905 Cergy-Pontoise Cedex 9", "contrat": "d'abonnement Canal+", "ref": "", "motif": "à la date d'échéance de mon engagement"},
bref=[("Préavis", "1 mois"),
      ("Sans engagement", "Espace client, rubrique Abonnement, puis Mes démarches"),
      ("Avec engagement", "Lettre recommandée : Groupe Canal+, Service Résiliation, TSA 86712, 95905 Cergy-Pontoise Cedex 9"),
      ("Engagement", "12 ou 24 mois selon l'offre")],
body="""
<p>Canal+ fait partie des rares plateformes de télévision qui proposent encore des abonnements avec un engagement de 12 ou 24 mois. La façon de résilier dépend donc d'abord de votre contrat. Et si vous êtes engagé, une règle de la loi peut jouer en votre faveur : l'avis d'échéance.</p>

<h2>Sans engagement : en ligne</h2>
<p>Une offre sans engagement se résilie à tout moment, avec un <b>préavis d'un mois</b>. La démarche se fait dans l'espace client Canal+ : rubrique <b>Abonnement</b>, puis <b>Mes démarches</b>, puis <b>Résilier</b>. Choisissez un motif et validez. La date de fin figure dans l'e-mail de confirmation : gardez-le.</p>
<p>Si votre abonnement Canal+ passe par votre box (option facturée par Free, Orange, SFR ou Bouygues Telecom), la résiliation se fait souvent auprès de l'opérateur, dans son espace client, et non chez Canal+.</p>

<h2>Avec engagement : la lettre recommandée</h2>
<p>Un abonnement avec engagement se résilie par écrit. Le guide de La Poste indique l'adresse : <b>Groupe Canal+, Service Résiliation, TSA 86712, 95905 Cergy-Pontoise Cedex 9</b>. La lettre de cette page est déjà adressée, et la case « Motif » est préremplie avec « à la date d'échéance de mon engagement ». Ajoutez votre numéro d'abonné, signez, et envoyez en recommandé avec avis de réception.</p>
<p>Respectez le <b>préavis d'un mois</b> avant la date d'échéance : votre lettre doit être reçue au moins un mois avant. Exemple : engagement jusqu'au 1er mai, lettre reçue au plus tard le 31 mars. Sinon, l'abonnement est reconduit.</p>

<h2>La loi Chatel : l'avis d'échéance</h2>
<p>Pour un contrat reconduit tacitement, le professionnel doit vous prévenir par écrit de la date limite pour refuser la reconduction, au plus tôt 3 mois et au plus tard 1 mois avant cette date (article L215-1 du Code de la consommation). Canal+ envoie donc un avis d'échéance avant la fin de votre engagement.</p>
<p>Si vous <b>n'avez pas reçu cet avis</b>, ou s'il est arrivé trop tard, vous pouvez résilier <b>gratuitement à tout moment</b> à partir de la date de reconduction, et les sommes payées après cette date doivent vous être remboursées. Dans ce cas, écrivez-le dans la case « Motif » : « je n'ai pas reçu l'avis d'échéance prévu par l'article L215-1 du Code de la consommation ».</p>

<h2>Résilier avant la fin de l'engagement</h2>
<p>Partir en cours d'engagement sans motif laisse les mensualités restantes à payer. Une résiliation anticipée n'est possible que dans les cas de force majeure ou les motifs légitimes prévus par les conditions générales de votre offre : relisez-les, et joignez le justificatif à la lettre en citant le motif dans la case prévue.</p>

<h2>Le délai de rétractation</h2>
<p>Si vous venez de vous abonner en ligne ou par téléphone, vous disposez de <b>14 jours</b> pour vous rétracter sans motif, quel que soit l'engagement. Passé ce délai, ce sont les règles de résiliation ci-dessus qui s'appliquent. Si vous avez commencé à regarder les programmes pendant ces 14 jours, une partie du prix peut rester due au prorata.</p>

<h2>Résilier une option Canal+ prise avec sa box</h2>
<p>Beaucoup d'abonnés regardent Canal+ par leur box internet. Si l'option apparaît sur la facture de votre opérateur (Free, Orange, SFR, Bouygues Telecom), c'est en général lui qu'il faut contacter, dans son espace client, rubrique options ou abonnements TV. Si vous payez Canal+ directement, avec un numéro d'abonné Canal+, la résiliation se fait chez Canal+. En cas de doute, regardez qui vous prélève chaque mois.</p>

<h2>Le décodeur</h2>
<p>Si Canal+ vous a fourni un décodeur, renvoyez-le après la résiliation selon les instructions de l'e-mail de confirmation, et gardez la preuve de dépôt. Supprimer l'application ou arrêter de regarder ne vaut pas résiliation : l'abonnement continue tant qu'il n'est pas résilié.</p>
""",
faq=[
("Comment résilier Canal+ sans engagement ?", "Dans l'espace client : Abonnement, puis Mes démarches, puis Résilier. Le préavis est d'un mois."),
("Quelle est l'adresse de résiliation Canal+ ?", "Pour un abonnement avec engagement, selon La Poste : Groupe Canal+, Service Résiliation, TSA 86712, 95905 Cergy-Pontoise Cedex 9."),
("Canal+ ne m'a pas prévenu de la fin de mon engagement, que faire ?", "Si l'avis d'échéance n'est pas arrivé entre 3 mois et 1 mois avant la date limite, vous pouvez résilier gratuitement à tout moment à partir de la reconduction (article L215-1 du Code de la consommation)."),
],
sources=[("La Poste : résilier Canal+", "https://www.laposte.fr/modeles-lettres-resiliation/resilier-canal-plus"),
         ("Légifrance : article L215-1 du Code de la consommation", "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000034072591/")],
))
