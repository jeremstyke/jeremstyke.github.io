// 31 déc 2026 (Jeremy) : alerte « à chaque nouvelle offre ». Le serveur CVLibre regarde la recherche toutes les heures
// (de 8 h à 21 h) et envoie une notification par Expo quand une offre nouvelle paraît. Le téléphone envoie seulement
// son jeton de notification et la recherche (métier, ville), rien d'autre.
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { EN } from "./i18n";

const API = "https://cvlibre-ai-production.up.railway.app/alerts/";
const CLE = "cvlibre.alerte_push";
export type AlertePush = { id: number; tok: string; q: string; ville: string };

export async function lireAlertePush(): Promise<AlertePush | null> {
  try { const s = await AsyncStorage.getItem(CLE); return s ? JSON.parse(s) : null; } catch { return null; }
}

async function jeton(): Promise<string | null> {
  if (Platform.OS === "web") return null;
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && p.canAskAgain) p = await Notifications.requestPermissionsAsync();
  if (!p.granted) return null;
  const projectId = (Constants.expoConfig as any)?.extra?.eas?.projectId || (Constants as any).easConfig?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  return data || null;
}

// Renvoie "ok", "refus" (notifications refusées) ou "erreur".
export async function activerAlertePush(q: string, ville: string): Promise<"ok" | "refus" | "erreur"> {
  try {
    const t = await jeton();
    if (!t) return "refus";
    await couperAlertePush();
    const r = await fetch(API + "add", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ expo: t, q, ville, lang: EN ? "en" : "fr", freq: "now" }) });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) return "erreur";
    await AsyncStorage.setItem(CLE, JSON.stringify({ id: j.id, tok: j.tok, q, ville }));
    return "ok";
  } catch { return "erreur"; }
}

export async function couperAlertePush() {
  const a = await lireAlertePush(); if (!a) return;
  await fetch(API + "del", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: a.id, tok: a.tok }) }).catch(() => {});
  await AsyncStorage.removeItem(CLE).catch(() => {});
}
