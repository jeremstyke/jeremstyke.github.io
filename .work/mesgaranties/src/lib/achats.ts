// Achats : enregistrement sur le téléphone, calcul des droits et des dates, rappels
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export type Achat = {
  id: string;
  produit: string;
  marque?: string | null;
  modele?: string | null;
  serie?: string | null;
  magasin?: string | null;
  date: string; // AAAA-MM-JJ
  prix?: number | null;
  devise?: string;
  enLigne: boolean;
  garantieMois?: number | null; // garantie du fabricant ou extension, si plus longue que la garantie légale
  categorie?: string;
  photos: string[]; // fichiers sur le téléphone (ou data URL sur le web)
  notes?: string;
  notifs?: string[];
  cree: string;
};

const CLE = "mg_achats_v1";
let cache: Achat[] | null = null;
const abonnes = new Set<() => void>();

export function abonner(f: () => void) {
  abonnes.add(f);
  return () => { abonnes.delete(f); };
}

export async function lister(): Promise<Achat[]> {
  if (cache) return cache;
  try { cache = JSON.parse((await AsyncStorage.getItem(CLE)) || "[]"); } catch { cache = []; }
  return cache!;
}

async function sauver(l: Achat[]) {
  cache = l;
  await AsyncStorage.setItem(CLE, JSON.stringify(l));
  abonnes.forEach((f) => f());
}

export async function lire(id: string) {
  return (await lister()).find((a) => a.id === id) || null;
}

export async function enregistrer(a: Achat) {
  const l = await lister();
  const ancien = l.find((x) => x.id === a.id);
  if (ancien?.notifs) await annulerRappels(ancien.notifs);
  a.notifs = await programmerRappels(a);
  await sauver([a, ...l.filter((x) => x.id !== a.id)]);
}

export async function supprimer(id: string) {
  const l = await lister();
  const a = l.find((x) => x.id === id);
  if (a?.notifs) await annulerRappels(a.notifs);
  await sauver(l.filter((x) => x.id !== id));
  return a;
}

export async function toutEffacer() {
  const l = await lister();
  for (const a of l) if (a.notifs) await annulerRappels(a.notifs);
  await sauver([]);
}

