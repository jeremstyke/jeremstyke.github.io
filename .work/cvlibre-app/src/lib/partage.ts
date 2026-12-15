// 15 déc 2026 (Jeremy) : l'appli sert aussi à faire connaître CVLibre.
// Pas de mention sur les PDF (refusé par Jeremy). Après un PDF réussi (le 1er puis le 4e), on propose de conseiller CVLibre à un ami. Bouton aussi sur l'accueil.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, Share } from "react-native";

const LIEN = "https://apps.apple.com/fr/app/id6846212912";
export function conseiller() {
  Share.share({ message: "Je fais mon CV et mes lettres de motivation avec CVLibre, c'est gratuit et simple sur iPhone : " + LIEN }).catch(() => {});
}
export async function apresPdf() {
  try {
    const n = Number((await AsyncStorage.getItem("cvlibre.pdfs")) || "0") + 1;
    await AsyncStorage.setItem("cvlibre.pdfs", String(n));
    if (n !== 1 && n !== 4) return;
    setTimeout(() => Alert.alert("Votre document est prêt", "CVLibre vous a aidé ? Conseillez-le à un ami qui cherche du travail.", [
      { text: "Plus tard", style: "cancel" },
      { text: "Conseiller CVLibre", onPress: conseiller },
    ]), 800);
  } catch {}
}
