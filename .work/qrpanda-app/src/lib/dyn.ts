// QR codes dynamiques (31 déc 2026, Jeremy : gratuits dans l'appli) : même serveur que le site (fonction qrdyn),
// le QR code contient https://qrcodegratuit.org/r/<id> et la destination se change après impression.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LANGUE } from "./i18n";
const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qrdyn";
const K = "qrpanda.dyn.jeton";
export const L = (fr: string, en: string) => (LANGUE === "fr" ? fr : en);
export const lienDyn = (id: string) => "https://qrcodegratuit.org/r/" + id;
let jeton: string | null = null, lu = false;
const ecoute = new Set<(c: boolean) => void>();
export async function connecte() { if (!lu) { jeton = await AsyncStorage.getItem(K).catch(() => null); lu = true; } return !!jeton; }
export function surConnexion(f: (c: boolean) => void) { ecoute.add(f); return () => { ecoute.delete(f); }; }
async function poser(t: string | null) { jeton = t; lu = true; if (t) await AsyncStorage.setItem(K, t); else await AsyncStorage.removeItem(K); ecoute.forEach((f) => f(!!t)); }
export async function api(o: any): Promise<any> {
  await connecte();
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...o, ...(jeton && !o.t ? { t: jeton } : {}), lang: LANGUE }) });
    const j = await r.json();
    if (j && j.raison === "jeton") await poser(null);
    return j || { ok: false };
  } catch { return { ok: false, raison: "serveur" }; }
}
export const MSG: Record<string, string> = {
  email: L("Adresse e-mail invalide.", "Invalid email address."), limite: L("Trop de demandes. Réessayez dans une heure.", "Too many requests. Try again in an hour."),
  expire: L("Code expiré. Demandez-en un nouveau.", "Code expired. Ask for a new one."), essais: L("Trop d'essais. Demandez un nouveau code.", "Too many attempts. Ask for a new code."),
  code: L("Code incorrect.", "Wrong code."), vide: L("Entrez un lien.", "Enter a link."), jeton: L("Connectez-vous pour continuer.", "Sign in to continue."),
  serveur: L("Connexion impossible. Réessayez.", "Unable to connect. Try again."),
};
export const erreur = (j: any) => MSG[j && j.raison] || L("Une erreur est survenue.", "Something went wrong.");
export async function envoyerCode(email: string) { return api({ action: "connexion", email }); }
export async function verifierCode(email: string, code: string) { const j = await api({ action: "verifier", email, code }); if (j.ok && j.t) await poser(j.t); return j; }
export async function deconnecter() { await poser(null); }
export async function supprimerCompte() { const j = await api({ action: "supprimer_compte" }); if (j.ok) await poser(null); return j; }
export async function creerDyn(nom: string, dest: string) { return api({ action: "creer", nom, dest }); }
export async function modifierDyn(id: string, nom: string, dest: string) { return api({ action: "modifier", id, nom, dest }); }
export async function statsDyn(id: string) { return api({ action: "stats", id }); }
export async function moi() { return api({ action: "moi" }); }
