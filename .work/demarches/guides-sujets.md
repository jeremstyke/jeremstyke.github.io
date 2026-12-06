# Guides à venir pour Démarches (pdfdemarches.fr), un par jour
# Lien avec Vieillir chez soi (site frère de Jeremy, https://vieillir-chez-soi.fr) : dans un guide qui concerne les seniors, la retraite, la MDPH, l'APA ou l'adaptation du logement, ajoute 1 lien utile vers la page la plus proche de Vieillir chez soi (ex. https://vieillir-chez-soi.fr/aides-adapter-logement-senior/, https://vieillir-chez-soi.fr/teleassistance-comment-ca-marche/ ; vérifie que la page existe dans .work/vieillirchezsoi/src/). Pas de lien forcé dans les autres guides.
# Format : - [ ] slug/ | question visée | angle et organismes concernés
# Priorité : failles (messages d'erreur et limites précises, très peu de bonnes réponses en ligne). Une donnée (taille max, format) seulement si elle est lue sur le site officiel ou sur service-public.fr ; sinon dis qu'elle n'est pas publiée et donne la marche à suivre.
# Quand il reste moins de 10 lignes « - [ ] », ajoute 20 nouvelles questions précises (messages d'erreur, tailles max, formats, pièces par démarche) en évitant tout doublon avec guides/.
- [x] taille-max-fichier-caf/ | taille maximum d'un fichier sur le site de la CAF | fichier trop volumineux, formats acceptés, comment réduire (lien outil compresser)
- [x] taille-max-fichier-ants/ | taille maximum des pièces sur l'ANTS | format non accepté, fichier trop lourd, photos de pièces
- [x] taille-max-fichier-mdph/ | taille maximum des fichiers pour un dossier MDPH en ligne | varie selon le département, comment savoir, réduire le PDF
- [x] taille-max-fichier-france-travail/ | taille maximum d'un document sur France Travail | erreur au dépôt, formats acceptés
- [x] taille-max-fichier-impots/ | taille maximum d'une pièce jointe sur impots.gouv | messagerie sécurisée, formats, nombre de pièces
- [x] format-fichier-non-accepte/ | format de fichier non accepté sur un site administratif | HEIC, DOCX, PNG, comment convertir en PDF ou JPG
- [x] fusionner-justificatifs-un-seul-pdf/ | mettre plusieurs justificatifs dans un seul PDF pour une démarche | quand c'est demandé, ordre des pages, outil fusionner
- [x] scanner-avis-imposition-plusieurs-pages/ | envoyer un avis d'imposition de plusieurs pages en un seul fichier | toutes les pages exigées, fusion, taille
- [x] photo-document-refusee-reflet/ | photo de document refusée : reflet, ombre, coins coupés | règles de lisibilité, astuces au téléphone
- [x] erreur-televersement-document/ | erreur au téléversement d'un document en ligne | causes fréquentes (taille, nom, format, connexion), ce qu'il faut vérifier
# Règle : uniquement des informations lues sur les sites officiels (caf.fr, ants.gouv.fr, service-public.fr, impots.gouv.fr, francetravail.fr, ameli.fr, mdphenligne.cnsa.fr, demarches-simplifiees.fr, etudiant.gouv.fr, urssaf.fr, msa.fr, lassuranceretraite.fr, maprimerenov.gouv.fr)

- [x] justificatif-de-domicile/ | quel justificatif de domicile accepté pour une démarche | factures, ancienneté demandée, hébergé chez un tiers (lien vers le modèle d'attestation d'hébergement)
# LOGEMENT ET DIAGNOSTICS (6 déc 2026, demande de Jeremy : contenus de PDF Démarches qui renvoient vers Diagnostic Logement, https://diagnostic-logement.fr). Les « modèle » se créent avec new_modele.py et passent le vendredi (jour des modèles) ; les autres sont des guides du lundi au jeudi, un seul par jour. Chaque page met 1 lien utile vers Diagnostic Logement (outil DPE par adresse, page « Puis-je louer mon logement ? », devis gratuits) et 1 vers le modèle ou le guide lié de PDF Démarches. Règles officielles seulement (service-public.gouv.fr, ecologie.gouv.fr, anil.org, legifrance).
- [x] modèle : demande-diagnostics-bailleur/ | lettre pour demander au propriétaire le DPE et les diagnostics du bail | dossier de diagnostic technique obligatoire, délai, suite si refus
- [x] modèle : contestation-dpe-diagnostiqueur/ | lettre pour contester un DPE erroné auprès du diagnostiqueur | « contester dpe » 90/mois, « dpe erroné achat immobilier » 90/mois ; DPE opposable depuis 2021, assurance du diagnostiqueur, contre-expertise, conciliateur
- [x] modèle : refus-augmentation-loyer-dpe-f-g/ | lettre au propriétaire pour refuser une hausse de loyer dans un logement classé F ou G | gel des loyers des passoires depuis 2022, révision annuelle et renouvellement
- [x] logement-passoire-thermique-droits-locataire/ | Locataire d'une passoire thermique (DPE F ou G) : quels sont vos droits ? | « passoire thermique locataire » 70/mois ; interdiction de location (G depuis 2025, F en 2028), décence, demande de travaux (modèle demande-travaux-proprietaire), gel du loyer, ADIL
- [x] diagnostics-vente-documents-notaire/ | Vendre son logement : les documents et diagnostics à donner au notaire | dossier de diagnostic technique, copropriété, délais, lien vers le test des diagnostics de Diagnostic Logement

