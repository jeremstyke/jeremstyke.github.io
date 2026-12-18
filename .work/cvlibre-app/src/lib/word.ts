import { demanderNote } from "./pdf";
// Export Word (.docx) du CV et de la lettre, gratuit. Un document simple et propre, facile à retoucher dans Word ou Pages.
import { L, EN, PAYS, PAGE } from "./i18n";
import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from "docx";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import type { CV, Lettre } from "./store";

const t = (s: string) => String(s || "").trim();
const couleur = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c.slice(1) : "1F4FD8");
const POLICE = "Calibri";
// 1.4 : Letter aux États-Unis, A4 en France (en twips).
const TAILLE = EN ? { width: 12240, height: 15840 } : { width: 11906, height: 16838 };

function titreSection(txt: string, acc: string) {
  return new Paragraph({
    spacing: { before: 240, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: acc, space: 2 } },
    children: [new TextRun({ text: txt.toUpperCase(), bold: true, color: acc, size: 22, font: POLICE })],
  });
}
const ligne = (txt: string, o: { bold?: boolean; italics?: boolean; size?: number; color?: string; after?: number } = {}) =>
  new Paragraph({ spacing: { after: o.after ?? 40 }, children: [new TextRun({ text: txt, bold: o.bold, italics: o.italics, size: o.size ?? 21, color: o.color, font: POLICE })] });
const texte = (txt: string) => txt.split("\n").map((x) => t(x)).filter(Boolean).map((x) => ligne(x));
const periode = (a: string, b: string) => [t(a), t(b)].filter(Boolean).join(" - ");

export function cvDocx(cv: CV) {
  const acc = couleur(cv.accent), c: Paragraph[] = [];
  if (t(cv.name)) c.push(ligne(t(cv.name), { bold: true, size: 40, color: acc, after: 40 }));
  if (t(cv.title)) c.push(ligne(t(cv.title), { size: 26, after: 80 }));
  const coord = [cv.email, cv.phone, cv.city, cv.link].map(t).filter(Boolean).join("  |  ");
  if (coord) c.push(ligne(coord, { size: 19, color: "555555", after: 120 }));
  if (t(cv.summary)) { c.push(titreSection(L("Profil", "Summary"), acc)); c.push(...texte(cv.summary)); }
  const exps = cv.exp.filter((e) => t(e.role) || t(e.company));
  if (exps.length) {
    c.push(titreSection(L("Expérience professionnelle", "Work Experience"), acc));
    for (const e of exps) {
      c.push(ligne([t(e.role), [t(e.company), t(e.city)].filter(Boolean).join(", ")].filter(Boolean).join(" - "), { bold: true, after: 20 }));
      if (periode(e.from, e.to)) c.push(ligne(periode(e.from, e.to), { italics: true, size: 19, color: "666666", after: 40 }));
      c.push(...texte(e.desc));
    }
  }
  const edus = cv.edu.filter((e) => t(e.degree) || t(e.school));
  if (edus.length) {
    c.push(titreSection(L("Formation", "Education"), acc));
    for (const e of edus) {
      c.push(ligne([t(e.degree), t(e.school)].filter(Boolean).join(" - "), { bold: true, after: 20 }));
      if (periode(e.from, e.to)) c.push(ligne(periode(e.from, e.to), { italics: true, size: 19, color: "666666", after: 40 }));
      c.push(...texte(e.desc));
    }
  }
  const comp = cv.skills.split(/[,\n]/).map(t).filter(Boolean);
  if (comp.length) { c.push(titreSection(L("Compétences", "Skills"), acc)); c.push(ligne(comp.join(", "))); }
  const langs = cv.langs.filter((l) => t(l.name));
  if (langs.length) { c.push(titreSection(L("Langues", "Languages"), acc)); for (const l of langs) c.push(ligne(t(l.name) + (t(l.level) ? (EN ? ": " : " : ") + t(l.level) : ""))); }
  if (t(cv.hobbies)) { c.push(titreSection(L("Centres d'intérêt", "Interests"), acc)); c.push(...texte(cv.hobbies)); }
  return new Document({ creator: t(cv.name) || "CVLibre", title: "CV", sections: [{ properties: { page: { size: TAILLE, margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } }, children: c }] });
}

export function lettreDocx(l: Lettre) {
  const c: Paragraph[] = [];
  if (t(l.name)) c.push(ligne(t(l.name), { bold: true }));
  c.push(...texte(l.contact));
  c.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
  for (const x of l.rcpt.split("\n").map(t).filter(Boolean)) c.push(new Paragraph({ alignment: EN ? AlignmentType.LEFT : AlignmentType.RIGHT, spacing: { after: 20 }, children: [new TextRun({ text: x, size: 21, font: POLICE })] }));
  const date = new Date().toLocaleDateString(EN ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });
  c.push(new Paragraph({ alignment: EN ? AlignmentType.LEFT : AlignmentType.RIGHT, spacing: { before: 200, after: 240 }, children: [new TextRun({ text: EN ? date : (t(l.city) ? "Fait à " + t(l.city) + ", le " : "Le ") + date, size: 21, font: POLICE })] }));
  if (t(l.subject)) c.push(new Paragraph({ spacing: { after: 240 }, children: [new TextRun({ text: EN ? "Re: " : "Objet : ", bold: true, size: 21, font: POLICE }), new TextRun({ text: t(l.subject), size: 21, font: POLICE })] }));
  for (const p of String(l.body || "").split(/\n\s*\n/).map((x) => t(x.replace(/\n/g, " "))).filter(Boolean)) c.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 160 }, children: [new TextRun({ text: p, size: 21, font: POLICE })] }));
  if (t(l.name)) c.push(new Paragraph({ alignment: EN ? AlignmentType.LEFT : AlignmentType.RIGHT, spacing: { before: 300 }, children: [new TextRun({ text: t(l.name), bold: true, size: 21, font: POLICE })] }));
  return new Document({ creator: t(l.name) || "CVLibre", title: L("Lettre de motivation", "Cover letter"), sections: [{ properties: { page: { size: TAILLE, margin: { top: 1200, bottom: 1100, left: 1250, right: 1250 } } }, children: c }] });
}

export async function partagerWord(doc: Document, nom: string, titre: string) {
  const b64 = await Packer.toBase64String(doc);
  const propre = nom.replace(/\.docx?$/i, "").replace(/[^\p{L}\p{N} _.'-]/gu, "").trim().slice(0, 80) || "Document";
  const f = new File(Paths.cache, propre + ".docx");
  if (f.exists) f.delete();
  f.create(); f.write(b64, { encoding: "base64" });
  const uri = f.uri.includes(" ") ? encodeURI(f.uri) : f.uri;
  if (!(await Sharing.isAvailableAsync())) return;
  await Sharing.shareAsync(uri, { mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", UTI: "org.openxmlformats.wordprocessingml.document", dialogTitle: titre });
  demanderNote();
}
