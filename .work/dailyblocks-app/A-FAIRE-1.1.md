# Daily Blocks 1.1 : succès Game Center (décision de Jeremy, 21 déc 2026, 1h44)

Pas dans la 1.0 : la 1.0 sort d'abord, les succès viennent dans la 1.1.

Liste proposée (à valider avec Jeremy au moment de faire la 1.1) :
1. Premier pas : finir sa première partie
2. Défi relevé : finir un défi du jour
3. Semaine parfaite : 7 jours de série
4. Mois parfait : 30 jours de série
5. Combo : effacer 3 lignes en un coup
6. 1 000 points en une partie Classique
7. 5 000 points en une partie Classique
8. Niveau 10
9. Niveau 25
10. Devin : trouver 10 mots
11. Collectionneur : trouver 10 images

À faire par Claude : textes FR et EN de chaque succès, images 1024 x 1024, code (GameKit reportAchievements dans modules/game-center, message {succes:id} depuis le jeu).
À faire par Jeremy : créer chaque succès dans App Store Connect (Game Center), puis les ajouter dans la partie Game Center de la version 1.1.

27 déc 2026 (Jeremy) : à corriger une fois la 1.1 validée : quand on utilise la bombe, l'écran rétrécit.
Pistes : la bulle d'aide (.aide:empty display:none) apparaît et pousse le plateau ; ou retour de la vidéo plein écran (bombe gagnée par la pub) qui change la taille de la WebView.

=== À faire pour la 1.2 (27 déc 2026, Jeremy), après validation de la 1.1 ===
- 10 niveaux en plus : chapitre 7 « Volcan » (niveaux 61 à 70). Déjà préparé dans /home/claude/bloc-du-jour/index.html (NBNIV=70, CHAP, AMB_CHAP, carte des niveaux) : relancer tools/gen.py avant le build.
- Bug : quand on utilise n'importe quel bonus (bombe et les autres, précision de Jeremy le 28 déc), l'écran rétrécit. Donc chercher ce que tous les bonus ont en commun (mode « viser une case », bandeau ou bulle d'aide, secousse sk3). Cause pas encore trouvée (piste .aide qui apparaît : passée en visibility:hidden, insuffisant ; regarder l'animation de secousse sk3 et la mise en page).
- Bug : le badge « COMBO x2 » reste affiché à l'écran, par-dessus la collection (capture du 27 déc, 23h15). Il reste aussi après une nouvelle partie (score 0, capture 23h16). Code : #serieCombo (index.html, ligne ~587), affiché tant que S.combo>=2, en position fixe : remettre à zéro à chaque nouvelle partie, le cacher quand une fenêtre est ouverte et le passer sous les fenêtres.
- Bug de mise en page (capture 23h16) : la pièce jaune verticale de 5 dépasse sur le plateau (les pièces doivent tenir dans leur case, réduites si besoin) ; le plateau remonte et laisse un grand vide en bas : le jeu doit occuper tout l'écran (plateau plus grand, pièces en bas). Sans doute lié au bug de la bombe (taille du plateau).
- Rappel : pas de bannière en bas (retirée le 22 déc), seulement interstitiel 1 partie sur 2 et vidéo récompensée.


## À la prochaine mise à jour (demande de Jeremy, 28 déc 2026)
Tous les liens légaux de l'appli vont vers le site Jeremstyke Apps (une fois publié) :
- confidentialité : https://jeremstyke.github.io/apps/dailyblocks/privacy/ (version anglaise : /apps/en/dailyblocks/privacy/)
- conditions : https://jeremstyke.github.io/apps/dailyblocks/terms/
- assistance : https://jeremstyke.github.io/apps/dailyblocks/support/
- présentation : https://jeremstyke.github.io/apps/dailyblocks/
Choisir la version fr ou en selon la langue de l'appli.
Lien des défis : remplacer jeremstyke.github.io/dailyblocks/d/ par jeremstyke.github.io/apps/dailyblocks/d/ (dans /home/claude/bloc-du-jour/index.html, puis gen.py) ; liens confidentialité, conditions et assistance vers /apps/.
Changer aussi l'URL de confidentialité (appInfoLocalizations.privacyPolicyUrl) et l'URL d'assistance (appStoreVersionLocalizations.supportUrl, sur la nouvelle version) par l'API App Store Connect (secrets ASC_KEY_P8 et ASC_KEY_ID, workflow GitHub), pour chaque langue de la fiche. Jeremy n'a rien à faire à la main (demande du 28 déc 2026).