# PRIORITÉ (règle du 29 nov 2026, plan de Jeremy) : ces sujets passent avant tous les autres, dans l'ordre. Chaque guide relie son outil, sa page d'organisme et un modèle ou un calculateur utile, dans un encart <div class="box liens-utiles"> comme les pages existantes.
# PAGES SAISONNIÈRES (règle du 1er déc 2026, Jeremy) : pages pratiques liées à un moment de l'année, mises à jour chaque année à la MÊME adresse (slug sans année, année dans le titre). Elles passent en tête, dans cet ordre, chacune à sa date : si la date indiquée sur une ligne n'est pas encore venue, saute-la et prends la ligne « - [ ] » suivante. Montants et dates uniquement lus sur caf.fr, service-public.fr, impots.gouv.fr ou legifrance ; si une date n'est pas encore officielle, dis-le et donne la date habituelle de façon prudente. Chaque page relie l'outil ou le modèle utile.
- [x] prime-de-noel/ | Prime de Noël 2026 : date de versement, montant, qui y a droit | RSA, ASS, AER, montants officiels selon la composition du foyer, date de versement CAF et France Travail, aucune démarche à faire, que faire si elle n'arrive pas (lien modèle de courrier CAF) ; À PUBLIER EN PREMIER (2 décembre 2026)
- [x] dates-versement-caf/ | Dates de versement CAF 2027 : RSA, APL, prime d'activité, allocations familiales | calendrier mois par mois lu sur caf.fr (ou date habituelle si non publiée), pourquoi un versement peut arriver en retard, lien Comprendre un courrier ; à publier début décembre 2026
- [x] dates-paiement-france-travail/ | Dates de paiement France Travail (publié le 3 déc 2026 à la demande de Jeremy ; ajouter le calendrier 2027 dès sa publication sur francetravail.fr)
- [x] calendrier-paiement-retraite/ | Calendrier de paiement des retraites 2027 (publié le 3 déc 2026 ; ajouter les dates Agirc-Arrco, MSA et fonction publique dès leur publication)
- [x] treve-hivernale/ | Trêve hivernale 2026-2027 (publié le 3 déc 2026 ; mettre à jour les dates chaque année en octobre)
- [ ] ce-qui-change-1er-janvier/ | Ce qui change au 1er janvier 2027 pour les aides et les démarches | seulement des changements officiels déjà publiés (service-public.fr, actualités du 1er janvier), sinon ne pas publier ; à publier entre le 22 et le 31 décembre 2026
- [ ] calendrier-declaration-impots/ | Déclaration d'impôts 2027 : le calendrier et les dates limites par département | dates lues sur impots.gouv.fr dès leur publication (en général en avril) ; NE PAS publier avant que les dates officielles soient sorties
- [ ] allocation-rentree-scolaire/ | Allocation de rentrée scolaire 2027 : montant, date, conditions | montants et plafonds officiels de l'année (publiés en général au printemps ou en été) ; à publier en juillet 2027
# SÉRIE « CRÉER SON COMPTE » (3 déc 2026, demande de Jeremy) : passe avant tous les autres sujets de PRIORITÉ (seules les pages saisonnières dont la date est venue passent avant), dans l'ordre, 1 par jour du lundi au jeudi (le vendredi reste un modèle de courrier). Chaque guide : étapes réelles lues sur le site officiel le jour même avec « Vérifié le <date> », ce qu'il faut avoir sous la main (numéros, courrier, FranceConnect), les blocages fréquents (code non reçu, mot de passe oublié, compte bloqué, numéro introuvable) et quoi faire, FAQ 3. Encart vers Mon dossier (le dossier guidé de l'organisme quand il existe : /mon-dossier/?g=apl, ?g=mdph, ?g=identite, ?g=france-travail, ?g=retraite, ?g=logement-social), vers la page de l'organisme et vers « Comprendre un courrier ». Jamais de capture d'écran inventée.
- [ ] creer-compte-caf/ | comment créer son compte CAF (Mon Compte sur caf.fr et appli Caf - Mon Compte) | avec ou sans numéro allocataire, première demande d'aide sans numéro, FranceConnect, code confidentiel ou mot de passe oublié ; lien Mon dossier ?g=apl
- [ ] creer-compte-mdph-en-ligne/ | comment faire sa demande MDPH en ligne et créer son compte | service en ligne de la CNSA (mdphenligne.cnsa.fr), départements raccordés ou non, FranceConnect, sinon dossier papier ; lien Mon dossier ?g=mdph et Vieillir chez soi si pertinent
- [ ] creer-compte-ameli/ | comment créer son compte ameli | numéro de sécurité sociale, code provisoire, FranceConnect, appli ameli, compte d'un enfant ou d'un proche
- [ ] creer-espace-france-travail/ | comment créer son espace personnel France Travail | inscription comme demandeur d'emploi, identifiant, mot de passe oublié, appli ; lien Mon dossier ?g=france-travail et créateur de CV
- [ ] franceconnect-comment-ca-marche/ | FranceConnect : comment ça marche et quel compte choisir | comptes possibles (impots.gouv, ameli, L'Identité Numérique La Poste, France Identité, MSA...), FranceConnect+, erreurs fréquentes ; renvoie vers chaque guide « créer son compte »
- [ ] creer-espace-particulier-impots/ | comment créer son espace particulier sur impots.gouv | numéro fiscal, numéro d'accès en ligne, revenu fiscal de référence, première déclaration sans numéro fiscal
- [ ] creer-compte-ants/ | comment créer un compte ANTS | via FranceConnect ou compte ANTS, pour carte grise, permis, carte d'identité ; lien Mon dossier ?g=identite et ?g=carte-grise
- [ ] creer-compte-retraite/ | comment créer son compte retraite | info-retraite.fr et lassuranceretraite.fr, relevé de carrière, demande en ligne ; lien Mon dossier ?g=retraite
- [ ] creer-compte-msa/ | comment créer son compte MSA | numéro de sécurité sociale, mot de passe par courrier ou en ligne, FranceConnect
- [ ] creer-compte-demande-logement-social/ | comment créer son compte pour une demande de logement social | demande-logement-social.gouv.fr, numéro unique, renouvellement ; lien Mon dossier ?g=logement-social
- [ ] limites-taille-fichier-par-organisme/ | taille maximum des fichiers selon l'organisme (CAF, ANTS, MDPH, France Travail, impots.gouv, ameli, MSA, URSSAF, ANEF) | un grand tableau organisme par organisme (taille, formats, lien officiel), lu sur chaque site officiel ; liens vers les guides taille-max-fichier-* et vers l'outil de compression ; remplace les pages par taille (100 Ko, 200 Ko...) qui restent en noindex
- [ ] attestation-employeur-france-travail/ | attestation employeur pour France Travail : comment l'obtenir et l'envoyer | délai, obligation de l'employeur, que faire s'il ne la donne pas (lien vers le modèle demande-documents-fin-contrat), envoi dans l'espace France Travail
- [ ] indemnite-rupture-conventionnelle/ | comment est calculée l'indemnité de rupture conventionnelle | minimum légal (1/4 de mois par année jusqu'à 10 ans, 1/3 au-delà, sur service-public.fr), salaire de référence, exemples chiffrés, homologation, lien France Travail
- [ ] conges-payes-calcul/ | comment calculer ses congés payés | 2,5 jours ouvrables par mois, ouvrables et ouvrés, période de référence, congés pendant un arrêt maladie (règles en vigueur lues sur service-public.fr)
- [ ] lettre-recommandee-en-ligne/ | comment envoyer une lettre recommandée en ligne | La Poste en ligne, valeur juridique, accusé de réception, quand c'est utile (résiliation, préavis, recours) ; liens vers les modèles concernés
- [ ] allocation-chomage-montant/ | comment est calculée l'allocation chômage (ARE) | salaire journalier de référence, les deux formules, durée, dégressivité, lien vers le simulateur officiel de France Travail ; jamais un montant inventé

