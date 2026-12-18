// Suivi de candidatures (16 déc 2026) : gardé sur ce téléphone, comme le reste de l'appli.
// Une notification locale (sans serveur, sans compte) arrive à 9 h le jour où une candidature est à relancer.
import { L, EN, PAYS, PAGE } from "./i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { abonnerCompte, sb, utilisateur } from "./compte";
import { stat } from "./stats";

export type Statut = "envoyee" | "relancee" | "entretien" | "offre" | "refus";
export type Cand = { id: string; co: string; job: string; date: string; delay: number; url: string; note: string; st: Statut; relance?: string; u?: number; del?: number };

export const STATUTS: [Statut, string][] = EN ? [["envoyee", "Applied"], ["relancee", "Followed up"], ["entretien", "Interview"], ["offre", "Offer"], ["refus", "Rejected"]] : [["envoyee", "Envoyée"], ["relancee", "Relancée"], ["entretien", "Entretien"], ["offre", "Offre reçue"], ["refus", "Refus"]];
export const DELAIS: [number, string][] = EN ? [[7, "7 days"], [10, "10 days"], [14, "14 days"], [0, "No follow-up"]] : [[7, "7 jours"], [10, "10 jours"], [14, "14 jours"], [0, "Pas de relance"]];

const CLE = "cvlibre.candidatures";
const CLE_NOTIF = "cvlibre.candidatures.notif";
let items: Cand[] = [];
const abonnes = new Set<(v: Cand[]) => void>();
const charge = AsyncStorage.getItem(CLE).then((s) => { if (s) { try { const v = JSON.parse(s); if (Array.isArray(v)) items = v; } catch {} } abonnes.forEach((f) => f(items)); }).catch(() => {});

export function aujourdhui() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
export function ajouterJours(iso: string, n: number) { const [y, m, j] = iso.split("-").map(Number); const d = new Date(y, m - 1, j + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
export function dateRelance(x: Cand): string | null {
  if (x.del || !x.delay || (x.st !== "envoyee" && x.st !== "relancee")) return null;
  return x.relance || (x.date ? ajouterJours(x.date, x.delay) : null);
}
export const aRelancer = (x: Cand) => { const d = dateRelance(x); return !!d && d <= aujourdhui(); };
export function frDate(iso: string) { const [y, m, j] = iso.split("-"); return j && m && y ? (EN ? `${m}/${j}/${y}` : `${j}/${m}/${y}`) : iso; }
// « 16/12/2026 », « 16/12 » ou « 2026-12-16 » -> « 2026-12-16 » ; null si la date n'est pas valable.
export function lireDate(t: string): string | null {
  const s = t.trim();
  let y: number, m: number, j: number;
  const a = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), b = s.match(/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/);
  if (a) { y = +a[1]; m = +a[2]; j = +a[3]; } else if (b) { j = EN ? +b[2] : +b[1]; m = EN ? +b[1] : +b[2]; y = b[3] ? (+b[3] < 100 ? 2000 + +b[3] : +b[3]) : new Date().getFullYear(); } else return null;
  const d = new Date(y, m - 1, j);
  if (d.getFullYear() !== y || d.getMonth() !== m - 1 || d.getDate() !== j) return null;
  return y + "-" + String(m).padStart(2, "0") + "-" + String(j).padStart(2, "0");
}

let t: any = 0, tEnvoi: any = 0;
function enregistrer(n: Cand[], envoyer = true) {
  items = n; abonnes.forEach((f) => f(items));
  clearTimeout(t);
  t = setTimeout(() => { AsyncStorage.setItem(CLE, JSON.stringify(items)).catch(() => {}); planifier().catch(() => {}); }, 300);
  if (envoyer) { clearTimeout(tEnvoi); tEnvoi = setTimeout(() => { envoyerEnLigne().catch(() => {}); }, 800); }
}
const vivantes = () => items.filter((x) => !x.del);
export const candidatures = {
  use(): Cand[] {
    const [v, setV] = useState<Cand[]>(vivantes());
    useEffect(() => { const f = () => setV(vivantes()); abonnes.add(f); charge.then(f); return () => { abonnes.delete(f); }; }, []);
    return v;
  },
  ajouter(c: Omit<Cand, "id">) { stat("candidature", "/candidatures"); enregistrer([{ ...c, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), u: Date.now() }, ...items].slice(0, 500)); },
  modifier(id: string, p: Partial<Cand>) { enregistrer(items.map((x) => (x.id === id ? { ...x, ...p, u: Date.now() } : x))); },
  // Supprimée : gardée 90 jours comme « supprimée » pour que la suppression passe aussi sur cvlibre.com.
  retirer(id: string) { enregistrer(items.map((x) => (x.id === id ? { ...x, del: 1, u: Date.now() } : x))); },
  pret: () => charge,
};

