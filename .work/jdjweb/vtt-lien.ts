// Vide ta tête : pages de partage des liens (@nom et invitations) avec une belle image d'aperçu
// pour WhatsApp, Messenger, Facebook, X, Telegram, SMS... Chaque lien montre la photo et le nom
// de la personne (« Rejoins Jérémy pour discuter »), du groupe ou du canal, puis ouvre l'appli.
import satori from "satori@0.12.1";
import { Resvg } from "@resvg/resvg-js@2.6.2";

const APP = "https://jdjweb.app/videtatete/";
const API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/vtt-chat";
const BASE = (Bun.env.BASE_URL || "").replace(/\/$/, "");

async function police(poids: number) {
  for (const u of [`https://cdn.jsdelivr.net/fontsource/fonts/manrope@latest/latin-${poids}-normal.woff`, `https://cdn.jsdelivr.net/fontsource/fonts/manrope@latest/latin-ext-${poids}-normal.woff`]) {
    try { const r = await fetch(u); if (r.ok) return await r.arrayBuffer(); } catch { /* suivant */ }
  }
  throw new Error("police");
}
const POLICES = [{ name: "Manrope", data: await police(800), weight: 800 as const, style: "normal" as const }, { name: "Manrope", data: await police(600), weight: 600 as const, style: "normal" as const }];
async function enData(url: string) {
  try { const r = await fetch(url, { signal: AbortSignal.timeout(6000) }); if (!r.ok) return null; const t = r.headers.get("content-type") || "image/jpeg"; return `data:${t};base64,` + Buffer.from(await r.arrayBuffer()).toString("base64"); } catch { return null; }
}
const LOGO = await enData(APP + "icon-192.png");

async function info(kind: string, cle: string) {
  const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(kind === "h" ? { a: "lien", h: cle } : { a: "lien", code: cle }), signal: AbortSignal.timeout(8000) });
  if (!r.ok) return null;
  return await r.json();
}
function esc(s: any) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as any)[c]); }
function sansEmoji(s: string) { return String(s || "").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim(); }
function textes(j: any, kind: string) {
  const nom = j.nom || "Quelqu'un", n = j.membres || 0;
  if (j.type === "user") return { haut: "Rejoins", grand: nom, bas: "pour discuter sur Vide ta tête", titre: `Discute avec ${nom} sur Vide ta tête`, desc: (j.statut ? j.statut + " · " : "") + (j.bio || `Rejoins ${nom} pour discuter. Gratuit, avec une IA qui t'aide au quotidien.`) };
  if (j.type === "duo") return { haut: "Rejoins", grand: nom, bas: "pour discuter sur Vide ta tête", titre: `${nom} t'invite à discuter sur Vide ta tête`, desc: `Rejoins ${nom} pour discuter. Gratuit, avec une IA qui t'aide au quotidien.` };
  if (j.type === "canal") return { haut: "Abonne-toi au canal", grand: nom, bas: `${n} abonné${n > 1 ? "s" : ""} sur Vide ta tête`, titre: `Abonne-toi à « ${nom} » sur Vide ta tête`, desc: j.description || (j.par ? `Invité par ${j.par}. ` : "") + "Le canal sur Vide ta tête, la messagerie avec une IA." };
  return { haut: "Rejoins le groupe", grand: nom, bas: `${n} membre${n > 1 ? "s" : ""} sur Vide ta tête`, titre: `Rejoins le groupe « ${nom} » sur Vide ta tête`, desc: j.description || (j.par ? `${j.par} t'invite. ` : "") + "Discutez ensemble, l'IA vous aide si vous l'appelez." };
}
const COUL = ["#5B4BC4", "#0F766E", "#B45309", "#9B2C2C", "#1F4E79", "#7C3AED", "#BE185D"];
function coul(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return COUL[h % COUL.length]; }
const el = (type: string, style: any, children?: any) => ({ type, props: { style, children } });

