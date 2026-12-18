import { stat } from "./stats";
// Lettres et CV gardés sur le téléphone, sans compte (voir carnet.ts). Tout est gratuit : 10 CV et 10 lettres (décision du 13 déc 2026).
import { L, EN, PAYS, PAGE } from "./i18n";
import { creerCarnet } from "./carnet";
import { cvStore, emptyCV, emptyLettre, lettreStore, type CV, type Lettre } from "./store";

export const CV_MAX = 10, LETTRES_MAX = 10;
export const lettreCommencee = (l: Lettre) => !!(l.body.trim() || l.job.trim() || l.company.trim());
export const cvCommence = (c: CV) => !!(c.name.trim() || c.title.trim() || c.exp.some((e) => e.role.trim()));
export const titreLettre = (l: Lettre) => L("Lettre ", "Letter ") + ((l.company || l.job).trim() || L("sans nom", "untitled"));
export const titreCV = (c: CV) => (c.title.trim() || c.name.trim() || L("Mon CV", "My resume"));

export const carnetLettres = creerCarnet<Lettre>({ cle: "cvlibre.lettres", cleOuverte: "cvlibre.lettre_lid", ancienRid: "cvlibre.lettre_id", store: lettreStore, vide: emptyLettre, commence: lettreCommencee, nouveau: () => stat("lettre_start", "/lettre") });
export const carnetCV = creerCarnet<CV>({
  cle: "cvlibre.cvs", cleOuverte: "cvlibre.cv_lid", ancienRid: "cvlibre.cv_id", store: cvStore, vide: emptyCV, commence: cvCommence, nouveau: () => stat("cv_start", "/cv"),
  // Un nouveau CV garde le modèle, la couleur, la photo et les coordonnées : on change surtout le poste visé et le résumé.
  garder: (c) => ({ tpl: c.tpl, accent: c.accent, photo: c.photo, name: c.name, email: c.email, phone: c.phone, city: c.city, link: c.link }),
});
