# Appli iPhone Jetbox Mail (anglais)

Commencée le 14 déc 2026. Gratuite, sans compte, sans pub, anglais seulement.

- Même serveur que le bot @JetboxMailBot (fonction Supabase tmail) : /box, /msg, /att, /del.
- Adresse au hasard en @jetboxmail.com, gardée sur le téléphone ; nom au choix (refusé s'il est réservé par un compte).
- Boîte rafraîchie toutes les 5 secondes, bouton « Copy code » quand un code de vérification est trouvé.
- Pièces jointes ouvertes avec le partage iOS. Mails gardés 10 jours.
- Pas de notifications pour l'instant (à faire plus tard avec expo-notifications et le serveur).

Reste à faire :
- Créer l'appli dans App Store Connect (bundle com.jetboxmail.app) : fait le 14 déc 2026, identifiant Apple 6847031185 (dans eas.json).

21 déc 2026 : l'ancienne fiche (6847031185, bundle com.jetboxmail.app) a été supprimée le 16 déc et Apple ne permet pas de réutiliser son identifiant. Nouvel identifiant enregistré par l'API : com.jetboxmail.mail. Version remise à 1.0.0. Jeremy doit créer la nouvelle fiche dans App Store Connect, puis mettre son identifiant Apple dans eas.json (ascAppId). Nouvelle fiche créée : 6850404964.

22 déc 2026 (Jeremy) : une fois l'appli validée par Apple, ajouter la pub AdMob. À faire en même temps : créer l'appli et les blocs dans AdMob, message de consentement, ATT, app-ads.txt, classement par âge Publicité = oui, et refaire la confidentialité App Store (la pub collecte des données : identifiants, données d'usage).

27 déc 2026 (Jeremy) : pub ajoutée avant la validation (1.0 retirée de la vérification par Jeremy). AdMob :
- ID appli : ca-app-pub-8638687738606649~6943941895
- Bannière (fixe en bas) : ca-app-pub-8638687738606649/1614071083
- Ouverture (au lancement et au retour après 30 s, 4 min entre deux) : ca-app-pub-8638687738606649/3102888906
- app-ads.txt mis sur jetboxmail.com, confidentialité mise à jour (jetboxmail.com/privacy).


## À la prochaine mise à jour (demande de Jeremy, 28 déc 2026)
Tous les liens légaux de l'appli vont vers le site Jeremstyke Apps (une fois publié) :
- confidentialité : https://jeremstyke.github.io/apps/jetboxmail/privacy/ (version anglaise : /apps/en/jetboxmail/privacy/)
- conditions : https://jeremstyke.github.io/apps/jetboxmail/terms/
- assistance : https://jeremstyke.github.io/apps/jetboxmail/support/
- présentation : https://jeremstyke.github.io/apps/jetboxmail/
Choisir la version fr ou en selon la langue de l'appli.
Remplacer SITE + "/privacy" (src/app/about.tsx) ; ajouter « Conditions » et « Assistance ».
Changer aussi l'URL de confidentialité (appInfoLocalizations.privacyPolicyUrl) et l'URL d'assistance (appStoreVersionLocalizations.supportUrl, sur la nouvelle version) par l'API App Store Connect (secrets ASC_KEY_P8 et ASC_KEY_ID, workflow GitHub), pour chaque langue de la fiche. Jeremy n'a rien à faire à la main (demande du 28 déc 2026).

29 déc 2026 (Jeremy) : plus de Telegram ni d'extension Chrome dans l'appli ni sur la fiche. Liens légaux de l'appli et de la fiche passés sur jeremstyke.github.io/apps/en/jetboxmail/ (privacy, terms, support). 1.0 retirée de la vérification, nouveau build renvoyé (script tools/asc/jetbox_maj.py).