## Mise à jour du 29 déc 2026 (Jeremy : mini-site Daily Blocks sur JDJWeb)
Le site de l'appli est maintenant https://jdjweb.app/dailyblocks/ (FR) et https://jdjweb.app/dailyblocks/en/ (EN). Ça remplace les liens /apps/ ci-dessus :
- confidentialité : https://jdjweb.app/dailyblocks/confidentialite/ (EN : https://jdjweb.app/dailyblocks/en/privacy/)
- conditions : https://jdjweb.app/dailyblocks/conditions/ (EN : /dailyblocks/en/terms/)
- assistance : https://jdjweb.app/dailyblocks/assistance/ (EN : /dailyblocks/en/support/)
- site marketing : https://jdjweb.app/dailyblocks/ (EN : /dailyblocks/en/)
- défis entre amis : https://jdjweb.app/dailyblocks/d/ (déjà changé dans bloc-du-jour/index.html et src/jeu.js le 29 déc ; l'ancienne adresse renvoie vers la nouvelle avec le défi)
- app-ads.txt est aussi sur https://jdjweb.app/app-ads.txt (si le site du développeur devient jdjweb.app dans App Store Connect)
À faire avec la prochaine version, APRÈS validation des versions en attente (ne pas toucher une version en cours de validation).
Quand l'appli est en ligne : passer EN_LIGNE = True dans .work/jdjweb/db.py (bouton App Store sur le mini-site).

## Fait le 29 déc 2026 (1.2.0, build TestFlight, PAS envoyé à Apple : la 1.1 est encore en vérification)
- Bug de l'écran qui rétrécit avec les bonus : cause trouvée. La bulle d'aide passait sur 2 lignes sur les petits écrans et poussait le plateau, que ajusteHauteur réduisait. La bulle est maintenant posée par-dessus (position absolue), la mise en page ne bouge plus.
- Badge COMBO : remis à zéro à chaque nouvelle partie, caché dès qu'une fenêtre est ouverte.
- « Nos autres applis » : ajouté puis retiré à la demande de Jeremy (29 déc 2026, 22h18).
- Niveaux 61 à 70 (Volcan) inclus (NBNIV=70).
Reste pour l'envoi de la 1.2 : lancer tools/asc/liens_jdjweb.py, puis l'envoi à Apple, une fois la 1.1 validée.

## 29 déc 2026 soir : Daily Blocks 1.1 retirée de la vérification (Jeremy) à cause du blocage de fin de défi
- Bug : « Jouer les niveaux » à la fin du 1er défi lançait la vidéo 2e chance (pub activée entre-temps) et sans vidéo le joueur restait bloqué. Corrigé : le bouton fait ce qu'il affiche ; si la vidéo 2e chance manque, elle n'est plus proposée pendant la session.
- Mise en page : le plateau repart de la taille maximale à chaque changement (plus de vide en bas), les pièces sont réduites pour tenir dans leur case.
- Tests automatiques de tous les parcours (scénarios sans vidéo) : tous bons.
- Menu : « Recommencer à zéro » (efface la progression du téléphone et la sauvegarde iCloud, puis fermer et rouvrir l appli).
- Pastille très discrète en bas à droite (appli seulement) vers « Nos autres applis » (demande de Jeremy, 22h30), cachée pendant la 1re partie et quand une fenêtre est ouverte.
- 23h35 : 1er défi comme les autres (bonus et barre de bonus dès la 1re partie). Pastille « autres applis » retirée : pas d intérêt dans un jeu (Jeremy : liens entre applis seulement si vrai intérêt). Défis entre amis : passent par jdjweb.app/dailyblocks/d/.
