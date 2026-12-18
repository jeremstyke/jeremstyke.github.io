// Essais et réussites par mini-jeu, gardés sur le téléphone.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const CLE = "impossible.scores";
export type Score = { essais: number; reussites: number; premiereReussite?: number };
let tout: Record<string, Score> = {};
let charge = false;
const abonnes = new Set<() => void>();

async function charger() {
  if (charge) return;
  try { tout = JSON.parse((await AsyncStorage.getItem(CLE)) || "{}") || {}; } catch { tout = {}; }
  charge = true; abonnes.forEach((f) => f());
}
function sauver() { AsyncStorage.setItem(CLE, JSON.stringify(tout)).catch(() => {}); abonnes.forEach((f) => f()); }

export function score(id: string): Score { return tout[id] || { essais: 0, reussites: 0 }; }
export function ajouterEssai(id: string) { const s = score(id); tout[id] = { ...s, essais: s.essais + 1 }; sauver(); return tout[id].essais; }
export function ajouterReussite(id: string) {
  const s = score(id);
  tout[id] = { ...s, reussites: s.reussites + 1, premiereReussite: s.premiereReussite || s.essais };
  sauver();
}

export function useScores() {
  const [, maj] = useState(0);
  useEffect(() => { const f = () => maj((n) => n + 1); abonnes.add(f); charger(); return () => { abonnes.delete(f); }; }, []);
  return score;
}