// ---------- Dates ----------
export const aujourdhui = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
export function versDate(s: string) {
  const [a, m, j] = s.split("-").map(Number);
  return new Date(a, (m || 1) - 1, j || 1);
}
export function versTexte(d: Date) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export function plusMois(d: Date, n: number) {
  const r = new Date(d.getFullYear(), d.getMonth() + n, d.getDate());
  if (r.getDate() !== d.getDate()) r.setDate(0); // 31 janvier + 1 mois = 28 ou 29 février
  return r;
}
export function plusJours(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
export const jours = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export function dateLongue(d: Date) {
  return d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MOIS[d.getMonth()] + " " + d.getFullYear();
}
export function dateCourte(s: string) {
  const d = versDate(s);
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
}
export function prixTexte(p?: number | null, devise = "EUR") {
  if (p == null) return "";
  try { return new Intl.NumberFormat("fr-FR", { style: "currency", currency: devise || "EUR" }).format(p); } catch { return p + " " + devise; }
}

// ---------- Droits ----------
// Garantie légale de conformité : 2 ans pour un bien neuf (art. L217-3 et suivants du Code de la consommation).
// Rétractation pour un achat à distance : 14 jours à partir de la réception (on compte depuis la date d'achat, par prudence).
export const GARANTIE_LEGALE_MOIS = 24;
export const RETRACTATION_JOURS = 14;

export type Droits = {
  achat: Date;
  finLegale: Date;
  finCommerciale: Date | null;
  fin: Date;
  finRetour: Date | null;
  statut: "retour" | "garantie" | "bientot" | "finie";
  prochaine: Date | null; // prochaine échéance, pour trier
};

export function droits(a: Achat): Droits {
  const achat = versDate(a.date);
  const finLegale = plusMois(achat, GARANTIE_LEGALE_MOIS);
  const finCommerciale = a.garantieMois && a.garantieMois > GARANTIE_LEGALE_MOIS ? plusMois(achat, a.garantieMois) : null;
  const fin = finCommerciale || finLegale;
  const finRetour = a.enLigne ? plusJours(achat, RETRACTATION_JOURS) : null;
  const t = aujourdhui();
  let statut: Droits["statut"] = "finie";
  if (finRetour && t <= finRetour) statut = "retour";
  else if (t <= fin) statut = jours(t, fin) <= 60 ? "bientot" : "garantie";
  const prochaine = finRetour && t <= finRetour ? finRetour : t <= fin ? fin : null;
  return { achat, finLegale, finCommerciale, fin, finRetour, statut, prochaine };
}

export function resumeStatut(d: Droits) {
  const t = aujourdhui();
  if (d.statut === "retour" && d.finRetour) {
    const n = jours(t, d.finRetour);
    return n === 0 ? "Dernier jour pour le renvoyer" : "Retour possible encore " + n + " jour" + (n > 1 ? "s" : "");
  }
  if (d.statut === "garantie" || d.statut === "bientot") {
    const n = jours(t, d.fin);
    if (n <= 60) return "Garantie : plus que " + n + " jour" + (n > 1 ? "s" : "");
    const m = Math.floor(n / 30.4);
    return "Garanti encore " + (m >= 12 ? Math.floor(m / 12) + " an" + (m >= 24 ? "s" : "") + (m % 12 ? " et " + (m % 12) + " mois" : "") : m + " mois");
  }
  return "Garantie terminée le " + dateCourte(versTexte(d.fin));
}

export function trier(l: Achat[]) {
  const ordre = { retour: 0, bientot: 1, garantie: 2, finie: 3 } as const;
  return [...l].sort((x, y) => {
    const a = droits(x), b = droits(y);
    if (ordre[a.statut] !== ordre[b.statut]) return ordre[a.statut] - ordre[b.statut];
    if (a.prochaine && b.prochaine) return a.prochaine.getTime() - b.prochaine.getTime();
    return y.date.localeCompare(x.date);
  });
}

// ---------- Rappels ----------
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export async function autoriserRappels() {
  if (Platform.OS === "web") return false;
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return true;
  const r = await Notifications.requestPermissionsAsync();
  return r.granted;
}

async function annulerRappels(ids: string[]) {
  if (Platform.OS === "web") return;
  for (const id of ids) await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

async function programmerRappels(a: Achat): Promise<string[]> {
  if (Platform.OS === "web") return [];
  const p = await Notifications.getPermissionsAsync().catch(() => null);
  if (!p?.granted) return [];
  const d = droits(a);
  const maintenant = Date.now();
  const a10h = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate(), 10, 0, 0);
  const liste: { quand: Date; titre: string; texte: string }[] = [];
  if (d.finRetour) {
    liste.push({ quand: a10h(plusJours(d.finRetour, -3)), titre: "Retour : plus que 3 jours", texte: a.produit + " : vous pouvez encore le renvoyer jusqu'au " + dateLongue(d.finRetour) + "." });
  }
  liste.push({ quand: a10h(plusJours(d.fin, -30)), titre: "Garantie : plus qu'un mois", texte: a.produit + " est garanti jusqu'au " + dateLongue(d.fin) + ". Un souci ? C'est le moment d'en parler au vendeur." });
  liste.push({ quand: a10h(plusJours(d.fin, -7)), titre: "Garantie : dernière semaine", texte: a.produit + " n'est plus garanti après le " + dateLongue(d.fin) + "." });
  const ids: string[] = [];
  for (const r of liste) {
    if (r.quand.getTime() <= maintenant + 60000) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: r.titre, body: r.texte, data: { id: a.id } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.quand },
    }).catch(() => null);
    if (id) ids.push(id);
  }
  return ids;
}

export const CATEGORIES: Record<string, string> = {
  electromenager: "Électroménager",
  informatique: "Informatique",
  telephone: "Téléphone",
  "tv-son": "TV et son",
  maison: "Maison",
  jardin: "Jardin",
  bricolage: "Bricolage",
  vehicule: "Véhicule",
  sport: "Sport",
  mode: "Mode",
  autre: "Autre",
};

// Part du temps de garantie qui reste (1 = tout juste acheté, 0 = terminé)
export function partRestante(d: Droits) {
  const total = d.fin.getTime() - d.achat.getTime();
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, (d.fin.getTime() - aujourdhui().getTime()) / total));
}

// Valeur des achats encore garantis
export function valeurProtegee(l: Achat[]) {
  return l.reduce((t, a) => (droits(a).statut !== "finie" && a.prix ? t + a.prix : t), 0);
}
