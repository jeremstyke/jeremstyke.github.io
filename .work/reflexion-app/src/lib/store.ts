// Tout est gardé sur le téléphone (pas de compte, pas de serveur).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { K, KEYS } from "./theme";
export type Jour = Partial<Record<K, number>>;
export type State = { days: Record<string, Jour>; hour: number; notif: boolean; asked: boolean };
const KEY = "rx:v1";
let cache: State | null = null; const subs = new Set<() => void>();
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function today(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function dayOffset(n: number) { const d = new Date(); d.setDate(d.getDate() + n); return today(d); }
export async function load(): Promise<State> {
  if (cache) return cache;
  try { const s = await AsyncStorage.getItem(KEY); cache = s ? JSON.parse(s) : null; } catch { cache = null; }
  if (!cache) cache = { days: {}, hour: 19, notif: false, asked: false };
  return cache;
}
export async function save(p: Partial<State>) { const s = await load(); cache = { ...s, ...p }; await AsyncStorage.setItem(KEY, JSON.stringify(cache)); subs.forEach((f) => f()); return cache; }
export async function setScore(k: K, v: number) { const s = await load(); const d = today(); const j = { ...(s.days[d] || {}), [k]: Math.max(0, Math.min(100, Math.round(v))) }; return save({ days: { ...s.days, [d]: j } }); }
export const done = (j?: Jour) => !!j && KEYS.every((k) => typeof j[k] === "number");
export const total = (j?: Jour) => (j ? KEYS.reduce((a, k) => a + (j[k] || 0), 0) : 0);
export function streak(s: State) {
  let n = 0; let i = done(s.days[today()]) ? 0 : -1;
  while (done(s.days[dayOffset(i)])) { n++; i--; }
  return n;
}
export function best(s: State) {
  const ds = Object.keys(s.days).filter((d) => done(s.days[d])).sort(); let b = 0, cur = 0, prev = "";
  for (const d of ds) { const p = new Date(d + "T12:00:00"); p.setDate(p.getDate() - 1); cur = prev === today(p) ? cur + 1 : 1; b = Math.max(b, cur); prev = d; }
  return b;
}
