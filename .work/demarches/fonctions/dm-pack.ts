import { createClient } from "npm:@supabase/supabase-js@2";
// PDF Démarches : Pack dossier à l'acte (Gumroad, 2,99 € TTC). 28 nov 2026.
// Le ping Gumroad arrive par gumroad-ping (relais unique du compte) avec la clé dm_ping_key (tm_cfg).
// Le site envoie un jeton aléatoire dans l'adresse Gumroad (?dm=<jeton>) puis demande ici si ce jeton est payé.
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const H = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "content-type", "Content-Type": "application/json" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });
const DUREE = 24 * 3600e3; // le pack reste ouvert 24 h sur l'appareil qui a payé
const TOK = /^[A-Za-z0-9]{20,64}$/;
async function alerte(sujet: string, lignes: string[]) {
  try {
    const { data } = await sb.from("tm_cfg").select("v").eq("k", "resend_qoaq").maybeSingle();
    if (!data?.v) return;
    await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${data.v}`, "Content-Type": "application/json" }, body: JSON.stringify({
      from: "Alertes Jérémy <alertes@qui-offre-a-qui.fr>", to: ["juryjeremy@gmail.com"], subject: sujet, text: lignes.join("\n") }) });
  } catch { /* rien */ }
}
// Newsletter (28 nov 2026) : double opt-in, désinscription en un clic. Envoi des numéros seulement quand Jeremy le demande.
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const SITE = "https://demarches.cvlibre.com";
async function sha(x: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)); return [...new Uint8Array(b)].map((v) => v.toString(16).padStart(2, "0")).join(""); }
function cle() { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); }
async function envoyer(to: string, sujet: string, html: string, text: string) {
  const { data } = await sb.from("tm_cfg").select("k,v").in("k", ["resend_cvlibre", "resend_qoaq"]);
  const cles: Record<string, string> = {}; (data || []).forEach((r) => { cles[r.k] = r.v; });
  const essais: [string, string][] = [["resend_cvlibre", "PDF Démarches <nepasrepondre@cvlibre.com>"], ["resend_qoaq", "PDF Démarches <nepasrepondre@qui-offre-a-qui.fr>"]];
  for (const [k, from] of essais) {
    if (!cles[k]) continue;
    try {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${cles[k]}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [to], reply_to: "contact@cvlibre.com", subject: sujet, html, text }) });
      if (r.ok) return true;
      console.log("resend", from, (await r.text()).slice(0, 200));
    } catch (e) { console.log("resend", String(e).slice(0, 200)); }
  }
  return false;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  const u = new URL(req.url);
  const pk = u.searchParams.get("gumroad");
  if (pk && req.method === "POST") {
    const { data: kc } = await sb.from("tm_cfg").select("v").eq("k", "dm_ping_key").maybeSingle();
    if (!kc?.v || pk !== kc.v) return J({ ok: false }, 403);
    const f = new URLSearchParams(await req.text());
    const perm = `${f.get("product_permalink") || ""} ${f.get("permalink") || ""} ${f.get("product_name") || ""}`;
    if (!/tenqbu|Pack dossier PDF D/i.test(perm)) return J({ ok: true, skip: true });
    const body: Record<string, string> = {}; f.forEach((v, k) => { body[k] = v; });
    const token = String(f.get("url_params[dm]") || "");
    const pack = String(f.get("url_params[pack]") || "").replace(/[^a-z-]/g, "").slice(0, 30);
    const mail = String(f.get("email") || "").toLowerCase().trim().slice(0, 254);
    const sale = String(f.get("sale_id") || "").slice(0, 80);
    const rembourse = f.get("refunded") === "true" || f.get("disputed") === "true" || f.get("chargebacked") === "true";
    if (!TOK.test(token)) {
      await alerte("⚠️ Pack dossier PDF Démarches : paiement sans jeton", [`E-mail : ${mail}`, `Vente : ${sale}`, "Le client n'a pas pu être débloqué automatiquement. Demande à Claude de l'aider."]);
      return J({ ok: false });
    }
    const { data: avant } = await sb.from("dm_packs").select("rembourse").eq("token", token).maybeSingle();
    if (avant && avant.rembourse === rembourse) return J({ ok: true, deja: true });
    await sb.from("dm_packs").upsert({ token, pack, sale_id: sale, email: mail, prix: `${f.get("price") || ""} ${f.get("currency") || ""}`, rembourse, body }, { onConflict: "token" });
    await alerte(rembourse ? "↩️ Pack dossier PDF Démarches : remboursement" : "💶 Pack dossier PDF Démarches vendu", [`Pack : ${pack || "?"}`, `E-mail : ${mail}`, `Prix : ${(Number(f.get("price") || 0) / 100).toFixed(2)} ${f.get("currency") || ""}`, "Déblocage automatique, rien à faire."]);
    return J({ ok: true });
  }
  if (req.method === "GET") {
    const t = u.searchParams.get("t") || "";
    if (!TOK.test(t)) return J({ paye: false }, 400);
    const { data } = await sb.from("dm_packs").select("paid_at,rembourse").eq("token", t).maybeSingle();
    if (!data || data.rembourse) return J({ paye: false });
    const fin = new Date(data.paid_at).getTime() + DUREE;
    return J({ paye: fin > Date.now(), jusqu: new Date(fin).toISOString() });
  }
  if (req.method === "POST") {
    let b: any; try { b = await req.json(); } catch { return J({ ok: false }, 400); }
    const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
    if (b.action === "nl_inscrire") {
      const em = String(b.email || "").trim().toLowerCase().slice(0, 254);
      if (!EMAIL.test(em)) return J({ ok: false, raison: "email" }, 400);
      const { data: deja } = await sb.from("dm_abonnes").select("confirme,actif,jeton").eq("email", em).maybeSingle();
      if (deja?.confirme && deja.actif) return J({ ok: true, deja: true });
      const ipH = await sha("dm|" + ip), eh = await sha("dmnl|" + em), dep = new Date(Date.now() - 3600e3).toISOString();
      const { count: ni } = await sb.from("dm_envois").select("id", { count: "exact", head: true }).eq("ip_hash", ipH).gte("at", dep);
      const { count: ne } = await sb.from("dm_envois").select("id", { count: "exact", head: true }).eq("email_hash", eh).gte("at", dep);
      if ((ni || 0) >= 6 || (ne || 0) >= 2) return J({ ok: false, raison: "limite" }, 429);
      await sb.from("dm_envois").insert({ email_hash: eh, ip_hash: ipH });
      const j = deja?.jeton || cle() + cle();
      await sb.from("dm_abonnes").upsert({ email: em, jeton: j, actif: true, source: String(b.src || "site").slice(0, 60) }, { onConflict: "email" });
      const lien = `${SITE}/newsletter/?c=${j}`;
      const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#F3EBDD"><div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;background:#fff;color:#172033;padding:28px 24px"><p style="margin:0 0 18px;font-size:20px;font-weight:bold">PDF Démarches</p><h1 style="font-size:22px;margin:0 0 12px">Confirmez votre inscription</h1><p style="font-size:15px;line-height:1.5;margin:0 0 18px">Un clic pour être prévenu quand une règle d'envoi change (CAF, ANTS, France Travail, impôts...) et recevoir nos nouveaux guides. 2 e-mails par mois au maximum.</p><p style="margin:0 0 18px"><a href="${lien}" style="display:inline-block;background:#17784A;color:#fff;text-decoration:none;font-weight:bold;padding:13px 20px;border-radius:10px">Oui, je confirme</a></p><p style="font-size:12px;color:#5b6475;margin:0">Vous n'avez rien demandé ? Ignorez ce message : sans clic, vous ne recevrez rien.</p></div></body></html>`;
      const ok = await envoyer(em, "Confirmez votre inscription à PDF Démarches", html, `Confirmez votre inscription aux nouvelles de PDF Démarches : ${lien}\n\nVous n'avez rien demandé ? Ignorez ce message.`);
      return J({ ok });
    }
    if (b.action === "nl_confirmer" || b.action === "nl_stop") {
      const j = String(b.j || "");
      if (!/^[a-f0-9]{48}$/.test(j)) return J({ ok: false, raison: "lien" }, 400);
      const maj = b.action === "nl_confirmer" ? { confirme: true, actif: true, confirme_at: new Date().toISOString() } : { actif: false };
      const { data } = await sb.from("dm_abonnes").update(maj).eq("jeton", j).select("email");
      if (b.action === "nl_confirmer" && data && data.length) await alerte("📬 PDF Démarches : nouvel abonné à la newsletter", [`Source : ${String(b.src || "")}`]);
      return J({ ok: !!(data && data.length) });
    }
  }
  return J({ ok: false }, 405);
});
