// Sauvegarde automatique : quand on est connecté, le CV et la lettre ouverte sont envoyés dans le compte
// quelques secondes après chaque modification (même tables que cvlibre.com : cvs et letters).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { chargerLettre, enregistrerCV, enregistrerLettre, mesCV, mesLettres, utilisateur } from "./compte";
import { ajouterDepuisCompte, lettreCommencee, lettreOuverte, lettres, lettresPretes, noterRid, oublierRids } from "./lettres";
import { cvStore, lettreStore, type CV } from "./store";

type Etat = { cv: string; lettre: string; erreur: string };
let etat: Etat = { cv: "", lettre: "", erreur: "" };
const abonnes = new Set<(e: Etat) => void>();
function maj(p: Partial<Etat>) { etat = { ...etat, ...p }; abonnes.forEach((f) => f(etat)); }
export function useSync() { const [e, setE] = useState(etat); useEffect(() => { abonnes.add(setE); return () => { abonnes.delete(setE); }; }, []); return e; }

const heure = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
export const cvCommence = (c: CV) => !!(c.name.trim() || c.title.trim() || c.exp.some((e) => e.role.trim()));
export { lettreCommencee };

let tCv: any = 0, tL: any = 0, actif = false;
async function envoyerCv() {
  const c = cvStore.get(); if (!cvCommence(c) || !(await utilisateur())) return;
  let id = (await AsyncStorage.getItem("cvlibre.cv_id")) || undefined;
  if (!id) id = (await mesCV())[0]?.id;
  const r = await enregistrerCV(c, id);
  if (r.id) await AsyncStorage.setItem("cvlibre.cv_id", r.id);
  if (r.error) maj({ erreur: r.error }); else maj({ cv: heure(), erreur: "" });
}
// La lettre ouverte est envoyée dans le compte (son identifiant en ligne est gardé avec elle sur le téléphone).
async function envoyerLettre() {
  await lettresPretes;
  const x = lettreOuverte(); if (!x || !lettreCommencee(x.data) || !(await utilisateur())) return;
  const r = await enregistrerLettre(x.data, x.rid);
  if (r.id) noterRid(x.lid, r.id);
  if (r.error) maj({ erreur: r.error }); else maj({ lettre: heure(), erreur: "" });
}
// Connecté : les lettres du téléphone pas encore en ligne y sont envoyées, celles du compte absentes du téléphone y sont ajoutées.
async function synchroniserLettres() {
  await lettresPretes; if (!(await utilisateur())) return;
  for (const x of lettres()) {
    if (x.rid || !lettreCommencee(x.data)) continue;
    const r = await enregistrerLettre(x.data); if (r.id) noterRid(x.lid, r.id); else if (r.error) { maj({ erreur: r.error }); break; }
  }
  for (const e of await mesLettres()) {
    if (lettres().some((x) => x.rid === e.id)) continue;
    const d = await chargerLettre(e.id); if (d) ajouterDepuisCompte(e.id, d, Date.parse(e.updated_at) || 0);
  }
}
export function demarrerSync() {
  if (actif) return; actif = true;
  cvStore.abonner(() => { clearTimeout(tCv); tCv = setTimeout(envoyerCv, 2500); });
  lettreStore.abonner(() => { clearTimeout(tL); tL = setTimeout(envoyerLettre, 2500); });
  utilisateur().then((u) => { if (u) synchroniserLettres().catch(() => {}); }).catch(() => {});
}
export async function toutSauvegarder() { await Promise.all([envoyerCv(), envoyerLettre()]); await synchroniserLettres(); }
export async function oublierIds() { await AsyncStorage.multiRemove(["cvlibre.cv_id", "cvlibre.lettre_id"]); oublierRids(); maj({ cv: "", lettre: "", erreur: "" }); }
