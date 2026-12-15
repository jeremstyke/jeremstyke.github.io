// Couleurs de CVLibre (mêmes que le site)
export const C = {
  encre: "#172033",
  encre2: "#4a5568",
  bleu: "#1f4fd8",
  bleuPale: "#e8eefc",
  fond: "#f3f5f8",
  blanc: "#ffffff",
  trait: "#dfe5ee",
  vert: "#17633C",
  rouge: "#b42318",
};
export const R = 14;
// 15 déc 2026 (Jeremy) : 4 couleurs gratuites + 12 avec CVLibre+ (mêmes que cvlibre.com).
export const COULEURS_TOUTES: [string, string][] = [["#1f4fd8", "Bleu"], ["#0f766e", "Vert"], ["#374151", "Ardoise"], ["#111827", "Noir"], ["#9d174d", "Prune"], ["#b45309", "Ambre"], ["#6d28d9", "Violet"], ["#c2410c", "Brique"], ["#1e3a8a", "Marine"], ["#4338ca", "Indigo"], ["#155e75", "Pétrole"], ["#047857", "Émeraude"], ["#14532d", "Sapin"], ["#7f1d1d", "Bordeaux"], ["#be185d", "Framboise"], ["#a16207", "Or"]];
export const COULEURS_GRATUITES = ["Bleu", "Vert", "Ardoise", "Noir"];
export const COULEURS: [string, string][] = COULEURS_TOUTES.filter(([, n]) => ["Bleu", "Vert", "Ardoise", "Noir"].includes(n));
