// Pages HTML du CV et de la lettre, pour l'aperçu (WebView) et le PDF (expo-print).
import { CVR, CV_CSS } from "./cvgen";
import type { CV, Lettre } from "./store";

// Même calcul que le site : la feuille remplit un nombre entier de pages, sans page blanche en trop
const FIT = `(function(){var sh=document.querySelector('.sheet');if(!sh)return;var cv=sh.querySelector('.cv');if(cv)cv.style.minHeight='0px';var cs=getComputedStyle(sh),mv=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0),pg=297*96/25.4;var p=Math.max(1,Math.ceil((sh.offsetHeight-3-mv)/Math.max(pg-mv,pg/2)));if(p>1)sh.style.minHeight=(p*297-0.4)+'mm';if(cv)cv.style.minHeight=Math.floor(p*(pg-mv)-4)+'px';})();`;
const ZOOM = `(function(){var w=document.documentElement.clientWidth||window.innerWidth;document.body.style.zoom=(w/(210*96/25.4)).toFixed(4);})();`;

const BASE = `@page{size:A4;margin:0}html,body{margin:0;padding:0;background:#fff;-webkit-text-size-adjust:100%}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}`;

export function cvHtml(cv: CV, mode: "apercu" | "pdf") {
  const sheet = `<div class="sheet t-${cv.tpl}" style="--acc:${cv.accent}">${CVR.render(cv)}</div>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${BASE}${CV_CSS}${mode === "apercu" ? "body{background:#fff}" : ""}</style></head><body>${sheet}<script>${FIT}${mode === "apercu" ? ZOOM : ""}</script></body></html>`;
}

const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as any)[c]);
function aujourdhui() { return new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }

export function lettreHtml(l: Lettre, mode: "apercu" | "pdf") {
  const lignes = (t: string) => String(t || "").split("\n").filter((x) => x.trim()).map((x) => `<div>${esc(x.trim())}</div>`).join("");
  const paras = String(l.body || "").split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim().replace(/\n/g, " "))}</p>`).join("");
  const css = `${BASE}.page{width:210mm;min-height:297mm;box-sizing:border-box;padding:22mm 22mm 20mm;font:11pt/1.5 Helvetica,Arial,sans-serif;color:#1b1f27}.from{margin-bottom:10mm}.from .n{font-weight:700}.to{margin-left:auto;width:75mm;margin-bottom:8mm}.date{text-align:right;margin-bottom:8mm}.obj{margin-bottom:8mm}p{margin:0 0 4mm;text-align:justify}.sign{margin-top:10mm;text-align:right;font-weight:700}`;
  const corps = `<div class="page"><div class="from">${l.name.trim() ? `<div class="n">${esc(l.name.trim())}</div>` : ""}${lignes(l.contact)}</div><div class="to">${lignes(l.rcpt)}</div><div class="date">${l.city.trim() ? "Fait à " + esc(l.city.trim()) + ", le " : "Le "}${aujourdhui()}</div>${l.subject.trim() ? `<div class="obj"><strong>Objet : </strong>${esc(l.subject.trim())}</div>` : ""}${paras}${l.name.trim() ? `<div class="sign">${esc(l.name.trim())}</div>` : ""}</div>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${corps}<script>${mode === "apercu" ? ZOOM : ""}</script></body></html>`;
}

// Lettre préparée à partir des cases (même modèle que le site, sans IA)
export function composerLettre(o: Lettre) {
  const de = (x: string) => (/^[aeiouyhéèêàâîôû]/i.test(x) ? "d'" : "de ") + x;
  const sent = (t: string) => { t = String(t || "").trim().replace(/\s+/g, " "); if (!t) return ""; t = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?…]$/.test(t) ? t : t + "."; };
  const job = o.job.trim(), co = o.company.trim(), au = co ? "au sein " + de(co) : "au sein de votre entreprise";
  const ouv: any = { classique: `Votre offre pour le poste ${de(job)} ${au} a retenu toute mon attention. Je vous adresse ma candidature.`, dynamique: `C'est avec enthousiasme que je vous propose ma candidature au poste ${de(job)} ${au}.`, sobre: `Je vous adresse ma candidature au poste ${de(job)} ${au}.` };
  const fin: any = { classique: "Je me tiens à votre disposition pour vous présenter ma motivation lors d'un entretien.", dynamique: "J'aimerais beaucoup échanger avec vous lors d'un entretien pour vous montrer ce que je peux apporter à votre équipe.", sobre: "Je reste à votre disposition pour un entretien." };
  const P = ["Madame, Monsieur,", ouv[o.tone] || ouv.classique];
  if (o.profile.trim()) P.push(sent(o.profile));
  if (o.why.trim()) P.push(sent(o.why));
  P.push((o.dispo.trim() ? `Je suis disponible ${o.dispo.trim().replace(/[.]$/, "")}. ` : "") + (fin[o.tone] || fin.classique));
  P.push("Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.");
  return { subject: "Candidature au poste " + de(job), body: P.join("\n\n") };
}
