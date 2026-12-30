# PROCHAINE MISE À JOUR (demande de Jeremy, 30 déc 2026) : LE LUI RAPPELER AVANT DE PRÉPARER LA VERSION
- DÉCIDÉ (30 déc 2026, 3h40) : fiche App Store ET mini-site jdjweb.app/qrcodepanda/ dans les 6 langues de l'appli (FR, EN, ES, DE, IT, PT).
- DÉCIDÉ : QR codes dynamiques dans l'appli, GRATUITS (lien modifiable après impression) ; pour voir les stats (scans) d'un QR code, il faut regarder une vidéo récompensée AdMob. Repartir du code retiré le 13 déc (historique git : src/app/(onglets)/modifiables.tsx, src/app/dyn/, src/lib/dyn.ts). Ensuite, faire pointer vers l'appli les passages des guides du mini-site qui en parlent (comparatifs QR Code Generator et QR Code Monkey, Canva, QR code qui ne marche plus).
- Proposé, à confirmer : compteur anonyme (ouvertures, QR créés, scans) pour la page des stats, avec la fiche confidentialité « Interaction avec le produit ».
- Avant d'envoyer : tools/asc/liens_jdjweb.py.

# QR Code Panda (13 déc 2026, 19h40)

Décision de Jeremy : appli entièrement gratuite, sans pub, SANS compte et SANS QR codes modifiables (statiques seulement).
Les QR codes modifiables restent sur le site qrcodegratuit.org. Plus tard, ils pourront revenir dans l'appli comme option payante
(le code est dans l'historique git : src/app/(onglets)/modifiables.tsx, src/app/dyn/, src/lib/dyn.ts).
- App Store Connect > Confidentialité : aucune donnée collectée (tout reste sur le téléphone).

22 déc 2026 : relance en français et anglais. L'ancienne fiche (6846724620, bundle fr.qrcodegratuit.panda) a été supprimée le 16 déc. Nouvel identifiant com.qrcodepanda.app, version 1.0.0. Lien vers le site retiré (qrcodegratuit.org fermé), pages de confidentialité de l'appli refaites (FR /confidentialite/, EN /en/privacy/).
Nouvelle fiche créée : 6850423748 (langue principale anglais).

22 déc 2026 (Jeremy) : une fois l'appli validée par Apple, ajouter la pub AdMob. À faire en même temps : créer l'appli et les blocs dans AdMob, message de consentement, ATT, app-ads.txt, classement par âge Publicité = oui, et refaire la confidentialité App Store (la pub collecte des données : identifiants, données d'usage).

23 déc 2026 (1h29) : appli validée par Apple (https://apps.apple.com/app/id6850423748). AdMob :
- ID appli : ca-app-pub-8638687738606649~7842062346
- Bannière : ca-app-pub-8638687738606649/3929728334
- Interstitiel : ca-app-pub-8638687738606649/3738156646


## À la prochaine mise à jour (demande de Jeremy, 28 déc 2026)
Tous les liens légaux de l'appli vont vers le site Jeremstyke Apps (une fois publié) :
- confidentialité : https://jeremstyke.github.io/apps/qrcodepanda/privacy/ (version anglaise : /apps/en/qrcodepanda/privacy/)
- conditions : https://jeremstyke.github.io/apps/qrcodepanda/terms/
- assistance : https://jeremstyke.github.io/apps/qrcodepanda/support/
- présentation : https://jeremstyke.github.io/apps/qrcodepanda/
Choisir la version fr ou en selon la langue de l'appli.
Remplacer les liens qrcodegratuit.org/confidentialite/ et /en/privacy/ (src/app/(onglets)/codes.tsx) ; ajouter « Conditions » et « Assistance ».
Changer aussi l'URL de confidentialité (appInfoLocalizations.privacyPolicyUrl) et l'URL d'assistance (appStoreVersionLocalizations.supportUrl, sur la nouvelle version) par l'API App Store Connect (secrets ASC_KEY_P8 et ASC_KEY_ID, workflow GitHub), pour chaque langue de la fiche. Jeremy n'a rien à faire à la main (demande du 28 déc 2026).
