// Dossier SAV : un PDF avec l'achat, les droits, la lettre éventuelle et les photos du ticket
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { type Achat, dateLongue, droits, prixTexte, versDate } from "./achats";
import { enBase64 } from "./photos";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

export async function partagerDossier(a: Achat, lettre?: string) {
  const d = droits(a);
  const photos = (await Promise.all(a.photos.map(enBase64))).filter(Boolean);
  const ligne = (k: string, v: unknown) => (v ? `<tr><td>${esc(k)}</td><td><b>${esc(v)}</b></td></tr>` : "");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1B2420;padding:28px;font-size:13px;line-height:1.5}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;color:#1F5C4A}
table{border-collapse:collapse;width:100%}td{padding:6px 8px;border-bottom:1px solid #E3DED4;vertical-align:top}td:first-child{color:#5F6B65;width:38%}
.lettre{white-space:pre-wrap;border:1px solid #E3DED4;border-radius:8px;padding:14px}
img{max-width:100%;max-height:900px;display:block;margin:10px auto;page-break-inside:avoid}
.pied{color:#8A938E;font-size:11px;margin-top:24px}
</style></head><body>
<h1>Dossier SAV : ${esc(a.produit)}</h1><div>Préparé le ${esc(dateLongue(new Date()))}</div>
<h2>L'achat</h2><table>
${ligne("Produit", a.produit)}${ligne("Marque", a.marque)}${ligne("Modèle", a.modele)}${ligne("Numéro de série", a.serie)}
${ligne("Vendeur", a.magasin)}${ligne("Date d'achat", dateLongue(versDate(a.date)))}${ligne("Prix", prixTexte(a.prix, a.devise))}
${ligne("Achat", a.enLigne ? "En ligne ou à distance" : "En magasin")}
</table>
<h2>Garanties</h2><table>
${ligne("Garantie légale de conformité", "jusqu'au " + dateLongue(d.finLegale) + " (art. L217-3 et suivants du Code de la consommation)")}
${d.finCommerciale ? ligne("Garantie commerciale", "jusqu'au " + dateLongue(d.finCommerciale)) : ""}
${d.finRetour ? ligne("Délai de rétractation", "jusqu'au " + dateLongue(d.finRetour) + " (14 jours, à compter de la réception)") : ""}
</table>
${lettre ? `<h2>Lettre de réclamation</h2><div class="lettre">${esc(lettre)}</div>` : ""}
${photos.length ? `<h2>Preuve d'achat</h2>${photos.map((p) => `<img src="${p}">`).join("")}` : ""}
<div class="pied">Document préparé avec l'app Mes garanties. Les dates sont calculées à partir de la date d'achat indiquée.</div>
</body></html>`;
  if (Platform.OS === "web") { await Print.printAsync({ html }); return; }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Dossier SAV" });
}
