// Toutes les lettres sont gardées sur le téléphone (comme le CV). Le compte n'en garde qu'une copie :
// supprimer le compte efface la copie en ligne, jamais les lettres du téléphone.
// La lettre ouverte dans l'éditeur reste dans lettreStore ; elle est recopiée ici à chaque modification.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { emptyLettre, lettreStore, type Lettre } from "./store";

export type LettreLocale = { lid: string; rid?: string; data: Lettre; maj: number };
export const LETTRES_GRATUITES = 3;

const CLE = "cvlibre.lettres", CLE_OUVERTE = "cvlibre.lettre_lid";
let liste: LettreLocale[] = [], ouverte = "";
const abonnes = new Set<(l: LettreLocale[]) => void>();
const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const lettreCommencee = (l: Lettre) => !!(l.body.trim() || l.job.trim() || l.company.trim());
export const titreLettre = (l: Lettre) => "Lettre " + ((l.company || l.job).trim() || "sans nom");

function publier() { abonnes.forEach((f) => f(liste)); AsyncStorage.setItem(CLE, JSON.stringify(liste)).catch(() => {}); }

// Chargement, et reprise de l'ancienne version (une seule lettre sur le téléphone).
export const lettresPretes = (async () => {
  try { const s = await AsyncStorage.getItem(CLE); if (s) liste = JSON.parse(s) || []; } catch {}
  ouverte = (await AsyncStorage.getItem(CLE_OUVERTE).catch(() => null)) || "";
  await lettreStore.pret();
  const l = lettreStore.get();
  if (!liste.length && lettreCommencee(l)) {
    const rid = (await AsyncStorage.getItem("cvlibre.lettre_id").catch(() => null)) || undefined;
    ouverte = nouvelId(); liste = [{ lid: ouverte, rid, data: l, maj: Date.now() }];
    await AsyncStorage.setItem(CLE_OUVERTE, ouverte).catch(() => {});
  }
  publier();
  let t: any = 0;
  lettreStore.abonner((v) => { clearTimeout(t); t = setTimeout(() => ranger(v), 400); });
})();

// Recopie la lettre ouverte dans la liste (crée l'entrée si la lettre vient d'être commencée).
function ranger(v: Lettre) {
  if (!lettreCommencee(v)) return;
  const i = liste.findIndex((x) => x.lid === ouverte);
  if (i >= 0) liste[i] = { ...liste[i], data: v, maj: Date.now() };
  else { ouverte = ouverte || nouvelId(); liste = [{ lid: ouverte, data: v, maj: Date.now() }, ...liste]; AsyncStorage.setItem(CLE_OUVERTE, ouverte).catch(() => {}); }
  liste = [...liste]; publier();
}

export const lettres = () => liste;
export const lettreOuverte = () => liste.find((x) => x.lid === ouverte);
export function useLettres() {
  const [l, setL] = useState(liste);
  useEffect(() => { abonnes.add(setL); lettresPretes.then(() => setL(liste)); return () => { abonnes.delete(setL); }; }, []);
  return l;
}

export async function ouvrirLettre(lid: string) {
  await lettresPretes; ranger(lettreStore.get());
  const x = liste.find((y) => y.lid === lid); if (!x) return;
  ouverte = lid; await AsyncStorage.setItem(CLE_OUVERTE, lid).catch(() => {});
  lettreStore.remplacer({ ...emptyLettre(), ...x.data });
}
export async function nouvelleLettre() {
  await lettresPretes; ranger(lettreStore.get());
  ouverte = nouvelId(); await AsyncStorage.setItem(CLE_OUVERTE, ouverte).catch(() => {});
  lettreStore.remplacer(emptyLettre());
}
// Retire la lettre du téléphone et rend son identifiant en ligne (à effacer du compte par l'appelant).
export async function retirerLettre(lid: string) {
  await lettresPretes;
  const x = liste.find((y) => y.lid === lid);
  liste = liste.filter((y) => y.lid !== lid); publier();
  if (lid === ouverte) { ouverte = ""; await AsyncStorage.removeItem(CLE_OUVERTE).catch(() => {}); lettreStore.remplacer(emptyLettre()); }
  return x?.rid;
}
export function noterRid(lid: string, rid?: string) {
  const i = liste.findIndex((x) => x.lid === lid); if (i < 0 || liste[i].rid === rid) return;
  liste[i] = { ...liste[i], rid }; liste = [...liste]; publier();
}
// Compte supprimé ou déconnecté : les lettres restent, seul le lien vers le compte est oublié.
export function oublierRids() { liste = liste.map(({ rid, ...x }) => x); publier(); }
// Après la connexion : les lettres du compte absentes du téléphone (faites sur le site par exemple) y sont ajoutées.
export function ajouterDepuisCompte(rid: string, data: Lettre, maj: number) {
  if (liste.some((x) => x.rid === rid)) return;
  liste = [...liste, { lid: nouvelId(), rid, data: { ...emptyLettre(), ...data }, maj }].sort((a, b) => b.maj - a.maj); publier();
}
