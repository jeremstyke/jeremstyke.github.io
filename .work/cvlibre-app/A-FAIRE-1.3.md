# CVLibre iOS : prévu pour la version 1.3 (noté le 16 déc 2026)

(16 déc, 22 h 50 : les 4 points sont faits et le build 1.3.0 est lancé. Les offres d'emploi Careerjet sont prévues pour la 1.4.)

- (Retiré le 17 déc à la demande de Jeremy) Joli bouton « Suivez CVLibre sur LinkedIn » (https://www.linkedin.com/company/cvlibre/), demandé par Jeremy.
- Pas de pub plein écran la toute première fois qu'on ouvre Mes candidatures ou la Lettre (validé par Jeremy le 16 déc).
- Vrai mode iPad (validé par Jeremy le 16 déc) : appli installable sur iPad, mise en page adaptée au grand écran, captures iPad à remettre dans App Store Connect.
- Mode sombre : fait le 16 déc puis retiré le 17 déc à la demande de Jeremy (l'appli reste en clair ; le code est prêt si on veut le remettre).
- À discuter plus tard : « sans pub pendant 24 h » contre une vidéo ; un 2e interstitiel après le téléchargement du PDF (seulement si les avis sont bons).

## Prochain build (après la 1.3), demandé par Jeremy le 17 déc
- Stats de l'appli dans les mêmes stats que le site (fonction track de Supabase CVLibre) : vues d'écran, CV commencé, PDF, Word, lettre, candidature ajoutée, avec ref « app_ios » et appareil « iphone » ou « ipad ». Visiteurs uniques du jour comptés côté serveur (empreinte qui change chaque jour, déjà en place depuis le 17 déc). Rien sur le contenu du CV.
- App Store Connect, confidentialité : ajouter « Interaction avec le produit » pour l'usage « Analyse », non lié à l'identité, sans suivi.
