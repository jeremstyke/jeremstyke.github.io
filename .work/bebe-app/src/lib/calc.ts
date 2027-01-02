// Calculs : heures, âge, prévisions et statistiques. Les prévisions viennent des vraies données des derniers jours
// (pas d'une moyenne ancienne) : si le bébé fait ses nuits depuis quelques jours, on ne prévoit plus de biberon la nuit.
import type { Ev } from "./store";

export const heure = (d: Date | string) => { const x = new Date(d); return x.getHours() + " h " + String(x.getMinutes()).padStart(2, "0"); };
export const jourCourt = (d: Date) => ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."][d.getDay()] + " " + d.getDate();
export function duree(ms: number) {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 60) return m + " min";
  const h = Math.floor(m / 60), r = m % 60;
  return h + " h" + (r ? " " + String(r).padStart(2, "0") : "");
}
export function ilYa(d: string | Date) {
  const ms = Date.now() - new Date(d).getTime();
  if (ms < 60000) return "à l'instant";
  if (ms > 36 * 3600000) { const x = new Date(d); return "le " + x.getDate() + "/" + String(x.getMonth() + 1).padStart(2, "0"); }
  return "il y a " + duree(ms);
}
export function age(naissance: string | null) {
  if (!naissance) return "";
  const n = new Date(naissance), a = new Date();
  let mois = (a.getFullYear() - n.getFullYear()) * 12 + (a.getMonth() - n.getMonth());
  if (a.getDate() < n.getDate()) mois--;
  if (mois < 0) return "";
  if (mois === 0) { const j = Math.floor((a.getTime() - n.getTime()) / 86400000); return j <= 1 ? j + " jour" : j + " jours"; }
  if (mois < 24) return mois + " mois";
  return Math.floor(mois / 12) + " ans";
}
export const debutJour = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const estNuit = (d: Date) => { const h = d.getHours(); return h >= 21 || h < 7; };

export function texte(e: Ev): string {
  const d = e.data || {};
  switch (e.kind) {
    case "bib": if (d.mode === "sein") return "Tétée" + ((d.g || 0) + (d.d || 0) ? " " + ((d.g || 0) + (d.d || 0)) + " min" : "") + (d.g && d.d ? " (G " + d.g + ", D " + d.d + ")" : d.g ? " (gauche)" : d.d ? " (droit)" : "");
      return "Biberon" + (d.ml ? " " + d.ml + " ml" : "") + (d.type === "maternel" ? " (lait maternel)" : "");
    case "couche": return "Couche " + (d.pipi && d.selles ? "💧💩 pipi et caca" : d.selles ? "💩 caca" : "💧 pipi");
    case "dodo": return d.fin ? "Sieste de " + duree(new Date(d.fin).getTime() - new Date(e.t).getTime()) : "Dort depuis " + duree(Date.now() - new Date(e.t).getTime());
    case "soin": {
      const l = [d.bain && "Bain", d.cheveux && "cheveux", d.nez && "nez", d.creme && "crème", d.ongles && "ongles", d.cordon && "cordon", d.massage && "massage"].filter(Boolean) as string[];
      return l.length ? l.join(", ").replace(/^./, (c) => c.toUpperCase()) : "Soins";
    }
    case "med": return (d.nom || "Médicament") + (d.dose ? " (" + d.dose + ")" : "");
    case "mesure": return [d.kg && String(d.kg).replace(".", ",") + " kg", d.cm && d.cm + " cm", d.pc && "crâne " + d.pc + " cm"].filter(Boolean).join(", ") || "Mesure";
    case "vaccin": return "Vaccin" + (d.nom ? " : " + d.nom : "");
    case "note": return d.texte || "Note";
    case "souvenir": return "📸 " + (d.legende || d.premiereNom || "Photo du jour");
  }
  return "";
}

const mediane = (a: number[]) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

// Nombre de nuits consécutives (jusqu'à hier soir) sans aucun biberon entre 22 h et 6 h
export function nuitsCompletes(ev: Ev[]): number {
  const bibs = ev.filter((e) => e.kind === "bib").map((e) => new Date(e.t));
  if (bibs.length < 6) return 0;
  const premier = bibs[bibs.length - 1];
  let n = 0;
  for (let i = 0; i < 14; i++) {
    const fin = debutJour(new Date()); fin.setDate(fin.getDate() - i); fin.setHours(6, 0, 0, 0);
    const deb = new Date(fin); deb.setHours(deb.getHours() - 8); // 22 h la veille
    if (deb < premier) break;
    if (fin > new Date()) continue;
    if (bibs.some((b) => b >= deb && b < fin)) break;
    n++;
  }
  return n;
}

// Heure prévue du prochain biberon : écart habituel de la journée, calculé sur les 3 derniers jours
export function prochainBiberon(ev: Ev[]): { quand: Date; nuit: boolean } | null {
  const bibs = ev.filter((e) => e.kind === "bib").map((e) => new Date(e.t)).sort((a, b) => a.getTime() - b.getTime());
  if (bibs.length < 3) return null;
  const limite = Date.now() - 3 * 86400000;
  const ecarts: number[] = [];
  for (let i = 1; i < bibs.length; i++) {
    if (bibs[i].getTime() < limite) continue;
    if (estNuit(bibs[i]) || estNuit(bibs[i - 1])) continue;
    const g = bibs[i].getTime() - bibs[i - 1].getTime();
    if (g > 30 * 60000 && g < 8 * 3600000) ecarts.push(g);
  }
  if (ecarts.length < 2) return null;
  const quand = new Date(bibs[bibs.length - 1].getTime() + mediane(ecarts));
  // S'il fait ses nuits, pas de biberon prévu la nuit : on annonce plutôt le réveil du matin
  if (estNuit(quand) && nuitsCompletes(ev) >= 2) return { quand, nuit: true };
  return { quand, nuit: false };
}

export function dodoEnCours(ev: Ev[]): Ev | null {
  const d = ev.find((e) => e.kind === "dodo");
  return d && !d.data?.fin && Date.now() - new Date(d.t).getTime() < 16 * 3600000 ? d : null;
}

export function dernier(ev: Ev[], kind: string, filtre?: (e: Ev) => boolean) { return ev.find((e) => e.kind === kind && (!filtre || filtre(e))) || null; }

export function dernierPoids(ev: Ev[]) { return ev.find((e) => e.kind === "mesure" && e.data?.kg) || null; }

// Statistiques par jour sur N jours (le plus ancien d'abord)
export function parJour(ev: Ev[], n: number, decalage = 0) {
  const jours: { d: Date; ml: number; bibs: number; couches: number; sommeil: number }[] = [];
  for (let i = n - 1 + decalage; i >= decalage; i--) {
    const d = debutJour(new Date()); d.setDate(d.getDate() - i);
    const f = new Date(d); f.setDate(f.getDate() + 1);
    const du = ev.filter((e) => { const t = new Date(e.t); return t >= d && t < f; });
    const sommeil = ev.filter((e) => e.kind === "dodo" && e.data?.fin).reduce((s, e) => {
      const a = Math.max(new Date(e.t).getTime(), d.getTime()), b = Math.min(new Date(e.data.fin).getTime(), f.getTime());
      return s + Math.max(0, b - a);
    }, 0);
    jours.push({ d, ml: du.filter((e) => e.kind === "bib").reduce((s, e) => s + (Number(e.data?.ml) || 0), 0), bibs: du.filter((e) => e.kind === "bib").length, couches: du.filter((e) => e.kind === "couche").length, sommeil });
  }
  return jours;
}
