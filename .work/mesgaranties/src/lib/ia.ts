// Appels à l'IA (lecture du ticket, lettre de réclamation) via la fonction Supabase « garanties ».
// Aucun compte : un identifiant aléatoire par téléphone sert seulement à compter les utilisations du mois.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import type { Achat } from "./achats";

const URL_IA = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/garanties";

let appareil = "";
export async function idAppareil() {
  if (appareil) return appareil;
  appareil = (await AsyncStorage.getItem("mg_appareil")) || "";
  if (!appareil) {
    appareil = Crypto.randomUUID();
    await AsyncStorage.setItem("mg_appareil", appareil);
  }
  return appareil;
}

export class ErreurIA extends Error {
  constructor(public code: string, message: string) { super(message); }
}

async function appeler(corps: Record<string, unknown>, delai = 60000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), delai);
  try {
    const r = await fetch(URL_IA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...corps, appareil: await idAppareil() }),
      signal: ctrl.signal,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) {
      const code = j.error || "reseau";
      const msg =
        code === "limite" ? "Vous avez utilisé toutes vos lectures gratuites de ce mois. Elles reviennent le 1er du mois prochain. Vous pouvez toujours remplir l'achat à la main."
        : code === "occupe" ? "Le service est très demandé en ce moment. Réessayez dans quelques minutes, ou remplissez l'achat à la main."
        : code === "format" ? "Cette image n'a pas pu être lue. Essayez une autre photo, bien à plat et bien éclairée."
        : "La lecture n'a pas abouti. Vérifiez votre connexion et réessayez, ou remplissez l'achat à la main.";
      throw new ErreurIA(code, msg);
    }
    return j;
  } catch (e) {
    if (e instanceof ErreurIA) throw e;
    throw new ErreurIA("reseau", "Pas de connexion. Vérifiez votre réseau et réessayez, ou remplissez l'achat à la main.");
  } finally {
    clearTimeout(t);
  }
}

export type Lecture = {
  lisible: boolean;
  produit: string | null;
  marque: string | null;
  modele: string | null;
  magasin: string | null;
  date: string | null;
  prix: number | null;
  devise: string;
  en_ligne: boolean | null;
  garantie_mois: number | null;
  categorie: string;
  articles: { produit: string; marque: string | null; modele: string | null; prix: number | null; categorie: string }[];
  reste: number;
};

export async function lireTicket(dataUrl: string): Promise<Lecture> {
  return appeler({ action: "lire", image: dataUrl });
}

export async function ecrireLettre(a: Achat, panne: string, demande: string, nom: string): Promise<{ lettre: string; reste: number }> {
  return appeler({
    action: "lettre",
    achat: { produit: a.produit, marque: a.marque, modele: a.modele, magasin: a.magasin, date: a.date, prix: a.prix, devise: a.devise, en_ligne: a.enLigne },
    panne, demande, nom,
  });
}

export async function quota(): Promise<{ lectures: number; lettres: number; max_lectures: number; max_lettres: number } | null> {
  try { return await appeler({ action: "quota" }, 15000); } catch { return null; }
}
