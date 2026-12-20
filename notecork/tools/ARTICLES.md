# NoteCork : 1 vrai article SEO par jour (décision de Jeremy du 19 déc 2026, 18h02)

Positionnement : NoteCork est le « mur de souvenirs » (mariage, anniversaire, naissance, départ, hommage...). Les usages du quotidien (courses, repas, brainstorming) viennent après.

## Procédure (une page par passage de 19h31, tous les jours)
1. Prends le premier « - [ ] » de la liste ci-dessous.
2. Si l'id n'existe pas encore dans `guides.py` (GUIDES), ajoute une entrée complète (fr ET en : slug, title, desc, h1, intro, pourquoi, etapes, idees, faq), avec `modele=` = l'id du modèle à créer (voir `souvenirs.py` ORDRE : id français, ex. "depart", "hommage", "bapteme", "evjf", "maitresse"). L'anglais peut rester court.
3. Écris l'article français dans `articles.py`, sur le modèle de `ARTICLES[("livredor", "fr")]` : title (avec le mot-clé), desc (150 à 160 caractères), h1, intro, faq (5 questions), article = 4 à 6 sections (h2, html) dont une grande liste d'idées ou d'exemples. 1 200 à 1 500 mots de texte d'article. Vouvoiement. Exemples et messages ORIGINAUX (écrits par toi, jamais copiés). Aucun chiffre ni fait sans source sérieuse vérifiée le jour même. Liens internes vers 1 ou 2 autres guides (`../<slug>/`) et vers l'accueil `/fr/`. Parle du QR code à imprimer sur les tables, du partage WhatsApp, du livre d'or gardé, et de la formule Mariage (vidéos des invités, livre d'or gardé à vie, 14,99 € une fois) seulement si c'est utile. Aucun tiret long ni demi-cadratin.
4. `python3 build.py` dans /home/claude/notecork, vérifie la page (fr/guides/<slug>/index.html) et le compte de mots, coche la ligne avec la date, commit, `git -c push.negotiate=true push`.
5. Copie miroir : dans /home/claude/jeremstyke.github.io, `tar -C /home/claude/notecork --exclude=.git --exclude=CNAME --exclude=sitemap.xml --exclude=robots.txt --exclude=llms.txt --exclude=manifest.webmanifest -cf - . | tar -C notecork -xf -`, puis dans notecork/ : remplacer BASE par https://jeremstyke.github.io/notecork dans build.py, `python3 build.py`, supprimer sitemap.xml robots.txt llms.txt, commit et `git push origin HEAD:main`.
6. Attends 3 minutes, vérifie le 200 de https://notecork.com/fr/guides/<slug>/ (Supabase txvrlvcxfnylnrpdrxtt, extensions.http_get, ajoute ?v=<n> pour éviter le cache).

## Liste (dans l'ordre)
- [x] livredor : livre d'or de mariage, 60 idées de messages (19 déc 2026)
- [x] depart : message de départ d'un collègue, carte de départ collective, mot pour un départ à la retraite (19 déc 2026)
- [ ] hommage : mur en hommage à un proche, livre de condoléances en ligne, messages de condoléances (ton très respectueux)
- [ ] anniv : messages d'anniversaire, carte d'anniversaire collective en ligne
- [ ] bebe : messages pour une naissance, souvenirs de bébé à partager en famille
- [ ] bapteme : messages pour un baptême ou une communion, livre d'or de baptême
- [ ] evjf : idées et défis pour un EVJF ou un EVG, souvenirs de la fête
- [ ] maitresse : mot pour la maîtresse en fin d'année, cadeau collectif de la classe
- [ ] padlet : padlet gratuit, alternative à Padlet sans inscription
- [ ] courses : liste de courses partagée gratuite
- [ ] repas : menu de la semaine partagé, idées de menus
- [ ] voyage : organiser un voyage entre amis
- [ ] brain : brainstorming en ligne avec des post-it
