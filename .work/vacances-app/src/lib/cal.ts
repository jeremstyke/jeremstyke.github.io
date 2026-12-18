// Ajout des vacances au calendrier de l'iPhone (événements sur la journée entière).
import * as Calendar from "expo-calendar";
import { Platform } from "react-native";
import { Per } from "./vacdata";
import { parse, addDays, titreVac, today } from "./dates";
export async function ajouter(ps: Per[], zone: string): Promise<{ ok: boolean; n: number; msg?: string }> {
  if (Platform.OS === "web") return { ok: false, n: 0, msg: "Disponible sur iPhone." };
  const perm = await Calendar.requestCalendarPermissionsAsync();
  if (perm.status !== "granted") return { ok: false, n: 0, msg: "Autorisez l'accès au calendrier dans Réglages > Vacances scolaires." };
  let cal: any = null;
  try { cal = await Calendar.getDefaultCalendarAsync(); } catch { }
  if (!cal) { const l = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT); cal = l.find((c: any) => c.allowsModifications) || l[0]; }
  if (!cal) return { ok: false, n: 0, msg: "Aucun calendrier trouvé." };
  let n = 0; const t = today();
  for (const p of ps) {
    if (!p.f && !/^Pont/.test(p.n)) continue;
    const fin = p.f || addDays(p.d, 1);
    if (fin < t) continue;
    const start = parse(p.d); start.setHours(0, 0, 0, 0);
    const end = parse(addDays(fin, -1)); end.setHours(23, 59, 0, 0);
    try { await Calendar.createEventAsync(cal.id, { title: titreVac(p.n) + " (zone " + zone + ")", startDate: start, endDate: end, allDay: true, notes: "Calendrier scolaire officiel. Ajouté par l'appli Vacances scolaires." }); n++; } catch { }
  }
  return { ok: n > 0, n };
}
