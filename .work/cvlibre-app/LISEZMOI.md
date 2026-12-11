# Appli iPhone CVLibre (Expo, en français)

Décidée par Jeremy le 11 déc 2026. Même esprit que cvlibre.com : gratuit, sans inscription, tout reste sur le téléphone.

## Ce que fait l'appli
- Créer son CV : 7 rubriques, 8 modèles (les mêmes que le site, CSS et render.js du site copiés par tools/gen_cvhtml.py), 6 couleurs, photo facultative.
- Importer un ancien CV (PDF, image ou photo) : lu par l'IA (service cvlibre-ai, route /fill), 5 par jour.
- Aperçu et PDF (expo-print), partagé par e-mail, WhatsApp, Fichiers...
- Lettre de motivation : écrite par la personne (ou partie du modèle), bouton facultatif « Reformuler avec l'IA » (route /rewrite, field "lettre"), PDF.
- Compte facultatif (même base Supabase que cvlibre.com, table cvs) : connexion par CODE reçu par e-mail, enregistrer / reprendre son CV, se déconnecter, supprimer son compte (obligatoire pour l'App Store).

## Avant la première version : à faire par Jeremy
1. Compte Apple Developer (developer.apple.com/programs/enroll) et compte Expo (expo.dev).
2. Supabase, projet CVLibre, Authentication > Emails > Magic Link : ajouter le code dans le message, par exemple
   `<p>Ou saisissez ce code dans l'appli CVLibre : <strong>{{ .Token }}</strong></p>`
   (sans ça, l'appli ne peut pas connecter les gens : elle attend un code, pas un lien).
3. Puis, depuis ce dossier : `npx eas-cli@latest build --platform ios --profile production` puis `npx eas-cli@latest submit --platform ios`.

## Mettre à jour les modèles de CV
`python3 tools/gen_cvhtml.py /home/claude/cvlibre-site` (régénère src/lib/cvgen.ts), puis `npx tsc --noEmit`.
