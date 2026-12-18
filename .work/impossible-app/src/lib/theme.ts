// Look d'Impossible (18 déc 2026) : fond nuit violette, une couleur vive par jeu, police Lilita One pour les titres,
// Rubik pour le reste, boutons en relief façon jeu mobile.
export const C = {
  fond: "#170a33",
  fond2: "#21104a",
  carte: "#2a1660",
  carte2: "#3a2380",
  trait: "#4b2f9c",
  texte: "#ffffff",
  texte2: "#c9bdf2",
  jaune: "#ffd23f",
  jauneFonce: "#c99400",
  corail: "#ff4d6d",
  corailFonce: "#b8213f",
  vert: "#2ee59d",
  vertFonce: "#0f9e66",
  bleu: "#4cc9f0",
  noir: "#140726",
};

export const F = {
  titre: "LilitaOne_400Regular",
  texte: "Rubik_500Medium",
  gras: "Rubik_800ExtraBold",
  noir: "Rubik_900Black",
};

// Une couleur par jeu : [fond de la carte, relief plus foncé, texte]
export const COULEUR_JEU: Record<string, [string, string, string]> = {
  fuite: ["#ffd23f", "#c99400", "#140726"],
  chrono: ["#ff8c42", "#c45a12", "#140726"],
  fil: ["#4cc9f0", "#1a8db3", "#140726"],
  rouge: ["#ff4d6d", "#b8213f", "#ffffff"],
  tour: ["#c77dff", "#8a3fd1", "#140726"],
  memoire: ["#2ee59d", "#0f9e66", "#140726"],
  lis: ["#ff70d4", "#c0369a", "#140726"],
  bille: ["#f9f871", "#bdbb2c", "#140726"],
  rythme: ["#7b8cff", "#4655d6", "#ffffff"],
  sol: ["#ff9f5a", "#c2601d", "#140726"],
};
