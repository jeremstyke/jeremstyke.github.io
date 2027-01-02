// Calendrier des vaccins du nourrisson en France (2 janv. 2027, Jeremy : « mets tous les vaccins »).
// Source : calendrier vaccinal (ministère de la Santé, HAS), vaccinations obligatoires depuis 2025 : 11 maladies + méningocoques ACWY et B.
// L'appli aide à suivre : c'est le médecin qui décide, et le carnet de santé fait foi.
export type Dose = { id: string; nom: string; oblig: boolean };
export type Rdv = { mois: number; titre: string; doses: Dose[] };
export const CALENDRIER: Rdv[] = [
  { mois: 2, titre: "2 mois", doses: [
    { id: "hexa1", nom: "Diphtérie, tétanos, polio, coqueluche, Hib, hépatite B (1re dose)", oblig: true },
    { id: "pneumo1", nom: "Pneumocoque (1re dose)", oblig: true },
    { id: "rota1", nom: "Rotavirus, par la bouche (1re dose)", oblig: false } ] },
  { mois: 3, titre: "3 mois", doses: [
    { id: "menb1", nom: "Méningocoque B (1re dose)", oblig: true },
    { id: "rota2", nom: "Rotavirus (2e dose)", oblig: false } ] },
  { mois: 4, titre: "4 mois", doses: [
    { id: "hexa2", nom: "Diphtérie, tétanos, polio, coqueluche, Hib, hépatite B (2e dose)", oblig: true },
    { id: "pneumo2", nom: "Pneumocoque (2e dose)", oblig: true },
    { id: "rota3", nom: "Rotavirus (3e dose, selon le vaccin)", oblig: false } ] },
  { mois: 5, titre: "5 mois", doses: [{ id: "menb2", nom: "Méningocoque B (2e dose)", oblig: true }] },
  { mois: 6, titre: "6 mois", doses: [{ id: "acwy1", nom: "Méningocoques ACWY (1re dose)", oblig: true }] },
  { mois: 11, titre: "11 mois", doses: [
    { id: "hexa3", nom: "Diphtérie, tétanos, polio, coqueluche, Hib, hépatite B (rappel)", oblig: true },
    { id: "pneumo3", nom: "Pneumocoque (rappel)", oblig: true } ] },
  { mois: 12, titre: "12 mois", doses: [
    { id: "ror1", nom: "Rougeole, oreillons, rubéole (1re dose)", oblig: true },
    { id: "acwy2", nom: "Méningocoques ACWY (rappel)", oblig: true },
    { id: "menb3", nom: "Méningocoque B (rappel)", oblig: true } ] },
  { mois: 16, titre: "16 à 18 mois", doses: [{ id: "ror2", nom: "Rougeole, oreillons, rubéole (2e dose)", oblig: true }] },
  { mois: 72, titre: "6 ans", doses: [{ id: "dtcap6", nom: "Diphtérie, tétanos, coqueluche, polio (rappel)", oblig: true }] },
];
export const moisDate = (naissance: string, mois: number) => { const d = new Date(naissance + "T12:00:00"); d.setMonth(d.getMonth() + mois); return d; };
