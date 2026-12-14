// Notifications : le téléphone donne au serveur ses adresses, le serveur prévient à chaque nouveau mail.
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { load } from "./store";

const URL = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/jbpush/register";
const ASKED = "jetbox:asked";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function status(): Promise<"granted" | "denied" | "ask"> {
  if (Platform.OS === "web") return "denied";
  const s = await Notifications.getPermissionsAsync();
  if (s.granted) return "granted";
  if (s.canAskAgain === false) return "denied";
  return (await AsyncStorage.getItem(ASKED)) ? "denied" : "ask";
}

export async function ask() {
  await AsyncStorage.setItem(ASKED, "1");
  const r = await Notifications.requestPermissionsAsync();
  if (r.granted) await sync();
  return r.granted;
}

let last = "";
// Envoie au serveur la liste des adresses de ce téléphone (seulement si les notifications sont autorisées).
export async function sync() {
  try {
    if (Platform.OS === "web") return;
    const p = await Notifications.getPermissionsAsync();
    if (!p.granted) return;
    const projectId = (Constants.expoConfig as any)?.extra?.eas?.projectId || (Constants as any).easConfig?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    const s = await load();
    const addrs = s.boxes.map((b) => b.local);
    const key = token + "|" + addrs.join(",");
    if (key === last) return;
    const r = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, addrs }) });
    if (r.ok) last = key;
  } catch (_) { /* réessayé au prochain lancement */ }
}
