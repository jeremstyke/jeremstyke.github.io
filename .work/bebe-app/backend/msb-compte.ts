// Tibou : suivi bébé, compte facultatif (2 janv. 2027, Jeremy : « proposer tout au long du parcours de créer un compte pour sauvegarder tout,
// synchroniser s'ils changent de téléphone et garder leurs photos pour toujours » ; « pas de lien magique, un code »).
// Un compte = une adresse e-mail reliée à un membre d'une famille. Connexion par code à 6 chiffres envoyé par e-mail (Resend).
// Actions : code, lier (relier l'e-mail au membre de ce téléphone), retrouver (nouveau téléphone), etat, supprimer.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const SECRET = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "x";
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const UUID = /^[0-9a-f-]{36}$/i;
const H = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...H, "Content-Type": "application/json" } });
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
const masque = (e: string) => { const [u, d] = e.split("@"); return (u.length <= 2 ? u[0] + "*" : u.slice(0, 2) + "*".repeat(Math.min(6, u.length - 2))) + "@" + d; };

async function envoyer(to: string, sujet: string, html: string, text: string) {
  const { data } = await sb.from("tm_cfg").select("k,v").in("k", ["resend_cvlibre", "resend_qoaq"]);
  const cles: Record<string, string> = {}; (data || []).forEach((r: any) => { cles[r.k] = r.v; });
  for (const [k, from] of [["resend_qoaq", "Tibou : suivi bébé <nepasrepondre@qui-offre-a-qui.fr>"], ["resend_cvlibre", "Tibou : suivi bébé <nepasrepondre@cvlibre.com>"]]) {
    if (!cles[k]) continue;
    try {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${cles[k]}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], reply_to: "jbe.jury@icloud.com", subject: sujet, html, text }) });
      if (r.ok) return true;
      console.log("resend", from, (await r.text()).slice(0, 200));
    } catch (e) { console.log("resend", String(e).slice(0, 200)); }
  }
  return false;
}

function mail(code: string) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Ton code Tibou : suivi bébé</title></head><body style="margin:0;padding:0;background:#EEF4FF"><div style="display:none;max-height:0;overflow:hidden;opacity:0">Ton code : ${code}. Il est valable 15 minutes.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EEF4FF"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#26244A"><tr><td style="background:#5B4BDB;padding:18px 24px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:12px"><img src="https://tibou-app.com/icone.png" width="40" height="40" alt="" style="display:block;border:0;border-radius:10px"></td><td><div style="font-size:19px;font-weight:bold;color:#ffffff">Tibou : suivi bébé</div><div style="font-size:13px;color:#E4E0FF">Le suivi de bébé, à deux</div></td></tr></table></td></tr><tr><td style="padding:28px 28px 8px"><p style="margin:0 0 6px;font-size:22px;font-weight:bold">Ton code</p><p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#5B5880">Saisis ce code dans l'appli pour sauvegarder ton suivi et retrouver tes photos sur n'importe quel téléphone.</p></td></tr><tr><td align="center" style="padding:0 28px"><div style="background:#F1EEFF;border:2px solid #C3BAFF;border-radius:14px;padding:18px 10px;font-size:38px;font-weight:bold;letter-spacing:6px;font-family:'Courier New',Courier,monospace">${code}</div><p style="margin:12px 0 0;font-size:14px;color:#5B5880">Valable 15 minutes.</p></td></tr><tr><td style="padding:22px 28px 6px"><div style="background:#E3F3E9;border-radius:12px;padding:14px 16px;font-size:14px;line-height:1.5;color:#17633C">🔒 <b>Ne donne ce code à personne.</b> Tibou : suivi bébé ne te le demandera jamais par message ou par téléphone.</div></td></tr><tr><td style="padding:16px 28px 26px;font-size:14px;line-height:1.5;color:#5B5880">Tu n'as rien demandé ? Ignore ce message : sans ce code, personne ne peut accéder au suivi.</td></tr><tr><td style="border-top:1px solid #EEF4FF;padding:14px 28px 20px;font-size:12px;color:#8a88a3"><a href="https://tibou-app.com/" style="color:#5B4BDB;font-weight:bold;text-decoration:none">tibou-app.com</a></td></tr></table></td></tr></table></body></html>`;
}

