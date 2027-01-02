// Rappels (2 janv. 2027, Jeremy) : notifications locales, rien ne passe par un serveur.
// - Prochain biberon : 10 min avant l'heure prévue, pour chaque bébé, si le parent l'a activé dans Famille.
// - Médicament : le parent choisit « me rappeler dans 4 h / 6 h / 8 h » en notant. L'appli ne dit jamais quelle dose donner.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { heure, prochainBiberon } from "./calc";
import { Ev, liste, lire } from "./store";

const CLE = "msb.rappels";
export type Reglages = { biberon: boolean; photo: boolean };
let reglages: Reglages = { biberon: false, photo: false };
const WEB = Platform.OS === "web";

if (!WEB) Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function chargerRappels() {
  try { const s = await AsyncStorage.getItem(CLE); if (s) reglages = { ...reglages, ...JSON.parse(s) }; } catch {}
  return reglages;
}
export const rappels = () => reglages;

export async function autoriser(): Promise<boolean> {
  if (WEB) return false;
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return true;
  if (!p.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } })).granted;
}

export async function setRappelBiberon(on: boolean): Promise<boolean> {
  if (on && !(await autoriser())) return false;
  reglages = { ...reglages, biberon: on };
  await AsyncStorage.setItem(CLE, JSON.stringify(reglages)).catch(() => {});
  await planifierBiberons();
  return true;
}

// Photo du jour (2 janv. 2027) : une notification chaque soir à 19 h, qui ouvre directement l'ajout d'une photo au livre
export async function setRappelPhoto(on: boolean, prenom?: string): Promise<boolean> {
  if (on && !(await autoriser())) return false;
  reglages = { ...reglages, photo: on };
  await AsyncStorage.setItem(CLE, JSON.stringify(reglages)).catch(() => {});
  if (WEB) return true;
  await Notifications.cancelScheduledNotificationAsync("photo-jour").catch(() => {});
  if (on) await Notifications.scheduleNotificationAsync({
    identifier: "photo-jour",
    content: { title: "📸 La photo du jour", body: "Un petit souvenir de " + (prenom || "bébé") + " pour son livre ?", data: { k: "photo" } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 19, minute: 0 },
  }).catch(() => {});
  return true;
}

const idBib = (b: string) => "bib-" + b;

// Recalcule les rappels de biberon (après chaque note, la sienne ou celle de l'autre parent)
export async function planifierBiberons() {
  if (WEB) return;
  const e = lire();
  const bebes = e.bebes.length ? e.bebes : e.profil ? [{ id: e.profil.famille, prenom: e.profil.bebe || "" }] : [];
  for (const b of bebes) {
    await Notifications.cancelScheduledNotificationAsync(idBib(b.id)).catch(() => {});
    if (!reglages.biberon) continue;
    const p = prochainBiberon(liste(e.events, b.id));
    if (!p || p.nuit) continue;
    const quand = new Date(p.quand.getTime() - 10 * 60000);
    if (quand.getTime() < Date.now() + 60000) continue;
    const nom = b.prenom || "Bébé";
    await Notifications.scheduleNotificationAsync({
      identifier: idBib(b.id),
      content: { title: liste(e.events, b.id).find((x) => x.kind === "bib")?.data?.mode === "sein" ? "🤱 Tétée bientôt" : "🍼 Biberon bientôt", body: nom + " devrait avoir faim vers " + heure(p.quand) + ".", data: { k: "bib", b: b.id } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quand },
    }).catch(() => {});
  }
}

let minuteur: any = null;
export function replanifierBientot() { if (WEB) return; clearTimeout(minuteur); minuteur = setTimeout(() => { planifierBiberons(); }, 1500); }

// Rappel demandé en notant un médicament
export async function rappelMedicament(e: Ev, heures: number): Promise<boolean> {
  if (WEB || !(await autoriser())) return false;
  const st = lire();
  const bebe = st.bebes.find((x) => x.id === (e.data?.b || st.profil?.famille));
  const nom = bebe?.prenom || st.profil?.bebe || "bébé";
  const quand = new Date(new Date(e.t).getTime() + heures * 3600000);
  if (quand.getTime() < Date.now() + 60000) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: "med-" + e.id,
    content: { title: "💊 Rappel : " + (e.data?.nom || "médicament"), body: heures + " h depuis la prise de " + nom + " (" + heure(e.t) + "). Vérifie la notice ou l'ordonnance avant de redonner.", data: { k: "med" } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quand },
  });
  return true;
}
export async function annulerRappelMed(id: string) { if (!WEB) await Notifications.cancelScheduledNotificationAsync("med-" + id).catch(() => {}); }
