# One Planet Tap (14 déc 2026)

Jeu iPhone en anglais : chaque tap sur l'objet de la saison donne 1 point au pays du joueur.
- Serveur : fonction Supabase `opt` (copie dans server/opt.ts), tables opt_* du projet txvrlvcxfnylnrpdrxtt.
- Saisons (table opt_seasons) : 1 Terre, 2 Pyramide, 3 Lune, 4 Œuf de dragon. Une saison se termine quand le monde atteint l'objectif, la suivante démarre toute seule.
  Pour ajouter une saison avec un objet déjà dans l'appli (earth, pyramid, moon, egg) : une ligne dans opt_seasons. Un nouvel objet demande une mise à jour de l'appli (src/components/World.tsx).
- Duels : chaque heure, les pays qui ont joué dans les 24 h sont mis par paires selon le classement (opt_make_duels). Pas de duel tant qu'un seul pays joue : défi du jour à la place.
- Anti-triche : 16 taps par seconde au plus, comptés par le serveur.
- Pseudos : filtre de gros mots, signalement (3 signalements = pseudo masqué), suppression du compte dans l'appli.
- Page web : https://jeremstyke.github.io/oneplanettap/ (confidentialité : /privacy/).
