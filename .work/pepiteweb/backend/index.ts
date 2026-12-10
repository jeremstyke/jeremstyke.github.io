// Ma solution : réception des propositions (problème, solution, site). Projet Supabase pote-ia.
// Code source : jeremstyke/jeremstyke.github.io, .work/masolution/backend/index.ts
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const DE = "Ma solution <masolution@cvlibre.com>"; // domaine déjà vérifié dans Resend
const MOI = "juryjeremy@gmail.com";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST,OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const propre = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);

async function cle() {
  const { data } = await db.from("tm_cfg").select("v").eq("k", "resend_cvlibre").maybeSingle();
  return data?.v || "";
}
async function mail(to: string, subject: string, html: string, reply?: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${await cle()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: DE, to: [to], subject, html, ...(reply ? { reply_to: reply } : {}) }),
  });
  return r.ok;
}
async function hash(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ms:" + s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return J({ ok: false }, 405);
  let b: any; try { b = await req.json(); } catch { return J({ ok: false, raison: "format" }, 400); }
  if (b.hp) return J({ ok: true }); // robot
  const p = {
    prenom: propre(b.prenom, 60), email: propre(b.email, 160).toLowerCase(), site: propre(b.site, 300),
    titre: propre(b.titre, 140), probleme: propre(b.probleme, 3000), solution: propre(b.solution, 4000), resultat: propre(b.resultat, 1500),
  };
  if (!p.prenom || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(p.email)) return J({ ok: false, raison: "contact" }, 400);
  if (!/^https?:\/\/[^\s/]+\.[a-z]{2,}/i.test(p.site)) return J({ ok: false, raison: "site" }, 400);
  if (p.titre.length < 10 || p.probleme.length < 80 || p.solution.length < 120) return J({ ok: false, raison: "court" }, 400);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const ip_h = await hash(ip);
  const depuis = new Date(Date.now() - 86400000).toISOString();
  const { count } = await db.from("ms_propositions").select("id", { count: "exact", head: true }).eq("ip_h", ip_h).gte("created_at", depuis);
  if ((count || 0) >= 3) return J({ ok: false, raison: "limite" }, 429);
  const { data, error } = await db.from("ms_propositions").insert({ ...p, ip_h }).select("id").single();
  if (error) return J({ ok: false, raison: "base" }, 500);
  const bloc = (t: string, v: string) => v ? `<p style="margin:14px 0 4px;font-weight:700">${t}</p><div style="white-space:pre-wrap">${esc(v)}</div>` : "";
  await mail(MOI, `Ma solution : nouvelle proposition n°${data.id} (${p.titre})`,
    `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#101828;max-width:640px">
<p>Nouvelle proposition sur Ma solution. Pour la valider, dis à Claude : « valide la proposition ${data.id} ».</p>
${bloc("Titre", p.titre)}${bloc("Prénom", p.prenom)}${bloc("E-mail", p.email)}${bloc("Site", p.site)}${bloc("Le problème", p.probleme)}${bloc("La solution", p.solution)}${bloc("Le résultat", p.resultat)}</div>`, p.email);
  await mail(p.email, "Ma solution : nous avons bien reçu votre proposition",
    `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#101828;max-width:600px">
<p>Bonjour ${esc(p.prenom)},</p><p>Merci pour votre proposition « ${esc(p.titre)} ». Nous la lisons, et si elle est retenue, nous en tirons un article qui présente le problème, votre solution et votre site. Vous recevrez le lien à la publication.</p>
<p>La publication est gratuite. Toutes les propositions ne sont pas retenues : nous choisissons celles qui aident vraiment nos lecteurs.</p><p>Ma solution</p></div>`);
  return J({ ok: true, id: data.id });
});
