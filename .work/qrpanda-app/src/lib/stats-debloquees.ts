// Statistiques des QR codes modifiables : visibles 24 h après une courte vidéo (pub récompensée).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { regarderVideo } from "./pubs";

const CLE = "qrp_stats_jusqua", DUREE = 24 * 3600 * 1000;
let jusqua = 0;
const abonnes = new Set<(v: boolean) => void>();
const actif = () => Date.now() < jusqua;
AsyncStorage.getItem(CLE).then((v) => { jusqua = Number(v) || 0; abonnes.forEach((f) => f(actif())); }).catch(() => {});

export function useStatsVisibles() {
  const [v, setV] = useState(actif());
  useEffect(() => { abonnes.add(setV); setV(actif()); const t = setInterval(() => setV(actif()), 60000); return () => { abonnes.delete(setV); clearInterval(t); }; }, []);
  return v;
}
export async function debloquerStats() {
  if (!(await regarderVideo())) return false;
  jusqua = Date.now() + DUREE; AsyncStorage.setItem(CLE, String(jusqua)).catch(() => {}); abonnes.forEach((f) => f(true));
  return true;
}
