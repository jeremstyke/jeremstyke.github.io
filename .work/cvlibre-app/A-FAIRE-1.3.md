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
