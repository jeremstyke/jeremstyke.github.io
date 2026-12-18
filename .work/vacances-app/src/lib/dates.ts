// Calcul des dates : périodes de vacances, compte à rebours, jours fériés et ponts.
import { VAC, Per } from "./vacdata";

const J = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const JC = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const M = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MC = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

export function iso(d: Date) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
export function today() { return iso(new Date()); }
export function parse(s: string) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); }
export function addDays(s: string, n: number) { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
export function diff(a: string, b: string) { return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000); }
export function long(s: string) { const d = parse(s); return J[d.getDay()] + " " + d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + M[d.getMonth()] + " " + d.getFullYear(); }
export function court(s: string) { const d = parse(s); return JC[d.getDay()] + " " + d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MC[d.getMonth()]; }
export function jourMois(s: string) { const d = parse(s); return d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + M[d.getMonth()]; }
export function jourSemaine(s: string) { return J[parse(s).getDay()]; }

export function nomVac(n: string) {
  if (/^Pont/.test(n) || /^Après/.test(n)) return n;
  if (/^Grandes/.test(n)) return "les grandes vacances";
  if (/^(Toussaint)$/.test(n)) return "les vacances de la Toussaint";
  if (/^(Hiver|Été|Été austral|Hiver austral)$/.test(n)) return "les vacances d'" + n.toLowerCase();
  if (/^(Septembre|Novembre|Février|Mai)$/.test(n)) return "les vacances de " + n.toLowerCase();
  return "les vacances de " + (/^(Printemps|Carnaval)$/.test(n) ? n.toLowerCase() : n);
}
export function titreVac(n: string) {
  if (/^Pont|^Après|^Grandes/.test(n)) return n;
  if (/^(Hiver|Été|Été austral|Hiver austral)$/.test(n)) return "Vacances d'" + n.toLowerCase();
  if (n === "Toussaint") return "Vacances de la Toussaint";
  if (/^(Septembre|Novembre|Février|Mai)$/.test(n)) return "Vacances de " + n.toLowerCase();
  return "Vacances de " + (/^(Printemps|Carnaval)$/.test(n) ? n.toLowerCase() : n);
}

/** Fusionne les dates embarquées et celles téléchargées (les dernières gagnent). */
let live: Record<string, Per[]> = {};
export function setLive(zone: string, l: Per[]) { live[zone] = l; }
export function periodes(zone: string): Per[] {
  const base = VAC[zone] || [];
  const l = live[zone];
  if (!l || !l.length) return base;
  const ans = new Set(l.map(p => p.an));
  return [...base.filter(p => !ans.has(p.an)), ...l].sort((a, b) => a.d.localeCompare(b.d));
}
export function annees(zone: string) { return [...new Set(periodes(zone).map(p => p.an))].sort(); }
export function anneeCourante(zone: string) {
  const t = today(); const ys = annees(zone);
  const y = new Date().getMonth() >= 6 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  const cand = y + "-" + (y + 1);
  if (ys.includes(cand)) return cand;
  return ys.find(a => periodes(zone).some(p => p.an === a && (p.f || p.d) >= t)) || ys[ys.length - 1];
}

export type Etat = { type: "en" | "avant" | "rien"; p?: Per; jours: number; suivante?: Per };
export function etat(zone: string): Etat {
  const t = today(); const ps = periodes(zone).filter(p => !/^Pont/.test(p.n));
  const en = ps.find(p => p.d <= t && p.f && t < p.f);
  if (en) return { type: "en", p: en, jours: diff(t, en.f!), suivante: ps.find(p => p.d > en.d) };
  const av = ps.find(p => p.d > t);
  if (av) return { type: "avant", p: av, jours: diff(t, av.d) };
  return { type: "rien", jours: 0 };
}

