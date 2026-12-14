import { Share } from "react-native";
import { INFO, KEYS } from "./theme";
import { Jour, total } from "./store";
export const STORE = "https://jeremstyke.github.io/reflexion/";
export function texte(j: Jour, serie: number, date: Date) {
  const d = date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  const barres = KEYS.map((k) => { const v = j[k] || 0; const n = Math.round(v / 20); return INFO[k].carre.repeat(n) + "⬜".repeat(5 - n); }).join("\n");
  return `Réflexion · ${d}\n${total(j)}/400${serie > 1 ? ` · série de ${serie} jours 🔥` : ""}\n\n${barres}\n\nVotre cerveau en 5 min par jour : ${STORE}`;
}
export async function partager(j: Jour, serie: number) { try { await Share.share({ message: texte(j, serie, new Date()) }); } catch { /* annulé */ } }