- [ ] justificatifs-caf-changement-de-situation/ | quels justificatifs envoyer à la CAF en cas de changement de situation | séparation, naissance, déménagement, perte d'emploi ; comment les envoyer depuis Mon Compte
- [x] photo-identite-ants/ | photo d'identité acceptée par l'ANTS | photo numérique avec code e-photo, cabines agréées, ce qui est refusé
- [x] pieces-dossier-mdph/ | quelles pièces fournir pour un dossier MDPH | formulaire, certificat médical et sa durée de validité, justificatifs, dépôt en ligne
- [x] envoyer-document-france-travail/ | comment envoyer un document à France Travail | espace personnel, application, formats et taille
- [x] documents-carte-grise/ | quels documents pour une carte grise sur l'ANTS | achat d'occasion, justificatif de domicile, contrôle technique, formats
- [x] combien-de-temps-garder-papiers/ | combien de temps garder ses papiers administratifs | impôts, CAF, salaires, factures, santé ; durées officielles
- [x] pieces-demande-logement-social/ | quelles pièces pour une demande de logement social | pièces obligatoires, renouvellement, dépôt en ligne
- [ ] documents-maprimerenov/ | quels documents pour un dossier MaPrimeRénov' | devis, avis d'imposition, factures, formats acceptés
- [ ] documents-titre-de-sejour-anef/ | quels documents pour un titre de séjour sur l'ANEF | pièces courantes, photos, traduction, taille des fichiers
- [ ] pieces-dossier-social-etudiant/ | quelles pièces pour le Dossier social étudiant | avis fiscal des parents, calendrier, envoi des justificatifs
- [ ] justificatifs-prime-activite/ | quels justificatifs pour la prime d'activité | déclaration trimestrielle, ressources, contrôles CAF
- [ ] documents-demande-apl/ | quels documents pour une demande d'APL | bail, attestation de loyer, ressources, étudiants
- [ ] envoyer-document-ameli/ | comment envoyer un document sur ameli | messagerie du compte, formats, pièces fréquentes
- [ ] pieces-demande-retraite/ | quelles pièces pour une demande de retraite en ligne | justificatifs, carrière, délais conseillés
- [ ] avis-imposition-pdf/ | comment télécharger son avis d'imposition en PDF | espace particulier, avis de situation déclarative, envoi à un organisme
- [ ] attestation-droits-securite-sociale/ | comment télécharger son attestation de droits à l'Assurance maladie | ameli, application, usage
- [ ] rib-pdf/ | comment obtenir son RIB en PDF | banque en ligne, application, ce que demandent les organismes
- [ ] signer-document-administratif/ | signer un document administratif sans imprimante | signature manuscrite scannée, quand une signature électronique est acceptée
- [ ] document-flou-refuse/ | pourquoi un document est refusé car illisible | luminosité, cadrage, résolution, conseils de scan au téléphone
- [ ] pdf-protege-mot-de-passe/ | PDF protégé par mot de passe refusé par un site administratif | relevés bancaires, comment obtenir une version sans protection
- [ ] justificatifs-urssaf-auto-entrepreneur/ | quels justificatifs pour créer sa micro-entreprise | pièce d'identité, justificatif de domicile, guichet unique
- [ ] documents-msa/ | comment envoyer un document à la MSA | espace privé, formats, démarches courantes
- [ ] justificatifs-bourse-crous/ | quels justificatifs pour une bourse du CROUS | avis fiscal, situations particulières, envoi
- [ ] nom-de-fichier-pour-depot/ | comment nommer ses fichiers pour une démarche en ligne | caractères refusés, longueur, ordre des pièces (lien vers le guide existant sur les noms refusés)


