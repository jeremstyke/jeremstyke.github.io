// Same server as the Telegram bot @JetboxMailBot (Supabase function tmail).
const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/tmail";

export type Msg = { id: number; from: string; subject: string; preview: string; at: string };
export type Att = { id: number; name: string; ctype: string; size: number };
export type Full = { id: number; from: string; subject: string; text: string; html: string; at: string; atts: Att[] };

async function get<T>(path: string): Promise<T> {
  const r = await fetch(API + path, { headers: { "Cache-Control": "no-store" } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "network");
  return j as T;
}

export const inbox = (a: string) => get<{ msgs: Msg[]; reserved?: boolean }>("/box?a=" + encodeURIComponent(a)).then((j) => j.msgs || []);
export const message = (a: string, id: number) => get<Full>("/msg?a=" + encodeURIComponent(a) + "&id=" + id);
export const attUrl = (a: string, id: number) => API + "/att?a=" + encodeURIComponent(a) + "&id=" + id;
export async function remove(a: string, id: number) {
  await fetch(API + "/del?a=" + encodeURIComponent(a) + "&id=" + id, { method: "POST" });
}
// Is this name free to use? A name kept by someone else answers "private".
export async function isFree(a: string) {
  try { await inbox(a); return true; } catch (e) { return String((e as Error).message) !== "private"; }
}
// Welcome email (with the NordVPN tip) in each new, empty address. The server skips it if the box already has mail.
export function welcome(a: string) {
  fetch(API + "/new?lang=en&a=" + encodeURIComponent(a), { method: "POST" }).catch(() => {});
}
