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
export const lienListe = (id: string) => `${SITE}/liste-de-noel-en-ligne/#l=${id}`;

export const repasCreer = (titre: string, date: string, items: { cat: string; label: string }[]) => post(FN, { action: "liste_creer", titre, date, lieu: "", items });
export const repasCase = (id: string, cat: string) => post(FN, { id, action: "liste_ajouter", cat, label: "" });
export const voeuxLire = (id: string) => post(FN, { action: "liste_lire", id });
export const voeuxAjouter = (id: string, cat: string, label: string) => post(FN, { id, action: "liste_ajouter", cat, label, qui: "", note: "" });
export const voeuxSuppr = (id: string, item: number) => post(FN, { id, action: "liste_suppr", item });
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
