// Modèles et couleurs « premium » : 4 modèles et 4 couleurs toujours libres. Chaque autre modèle ou couleur
// se débloque pour toujours en regardant une courte vidéo (pub récompensée), un par un (décision du 13 déc 2026).
// L'export Word demande une courte vidéo à chaque fois. Tout le reste de l'appli est gratuit.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { regarderVideo } from "./pubs";

const CLE = "cvlibre.debloques";
let debloques = new Set<string>();
const abonnes = new Set<(s: Set<string>) => void>();
AsyncStorage.getItem(CLE).then((v) => { try { debloques = new Set(JSON.parse(v || "[]")); } catch {} abonnes.forEach((f) => f(debloques)); }).catch(() => {});

// Ce qui est débloqué : clés « tpl:prestige », « couleur:#6d28d9 »...
export function useDebloques() {
  const [s, setS] = useState(debloques);
  useEffect(() => { abonnes.add(setS); setS(debloques); return () => { abonnes.delete(setS); }; }, []);
  return s;
}
// Propose la vidéo pour un modèle ou une couleur ; renvoie true si c'est débloqué.
export function debloquer(cle: string, nom: string): Promise<boolean> {
  return new Promise((ok) => {
    Alert.alert(nom, "Regardez une courte vidéo pour débloquer « " + nom + " ». Il restera débloqué pour toujours. C'est gratuit.", [
      { text: "Plus tard", style: "cancel", onPress: () => ok(false) },
      { text: "Regarder la vidéo", onPress: async () => {
        const vu = await regarderVideo();
        if (vu) { debloques = new Set(debloques).add(cle); AsyncStorage.setItem(CLE, JSON.stringify([...debloques])).catch(() => {}); abonnes.forEach((f) => f(debloques)); }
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
