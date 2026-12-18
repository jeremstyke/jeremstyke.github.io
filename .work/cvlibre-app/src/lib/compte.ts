// Compte CVLibre facultatif (16 déc 2026, version 1.2) : le même compte que sur cvlibre.com.
// Connexion par code à 6 chiffres reçu par e-mail (fonction cvlibre-code), sans mot de passe.
// Sert à retrouver ses candidatures sur le site et à recevoir le rappel de relance par e-mail. Le CV et les lettres restent sur le téléphone.
import { L, EN, PAYS, PAGE } from "./i18n";
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

const URL_SB = "https://zltqrnflowxkycrjmhbx.supabase.co";
export const sb = createClient(URL_SB, "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr", {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

async function code(body: any) {
  const r = await fetch(URL_SB + "/functions/v1/cvlibre-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { r, j: await r.json().catch(() => ({})) };
}
// "" si tout va bien, sinon une raison : trop, reseau, erreur, code, expire...
export async function envoyerCode(email: string) {
  try { const { r } = await code(EN ? { action: "envoyer", email: email.trim(), lang: "en" } : { action: "envoyer", email: email.trim() }); return r.status === 429 ? "trop" : r.ok ? "" : "erreur"; } catch { return "reseau"; }
}
export async function verifierCode(email: string, c: string) {
  try {
    const { j } = await code({ action: "verifier", email: email.trim(), code: c.trim() });
    if (!j.ok || !j.token_hash) return j.raison || "code";
    const { error } = await sb.auth.verifyOtp({ token_hash: j.token_hash, type: "magiclink" });
    return error ? "erreur" : "";
  } catch { return "reseau"; }
}
export async function deconnecter() { await sb.auth.signOut().catch(() => {}); }
// Suppression du compte par la personne elle-même (RGPD, règle Apple 5.1.1) : efface aussi les candidatures en ligne.
export async function supprimerCompte() {
  const { error } = await sb.rpc("delete_my_account");
  if (!error) await sb.auth.signOut().catch(() => {});
  return error ? error.message : "";
}

let courant: User | null = null;
const abonnes = new Set<(u: User | null) => void>();
sb.auth.getSession().then(({ data }) => { courant = data.session?.user || null; abonnes.forEach((f) => f(courant)); }).catch(() => {});
sb.auth.onAuthStateChange((_e, s) => { courant = s?.user || null; abonnes.forEach((f) => f(courant)); });
export const utilisateur = () => courant;
export function abonnerCompte(f: (u: User | null) => void) { abonnes.add(f); return () => { abonnes.delete(f); }; }
export function useUtilisateur() {
  const [u, setU] = useState<User | null>(courant);
  useEffect(() => abonnerCompte(setU), []);
  return u;
}
