// Export PDF pour le pédiatre ou le médecin traitant (2 janv. 2027, Jeremy).
// Une page claire et imprimable : bébé, poids et mesures, vaccins, médicaments, résumé par jour, notes.
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { age, duree, heure, parJour, texte } from "./calc";
import type { Bebe, Ev } from "./store";

const esc = (s: any) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const date = (d: string | Date) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
const dateHeure = (d: string | Date) => date(d) + " " + heure(d);
const sansEmoji = (s: string) => s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/\s+/g, " ").trim();

export function htmlMedecin(bebe: Bebe, ev: Ev[], jours: number): string {
  const depuis = new Date(); depuis.setHours(0, 0, 0, 0); depuis.setDate(depuis.getDate() - (jours - 1));
  const dansPeriode = ev.filter((e) => new Date(e.t) >= depuis);
  const mesures = ev.filter((e) => e.kind === "mesure"); // toutes, pour voir l'évolution
  const vaccins = ev.filter((e) => e.kind === "vaccin");
  const meds = dansPeriode.filter((e) => e.kind === "med");
  const notes = dansPeriode.filter((e) => e.kind === "note" || (e.data?.remarque || "").trim());
  const j = parJour(ev, jours).reverse();
  const couches = (d: Date, type: "pipi" | "selles") => {
    const f = new Date(d); f.setDate(f.getDate() + 1);
    return ev.filter((e) => e.kind === "couche" && e.data?.[type] && new Date(e.t) >= d && new Date(e.t) < f).length;
  };
  const tableau = (titres: string[], lignes: string[][]) => lignes.length
    ? `<table><thead><tr>${titres.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`
    : `<p class="vide">Rien de noté.</p>`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><style>
    @page{margin:16mm 14mm}body{font:11pt/1.45 -apple-system,Helvetica,Arial,sans-serif;color:#1d1c33}
    h1{font-size:20pt;margin:0 0 2px}h2{font-size:13pt;margin:20px 0 6px;color:#3d33a8;border-bottom:1.5px solid #e3e1f5;padding-bottom:3px}
    .sous{color:#5b5880;margin:0 0 4px}table{width:100%;border-collapse:collapse;font-size:10pt}th{text-align:left;background:#f1f0fa;padding:5px 6px}
    td{padding:4px 6px;border-bottom:1px solid #ecebf5;vertical-align:top}.vide{color:#8a87a6;font-style:italic}.pied{margin-top:24px;font-size:8.5pt;color:#8a87a6}
  </style></head><body>
    <h1>${esc(bebe.prenom || "Bébé")}</h1>
    <p class="sous">${bebe.naissance ? "Né(e) le " + date(bebe.naissance) + " (" + esc(age(bebe.naissance)) + ")" : ""}</p>
    <p class="sous">Suivi des ${jours} derniers jours, du ${date(depuis)} au ${date(new Date())}. Document créé le ${dateHeure(new Date())}.</p>

    <h2>Poids et mesures</h2>
    ${tableau(["Date", "Poids", "Taille", "Tour de tête"], mesures.map((e) => [date(e.t), e.data?.kg ? String(e.data.kg).replace(".", ",") + " kg" : "", e.data?.cm ? e.data.cm + " cm" : "", e.data?.pc ? e.data.pc + " cm" : ""]))}

    <h2>Vaccins notés</h2>
    ${tableau(["Date", "Vaccin"], vaccins.map((e) => [date(e.t), esc(e.data?.nom || "")]))}

    <h2>Médicaments donnés</h2>
    ${tableau(["Date et heure", "Médicament", "Dose notée", "Par"], meds.map((e) => [dateHeure(e.t), esc(e.data?.nom || ""), esc(e.data?.dose || ""), esc(e.auteur || "")]))}

    <h2>Résumé par jour</h2>
    ${tableau(["Jour", "Biberons", "Lait bu", "Couches (pipi / selles)", "Sommeil noté"], j.map((x) => [date(x.d), String(x.bibs), x.ml ? x.ml + " ml" : "", x.couches ? x.couches + " (" + couches(x.d, "pipi") + " / " + couches(x.d, "selles") + ")" : "", x.sommeil ? duree(x.sommeil) : ""]))}

    <h2>Notes</h2>
    ${tableau(["Date et heure", "Moment", "Note"], notes.map((e) => [dateHeure(e.t), e.kind === "note" ? "Note" : esc(sansEmoji(texte(e))), esc(e.kind === "note" ? e.data?.texte : e.data?.remarque)]))}

    <p class="pied">Notes prises par les parents avec l'appli Tibou : suivi bébé. Ce document n'est pas un avis médical.</p>
  </body></html>`;
}

export async function exporterPDF(bebe: Bebe, ev: Ev[], jours: number) {
  const html = htmlMedecin(bebe, ev, jours);
  if (Platform.OS === "web") { await Print.printAsync({ html }); return; }
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Suivi de " + (bebe.prenom || "bébé") });
}
