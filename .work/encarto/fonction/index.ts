// Encarto : encart sponsorisé (pub native) pour les sites de Jeremy.
// a=serve  : jusqu'à 3 annonces différentes pour le site appelant (JSON, n=1 à 3)
// a=v      : compte un affichage (encart vu à l'écran)
// a=c      : compte un clic puis redirige vers l'annonceur
// a=demande: formulaire « Annoncer » (POST JSON), e-mail à Jeremy
// a=admin  : tableau de bord (clé admin dans enc_cfg)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const HOSTS = ["pdfdemarches.fr", "lesoiseauxdujardin.fr", "vieillir-chez-soi.fr", "malistebebe.fr", "malistedemariage.fr", "qui-offre-a-qui.fr", "diagnostic-logement.fr", "hoplien.fr", "adresse-temporaire.fr", "encarto.fr", "jeremstyke.github.io"];
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit/i;

function hostOf(v: string | null): string {
  if (!v) return "";
  try { return new URL(v.includes("://") ? v : "https://" + v).hostname.replace(/^www\./, ""); } catch { return ""; }
}
function json(d: unknown, s = 200) { return new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } }); }
const E = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const today = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10);

async function cfg(k: string) { const { data } = await sb.from("enc_cfg").select("v").eq("k", k).maybeSingle(); return data?.v || ""; }

async function serve(host: string, n: number) {
  const d = today();
  const { data } = await sb.from("enc_campagnes").select("id,titre,texte,image,cta,label,sites,exclure,poids,debut,fin").eq("actif", true);
  const ok = (data || []).filter((c) =>
    (c.sites.includes("*") || c.sites.includes(host)) && !c.exclure.includes(host) &&
    (!c.debut || c.debut <= d) && (!c.fin || c.fin >= d));
  const out = [];
  while (ok.length && out.length < n) {
    let t = ok.reduce((s, c) => s + Math.max(1, c.poids), 0) * Math.random();
    let i = 0;
    for (; i < ok.length - 1; i++) { t -= Math.max(1, ok[i].poids); if (t <= 0) break; }
    out.push(ok.splice(i, 1)[0]);
  }
  return out;
}

async function mail(sujet: string, html: string) {
  const { data } = await sb.from("tm_cfg").select("v").eq("k", "resend_qoaq").maybeSingle();
  if (!data?.v) return;
  try {
    await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${data.v}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Encarto <alertes@qui-offre-a-qui.fr>", to: ["juryjeremy@gmail.com"], subject: sujet, html }) });
  } catch (e) { console.log("resend", String(e).slice(0, 200)); }
}

