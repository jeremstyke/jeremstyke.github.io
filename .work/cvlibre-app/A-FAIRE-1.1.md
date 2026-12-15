# CVLibre iOS 1.1 (après validation de la 1.0)

- Pubs AdMob : bannière, interstitiel, native (IDs dans la conversation du 12 déc 2026) + consentement UMP et ATT.
- Firebase (Google Analytics pour Firebase) : attendre le fichier GoogleService-Info.plist de Jeremy (bundle com.cvlibre.app).
- Bug : supprimer le compte efface les lettres du téléphone. Garder toutes les lettres en local (comme le CV) pour que la suppression du compte n'efface que la copie en ligne.
- Pro dans la même mise à jour (décision du 12 déc 2026) : achat unique 2,99 €, sans pub, 8 modèles + 8 couleurs (ajouter 2 couleurs), 20 CV, lettres illimitées, 50 IA/jour, export Word, « Restaurer mes achats ». Limites gratuites : 1 CV, 3 lettres, 4 modèles, 4 couleurs, 5 IA/jour.
- Avant soumission (Jeremy) : contrat Applications payantes signé, achat Pro créé dans App Store Connect, statut DSA commerçant (adresse et téléphone publics, domiciliation conseillée).
- Compte de démo pour Apple : demo@cvlibre.com, code 620549 (dans la fonction cvlibre-code). Mettre aussi l'achat Pro dans les Notes de vérification.
- Site : vrais liens App Store avec liens de campagne (pt + ct par page) et comptage des clics.

