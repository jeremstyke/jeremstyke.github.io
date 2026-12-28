# CVLibre iOS : prévu pour la version 1.3 (noté le 16 déc 2026)

(16 déc, 22 h 50 : les 4 points sont faits et le build 1.3.0 est lancé. Les offres d'emploi Careerjet sont prévues pour la 1.4.)

- (Retiré le 17 déc à la demande de Jeremy) Joli bouton « Suivez CVLibre sur LinkedIn » (https://www.linkedin.com/company/cvlibre/), demandé par Jeremy.
- (Annulé le 17 déc à la demande de Jeremy : la pub plein écran reste possible dès la première ouverture, comme dans la 1.2.)
- Vrai mode iPad (validé par Jeremy le 16 déc) : appli installable sur iPad, mise en page adaptée au grand écran, captures iPad à remettre dans App Store Connect.
- Mode sombre : fait le 16 déc puis retiré le 17 déc à la demande de Jeremy (l'appli reste en clair ; le code est prêt si on veut le remettre).
- À discuter plus tard : « sans pub pendant 24 h » contre une vidéo ; un 2e interstitiel après le téléchargement du PDF (seulement si les avis sont bons).

## Prochain build (après la 1.3), demandé par Jeremy le 17 déc
- Stats de l'appli dans les mêmes stats que le site (fonction track de Supabase CVLibre) : vues d'écran, CV commencé, PDF, Word, lettre, candidature ajoutée, avec ref « app_ios » et appareil « iphone » ou « ipad ». Visiteurs uniques du jour comptés côté serveur (empreinte qui change chaque jour, déjà en place depuis le 17 déc). Rien sur le contenu du CV.
- App Store Connect, confidentialité : ajouter « Interaction avec le produit » pour l'usage « Analyse », non lié à l'identité, sans suivi.

## Ajouté à la 1.3.0 le 17 déc 2026 (Jeremy)
- Offres d'emploi dans l'appli (écran « Offres d'emploi » sur l'accueil, mêmes offres que le site, « J'ai postulé » ajoute à Mes candidatures).
- Pub plein écran possible dès la première ouverture, comme dans la 1.2.
- Stats de l'appli : app_open, cv_start (nombre de CV), lettre_start, pdf, word, lettre_pdf, lettre_word, candidature, offre_recherche, offre_clic, offre_postule ; ref app_ios, appareil iphone ou ipad.
- À faire par Jeremy avant l'envoi à Apple : confidentialité App Store Connect, ajouter « Interaction avec le produit » pour « Analyse », non lié à l'identité, sans suivi.
- 17 déc, 18h55 : pavé pub 300 x 250 toutes les 5 offres d'emploi.
- 17 déc, 18h35 : « 📍 Autour de moi » dans les offres (expo-location, seulement quand on touche le bouton) et offres ouvertes dans le navigateur intégré (expo-web-browser). À faire par Jeremy : confidentialité App Store Connect, ajouter « Localisation approximative » pour « Fonctionnalités de l'app », non liée à l'identité, sans suivi.

## 1.4 : achat « Sans pub » (décision de Jeremy, 17 déc 2026 20h35)
- Achat intégré Apple non consommable, ID produit com.cvlibre.app.sanspub, 0,99 € pour commencer (décision de Jeremy, 17 déc 2026 20h35 : « on testera à 0,99 »), à faire plus tard, pas maintenant.
- Une fois acheté : plus aucune pub (bannières, pavés, interstitiel). Bouton « Restaurer mes achats » obligatoire.
- Le CV reste 100 % gratuit : on vend seulement la suppression de la pub, rien d'autre n'est payant.
- Côté Jeremy avant le code : accord Apps payantes + banque + fiscalité, puis créer l'achat dans App Store Connect.

## Prochain build (1.4) : appli en anglais (17 déc 2026, Jeremy)
- Appli bilingue : anglais si l'iPhone est en anglais, sinon français (i18n de tous les textes).
- Fiche App Store en anglais (US/UK) : nom, sous-titre, description, mots-clés, captures en anglais.
- IA : envoyer lang "en" + cc "US" à srv/ai.tsx comme le site /en/.
- Stats : compter la langue de l'appli dans chaque événement.
- Avec l'achat Sans pub à 0,99 € si on le fait dans la même version.

## 1.4.0 lancée le 18 déc 2026 (1h55) : appli bilingue
- Français si l'iPhone est en français, anglais pour toutes les autres langues (src/lib/i18n.ts, expo-localization, supportedLocales fr et en, textes des autorisations traduits dans locales/).
- En anglais : CV et lettre au format Letter, titres du CV en anglais, lettre à l'américaine (Dear Hiring Manager), dates MM/JJ/AAAA, offres d'emploi des États-Unis (lang en, cc US) avec « Near me » (BigDataCloud), IA en anglais, code de connexion envoyé en anglais.
- Stats : en anglais, les écrans sont comptés sous /en/... (ref app_ios), pour les voir à part dans le bilan.
- Reste à faire par Jeremy : fiche App Store en anglais (U.S.) et captures en anglais.


## À la prochaine mise à jour (demande de Jeremy, 28 déc 2026)
Tous les liens légaux de l'appli vont vers le site Jeremstyke Apps (une fois publié) :
- confidentialité : https://jeremstyke.github.io/apps/cvlibre/privacy/ (version anglaise : /apps/en/cvlibre/privacy/)
- conditions : https://jeremstyke.github.io/apps/cvlibre/terms/
- assistance : https://jeremstyke.github.io/apps/cvlibre/support/
- présentation : https://jeremstyke.github.io/apps/cvlibre/
Choisir la version fr ou en selon la langue de l'appli.
Aujourd'hui il n'y a pas de lien confidentialité dans l'appli (seulement le mail contact@cvlibre.com) : ajouter « Confidentialité », « Conditions » et « Assistance » dans Mon compte.
Changer aussi l'URL de confidentialité (appInfoLocalizations.privacyPolicyUrl) et l'URL d'assistance (appStoreVersionLocalizations.supportUrl, sur la nouvelle version) par l'API App Store Connect (secrets ASC_KEY_P8 et ASC_KEY_ID, workflow GitHub), pour chaque langue de la fiche. Jeremy n'a rien à faire à la main (demande du 28 déc 2026).
