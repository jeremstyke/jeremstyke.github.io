import React from "react";
// Compte facultatif : connexion par code reçu par e-mail, pour garder son CV en ligne (même base que cvlibre.com).
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import type { CV, Lettre } from "./store";

export const sb = createClient("https://zltqrnflowxkycrjmhbx.supabase.co", "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr", {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// Le code arrive dans un e-mail CVLibre (fonction cvlibre-code, envoi par Resend), sans lien à cliquer.
export async function envoyerCode(email: string) {
  try {
    const r = await fetch("https://zltqrnflowxkycrjmhbx.supabase.co/functions/v1/cvlibre-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "envoyer", email: email.trim() }) });
    if (r.status === 429) return "trop";
    return r.ok ? "" : "erreur";
  } catch { return "reseau"; }
}
export async function verifierCode(email: string, code: string) {
  try {
    const r = await fetch("https://zltqrnflowxkycrjmhbx.supabase.co/functions/v1/cvlibre-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verifier", email: email.trim(), code: code.trim() }) });
    const j = await r.json();
    if (!j.ok || !j.token_hash) return j.raison || "code";
    const { error } = await sb.auth.verifyOtp({ token_hash: j.token_hash, type: "magiclink" });
    return error ? error.message : "";
  } catch { return "reseau"; }
}
export async function utilisateur() { const { data } = await sb.auth.getSession(); return data.session?.user || null; }
export async function deconnecter() { await sb.auth.signOut(); }

export type CvEnLigne = { id: string; title: string; updated_at: string };
export async function mesCV(): Promise<CvEnLigne[]> {
  const { data } = await sb.from("cvs").select("id,title,updated_at").order("updated_at", { ascending: false });
  return (data as any) || [];
}
export async function chargerCV(id: string): Promise<CV | null> {
  const { data } = await sb.from("cvs").select("data").eq("id", id).single();
  return (data as any)?.data || null;
}
export async function enregistrerCV(cv: CV, id?: string): Promise<{ id?: string; error?: string; limite?: boolean }> {
  const u = await utilisateur(); if (!u) return { error: "Connectez-vous d'abord." };
  const title = cv.name.trim() ? "CV " + cv.name.trim() : "Mon CV";
  const data = { ...cv, photo: "" }; // la photo reste sur le téléphone
  const q = id ? sb.from("cvs").update({ title, data }).eq("id", id).select("id") : sb.from("cvs").insert({ user_id: u.id, title, data }).select("id");
  const { data: r, error } = await q;
  // 15 déc 2026 : en gratuit, le compte garde 1 CV en ligne ; les autres (jusqu'à 5) restent simplement sur le téléphone, sans erreur.
  if (error) return /cv_limit/.test(error.message) ? { limite: true } : { error: "Enregistrement impossible. Réessayez." };
  return { id: (r as any)?.[0]?.id };
}
// Lettres de motivation en ligne (même table et même format que cvlibre.com)
export type LettreEnLigne = { id: string; title: string; updated_at: string };
export async function mesLettres(): Promise<LettreEnLigne[]> {
  const { data } = await sb.from("letters").select("id,title,updated_at").order("updated_at", { ascending: false });
  return (data as any) || [];
}
export async function chargerLettre(id: string): Promise<Lettre | null> {
  const { data } = await sb.from("letters").select("data").eq("id", id).single();
  return (data as any)?.data || null;
}
export async function enregistrerLettre(l: Lettre, id?: string): Promise<{ id?: string; error?: string }> {
  const u = await utilisateur(); if (!u) return { error: "Connectez-vous d'abord." };
  const title = ("Lettre " + ((l.company || l.job || "").trim() || "sans nom")).slice(0, 60);
  const data = { ...l, title };
  const q = id ? sb.from("letters").update({ title, data }).eq("id", id).select("id") : sb.from("letters").insert({ user_id: u.id, title, data }).select("id");
  const { data: r, error } = await q;
  if (error) return { error: /letter_limit/.test(error.message) ? "Vous avez atteint la limite de lettres : supprimez-en une sur cvlibre.com." : "Enregistrement impossible. Réessayez." };
  return { id: (r as any)?.[0]?.id };
}
// Supprimer un CV ou une lettre enregistrés en ligne (ceux du compte connecté seulement).
export async function supprimerCVEnLigne(id: string) { const { error } = await sb.from("cvs").delete().eq("id", id); return error ? error.message : ""; }
export async function supprimerLettreEnLigne(id: string) { const { error } = await sb.from("letters").delete().eq("id", id); return error ? error.message : ""; }

// CVLibre+ acheté sur l'iPhone : la transaction signée par Apple est vérifiée par le serveur (fonction cvlibre-plus),
// qui débloque CVLibre+ sur le compte (aussi sur cvlibre.com). Une fois par compte et par achat.
export async function activerPlus() {
  try {
    const jws = await AsyncStorage.getItem("cvlibre.pro_jws"); const u = await utilisateur();
    if (!jws || !u) return;
    const deja = await AsyncStorage.getItem("cvlibre.plus_compte");
    if (deja === u.id) return;
    const { error } = await sb.functions.invoke("cvlibre-plus", { body: { jws } });
    if (!error) await AsyncStorage.setItem("cvlibre.plus_compte", u.id);
  } catch {}
}

export async function supprimerCompte() {
  const { error } = await sb.rpc("delete_my_account");
  if (!error) await sb.auth.signOut();
  return error ? error.message : "";
}

// 15 déc 2026 : conseils CV par e-mail, seulement si la personne coche la case (fonction cvlibre-mails, désinscription en un clic).
async function mails(body: any) {
  const { data } = await sb.auth.getSession(); const t = data.session?.access_token; if (!t) return null;
  try { const r = await fetch("https://zltqrnflowxkycrjmhbx.supabase.co/functions/v1/cvlibre-mails", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify(body) }); const j = await r.json(); return j.ok ? !!j.optin : null; } catch { return null; }
}
export const mailsEtat = () => mails({ action: "etat" });
export const mailsChoix = (oui: boolean) => mails({ action: "optin", optin: oui, source: "ios" });
// Connecté ou non (pour l'accueil).
export function useConnecte() {
  const [c, setC] = React.useState(false);
  React.useEffect(() => {
    sb.auth.getSession().then(({ data }) => setC(!!data.session)).catch(() => {});
    const { data: l } = sb.auth.onAuthStateChange((_e, s) => setC(!!s));
    return () => l.subscription.unsubscribe();
  }, []);
  return c;
}
