# QR Code Panda : à faire avant la soumission (13 déc 2026)

Décision de Jeremy (13 déc 2026 au soir) : appli entièrement gratuite, financée par la pub, plus d'abonnement.
- QR codes modifiables gratuits (le serveur qrdyn ne demande plus d'abonnement, commit 681170e).
- Statistiques des QR codes modifiables visibles 24 h après une courte vidéo (src/lib/stats-debloquees.ts).
- Pubs (src/lib/pubs.tsx) : bannière en bas de l'accueil, interstitiel après un partage ou un enregistrement (1 par session), vidéo récompensée.

Jeremy :
1. AdMob : ajouter l'appli QR Code Panda (iOS) et créer 3 blocs (bannière, interstitiel, avec récompense). Mettre les IDs dans src/lib/pub.ts et l'ID d'appli dans app.json (plugin react-native-google-mobile-ads, iosAppId). Pour l'instant ce sont les IDs de TEST de Google.
2. AdMob > Confidentialité et messages : message RGPD et message IDFA pour l'appli.
3. App Store Connect : supprimer les abonnements et le groupe « QR Code Panda Pro ».
4. App Store Connect > Confidentialité de l'app : déclarer les données publicitaires.