// --- Compte connecté : mêmes données que cvlibre.com/candidatures/ (table candidatures, une ligne par compte) ---
function fusionner(a: Cand[], b: Cand[]) {
  const m: Record<string, Cand> = {};
  for (const x of [...a, ...b]) if (x && x.id && (!m[x.id] || (x.u || 0) > (m[x.id].u || 0))) m[x.id] = x;
  const vieux = Date.now() - 90 * 864e5;
  return Object.values(m).filter((x) => !x.del || (x.u || 0) > vieux).sort((x, y) => (y.date || "").localeCompare(x.date || "") || (y.u || 0) - (x.u || 0)).slice(0, 500);
}
let rappelMail = false;
const abonnesRappel = new Set<(v: boolean) => void>();
async function envoyerEnLigne(rappel?: boolean) {
  const u = utilisateur(); if (!u) return false;
  const ligne: any = { user_id: u.id, data: items, updated_at: new Date().toISOString() };
  if (rappel !== undefined) ligne.rappel = rappel;
  const { error } = await sb.from("candidatures").upsert(ligne);
  return !error;
}
export async function synchroniser() {
  await charge;
  const u = utilisateur(); if (!u) return;
  const { data, error } = await sb.from("candidatures").select("data,rappel").eq("user_id", u.id).maybeSingle();
  if (error) return;
  rappelMail = !!data?.rappel; abonnesRappel.forEach((f) => f(rappelMail));
  enregistrer(fusionner(items, Array.isArray(data?.data) ? data!.data : []));
}
abonnerCompte((u) => { if (u) synchroniser().catch(() => {}); });
export function useRappelMail(): [boolean, (on: boolean) => Promise<boolean>] {
  const [v, setV] = useState(rappelMail);
  useEffect(() => { abonnesRappel.add(setV); return () => { abonnesRappel.delete(setV); }; }, []);
  return [v, async (on) => { const ok = await envoyerEnLigne(on); if (ok) { rappelMail = on; abonnesRappel.forEach((f) => f(on)); } return ok; }];
}

// Notifications : affichées même si l'appli est ouverte.
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });

export async function notifActives(): Promise<boolean> { return (await AsyncStorage.getItem(CLE_NOTIF)) === "1"; }
export async function activerNotif(on: boolean): Promise<boolean> {
  if (on) {
    let p = await Notifications.getPermissionsAsync();
    if (!p.granted && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
    if (!p.granted) return false;
  }
  await AsyncStorage.setItem(CLE_NOTIF, on ? "1" : "0");
  await planifier();
  return true;
}

// Une notification par jour de relance (9 h), avec le nombre de candidatures à relancer ce jour-là. iOS en garde 64 au maximum.
export async function planifier() {
  // 18 déc 2026 : on garde l'alerte « offres du jour » (src/lib/alerte.ts), on ne refait que les rappels de relance.
  const prevues = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  for (const n of prevues) if (n.identifier !== "offres-du-jour") await Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => {});
  if (!(await notifActives())) return;
  const parJour = new Map<string, Cand[]>();
  const auj = aujourdhui(), maintenant = new Date();
  for (const x of items) {
    let d = dateRelance(x);
    if (!d) continue;
    if (d < auj) continue; // déjà en retard : visible dans l'appli, pas de rappel pour le passé
    parJour.set(d, [...(parJour.get(d) || []), x]);
  }
  const jours = [...parJour.keys()].sort().slice(0, 60);
  for (const j of jours) {
    const [y, m, dd] = j.split("-").map(Number);
    const quand = new Date(y, m - 1, dd, 9, 0, 0);
    if (quand <= maintenant) continue;
    const l = parJour.get(j)!;
    const titre = EN ? (l.length === 1 ? "🔔 1 application to follow up" : `🔔 ${l.length} applications to follow up`) : l.length === 1 ? "🔔 1 candidature à relancer" : `🔔 ${l.length} candidatures à relancer`;
    const corps = l.slice(0, 3).map((x) => `${x.co} : ${x.job}`).join("\n") + (l.length > 3 ? (EN ? `\nand ${l.length - 3} more` : `\net ${l.length - 3} autre(s)`) : "");
    await Notifications.scheduleNotificationAsync({
      content: { title: titre, body: corps, data: { url: "/candidatures" } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quand },
    }).catch(() => {});
  }
}
