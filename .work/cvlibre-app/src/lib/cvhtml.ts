// Pages HTML du CV et de la lettre, pour l'aperçu (WebView) et le PDF (expo-print).
import { L, EN, PAYS, PAGE } from "./i18n";
import { CVR, CV_CSS } from "./cvgen";
import type { CV, Lettre } from "./store";

// Même calcul que le site : la feuille remplit un nombre entier de pages, sans page blanche en trop
// 1.4 : format Letter (215,9 x 279,4 mm) aux États-Unis, A4 en France.
const PW = EN ? 215.9 : 210, PH = EN ? 279.4 : 297;
const FIT = `(function(){var sh=document.querySelector('.sheet');if(!sh)return;var cv=sh.querySelector('.cv');if(cv)cv.style.minHeight='0px';var cs=getComputedStyle(sh),mv=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0),pg=${PH}*96/25.4;var p=Math.max(1,Math.ceil((sh.offsetHeight-3-mv)/Math.max(pg-mv,pg/2)));if(p>1)sh.style.minHeight=(p*${PH}-0.4)+'mm';if(cv)cv.style.minHeight=Math.floor(p*(pg-mv)-4)+'px';})();`;
const ZOOM = `(function(){var w=document.documentElement.clientWidth||window.innerWidth;document.body.style.zoom=(w/(${PW}*96/25.4)).toFixed(4);})();`;

const BASE = `@page{size:${EN ? "letter" : "A4"};margin:0}${EN ? ".sheet{width:215.9mm!important;min-height:279.4mm!important}.cv{min-height:279.4mm}" : ""}html,body{margin:0;padding:0;background:#fff;-webkit-text-size-adjust:100%}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}`;


// 13 déc 2026 : 2 modèles en plus, Prestige et Impact.
// Prestige : grand en-tête en couleur avec la photo ronde, puis une seule colonne et des intertitres à barre.
// Impact : colonne de droite gris anthracite, nom en très grand, dates dans une pastille à gauche de chaque expérience.
const EXTRA_CSS = `
.sheet.t-prestige{padding:0}
.t-prestige .c-head{display:grid;grid-template-columns:1fr auto;grid-template-areas:"id photo" "contact photo";align-items:center;gap:0 10mm;background:var(--acc);color:#fff;padding:16mm 16mm 12mm;border-bottom:3mm solid color-mix(in srgb,var(--acc) 55%,#000)}
.t-prestige .c-id{grid-area:id}
.t-prestige .c-id h1{font:800 30pt/1 "Bricolage Grotesque","Source Sans 3",Arial,sans-serif;letter-spacing:-.02em;color:#fff;margin:0}
.t-prestige .c-title{font-size:13pt;font-weight:600;color:rgba(255,255,255,.9);margin-top:2.5mm;text-transform:uppercase;letter-spacing:.08em}
.t-prestige .c-photo-h{grid-area:photo;width:38mm;height:38mm;border:1.2mm solid #fff;box-shadow:0 2mm 6mm rgba(0,0,0,.25)}
.t-prestige .c-contact-h{grid-area:contact;margin-top:5mm}
.t-prestige .c-contact-h .c-list{display:flex;flex-wrap:wrap;gap:1mm 6mm;font-size:9.5pt;color:#fff;list-style:none;padding:0;margin:0}
.t-prestige .c-cols{display:grid;grid-template-columns:minmax(0,1fr) 58mm;column-gap:10mm;padding:10mm 16mm 14mm;margin:0}
.t-prestige .c-sec h2{display:flex;align-items:center;gap:3mm;color:#111827;font-size:12pt;text-transform:uppercase;letter-spacing:.06em}
.t-prestige .c-sec h2::before{content:"";width:6mm;height:1.6mm;border-radius:1mm;background:var(--acc)}
.t-prestige .c-side{background:color-mix(in srgb,var(--acc) 7%,#fff);border-radius:4mm;padding:7mm 6mm}
.t-prestige .c-tags li{background:var(--acc);color:#fff;border-color:transparent}
.t-prestige .c-date{color:var(--acc);font-weight:700}
.sheet.t-impact{padding:0}
.t-impact .cv{display:grid;grid-template-columns:minmax(0,1fr) 66mm;grid-template-areas:"head side" "body side";grid-template-rows:auto 1fr;min-height:297mm}
.t-impact .c-cols{display:contents}
.t-impact .c-head{grid-area:head;display:block;padding:18mm 12mm 0 15mm}
.t-impact .c-head .c-photo-h,.t-impact .c-contact-h{display:none}
.t-impact .c-id h1{font:900 34pt/.95 "Bricolage Grotesque","Source Sans 3",Arial,sans-serif;letter-spacing:-.03em;color:#111827;margin:0}
.t-impact .c-id h1::after{content:"";display:block;width:22mm;height:2.2mm;background:var(--acc);margin-top:5mm}
.t-impact .c-title{font-size:13.5pt;font-weight:700;color:var(--acc);margin-top:4mm}
.t-impact .c-main{grid-area:body;padding:8mm 12mm 14mm 15mm}
.t-impact .c-side{grid-area:side;background:#22272f;color:#e8ebf0;padding:18mm 8mm 14mm}
.t-impact .c-photo-s{display:block;width:44mm;height:44mm;border-radius:3mm;margin:0 auto 9mm;border:1mm solid var(--acc)}
.t-impact .c-contact-s{display:block}
.t-impact .c-side .c-sec h2{color:#fff;border-left:1.6mm solid var(--acc);padding-left:2.5mm}
.t-impact .c-side .c-tags li{background:rgba(255,255,255,.1);color:#fff;border-color:transparent}
.t-impact .c-side .c-lang span{color:#b9c0cc}
.t-impact .c-main .c-sec h2{color:#111827;font-size:12.5pt}
.t-impact .c-main .c-item{display:grid;grid-template-columns:27mm minmax(0,1fr);column-gap:5mm}
.t-impact .c-main .c-item .c-line{display:contents}
.t-impact .c-main .c-item .c-line strong{grid-column:2;grid-row:1}
.t-impact .c-main .c-item .c-date{grid-column:1;grid-row:1/span 3;align-self:start;background:var(--acc);color:#fff;border-radius:1.5mm;padding:1mm 2mm;font-size:8.5pt;font-weight:700;text-align:center;white-space:normal}
.t-impact .c-main .c-item .c-sub,.t-impact .c-main .c-item .c-desc{grid-column:2}
`;

