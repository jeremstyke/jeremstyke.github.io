// Alerte offres du jour (18 déc 2026, demande de Jeremy : faire revenir les gens chaque jour).
// Une notification chaque matin à 8 h 45 pour la recherche choisie (métier, ville). Notification locale, rien ne part sur un serveur.
// Toucher la notification ouvre « Offres d'emploi » et relance la recherche ; les offres nouvelles depuis la dernière visite ont un badge.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { EN } from "./i18n";

const CLE = "cvlibre.alerte_offres";
export const ID_ALERTE = "offres-du-jour";
export type Alerte = { q: string; ville: string; contrat: string };

export async function lireAlerte(): Promise<Alerte | null> {
  try { const s = await AsyncStorage.getItem(CLE); return s ? JSON.parse(s) : null; } catch { return null; }
}

async function planifierAlerte(a: Alerte) {
  await Notifications.cancelScheduledNotificationAsync(ID_ALERTE).catch(() => {});
  const quoi = a.q.trim(), ou = a.ville.trim();
  const title = EN ? "💼 Today's jobs" + (quoi ? ": " + quoi : "") : "💼 Les offres du jour" + (quoi ? " : " + quoi : "");
  const body = EN ? (ou ? "Near " + ou + ". " : "") + "See the latest jobs and apply before everyone else." : (ou ? "Autour de " + ou + ". " : "") + "Regardez les dernières offres et postulez avant les autres.";
  await Notifications.scheduleNotificationAsync({
    identifier: ID_ALERTE,
    content: { title, body, data: { url: "/offres" } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 8, minute: 45 },
  });
}

// on = null : coupe l'alerte. Renvoie false si l'iPhone refuse les notifications.
export async function changerAlerte(a: Alerte | null): Promise<boolean> {
  if (!a) {
    await Notifications.cancelScheduledNotificationAsync(ID_ALERTE).catch(() => {});
    await AsyncStorage.removeItem(CLE).catch(() => {});
    return true;
  }
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
  if (!p.granted) return false;
  await AsyncStorage.setItem(CLE, JSON.stringify(a));
  await planifierAlerte(a);
  return true;
}

// Au lancement : remet la notification si elle a disparu (mise à jour de l'appli, etc.).
export async function verifierAlerte() {
  const a = await lireAlerte(); if (!a) return;
  const l = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
  if (!l.some((n) => n.identifier === ID_ALERTE)) await planifierAlerte(a).catch(() => {});
}

// Offres déjà vues, par recherche : pour le badge « Nouvelle ».
const VUES = "cvlibre.offres.vues";
export async function marquerVues(cle: string, ids: string[]): Promise<Set<string> | null> {
  let tout: Record<string, { ids: string[]; t: number }> = {};
  try { tout = JSON.parse((await AsyncStorage.getItem(VUES)) || "{}") || {}; } catch {}
  const avant = tout[cle] ? new Set(tout[cle].ids) : null;
  const ids2 = [...ids, ...(tout[cle]?.ids || []).filter((x) => !ids.includes(x))].slice(0, 300);
  tout[cle] = { ids: ids2, t: Date.now() };
  const cles = Object.keys(tout).sort((a, b) => tout[b].t - tout[a].t); cles.slice(10).forEach((k) => delete tout[k]);
  AsyncStorage.setItem(VUES, JSON.stringify(tout)).catch(() => {});
  return avant;
}
