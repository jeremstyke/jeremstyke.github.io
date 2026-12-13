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
// 13 déc 2026 : 4 couleurs libres, les 4 autres se débloquent une par une, pour toujours, avec une courte vidéo.
export const COULEURS_TOUTES: [string, string][] = [["#1f4fd8", "Bleu"], ["#0f766e", "Vert"], ["#9d174d", "Prune"], ["#b45309", "Ambre"], ["#374151", "Ardoise"], ["#111827", "Noir"], ["#6d28d9", "Violet"], ["#c2410c", "Brique"]];
export const COULEURS_GRATUITES = ["Bleu", "Vert", "Ardoise", "Noir"];
export const COULEURS: [string, string][] = COULEURS_TOUTES.filter(([, n]) => ["Bleu", "Vert", "Ardoise", "Noir"].includes(n));
