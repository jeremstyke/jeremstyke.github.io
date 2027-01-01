// Hopl : même serveur que l'ancien site Hoplien (fonction Supabase hop). Les liens courts sont en hoplien.fr.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FR } from "./i18n";
const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/hop";
export type Lien = { code: string; url: string; created_at: string; clicks: number; last_click: string | null; statut: string; jours: Record<string, number> };
export type Moi = { ok: boolean; email: string; liens: Lien[] };

async function post(body: Record<string, unknown>) {
  let r: Response;
  try { r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
  catch { throw new Error("reseau"); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.ok === false) { const e = new Error(j.raison || "serveur") as Error & { reste?: number }; e.reste = j.reste; throw e; }
  return j;
}

// session : jeton du compte, et liens faits sans compte (rattachés au compte à la connexion)
const K = "hoplien:v1";
type S = { t: string; email: string; anon: { code: string; cle: string }[] };
let cache: S | null = null;
const subs = new Set<() => void>();
export async function session(): Promise<S> {
  if (cache) return cache;
  try { const v = await AsyncStorage.getItem(K); if (v) cache = JSON.parse(v); } catch { /* premier lancement */ }
  if (!cache) cache = { t: "", email: "", anon: [] };
  return cache;
}
async function save(s: S) { cache = { ...s }; subs.forEach((f) => f()); try { await AsyncStorage.setItem(K, JSON.stringify(cache)); } catch { /* ignore */ } }
export const onSession = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export async function creer(url: string, alias: string) {
  const s = await session();
  const j = await post({ action: "creer", url, ...(alias ? { alias } : {}), ...(s.t ? { t: s.t } : {}) });
  if (!s.t && j.cle) await save({ ...s, anon: [{ code: j.code, cle: j.cle }, ...s.anon].slice(0, 100) });
  return j as { code: string; court: string; url: string };
}
export const envoyerCode = (email: string) => post({ action: "connexion", email, lang: FR ? "fr" : "en" });
export async function verifier(email: string, code: string) {
  const j = await post({ action: "verifier", email, code });
  const s = await session();
  await save({ ...s, t: j.t, email: email.trim().toLowerCase() });
  return j;
}
export async function moi(): Promise<Moi | null> {
  const s = await session();
  if (!s.t) return null;
  try {
    const j = await post({ action: "moi", t: s.t, liens: s.anon });
    if (s.anon.length) await save({ ...s, anon: [] });
    return j as Moi;
  } catch (e) { if ((e as Error).message === "jeton") await save({ ...s, t: "", email: "" }); throw e; }
}
export async function supprimer(code: string) { const s = await session(); return post({ action: "supprimer", t: s.t, code }); }
export async function deconnexion() { const s = await session(); await save({ ...s, t: "", email: "" }); }
export async function supprimerCompte() { const s = await session(); await post({ action: "supprimer_compte", t: s.t }); await save({ t: "", email: "", anon: [] }); }
// derniers liens chargés (partagés entre l'accueil et la page d'un lien)
export const memo: { liens: Lien[] } = { liens: [] };
