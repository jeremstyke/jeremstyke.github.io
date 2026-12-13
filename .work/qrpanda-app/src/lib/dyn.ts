// QR codes modifiables (dynamiques), comme sur qrcodegratuit.org : même compte, même serveur (fonction qrdyn).
// Le QR code contient https://qrcodegratuit.org/r/<id> ; on change la destination quand on veut, et on voit les scans.
import AsyncStorage from "@react-native-async-storage/async-storage";

const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qrdyn";
export const lienDyn = (id: string) => "https://qrcodegratuit.org/r/" + id;
export type CodeDyn = { id: string; nom: string; dest: string; scans?: number };
const MSG: Record<string, string> = { email: "Adresse e-mail invalide.", limite: "Trop de demandes. Réessayez dans une heure.", expire: "Code expiré. Demandez-en un nouveau.", essais: "Trop d'essais. Demandez un nouveau code.", code: "Code incorrect.", vide: "Entrez un lien.", long: "Lien trop long.", invalide: "Lien invalide.", protocole: "Le lien doit commencer par http ou https.", boucle: "Ce lien pointe vers QR Code Gratuit lui-même.", interdit: "Ce site n'est pas accepté.", dangereux: "Ce lien est signalé comme dangereux par Google.", max: "Vous avez créé 50 QR codes en 24 h (limite anti-spam). Réessayez demain.", jeton: "Session expirée, reconnectez-vous.", serveur: "Pas de connexion ou erreur du serveur. Réessayez.", pro: "La création de QR codes modifiables fait partie de QR Code Panda Pro." };
export const message = (j: any) => MSG[j?.raison] || "Une erreur est survenue.";

let T: string | null = null;
export async function jeton() { if (T === null) T = (await AsyncStorage.getItem("qrd_t")) || ""; return T; }
async function api(o: Record<string, unknown>): Promise<any> {
  const t = await jeton(); if (t && !o.t) o.t = t;
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
    const j = await r.json();
    if (j?.raison === "jeton") { T = ""; await AsyncStorage.removeItem("qrd_t"); }
    return j;
  } catch { return { ok: false, raison: "serveur" }; }
}
export const envoyerCode = (email: string) => api({ action: "connexion", email: email.trim(), lang: "fr" });
export async function verifierCode(email: string, code: string) {
  const j = await api({ action: "verifier", email: email.trim(), code: code.trim(), lang: "fr" });
  if (j.ok && j.t) { T = j.t; await AsyncStorage.setItem("qrd_t", j.t); }
  return j;
}
export const moi = () => api({ action: "moi" }) as Promise<{ ok: boolean; email?: string; codes?: CodeDyn[]; raison?: string }>;
// Transaction Apple signée de l'abonnement Pro, vérifiée par le serveur à chaque création
let APPLE = "";
export const setApple = (jws: string) => { APPLE = jws || ""; };
export const creer = (nom: string, dest: string) => api({ action: "creer", nom, dest, apple: APPLE });
export const modifier = (id: string, nom: string, dest: string) => api({ action: "modifier", id, nom, dest });
export const supprimer = (id: string) => api({ action: "supprimer", id });
export const stats = (id: string) => api({ action: "stats", id });
export async function deconnecter() { T = ""; await AsyncStorage.removeItem("qrd_t"); }
export async function supprimerCompte() { const j = await api({ action: "supprimer_compte" }); if (j.ok) await deconnecter(); return j; }
