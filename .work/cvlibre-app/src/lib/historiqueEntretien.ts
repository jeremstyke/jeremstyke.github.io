// 31 déc 2026 (Jeremy) : « Mes entraînements », l'historique des entretiens d'entraînement, gardé seulement sur le téléphone.
import AsyncStorage from "@react-native-async-storage/async-storage";

const CLE = "cvlibre.entretiens";
export type ItemEntretien = { q: string; score?: number; good?: string; improve?: string; passee?: boolean };
export type Seance = { id: string; d: number; poste: string; niveau: string; moyenne: number; items: ItemEntretien[] };

export async function lireSeances(): Promise<Seance[]> {
  try { const s = await AsyncStorage.getItem(CLE); const l = s ? JSON.parse(s) : []; return Array.isArray(l) ? l : []; } catch { return []; }
}
export async function ajouterSeance(s: Omit<Seance, "id" | "d">) {
  const l = await lireSeances();
  const n: Seance = { ...s, id: String(Date.now()), d: Date.now(), items: s.items.map((x) => ({ q: x.q, score: x.score, good: x.good, improve: x.improve, passee: x.passee })) };
  await AsyncStorage.setItem(CLE, JSON.stringify([n, ...l].slice(0, 30))).catch(() => {});
}
export async function supprimerSeance(id: string) {
  const l = (await lireSeances()).filter((x) => x.id !== id);
  await AsyncStorage.setItem(CLE, JSON.stringify(l)).catch(() => {});
}