## Fait le 13 déc 2026 (build 1.1.0 sur TestFlight)
- Achat unique CVLibre+ (com.cvlibre.app.pro, non consommable, 2,99 €) avec écran Pro et Restaurer mes achats.
- 8 modèles et 8 couleurs (Violet et Brique ajoutés) ; 4 modèles et 4 couleurs gratuits, les autres avec un cadenas qui ouvre l'écran Pro.
- Lettres gardées sur le téléphone (src/lib/lettres.ts) : liste locale, copie en ligne liée par rid, suppression du compte = seuls les rid sont oubliés ; lettres du compte rapatriées à la connexion ; 3 lettres en gratuit, illimité avec CVLibre+.
- Plusieurs CV (src/lib/carnet.ts, carnetCV) : 1 en gratuit, 20 avec CVLibre+ ; un nouveau CV reprend modèle, couleur, photo et coordonnées. Serveur : fonction cvlibre-plus (vérifie le JWS Apple, table cv_apple, cv_pass jusqu'en 2099 = 20 CV en ligne).
- IA : 10 par jour sans CVLibre+ (limite par IP du serveur, comme le site) ; avec CVLibre+ et un compte connecté, 50 par jour (l'appli envoie le jeton de session, le serveur lit cv_pass via my_cv_pass). Code serveur de cvlibre-plus : .work/cvlibre-serveur/.
- Export Word (src/lib/word.ts, bibliothèque docx) du CV (Aperçu) et de la lettre, réservé à CVLibre+ (bouton Word 🔒 qui ouvre l'écran CVLibre+).
- Pubs AdMob (src/lib/pubs.tsx, react-native-google-mobile-ads 17) : consentement UMP puis ATT puis initialisation ; bannière en bas de l'accueil ; interstitiel après un PDF (1 par session) ; « Mes choix sur la publicité » dans Mon compte ; rien avec CVLibre+.
## Reste pour la 1.1
- Firebase : abandonné (décision de Jeremy, 13 déc 2026). Origine des installations : liens de campagne App Store (pt, ct) sur le site + App Store Connect > Analytics.
- Jeremy, avant soumission : AdMob > Confidentialité et messages : créer le message RGPD (UMP) et le message d'explication IDFA pour l'appli iOS ; App Store Connect > Confidentialité de l'app : déclarer les données publicitaires (identifiant de l'appareil, données d'usage, utilisées pour le suivi) ; ne jamais cliquer sur ses propres pubs.

## Changement du 13 déc 2026 au soir (Jeremy) : plus d'achat, tout en pub
- CVLibre+ (achat 2,99 €) retiré de l'appli (expo-iap désinstallé, écran pro supprimé, lib/pro.tsx réduit à un reste inutilisé).
- Tout gratuit : 20 CV (cvs_limit passé à 20 pour tout le monde côté serveur), lettres illimitées, IA 10 par jour.
- Pubs : bannière accueil, interstitiel après un PDF, vidéo récompensée (src/lib/premium.ts) : une vidéo par modèle ou couleur premium, débloqué pour toujours, et avant chaque export Word.
- À faire : ID du bloc « Avec récompense » de Jeremy dans src/lib/pub.ts (recompense) ; tant qu'il est vide, tout se débloque sans vidéo.
- Jeremy peut supprimer l'achat com.cvlibre.app.pro dans App Store Connect (ou le laisser, jamais soumis). La fonction cvlibre-plus et la table cv_apple ne servent plus.

## Changement du 13 déc 2026, 19h32 (Jeremy) : plus aucune pub
- Appli entièrement gratuite, SANS pub : AdMob retiré (react-native-google-mobile-ads, expo-tracking-transparency, src/lib/pubs.tsx, premium.ts, pub.ts supprimés).
- Les 10 modèles, les 8 couleurs, 20 CV, lettres illimitées et l'export Word sont libres. IA : 10 par jour (limite du serveur).
- Plus rien à faire dans AdMob ni de consentement. App Store Connect > Confidentialité : pas de données publicitaires.

## Changement du 13 déc 2026, 19h45 (Jeremy) : plus de compte
- Plus de connexion ni de synchronisation : tout reste sur le téléphone (src/lib/compte.ts et sync.ts supprimés, Supabase retiré de l'appli).
- Limites : 10 CV et 10 lettres (CV_MAX, LETTRES_MAX dans src/lib/lettres.ts). IA : 10 par jour (serveur).
- Plan : retirer la 1.0 de la vérification et soumettre directement cette version (plus besoin de compte de démo).
- App Store Connect > Confidentialité : seules données envoyées = texte ou fichier envoyé à l'IA quand la personne l'utilise (non lié, non conservé).

## 13 déc 2026, 20h : retour à 4 modèles et 4 couleurs
L'éditeur ne montre plus que Classique, Moderne, Sobre, Chronologie et Bleu, Vert, Ardoise, Noir (les autres restent dans le code).

## Changement du 15 déc 2026, 15h25 (Jeremy) : le compte revient (1.1.2)
- Compte facultatif remis (revert du 13 déc) : connexion par code à 6 chiffres reçu par e-mail, synchro automatique avec cvlibre.com (tables cvs et letters), suppression du compte dans l'appli.
- Limites : 20 CV, lettres illimitées (comme le site). IA : 10 par jour.
- App Review : compte de démo demo@cvlibre.com, code 620549 (fonction cvlibre-code), à mettre dans les informations de vérification.
- App Store Connect > Confidentialité : ajouter l'adresse e-mail (liée à l'utilisateur, fonctionnalité de l'appli) et le contenu utilisateur (CV, lettres) pour ceux qui se connectent.

## 15 déc 2026, 15h50 (Jeremy) : CVLibre+ revient, 4,99 € à vie (1.1.2)
- Achat intégré non consommable com.cvlibre.app.pro (expo-iap), écran CVLibre+ (src/app/pro.tsx), Restaurer mes achats.
- Gratuit : 4 modèles, 4 couleurs, 1 CV, 3 lettres, IA 10 par jour. CVLibre+ : 17 modèles (13 premium dont 7 ajoutés le 15 déc : duo, aurore, diagonale, affiche, geometrie, sombre, vertical), 8 couleurs, CV et lettres illimités (100 CV), IA sans limite (200 par jour côté serveur, avec un compte), export Word.
- Achat reconnu par le compte (fonction cvlibre-plus, cv_pass jusqu'en 2099) : CVLibre+ marche aussi sur cvlibre.com, et l'achat Stripe du site marche dans l'appli une fois connecté (src/lib/pro.tsx lit my_cv_pass quand le compte est connecté).
- Base : cvs_limit 1 / 100, letters_limit 3 / 1000 selon cv_plus_actif().
- Jeremy : prix de com.cvlibre.app.pro à 4,99 € dans App Store Connect, l'ajouter à la version 1.1.2, contrat Apps payantes actif.
