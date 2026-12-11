// Sauvegarde automatique : quand on est connecté, le CV et la lettre en cours sont envoyés dans le compte
// quelques secondes après chaque modification (même tables que cvlibre.com : cvs et letters).
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { enregistrerCV, enregistrerLettre, mesCV, utilisateur } from "./compte";
import { cvStore, lettreStore, type CV, type Lettre } from "./store";

type Etat = { cv: string; lettre: string; erreur: string };
let etat: Etat = { cv: "", lettre: "", erreur: "" };
const abonnes = new Set<(e: Etat) => void>();
function maj(p: Partial<Etat>) { etat = { ...etat, ...p }; abonnes.forEach((f) => f(etat)); }
export function useSync() { const [e, setE] = useState(etat); useEffect(() => { abonnes.add(setE); return () => { abonnes.delete(setE); }; }, []); return e; }

const heure = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
export const cvCommence = (c: CV) => !!(c.name.trim() || c.title.trim() || c.exp.some((e) => e.role.trim()));
export const lettreCommencee = (l: Lettre) => !!(l.body.trim() || l.job.trim() || l.company.trim());

let tCv: any = 0, tL: any = 0, actif = false;
async function envoyerCv() {
  const c = cvStore.get(); if (!cvCommence(c) || !(await utilisateur())) return;
  let id = (await AsyncStorage.getItem("cvlibre.cv_id")) || undefined;
  if (!id) id = (await mesCV())[0]?.id;
  const r = await enregistrerCV(c, id);
  if (r.id) await AsyncStorage.setItem("cvlibre.cv_id", r.id);
  if (r.error) maj({ erreur: r.error }); else maj({ cv: heure(), erreur: "" });
}
async function envoyerLettre() {
  const l = lettreStore.get(); if (!lettreCommencee(l) || !(await utilisateur())) return;
  const id = (await AsyncStorage.getItem("cvlibre.lettre_id")) || undefined;
  const r = await enregistrerLettre(l, id);
  if (r.id) await AsyncStorage.setItem("cvlibre.lettre_id", r.id);
  if (r.error) maj({ erreur: r.error }); else maj({ lettre: heure(), erreur: "" });
}
export function demarrerSync() {
  if (actif) return; actif = true;
  cvStore.abonner(() => { clearTimeout(tCv); tCv = setTimeout(envoyerCv, 2500); });
  lettreStore.abonner(() => { clearTimeout(tL); tL = setTimeout(envoyerLettre, 2500); });
}
export async function toutSauvegarder() { await Promise.all([envoyerCv(), envoyerLettre()]); }
export async function oublierIds() { await AsyncStorage.multiRemove(["cvlibre.cv_id", "cvlibre.lettre_id"]); maj({ cv: "", lettre: "", erreur: "" }); }
export async function choisirLettre(id: string) { await AsyncStorage.setItem("cvlibre.lettre_id", id); }
