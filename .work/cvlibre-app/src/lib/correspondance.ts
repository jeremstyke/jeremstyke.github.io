// Note de correspondance entre le CV et une offre (31 déc 2026) : même calcul que cvlibre.com/mes-offres/ (sans IA, sur le téléphone).
import { cvStore } from "./store";
const STOP: Record<string, 1> = { les: 1, des: 1, une: 1, pour: 1, avec: 1, sur: 1, dans: 1, par: 1, vous: 1, nous: 1, est: 1, sont: 1, poste: 1, profil: 1, mission: 1, missions: 1, ans: 1, experience: 1, votre: 1, notre: 1, nos: 1, vos: 1, qui: 1, que: 1, aux: 1, plus: 1, tres: 1, the: 1, and: 1, for: 1, with: 1, you: 1, our: 1, your: 1, job: 1, will: 1, are: 1 };
function mots(t: string) { return (String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9+#]{3,}/g) || []).filter((w) => !STOP[w]); }
let cle = "", CW: Record<string, 1> = {};
export function aUnCv() {
  const cv: any = cvStore.get();
  return !!(cv && (cv.title || cv.summary || cv.skills || (cv.exp || []).some((e: any) => e && (e.role || e.desc))));
}
function motsCv() {
  const cv: any = cvStore.get();
  const t = [cv.title, cv.skills, cv.summary].concat((cv.exp || []).map((e: any) => (e.role || "") + " " + (e.desc || ""))).concat((cv.edu || []).map((e: any) => e.degree || "")).join(" ");
  if (t === cle) return CW;
  cle = t; CW = {}; mots(t).forEach((w) => { CW[w] = 1; }); return CW;
}
export function scoreOffre(o: { titre: string; desc?: string }, q = ""): number {
  const cw = motsCv(), tw = mots(o.titre), dw = mots(o.desc || ""), qw = mots(q), vu: Record<string, 1> = {};
  let s = 0, h = 0;
  tw.forEach((w) => { if (cw[w] || qw.includes(w)) s += 3; });
  dw.forEach((w) => { if (vu[w]) return; vu[w] = 1; h++; if (cw[w]) s += 1; });
  return Math.max(30, Math.min(96, Math.round(35 + Math.min(60, (s * 60) / Math.max(12, Math.min(40, h / 3 + tw.length * 3))))));
}
