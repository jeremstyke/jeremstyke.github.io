// Tirages et liste de souhaits gardés sur le téléphone, sans compte.
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Tirage = { id: number; g: string; ev: string; t: string; b: string; d: string; n: number; ts: number };
export type MaListe = { id: string; cle: string; prenom: string; titre: string; items: string[] };

const KT = "qoaq_tirages_v1", KL = "qoaq_liste_v1";
const abonnes = new Set<() => void>();
export const ecouter = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };
const prevenir = () => abonnes.forEach((f) => f());

export async function tirages(): Promise<Tirage[]> {
  try { return JSON.parse((await AsyncStorage.getItem(KT)) || "[]"); } catch { return []; }
}
export async function garder(t: Tirage) {
  const l = (await tirages()).filter((x) => x.id !== t.id);
  l.unshift(t);
  await AsyncStorage.setItem(KT, JSON.stringify(l.slice(0, 50)));
  prevenir();
}
export async function oublier(id: number) {
  await AsyncStorage.setItem(KT, JSON.stringify((await tirages()).filter((x) => x.id !== id)));
  prevenir();
}
export async function maListe(): Promise<MaListe | null> {
  try { return JSON.parse((await AsyncStorage.getItem(KL)) || "null"); } catch { return null; }
}
export async function garderListe(l: MaListe) { await AsyncStorage.setItem(KL, JSON.stringify(l)); }

export const TYPES: [string, string, string, string][] = [
  ["noel", "Noël", "Père Noël secret", "🎄"],
  ["nouvelan", "Nouvel An", "Échange de cadeaux du Nouvel An", "🥂"],
  ["stnicolas", "Saint-Nicolas", "Échange de la Saint-Nicolas", "🎅"],
  ["anniv", "Anniversaire", "Échange de cadeaux d'anniversaire", "🎂"],
  ["collegues", "Collègues", "Échange de cadeaux entre collègues", "💼"],
  ["amis", "Amis", "Échange de cadeaux entre amis", "🍕"],
  ["classe", "Classe, club, asso", "Échange de fin d'année", "🎓"],
  ["ange", "Ange gardien", "Jeu de l'ange gardien", "😇"],
  ["autre", "Autre", "Échange de cadeaux", "🎁"],
];
export const nomType = (t: string) => (TYPES.find((x) => x[0] === t) || TYPES[TYPES.length - 1])[2];

// Tableaux « Qui apporte quoi » créés depuis le téléphone
export type Repas = { id: string; titre: string; ts: number };
const KR = "qoaq_repas_v1";
export async function repas(): Promise<Repas[]> {
  try { return JSON.parse((await AsyncStorage.getItem(KR)) || "[]"); } catch { return []; }
}
export async function garderRepas(r: Repas) {
  const l = (await repas()).filter((x) => x.id !== r.id); l.unshift(r);
  await AsyncStorage.setItem(KR, JSON.stringify(l.slice(0, 30)));
}
export const BUDGETS = ["5", "10", "15", "20", "25", "30", "40", "50", "75", "100"];

// Tableaux « Liste de vœux en famille » ouverts depuis le téléphone, et le prénom de l'utilisateur
export type Famille = { id: string; titre: string; ts: number };
const KF = "qoaq_famille_v1", KP = "qoaq_prenom_v1";
export async function familles(): Promise<Famille[]> {
  try { return JSON.parse((await AsyncStorage.getItem(KF)) || "[]"); } catch { return []; }
}
export async function garderFamille(f: Famille) {
  const l = (await familles()).filter((x) => x.id !== f.id); l.unshift(f);
  await AsyncStorage.setItem(KF, JSON.stringify(l.slice(0, 20)));
}
export const monPrenom = async () => (await AsyncStorage.getItem(KP)) || "";
export const garderPrenom = (p: string) => AsyncStorage.setItem(KP, p);

// Clés privées de la liste de vœux en famille : { idTableau: { prénom: clé } }
const KVC = "qoaq_voeux_cles";
export async function clesVoeux(): Promise<Record<string, Record<string, string>>> { try { return JSON.parse((await AsyncStorage.getItem(KVC)) || "{}"); } catch { return {}; } }
export async function garderCleVoeux(id: string, cat: string, cle: string) { const c = await clesVoeux(); c[id] = { ...(c[id] || {}), [cat]: cle }; await AsyncStorage.setItem(KVC, JSON.stringify(c)); }
