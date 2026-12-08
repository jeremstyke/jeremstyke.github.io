# Rubrique Créer son entreprise, partie 1 : choisir son statut (8 déc 2026, Jeremy : « fait toutes les pages entreprises »).
# Faits vérifiés le 8 déc 2026 : entreprendre.service-public.gouv.fr (annonces légales 2026 A17978 et F32273, ACRE A18795, PFU A18796,
# CFE F23999, cessation F20678, cumul ARE F36613), justice.fr (coût des formalités), impots.gouv.fr (versement libératoire), France Travail.
SRC = "Vérifié le 8 décembre 2026 sur entreprendre.service-public.gouv.fr, urssaf.fr et impots.gouv.fr. Ce guide donne des repères généraux : pour un choix engageant, faites valider votre situation par un expert-comptable ou la CCI."
G1 = [
dict(slug="quel-statut-juridique-choisir", card_t="Quel statut juridique choisir ?", card_s="EI, micro, EURL, SASU, SARL, SAS, SCI, association...",
 title="Quel statut juridique choisir en 2026 ? Le comparatif de toutes les formes", crumb="Quel statut juridique choisir",
 h1="Quel statut juridique choisir pour créer son entreprise ?",
 desc="Comparatif 2026 des statuts : EI et micro-entreprise, EURL, SARL, SASU, SAS, SA, SNC, SCI, association, SCOP. Responsabilité, capital, régime social, impôt et coût de création.",
 lead="Seul ou à plusieurs, petit projet ou grosse ambition : le statut décide de vos cotisations, de vos impôts et de ce que vous risquez sur vos biens personnels. Voici toutes les formes côte à côte, puis une méthode simple pour choisir.",
 content="""<h2>Le tableau des statuts</h2>
<table>
<thead><tr><th>Statut</th><th>Associés</th><th>Responsabilité</th><th>Capital minimum</th><th>Dirigeant</th><th>Impôt par défaut</th></tr></thead>
<tbody>
<tr><td>Entreprise individuelle (EI), dont micro</td><td>1 (vous)</td><td>Patrimoine professionnel seulement</td><td>Aucun</td><td>Travailleur indépendant</td><td>Impôt sur le revenu</td></tr>
<tr><td>EURL</td><td>1</td><td>Limitée aux apports</td><td>1 €</td><td>Gérant indépendant (TNS)</td><td>Impôt sur le revenu (option IS)</td></tr>
<tr><td>SARL</td><td>2 à 100</td><td>Limitée aux apports</td><td>1 €</td><td>Gérant majoritaire TNS, minoritaire assimilé salarié</td><td>Impôt sur les sociétés</td></tr>
<tr><td>SASU</td><td>1</td><td>Limitée aux apports</td><td>1 €</td><td>Président assimilé salarié</td><td>Impôt sur les sociétés</td></tr>
<tr><td>SAS</td><td>2 ou plus</td><td>Limitée aux apports</td><td>1 €</td><td>Président assimilé salarié</td><td>Impôt sur les sociétés</td></tr>
<tr><td>SA</td><td>2 ou plus (non cotée)</td><td>Limitée aux apports</td><td>37 000 €</td><td>Directeur général assimilé salarié</td><td>Impôt sur les sociétés</td></tr>
<tr><td>SNC</td><td>2 ou plus</td><td>Illimitée et solidaire</td><td>Aucun</td><td>Gérant</td><td>Impôt sur le revenu</td></tr>
<tr><td>SCI</td><td>2 ou plus</td><td>Illimitée, selon sa part</td><td>Aucun</td><td>Gérant</td><td>Impôt sur le revenu (option IS)</td></tr>
<tr><td>Association loi 1901</td><td>2 ou plus</td><td>Celle de l'association</td><td>Aucun</td><td>Bénévole en principe</td><td>Non lucrative en principe</td></tr>
<tr><td>SCOP</td><td>Salariés majoritaires</td><td>Selon la forme (SARL, SAS, SA)</td><td>Selon la forme</td><td>Élu par les salariés associés</td><td>Impôt sur les sociétés</td></tr>
</tbody></table>
<h2>Seul : micro-entreprise, EI, EURL ou SASU</h2>
<ul>
<li><b>Micro-entreprise</b> : la plus simple. Création gratuite, cotisations en pourcentage du chiffre d'affaires encaissé, comptabilité très légère. Limitée à 203 100 € de chiffre d'affaires en vente et 83 600 € en services. Idéale pour tester ou pour une activité avec peu de frais.</li>
<li><b>EI au régime réel</b> : même entreprise, mais vous déduisez vos vraies charges. Utile quand vos frais sont élevés.</li>
<li><b>EURL</b> : une société à vous seul, avec un gérant indépendant (cotisations moins chères, protection sociale plus faible).</li>
<li><b>SASU</b> : une société à vous seul, avec un président assimilé salarié (meilleure protection sociale, cotisations plus chères) et la possibilité de se payer en dividendes.</li>
</ul>
<h2>À plusieurs : SAS, SARL, SNC</h2>
<ul>
<li><b>SAS</b> : statuts très libres, facile d'accueillir des investisseurs. La forme préférée des start-up.</li>
<li><b>SARL</b> : cadre fixé par la loi, plus rassurant pour une entreprise familiale ou artisanale. Entrée de nouveaux associés contrôlée.</li>
<li><b>SNC</b> : les associés sont commerçants et répondent de toutes les dettes sur leurs biens. Rare, réservée à des associés qui se font totalement confiance.</li>
</ul>
<h2>Les cas particuliers</h2>
<ul>
<li><b>SCI</b> : pour détenir et gérer de l'immobilier à plusieurs, pas pour une activité commerciale.</li>
<li><b>Association</b> : pour un projet sans but de partage des bénéfices (sport, culture, entraide). Création gratuite.</li>
<li><b>SCOP</b> : une société où les salariés détiennent la majorité du capital et des votes.</li>
</ul>
<h2>Combien coûte la création</h2>
<ul>
<li>Micro-entreprise et EI : <b>gratuit</b> sur le guichet unique de l'INPI (formalites.entreprises.gouv.fr).</li>
<li>Société commerciale : frais de greffe de 33,83 € et déclaration des bénéficiaires effectifs de 19,33 €, plus l'annonce légale (124 € HT pour une EURL, 142 € pour une SASU, 148 € pour une SARL, 199 € pour une SAS en 2026, en métropole).</li>
<li>Association : déclaration et publication au Journal officiel gratuites.</li>
</ul>
<h2>La méthode en 4 questions</h2>
<ol>
<li><b>Seul ou à plusieurs ?</b> Seul : micro, EI, EURL, SASU. À plusieurs : SAS, SARL.</li>
<li><b>Chiffre d'affaires et frais ?</b> Peu de frais et un chiffre d'affaires sous les plafonds : micro. Beaucoup de frais : réel ou société.</li>
<li><b>Protection sociale ou cotisations basses ?</b> Assimilé salarié (SASU, SAS) : mieux protégé, plus cher. Indépendant (micro, EI, EURL, gérant majoritaire) : moins cher, moins protégé.</li>
<li><b>Investisseurs ou revente prévue ?</b> La SAS est la plus souple.</li>
</ol>
<p>Pour estimer ce qu'il vous reste en micro-entreprise, utilisez le <a href="/calculateurs/charges-micro-entrepreneur/">calculateur des charges micro-entrepreneur</a>.</p>""",
 faq=[("Quel est le statut le plus simple pour se lancer seul ?", "La micro-entreprise : création gratuite en ligne, cotisations calculées sur le chiffre d'affaires encaissé et comptabilité allégée, dans la limite de 203 100 € (vente) ou 83 600 € (services)."),
      ("Quelle différence entre SASU et EURL ?", "Les deux sont des sociétés à associé unique. En SASU, le président est assimilé salarié (mieux protégé, plus cher) ; en EURL, le gérant est travailleur indépendant (cotisations plus basses, protection plus faible)."),
      ("Combien coûte la création d'une société en 2026 ?", "Environ 53 € de frais de greffe et de déclaration des bénéficiaires effectifs, plus l'annonce légale : 124 € HT pour une EURL, 142 € pour une SASU, 148 € pour une SARL, 199 € pour une SAS en métropole."),
      ("Peut-on changer de statut plus tard ?", "Oui. On peut passer de la micro-entreprise au réel ou créer une société plus tard, et une société peut changer de forme. Mais chaque changement a un coût et des formalités : mieux vaut bien choisir au départ.")]),

dict(slug="entreprise-individuelle-ei-2026", card_t="Entreprise individuelle (EI)", card_s="Patrimoine protégé, micro ou réel",
 title="Entreprise individuelle (EI) en 2026 : fonctionnement, patrimoine, impôts", crumb="Entreprise individuelle (EI)",
 h1="L'entreprise individuelle (EI) en 2026",
 desc="L'entreprise individuelle depuis 2022 : statut unique, patrimoine personnel protégé, fin de l'EIRL, régime micro ou réel, impôt sur le revenu ou option IS, création gratuite.",
 lead="Depuis 2022, il n'existe plus qu'une seule entreprise individuelle, qui protège automatiquement vos biens personnels. Voici comment elle fonctionne, et quand choisir le régime micro ou le réel.",
 content="""<h2>Ce qui a changé en 2022</h2>
<p>Depuis le 15 mai 2022, l'entrepreneur individuel a <b>deux patrimoines séparés</b> automatiquement : le patrimoine professionnel (ce qui sert à l'activité) et le patrimoine personnel (votre logement, votre épargne...). Les créanciers professionnels ne peuvent saisir en principe que le patrimoine professionnel. Il n'y a plus de démarche à faire pour cela, et l'EIRL ne peut plus être créée.</p>
<p>Attention : cette protection a des limites. Si vous signez une caution personnelle pour un prêt, la banque peut se retourner sur vos biens personnels. Et l'administration fiscale et l'Urssaf peuvent, dans certains cas (fraude, manquements graves), poursuivre sur le patrimoine personnel.</p>
<h2>Micro-entreprise ou régime réel</h2>
<p>La micro-entreprise n'est pas un statut à part : c'est une entreprise individuelle au <b>régime micro</b>.</p>
<ul>
<li><b>Régime micro</b> : cotisations en pourcentage du chiffre d'affaires (12,3 % en vente, 21,2 % en services commerciaux ou artisanaux, 25,6 % en libéral), impôt calculé sur le chiffre d'affaires après un abattement forfaitaire (71 %, 50 % ou 34 %), comptabilité réduite à un livre des recettes. Plafonds : 203 100 € (vente) et 83 600 € (services).</li>
<li><b>Régime réel</b> : cotisations et impôt calculés sur le bénéfice réel (recettes moins charges). Comptabilité complète, souvent avec un expert-comptable.</li>
</ul>
<p>Le régime micro est intéressant si vos frais sont inférieurs à l'abattement forfaitaire. Exemple en services : si vos frais réels dépassent 50 % de votre chiffre d'affaires, le réel devient souvent plus avantageux.</p>
<h2>Les impôts</h2>
<p>Le bénéfice est soumis à l'<b>impôt sur le revenu</b> de votre foyer. En micro, vous pouvez opter sous conditions pour le <a href="/guides/versement-liberatoire-ou-bareme/">versement libératoire</a>. Depuis 2022, une EI au réel peut aussi opter pour l'impôt sur les sociétés : elle est alors traitée fiscalement comme une EURL.</p>
<h2>La protection sociale</h2>
<p>Vous êtes <b>travailleur indépendant</b> : assurance maladie, retraite de base et complémentaire, indemnités journalières sous conditions. Pas d'assurance chômage en cas d'arrêt de l'activité, sauf l'allocation des travailleurs indépendants dans des cas précis.</p>
<h2>Comment créer une EI</h2>
<ol>
<li>Déclarez le début d'activité sur le guichet unique (formalites.entreprises.gouv.fr). C'est <b>gratuit</b>, hors agents commerciaux.</li>
<li>Choisissez le régime micro ou réel, la périodicité de déclaration (mensuelle ou trimestrielle en micro) et, si vous y avez droit, demandez l'<a href="/guides/acre-micro-entrepreneur-2026/">ACRE</a> dans les 60 jours.</li>
<li>Recevez votre numéro SIRET, en général sous une à quatre semaines.</li>
<li>Ouvrez un <a href="/guides/compte-bancaire-micro-entreprise/">compte bancaire dédié</a> si votre activité l'impose.</li>
</ol>
<h2>Quand passer en société</h2>
<p>Une société devient intéressante si vous voulez vous associer, accueillir un investisseur, dépasser les plafonds de la micro, ou séparer encore plus nettement votre activité. Voir <a href="/guides/micro-entreprise-ou-sasu/">micro-entreprise ou SASU</a>.</p>""",
 faq=[("L'EIRL existe-t-elle encore ?", "Non, elle ne peut plus être créée depuis le 15 mai 2022. L'entreprise individuelle protège désormais automatiquement le patrimoine personnel."),
      ("Mes biens personnels sont-ils protégés en EI ?", "En principe oui : seuls les biens utiles à l'activité peuvent être saisis par les créanciers professionnels. Une caution personnelle ou une fraude permet toutefois de poursuivre sur vos biens personnels."),
      ("Micro-entreprise et entreprise individuelle, c'est pareil ?", "La micro-entreprise est une entreprise individuelle soumise au régime micro : mêmes règles de patrimoine, mais un calcul simplifié des cotisations et de l'impôt."),
      ("Combien coûte la création d'une EI ?", "Rien : la déclaration sur le guichet unique est gratuite, sauf pour les agents commerciaux.")]),

dict(slug="sasu-creation-avantages-inconvenients", card_t="Créer une SASU", card_s="Président assimilé salarié, dividendes, coût",
 title="Créer une SASU en 2026 : avantages, inconvénients, coût", crumb="Créer une SASU",
 h1="Créer une SASU : avantages, inconvénients et coût",
 desc="La SASU en 2026 : société à associé unique, président assimilé salarié, rémunération ou dividendes (flat tax 31,4 %), capital libre, coût de création et étapes.",
 lead="La SASU est la société par actions à un seul associé. Elle plaît pour sa souplesse et la protection sociale du président, mais elle coûte plus cher en cotisations. Voici ce qu'il faut peser.",
 content="""<h2>Comment fonctionne une SASU</h2>
<ul>
<li><b>Un seul associé</b>, personne physique ou société.</li>
<li><b>Un président</b> obligatoire, souvent l'associé lui-même.</li>
<li><b>Responsabilité limitée</b> au montant des apports.</li>
<li><b>Capital libre</b>, à partir de 1 €. Au moins la moitié des apports en argent doit être versée à la création, le reste dans les 5 ans.</li>
<li><b>Impôt sur les sociétés</b> par défaut, avec une option possible pour l'impôt sur le revenu pendant 5 ans au maximum pour une jeune société, sous conditions.</li>
</ul>
<h2>Les avantages</h2>
<ul>
<li><b>Protection sociale du régime général</b> : le président rémunéré est assimilé salarié. Il cotise pour la maladie, la retraite de base et complémentaire comme un salarié (mais pas pour le chômage).</li>
<li><b>Pas de cotisations sans rémunération</b> : si vous ne vous versez pas de salaire, vous ne payez pas de cotisations sociales personnelles.</li>
<li><b>Dividendes sans cotisations sociales personnelles</b> : ils sont soumis au prélèvement forfaitaire unique, passé à <b>31,4 %</b> en 2026 (12,8 % d'impôt et 18,6 % de prélèvements sociaux), ou au barème sur option.</li>
<li><b>Statuts souples</b> et transformation facile en SAS si un associé arrive.</li>
<li><b>Image</b> sérieuse auprès des clients et des banques.</li>
</ul>
<h2>Les inconvénients</h2>
<ul>
<li><b>Cotisations élevées</b> sur la rémunération du président : comptez environ 75 à 80 % du salaire net en charges, contre environ 45 % du revenu pour un gérant indépendant.</li>
<li><b>Pas de chômage</b> pour le président en cas d'arrêt.</li>
<li><b>Coûts de fonctionnement</b> : comptabilité complète, comptes annuels à déposer, souvent un expert-comptable (plusieurs centaines à quelques milliers d'euros par an).</li>
<li><b>Formalités de création</b> payantes.</li>
</ul>
<h2>Combien coûte la création</h2>
<ul>
<li>Annonce légale : <b>142 € HT</b> en métropole en 2026.</li>
<li>Frais de greffe : 33,83 € plus 19,33 € pour la déclaration des bénéficiaires effectifs.</li>
<li>Dépôt du capital : gratuit ou payant selon la banque.</li>
<li>Rédaction des statuts : gratuite si vous les rédigez, payante avec un service en ligne ou un avocat.</li>
</ul>
<h2>Les étapes</h2>
<ol>
<li>Rédigez les <a href="/guides/statuts-societe-rediger/">statuts</a>.</li>
<li><a href="/guides/capital-social-depot-montant-minimum/">Déposez le capital</a> à la banque et obtenez l'attestation de dépôt.</li>
<li>Publiez l'<a href="/guides/annonce-legale-creation-societe/">annonce légale</a>.</li>
<li>Faites l'immatriculation sur le guichet unique avec la déclaration des bénéficiaires effectifs.</li>
<li>Recevez le Kbis : la société existe.</li>
</ol>
<h2>Pour qui ?</h2>
<p>La SASU convient bien si vous voulez une bonne protection sociale, si vous pouvez vous passer de salaire au début (et vivre par exemple de l'ARE), ou si vous prévoyez d'accueillir des associés. Pour comparer avec l'EURL, voir <a href="/guides/sasu-ou-eurl/">SASU ou EURL</a>.</p>""",
 faq=[("Quel capital minimum pour une SASU ?", "1 €. Au moins la moitié des apports en argent doit être versée à la création, le solde dans les 5 ans."),
      ("Le président de SASU cotise-t-il au chômage ?", "Non. Il est assimilé salarié pour la sécurité sociale, mais il ne cotise pas à l'assurance chômage et n'y a pas droit en tant que président."),
      ("Comment sont taxés les dividendes en SASU en 2026 ?", "Au prélèvement forfaitaire unique de 31,4 % (12,8 % d'impôt et 18,6 % de prélèvements sociaux), ou au barème progressif sur option. Ils ne supportent pas de cotisations sociales personnelles."),
      ("Combien coûte la création d'une SASU ?", "En 2026, l'annonce légale coûte 142 € HT en métropole et les frais de greffe environ 53 € avec la déclaration des bénéficiaires effectifs, plus d'éventuels frais de rédaction et de dépôt du capital.")]),

dict(slug="eurl-creation-avantages-inconvenients", card_t="Créer une EURL", card_s="Gérant TNS, impôt sur le revenu ou IS",
 title="Créer une EURL en 2026 : avantages, inconvénients, coût", crumb="Créer une EURL",
 h1="Créer une EURL : avantages, inconvénients et coût",
 desc="L'EURL en 2026 : SARL à associé unique, gérant travailleur indépendant, impôt sur le revenu ou option IS, cotisations sur les dividendes, capital libre, coût et étapes.",
 lead="L'EURL est une SARL avec un seul associé. Ses cotisations sont plus basses que celles d'une SASU, mais son régime social est moins protecteur. Voici comment elle fonctionne et pour qui elle est faite.",
 content="""<h2>Comment fonctionne une EURL</h2>
<ul>
<li><b>Un seul associé</b>, qui est souvent aussi le gérant.</li>
<li><b>Responsabilité limitée</b> aux apports.</li>
<li><b>Capital libre</b>, à partir de 1 €. Au moins 20 % des apports en argent sont versés à la création, le solde dans les 5 ans.</li>
<li><b>Impôt sur le revenu</b> par défaut quand l'associé est une personne physique : le bénéfice est imposé chez vous. Vous pouvez opter pour l'<b>impôt sur les sociétés</b>.</li>
<li>Un cadre fixé par la loi, plus encadré qu'une SASU.</li>
</ul>
<h2>Le gérant : travailleur indépendant</h2>
<p>Le gérant associé unique est <b>travailleur non salarié (TNS)</b>. Ses cotisations représentent environ 45 % de sa rémunération, nettement moins qu'en SASU. En échange, sa retraite et sa prévoyance sont plus faibles et il n'a pas d'assurance chômage. Les cotisations minimales sont dues même sans rémunération.</p>
<h2>À l'impôt sur le revenu ou à l'IS ?</h2>
<ul>
<li><b>À l'impôt sur le revenu</b> : le bénéfice entier est imposé dans votre foyer et soumis aux cotisations sociales, même si vous le laissez dans la société. Simple, intéressant quand le bénéfice est faible.</li>
<li><b>À l'IS</b> : la société paie l'impôt sur les sociétés (15 % jusqu'à 42 500 € de bénéfice pour les PME qui remplissent les conditions, 25 % au-delà). Vous cotisez seulement sur la rémunération que vous vous versez. Attention : les dividendes qui dépassent 10 % du capital, des primes d'émission et des comptes courants d'associé sont soumis aux cotisations sociales des indépendants. Un petit capital rend donc les dividendes peu intéressants en EURL.</li>
</ul>
<h2>Les avantages</h2>
<ul>
<li>Cotisations plus basses qu'en SASU pour la même rémunération.</li>
<li>Possibilité de rester à l'impôt sur le revenu.</li>
<li>Annonce légale moins chère : <b>124 € HT</b> en 2026 en métropole.</li>
<li>Passage simple en SARL si un associé arrive.</li>
</ul>
<h2>Les inconvénients</h2>
<ul>
<li>Protection sociale plus faible (retraite, prévoyance), pas de chômage.</li>
<li>Cotisations minimales même en l'absence de rémunération.</li>
<li>Dividendes soumis à cotisations au-delà de 10 % du capital.</li>
<li>Comptabilité complète et comptes annuels.</li>
</ul>
<h2>Les étapes</h2>
<ol>
<li>Rédigez les <a href="/guides/statuts-societe-rediger/">statuts</a> (un modèle de statuts type d'EURL existe sur le guichet unique).</li>
<li>Déposez le <a href="/guides/capital-social-depot-montant-minimum/">capital</a>.</li>
<li>Publiez l'<a href="/guides/annonce-legale-creation-societe/">annonce légale</a>.</li>
<li>Immatriculez la société sur le guichet unique : 33,83 € de frais de greffe et 19,33 € de déclaration des bénéficiaires effectifs.</li>
</ol>
<h2>Pour qui ?</h2>
<p>L'EURL convient à un entrepreneur seul qui veut une société, se verser une rémunération régulière à moindre coût et qui accepte une protection sociale plus légère. Pour comparer précisément, voir <a href="/guides/sasu-ou-eurl/">SASU ou EURL</a>.</p>""",
 faq=[("Quel est le régime social du gérant d'EURL ?", "Le gérant associé unique est travailleur non salarié (indépendant). Ses cotisations sont plus basses qu'en SASU, mais sa protection sociale est plus faible et il n'a pas droit au chômage."),
      ("L'EURL paie-t-elle l'impôt sur les sociétés ?", "Pas par défaut : quand l'associé unique est une personne physique, le bénéfice est imposé à l'impôt sur le revenu. L'option pour l'impôt sur les sociétés est possible."),
      ("Les dividendes d'EURL sont-ils soumis aux cotisations ?", "Oui pour la part qui dépasse 10 % du capital social, des primes d'émission et des comptes courants d'associé : elle supporte les cotisations sociales des indépendants."),
      ("Combien coûte la création d'une EURL ?", "En 2026 : 124 € HT d'annonce légale en métropole et environ 53 € de frais de greffe avec la déclaration des bénéficiaires effectifs, plus d'éventuels frais de rédaction.")]),

dict(slug="sas-creation-statuts", card_t="Créer une SAS", card_s="Plusieurs associés, statuts libres",
 title="Créer une SAS en 2026 : fonctionnement, statuts, coût", crumb="Créer une SAS",
 h1="Créer une SAS : fonctionnement, statuts et coût",
 desc="La SAS en 2026 : société par actions simplifiée à plusieurs associés, liberté des statuts, président assimilé salarié, capital libre, actions, pacte d'associés, coût de création.",
 lead="La SAS est la forme préférée des projets à plusieurs qui veulent de la souplesse : presque tout se décide dans les statuts. Cette liberté est une force, à condition de bien rédiger.",
 content="""<h2>Les règles de base</h2>
<ul>
<li><b>Au moins 2 associés</b> (avec un seul, c'est une SASU), personnes physiques ou sociétés, sans maximum.</li>
<li><b>Responsabilité limitée</b> aux apports.</li>
<li><b>Capital libre</b>, à partir de 1 €, divisé en actions. La moitié au moins des apports en argent est versée à la création, le reste dans les 5 ans.</li>
<li><b>Un président</b> obligatoire, personne physique ou société. Les statuts peuvent ajouter des directeurs généraux, un comité, etc.</li>
<li><b>Impôt sur les sociétés</b> par défaut.</li>
</ul>
<h2>La liberté des statuts</h2>
<p>La loi impose peu de choses. Les associés choisissent eux-mêmes :</p>
<ul>
<li>qui dirige et avec quels pouvoirs ;</li>
<li>comment se prennent les décisions (majorités, consultation écrite, visioconférence) ;</li>
<li>les règles d'entrée et de sortie : clause d'agrément pour accepter un nouvel associé, clause d'inaliénabilité (interdiction de vendre ses actions pendant un temps, 10 ans au plus), clause d'exclusion ;</li>
<li>des actions avec des droits différents (droits de vote, dividendes).</li>
</ul>
<p>Certaines décisions doivent toutefois être prises collectivement par les associés : approbation des comptes, modification du capital, fusion, dissolution.</p>
<h2>Le président</h2>
<p>S'il est rémunéré, le président est <b>assimilé salarié</b> : bonne protection sociale, cotisations élevées, pas de chômage. Les associés reçoivent des dividendes soumis à la flat tax de <b>31,4 %</b> en 2026, sans cotisations sociales personnelles.</p>
<h2>Le pacte d'associés</h2>
<p>En plus des statuts (publics), beaucoup de SAS signent un <b>pacte d'associés</b> (confidentiel) : répartition des rôles, conditions de départ d'un fondateur, règles en cas de levée de fonds ou de vente. C'est fortement conseillé dès qu'il y a plusieurs fondateurs.</p>
<h2>Combien coûte la création</h2>
<ul>
<li>Annonce légale : <b>199 € HT</b> en métropole en 2026.</li>
<li>Frais de greffe : 33,83 € plus 19,33 € de déclaration des bénéficiaires effectifs.</li>
<li>Rédaction des statuts et du pacte : à ne pas négliger, souvent avec un professionnel quand les enjeux sont importants.</li>
</ul>
<h2>Les étapes</h2>
<ol>
<li>Mettez-vous d'accord sur la répartition du capital et les rôles.</li>
<li>Rédigez les <a href="/guides/statuts-societe-rediger/">statuts</a> et, si possible, un pacte d'associés.</li>
<li>Déposez le <a href="/guides/capital-social-depot-montant-minimum/">capital</a> et faites évaluer les apports en nature si besoin.</li>
<li>Publiez l'<a href="/guides/annonce-legale-creation-societe/">annonce légale</a>, puis immatriculez la société sur le guichet unique.</li>
</ol>
<h2>SAS ou SARL ?</h2>
<p>La SAS est plus souple et attire plus facilement des investisseurs. La SARL offre un cadre légal plus protecteur pour des associés minoritaires et des cotisations plus basses pour un gérant majoritaire. Voir <a href="/guides/sarl-creation-statuts/">créer une SARL</a>.</p>""",
 faq=[("Combien d'associés faut-il pour une SAS ?", "Au moins 2, sans maximum. Avec un seul associé, la société est une SASU."),
      ("Quel est le capital minimum d'une SAS ?", "1 €. Au moins la moitié des apports en argent est versée à la création, le reste dans les 5 ans."),
      ("Quel est le régime social du président de SAS ?", "S'il est rémunéré, il est assimilé salarié : il relève du régime général, sans assurance chômage."),
      ("Combien coûte l'annonce légale d'une SAS en 2026 ?", "199 € HT en France métropolitaine, tarif forfaitaire fixé par arrêté.")]),

dict(slug="sarl-creation-statuts", card_t="Créer une SARL", card_s="2 à 100 associés, SARL de famille",
 title="Créer une SARL en 2026 : fonctionnement, gérant, coût", crumb="Créer une SARL",
 h1="Créer une SARL : fonctionnement, gérant et coût",
 desc="La SARL en 2026 : 2 à 100 associés, gérant majoritaire indépendant ou minoritaire assimilé salarié, SARL de famille à l'impôt sur le revenu, capital libre, coût de création.",
 lead="La SARL est la société classique des entreprises familiales, des commerces et des artisans. Son cadre légal protège les associés, et son gérant majoritaire cotise moins cher qu'un président de SAS.",
 content="""<h2>Les règles de base</h2>
<ul>
<li><b>De 2 à 100 associés</b> (avec un seul associé, c'est une EURL).</li>
<li><b>Responsabilité limitée</b> aux apports.</li>
<li><b>Capital libre</b>, à partir de 1 €, divisé en parts sociales. Au moins 20 % des apports en argent sont versés à la création, le solde dans les 5 ans.</li>
<li><b>Un ou plusieurs gérants</b>, obligatoirement des personnes physiques, associés ou non.</li>
<li><b>Impôt sur les sociétés</b> par défaut.</li>
</ul>
<h2>Le statut du gérant</h2>
<ul>
<li><b>Gérant majoritaire</b> (seul ou avec les autres gérants, plus de 50 % des parts) : <b>travailleur indépendant</b>. Cotisations d'environ 45 % de la rémunération, protection sociale plus légère.</li>
<li><b>Gérant minoritaire ou égalitaire</b> : <b>assimilé salarié</b>, comme un président de SAS.</li>
</ul>
<p>Les dividendes d'un gérant majoritaire sont soumis aux cotisations sociales pour la part qui dépasse 10 % du capital, des primes d'émission et des comptes courants.</p>
<h2>Un cadre protecteur</h2>
<ul>
<li><b>Entrée d'un nouvel associé</b> : la vente de parts à une personne extérieure doit être agréée par la majorité des associés représentant au moins la moitié des parts.</li>
<li><b>Décisions</b> : les règles de majorité sont fixées par la loi pour les décisions importantes (modification des statuts, approbation des comptes).</li>
<li><b>Révocation du gérant</b> : par les associés représentant plus de la moitié des parts.</li>
</ul>
<p>C'est moins souple qu'une SAS, mais plus rassurant quand les associés ne veulent pas de surprise.</p>
<h2>La SARL de famille</h2>
<p>Quand les associés sont membres d'une même famille (parents et enfants, frères et sœurs, conjoints ou partenaires de Pacs), la SARL peut opter pour l'<b>impôt sur le revenu</b>, sans limite de durée, pour une activité commerciale, artisanale ou agricole. Le bénéfice est alors imposé directement chez les associés.</p>
<h2>Combien coûte la création</h2>
<ul>
<li>Annonce légale : <b>148 € HT</b> en métropole en 2026.</li>
<li>Frais de greffe : 33,83 € plus 19,33 € de déclaration des bénéficiaires effectifs.</li>
<li>Rédaction des statuts : gratuite si vous les rédigez, payante avec un professionnel.</li>
</ul>
<h2>Les étapes</h2>
<ol>
<li>Rédigez les <a href="/guides/statuts-societe-rediger/">statuts</a> et nommez le gérant (dans les statuts ou par un acte séparé).</li>
<li>Déposez le <a href="/guides/capital-social-depot-montant-minimum/">capital</a>.</li>
<li>Publiez l'<a href="/guides/annonce-legale-creation-societe/">annonce légale</a>.</li>
<li>Immatriculez sur le guichet unique (formalites.entreprises.gouv.fr).</li>
</ol>
<h2>SARL ou SAS ?</h2>
<p>Choisissez la SARL si vous voulez un cadre légal clair, des cotisations plus basses pour un gérant majoritaire, ou l'option SARL de famille. Choisissez la <a href="/guides/sas-creation-statuts/">SAS</a> pour la souplesse, les investisseurs et la protection sociale du dirigeant.</p>""",
 faq=[("Combien d'associés dans une SARL ?", "De 2 à 100. Avec un seul associé, c'est une EURL."),
      ("Le gérant de SARL est-il salarié ?", "Le gérant majoritaire est travailleur indépendant. Le gérant minoritaire ou égalitaire est assimilé salarié."),
      ("Qu'est-ce qu'une SARL de famille ?", "Une SARL dont les associés sont de la même famille (ligne directe, frères et sœurs, conjoints, partenaires de Pacs). Elle peut opter pour l'impôt sur le revenu sans limite de durée."),
      ("Combien coûte l'annonce légale d'une SARL en 2026 ?", "148 € HT en France métropolitaine.")]),

dict(slug="sasu-ou-eurl", card_t="SASU ou EURL ?", card_s="Le comparatif avec exemples chiffrés",
 title="SASU ou EURL en 2026 : comparatif complet et exemples", crumb="SASU ou EURL",
 h1="SASU ou EURL : laquelle choisir ?",
 desc="SASU ou EURL en 2026 : régime social du dirigeant, cotisations, dividendes (flat tax 31,4 %), impôt, chômage, coût de création. Comparatif et exemples pour choisir.",
 lead="Ce sont les deux sociétés à associé unique. La vraie différence porte sur le statut social du dirigeant : assimilé salarié en SASU, indépendant en EURL. Voici comment trancher.",
 content="""<h2>Le comparatif</h2>
<table>
<thead><tr><th></th><th>SASU</th><th>EURL</th></tr></thead>
<tbody>
<tr><td>Dirigeant</td><td>Président assimilé salarié</td><td>Gérant travailleur indépendant</td></tr>
<tr><td>Cotisations sur la rémunération</td><td>Environ 75 à 80 % du net</td><td>Environ 45 % de la rémunération</td></tr>
<tr><td>Sans rémunération</td><td>Pas de cotisations personnelles</td><td>Cotisations minimales dues</td></tr>
<tr><td>Protection sociale</td><td>Régime général, meilleure retraite et prévoyance</td><td>Régime des indépendants, plus léger</td></tr>
<tr><td>Chômage</td><td>Non</td><td>Non</td></tr>
<tr><td>Dividendes</td><td>Flat tax 31,4 %, sans cotisations</td><td>Cotisations au-delà de 10 % du capital</td></tr>
<tr><td>Impôt par défaut</td><td>Impôt sur les sociétés</td><td>Impôt sur le revenu</td></tr>
<tr><td>Capital versé à la création</td><td>50 % des apports en argent</td><td>20 % des apports en argent</td></tr>
<tr><td>Annonce légale 2026</td><td>142 € HT</td><td>124 € HT</td></tr>
</tbody></table>
<h2>Exemple 1 : vous voulez vous verser un revenu régulier</h2>
<p>Pour un même coût total pour la société, le gérant d'EURL garde nettement plus de revenu net que le président de SASU, parce que ses cotisations sont plus basses. En contrepartie, le président de SASU acquiert plus de droits à la retraite et une meilleure couverture en cas d'arrêt de travail. Si votre priorité est le revenu disponible aujourd'hui, l'EURL l'emporte souvent.</p>
<h2>Exemple 2 : vous ne vous payez pas au début</h2>
<p>Vous lancez l'activité en touchant encore l'ARE, ou vous avez d'autres revenus. En SASU, sans rémunération, vous ne payez <b>aucune cotisation personnelle</b>. En EURL, des cotisations minimales restent dues. La SASU est alors plus avantageuse.</p>
<h2>Exemple 3 : vous voulez vous payer surtout en dividendes</h2>
<p>En SASU, les dividendes subissent la flat tax de 31,4 %, sans cotisations sociales. En EURL, la part des dividendes au-delà de 10 % du capital supporte les cotisations des indépendants. Avec un petit capital, la stratégie dividendes est donc plus intéressante en SASU. Attention : des dividendes ne donnent aucun droit à la retraite.</p>
<h2>Les autres critères</h2>
<ul>
<li><b>Arrivée d'associés</b> : la SASU devient SAS, l'EURL devient SARL. La SAS est plus souple pour des investisseurs.</li>
<li><b>Simplicité fiscale</b> : l'EURL à l'impôt sur le revenu est simple quand le bénéfice est faible.</li>
<li><b>Image</b> : équivalente auprès des clients.</li>
</ul>
<h2>En résumé</h2>
<ul>
<li>Choisissez la <a href="/guides/sasu-creation-avantages-inconvenients/">SASU</a> si vous privilégiez la protection sociale, si vous ne vous payez pas au début ou si vous visez les dividendes.</li>
<li>Choisissez l'<a href="/guides/eurl-creation-avantages-inconvenients/">EURL</a> si vous voulez un revenu régulier au coût le plus bas.</li>
</ul>
<p>Les montants exacts dépendent de votre situation : faites une simulation sur le site de l'Urssaf ou avec un expert-comptable avant de choisir.</p>""",
 faq=[("SASU ou EURL : laquelle coûte le moins cher en cotisations ?", "L'EURL : les cotisations du gérant indépendant représentent environ 45 % de sa rémunération, contre environ 75 à 80 % du salaire net pour un président de SASU."),
      ("Peut-on toucher le chômage en SASU ou en EURL ?", "Non, ni le président de SASU ni le gérant d'EURL ne cotisent à l'assurance chômage. On peut en revanche garder l'ARE acquise avant la création, sous conditions."),
      ("Où les dividendes sont-ils les plus intéressants ?", "En SASU : ils subissent la flat tax de 31,4 % sans cotisations sociales. En EURL, la part au-delà de 10 % du capital supporte les cotisations sociales."),
      ("Peut-on passer d'une EURL à une SASU ?", "Oui, par une transformation de la société, qui demande une décision de l'associé, une mise à jour des statuts, une annonce légale et une formalité au guichet unique.")]),

dict(slug="micro-entreprise-ou-sasu", card_t="Micro-entreprise ou SASU ?", card_s="Quand passer en société",
 title="Micro-entreprise ou SASU en 2026 : quand passer en société ?", crumb="Micro-entreprise ou SASU",
 h1="Micro-entreprise ou SASU : quand passer en société ?",
 desc="Micro-entreprise ou SASU en 2026 : cotisations, frais déductibles, plafonds de chiffre d'affaires, TVA, protection sociale, coût de gestion. Les signaux qui montrent qu'il faut passer en société.",
 lead="La micro-entreprise est parfaite pour démarrer. Mais au-delà d'un certain chiffre d'affaires ou de frais importants, une société peut devenir plus rentable. Voici les repères pour savoir quand changer.",
 content="""<h2>Les deux modèles</h2>
<ul>
<li><b>Micro-entreprise</b> : vous payez un pourcentage fixe sur ce que vous encaissez (12,3 % en vente, 21,2 % en services commerciaux ou artisanaux, 25,6 % en libéral, en 2026), sans pouvoir déduire vos frais. Comptabilité minimale, création gratuite.</li>
<li><b>SASU</b> : la société paie ses frais, l'impôt sur les sociétés sur son bénéfice, et vous choisissez entre salaire (cotisations élevées) et dividendes (flat tax de 31,4 %). Comptabilité complète, souvent un expert-comptable.</li>
</ul>
<h2>Les signaux qu'il est temps de passer en société</h2>
<ol>
<li><b>Vous approchez des plafonds</b> : 203 100 € de chiffre d'affaires en vente, 83 600 € en services. Au-delà, vous sortez du régime micro.</li>
<li><b>Vos frais sont importants</b> : matériel, sous-traitance, déplacements, logiciels. En micro, ils ne sont pas déductibles. Quand ils dépassent l'abattement forfaitaire (71 %, 50 % ou 34 % selon l'activité), la micro devient chère.</li>
<li><b>Vous voulez investir ou vous associer</b> : une société peut accueillir des associés, emprunter plus facilement et garder des bénéfices pour investir.</li>
<li><b>Vous dépassez la franchise de TVA</b> (85 000 € en vente, 37 500 € en services en 2026) : vous facturez de toute façon la TVA, l'argument de simplicité de la micro diminue.</li>
<li><b>Vous voulez une meilleure protection sociale</b> : le président de SASU rémunéré relève du régime général.</li>
</ol>
<h2>Exemple</h2>
<p>Une développeuse en services encaisse 70 000 € par an avec très peu de frais. En micro, elle paie environ 21,2 % de cotisations en libéral ou services et reste sous le plafond : la micro reste très compétitive. Un artisan qui encaisse 70 000 € mais dépense 35 000 € en matériaux paie, en micro, des cotisations sur les 70 000 € entiers : une société (ou l'EI au réel) devient souvent plus intéressante.</p>
<h2>Ce que coûte une SASU en plus</h2>
<ul>
<li>Création : annonce légale de 142 € HT, frais de greffe d'environ 53 €.</li>
<li>Expert-comptable : souvent de quelques centaines à quelques milliers d'euros par an.</li>
<li>Comptes annuels à déposer, assemblée annuelle, déclarations fiscales de société.</li>
</ul>
<p>Ces frais doivent être compensés par l'économie réalisée.</p>
<h2>Les alternatives</h2>
<ul>
<li><b>Rester en entreprise individuelle mais au régime réel</b> : vous déduisez vos frais sans créer de société.</li>
<li><b>EURL</b> : société avec des cotisations plus basses qu'en SASU pour une rémunération régulière. Voir <a href="/guides/sasu-ou-eurl/">SASU ou EURL</a>.</li>
</ul>
<h2>Comment passer de l'un à l'autre</h2>
<ol>
<li>Créez la société (statuts, capital, annonce, immatriculation).</li>
<li>Déclarez la cessation de la micro-entreprise dans les 30 jours (voir <a href="/guides/fermer-sa-micro-entreprise/">fermer sa micro-entreprise</a>).</li>
<li>Prévenez vos clients du changement de SIRET et de coordonnées bancaires.</li>
</ol>
<p>Estimez d'abord votre revenu actuel avec le <a href="/calculateurs/charges-micro-entrepreneur/">calculateur des charges micro-entrepreneur</a>.</p>""",
 faq=[("À partir de quel chiffre d'affaires passer en société ?", "Il n'y a pas de seuil unique. Les signaux sont l'approche des plafonds micro (203 100 € en vente, 83 600 € en services), des frais supérieurs à l'abattement forfaitaire, ou un besoin d'associés et d'investissement."),
      ("Peut-on garder l'ACRE en passant de micro à SASU ?", "Non en général : l'ACRE est liée à la création d'une entreprise. Un changement de SIRET fait perdre le bénéfice en cours."),
      ("Peut-on déduire ses frais en micro-entreprise ?", "Non. Seul un abattement forfaitaire (71 %, 50 % ou 34 %) est appliqué pour l'impôt, et les cotisations sont calculées sur le chiffre d'affaires brut."),
      ("Existe-t-il une solution entre micro et société ?", "Oui : l'entreprise individuelle au régime réel, qui permet de déduire les frais réels sans créer de société.")]),
]
