# NoteCork : 1 vrai article SEO par jour (décision de Jeremy du 19 déc 2026, 18h02)

Positionnement (20 déc 2026, Jeremy) : NoteCork est 100 % mariage, le livre d'or numérique du mariage (QR code sur les tables). Tous les nouveaux articles parlent uniquement de mariage. Modèles : livredor, photosmariage, mariage (préparatifs), evjf, fiancailles, noces (voir `mariage.py`).

## Procédure (une page par passage de 19h31, tous les jours)
1. Prends le premier « - [ ] » de la liste ci-dessous.
2. Si l'id n'existe pas encore dans `guides.py` (GUIDES), ajoute une entrée complète (fr ET en : slug, title, desc, h1, intro, pourquoi, etapes, idees, faq), avec `modele=` = l'id du modèle à créer (voir `mariage.py` ORDRE : id français, ex. "livredor", "photosmariage", "mariage", "evjf", "fiancailles", "noces"). L'anglais peut rester court.
3. Écris l'article français dans `articles.py`, sur le modèle de `ARTICLES[("livredor", "fr")]` : title (avec le mot-clé), desc (150 à 160 caractères), h1, intro, faq (5 questions), article = 4 à 6 sections (h2, html) dont une grande liste d'idées ou d'exemples. 1 200 à 1 500 mots de texte d'article. Vouvoiement. Exemples et messages ORIGINAUX (écrits par toi, jamais copiés). Aucun chiffre ni fait sans source sérieuse vérifiée le jour même. Liens internes vers 1 ou 2 autres guides (`../<slug>/`) et vers l'accueil `/fr/`. Parle du QR code à imprimer sur les tables, du partage WhatsApp, du livre d'or gardé, et de la formule Mariage (vidéos des invités, livre d'or gardé à vie, 14,99 € une fois) seulement si c'est utile. Aucun tiret long ni demi-cadratin.
3 bis. PHOTOS (demande de Jeremy du 20 déc 2026) : chaque guide a 2 vraies photos de mariage libres de droits (Pixabay, cdn.pixabay.com joignable ; trouver l'adresse de l'image avec WebSearch). Enregistre-les dans assets/photos/<nom>.jpg (1280 px, qualité 80) et <nom>-640.jpg, ajoute-les dans `mariage.py` (PHOTOS avec le texte alt fr et en, et PHOTOS_GUIDE["<id>"] = (photo du haut, photo du milieu)). Ne réutilise pas les photos d'un autre guide si possible, et regarde-les avant de les publier.
4. `python3 build.py` dans /home/claude/notecork, vérifie la page (fr/guides/<slug>/index.html) et le compte de mots, coche la ligne avec la date, commit, `git -c push.negotiate=true push`.
5. Copie miroir : dans /home/claude/jeremstyke.github.io, `tar -C /home/claude/notecork --exclude=.git --exclude=CNAME --exclude=sitemap.xml --exclude=robots.txt --exclude=llms.txt --exclude=manifest.webmanifest -cf - . | tar -C notecork -xf -`, puis dans notecork/ : remplacer BASE par https://jeremstyke.github.io/notecork dans build.py, `python3 build.py`, supprimer sitemap.xml robots.txt llms.txt, commit et `git push origin HEAD:main`.
6. Attends 3 minutes, vérifie le 200 de https://notecork.com/fr/guides/<slug>/ (Supabase txvrlvcxfnylnrpdrxtt, extensions.http_get, ajoute ?v=<n> pour éviter le cache).

## Liste (dans l'ordre), uniquement mariage
- [x] livredor : livre d'or de mariage, 60 idées de messages (19 déc 2026)
- [x] qrcode : QR code pour mariage, livre d'or avec QR code sur les tables (modele livredor) (20 déc 2026)
- [x] photosmariage : récupérer les photos des invités après le mariage, album photo partagé (modele photosmariage) (21 déc 2026)
- [x] messages-maries : messages et vœux pour les mariés, que écrire sur une carte de mariage (modele livredor) (22 déc 2026)
- [x] evjf (2026-12-23) : idées et défis pour un EVJF ou un EVG, souvenirs de la fête (modele evjf)
- [x] retroplanning (2026-12-26) : rétroplanning et liste des préparatifs du mariage à partager avec les témoins (modele mariage)
- [x] fiancailles (2026-12-27) : messages de félicitations pour des fiançailles (modele fiancailles)
- [ ] noces : idées pour un anniversaire de mariage, noces de coton, d'étain, d'or (modele noces)
- [ ] temoins : rôle des témoins, idées de discours de témoin (modele livredor)
- [ ] livre-or-original : idées de livre d'or original pour un mariage, alternatives au livre d'or papier (modele livredor)
- [ ] absents : faire participer les invités absents au mariage, messages à distance (modele livredor)
- [ ] vin-honneur : animations du vin d'honneur et de la soirée, jeux pour les invités (modele photosmariage)
