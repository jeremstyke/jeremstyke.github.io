// Les deux seules fonctions d'IA (facultatives) : lire un ancien CV, reformuler la lettre. Même service que le site :
// 10 par jour sans CVLibre+ ; avec CVLibre+ et un compte connecté, 50 par jour (le serveur reconnaît le compte par son jeton).
import { blankEdu, blankExp, blankLang, type CV } from "./store";
import { sb } from "./compte";

const AI = "https://cvlibre-ai-production.up.railway.app";
const H = { "content-type": "application/json", Origin: "https://cvlibre.com" };

export const ERREURS: Record<string, string> = {
  limit: "Vous avez utilisé toutes vos aides de l'IA du jour. Revenez demain, ou passez à CVLibre+ (50 par jour avec un compte).",
  busy: "Le service est très demandé en ce moment. Réessayez un peu plus tard.",
  empty: "Choisissez d'abord votre ancien CV.",
  net: "Connexion impossible. Vérifiez votre connexion et réessayez.",
};

async function post(path: string, body: any): Promise<any> {
  try {
    const { data } = await sb.auth.getSession().catch(() => ({ data: { session: null } }) as any);
    if (data?.session?.access_token) body = { ...body, key: data.session.access_token };
    const r = await fetch(AI + path, { method: "POST", headers: H, body: JSON.stringify(body) });
    return await r.json().catch(() => ({ error: "api" }));
  } catch { return { error: "net" }; }
}

const str = (x: any) => (typeof x === "string" ? x.trim() : "");
function liste<T>(a: any, max: number, fn: (x: any) => T, vide: () => T): T[] { const r = (Array.isArray(a) ? a : []).slice(0, max).map(fn); return r.length ? r : [vide()]; }

export async function lireAncienCV(file: { type: string; data: string }, actuel: CV): Promise<{ cv?: CV; left?: number; error?: string }> {
  const j = await post("/fill", { text: "", file });
  if (j.error || !j.cv) return { error: ERREURS[j.error] || j.msg || "La lecture n'a pas marché cette fois. Réessayez." };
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
  if (j.error || !j.text) return { error: j.error === "limit" ? ERREURS.limit : ERREURS[j.error] || "La reformulation n'a pas marché cette fois. Réessayez." };
  return { text: String(j.text).replace(/[—–]/g, ","), left: j.left };
}
