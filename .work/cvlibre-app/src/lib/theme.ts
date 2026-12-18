// Couleurs de CVLibre (mêmes que le site)
// Mode sombre (1.3, 16 déc 2026) : l'appli suit le réglage de l'iPhone. L'aperçu du CV et le PDF restent toujours blancs.
import { L, EN, PAYS, PAGE } from "./i18n";
import { Appearance } from "react-native";
const CLAIR = {
  encre: "#172033", encre2: "#4a5568", gris: "#6b7385",
  bleu: "#1f4fd8", bleuFond: "#1f4fd8", bleuPale: "#e8eefc",
  fond: "#f3f5f8", carte: "#ffffff", champ: "#eef1f6", appui: "#f6f8fc",
  blanc: "#ffffff", trait: "#dfe5ee", traitFort: "#dde3ee", chevron: "#a0aec0",
  logo1: "#0b1f5c", logo2: "#0a6cf0", alerte: "#b45309", alerteFonce: "#9a5b00",
  vert: "#17633C", rouge: "#b42318", ombre: "#0b1f5c",
  avisFond: "#fff8e6", avisT: "#3d2a00", avisS: "#6b5426",
};
const SOMBRE: typeof CLAIR = {
  encre: "#edf1f7", encre2: "#a9b3c3", gris: "#98a2b3",
  bleu: "#8aaeff", bleuFond: "#2d5ff0", bleuPale: "#1d2a45",
  fond: "#0f141d", carte: "#1a212d", champ: "#252e3d", appui: "#232c3b",
  blanc: "#ffffff", trait: "#2d3748", traitFort: "#2d3748", chevron: "#6b7588",
  logo1: "#edf1f7", logo2: "#6fa2ff", alerte: "#f5b04a", alerteFonce: "#f5b04a",
  vert: "#4cc38a", rouge: "#ff8b80", ombre: "#000000",
  avisFond: "#2b2416", avisT: "#f5e6c0", avisS: "#d2bf91",
};
export const C = { ...CLAIR };
export let sombre = false;
const ecouteurs = new Set<() => void>();
// Les feuilles de style d'un fichier se refont quand le thème change.
export function surTheme(f: () => void) { ecouteurs.add(f); }
let pret = false;
export function appliquerTheme(s: string | null | undefined) {
  const d = s === "dark";
  if (pret && d === sombre) return;
  pret = true; sombre = d; Object.assign(C, d ? SOMBRE : CLAIR);
  ecouteurs.forEach((f) => f());
}
appliquerTheme("light"); // mode sombre retiré le 17 déc 2026
export const R = 14;
// 13 déc 2026 (20h) : l'appli montre 4 couleurs (Bleu, Vert, Ardoise, Noir).
export const COULEURS_TOUTES: [string, string][] = [["#1f4fd8", "Bleu"], ["#1e3a8a", "Marine"], ["#155e75", "Pétrole"], ["#4338ca", "Indigo"], ["#6d28d9", "Violet"], ["#0f766e", "Vert"], ["#047857", "Émeraude"], ["#14532d", "Sapin"], ["#a16207", "Or"], ["#b45309", "Ambre"], ["#c2410c", "Brique"], ["#be185d", "Framboise"], ["#9d174d", "Prune"], ["#7f1d1d", "Bordeaux"], ["#374151", "Ardoise"], ["#111827", "Noir"]];
export const COULEURS_GRATUITES = ["Bleu", "Vert", "Ardoise", "Noir"];
// 16 déc 2026 (Jeremy) : les 16 couleurs, toutes gratuites, comme sur le site.
const COUL_EN: Record<string, string> = { Bleu: "Blue", Marine: "Navy", "Pétrole": "Teal", Indigo: "Indigo", Violet: "Purple", Vert: "Green", "Émeraude": "Emerald", Sapin: "Forest", Or: "Gold", Ambre: "Amber", Brique: "Brick", Framboise: "Raspberry", Prune: "Plum", Bordeaux: "Burgundy", Ardoise: "Slate", Noir: "Black" };
export const COULEURS: [string, string][] = COULEURS_TOUTES.map(([c, n]) => [c, EN ? COUL_EN[n] || n : n]);
