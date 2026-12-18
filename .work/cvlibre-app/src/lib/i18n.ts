// Langue de l'appli (1.4, 18 déc 2026, Jeremy) : français si l'iPhone est en français, anglais sinon (marché américain).
import { getLocales } from "expo-localization";

function langue(): "fr" | "en" {
  try {
    const l = getLocales();
    const c = (l && l[0] && (l[0].languageCode || l[0].languageTag)) || "fr";
    return String(c).toLowerCase().startsWith("fr") ? "fr" : "en";
  } catch { return "fr"; }
}

export const LANG = langue();
export const EN = LANG === "en";
/** Texte selon la langue : L("Bonjour", "Hello"). */
export const L = (fr: string, en: string) => (EN ? en : fr);
/** Pays des offres d'emploi et de l'IA : France ou États-Unis. */
export const PAYS = EN ? "US" : "FR";
/** Format de page : A4 en France, Letter aux États-Unis (points PDF). */
export const PAGE = EN ? { width: 612, height: 792 } : { width: 595, height: 842 };
