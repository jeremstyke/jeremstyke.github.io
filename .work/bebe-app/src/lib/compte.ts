// Compte facultatif de Tibou : suivi bébé (2 janv. 2027, Jeremy : « proposer tout au long du parcours de créer un compte pour sauvegarder tout,
// synchroniser s'ils changent de téléphone et garder leurs photos pour toujours »). Une adresse e-mail et un code à 6 chiffres, pas de mot de passe.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { lire, restaurer, setCompte } from "./store";

const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/msb-compte";
const CLE = "sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe"; // clé publique

export const emailValide = (e: string) => /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i.test(e.trim());

async function appel(corps: any): Promise<{ ok: boolean; raison?: string; [k: string]: any }> {
  try {
    const r = await fetch(FN, { method: "POST", headers: { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" }, body: JSON.stringify(corps) });
    return await r.json().catch(() => ({ ok: false, raison: "reseau" }));
  } catch { return { ok: false, raison: "reseau" }; }
}

export const MESSAGES: Record<string, string> = {
  email: "Cette adresse e-mail ne semble pas valide.",
  trop: "Trop de codes demandés. Réessaie dans une heure.",
  inconnu: "Aucun compte avec cette adresse. Vérifie l'adresse, ou commence un nouveau suivi.",
  code: "Ce code n'est pas le bon. Vérifie le dernier e-mail reçu.",
  expire: "Ce code a expiré. Demande un nouveau code.",
  essais: "Trop d'essais. Demande un nouveau code.",
  retire: "Ce compte a été retiré de la famille par un parent.",
  membre: "Impossible de relier le compte pour l'instant. Réessaie dans un moment.",
  reseau: "Pas de connexion. Vérifie ton réseau et réessaie.",
};
export const message = (raison?: string) => MESSAGES[raison || ""] || "Un souci est survenu. Réessaie dans un moment.";

export async function envoyerCode(email: string, intention: "creer" | "retrouver") {
  return appel({ action: "code", email: email.trim().toLowerCase(), intention });
}
// Relie l'adresse au membre de ce téléphone
export async function creerCompte(email: string, code: string) {
  const p = lire().profil; if (!p) return { ok: false, raison: "membre" };
  const r = await appel({ action: "lier", email: email.trim().toLowerCase(), code, f: p.famille, m: p.moi.id });
  if (r.ok) { await setCompte(r.email); AsyncStorage.removeItem(PLUS_TARD).catch(() => {}); }
  return r;
}
// Nouveau téléphone : retrouve la famille, le membre, et toutes les données
export async function retrouverCompte(email: string, code: string) {
  const r = await appel({ action: "retrouver", email: email.trim().toLowerCase(), code });
  if (!r.ok) return r;
  try { await restaurer(r.famille, r.moi, r.email); } catch { return { ok: false, raison: "reseau" }; }
  return r;
}
export async function oublierCompte() {
  const p = lire().profil; if (!p) return;
  await appel({ action: "supprimer", f: p.famille, m: p.moi.id });
  await setCompte(null);
}

// « Plus tard » : on ne repropose pas la carte pendant quelques jours
const PLUS_TARD = "msb.compte.plusTard";
export async function plusTard() { await AsyncStorage.setItem(PLUS_TARD, String(Date.now())).catch(() => {}); }
export async function peutProposer(jours = 3): Promise<boolean> {
  if (lire().compte || lire().profil?.moi.role === "garde") return false;
  const v = await AsyncStorage.getItem(PLUS_TARD).catch(() => null);
  return !v || Date.now() - Number(v) > jours * 86400000;
}
