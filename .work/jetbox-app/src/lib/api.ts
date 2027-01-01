// Same server as the Jetbox Mail website (Supabase function tmail).
import AsyncStorage from "@react-native-async-storage/async-storage";
const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/tmail";
const DEV = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/tdevice";

// 1 Jan 2027 (Jeremy): a hidden id for this phone, no email needed. A chosen name is reserved for this phone
// (one per phone): only this phone can read its inbox. Random addresses stay open to anyone who knows them.
const TK = "jetbox:tok";
let TOK: string | null | undefined;
async function token(create = false) {
  if (TOK === undefined) { try { TOK = await AsyncStorage.getItem(TK); } catch (_) { TOK = null; } }
  if (!TOK && create) {
    const r = await fetch(DEV, { method: "POST" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.token) throw new Error(j.error || "network");
    TOK = j.token as string; try { await AsyncStorage.setItem(TK, TOK); } catch (_) { /* ignore */ }
  }
  return TOK || null;
}
export async function authHeaders(): Promise<Record<string, string>> { const t = await token(); return t ? { Authorization: "Bearer " + t } : {}; }

export type Msg = { id: number; from: string; subject: string; preview: string; at: string };
export type Att = { id: number; name: string; ctype: string; size: number };
export type Full = { id: number; from: string; subject: string; text: string; html: string; at: string; atts: Att[] };

async function get<T>(path: string): Promise<T> {
  const r = await fetch(API + path, { headers: { "Cache-Control": "no-store", ...(await authHeaders()) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "network");
  return j as T;
}

export const inbox = (a: string) => get<{ msgs: Msg[]; reserved?: boolean }>("/box?a=" + encodeURIComponent(a)).then((j) => j.msgs || []);
export const message = (a: string, id: number) => get<Full>("/msg?a=" + encodeURIComponent(a) + "&id=" + id);
export const attUrl = (a: string, id: number) => API + "/att?a=" + encodeURIComponent(a) + "&id=" + id;
export async function remove(a: string, id: number) {
  await fetch(API + "/del?a=" + encodeURIComponent(a) + "&id=" + id, { method: "POST", headers: await authHeaders() });
}
// Reserve a chosen name for this phone. Errors: "taken", "limit" (already one name), "addr", "network".
async function post<T>(path: string, body: unknown): Promise<T> {
  const t = await token(true);
  const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error === "private" ? "taken" : j.error || "network");
  return j as T;
}
export type Me = { addrs: string[]; max: number };
export const reserve = (a: string) => post<Me>("/reserve", { addr: a });
export const release = (a: string) => post<Me>("/release", { addr: a });
export async function mine(): Promise<string[]> {
  if (!(await token())) return [];
  try { const j = await get<Me>("/me"); return j.addrs || []; } catch (_) { return []; }
}
// Welcome email (with the NordVPN tip) in each new, empty address. The server skips it if the box already has mail.
export function welcome(a: string) {
  fetch(API + "/new?lang=en&a=" + encodeURIComponent(a), { method: "POST" }).catch(() => {});
}

// 14 Dec 2026: "this address did not work on a site" (sites that refuse temp mail domains).
export async function report(site: string, a: string) {
  const r = await fetch(API + "/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ site, addr: a, domain: "jetboxmail.com", src: "ios" }) });
  if (!r.ok) throw new Error(r.status === 400 ? "site" : "net");
}