async function image(j: any, kind: string) {
  const t = textes(j, kind), photo = j.avatar ? await enData(j.avatar) : null;
  const ico = j.type === "canal" ? "📣" : j.type === "groupe" ? "👥" : "";
  const initiale = sansEmoji(j.nom || "?").charAt(0).toUpperCase() || "?";
  const grand = sansEmoji(t.grand) || "Vide ta tête";
  const av = photo
    ? { type: "img", props: { src: photo, width: 340, height: 340, style: { width: 340, height: 340, borderRadius: 170, objectFit: "cover", border: "10px solid rgba(255,255,255,.95)" } } }
    : el("div", { width: 340, height: 340, borderRadius: 170, background: coul(j.nom || "x"), border: "10px solid rgba(255,255,255,.95)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 170, fontWeight: 800 }, ico ? (j.type === "canal" ? "#" : "+") : initiale);
  const svg = await satori(
    el("div", { width: 1200, height: 630, display: "flex", flexDirection: "column", background: "linear-gradient(135deg,#3E3290 0%,#5B4BC4 55%,#8B7BE8 100%)", fontFamily: "Manrope", color: "#fff", padding: "56px 70px", position: "relative" }, [
      el("div", { position: "absolute", right: -120, top: -120, width: 420, height: 420, borderRadius: 210, background: "rgba(255,255,255,.07)", display: "flex" }),
      el("div", { position: "absolute", left: -90, bottom: -150, width: 360, height: 360, borderRadius: 180, background: "rgba(255,255,255,.06)", display: "flex" }),
      el("div", { display: "flex", alignItems: "center", flex: 1, gap: 60 }, [
        av,
        el("div", { display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }, [
          el("div", { fontSize: 40, fontWeight: 600, opacity: 0.85, display: "flex" }, t.haut),
          el("div", { fontSize: grand.length > 16 ? 72 : 96, fontWeight: 800, lineHeight: 1.05, marginTop: 6, display: "flex", flexWrap: "wrap" }, grand.length > 34 ? grand.slice(0, 33) + "…" : grand),
          el("div", { fontSize: 38, fontWeight: 600, opacity: 0.9, marginTop: 18, display: "flex" }, t.bas),
          el("div", { display: "flex", marginTop: 34 }, el("div", { background: "#fff", color: "#3E3290", fontSize: 32, fontWeight: 800, padding: "16px 34px", borderRadius: 40, display: "flex" }, j.type === "canal" ? "S'abonner" : j.type === "groupe" ? "Rejoindre le groupe" : "Discuter")),
        ]),
      ]),
      el("div", { display: "flex", alignItems: "center", gap: 18 }, [
        LOGO ? { type: "img", props: { src: LOGO, width: 60, height: 60, style: { borderRadius: 16 } } } : el("div", { display: "flex" }, ""),
        el("div", { fontSize: 30, fontWeight: 800, display: "flex" }, "Vide ta tête"),
        el("div", { fontSize: 26, fontWeight: 600, opacity: 0.75, display: "flex" }, "· La messagerie avec une IA qui t'aide"),
      ]),
    ]),
    { width: 1200, height: 630, fonts: POLICES },
  );
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

function page(j: any, kind: string, cle: string, base: string) {
  const t = textes(j, kind);
  const cible = APP + (kind === "h" ? "#@" + cle : "#i=" + cle);
  const img = `${base}/og/${kind === "h" ? "@" + cle : "i/" + cle}.png?v=${encodeURIComponent((j.avatar || "").slice(-24) + (j.nom || "") + (j.membres || ""))}`;
  const url = `${base}/${kind === "h" ? "@" + cle : "i/" + cle}`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.titre)}</title><meta name="description" content="${esc(t.desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Vide ta tête"><meta property="og:title" content="${esc(t.titre)}"><meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(t.titre)}"><meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t.titre)}"><meta name="twitter:description" content="${esc(t.desc)}"><meta name="twitter:image" content="${esc(img)}">
<meta name="robots" content="noindex"><link rel="icon" href="${APP}favicon-32.png"><meta name="theme-color" content="#5B4BC4">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#3E3290,#8B7BE8);font-family:system-ui,-apple-system,sans-serif;color:#241F3A}
.c{background:#fff;border-radius:28px;padding:30px 26px;max-width:360px;margin:20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.25)}
.a{width:110px;height:110px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 12px;background:#5B4BC4;color:#fff;font-size:48px;font-weight:800;line-height:110px}
h1{font-size:22px;margin:0 0 8px}p{color:#5A5470;line-height:1.45;margin:0 0 18px}a.b{display:block;background:#5B4BC4;color:#fff;text-decoration:none;font-weight:800;padding:15px;border-radius:999px}</style>
<script>setTimeout(function(){location.replace(${JSON.stringify(cible)})},60)</script></head><body><div class="c">
${j.avatar ? `<img class="a" src="${esc(j.avatar)}" alt="">` : `<div class="a">${esc((j.nom || "?").charAt(0).toUpperCase())}</div>`}
<h1>${esc(t.titre)}</h1><p>${esc(t.desc)}</p><a class="b" href="${esc(cible)}">Ouvrir dans Vide ta tête</a></div></body></html>`;
}
const cacheImg = new Map<string, { t: number; png: Uint8Array }>();

Bun.serve({
  port: Number(Bun.env.PORT || 3000),
  async fetch(req) {
    const u = new URL(req.url), p = decodeURIComponent(u.pathname);
    const base = BASE || (u.protocol === "http:" && !/localhost/.test(u.host) ? "https://" : u.protocol + "//") + u.host;
    let m = p.match(/^\/og\/@([a-z0-9_]{4,30})\.png$/i) || p.match(/^\/og\/i\/([a-z0-9]{6,12})\.png$/i);
    if (m) {
      const kind = p.startsWith("/og/@") ? "h" : "i", cle = m[1].toLowerCase(), k = kind + cle + u.search;
      const c = cacheImg.get(k);
      if (c && Date.now() - c.t < 6e5) return new Response(c.png, { headers: { "content-type": "image/png", "cache-control": "public, max-age=600" } });
      const j = await info(kind, cle).catch(() => null);
      const png = await image(j && !j.error ? j : { type: "duo", nom: "Vide ta tête" }, kind);
      if (cacheImg.size > 500) cacheImg.clear();
      cacheImg.set(k, { t: Date.now(), png });
      return new Response(png, { headers: { "content-type": "image/png", "cache-control": "public, max-age=600" } });
    }
    m = p.match(/^\/@([a-z0-9_]{4,30})\/?$/i) || p.match(/^\/i\/([a-z0-9]{6,12})\/?$/i);
    if (m) {
      const kind = p.startsWith("/@") ? "h" : "i", cle = m[1].toLowerCase();
      const j = await info(kind, cle).catch(() => null);
      if (!j || j.error) return Response.redirect(APP + "#messages", 302);
      return new Response(page(j, kind, cle, base), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
    }
    if (p === "/sante") return new Response("ok");
    return Response.redirect(APP, 302);
  },
});
