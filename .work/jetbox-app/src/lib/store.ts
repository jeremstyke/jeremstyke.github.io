// Addresses and read messages, kept on the phone only.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { welcome } from "./api";

export type Box = { local: string; created: number };
type State = { current: string; boxes: Box[]; seen: Record<string, number[]> };
const KEY = "jetbox:v1";
let cache: State | null = null;
const subs = new Set<() => void>();

export const VALID = /^[a-z0-9][a-z0-9._-]{2,39}$/;
const RESERVED = new Set(["contact", "noreply", "no-reply", "admin", "abuse", "postmaster", "support", "hostmaster", "webmaster", "root", "security", "info", "mailer-daemon"]);
export const okName = (s: string) => VALID.test(s) && !RESERVED.has(s) && !s.startsWith("alt.");

export function randomName() {
  const c = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 10; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}

export async function load(): Promise<State> {
  if (cache) return cache;
  try { const t = await AsyncStorage.getItem(KEY); if (t) cache = JSON.parse(t); } catch (_) { /* first launch */ }
  if (!cache) cache = { current: "", boxes: [], seen: {} };
  return cache;
}
async function save(s: State) {
  cache = { ...s };
  subs.forEach((f) => f());
  try { await AsyncStorage.setItem(KEY, JSON.stringify(cache)); } catch (_) { /* ignore */ }
}
export function subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; }

export async function use(local: string) {
  const s = await load();
  const isNew = !s.boxes.some((b) => b.local === local);
  const boxes = isNew ? [{ local, created: Date.now() }, ...s.boxes].slice(0, 30) : s.boxes;
  await save({ ...s, current: local, boxes });
  if (isNew) welcome(local);
}
export async function forget(local: string) {
  const s = await load();
  const boxes = s.boxes.filter((b) => b.local !== local);
  const seen = { ...s.seen }; delete seen[local];
  await save({ ...s, boxes, seen, current: s.current === local ? (boxes[0]?.local || "") : s.current });
}
export async function markSeen(local: string, id: number) {
  const s = await load();
  const l = s.seen[local] || [];
  if (l.includes(id)) return;
  await save({ ...s, seen: { ...s.seen, [local]: [id, ...l].slice(0, 300) } });
}
