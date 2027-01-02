// Succès (2 janv. 2027, Jeremy) : doux, jamais culpabilisants. Étapes de bébé + petits records des parents.
import type { Bebe, Ev, Membre } from "./store";

export type Succes = { id: string; emoji: string; titre: string; texte: string; ok: boolean; progres?: [number, number]; bebe?: string };

const jours = (a: Date, b: Date) => (b.getTime() - a.getTime()) / 86400000;

function nuitComplete(bibs: Date[]): boolean {
  if (bibs.length < 6) return false;
  const tri = [...bibs].sort((a, b) => a.getTime() - b.getTime());
  const debut = tri[0], fin = tri[tri.length - 1];
  for (let d = new Date(debut); d < fin; d.setDate(d.getDate() + 1)) {
    const s = new Date(d); s.setHours(22, 0, 0, 0);
    const e = new Date(s); e.setHours(e.getHours() + 8);
    if (e > new Date() || s < debut) continue;
    const avant = tri.some((b) => b < s && b > new Date(s.getTime() - 5 * 3600000));
    const apres = tri.some((b) => b >= e && b < new Date(e.getTime() + 5 * 3600000));
    if (avant && apres && !tri.some((b) => b >= s && b < e)) return true;
  }
  return false;
}

export function calculerSucces(tous: Ev[], bebes: Bebe[], membres: Membre[], famille: string): Succes[] {
  const r: Succes[] = [];
  const maintenant = new Date();
  for (const bb of bebes) {
    const ev = tous.filter((e) => (e.data?.b || famille) === bb.id);
    const p = bb.prenom || "Bébé";
    const n = bb.naissance ? new Date(bb.naissance) : null;
    const age = n ? jours(n, maintenant) : -1;
    const etape = (id: string, emoji: string, titre: string, texte: string, j: number) => r.push({ id: bb.id + ":" + id, bebe: bb.id, emoji, titre, texte, ok: age >= j, progres: n ? [Math.min(j, Math.max(0, Math.floor(age))), j] : undefined });
    etape("m1", "🌱", "1 mois", `${p} a soufflé son premier mois.`, 30.4);
    etape("j100", "💯", "100 jours", `100 jours avec ${p}. Ça passe vite, non ?`, 100);
    etape("m6", "🌼", "6 mois", `${p} a 6 mois. La moitié de la première année !`, 182.6);
    etape("a1", "🎂", "1 an", `Joyeux anniversaire ${p} !`, 365.25);
    const bibs = ev.filter((e) => e.kind === "bib");
    r.push({ id: bb.id + ":ml150", bebe: bb.id, emoji: "🍼", titre: "Premier 150 ml", texte: `${p} a bu un biberon de 150 ml ou plus.`, ok: bibs.some((e) => Number(e.data?.ml) >= 150) });
    r.push({ id: bb.id + ":nuit", bebe: bb.id, emoji: "🌙", titre: "Première nuit complète", texte: `${p} a dormi de 22 h à 6 h sans repas. Bravo à toute l'équipe.`, ok: nuitComplete(bibs.map((e) => new Date(e.t))) });
    const kgs = ev.filter((e) => e.kind === "mesure" && Number(String(e.data?.kg ?? "").replace(",", ".")) > 0).map((e) => ({ t: new Date(e.t), v: Number(String(e.data.kg).replace(",", ".")) })).sort((a, b) => a.t.getTime() - b.t.getTime());
    const premier = kgs[0];
    const depart = premier && (!n || jours(n, premier.t) <= 21) ? premier.v : 0;
    const max = kgs.reduce((m, x) => Math.max(m, x.v), 0);
    r.push({ id: bb.id + ":x2", bebe: bb.id, emoji: "⚖️", titre: "Poids doublé", texte: `${p} a doublé son poids de naissance.`, ok: !!depart && max >= depart * 2 });
    r.push({ id: bb.id + ":vaccin", bebe: bb.id, emoji: "💉", titre: "Premier vaccin", texte: `${p} a eu son premier vaccin. Courageux, et toi aussi.`, ok: ev.some((e) => e.kind === "vaccin") });
  }
  const compte = (id: string, emoji: string, titre: string, texte: string, v: number, but: number) => r.push({ id, emoji, titre, texte, ok: v >= but, progres: [Math.min(v, but), but] });
  const repas = tous.filter((e) => e.kind === "bib").length;
  compte("bib100", "🍼", "100 repas", "100 repas donnés et notés.", repas, 100);
  compte("bib1000", "🏆", "1 000 repas", "1 000 repas. Un vrai marathon.", repas, 1000);
  const couches = tous.filter((e) => e.kind === "couche").length;
  compte("couche100", "🧷", "100 couches", "100 couches changées.", couches, 100);
  compte("couche500", "🦸", "500 couches", "500 couches. Rien ne te fait peur.", couches, 500);
  const h = Math.floor(tous.filter((e) => e.kind === "dodo" && e.data?.fin).reduce((s, e) => s + Math.max(0, new Date(e.data.fin).getTime() - new Date(e.t).getTime()), 0) / 3600000);
  compte("dodo100", "😴", "100 h de dodo", "100 heures de sommeil notées.", h, 100);
  const nuit = tous.filter((e) => e.kind === "bib" && new Date(e.t).getHours() < 5).length;
  compte("nuit50", "🦉", "Oiseau de nuit", "50 repas entre minuit et 5 h. Respect.", nuit, 50);
  const parents = membres.filter((m) => m.role === "parent").length;
  r.push({ id: "equipe", emoji: "🤝", titre: "Équipe de choc", texte: "Deux parents connectés, tout est partagé.", ok: parents >= 2 });
  const auteurs = new Set(tous.map((e) => e.auteur)).size;
  r.push({ id: "relais", emoji: "🔁", titre: "Passage de relais", texte: "Plusieurs personnes ont noté pour bébé.", ok: auteurs >= 2 });
  return r;
}
