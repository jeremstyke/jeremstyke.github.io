# Les lettres de Lundi Entrepreneur. Chaque lettre devient une page d'archive (SEO) et un e-mail.
# Champs : num, slug, date (AAAA-MM-JJ, un lundi), titre, chapo, corps (HTML simple, compatible e-mail), statut ("brouillon" ou "publiee").
# Liens vers PDF Démarches avec ?utm_source=lundientrepreneur pour mesurer.

U = "https://pdfdemarches.fr"
T = "?utm_source=lundientrepreneur&utm_medium=lettre&utm_campaign=n2"
T1 = "?utm_source=lundientrepreneur&utm_medium=lettre&utm_campaign=n1"

LETTRES = [
dict(num=1, slug="fin-annee-cfe-facture-electronique-tva-avis", date="2026-12-14", statut="brouillon",
 titre="CFE demain, facture électronique, TVA, avis clients : votre lundi de mi-décembre",
 chapo="Une échéance à ne pas rater demain, une réforme qui vous concerne déjà, un chiffre à vérifier avant le 31, et deux idées pour finir l'année avec plus de clients et moins d'impayés.",
 corps=f"""<h2>L'échéance : la CFE se paie demain</h2>
<p>La cotisation foncière des entreprises est due par presque tous les indépendants, y compris les micro-entrepreneurs qui travaillent de chez eux. Date limite : <b>mardi 15 décembre 2026</b>. Aucun avis n'arrive par la poste : il est uniquement dans votre espace professionnel sur impots.gouv.fr, et le paiement se fait obligatoirement en ligne. En retard, une majoration de 5 % s'ajoute.</p>
<p>Activité créée en 2026 ? Rien à payer cette année, mais la déclaration initiale de CFE est en principe à déposer avant le 31 décembre. <a href="{U}/guides/cfe-micro-entrepreneur/{T1}">Tout sur la CFE</a></p>

<h2>L'actu : la facture électronique vous concerne déjà</h2>
<p>Depuis le 1er septembre 2026, toutes les entreprises doivent pouvoir <b>recevoir</b> des factures électroniques, par une plateforme agréée. Les micro-entrepreneurs aussi, même en franchise de TVA. Prochaine étape le 1er septembre 2027 : micro-entreprises, TPE et PME devront aussi les <b>émettre</b>. Un PDF envoyé par e-mail ne suffira plus entre professionnels. Si ce n'est pas fait, choisissez votre plateforme pendant les fêtes : beaucoup de banques pro et de logiciels de facturation l'intègrent déjà.</p>

<h2>Le chiffre : 37 500 €</h2>
<p class="chiffre">C'est le seuil de franchise de TVA pour les prestations de services (85 000 € pour la vente), avec une tolérance jusqu'à 41 250 € et 93 500 €. Faites le total de ce que vous avez encaissé en 2026 : au-delà de la tolérance, la TVA s'applique tout de suite et il faut l'intégrer à vos prix. À ne pas confondre avec les plafonds de la micro-entreprise, plus hauts : <b>83 600 €</b> en services et <b>203 100 €</b> en vente, de 2026 à 2028.</p>

<h2>L'idée client : profitez des fêtes pour récolter des avis</h2>
<p>En décembre, vos clients sont détendus et vous voient souvent : c'est le meilleur moment pour leur demander un avis Google. Un petit QR code près de la caisse, sur vos factures ou dans votre carte de vœux, et ils laissent leur avis en dix secondes. Les avis récents comptent beaucoup pour apparaître dans Google Maps. <a href="https://qrcodegratuit.org/qr-code-avis-google/?utm_source=lundientrepreneur&amp;utm_medium=lettre&amp;utm_campaign=n1">Créer un QR code d'avis Google gratuit</a></p>

<h2>L'argent : une facture impayée avant Noël ?</h2>
<p>Ne laissez pas traîner jusqu'en janvier. Commencez par une relance aimable par e-mail, puis par téléphone. Sans réponse, passez à la mise en demeure : une lettre ferme, en recommandé, qui fixe un délai avant d'aller plus loin. Pour un client professionnel, rappelez aussi l'indemnité forfaitaire de 40 € pour frais de recouvrement, due dès le premier jour de retard. <a href="{U}/modeles/mise-en-demeure-paiement/{T1}">Modèle gratuit de mise en demeure de payer</a></p>

<h2>Le réflexe de la semaine : préparer janvier</h2>
<p>Décembre fait souvent rentrer de l'argent, janvier fait sortir les cotisations : la déclaration Urssaf de décembre ou du dernier trimestre tombe fin janvier. Calculez dès maintenant ce que vous devrez et mettez-le de côté. <a href="{U}/calculateurs/charges-micro-entrepreneur/{T1}">Calculer mes cotisations</a></p>"""),

dict(num=2, slug="premiere-semaine-micro-entreprise", date="2026-12-21", statut="brouillon",
 titre="Vous venez de vous lancer : les 5 réglages de la première semaine",
 chapo="Votre SIRET est arrivé. Bravo. Avant de foncer sur les clients, prenez une heure pour régler cinq détails qui vous éviteront des pénalités et des mauvaises surprises toute l'année.",
 corps=f"""<h2>1. Demandez l'ACRE, elle n'est plus automatique</h2>
<p>Depuis le 1er janvier 2026, l'aide à la création (ACRE) ne s'applique plus toute seule. Il faut la demander à l'Urssaf <b>dans les 60 jours</b> qui suivent le début d'activité, sinon elle est perdue. Elle est réservée à certains publics : demandeurs d'emploi, bénéficiaires du RSA ou de l'ASS, moins de 26 ans, installation dans certains quartiers ou zones rurales. Pour une micro-entreprise créée depuis le 1er juillet 2026, elle réduit les cotisations de 25 %.</p>
<p><a href="{U}/guides/acre-micro-entrepreneur-2026/{T}">Qui y a droit et comment la demander</a></p>

<h2>2. Ouvrez un compte séparé, même s'il n'est pas encore obligatoire</h2>
<p>Pour une activité de vente, un compte dédié est obligatoire dès le départ. Pour les services, il le devient quand le chiffre d'affaires dépasse 10 000 € deux années de suite. Mais un compte à part dès le premier jour change tout : vous voyez ce qui rentre, vous mettez de côté les cotisations, et vous n'avez pas à trier vos relevés en fin d'année.</p>
<p><a href="{U}/guides/compte-bancaire-micro-entreprise/{T}">Compte dédié ou compte pro : lequel choisir</a></p>

<h2>3. Préparez un modèle de facture propre</h2>
<p>La première facture se fait souvent dans l'urgence, et il manque une mention. Les plus oubliées : un numéro unique qui se suit sans trou, la mention « EI » à côté de votre nom, et « TVA non applicable, article 293 B du CGI » si vous êtes en franchise. Pour un client professionnel, ajoutez l'indemnité forfaitaire de 40 € pour frais de recouvrement.</p>
<p><a href="{U}/guides/facture-auto-entrepreneur-mentions-obligatoires/{T}">La liste complète des mentions obligatoires</a></p>

<h2>4. Notez la date de votre première déclaration</h2>
<p>La première déclaration de chiffre d'affaires à l'Urssaf n'arrive qu'après une période d'environ 90 jours, et elle peut regrouper plusieurs mois. C'est justement pour ça qu'on l'oublie. Notez-la dans votre agenda dès aujourd'hui, et retenez la règle d'or : même à 0 €, on déclare. Une déclaration manquante coûte une pénalité de 60,10 €.</p>
<p><a href="{U}/guides/declarer-chiffre-affaires-urssaf/{T}">Comment déclarer sans erreur</a></p>

<h2>5. Calculez ce qu'il vous restera vraiment</h2>
<p>Sur 1 000 € encaissés en prestation de services, une partie part en cotisations : 21,2 % en services commerciaux ou artisanaux, 25,6 % en libéral, moins avec l'ACRE. Faites le calcul une fois avec vos vrais chiffres : c'est la meilleure façon de fixer un prix qui vous fait vivre.</p>
<p><a href="{U}/calculateurs/charges-micro-entrepreneur/{T}">Calculer mes charges et mon revenu net</a></p>

<h2>Le chiffre de la semaine</h2>
<p class="chiffre"><b>0 €</b> de CFE l'année de création. La cotisation foncière des entreprises n'est pas due la première année, et sa base est réduite de moitié la deuxième. Sans local et avec un petit chiffre d'affaires, vous pouvez même en être exonéré plus longtemps. <a href="{U}/guides/cfe-micro-entrepreneur/{T}">Tout comprendre à la CFE</a></p>

<h2>La question à se poser cette semaine</h2>
<p>Versement libératoire ou impôt classique ? Le choix se fait à la création, ou au plus tard le 30 septembre pour l'année suivante. Si votre foyer paie déjà de l'impôt, le versement libératoire est souvent plus avantageux. <a href="{U}/guides/versement-liberatoire-ou-bareme/{T}">Le comparatif en 3 minutes</a></p>"""),
]
