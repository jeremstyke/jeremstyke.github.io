# Telegram (@JetboxMailBot) : lire le mail sur le site (demande de Jeremy, 4 déc 2026)

But : dans le bot, « Lire » n'affiche plus le mail dans Telegram, il ouvre le message sur le site (adresse-temporaire.fr pour les francophones, jetboxmail.com pour les autres), déjà connecté au compte du bot.

Ordre de mise en ligne (sinon le lien tombe sur une boîte privée refusée) :
1. Site (dépôt jeremstyke/adresse-temporaire) : appliquer adresse-temporaire-build.patch (`git apply`), `python3 build.py`, supprimer __pycache__, commit, push. Le site lit ?s=<jeton de 48 caractères>, le garde comme session (at_tok) et l'enlève de l'adresse.
2. Bot (fonction Supabase tbot, projet txvrlvcxfnylnrpdrxtt, verify_jwt false) : déployer tbot-index.ts (index.ts) + tbot-lang.ts (lang.ts, inchangé). Les boutons « Lire » ouvrent https://<domaine>/?a=<adresse>&d=<domaine>&m=<id>&s=<jeton> ; le jeton est une session tm_sessions du compte (réutilisée si elle existe).
3. Alertes (fonction Supabase tmail, tgNotify) : retirer le texte du mail de l'alerte, garder De et Objet, bouton « 📖 Lire le mail sur le site » vers le même lien (jeton de res.user_id, id = ins.id). Pour les adresses publiques suivies (tm_watch), lien sans jeton. Les pièces jointes : en attente de la réponse de Jeremy (garder dans Telegram ou non).

Préparé le 4 déc 2026 ; non déployé faute d'accès au dépôt jeremstyke/adresse-temporaire dans cette session.
