// Les deux seules fonctions d'IA (facultatives) : lire un ancien CV, reformuler la lettre. Même service que le site :
// 10 par jour et par personne (limite du serveur, comme le site).
import { L, EN, PAYS, PAGE } from "./i18n";
import { blankEdu, blankExp, blankLang, type CV } from "./store";

const AI = "https://cvlibre-ai-production.up.railway.app";
const H = { "content-type": "application/json", Origin: "https://cvlibre.com" };

export const ERREURS: Record<string, string> = EN ? {
  limit: "You have used your 10 AI helps for today. Come back tomorrow.",
  busy: "The service is very busy right now. Please try again a little later.",
  empty: "Choose your old resume first.",
  net: "Unable to connect. Check your connection and try again.",
} : {
  limit: "Vous avez utilisé vos 10 aides de l'IA du jour. Revenez demain.",
  busy: "Le service est très demandé en ce moment. Réessayez un peu plus tard.",
  empty: "Choisissez d'abord votre ancien CV.",
  net: "Connexion impossible. Vérifiez votre connexion et réessayez.",
};

async function post(path: string, body: any): Promise<any> {
  try {
    const r = await fetch(AI + path, { method: "POST", headers: H, body: JSON.stringify(EN ? { ...body, lang: "en", cc: "US" } : body) });
    return await r.json().catch(() => ({ error: "api" }));
  } catch { return { error: "net" }; }
}

const str = (x: any) => (typeof x === "string" ? x.trim() : "");
function liste<T>(a: any, max: number, fn: (x: any) => T, vide: () => T): T[] { const r = (Array.isArray(a) ? a : []).slice(0, max).map(fn); return r.length ? r : [vide()]; }

export async function lireAncienCV(file: { type: string; data: string }, actuel: CV): Promise<{ cv?: CV; left?: number; error?: string }> {
  const j = await post("/fill", { text: "", file });
  if (j.error || !j.cv) return { error: ERREURS[j.error] || (EN ? "" : j.msg) || L("La lecture n'a pas marché cette fois. Réessayez.", "Reading did not work this time. Please try again.") };
  const c = j.cv;
  return {
    left: j.left,
    cv: {
      ...actuel,
      name: str(c.name), title: str(c.title), email: str(c.email), phone: str(c.phone), city: str(c.city), link: str(c.link), summary: str(c.summary),
      exp: liste(c.exp, 6, (e: any) => ({ role: str(e?.role), company: str(e?.company), city: str(e?.city), from: str(e?.from), to: str(e?.to), desc: str(e?.desc) }), blankExp),
      edu: liste(c.edu, 4, (e: any) => ({ degree: str(e?.degree), school: str(e?.school), from: str(e?.from), to: str(e?.to), desc: str(e?.desc) }), blankEdu),
      skills: Array.isArray(c.skills) ? c.skills.map(str).filter(Boolean).join(", ") : str(c.skills),
      langs: liste(c.langs, 5, (l: any) => ({ name: str(l?.name), level: str(l?.level) }), blankLang),
      hobbies: str(c.hobbies),
    },
  };
}

export async function reformulerLettre(texte: string, nom = "", genre = ""): Promise<{ text?: string; left?: number; error?: string }> {
  const j = await post("/rewrite", { text: texte.slice(0, 6000), field: "lettre", name: nom.trim().slice(0, 60), genre });
  if (j.error || !j.text) return { error: j.error === "limit" ? ERREURS.limit : ERREURS[j.error] || L("La reformulation n'a pas marché cette fois. Réessayez.", "The rewrite did not work this time. Please try again.") };
  return { text: String(j.text).replace(/[—–]/g, ","), left: j.left };
}
