// Langue (18 déc 2026, Jeremy) : français si l'iPhone est en français, anglais sinon.
import { getLocales } from "expo-localization";

function langue(): "fr" | "en" {
  try {
    const l = getLocales();
    const c = (l && l[0] && (l[0].languageCode || l[0].languageTag)) || "en";
    return String(c).toLowerCase().startsWith("fr") ? "fr" : "en";
  } catch { return "en"; }
}

export const EN = langue() === "en";
/** Texte selon la langue : L("Bonjour", "Hello"). */
export const L = (fr: string, en: string) => (EN ? en : fr);
