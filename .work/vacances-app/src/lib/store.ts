// Réglages enregistrés sur le téléphone (aucun compte, aucun serveur).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Per } from "./vacdata";
export type S = { dep: string | null; rappels: boolean; asked: boolean; cal: string[]; live: Record<string, { at: number; l: Per[] }>; opens: number; rated: boolean };
const K = "vac:v1";
const D: S = { dep: null, rappels: false, asked: false, cal: [], live: {}, opens: 0, rated: false };
export async function load(): Promise<S> { try { const t = await AsyncStorage.getItem(K); return { ...D, ...(t ? JSON.parse(t) : {}) }; } catch { return { ...D }; } }
export async function save(p: Partial<S>) { const s = await load(); const n = { ...s, ...p }; try { await AsyncStorage.setItem(K, JSON.stringify(n)); } catch { } return n; }
