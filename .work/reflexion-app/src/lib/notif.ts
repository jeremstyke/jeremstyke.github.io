// Rappel quotidien : notifications locales programmées sur les 7 prochains jours (pas de serveur, pas de clé push).
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { load, save, done, today } from "./store";
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
const TXT = [
  "Votre séance du jour vous attend : 5 minutes pour garder l'esprit vif.",
  "4 petits défis, 5 minutes. Votre cerveau vous dira merci.",
  "Ne cassez pas votre série : la séance du jour est prête.",
  "Logique, mémoire, calcul, mots : c'est l'heure de réfléchir.",
  "Un peu de gym pour la tête ? Votre séance est prête.",
];
export async function ask() {
  if (Platform.OS === "web") return false;
  const r = await Notifications.requestPermissionsAsync();
  await save({ asked: true, notif: !!r.granted });
  await plan();
  return !!r.granted;
}
export async function plan() {
  if (Platform.OS === "web") return;
  try {
    const s = await load();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!s.notif) return;
    const p = await Notifications.getPermissionsAsync(); if (!p.granted) return;
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i); d.setHours(s.hour, 0, 0, 0);
      if (d.getTime() < Date.now() + 60000) continue;
      if (i === 0 && done(s.days[today()])) continue;
      await Notifications.scheduleNotificationAsync({ content: { title: "Réflexion", body: TXT[(d.getDate() + i) % TXT.length] }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: d } });
    }
  } catch { /* rien */ }
}