async function admin(url: URL) {
  const k = url.searchParams.get("k") || "";
  if (!k || k !== await cfg("admin_key")) return new Response("Accès refusé", { status: 403 });
  const id = url.searchParams.get("toggle");
  if (id) {
    const { data } = await sb.from("enc_campagnes").select("actif").eq("id", id).maybeSingle();
    if (data) await sb.from("enc_campagnes").update({ actif: !data.actif }).eq("id", id);
    return new Response(null, { status: 303, headers: { Location: `?a=admin&k=${k}` } });
  }
  const depuis = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const [{ data: camps }, { data: st }, { data: dem }] = await Promise.all([
    sb.from("enc_campagnes").select("*").order("id"),
    sb.from("enc_stats").select("*").gte("day", depuis),
    sb.from("enc_demandes").select("*").order("id", { ascending: false }).limit(20),
  ]);
  const tot: Record<number, { v: number; c: number }> = {}; const parSite: Record<string, { v: number; c: number }> = {}; const parJour: Record<string, { v: number; c: number }> = {};
  for (const s of st || []) {
    (tot[s.cid] ||= { v: 0, c: 0 }); tot[s.cid].v += s.vues; tot[s.cid].c += s.clics;
    (parSite[s.host] ||= { v: 0, c: 0 }); parSite[s.host].v += s.vues; parSite[s.host].c += s.clics;
    (parJour[s.day] ||= { v: 0, c: 0 }); parJour[s.day].v += s.vues; parJour[s.day].c += s.clics;
  }
  const taux = (o?: { v: number; c: number }) => o && o.v ? (100 * o.c / o.v).toFixed(1) + " %" : "-";
  const rows = (camps || []).map((c) => `<tr><td><b>${E(c.nom)}</b><br><small>${E(c.titre)}</small></td><td>${E(c.label)}</td><td>${c.actif ? "Active" : "En pause"}${c.fin ? "<br><small>jusqu'au " + E(c.fin) + "</small>" : ""}</td><td>${tot[c.id]?.v || 0}</td><td>${tot[c.id]?.c || 0}</td><td>${taux(tot[c.id])}</td><td><a href="?a=admin&k=${k}&toggle=${c.id}">${c.actif ? "Mettre en pause" : "Activer"}</a></td></tr>`).join("");
  const sites = Object.entries(parSite).sort((a, b) => b[1].v - a[1].v).map(([h, o]) => `<tr><td>${E(h)}</td><td>${o.v}</td><td>${o.c}</td><td>${taux(o)}</td></tr>`).join("");
  const jours = Object.entries(parJour).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14).map(([d, o]) => `<tr><td>${E(d)}</td><td>${o.v}</td><td>${o.c}</td><td>${taux(o)}</td></tr>`).join("");
  const dems = (dem || []).map((d) => `<li><b>${E(d.nom)}</b> (${E(d.email)}) ${E(d.site)}<br>${E(d.message)}<br><small>${E(String(d.created_at).slice(0, 16).replace("T", " "))}</small></li>`).join("") || "<li>Aucune pour l'instant.</li>";
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Encarto : tableau de bord</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:0;background:#f4f1ec;color:#1d1b18}main{max-width:900px;margin:auto;padding:16px}h1{font-size:22px}h2{font-size:17px;margin-top:28px}.t{overflow-x:auto;background:#fff;border-radius:12px;border:1px solid #e5ded3}table{border-collapse:collapse;width:100%}td,th{padding:8px 10px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}th{font-size:13px;color:#6b6358}small{color:#6b6358}a{color:#b4432b}ul{background:#fff;border-radius:12px;padding:12px 28px;border:1px solid #e5ded3}</style></head><body><main>
<h1>Encarto : 30 derniers jours</h1>
<h2>Annonces</h2><div class="t"><table><tr><th>Annonce</th><th>Mention</th><th>État</th><th>Vues</th><th>Clics</th><th>Taux</th><th></th></tr>${rows}</table></div>
<h2>Par site</h2><div class="t"><table><tr><th>Site</th><th>Vues</th><th>Clics</th><th>Taux</th></tr>${sites || "<tr><td colspan=4>Pas encore de données.</td></tr>"}</table></div>
<h2>Par jour</h2><div class="t"><table><tr><th>Jour</th><th>Vues</th><th>Clics</th><th>Taux</th></tr>${jours || "<tr><td colspan=4>Pas encore de données.</td></tr>"}</table></div>
<h2>Demandes d'annonceurs</h2><ul>${dems}</ul></main></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);
  const a = url.searchParams.get("a");
  const ua = req.headers.get("user-agent") || "";
  try {
    if (a === "serve") {
      const host = hostOf(url.searchParams.get("h")) || hostOf(req.headers.get("origin"));
      if (!HOSTS.includes(host)) return json([]);
      const n = Math.min(3, Math.max(1, Number(url.searchParams.get("n")) || 1));
      const l = await serve(host, n);
      return json(l.map((c) => ({ id: c.id, titre: c.titre, texte: c.texte, image: c.image, cta: c.cta, label: c.label })));
    }
    if (a === "v" || a === "c") {
      const id = Number(url.searchParams.get("id")); const host = hostOf(url.searchParams.get("h"));
      const { data: c } = await sb.from("enc_campagnes").select("id,lien").eq("id", id).maybeSingle();
      if (c && HOSTS.includes(host) && !BOT.test(ua) && url.searchParams.get("moi") !== "1") await sb.rpc("enc_hit", { p_cid: c.id, p_host: host, p_kind: a });
      if (a === "v") return new Response(null, { status: 204, headers: CORS });
      if (!c) return new Response("Annonce introuvable", { status: 404 });
      const dest = new URL(c.lien);
      if (!dest.searchParams.has("src")) dest.searchParams.set("src", "encarto");
      dest.searchParams.set("utm_source", "encarto"); dest.searchParams.set("utm_medium", host || "inconnu");
      return new Response(null, { status: 302, headers: { Location: dest.toString(), "Cache-Control": "no-store" } });
    }
    if (a === "demande" && req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
      const nom = String(b.nom || "").slice(0, 120), email = String(b.email || "").slice(0, 160), site = String(b.site || "").slice(0, 200), message = String(b.message || "").slice(0, 2000);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message.trim()) return json({ ok: false, err: "champs" }, 400);
      const depuis = new Date(Date.now() - 864e5).toISOString();
      const { count } = await sb.from("enc_demandes").select("id", { count: "exact", head: true }).eq("ip", ip).gte("created_at", depuis);
      if ((count || 0) >= 3) return json({ ok: false, err: "limite" }, 429);
      await sb.from("enc_demandes").insert({ nom, email, site, message, ip });
      await mail("Encarto : nouvelle demande d'annonceur", `<p><b>${E(nom)}</b> (${E(email)})</p><p>Site : ${E(site)}</p><p>${E(message).replace(/\n/g, "<br>")}</p>`);
      return json({ ok: true });
    }
    if (a === "admin") return await admin(url);
    return json({ ok: true, service: "encarto" });
  } catch (e) {
    console.log("encarto", String(e).slice(0, 300));
    return json({ ok: false }, 500);
  }
});
