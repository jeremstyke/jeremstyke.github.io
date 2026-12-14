// Serveur du jeu (fonction Supabase "opt"). Le joueur est reconnu par un identifiant et un secret gardés sur le téléphone.
import AsyncStorage from "@react-native-async-storage/async-storage";

const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/opt";
const KEY = "opt:me:v1";
export type Me = { id: string; secret: string; nick: string; cc: string };
export type State = {
  season: { id: number; name: string; object: string; goal: number; total: number };
  next: { name: string; object: string } | null;
  me: { nick: string; cc: string; taps: number; season_taps: number; rank_in_country: number };
  country: { cc: string; pts: number; rank: number; today: number; today_goal: number; players: number };
  nations: { cc: string; pts: number }[];
  duel: { a: string; b: string; ends: string; a_pts: number; b_pts: number } | null;
  duel_wins: number;
  top_players: { id: string; nick: string; taps: number }[];
  seasons: { id: number; name: string; object: string; done: boolean; winner: string | null; mine: number }[];
  now: string;
};

let me: Me | null = null;
export async function loadMe() {
  if (me) return me;
  try { const s = await AsyncStorage.getItem(KEY); if (s) me = JSON.parse(s); } catch { /* rien */ }
  return me;
}
async function saveMe(m: Me | null) { me = m; try { m ? await AsyncStorage.setItem(KEY, JSON.stringify(m)) : await AsyncStorage.removeItem(KEY); } catch { /* rien */ } }

async function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "network");
  return j as T;
}
const auth = () => ({ id: me?.id, secret: me?.secret });

function secret() { const c = "abcdefghijklmnopqrstuvwxyz0123456789"; let s = ""; for (let i = 0; i < 40; i++) s += c[Math.floor(Math.random() * c.length)]; return s; }
export async function join(nick: string, cc: string) {
  const s = secret();
  const { id } = await post<{ id: string }>("/join", { nick, cc, secret: s });
  await saveMe({ id, secret: s, nick, cc });
  return me!;
}
export const state = () => post<State>("/state", auth());
export const tap = (n: number) => post<{ ok: number }>("/tap", { ...auth(), n });
export async function rename(nick: string) { await post("/nick", { ...auth(), nick }); await saveMe({ ...me!, nick }); }
export async function moveCountry(cc: string) { await post("/country", { ...auth(), cc }); await saveMe({ ...me!, cc }); }
export const report = (target: string) => post("/report", { ...auth(), target });
export async function deleteAccount() { await post("/delete", auth()); await saveMe(null); }
