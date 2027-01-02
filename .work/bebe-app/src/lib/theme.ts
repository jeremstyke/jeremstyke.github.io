// Couleurs et polices de Tibou (style doux et enfantin validé par Jeremy le 1er janv. 2027).
const JOUR = {
  fond: "#EEF4FF", blanc: "#FFFFFF", encre: "#26244A", doux: "#5B5880", ligne: "#E3E8F5",
  violet: "#5B4BDB", violetPale: "#E6E1FF",
  peche: "#FFE1D2", pecheEncre: "#B4501F",
  menthe: "#D3F0E6", mentheEncre: "#1C7A65",
  ciel: "#D9EEFF", cielEncre: "#2467A8",
  rose: "#FFE0EA", roseEncre: "#B0305A",
  jaune: "#FFF1C9", jauneEncre: "#8A6400",
  relais: "#FFF1E8", relaisEncre: "#4A3428",
  rouge: "#C8323F",
};
// Mode nuit (2 janv. 2027, Jeremy) : le même accueil qu'en journée, en couleurs sombres et douces, faible luminosité
const NUIT: typeof JOUR = {
  fond: "#14131C", blanc: "#201F2C", encre: "#ECE8F4", doux: "#A7A3BE", ligne: "#2E2C3D",
  violet: "#ABA0FF", violetPale: "#2E2A48",
  peche: "#3B2B26", pecheEncre: "#FFBB9C",
  menthe: "#1F3631", mentheEncre: "#86DCC2",
  ciel: "#1F2E41", cielEncre: "#93C5FF",
  rose: "#3C2531", roseEncre: "#FFA3C0",
  jaune: "#38321F", jauneEncre: "#F0D27E",
  relais: "#332823", relaisEncre: "#F3CDB8",
  rouge: "#FF7D87",
};
export const C = { ...JOUR };
export let NUIT_ACTIVE = false;
export function appliquerTheme(nuit: boolean) {
  NUIT_ACTIVE = nuit;
  Object.assign(C, nuit ? NUIT : JOUR);
  (Object.keys(GENRES) as Kind[]).forEach((k) => { const [f, e] = PAIRES[k]; GENRES[k].fond = (C as any)[f]; GENRES[k].encre = (C as any)[e]; });
}

export const F = {
  titre: "Fredoka_600SemiBold",
  texte: "Nunito_700Bold",
  gras: "Nunito_800ExtraBold",
  normal: "Nunito_600SemiBold",
};

export type Kind = "bib" | "couche" | "dodo" | "soin" | "med" | "mesure" | "vaccin" | "note" | "souvenir";

const PAIRES: Record<Kind, [string, string]> = { bib: ["peche", "pecheEncre"], couche: ["menthe", "mentheEncre"], dodo: ["violetPale", "violet"], soin: ["ciel", "cielEncre"],
  med: ["rose", "roseEncre"], mesure: ["jaune", "jauneEncre"], vaccin: ["rose", "roseEncre"], note: ["relais", "relaisEncre"], souvenir: ["jaune", "jauneEncre"] };
export const GENRES: Record<Kind, { nom: string; fond: string; encre: string }> = {
  bib: { nom: "Biberon", fond: C.peche, encre: C.pecheEncre },
  couche: { nom: "Couche", fond: C.menthe, encre: C.mentheEncre },
  dodo: { nom: "Dodo", fond: C.violetPale, encre: C.violet },
  soin: { nom: "Soins", fond: C.ciel, encre: C.cielEncre },
  med: { nom: "Médoc", fond: C.rose, encre: C.roseEncre },
  mesure: { nom: "Poids", fond: C.jaune, encre: C.jauneEncre },
  vaccin: { nom: "Vaccin", fond: C.rose, encre: C.roseEncre },
  note: { nom: "Note", fond: C.relais, encre: C.relaisEncre },
  souvenir: { nom: "Souvenir", fond: C.jaune, encre: C.jauneEncre },
};
