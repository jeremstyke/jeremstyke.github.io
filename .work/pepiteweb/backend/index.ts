// Pépite web, l'annuaire : comptes (lien par e-mail), inscription des sites, logos, analyse technique sur 100, avis des membres, contact.
// Projet Supabase pote-ia. Code source : jeremstyke/jeremstyke.github.io, .work/pepiteweb/backend/index.ts
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const DE = "Pépite web <pepiteweb@cvlibre.com>"; // domaine déjà vérifié dans Resend
const MOI = "juryjeremy@gmail.com";
const SITE = "https://jeremstyke.github.io/pepiteweb"; // à changer le jour du nom de domaine
const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/masolution";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const propre = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const MAILOK = (e: string) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e);
const CATS = ["Outils en ligne", "Démarches et administration", "Vie pratique", "Shopping", "Voyage et transport", "Cuisine", "Emploi et formation", "Santé et bien-être", "Loisirs et culture", "Créer et gérer un site", "Finances", "Maison et jardin", "Autre"];

async function cfg(k: string) {
  const { data } = await db.from("tm_cfg").select("v").eq("k", k).maybeSingle();
  return data?.v || "";
}
async function mail(to: string, subject: string, html: string, reply?: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${await cfg("resend_cvlibre")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: DE, to: [to], subject, html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#101828;max-width:620px">${html}</div>`, ...(reply ? { reply_to: reply } : {}) }),
  });
  return r.ok;
}
async function hash(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ms:" + s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
const ipH = (req: Request) => hash((req.headers.get("x-forwarded-for") || "").split(",")[0].trim());
async function limite(table: string, ip_h: string, max: number) {
  const { count } = await db.from(table).select("id", { count: "exact", head: true }).eq("ip_h", ip_h).gte("created_at", new Date(Date.now() - 86400000).toISOString());
  return (count || 0) >= max;
}
function slugifier(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "site";
}
function urlPublique(u: string) {
  try {
    const x = new URL(u);
    if (!/^https?:$/.test(x.protocol)) return null;
    const h = x.hostname;
    if (!h.includes(".") || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|169\.254\.)/.test(h) || /^\[/.test(h) || /^\d+\.\d+\.\d+\.\d+$/.test(h)) return null;
    return x;
  } catch { return null; }
}

// ---------- Comptes : connexion par lien envoyé par e-mail ----------
const jetonAleatoire = () => crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
async function session(t: unknown) {
  const j = propre(t, 80); if (j.length < 40) return null;
  const { data } = await db.from("ms_jetons").select("email,expire").eq("jeton", j).eq("type", "session").maybeSingle();
  if (!data || new Date(data.expire) < new Date()) return null;
  return data.email as string;
}
async function abonner(email: string, source: string) {
  const { data } = await db.from("ms_newsletter").select("email,desinscrit_at").eq("email", email).maybeSingle();
  if (!data) await db.from("ms_newsletter").insert({ email, source });
  else if (source === "membre" && data.desinscrit_at) await db.from("ms_newsletter").update({ desinscrit_at: null }).eq("email", email);
}
const CHAMPS = "id,slug,nom,url,categorie,description,outils,merci,statut,score,checks,checked_at,modif,created_at,logo_url";

// ---------- Analyse technique : 17 vérifications, note sur 100 ----------
const UA = "Mozilla/5.0 (compatible; PepiteWebBot/1.0; +" + SITE + "/a-propos/)";
async function charger(u: string, ms = 12000, redirect: RequestRedirect = "follow") {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(u, { headers: { "User-Agent": UA, "Accept": "text/html,*/*", "Accept-Language": "fr-FR,fr;q=0.9" }, redirect, signal: c.signal }); }
  finally { clearTimeout(t); }
}
async function analyser(adresse: string) {
  const x = urlPublique(adresse); if (!x) return { score: null, checks: { erreur: "adresse" } };
  const racine = `https://${x.host}`;
  const checks: Record<string, boolean | null> = {};
  let html = "", finale = racine, ms = 0;
  try {
    const t0 = Date.now(); const r = await charger(racine); ms = Date.now() - t0;
    finale = r.url || racine;
    if (!r.ok) return { score: null, checks: { erreur: "http_" + r.status } };
    html = (await r.text()).slice(0, 600000);
    checks.https = finale.startsWith("https://");
  } catch { return { score: null, checks: { erreur: "injoignable" } }; }
  try {
    const r = await charger(`http://${x.host}/`, 8000, "manual");
    const loc = r.headers.get("location") || "";
    checks.redirection = r.status >= 300 && r.status < 400 && loc.startsWith("https://");
    await r.body?.cancel();
  } catch { checks.redirection = null; }
  const tete = html.slice(0, 200000).toLowerCase();
  checks.rapide = ms < 1500;
  checks.mobile = /<meta[^>]+name=["']?viewport/i.test(html);
  const titre = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || "").trim();
  checks.titre = titre.length >= 5;
  checks.description = /<meta[^>]+name=["']?description["']?[^>]+content=["'][^"']{20,}/i.test(html) || /<meta[^>]+content=["'][^"']{20,}["'][^>]+name=["']?description/i.test(html);
  checks.langue = /<html[^>]+lang=["']?[a-z]{2}/i.test(html);
  checks.mentions = /mentions[\s-_]*l[eé]gales|mentions-legales|legal-notice|\/legal|impressum|informations[\s-]l[eé]gales/i.test(tete);
  checks.confidentialite = /confidentialit|privacy|donn[ée]es[\s-]personnelles|rgpd|gdpr|vie[\s-]priv[ée]e/i.test(tete);
  checks.indexable = !/<meta[^>]+name=["']?robots["']?[^>]+noindex/i.test(html);
  checks.h1 = /<h1[\s>]/i.test(html);
  checks.partage = /<meta[^>]+property=["']?og:image/i.test(html) && /<meta[^>]+property=["']?og:title/i.test(html);
  checks.canonique = /<link[^>]+rel=["']?canonical/i.test(html);
  checks.favicon = /<link[^>]+rel=["']?[^"'>]*icon/i.test(html);
  checks.leger = html.length < 400000;
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const sansAlt = imgs.filter((i) => !/\balt\s*=/i.test(i)).length; // alt="" est correct pour une image décorative
  checks.images = imgs.length === 0 ? true : sansAlt / imgs.length <= 0.1;
  try {
    let ok = false;
    const r = await charger(`${new URL(finale).origin}/robots.txt`, 6000);
    if (r.ok) { ok = /^\s*sitemap:/im.test(await r.text()); } else await r.body?.cancel();
    if (!ok) { const s = await charger(`${new URL(finale).origin}/sitemap.xml`, 6000); ok = s.ok && /<(urlset|sitemapindex)/i.test((await s.text()).slice(0, 4000)); }
    checks.sitemap = ok;
  } catch { checks.sitemap = null; }
  const vals = Object.values(checks).filter((v) => v !== null);
  const score = vals.length ? Math.round((vals.filter(Boolean).length / vals.length) * 100) : null;
  return { score, checks: { ...checks, temps_ms: ms as any, poids_ko: Math.round(html.length / 1024) as any, images_sans_alt: sansAlt as any, titre_page: titre.slice(0, 120) as any } };
}

// ---------- Routes ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const u = new URL(req.url);

  // Badge à afficher sur son site : SVG avec la note
  if (req.method === "GET" && u.searchParams.get("desabo")) {
    await db.from("ms_newsletter").update({ desinscrit_at: new Date().toISOString() }).eq("jeton", u.searchParams.get("desabo")!.slice(0, 64));
    return new Response(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Désinscription</title><body style="font-family:system-ui,sans-serif;max-width:520px;margin:60px auto;padding:0 20px;color:#1d2433"><h1 style="font-size:1.4rem">Vous êtes désinscrit</h1><p>Vous ne recevrez plus la lettre de Pépite web.</p><p><a href="${SITE}/">Retour à Pépite web</a></p></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  if (req.method === "GET" && u.searchParams.get("badge")) {
    const { data } = await db.from("ms_sites").select("score").eq("slug", u.searchParams.get("badge")!.slice(0, 80)).eq("statut", "valide").maybeSingle();
    const n = data?.score; const t = n == null ? "analysé" : `${n}/100`;
    const c = n == null ? "#667085" : n >= 80 ? "#0f7b4f" : n >= 50 ? "#b25e09" : "#b42318";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="168" height="28" role="img" aria-label="Pépite web : ${t}"><rect width="168" height="28" rx="6" fill="#1d2433"/><rect x="104" width="64" height="28" rx="6" fill="${c}"/><rect x="104" width="8" height="28" fill="${c}"/><path d="M12 18l4-9h7l3 5-3 6h-8z" fill="#e2a300"/><text x="32" y="18.5" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#fff">Pépite web</text><text x="136" y="18.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#fff">${t}</text></svg>`;
    return new Response(svg, { headers: { ...CORS, "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" } });
  }
  if (req.method !== "POST") return J({ ok: false }, 405);
  let b: any; try { b = await req.json(); } catch { return J({ ok: false, raison: "format" }, 400); }
  if (b.hp) return J({ ok: true });

  // Administration (Claude) : analyse d'un ou de tous les sites validés
  if (b.action === "admin_analyse") {
    if (!b.cle || b.cle !== await cfg("ms_admin")) return J({ ok: false }, 403);
    let q = db.from("ms_sites").select("id,url,slug");
    q = b.slug ? q.eq("slug", b.slug) : q.eq("statut", "valide");
    const { data } = await q;
    const res = await Promise.all((data || []).map(async (s: any) => {
      const a = await analyser(s.url);
      await db.from("ms_sites").update({ score: a.score, checks: a.checks, checked_at: new Date().toISOString() }).eq("id", s.id);
      return { slug: s.slug, score: a.score, err: (a.checks as any).erreur || null };
    }));
    return J({ ok: true, res });
  }

  // Analyse gratuite de n'importe quel site, sans inscription (rien n'est publié)
  if (b.action === "analyser") {
    let url = propre(b.url, 300); if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    if (!urlPublique(url)) return J({ ok: false, raison: "url" }, 400);
    const ip_h = await ipH(req);
    if (await limite("ms_analyses", ip_h, 15)) return J({ ok: false, raison: "limite" }, 429);
    const a = await analyser(url);
    await db.from("ms_analyses").insert({ ip_h, hote: new URL(url).host, score: a.score });
    return J({ ok: true, ...a });
  }

  // Inscription d'un site
  // Connexion : envoi d'un lien par e-mail
  if (b.action === "connexion") {
    const email = propre(b.email, 160).toLowerCase();
    if (!MAILOK(email)) return J({ ok: false, raison: "email" }, 400);
    const ip_h = await ipH(req);
    const { count } = await db.from("ms_jetons").select("jeton", { count: "exact", head: true }).eq("type", "lien").eq("ip_h", ip_h).gte("created_at", new Date(Date.now() - 86400000).toISOString());
    if ((count || 0) >= 8) return J({ ok: false, raison: "limite" }, 429);
    const jeton = jetonAleatoire();
    await db.from("ms_jetons").insert({ jeton, email, type: "lien", expire: new Date(Date.now() + 30 * 60000).toISOString(), ip_h, newsletter: b.newsletter === true });
    const suite = /^\/[a-z0-9/-]*$/.test(String(b.suite || "")) ? String(b.suite) : "/compte/";
    const ok = await mail(email, "Votre lien de connexion à Pépite web",
      `<p>Bonjour,</p><p>Cliquez sur ce bouton pour vous connecter à votre espace Pépite web. Le lien est valable 30 minutes.</p>
<p><a href="${SITE}${suite}?lien=${jeton}" style="display:inline-block;background:#1d2433;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700">Me connecter</a></p><p>Si vous n'avez rien demandé, ignorez cet e-mail.</p><p>Pépite web</p>`);
    return J({ ok });
  }
  if (b.action === "valider_lien") {
    const lien = propre(b.lien, 80);
    const { data } = await db.from("ms_jetons").select("email,expire,newsletter").eq("jeton", lien).eq("type", "lien").maybeSingle();
    if (!data || new Date(data.expire) < new Date()) return J({ ok: false, raison: "lien" }, 400);
    if (data.newsletter) await abonner(data.email, "membre");
    await db.from("ms_jetons").delete().eq("jeton", lien);
    await db.from("ms_comptes").upsert({ email: data.email, last_login: new Date().toISOString() });
    const s = jetonAleatoire();
    await db.from("ms_jetons").insert({ jeton: s, email: data.email, type: "session", expire: new Date(Date.now() + 90 * 86400000).toISOString() });
    return J({ ok: true, session: s, email: data.email });
  }
  if (b.action === "moi") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    const { data } = await db.from("ms_sites").select(CHAMPS).eq("email", moi).neq("statut", "refuse").order("id");
    const { data: nl } = await db.from("ms_newsletter").select("desinscrit_at").eq("email", moi).maybeSingle();
    return J({ ok: true, email: moi, sites: data || [], newsletter: !!nl && !nl.desinscrit_at });
  }
  if (b.action === "modifier") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    const { data: s } = await db.from("ms_sites").select("id,nom,slug,statut,modif").eq("id", Number(b.id)).eq("email", moi).maybeSingle();
    if (!s) return J({ ok: false, raison: "site" }, 404);
    const outils = (Array.isArray(b.outils) ? b.outils : String(b.outils || "").split(",")).map((o: unknown) => propre(o, 40)).filter((o: string) => o.length >= 2).slice(0, 12);
    const m = { nom: propre(b.nom, 80), categorie: CATS.includes(propre(b.categorie, 60)) ? propre(b.categorie, 60) : "Autre", description: propre(b.description, 2000), outils, merci: propre(b.merci, 600) || null, le: new Date().toISOString() };
    if (m.nom.length < 2 || m.description.length < 150) return J({ ok: false, raison: "court" }, 400);
    if (s.statut === "nouveau") { await db.from("ms_sites").update({ nom: m.nom, categorie: m.categorie, description: m.description, outils: m.outils, merci: m.merci }).eq("id", s.id); return J({ ok: true, direct: true }); }
    await db.from("ms_sites").update({ modif: { ...(s.modif || {}), ...m } }).eq("id", s.id);
    await mail(MOI, `Pépite web : modification de fiche à valider n°${s.id} (${s.nom})`,
      `<p>Le propriétaire de <b>${esc(s.nom)}</b> a modifié sa fiche. Pour publier la modification, dis à Claude : « valide la modification du site ${s.id} ».</p><p><b>Nom</b> : ${esc(m.nom)}<br><b>Catégorie</b> : ${esc(m.categorie)}<br><b>Fait avec</b> : ${esc(outils.join(", "))}</p><div style="white-space:pre-wrap">${esc(m.description)}</div>${m.merci ? `<p><b>Remerciements</b> : ${esc(m.merci)}</p>` : ""}`);
    return J({ ok: true });
  }
  // Logo : PNG, JPEG ou WebP, 300 Ko maximum, envoyé en data URL
  if (b.action === "logo") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    const { data: s } = await db.from("ms_sites").select("id,nom,slug,statut,modif").eq("id", Number(b.id)).eq("email", moi).maybeSingle();
    if (!s) return J({ ok: false, raison: "site" }, 404);
    const m = String(b.image || "").match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return J({ ok: false, raison: "format" }, 400);
    const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    if (bin.length > 307200) return J({ ok: false, raison: "lourd" }, 400);
    const chemin = `${s.slug}-${Date.now()}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
    const { error } = await db.storage.from("pepite-logos").upload(chemin, bin, { contentType: "image/" + m[1], upsert: false });
    if (error) return J({ ok: false, raison: "stockage" }, 500);
    const url = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/pepite-logos/${chemin}`;
    if (s.statut === "nouveau") { await db.from("ms_sites").update({ logo_url: url }).eq("id", s.id); return J({ ok: true, url, direct: true }); }
    await db.from("ms_sites").update({ modif: { ...(s.modif || {}), logo_url: url, le: new Date().toISOString() } }).eq("id", s.id);
    await mail(MOI, `Pépite web : nouveau logo à valider n°${s.id} (${s.nom})`, `<p>Le propriétaire de <b>${esc(s.nom)}</b> a envoyé un nouveau logo :</p><p><img src="${url}" alt="" style="max-width:160px;border:1px solid #ddd;border-radius:12px"></p><p>Pour le publier, dis à Claude : « valide la modification du site ${s.id} ».</p>`);
    return J({ ok: true, url });
  }
  if (b.action === "newsletter") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    if (b.abonne === true) await abonner(moi, "membre");
    else await db.from("ms_newsletter").update({ desinscrit_at: new Date().toISOString() }).eq("email", moi);
    return J({ ok: true });
  }
  if (b.action === "deconnexion") {
    await db.from("ms_jetons").delete().eq("jeton", propre(b.session, 80)).eq("type", "session");
    return J({ ok: true });
  }
  if (b.action === "supprimer_compte") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    const { data: sites } = await db.from("ms_sites").select("id,nom,statut").eq("email", moi);
    await db.from("ms_sites").delete().eq("email", moi);
    await db.from("ms_avis").update({ email: null }).eq("email", moi);
    await db.from("ms_jetons").delete().eq("email", moi);
    await db.from("ms_comptes").delete().eq("email", moi);
    await db.from("ms_newsletter").delete().eq("email", moi);
    const publies = (sites || []).filter((x: any) => x.statut === "valide");
    if (publies.length) await mail(MOI, "Pépite web : un compte a été supprimé", `<p>Un propriétaire a supprimé son compte. Fiches à retirer du site : ${publies.map((x: any) => `${esc(x.nom)} (n°${x.id})`).join(", ")}. Dis à Claude : « reconstruis Pépite web ».</p>`);
    return J({ ok: true });
  }

  if (b.action === "inscrire") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    const outils = (Array.isArray(b.outils) ? b.outils : String(b.outils || "").split(",")).map((o: unknown) => propre(o, 40)).filter((o: string) => o.length >= 2).slice(0, 12);
    const p = { nom: propre(b.nom, 80), url: propre(b.url, 300), categorie: propre(b.categorie, 60), description: propre(b.description, 2000), email: moi, outils, merci: propre(b.merci, 600) || null };
    if (!/^https?:\/\//i.test(p.url)) p.url = "https://" + p.url;
    const x = urlPublique(p.url);
    if (!x) return J({ ok: false, raison: "url" }, 400);
    if (p.nom.length < 2 || p.description.length < 150) return J({ ok: false, raison: "court" }, 400);
    if (!CATS.includes(p.categorie)) p.categorie = "Autre";
    const ip_h = await ipH(req);
    if (await limite("ms_sites", ip_h, 3)) return J({ ok: false, raison: "limite" }, 429);
    const { data: deja } = await db.from("ms_sites").select("slug,statut").ilike("url", `%${x.host.replace(/^www\./, "")}%`).limit(1);
    if (deja?.length) return J({ ok: false, raison: "deja", slug: deja[0].statut === "valide" ? deja[0].slug : null }, 409);
    let slug = slugifier(p.nom);
    const { data: pris } = await db.from("ms_sites").select("slug").eq("slug", slug).maybeSingle();
    if (pris) slug = slug + "-" + Math.random().toString(36).slice(2, 6);
    const a = await analyser(x.href);
    const { data, error } = await db.from("ms_sites").insert({ ...p, url: x.origin + (x.pathname === "/" ? "" : x.pathname), slug, ip_h, score: a.score, checks: a.checks, checked_at: new Date().toISOString() }).select("id").single();
    if (error) return J({ ok: false, raison: "base" }, 500);
    await abonner(moi, "proprietaire");
    await mail(MOI, `Pépite web : nouveau site à valider n°${data.id} (${p.nom})`,
      `<p>Nouveau site inscrit dans l'annuaire. Pour le publier, dis à Claude : « valide le site ${data.id} ».</p>
<p><b>${esc(p.nom)}</b> : <a href="${esc(x.href)}">${esc(x.href)}</a><br>Catégorie : ${esc(p.categorie)}<br>Fait avec : ${esc(outils.join(", ") || "rien d'indiqué")}<br>Compte : ${esc(p.email)}<br>Note technique : ${a.score ?? "non vérifiée"}/100</p><div style="white-space:pre-wrap">${esc(p.description)}</div>${p.merci ? `<p style="margin-top:12px"><b>Remerciements</b></p><div style="white-space:pre-wrap">${esc(p.merci)}</div>` : ""}`, p.email);
    await mail(p.email, "Pépite web : votre site est bien inscrit",
      `<p>Bonjour,</p><p>Merci d'avoir inscrit <b>${esc(p.nom)}</b> dans l'annuaire Pépite web. Nous vérifions chaque site avant de publier sa fiche, et vous recevrez le lien dès qu'elle sera en ligne. Vous pouvez suivre et modifier votre fiche, et ajouter votre logo, depuis votre espace : <a href="${SITE}/compte/">${SITE}/compte/</a>.</p><p>Première analyse technique de votre site : <b>${a.score ?? "non vérifiée"}/100</b>. Le détail sera affiché sur votre fiche, avec ce qu'il faut corriger pour améliorer la note.</p><p>L'inscription est gratuite. Vous recevrez aussi la lettre de Pépite web, avec un lien de désinscription dans chaque e-mail et dans votre espace.</p><p>Pépite web</p>`);
    return J({ ok: true, id: data.id, score: a.score });
  }

  // Avis : réservé aux membres connectés (e-mail vérifié par le lien de connexion), publié tout de suite
  if (b.action === "avis") {
    const moi = await session(b.session); if (!moi) return J({ ok: false, raison: "session" }, 401);
    const p = { site_slug: propre(b.slug, 80), prenom: propre(b.prenom, 40), note: Math.round(Number(b.note)), texte: propre(b.texte, 2000), email: moi, statut: "publie" };
    if (!(p.note >= 1 && p.note <= 5)) return J({ ok: false, raison: "note" }, 400);
    if (p.prenom.length < 2) return J({ ok: false, raison: "contact" }, 400);
    if (p.texte.length < 40) return J({ ok: false, raison: "court" }, 400);
    const { data: s } = await db.from("ms_sites").select("nom,email").eq("slug", p.site_slug).eq("statut", "valide").maybeSingle();
    if (!s) return J({ ok: false, raison: "site" }, 404);
    if (s.email && s.email === moi) return J({ ok: false, raison: "proprietaire" }, 403);
    const ip_h = await ipH(req);
    if (await limite("ms_avis", ip_h, 5)) return J({ ok: false, raison: "limite" }, 429);
    const { count } = await db.from("ms_avis").select("id", { count: "exact", head: true }).eq("site_slug", p.site_slug).eq("email", moi).neq("statut", "retire");
    if ((count || 0) > 0) return J({ ok: false, raison: "deja" }, 409);
    const { data, error } = await db.from("ms_avis").insert({ ...p, ip_h }).select("id").single();
    if (error) return J({ ok: false, raison: "base" }, 500);
    await mail(MOI, `Pépite web : nouvel avis publié n°${data.id} (${p.site_slug})`,
      `<p>Nouvel avis publié sur la fiche <a href="${SITE}/site/${p.site_slug}/">${esc(s.nom)}</a>.</p><p><b>${esc(p.prenom)}</b>, ${p.note}/5 (compte ${esc(moi)})</p><div style="white-space:pre-wrap">${esc(p.texte)}</div><p>S'il pose problème, dis à Claude : « retire l'avis ${data.id} ».</p>`);
    return J({ ok: true });
  }

  // Formulaire de contact
  if (b.action === "contact") {
    const p = { nom: propre(b.nom, 80), email: propre(b.email, 160).toLowerCase(), sujet: propre(b.sujet, 80), message: propre(b.message, 4000) };
    if (p.nom.length < 2 || !MAILOK(p.email)) return J({ ok: false, raison: "contact" }, 400);
    if (p.message.length < 20) return J({ ok: false, raison: "court" }, 400);
    const ip_h = await ipH(req);
    if (await limite("ms_analyses", ip_h, 40)) return J({ ok: false, raison: "limite" }, 429);
    await db.from("ms_analyses").insert({ ip_h, hote: "contact", score: null });
    const ok = await mail(MOI, `Pépite web : message de ${p.nom} (${p.sujet || "contact"})`,
      `<p><b>${esc(p.nom)}</b> (${esc(p.email)}) a écrit depuis la page contact :</p><p><b>Sujet</b> : ${esc(p.sujet || "aucun")}</p><div style="white-space:pre-wrap">${esc(p.message)}</div><p>Répondre à cet e-mail lui répond directement.</p>`, p.email);
    return J({ ok });
  }
  return J({ ok: false, raison: "action" }, 400);
});
