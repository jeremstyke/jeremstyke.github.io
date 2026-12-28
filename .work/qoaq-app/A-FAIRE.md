# Appli iPhone Qui offre à qui

Commencée le 13 déc 2026. Gratuite, sans compte, sans pub.

- Tirages : le tirage se fait sur le serveur du site (fonction Supabase qoaq), chaque participant reçoit un lien privé (WhatsApp, SMS, autre). Les tirages sont gardés sur le téléphone.
- Exclusions (dans les deux sens), budget, date, refaire le tirage sans retomber sur la même personne.
- Idées cadeaux IA (serveur cvlibre-ai, route qoaq-idees, 15 par jour).
- Ma liste de souhaits (wl_creer / wl_maj), lien de partage vers le site.

Reste à faire :
- Appli créée dans App Store Connect le 13 déc 2026 : identifiant Apple 6846871174 (dans eas.json).


## À la prochaine mise à jour (demande de Jeremy, 28 déc 2026)
Tous les liens légaux de l'appli vont vers le site Jeremstyke Apps (une fois publié) :
- confidentialité : https://jeremstyke.github.io/apps/quioffreaqui/privacy/ (version anglaise : /apps/en/quioffreaqui/privacy/)
- conditions : https://jeremstyke.github.io/apps/quioffreaqui/terms/
- assistance : https://jeremstyke.github.io/apps/quioffreaqui/support/
- présentation : https://jeremstyke.github.io/apps/quioffreaqui/
Choisir la version fr ou en selon la langue de l'appli.
Ajouter « Confidentialité », « Conditions » et « Assistance » (écran infos ou réglages).
Changer aussi l'URL de confidentialité (appInfoLocalizations.privacyPolicyUrl) et l'URL d'assistance (appStoreVersionLocalizations.supportUrl, sur la nouvelle version) par l'API App Store Connect (secrets ASC_KEY_P8 et ASC_KEY_ID, workflow GitHub), pour chaque langue de la fiche. Jeremy n'a rien à faire à la main (demande du 28 déc 2026).
