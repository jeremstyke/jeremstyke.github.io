// Lettres et CV gardés sur le téléphone (voir carnet.ts). 3 lettres et 1 CV en gratuit ; CV et lettres illimités avec CVLibre+ (achat unique 4,99 €, 15 déc 2026).
import { creerCarnet } from "./carnet";
import { cvStore, emptyCV, emptyLettre, lettreStore, type CV, type Lettre } from "./store";

export const LETTRES_GRATUITES = 3, CV_GRATUITS = 5, CV_PLUS = 100;
export const lettreCommencee = (l: Lettre) => !!(l.body.trim() || l.job.trim() || l.company.trim());
export const cvCommence = (c: CV) => !!(c.name.trim() || c.title.trim() || c.exp.some((e) => e.role.trim()));
export const titreLettre = (l: Lettre) => "Lettre " + ((l.company || l.job).trim() || "sans nom");
export const titreCV = (c: CV) => (c.title.trim() || c.name.trim() || "Mon CV");

export const carnetLettres = creerCarnet<Lettre>({ cle: "cvlibre.lettres", cleOuverte: "cvlibre.lettre_lid", ancienRid: "cvlibre.lettre_id", store: lettreStore, vide: emptyLettre, commence: lettreCommencee });
export const carnetCV = creerCarnet<CV>({
  cle: "cvlibre.cvs", cleOuverte: "cvlibre.cv_lid", ancienRid: "cvlibre.cv_id", store: cvStore, vide: emptyCV, commence: cvCommence,
  // Un nouveau CV garde le modèle, la couleur, la photo et les coordonnées : on change surtout le poste visé et le résumé.
  garder: (c) => ({ tpl: c.tpl, accent: c.accent, photo: c.photo, name: c.name, email: c.email, phone: c.phone, city: c.city, link: c.link }),
});
