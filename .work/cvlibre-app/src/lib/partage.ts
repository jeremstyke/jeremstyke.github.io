// 15 déc 2026 (Jeremy) : l'appli sert aussi à faire connaître CVLibre.
// 1. Mention discrète « Créé avec CVLibre » en bas des PDF (CV et lettre), que l'on peut retirer.
// 2. Après un PDF réussi (le 1er puis le 4e), on propose de conseiller CVLibre à un ami. Bouton aussi sur l'accueil.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Alert, Share } from "react-native";

const LIEN = "https://apps.apple.com/fr/app/id6846212912";
let mention = true;
const abonnes = new Set<(v: boolean) => void>();
AsyncStorage.getItem("cvlibre.mention").then((v) => { if (v === "0") { mention = false; abonnes.forEach((f) => f(false)); } }).catch(() => {});
export const mentionActive = () => mention;
export function useMention(): [boolean, (v: boolean) => void] {
  const [m, setM] = useState(mention);
  useEffect(() => { abonnes.add(setM); return () => { abonnes.delete(setM); }; }, []);
  return [m, (v: boolean) => { mention = v; abonnes.forEach((f) => f(v)); AsyncStorage.setItem("cvlibre.mention", v ? "1" : "0").catch(() => {}); }];
}
export const MENTION_HTML = `<div style="position:fixed;right:8mm;bottom:4mm;font:7pt Helvetica,Arial,sans-serif;color:#9aa3b2;letter-spacing:.2px">Créé avec CVLibre</div>`;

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