/** Données à jour depuis l'API officielle (data.education.gouv.fr). */
const API_ZONE: Record<string, string> = { A: "Zone A", B: "Zone B", C: "Zone C", Corse: "Corse", Guadeloupe: "Guadeloupe", Martinique: "Martinique", Guyane: "Guyane", "Réunion": "Réunion", Mayotte: "Mayotte", "Saint-Pierre-et-Miquelon": "Saint Pierre et Miquelon", "Polynésie": "Polynésie" };
function loc(s: string) { return new Date(new Date(s).getTime() + 12 * 3600000).toISOString().slice(0, 10); }
function nomCourt(n: string) {
  return n.replace(/^Début des /, "").replace(/^Vacances de la /, "").replace(/^Vacances d'/, "").replace(/^Vacances de /, "").replace(/^Vacances après /, "Après la ").replace(/^Vacances /, "").replace(/^(\w)/, (c) => c.toUpperCase()).replace("1ère", "1re").replace("3ème", "3e").replace("4ème", "4e");
}
export async function telecharger(zone: string): Promise<Per[] | null> {
  const z = API_ZONE[zone]; if (!z) return null;
  const y = new Date().getFullYear();
  const ans = [(y - 1) + "-" + y, y + "-" + (y + 1), (y + 1) + "-" + (y + 2)].map(a => '"' + a + '"').join(",");
  const where = encodeURIComponent('zones="' + z + '" and annee_scolaire in (' + ans + ")");
  const url = "https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/records?select=description,start_date,end_date,population,annee_scolaire&group_by=description,start_date,end_date,population,annee_scolaire&where=" + where + "&limit=100";
  try {
    const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(url, { signal: ctrl.signal }); clearTimeout(tm);
    if (!r.ok) return null;
    const j = await r.json();
    const out: Per[] = []; const vu = new Set<string>();
    for (const x of j.results || []) {
      const pop = String(x.population || "-");
      if (pop !== "-" && !/^Élèves/.test(pop)) continue;
      if (/esclavage|Mi-carême|Abolition/i.test(x.description)) continue;
      const d = loc(x.start_date); let f: string | null = loc(x.end_date);
      if (f === d) f = /^Pont/.test(x.description) ? addDays(d, (8 - parse(d).getDay()) % 7 || 7) : null;
      const n = nomCourt(String(x.description));
      const k = x.annee_scolaire + n; if (vu.has(k)) continue; vu.add(k);
      out.push({ an: x.annee_scolaire, n, d, f });
    }
    return out.length >= 3 ? out.sort((a, b) => a.d.localeCompare(b.d)) : null;
  } catch { return null; }
}

/** Jours fériés (France métropolitaine, plus Alsace-Moselle). */
function paques(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(new Date(y, mo - 1, da, 12));
}
export type Ferie = { d: string; n: string; am?: boolean };
export function feries(y: number, alsace: boolean): Ferie[] {
  const p = paques(y);
  const l: Ferie[] = [
    { d: y + "-01-01", n: "Jour de l'an" }, { d: addDays(p, 1), n: "Lundi de Pâques" }, { d: y + "-05-01", n: "Fête du Travail" },
    { d: y + "-05-08", n: "Victoire 1945" }, { d: addDays(p, 39), n: "Ascension" }, { d: addDays(p, 50), n: "Lundi de Pentecôte" },
    { d: y + "-07-14", n: "Fête nationale" }, { d: y + "-08-15", n: "Assomption" }, { d: y + "-11-01", n: "Toussaint" },
    { d: y + "-11-11", n: "Armistice 1918" }, { d: y + "-12-25", n: "Noël" },
  ];
  if (alsace) l.push({ d: addDays(p, -2), n: "Vendredi saint", am: true }, { d: y + "-12-26", n: "Saint-Étienne", am: true });
  return l.sort((a, b) => a.d.localeCompare(b.d));
}
export type Pont = { d: string; f: Ferie; jours: number };
export function ponts(y: number, alsace: boolean): Pont[] {
  const out: Pont[] = [];
  for (const f of feries(y, alsace)) {
    const w = parse(f.d).getDay();
    if (w === 2) out.push({ d: addDays(f.d, -1), f, jours: 4 });
    if (w === 4) out.push({ d: addDays(f.d, 1), f, jours: 4 });
  }
  return out;
}
export const ALSACE = ["57", "67", "68"];