export function cvHtml(cv: CV, mode: "apercu" | "pdf") {
  let rendu: string = CVR.render(cv);
  if (EN) for (const [a, b] of TITRES_EN) rendu = rendu.split(a).join(b);
  const sheet = `<div class="sheet t-${cv.tpl}" style="--acc:${cv.accent}">${rendu}</div>`;
  return `<!doctype html><html lang="${EN ? "en" : "fr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${BASE}${CV_CSS}${EXTRA_CSS}${mode === "apercu" ? "body{background:#fff}" : ""}</style></head><body>${sheet}<script>${FIT}${mode === "apercu" ? ZOOM : ""}</script></body></html>`;
}

const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as any)[c]);
function aujourdhui() { return new Date().toLocaleDateString(EN ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
// Titres du CV en anglais (le rendu vient du site français).
const TITRES_EN: [string, string][] = [["<h2>Profil</h2>", "<h2>Summary</h2>"], ["<h2>Expérience professionnelle</h2>", "<h2>Work Experience</h2>"], ["<h2>Formation</h2>", "<h2>Education</h2>"], ["<h2>Compétences</h2>", "<h2>Skills</h2>"], ["<h2>Langues</h2>", "<h2>Languages</h2>"], ["<h2>Centres d&#39;intérêt</h2>", "<h2>Interests</h2>"], [">Votre nom<", ">Your name<"]];

export function lettreHtml(l: Lettre, mode: "apercu" | "pdf") {
  const lignes = (t: string) => String(t || "").split("\n").filter((x) => x.trim()).map((x) => `<div>${esc(x.trim())}</div>`).join("");
  const paras = String(l.body || "").split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim().replace(/\n/g, " "))}</p>`).join("");
  const css = `${BASE}.page{width:${PW}mm;min-height:${PH}mm;box-sizing:border-box;padding:22mm 22mm 20mm;font:11pt/1.5 Helvetica,Arial,sans-serif;color:#1b1f27}.from{margin-bottom:10mm}.from .n{font-weight:700}.to{margin-left:auto;width:75mm;margin-bottom:8mm}.date{text-align:right;margin-bottom:8mm}.obj{margin-bottom:8mm}p{margin:0 0 4mm;text-align:justify}.sign{margin-top:10mm;text-align:right;font-weight:700}`;
  const corps = `<div class="page"><div class="from">${l.name.trim() ? `<div class="n">${esc(l.name.trim())}</div>` : ""}${lignes(l.contact)}</div><div class="to"${EN ? ' style="margin-left:0"' : ""}>${lignes(l.rcpt)}</div><div class="date"${EN ? ' style="text-align:left"' : ""}>${EN ? "" : l.city.trim() ? "Fait à " + esc(l.city.trim()) + ", le " : "Le "}${aujourdhui()}</div>${l.subject.trim() ? `<div class="obj"><strong>${EN ? "Re: " : "Objet : "}</strong>${esc(l.subject.trim())}</div>` : ""}${paras}${l.name.trim() ? `<div class="sign"${EN ? ' style="text-align:left"' : ""}>${esc(l.name.trim())}</div>` : ""}</div>`;
  return `<!doctype html><html lang="${EN ? "en" : "fr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${corps}<script>${mode === "apercu" ? ZOOM : ""}</script></body></html>`;
}

// Lettre préparée à partir des cases (même modèle que le site, sans IA)
export function composerLettre(o: Lettre) {
  if (EN) return composerLettreEn(o);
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

// Version américaine (1.4) : formule « Dear Hiring Manager », sans formule de politesse à la française.
function composerLettreEn(o: Lettre) {
  const sent = (t: string) => { t = String(t || "").trim().replace(/\s+/g, " "); if (!t) return ""; t = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?…]$/.test(t) ? t : t + "."; };
  const job = o.job.trim(), co = o.company.trim(), at = co ? " at " + co : "";
  const ouv: any = { classique: `I am writing to apply for the ${job} position${at}. Your job posting caught my attention, and I believe my experience makes me a strong fit.`, dynamique: `I am excited to apply for the ${job} position${at}.`, sobre: `I am applying for the ${job} position${at}.` };
  const fin: any = { classique: "I would welcome the opportunity to discuss how I can contribute to your team. Thank you for your time and consideration.", dynamique: "I would love the chance to talk with you about what I can bring to your team. Thank you for your time.", sobre: "Thank you for your time. I look forward to hearing from you." };
  const P = ["Dear Hiring Manager,", ouv[o.tone] || ouv.classique];
  if (o.profile.trim()) P.push(sent(o.profile));
  if (o.why.trim()) P.push(sent(o.why));
  P.push((o.dispo.trim() ? `I am available ${o.dispo.trim().replace(/[.]$/, "")}. ` : "") + (fin[o.tone] || fin.classique));
  P.push("Sincerely,");
  return { subject: "Application for the " + job + " position", body: P.join("\n\n") };
}
