// Sauvegarde automatique : quand on est connecté, le CV et la lettre ouverts sont envoyés dans le compte
// quelques secondes après chaque modification (même tables que cvlibre.com : cvs et letters).
// Tous les CV et toutes les lettres restent aussi sur le téléphone (carnets, voir carnet.ts).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { activerPlus, chargerCV, chargerLettre, enregistrerCV, enregistrerLettre, mesCV, mesLettres, utilisateur } from "./compte";
import { carnetCV, carnetLettres, cvCommence, lettreCommencee } from "./lettres";
import { cvStore, lettreStore } from "./store";

type Etat = { cv: string; lettre: string; erreur: string };
let etat: Etat = { cv: "", lettre: "", erreur: "" };
const abonnes = new Set<(e: Etat) => void>();
function maj(p: Partial<Etat>) { etat = { ...etat, ...p }; abonnes.forEach((f) => f(etat)); }
export function useSync() { const [e, setE] = useState(etat); useEffect(() => { abonnes.add(setE); return () => { abonnes.delete(setE); }; }, []); return e; }
export { cvCommence, lettreCommencee };

const heure = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

let tCv: any = 0, tL: any = 0, actif = false;
async function envoyerCv() {
  await carnetCV.pret;
  const x = carnetCV.ouverte(); if (!x || !cvCommence(x.data) || !(await utilisateur())) return;
  const r = await enregistrerCV(x.data, x.rid);
  if (r.id) carnetCV.noterRid(x.lid, r.id);
  if (r.error) maj({ erreur: r.error }); else maj({ cv: heure(), erreur: "" });
}
async function envoyerLettre() {
  await carnetLettres.pret;
  const x = carnetLettres.ouverte(); if (!x || !lettreCommencee(x.data) || !(await utilisateur())) return;
  const r = await enregistrerLettre(x.data, x.rid);
  if (r.id) carnetLettres.noterRid(x.lid, r.id);
  if (r.error) maj({ erreur: r.error }); else maj({ lettre: heure(), erreur: "" });
}
// Connecté : ce qui est sur le téléphone sans copie en ligne y est envoyé ; ce qui est dans le compte sans être sur le téléphone y est ajouté.
async function synchroniser() {
  await Promise.all([carnetCV.pret, carnetLettres.pret]);
  if (!(await utilisateur())) return;
  await activerPlus(); // CVLibre+ acheté sur l'iPhone : le compte passe à 20 CV en ligne
  for (const x of carnetCV.liste()) {
    if (x.rid || !cvCommence(x.data)) continue;
    const r = await enregistrerCV(x.data); if (r.id) carnetCV.noterRid(x.lid, r.id); else if (r.error) { maj({ erreur: r.error }); break; }
  }
  for (const e of await mesCV()) {
    if (carnetCV.liste().some((x) => x.rid === e.id)) continue;
    const d = await chargerCV(e.id); if (d) carnetCV.ajouterDepuisCompte(e.id, d, Date.parse(e.updated_at) || 0);
  }
  for (const x of carnetLettres.liste()) {
    if (x.rid || !lettreCommencee(x.data)) continue;
    const r = await enregistrerLettre(x.data); if (r.id) carnetLettres.noterRid(x.lid, r.id); else if (r.error) { maj({ erreur: r.error }); break; }
  }
  for (const e of await mesLettres()) {
    if (carnetLettres.liste().some((x) => x.rid === e.id)) continue;
    const d = await chargerLettre(e.id); if (d) carnetLettres.ajouterDepuisCompte(e.id, d, Date.parse(e.updated_at) || 0);
  }
}
export function demarrerSync() {
  if (actif) return; actif = true;
  cvStore.abonner(() => { clearTimeout(tCv); tCv = setTimeout(envoyerCv, 2500); });
  lettreStore.abonner(() => { clearTimeout(tL); tL = setTimeout(envoyerLettre, 2500); });
  utilisateur().then((u) => { if (u) synchroniser().catch(() => {}); }).catch(() => {});
}
export async function toutSauvegarder() { await Promise.all([envoyerCv(), envoyerLettre()]); await synchroniser().catch(() => {}); }
export async function oublierIds() {
  await AsyncStorage.multiRemove(["cvlibre.cv_id", "cvlibre.lettre_id"]);
  carnetCV.oublierRids(); carnetLettres.oublierRids();
  maj({ cv: "", lettre: "", erreur: "" });
}
