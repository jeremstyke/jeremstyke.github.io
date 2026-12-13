// Modèles et couleurs « premium » : 4 modèles et 4 couleurs toujours libres ; les autres se débloquent pendant 24 h
// en regardant une courte vidéo (pub récompensée). Tout le reste de l'appli est gratuit et sans limite (sauf 20 CV).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { regarderVideo } from "./pubs";

const CLE = "cvlibre.premium_jusqua", DUREE = 24 * 3600 * 1000;
let jusqua = 0;
const abonnes = new Set<(v: boolean) => void>();
const actif = () => Date.now() < jusqua;
AsyncStorage.getItem(CLE).then((v) => { jusqua = Number(v) || 0; abonnes.forEach((f) => f(actif())); }).catch(() => {});

export function usePremium() {
  const [v, setV] = useState(actif());
  useEffect(() => { abonnes.add(setV); setV(actif()); const t = setInterval(() => setV(actif()), 60000); return () => { abonnes.delete(setV); clearInterval(t); }; }, []);
  return v;
}
// Propose la vidéo ; renvoie true si c'est débloqué.
export function debloquerPremium(): Promise<boolean> {
  return new Promise((ok) => {
    Alert.alert("Modèles et couleurs premium", "Regardez une courte vidéo pour débloquer tous les modèles et toutes les couleurs pendant 24 heures. C'est gratuit.", [
      { text: "Plus tard", style: "cancel", onPress: () => ok(false) },
      { text: "Regarder la vidéo", onPress: async () => {
        const vu = await regarderVideo();
        if (vu) { jusqua = Date.now() + DUREE; AsyncStorage.setItem(CLE, String(jusqua)).catch(() => {}); abonnes.forEach((f) => f(true)); }
        ok(vu);
      } },
    ]);
  });
}
// Export Word : une courte vidéo avant chaque export.
export function videoAvantWord(): Promise<boolean> {
  return new Promise((ok) => {
    Alert.alert("Export Word", "Regardez une courte vidéo et votre fichier Word est prêt. C'est gratuit.", [
      { text: "Annuler", style: "cancel", onPress: () => ok(false) },
      { text: "Regarder la vidéo", onPress: async () => ok(await regarderVideo()) },
    ]);
  });
}
