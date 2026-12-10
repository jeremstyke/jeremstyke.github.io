// Mes garanties (app iPhone) : lecture d'un ticket par l'IA et lettre de réclamation.
// Projet Supabase pote-ia. Code source : app Mes garanties, backend/garanties/index.ts
// L'app n'a aucun compte : chaque téléphone envoie un identifiant aléatoire (appareil) pour compter ses utilisations du mois.
// L'IA tourne sur le service Railway qr-logo-ia (routes /garantie-lire et /garantie-lettre, clé partagée dm_ia_key).
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const IA = "https://qr-logo-ia-production.up.railway.app";
// CORS : seulement pour l'aperçu web de l'app (l'app iPhone n'en a pas besoin)
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST,OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

async function cfg(k: string) {
  const { data } = await db.from("tm_cfg").select("v").eq("k", k).maybeSingle();
  return data?.v || "";
}
async function hash(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mg:" + s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
const mois = () => new Date().toISOString().slice(0, 7);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method === "GET") return J({ ok: true });
  if (req.method !== "POST") return J({ error: "inconnu" }, 404);
  let b: any; try { b = await req.json(); } catch { return J({ error: "format" }, 400); }
  const appareil = String(b.appareil || "");
  if (!/^[a-f0-9-]{20,40}$/i.test(appareil)) return J({ error: "format" }, 400);
  const ip = await hash((req.headers.get("x-forwarded-for") || "").split(",")[0].trim());
  const m = mois();

  // Combien il reste ce mois-ci (pour l'affichage dans l'app)
  if (b.action === "quota") {
    const { data } = await db.from("mg_usage").select("lectures,lettres").eq("appareil", appareil).eq("mois", m).maybeSingle();
    const ml = Number(await cfg("mg_lectures_mois")) || 10, mt = Number(await cfg("mg_lettres_mois")) || 5;
    return J({ lectures: Math.max(0, ml - (data?.lectures || 0)), lettres: Math.max(0, mt - (data?.lettres || 0)), max_lectures: ml, max_lettres: mt });
  }

  const type = b.action === "lire" ? "lecture" : b.action === "lettre" ? "lettre" : "";
  if (!type) return J({ error: "inconnu" }, 404);
  if (type === "lecture" && (typeof b.image !== "string" || b.image.length > 2_900_000)) return J({ error: "format" }, 400);
  const max = Number(await cfg(type === "lecture" ? "mg_lectures_mois" : "mg_lettres_mois")) || (type === "lecture" ? 10 : 5);
  const budget = Number(await cfg("mg_budget_mois")) || 1500;
  const { data: n, error } = await db.rpc("mg_compter", { p_app: appareil, p_mois: m, p_type: type, p_max: max, p_ip: ip, p_ip_max: 60, p_budget: budget });
  if (error) { console.log("compter", error.message); return J({ error: "serveur" }, 500); }
  if (n === -1) return J({ error: "limite", max }, 429);
  if (n === -2 || n === -3) return J({ error: "occupe" }, 429);

  const corps = type === "lecture"
    ? { k: await cfg("dm_ia_key"), image: b.image }
    : { k: await cfg("dm_ia_key"), achat: b.achat || {}, panne: String(b.panne || "").slice(0, 400), demande: String(b.demande || "").slice(0, 60), nom: String(b.nom || "").slice(0, 60) };
  const r = await fetch(IA + (type === "lecture" ? "/garantie-lire" : "/garantie-lettre"), {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps), signal: AbortSignal.timeout(55000),
  }).catch(() => null);
  const j = r ? await r.json().catch(() => null) : null;
  if (!r || !r.ok || !j || j.error) {
    await db.rpc("mg_rendre", { p_app: appareil, p_mois: m, p_type: type });
    return J({ error: j?.error === "format" ? "format" : "ia" }, 502);
  }
  return J({ ...j, reste: Math.max(0, max - n) });
});
