// Rappels locaux : une semaine avant chaque vacances et la veille de la rentrée (aucun serveur).
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { load, save } from "./store";
import { periodes, addDays, parse, titreVac, court, jourMois } from "./dates";
import { DEPTS } from "./vacdata";
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
export async function activer(on: boolean) {
  if (Platform.OS === "web") return false;
  let ok = false;
  if (on) { const r = await Notifications.requestPermissionsAsync(); ok = !!r.granted; }
  await save({ rappels: on && ok, asked: true });
  await plan();
  return on && ok;
}
export async function plan() {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const s = await load(); if (!s.rappels || !s.dep) return;
    const p = await Notifications.getPermissionsAsync(); if (!p.granted) return;
    const dep = DEPTS.find(x => x.c === s.dep); if (!dep) return;
    let n = 0;
    for (const v of periodes(dep.z)) {
      if (n > 40) break;
      const avant = parse(addDays(v.d, -7)); avant.setHours(18, 0, 0, 0);
      if (avant.getTime() > Date.now() && !/^Pont/.test(v.n)) {
        await Notifications.scheduleNotificationAsync({ content: { title: titreVac(v.n) + " dans 7 jours", body: "Dernier jour de classe : " + court(addDays(v.d, -1)) + "." + (v.f ? " Reprise le " + court(v.f) + "." : "") }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: avant } }); n++;
      }
      if (v.f && !/^Pont/.test(v.n)) {
        const veille = parse(addDays(v.f, -1)); veille.setHours(18, 0, 0, 0);
        if (veille.getTime() > Date.now()) { await Notifications.scheduleNotificationAsync({ content: { title: "C'est la rentrée demain", body: "Fin de " + titreVac(v.n).toLowerCase() + ". Reprise le " + jourMois(v.f) + "." }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: veille } }); n++; }
      }
    }
  } catch { }
}
