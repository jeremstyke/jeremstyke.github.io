// Couleurs et polices de Mon suivi bébé (style doux et enfantin validé par Jeremy le 1er janv. 2027).
export const C = {
  fond: "#EEF4FF", blanc: "#FFFFFF", encre: "#26244A", doux: "#5B5880", ligne: "#E3E8F5",
  violet: "#5B4BDB", violetPale: "#E6E1FF",
  peche: "#FFE1D2", pecheEncre: "#B4501F",
  menthe: "#D3F0E6", mentheEncre: "#1C7A65",
  ciel: "#D9EEFF", cielEncre: "#2467A8",
  rose: "#FFE0EA", roseEncre: "#B0305A",
  jaune: "#FFF1C9", jauneEncre: "#8A6400",
  relais: "#FFF1E8", relaisEncre: "#4A3428",
  rouge: "#C8323F",
  // Mode nuit : très sombre et rouge, pour ne réveiller personne
  nuitFond: "#0B0708", nuitCarte: "#26110F", nuitBouton: "#3A1714", nuitTexte: "#F0B0A6", nuitDoux: "#C98A80", nuitLigne: "#4A2A27",
};

export const F = {
  titre: "Fredoka_600SemiBold",
  texte: "Nunito_700Bold",
  gras: "Nunito_800ExtraBold",
  normal: "Nunito_600SemiBold",
};

export type Kind = "bib" | "couche" | "dodo" | "soin" | "med" | "mesure" | "vaccin" | "note";

export const GENRES: Record<Kind, { nom: string; fond: string; encre: string }> = {
  bib: { nom: "Biberon", fond: C.peche, encre: C.pecheEncre },
  couche: { nom: "Couche", fond: C.menthe, encre: C.mentheEncre },
  dodo: { nom: "Dodo", fond: C.violetPale, encre: C.violet },
  soin: { nom: "Soins", fond: C.ciel, encre: C.cielEncre },
  med: { nom: "Médoc", fond: C.rose, encre: C.roseEncre },
  mesure: { nom: "Poids", fond: C.jaune, encre: C.jauneEncre },
  vaccin: { nom: "Vaccin", fond: C.rose, encre: C.roseEncre },
  note: { nom: "Note", fond: C.relais, encre: C.relaisEncre },
};