async function verifier(em: string, code: string) {
  const { data: c } = await sb.from("msb_codes").select("code_hash,expire,essais").eq("email", em).maybeSingle();
  if (!c || new Date(c.expire).getTime() < Date.now()) return "expire";
  if (c.essais >= 5) return "essais";
  if ((await sha(`msbk|${em}|${code}|${SECRET}`)) !== c.code_hash) { await sb.from("msb_codes").update({ essais: c.essais + 1 }).eq("email", em); return "code"; }
  await sb.from("msb_codes").delete().eq("email", em);
  return "";
}
async function estMembre(f: string, m: string) {
  if (!UUID.test(f) || !UUID.test(m)) return null;
  const { data } = await sb.from("msb_membres").select("id,prenom,role").eq("famille", f).eq("id", m).maybeSingle();
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  let b: any = {}; try { b = await req.json(); } catch { return J({ ok: false }, 400); }
  const em = String(b.email || "").trim().toLowerCase().slice(0, 254);
  const code = String(b.code || "").replace(/\D/g, "");

  if (b.action === "code") {
    if (!EMAIL.test(em)) return J({ ok: false, raison: "email" }, 400);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const eh = await sha("e|" + em), ih = await sha("i|" + ip), dep = new Date(Date.now() - 3600e3).toISOString();
    const { count: ne } = await sb.from("msb_code_envois").select("id", { count: "exact", head: true }).eq("email_hash", eh).gte("at", dep);
    const { count: ni } = await sb.from("msb_code_envois").select("id", { count: "exact", head: true }).eq("ip_hash", ih).gte("at", dep);
    if ((ne || 0) >= 5 || (ni || 0) >= 20) return J({ ok: false, raison: "trop" }, 429);
    if (b.intention === "retrouver") { const { data } = await sb.from("msb_comptes").select("email").eq("email", em).maybeSingle(); if (!data) return J({ ok: false, raison: "inconnu" }, 404); }
    await sb.from("msb_code_envois").insert({ email_hash: eh, ip_hash: ih });
    const a = new Uint32Array(1); crypto.getRandomValues(a); const c = String(a[0] % 1e6).padStart(6, "0");
    await sb.from("msb_codes").upsert({ email: em, code_hash: await sha(`msbk|${em}|${c}|${SECRET}`), expire: new Date(Date.now() + 15 * 60e3).toISOString(), essais: 0 }, { onConflict: "email" });
    const ok = await envoyer(em, `${c} : ton code Tibou : suivi bébé`, mail(c), `Ton code Tibou : suivi bébé : ${c}\n\nIl est valable 15 minutes. Tu n'as rien demandé ? Ignore ce message.`);
    return J({ ok }, ok ? 200 : 502);
  }

  if (b.action === "lier") {
    if (!EMAIL.test(em) || code.length !== 6) return J({ ok: false, raison: "code" }, 400);
    const moi = await estMembre(String(b.f), String(b.m));
    if (!moi) return J({ ok: false, raison: "membre" }, 403);
    const r = await verifier(em, code); if (r) return J({ ok: false, raison: r }, 400);
    await sb.from("msb_comptes").delete().eq("famille", b.f).eq("membre", b.m).neq("email", em); // un seul e-mail par membre
    await sb.from("msb_comptes").upsert({ email: em, famille: b.f, membre: b.m, vu: new Date().toISOString() }, { onConflict: "email" });
    return J({ ok: true, email: em });
  }

  if (b.action === "retrouver") {
    if (!EMAIL.test(em) || code.length !== 6) return J({ ok: false, raison: "code" }, 400);
    const r = await verifier(em, code); if (r) return J({ ok: false, raison: r }, 400);
    const { data: c } = await sb.from("msb_comptes").select("famille,membre").eq("email", em).maybeSingle();
    if (!c) return J({ ok: false, raison: "inconnu" }, 404);
    const moi = await estMembre(c.famille, c.membre);
    if (!moi) return J({ ok: false, raison: "retire" }, 410); // retiré de la famille entre-temps
    await sb.from("msb_comptes").update({ vu: new Date().toISOString() }).eq("email", em);
    return J({ ok: true, famille: c.famille, moi, email: em });
  }

  if (b.action === "etat") {
    if (!(await estMembre(String(b.f), String(b.m)))) return J({ ok: false }, 403);
    const { data } = await sb.from("msb_comptes").select("email").eq("famille", b.f).eq("membre", b.m).maybeSingle();
    return J({ ok: true, email: data?.email ? masque(data.email) : null });
  }

  if (b.action === "supprimer") {
    if (!UUID.test(String(b.f)) || !UUID.test(String(b.m))) return J({ ok: false }, 400);
    await sb.from("msb_comptes").delete().eq("famille", b.f).eq("membre", b.m);
    return J({ ok: true });
  }
  return J({ ok: false }, 400);
});