# MODÈLES (le vendredi, à la place d'un guide, règle du 29 nov 2026) : un nouveau modèle de courrier par semaine, avec new_modele.py et forms.js, sur le modèle des pages modeles/ existantes. Texte juridique lu sur service-public.fr. Le courrier rédigé par l'IA est proposé comme sur les autres modèles.
- [x] mise-en-demeure-paiement/ | modèle de mise en demeure de payer | particulier à particulier ou à une entreprise, délai, suite possible (conciliateur, injonction de payer)
- [ ] demande-attestation-employeur/ | lettre pour réclamer son attestation employeur | rappel de l'obligation, délai, copie à France Travail si besoin
- [ ] contestation-facture/ | modèle de lettre pour contester une facture | énergie, téléphone, artisan ; médiateur ensuite
- [ ] lettre-voisin-bruit/ | lettre à un voisin pour du bruit | ton amiable d'abord, puis conciliateur ; ce que dit la loi
- [ ] recours-france-travail/ | modèle de recours auprès de France Travail | contester une décision, médiateur régional, délai
- [ ] demande-remboursement-trop-percu/ | lettre pour demander un remboursement | trop-perçu, prélèvement en double, produit non livré
- [ ] signalement-logement-indecent/ | lettre au propriétaire pour un logement indécent | critères de décence, demande de travaux, CAF et ADIL
