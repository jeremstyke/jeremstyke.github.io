# Vidéos YouTube de la chaîne Jeremstyke (PDF Démarches, Hoplien et Adresse temporaire)

**Mise à jour du 30 nov 2026 (Jeremy) : CVLibre est FERMÉ (fusionné dans PDF Démarches), plus aucune vidéo CVLibre. Sites : PDF Démarches (priorité, au moins 2 vidéos sur 3), Hoplien, Adresse temporaire (entièrement gratuite, jamais de Premium). Liens directs vers les sites avec ?src=youtube. PDF Démarches : servir `.work/demarches/site` avec srv.py (port 8799), consentement `pdfdem.consent={v:'no'}`, scénario modèle `pdfdemarches_reduire_caf` dans tuto.py (PDF fictif de démonstration : /home/claude/videos/demo, à recréer si absent). Les règles ci-dessous qui parlent de CVLibre ou du Premium sont périmées.**

**Mise à jour du 6 déc 2026 : /fusionner-pdf/ redirige vers l'accueil ; pour un tuto Fusionner, filmer l'outil du guide /guides/fusionner-justificatifs-un-seul-pdf/ (scénario `pdfdemarches_fusionner` dans tuto.py, PDF fictifs 1-justificatif-domicile.pdf, 2-avis-imposition.pdf, 3-attestation-employeur.pdf dans /home/claude/videos/demo). Shorts PDF Démarches : captures d'un modèle (/modeles/<nom>/) en 390x693, masquer la bulle d'aide (éléments en position fixe en bas) et éviter de montrer les champs date (affichés au format américain par Chromium). Adresse temporaire : la boîte s'ouvre en tapant un nom dans #pickin puis Entrée ; simuler /box et /msg de la fonction tmail.**

**Mise à jour du 3 déc 2026 (Jeremy) : l'extension Chrome est publiée. Dans la description de TOUTE vidéo Adresse temporaire, mettre aussi le lien du Chrome Web Store : « Ajouter à Chrome : https://chromewebstore.google.com/detail/adgoombmenkgkbgmiepihfhfepmkplok?hl=fr » (vidéo anglaise Jetbox Mail : ?hl=en). Offre actuelle : compte gratuit = 1 adresse privée, messages 10 jours ; Pro 1 € TTC par an (100 adresses, 30 jours, transfert, sans pub) ; plus d'appli à installer (PWA supprimée). Les 2 vidéos françaises de l'extension du 2 déc (https://www.youtube.com/watch?v=7891JLZD0tQ et https://www.youtube.com/watch?v=LRzbTgSa3cI) n'ont pas ce lien : Buffer ne peut pas modifier une vidéo publiée, Jeremy veut qu'on l'ajoute dès que c'est possible (outil capable de modifier une description YouTube).**

Règles fixées par Jeremy (28 nov 2026) :
- Chaîne YouTube « Jeremstyke » (Tech), publiée via le connecteur **Buffer** (organisation « My organization », chaîne YouTube « Jeremstyke », id 6b0a93758541f09ecbd081b6).
- Seulement **CVLibre, Hoplien et Adresse temporaire** (adresse-temporaire.fr, ajouté le 28 nov 2026) sur cette chaîne : ce sont les 3 sites avec une offre payante. Qui offre à qui garde SA chaîne, via Metricool : ne jamais publier Qui offre à qui ici.
- **3 vidéos par semaine maximum** (limite Buffer gratuite selon Jeremy) : lundi, mercredi, vendredi à 12h30 (Europe/Paris). Règle du 28 nov 2026 : **1 vraie vidéo (le mercredi) + 2 Shorts (lundi et vendredi)**, chaque semaine un site différent pour la vraie vidéo. Tourner entre les 3 sites : chaque semaine, un de chaque (ordre de la semaine : le site dont la dernière vidéo est la plus ancienne passe en premier).
- Shorts verticaux 1080x1920, 15 à 25 s, en « vous », sans tiret long ni demi-cadratin.
- Les liens ne sont pas cliquables dans les Shorts : écrire « Lien dans la bio de la chaîne » + hoplien.fr/cvlibre (CVLibre), hoplien.fr (Hoplien) ou adresse-temporaire.fr (Adresse temporaire).
- Ne jamais inventer une fonction : ne montrer que ce que le site fait vraiment (capturé en local).

## Fabrication (environ 5 minutes par vidéo)

