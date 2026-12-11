// Compte facultatif : connexion par code reçu par e-mail, pour garder son CV en ligne (même base que cvlibre.com).
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import type { CV } from "./store";

export const sb = createClient("https://zltqrnflowxkycrjmhbx.supabase.co", "sb_publishable_KVXGhm7oHvaymjzOZyfp6A_03X6EcXr", {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

export async function envoyerCode(email: string) {
  const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, data: { lang: "fr", app: "ios" } } });
  return error ? error.message : "";
}
export async function verifierCode(email: string, code: string) {
  const { error } = await sb.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
  return error ? error.message : "";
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
export async function enregistrerCV(cv: CV, id?: string): Promise<{ id?: string; error?: string }> {
  const u = await utilisateur(); if (!u) return { error: "Connectez-vous d'abord." };
  const title = cv.name.trim() ? "CV " + cv.name.trim() : "Mon CV";
  const data = { ...cv, photo: "" }; // la photo reste sur le téléphone
  const q = id ? sb.from("cvs").update({ title, data }).eq("id", id).select("id") : sb.from("cvs").insert({ user_id: u.id, title, data }).select("id");
  const { data: r, error } = await q;
  if (error) return { error: /cv_limit/.test(error.message) ? "Le compte gratuit garde 1 CV en ligne : remplacez celui qui existe." : "Enregistrement impossible. Réessayez." };
  return { id: (r as any)?.[0]?.id };
}
export async function supprimerCompte() {
  const { error } = await sb.rpc("delete_my_account");
  if (!error) await sb.auth.signOut();
  return error ? error.message : "";
}
