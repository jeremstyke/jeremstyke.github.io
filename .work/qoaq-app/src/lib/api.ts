// Appels au serveur du site Qui offre à qui : le tirage est fait sur le serveur, chaque participant reçoit un lien privé.
import { SITE } from "./theme";

const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq";
const IA = "https://cvlibre-ai-production.up.railway.app/qoaq-idees";

export type Participant = { i: number; nom: string; statut: string; vu: boolean; url?: string };
export type Reponse = { ok?: boolean; _s?: number; raison?: string; [k: string]: any };

async function post(url: string, corps: object): Promise<Reponse> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Origin: SITE }, body: JSON.stringify(corps) });
  let j: Reponse = {};
  try { j = await r.json(); } catch {}
  j._s = r.status;
  return j;
}

export const nouveauTirage = (c: { t: string; ev: string; b: string; d: string; excl: number[][]; prev?: string; noms: string[] }) =>
  post(FN, { t: c.t, ev: c.ev, b: c.b, d: c.d, orga: "", rappel: false, excl: c.excl, prev: c.prev, parts: c.noms.map((nom) => ({ nom, email: "" })) });

export const etat = (id: number, g: string) => post(FN, { action: "etat", id, g });
export const refaire = (id: number, g: string) => post(FN, { action: "refaire", id, g });

export const idees = (c: { pour: string; genre: string[]; age: string; relation: string[]; budget: string; gouts: string[]; style: string[]; eviter: string }) => post(IA, c);

export const listeCreer = (prenom: string, titre: string, items: string[]) => post(FN, { action: "wl_creer", prenom, titre, items });
export const listeMaj = (id: string, cle: string, prenom: string, titre: string, items: string[]) => post(FN, { action: "wl_maj", id, cle, prenom, titre, items });
export const lienListe = (id: string) => `${SITE}/liste-d-envies/#l=${id}`;

export const repasCreer = (titre: string, date: string, items: { cat: string; label: string }[]) => post(FN, { action: "liste_creer", titre, date, lieu: "", items });
export const repasCase = (id: string, cat: string) => post(FN, { id, action: "liste_ajouter", cat, label: "" });
// 19 déc 2026 : liste de vœux en famille protégée, chacun ne modifie que sa partie (clé privée gardée sur le téléphone)
const VX = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq-voeux";
export const voeuxCreer = (titre: string) => post(VX, { action: "creer", titre });
export const voeuxLire = (id: string) => post(VX, { action: "lire", id });
export const voeuxMoi = (id: string, cat: string) => post(VX, { action: "moi", id, cat });
export const voeuxAjouter = (id: string, cat: string, label: string, cle: string) => post(VX, { action: "ajouter", id, cat, label, cle });
export const voeuxSuppr = (id: string, item: number, cle: string) => post(VX, { action: "suppr", id, item, cle });
export const lienVoeux = (id: string) => `${SITE}/liste-de-voeux-en-famille/#l=${id}`;
export const lienRepas = (id: string) => `${SITE}/qui-apporte-quoi/#l=${id}`;

export const amazon = (k: string) => "https://www.amazon.fr/s?k=" + encodeURIComponent(k) + "&tag=quioffreaqui-21";

export function messageErreur(j: Reponse): string {
  if (j._s === 429) return "Trop de demandes depuis ta connexion. Réessaie dans une heure.";
  if (j.raison === "exclusions") return "Ces exclusions rendent le tirage impossible : retire-en une ou ajoute une personne.";
  if (j.raison === "participants") return "Il faut entre 3 et 40 personnes.";
  if (j._s === 0 || j._s === undefined) return "Pas de connexion. Vérifie ton réseau et réessaie.";
  return "Ça n'a pas marché. Réessaie dans un instant.";
}

// Produits des boutiques partenaires Awin (uniquement les marchands où le site est accepté, liens suivis Awin).
// Le fichier est mis à jour chaque nuit sur le site.
export type Produit = { m: string; t: string; p: number; i: string; u: string; c: string };
let awinCache: Promise<Produit[]> | null = null;
export function produitsAwin(): Promise<Produit[]> {
  if (!awinCache) awinCache = fetch("https://qui-offre-a-qui.fr/assets/awin.json").then((r) => r.json()).then((d) => d.produits || []).catch(() => { awinCache = null; return []; });
  return awinCache;
}
const STOP = new Set(["pour", "avec", "dans", "sans", "leur", "cette", "tout", "tous", "petit", "petite", "grand", "grande", "joli", "jolie", "cadeau", "cadeaux", "idee", "personnalise", "personnalisee", "original", "originale", "qualite", "style", "modele", "homme", "femme"]);
const norm = (s: string) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ");
const mots = (s: string) => norm(s).split(" ").filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/(x|s)$/, ""));
export async function partenaires(idees: { titre: string; recherche: string }[], budget: string, gouts: string): Promise<Produit[]> {
  const ps = await produitsAwin();
  const cles: Record<string, number> = {};
  idees.forEach((i) => mots(i.recherche + " " + i.titre).forEach((w) => (cles[w] = (cles[w] || 0) + 2)));
  mots(gouts).forEach((w) => (cles[w] = (cles[w] || 0) + 1));
  const max = (parseFloat(budget) || 20) * 1.2;
  const res: [number, Produit][] = [];
  ps.forEach((x) => {
    if (x.p > max || !x.u.includes("awin1.com")) return;
    const txt = " " + mots(x.t + " " + x.c).join(" ") + " ";
    let sc = 0;
    for (const w in cles) if (txt.includes(" " + w + " ")) sc += cles[w];
    if (sc >= 2) res.push([sc, x]);
  });
  res.sort((a, b) => b[0] - a[0]);
  const out: Produit[] = [], vus = new Set<string>(), parM: Record<string, number> = {};
  for (const [, x] of res) {
    const k = x.t.slice(0, 40);
    if (vus.has(k) || (parM[x.m] || 0) >= 2 || out.length >= 4) continue;
    vus.add(k); parM[x.m] = (parM[x.m] || 0) + 1; out.push(x);
  }
  return out;
}