1. Cloner si besoin : jeremstyke/hoplien (site Hoplien), jeremstyke/cvlibre-site (ou le dépôt CVLibre), jeremstyke/jeremstyke.github.io.
2. Servir les sites en local : `python3 srv.py <dossier_site> <port>` (8766 Hoplien, 8777 CVLibre, 8788 Adresse temporaire : dépôt jeremstyke/adresse-temporaire, lancer `python3 build.py` avant ; simuler en route les appels à la fonction tmail pour afficher une boîte avec 1 ou 2 faux messages de confirmation crédibles). srv.py renvoie 404.html pour les chemins inconnus (redirections Hoplien).
3. `capture.py` : captures Playwright en 390x693, échelle 1080/390 (donc 1080x1919). Les appels réseau sont simulés (route) pour ne créer aucun vrai lien. CVLibre : poser `localStorage['cvlibre.cvpass']={u: Date.now()+1e10}` pour masquer le bandeau cookies. Adapter les scènes au sujet de la semaine.
4. `compose.py` : cartes de titre et de fin (Inter Display), légende en haut de chaque capture, recadrage possible (crop) pour zoomer sur une zone.
5. `render.sh` : un fichier par scène (zoom lent, fondu 4 images), concat en `-c copy`, piste audio muette.
6. Vérifier 2 ou 3 images extraites de la vidéo finale avant de publier.
7. Héberger le MP4 dans `videos/` de jeremstyke.github.io (push), attendre 1 minute, vérifier HTTP 200.
8. Buffer `create_post` : type short, categoryId 26, mode customScheduled, dueAt à 12:30:00+01:00 (ou +02:00 en heure d'été), titre avec #shorts, texte + hashtags.
9. Noter la vidéo dans `journal.md`.

## Idées de sujets (cocher dans journal.md une fois faites)
CVLibre : lettre de motivation gratuite, CV adapté à une offre avec l'IA, modèles de CV, CV sans expérience, CV étudiant, CV en anglais (versions UK/US), télécharger son CV en PDF, mail de candidature, lettre de démission, relance après entretien.
Hoplien : QR code gratuit qui n'expire pas, QR code de menu restaurant, QR code avis Google, lien WhatsApp direct, lien en bio Instagram/TikTok, nom personnalisé pour un lien, suivre les clics, vérifier un lien avant de cliquer, Hoplien dans ChatGPT/Claude (connecteur IA), installer l'appli Hoplien.
Adresse temporaire : adresse mail jetable en 1 clic sans inscription, recevoir un code de confirmation sans donner son vrai e-mail, éviter le spam des newsletters et des essais gratuits, réserver une adresse à son nom (compte gratuit), plusieurs adresses avec le Premium, recevoir ses mails sur Telegram, installer l'appli. Jamais de sujet pour contourner un bannissement, créer de faux comptes ou rester « indétectable ».

## Vraies vidéos (règle du 28 nov 2026)
Tutos de 1 min 30 à 5 min, format 16:9 1920x1080, SANS VOIX (choix de Jeremy : la seule voix de synthèse disponible ici prononce mal le français), textes à l'écran, curseur visible, chapitres.
1. Écrire un scénario dans `tuto.py` (une fonction async par vidéo, voir `cvlibre_cv_ia`) : vrai site servi en local, appels réseau simulés avec des réponses crédibles, `t.chapitre()`, `t.cap()`, `t.click()`, `t.typ()`. Ajouter le scénario au dictionnaire SCEN.
2. `python3 tuto.py <scenario> <port> /home/claude/videos/<dossier>` puis vérifier 6 à 8 images extraites (légendes lisibles, rien de cassé).
3. `python3 tuto_render.py <dossier> /home/claude/videos/<fichier>.mp4 "<titre>" "<sous-titre>" "<site>" "<fond>" "<accent>"` : carte de titre, enregistrement, carte de fin, piste muette, et `<fichier>.mp4.chapitres.txt`.
4. MP4 dans videos/ de ce dépôt, push, attendre 1 minute, puis Buffer create_post : metadata.youtube.type **regularVideo**, categoryId 26, titre SEO (sans #shorts), description avec le lien Hoplien du site (hoplien.fr/cvlibre, hoplien.fr/adresse-temporaire, hoplien.fr), les chapitres et 3 à 5 hashtags.
Idées : CVLibre (lettre de motivation avec l'IA, adapter son CV à une offre, CV sans expérience), Hoplien (créer un QR code pour son commerce, suivre les clics d'un lien, lien personnalisé), Adresse temporaire (s'inscrire sans donner son e-mail, réserver son adresse, recevoir ses mails sur Telegram).
