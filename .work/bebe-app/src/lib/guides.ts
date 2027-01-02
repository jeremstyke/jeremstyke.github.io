// Guides de Mon suivi bébé (2 janv. 2027) : un guide pour chaque mois de bébé + des guides pratiques.
// Livrés avec l'appli, puis mis à jour sans nouveau build depuis jdjweb.app/monsuivibebe/guides.json.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import LIVRES from "./guides.json";

export type Bloc = [string, ...string[]];
export type Guide = { id: string; titre: string; resume: string; emoji: string; de: number; a: number; mois?: number; blocs: Bloc[] };
type Lot = { maj: string; guides: Guide[] };
const URL = "https://jdjweb.app/monsuivibebe/guides.json";
const CLE = "msb.guides";
let lot: Lot = LIVRES as unknown as Lot;
let charge = false;
const abonnes = new Set<() => void>();

async function charger() {
  if (charge) return; charge = true;
  try { const c = await AsyncStorage.getItem(CLE); if (c) { const l = JSON.parse(c); if (l.maj >= lot.maj) { lot = l; abonnes.forEach((f) => f()); } } } catch {}
  try {
    const r = await fetch(URL, { cache: "no-store" as any });
    if (r.ok) { const l: Lot = await r.json(); if (l?.guides?.length && l.maj >= lot.maj) { lot = l; AsyncStorage.setItem(CLE, JSON.stringify(l)).catch(() => {}); abonnes.forEach((f) => f()); } }
  } catch {}
}
export function useGuides(): Guide[] {
  const [, f] = useState(0);
  useEffect(() => { const g = () => f((n) => n + 1); abonnes.add(g); charger(); return () => { abonnes.delete(g); }; }, []);
  return lot.guides;
}
export const guideParId = (id: string) => lot.guides.find((g) => g.id === id);
// Âge en mois révolus (0 le premier mois)
export function moisRevolus(naissance: string | null): number | null {
  if (!naissance) return null;
  const n = new Date(naissance), a = new Date();
  let m = (a.getFullYear() - n.getFullYear()) * 12 + a.getMonth() - n.getMonth();
  if (a.getDate() < n.getDate()) m--;
  return Math.max(0, m);
}

// Temps de lecture (200 mots par minute)
export const minutes = (g: Guide) => Math.max(2, Math.ceil(g.blocs.reduce((n, b) => n + b.slice(1).join(" ").split(/\s+/).length, 0) / 180));
