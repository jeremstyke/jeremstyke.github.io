// Encarto : régie d'encarts sponsorisés en libre-service (6 déc 2026).
// Diffusion : a=serve (1 à 3 annonces), a=v (affichage vu), a=c (clic, débit 0,20 € pour une annonce payante, puis redirection).
// Annonceurs (POST JSON) : code, login, moi, campagne, pause, suppr, image, profil, supprimer_compte, logout.
// Éditeurs (POST JSON) : ed_etat, ed_site, ed_suppr_site, ed_paypal, ed_retrait (50 % des gains reversés, retrait dès 10 €).
// Paiement : a=ping&k=... (relais gumroad-ping) crédite le compte. Admin : a=admin&k=... (clé admin_key dans enc_cfg).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const PAGE = "https://jeremstyke.github.io/encarto/";
const GUMROAD = "https://jeremstyke.gumroad.com/l/vxxirw"; // crédit, version française
const GUMROAD_EN = "https://jeremstyke.gumroad.com/l/porari"; // crédit, version anglaise
const HOSTS = ["pdfdemarches.fr", "lesoiseauxdujardin.fr", "vieillir-chez-soi.fr", "malistebebe.fr", "malistedemariage.fr", "qui-offre-a-qui.fr", "diagnostic-logement.fr", "hoplien.fr", "adresse-temporaire.fr", "jetboxmail.com", "encarto.fr", "jeremstyke.github.io"];
// Thèmes proposés aux annonceurs et sites correspondants
const THEMES: Record<string, { nom: string; en?: string; sites: string[] }> = {
  "maison": { nom: "Maison, jardin et logement", en: "Home, garden and housing", sites: ["vieillir-chez-soi.fr", "lesoiseauxdujardin.fr", "diagnostic-logement.fr"] },
  "famille": { nom: "Famille, enfants et fêtes", en: "Family, kids and celebrations", sites: ["malistebebe.fr", "malistedemariage.fr", "qui-offre-a-qui.fr"] },
  "pratique": { nom: "Vie pratique et démarches", en: "Everyday life and paperwork", sites: ["pdfdemarches.fr", "diagnostic-logement.fr", "vieillir-chez-soi.fr"] },
  "internet": { nom: "Internet et high-tech", en: "Internet and tech", sites: ["adresse-temporaire.fr", "hoplien.fr", "jetboxmail.com"] },
  "sante": { nom: "Santé et bien-être", en: "Health and wellbeing", sites: ["vieillir-chez-soi.fr"] },
  "argent": { nom: "Argent, emploi et entreprise", en: "Money, jobs and business", sites: ["pdfdemarches.fr"] },
  "loisirs": { nom: "Loisirs, sport et voyages", en: "Leisure, sport and travel", sites: [] },
  "shopping": { nom: "Shopping et bons plans", en: "Shopping and deals", sites: ["qui-offre-a-qui.fr", "malistebebe.fr", "malistedemariage.fr"] },
};
// Prix choisi par l'annonceur (colonne cpc_cents) : centimes par clic en CPC, centimes pour 1000 affichages en CPM
const LANGS: Record<string, string> = { fr: "Français", en: "Anglais" }; // 6 déc 2026 : français et anglais
const langDe = (v: unknown) => { const l = String(v ?? "").slice(0, 2).toLowerCase(); return LANGS[l] ? l : ""; };
const MAISON_CPM = 10; // 6 déc 2026 (Jeremy) : mes pubs gratuites rapportent quand même 0,10 € brut les 1000 affichages aux éditeurs, soit 0,05 € pour eux (part de 50 %), payé par Jeremy
const BONUS = { sites: 10, mois: 3, cpm: 40, plafond: 1000 }; // 6 déc 2026 (Jeremy) : 10 premiers sites d'éditeurs acceptés, 0,40 € brut (0,20 € net) les 1000 affichages sur mes pubs pendant 3 mois, plafond 10 € brut (5 € net) par site et par mois
const BON: Record<string, string> = {}; // domaine -> fin du bonus (AAAA-MM-JJ)
const PARRAIN = { taux: 10, mois: 12 }; // 6 déc 2026 (Jeremy) : le parrain touche 10 % de l'argent que génèrent ses filleuls (dépenses des annonceurs, revenus des sites des éditeurs) pendant 12 mois, pris sur la part d'Encarto
const OFFRE = { cents: 1000, fin: "2027-01-31", max: 100 }; // 6 déc 2026 (Jeremy) : 10 € de crédit offert aux nouveaux annonceurs jusqu'au 31 janvier 2027, à la validation de leur 1re annonce (100 comptes max, 1 par appareil)
const PRIX: Record<string, number> = { cpc: 20, cpm: 200 }; // prix conseillés
const BORNES: Record<string, [number, number]> = { cpc: [1, 5000], cpm: [100, 5000] }; // prix libre : CPM de 1 € (minimum, Jeremy 6 déc) à 50 €
const prixDe = (c: any) => c.cpc_cents || PRIX[c.modele === "cpm" ? "cpm" : "cpc"];
const UNITE = (c: any) => (c.modele === "cpm" ? Math.ceil(prixDe(c) / 100) : prixDe(c)); // crédit minimum pour diffuser
// Coût débité : 1 clic, ou 10 affichages en CPM (arrondi aléatoire au centime pour respecter le prix exact en moyenne)
const COUT = (c: any) => { if (c.modele !== "cpm") return prixDe(c); const x = prixDe(c) / 100; return Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0); };
const POIDS = (c: any) => (c.annonceur_id == null || c.gratuit ? Math.max(1, c.poids) : Math.max(1, c.modele === "cpm" ? prixDe(c) : prixDe(c) * 10)); // plus le prix est haut, plus l'annonce passe
// Sites où Encarto est installé, avec leur nom dans vcs_hits (mesure d'audience)
const MES_SITES: [string, string, string][] = [["jetboxmail.com", "Jetbox Mail", "jet"], ["pdfdemarches.fr", "PDF Démarches", "demarches"], ["qui-offre-a-qui.fr", "Qui offre à qui", "qoaq"], ["lesoiseauxdujardin.fr", "Les oiseaux du jardin", "oiseaux"], ["vieillir-chez-soi.fr", "Vieillir chez soi", "vieillir"], ["adresse-temporaire.fr", "Adresse temporaire", "tm"], ["malistebebe.fr", "Ma liste bébé", "bebe"], ["hoplien.fr", "Hoplien", "hop"], ["malistedemariage.fr", "Ma liste mariage", "mariage"], ["diagnostic-logement.fr", "Diagnostic Logement", "dl"]];
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type,authorization", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit|curl|wget|python|java\/|go-http|okhttp|axios|node-fetch|undici|scrapy|phantom|selenium|puppeteer|playwright|httpclient|postman|insomnia|libwww|aiohttp|perl|ruby|php\//i;
// ---------- Anti-fraude (6 déc 2026) ----------
// 1. Jeton signé par annonce affichée : lié à l'annonce, au site et au visiteur (IP + navigateur), valable 30 min (vue) ou 2 h (clic).
// 2. La vue n'est comptée qu'après 1 s minimum (encart vraiment vu, pas un script instantané).
// 3. Navigateur réel exigé : langue, page d'origine du bon site, pas d'outil automatique.
// 4. Limites par visiteur : 40 vues payées par jour sur tout le réseau, 15 par site.
// 5. Gains des éditeurs bloqués 30 jours avant de pouvoir être retirés ; annulation possible pour fraude (remboursement des annonceurs).
// 6. Parrainage refusé si le filleul s'inscrit depuis le même appareil que son parrain.
const FRAUDE = { vueMin: 1000, vueMax: 30 * 60e3, clicMax: 2 * 3600e3, ipJour: 40, ipSite: 15, attente: 30 };
let TOKK = "";
async function tokKey() { if (!TOKK) TOKK = await cfg("tok_key"); return TOKK; }
async function hmac(m: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(await tokKey()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(m))), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
const FORMATS = ["fl", "pe"]; // fl : encart flottant en bas, pe : plein écran entre deux pages ; un affichage compte double
async function jeton(cid: number, host: string, vis: string, f = "") { const ts = Date.now().toString(36); return ts + "." + await hmac(`${cid}|${host}|${vis}|${ts}${f ? "|" + f : ""}`) + (f ? "." + f : ""); }
async function jetonOk(tk: string, cid: number, host: string, vis: string, min: number, max: number) {
  const [ts, sig, f] = String(tk || "").split("."); if (!ts || !sig || (f && !FORMATS.includes(f))) return "jeton";
  if (sig !== await hmac(`${cid}|${host}|${vis}|${ts}${f ? "|" + f : ""}`)) return "jeton";
  const age = Date.now() - parseInt(ts, 36); if (!(age >= min)) return "trop_vite"; if (age > max) return "expire";
  return "";
}
const hostRef = (req: Request) => hostOf(req.headers.get("referer")) || hostOf(req.headers.get("origin"));
function navigateur(req: Request, host: string, ua: string) {
  if (!ua || ua.length < 25 || BOT.test(ua)) return "robot";
  if (!req.headers.get("accept-language")) return "sans_langue";
  const ref = hostRef(req); if (!ref) return "sans_origine";
  if (ref !== host && ref.replace(/^www\./, "") !== host.replace(/^www\./, "")) return "mauvaise_origine";
  return "";
}
async function rejet(host: string, motif: string) { try { await sb.rpc("enc_rejet", { p_host: host, p_motif: motif }); } catch { /* */ } }

function hostOf(v: string | null): string {
  if (!v) return "";
  try { return new URL(v.includes("://") ? v : "https://" + v).hostname.replace(/^www\./, ""); } catch { return ""; }
}
function json(d: unknown, s = 200) { return new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } }); }
const E = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const today = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10);
const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",") + " €";
const t = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function hex(n: number) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); }
async function cfg(k: string) { const { data } = await sb.from("enc_cfg").select("v").eq("k", k).maybeSingle(); return data?.v || ""; }

async function envoyer(to: string, sujet: string, html: string) {
  const { data } = await sb.from("tm_cfg").select("v").eq("k", "resend_qoaq").maybeSingle();
  if (!data?.v) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${data.v}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Encarto <nepasrepondre@qui-offre-a-qui.fr>", to: [to], subject: sujet, html }) });
    if (!r.ok) console.log("resend", (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) { console.log("resend", String(e).slice(0, 200)); return false; }
}
function gab(titre: string, corps: string, bouton?: [string, string]) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#EEF3F7;font-family:Arial,sans-serif;color:#10253F"><div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="background:#fff;border-radius:14px;padding:24px;border-top:6px solid #0E7C6B"><p style="font-weight:800;font-size:18px;margin:0 0 16px">encarto</p><h1 style="font-size:20px;margin:0 0 12px">${titre}</h1>${corps}${bouton ? `<p style="margin:22px 0 4px"><a href="${bouton[1]}" style="background:#10253F;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px;display:inline-block">${bouton[0]}</a></p>` : ""}</div></div></body></html>`;
}
const P = (s: string) => `<p style="margin:0 0 10px;line-height:1.5">${s}</p>`;
const ALERTE = "juryjeremy@gmail.com";

// Sites d'éditeurs validés (cache 60 s)
let EXT: { t: number; m: Record<string, string> } = { t: 0, m: {} };
const NB: Record<string, number> = {}; // annonces maximum par page, choisi par l'éditeur
const FREQS = [0, 2, 3, 5, 10]; // plein écran : 0 = une fois par visite, sinon toutes les N pages
const FMT: Record<string, { fl: boolean; pe: boolean; pf: number; man: boolean; fh: boolean }> = {}; // man : encarts seulement aux emplacements choisis // formats en plus choisis par l'éditeur : flottant en bas, plein écran entre deux pages (6 déc 2026)
async function sitesEditeurs() {
  if (Date.now() - EXT.t < 60e3) return EXT.m;
  const { data } = await sb.from("enc_sites").select("domaine,theme,nb,bonus_jusqu,flottant,plein,pe_freq,manuel,fl_haut").eq("statut", "actif");
  const m: Record<string, string> = {}; (data || []).forEach((x) => { m[x.domaine] = x.theme; NB[x.domaine] = x.nb ?? 3; FMT[x.domaine] = { fl: !!x.flottant, pe: !!x.plein, pf: x.pe_freq || 0, man: !!x.manuel, fh: !!x.fl_haut }; if (x.bonus_jusqu) BON[x.domaine] = x.bonus_jusqu; });
  const { data: mes } = await sb.from("enc_cfg").select("k,v").like("k", "nb:%"); // mes sites : nombre d'annonces par page
  (mes || []).forEach((x) => { NB[x.k.slice(3)] = Number(x.v); });
  const { data: fm } = await sb.from("enc_cfg").select("k,v").like("k", "fmt:%"); // mes sites : formats en plus ("fl,pe")
  for (const [d] of MES_SITES) FMT[d] = { fl: false, pe: false, pf: 0, man: false, fh: false };
  (fm || []).forEach((x) => { const l = String(x.v).split(","); FMT[x.k.slice(4)] = { fl: l.includes("fl"), pe: l.some((z) => z.startsWith("pe")), pf: Number((x.v.match(/pe:(\d+)/) || [])[1]) || 0, man: l.includes("man"), fh: l.includes("flh") }; });
  EXT = { t: Date.now(), m }; return m;
}
async function autorise(host: string) { return HOSTS.includes(host) || !!(await sitesEditeurs())[host]; }
async function themesDe(host: string) {
  const l = Object.entries(THEMES).filter(([, v]) => v.sites.includes(host)).map(([k]) => k);
  const e = (await sitesEditeurs())[host]; if (e) l.push(e);
  return l;
}
const nbDe = (v: unknown) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(3, Math.max(0, n)) : 3; };
function domaineDe(v: string) { return hostOf(v).toLowerCase(); }

// Sites du réseau qu'un annonceur peut cibler un par un (6 déc 2026)
async function reseauSites() {
  await sitesEditeurs();
  const { data } = await sb.from("enc_sites").select("domaine,lang").eq("statut", "actif");
  const l = MES_SITES.map(([d, nom]) => ({ d, nom, lang: d === "jetboxmail.com" ? "en" : "fr" }));
  for (const x of data || []) if (!l.some((y) => y.d === x.domaine)) l.push({ d: x.domaine, nom: x.domaine, lang: x.lang || "fr" });
  return l;
}
function sitesDe(themes: string[]) {
  if (!themes.length || themes.includes("tous")) return ["*"];
  return [...new Set(themes.flatMap((k) => THEMES[k]?.sites || []))];
}

// Gains des pubs maison (gratuites) : 1 centime brut tiré au hasard selon le tarif, pour respecter le tarif en moyenne
async function gainMaison(cid: number, host: string) {
  await sitesEditeurs();
  const bonus = !HOSTS.includes(host) && BON[host] && BON[host] >= today();
  const cpm = HOSTS.includes(host) ? MAISON_CPM / 2 : bonus ? BONUS.cpm : MAISON_CPM;
  if (Math.random() >= cpm / 1000) return;
  if (bonus) { // plafond mensuel du bonus
    const { data: g } = await sb.from("enc_campagnes").select("id").eq("gratuit", true);
    const { data: st } = await sb.from("enc_stats").select("gains_cents").eq("host", host).gte("day", today().slice(0, 8) + "01").in("cid", (g || []).map((x) => x.id));
    if ((st || []).reduce((t, x) => t + (x.gains_cents || 0), 0) >= BONUS.plafond) { if (Math.random() >= MAISON_CPM / BONUS.cpm) return; }
  }
  await sb.rpc("enc_gain", { p_cid: cid, p_host: host, p_cents: 1 });
}

// Parrainage : 10 % de l'argent dépensé, versé au parrain de l'annonceur et au parrain de l'éditeur du site (arrondi au hasard au centime)
async function commissions(annonceurId: number, host: string, cents: number) {
  const part = (x: number) => { const v = x * PARRAIN.taux / 100; return Math.floor(v) + (Math.random() < v - Math.floor(v) ? 1 : 0); };
  const verser = async (filleul: number | null | undefined) => {
    if (!filleul) return;
    const { data: f } = await sb.from("enc_annonceurs").select("id,parrain_id,parrain_jusqu").eq("id", filleul).maybeSingle();
    if (!f?.parrain_id || !f.parrain_jusqu || f.parrain_jusqu < today() || f.parrain_id === f.id) return;
    const c = part(cents); if (c > 0) await sb.rpc("enc_com", { p_parrain: f.parrain_id, p_filleul: f.id, p_cents: c });
  };
  await verser(annonceurId);
  if (!HOSTS.includes(host)) { const { data: s } = await sb.from("enc_sites").select("compte_id").eq("domaine", host).eq("statut", "actif").maybeSingle(); await verser(s?.compte_id); }
}
async function codeParrain(an: any) {
  if (an.code_parrain) return an.code_parrain;
  for (let i = 0; i < 5; i++) {
    const c = Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
    const { error } = await sb.from("enc_annonceurs").update({ code_parrain: c }).eq("id", an.id).is("code_parrain", null);
    if (!error) { an.code_parrain = c; return c; }
  }
  return "";
}
async function parrainage(an: any) {
  const code = await codeParrain(an);
  const { data: fs } = await sb.from("enc_annonceurs").select("id,email,parrain_jusqu,created_at").eq("parrain_id", an.id).order("id", { ascending: false });
  const { data: cm } = await sb.from("enc_commissions").select("filleul_id,cents").eq("parrain_id", an.id);
  const par: Record<number, number> = {}; for (const x of cm || []) par[x.filleul_id] = (par[x.filleul_id] || 0) + x.cents;
  const cache = (e: string) => e.replace(/^(.)[^@]*(@.*)$/, "$1***$2");
  return { lien: code ? `${PAGE}?p=${code}` : "", taux: PARRAIN.taux, mois: PARRAIN.mois, total_cents: Object.values(par).reduce((t, x) => t + x, 0),
    filleuls: (fs || []).map((f) => ({ email: cache(f.email), jusqu: f.parrain_jusqu, cents: par[f.id] || 0 })) };
}

// ---------- Diffusion ----------
async function serve(host: string, n: number, lang: string, f = "") {
  const d = today(); const th = await themesDe(host);
  const { data } = await sb.from("enc_campagnes").select("id,titre,texte,image,cta,label,sites,themes,exclure,poids,cpc_cents,lang,gratuit,grands,debut,fin,annonceur_id,modele,statut,enc_annonceurs(credit_cents)").eq("actif", true).eq("lang", lang);
  const ok = (data || []).filter((c: any) => (!f || c.grands !== false) &&
    (c.sites.includes("*") || c.sites.includes(host) || (c.themes || []).some((k: string) => th.includes(k))) && !c.exclure.includes(host) &&
    (!c.debut || c.debut <= d) && (!c.fin || c.fin >= d) &&
    (c.annonceur_id == null || (c.statut === "active" && (c.gratuit || (c.enc_annonceurs?.credit_cents || 0) >= UNITE(c)))));
  const pick = (l: any[], k: number, out: any[]) => {
    while (l.length && out.length < k) {
      let r = l.reduce((s, c) => s + POIDS(c), 0) * Math.random(), i = 0;
      for (; i < l.length - 1; i++) { r -= POIDS(l[i]); if (r <= 0) break; }
      out.push(l.splice(i, 1)[0]);
    }
    return out;
  };
  const paye = (c: any) => c.annonceur_id != null && !c.gratuit;
  const out = pick(ok.filter(paye), n, []); // les annonces payantes d'abord
  return pick(ok.filter((c: any) => !paye(c)), n, out);
}

// ---------- Annonceurs ----------
async function session(req: Request, b: any) {
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "") || t(b.t, 80);
  if (!/^[0-9a-f]{64}$/.test(tok)) return null;
  const { data } = await sb.from("enc_sessions").select("annonceur_id,exp").eq("h", await sha("encs|" + tok)).maybeSingle();
  if (!data || new Date(data.exp).getTime() < Date.now()) return null;
  const { data: a } = await sb.from("enc_annonceurs").select("*").eq("id", data.annonceur_id).maybeSingle();
  return a;
}
async function etat(a: any) {
  const { data: camps } = await sb.from("enc_campagnes").select("id,titre,texte,image,lien,cta,themes,sites,statut,motif,modele,cpc_cents,lang,gratuit,grands,depense_cents,created_at").eq("annonceur_id", a.id).order("id", { ascending: false });
  const ids = (camps || []).map((c) => c.id);
  const st: Record<number, { v: number; c: number }> = {};
  if (ids.length) {
    const { data } = await sb.from("enc_stats").select("cid,vues,clics").in("cid", ids);
    for (const s of data || []) { (st[s.cid] ||= { v: 0, c: 0 }); st[s.cid].v += s.vues; st[s.cid].c += s.clics; }
  }
  return {
    email: a.email, nom: a.nom || "", id: a.id, credit_cents: a.credit_cents, credit_offert_cents: a.credit_offert_cents || 0, offre: today() <= OFFRE.fin && !a.offert_le ? { cents: OFFRE.cents, fin: OFFRE.fin } : null, prix: PRIX, bornes: BORNES, langs: LANGS, admin: a.email === ALERTE, parrainage: await parrainage(a),
    payer: `${GUMROAD}?wanted=true&annonceur=${a.id}&email=${encodeURIComponent(a.email)}`,
    payer_en: `${GUMROAD_EN}?wanted=true&annonceur=${a.id}&email=${encodeURIComponent(a.email)}`,
    themes: Object.entries(THEMES).map(([k, v]) => ({ k, nom: v.nom, en: v.en })),
    reseau: await reseauSites(),
    campagnes: (camps || []).map((c) => ({ ...c, vues: st[c.id]?.v || 0, clics: st[c.id]?.c || 0 })),
  };
}
async function annonceurs(req: Request, a: string, b: any, ip: string) {
  if (a === "code") {
    const email = t(b.email, 160).toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, err: "email" }, 400);
    const { data: c } = await sb.from("enc_codes").select("*").eq("email", email).maybeSingle();
    const j = today(); const envois = c && c.jour === j ? c.envois : 0;
    if (envois >= 5) return json({ ok: false, err: "limite" }, 429);
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    await sb.from("enc_codes").upsert({ email, h: await sha("encc|" + email + "|" + code), exp: new Date(Date.now() + 15 * 60e3).toISOString(), essais: 0, envois: envois + 1, jour: j });
    const en = b.lang === "en";
    const ok = en ? await envoyer(email, `Your Encarto code: ${code}`, gab("Your login code", P(`Here is your code to open your Encarto dashboard: <b style="font-size:22px;letter-spacing:3px">${code}</b>`) + P("It is valid for 15 minutes. If you didn't ask for it, just ignore this email.")))
      : await envoyer(email, `Votre code Encarto : ${code}`, gab("Votre code de connexion", P(`Voici votre code pour ouvrir votre espace annonceur Encarto : <b style="font-size:22px;letter-spacing:3px">${code}</b>`) + P("Il est valable 15 minutes. Si vous n'avez rien demandé, ignorez ce message.")));
    return json({ ok });
  }
  if (a === "login") {
    const email = t(b.email, 160).toLowerCase(), code = t(b.code, 10);
    const { data: c } = await sb.from("enc_codes").select("*").eq("email", email).maybeSingle();
    if (!c || new Date(c.exp).getTime() < Date.now()) return json({ ok: false, err: "expire" }, 400);
    if (c.essais >= 5) return json({ ok: false, err: "essais" }, 429);
    if (c.h !== await sha("encc|" + email + "|" + code)) { await sb.from("enc_codes").update({ essais: c.essais + 1 }).eq("email", email); return json({ ok: false, err: "code" }, 400); }
    await sb.from("enc_codes").delete().eq("email", email);
    let { data: an } = await sb.from("enc_annonceurs").select("*").eq("email", email).maybeSingle();
    if (!an) {
      let par: any = null; const pc = t(b.p, 20).toLowerCase();
      if (/^[a-z0-9]{4,12}$/.test(pc)) par = (await sb.from("enc_annonceurs").select("id,email,iph").eq("code_parrain", pc).maybeSingle()).data;
      if (par && par.iph && par.iph === (await sha("encl|" + ip)).slice(0, 24)) par = null; // même appareil que le parrain : pas de parrainage
      const fin = new Date(); fin.setMonth(fin.getMonth() + PARRAIN.mois);
      const lg = b.lang === "en" ? "en" : "fr";
      an = (await sb.from("enc_annonceurs").insert(par ? { email, lang: lg, parrain_id: par.id, parrain_jusqu: fin.toISOString().slice(0, 10) } : { email, lang: lg }).select("*").single()).data;
      await envoyer(ALERTE, `Encarto : nouveau compte (${email})`, gab("Nouveau compte", P(`${E(email)} vient de créer son compte.` + (par ? ` Parrainé par ${E(par.email)}.` : ""))));
    }
    await sb.from("enc_annonceurs").update({ iph: (await sha("encl|" + ip)).slice(0, 24) }).eq("id", an.id);
    const tok = hex(32);
    await sb.from("enc_sessions").insert({ h: await sha("encs|" + tok), annonceur_id: an.id, exp: new Date(Date.now() + 60 * 864e5).toISOString() });
    return json({ ok: true, t: tok, etat: await etat(an) });
  }
  const an = await session(req, b);
  if (!an) return json({ ok: false, err: "session" }, 401);
  if (a === "moi") return json({ ok: true, etat: await etat(an) });
  if (a === "logout") { const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "") || t(b.t, 80); await sb.from("enc_sessions").delete().eq("h", await sha("encs|" + tok)); return json({ ok: true }); }
  if (a === "profil") { await sb.from("enc_annonceurs").update({ nom: t(b.nom, 120) }).eq("id", an.id); return json({ ok: true }); }
  if (a === "image") {
    const type = t(b.type, 20); const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type];
    if (!ext) return json({ ok: false, err: "format" }, 400);
    const bin = Uint8Array.from(atob(String(b.data || "")), (x) => x.charCodeAt(0));
    if (bin.length > 1_500_000 || bin.length < 200) return json({ ok: false, err: "taille" }, 400);
    const path = `${an.id}/${hex(8)}.${ext}`;
    const { error } = await sb.storage.from("encarto").upload(path, bin, { contentType: type });
    if (error) return json({ ok: false, err: "upload" }, 500);
    return json({ ok: true, url: sb.storage.from("encarto").getPublicUrl(path).data.publicUrl });
  }
  if (a === "campagne") {
    const titre = t(b.titre, 70), texte = t(b.texte, 140), cta = t(b.cta, 24) || "Découvrir", image = t(b.image, 400), lien = t(b.lien, 400);
    const themes = (Array.isArray(b.themes) ? b.themes : []).map((x: unknown) => t(x, 30)).filter((k: string) => k === "tous" || THEMES[k]).slice(0, 8);
    let url: URL;
    try { url = new URL(lien); } catch { return json({ ok: false, err: "lien" }, 400); }
    if (url.protocol !== "https:") return json({ ok: false, err: "lien" }, 400);
    if (titre.length < 5 || texte.length < 10) return json({ ok: false, err: "texte" }, 400);
    if (image && !/^https:\/\//.test(image)) return json({ ok: false, err: "image" }, 400);
    const modele = "cpm"; // 6 déc 2026 (Jeremy) : tout en CPM
    const lang = langDe(b.lang); if (!lang) return json({ ok: false, err: "langue" }, 400);
    const gratuit = an.email === ALERTE && b.gratuit === true; // Jeremy seulement : pub gratuite, sans validation ni débit
    let prix = Math.round(Number(b.prix) || PRIX[modele]);
    if (gratuit) prix = PRIX.cpm;
    else if (prix < BORNES[modele][0] || prix > BORNES[modele][1]) return json({ ok: false, err: "prix" }, 400);
    let cible: string[] = [];
    if (Array.isArray(b.sites) && b.sites.length) {
      const ok = (await reseauSites()).filter((x) => x.lang === lang).map((x) => x.d);
      cible = [...new Set(b.sites.map((x: unknown) => t(x, 200).toLowerCase()))].filter((d) => ok.includes(d)).slice(0, 30) as string[];
      if (!cible.length) return json({ ok: false, err: "sites" }, 400);
    }
    const row = { modele, titre, texte, cta, image: image || null, lien: url.toString(), themes: cible.length ? [] : themes, sites: cible.length ? cible : sitesDe(themes), statut: gratuit ? "active" : "attente", motif: null, actif: true, gratuit, label: "Sponsorisé", annonceur: an.email, nom: `${an.nom || an.email} : ${titre}`.slice(0, 120), cpc_cents: prix, lang, poids: 3, grands: b.grands !== false };
    let id = Number(b.id) || 0;
    if (id) {
      const { data: c } = await sb.from("enc_campagnes").select("id").eq("id", id).eq("annonceur_id", an.id).maybeSingle();
      if (!c) return json({ ok: false, err: "introuvable" }, 404);
      await sb.from("enc_campagnes").update(row).eq("id", id);
    } else {
      const { count } = await sb.from("enc_campagnes").select("id", { count: "exact", head: true }).eq("annonceur_id", an.id);
      if ((count || 0) >= 10) return json({ ok: false, err: "max" }, 400);
      id = (await sb.from("enc_campagnes").insert({ ...row, annonceur_id: an.id }).select("id").single()).data!.id;
    }
    if (an.email === ALERTE) { if (!gratuit) await sb.from("enc_campagnes").update({ statut: "active" }).eq("id", id); return json({ ok: true, id, etat: await etat(an) }); } // les miennes n'ont pas besoin de validation
    const k = await cfg("admin_key"), base = `https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto?a=admin&k=${k}`;
    await envoyer(ALERTE, `Encarto : annonce à valider (${an.email})`, gab("Annonce à valider",
      P(`<b>${E(titre)}</b><br>${E(texte)}`) + P(`Bouton : ${E(cta)}<br>Lien : ${E(url.toString())}<br>${cible.length ? "Sites : " + E(cible.join(", ")) : "Thèmes : " + E(themes.join(", ") || "tous")}<br>Langue : ${E(LANGS[lang])}<br>Facturation : ${eur(prix)} ${modele === "cpm" ? "les 1000 affichages" : "le clic"}<br>Crédit du compte : ${eur(an.credit_cents)}`) + (image ? `<p><img src="${E(image)}" alt="" style="max-width:100%;border-radius:8px"></p>` : ""),
      ["Ouvrir le tableau de bord", `${base}#attente`]));
    return json({ ok: true, id, etat: await etat(an) });
  }
  if (a === "pause" || a === "suppr") {
    const id = Number(b.id) || 0;
    const { data: c } = await sb.from("enc_campagnes").select("id,statut").eq("id", id).eq("annonceur_id", an.id).maybeSingle();
    if (!c) return json({ ok: false, err: "introuvable" }, 404);
    if (a === "suppr") await sb.from("enc_campagnes").delete().eq("id", id);
    else if (c.statut === "active" || c.statut === "pause") await sb.from("enc_campagnes").update({ statut: c.statut === "active" ? "pause" : "active" }).eq("id", id);
    return json({ ok: true, etat: await etat(an) });
  }
  if (a === "adm_liste" || a === "adm_action") { // validation depuis l'espace de Jeremy
    if (an.email !== ALERTE) return json({ ok: false, err: "action" }, 403);
    const k = await cfg("admin_key");
    if (a === "adm_action") {
      const quoi = t(b.quoi, 20), id = Number(b.id) || 0;
      if (!["valider", "refuser", "valider_site", "refuser_site"].includes(quoi) || !id) return json({ ok: false, err: "action" }, 400);
      const u = new URL(`https://x/?a=admin&k=${k}&${quoi}=${id}`); if (b.motif) u.searchParams.set("motif", t(b.motif, 300));
      await admin(u);
    }
    const { data: ca } = await sb.from("enc_campagnes").select("id,titre,texte,image,lien,cta,annonceur,themes,sites,cpc_cents,lang,created_at").eq("statut", "attente").order("id");
    const { data: si } = await sb.from("enc_sites").select("id,domaine,theme,lang,nb,created_at,enc_annonceurs(email)").eq("statut", "attente").order("id");
    return json({ ok: true, annonces: (ca || []).map((c) => ({ ...c, themes: (c.themes || []).length ? (c.themes || []).map((x: string) => THEMES[x]?.nom || "Tous les sites") : (c.sites || []).filter((x: string) => x !== "*") })),
      sites: (si || []).map((x: any) => ({ id: x.id, domaine: x.domaine, theme: THEMES[x.theme]?.nom || x.theme, email: x.enc_annonceurs?.email || "" })),
      tableau: `https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto?a=admin&k=${k}` });
  }
  if (a.startsWith("ed_")) return await editeur(a, b, an);
  if (a === "supprimer_compte") {
    await sb.from("enc_annonceurs").delete().eq("id", an.id);
    await envoyer(ALERTE, `Encarto : compte supprimé (${an.email})`, gab("Compte supprimé", P(`${E(an.email)} a supprimé son compte. Crédit restant perdu : ${eur(an.credit_cents)}.`)));
    return json({ ok: true });
  }
  return json({ ok: false, err: "action" }, 400);
}

// ---------- Éditeurs ----------
async function edEtat(an: any) {
  const { data: sites } = await sb.from("enc_sites").select("*").eq("compte_id", an.id).order("id");
  const doms = (sites || []).map((x) => x.domaine);
  const parH: Record<string, { v: number; c: number; g: number; g30: number }> = {};
  if (doms.length) {
    const depuis = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const { data } = await sb.from("enc_stats").select("host,day,vues,clics,gains_cents").in("host", doms);
    for (const s of data || []) { const o = (parH[s.host] ||= { v: 0, c: 0, g: 0, g30: 0 }); o.v += s.vues; o.c += s.clics; o.g += s.gains_cents || 0; if (s.day >= depuis) o.g30 += s.gains_cents || 0; }
  }
  const part = an.part || 50;
  const pr = await parrainage(an);
  const gagne = Math.floor(Object.values(parH).reduce((t, o) => t + o.g, 0) * part / 100) + pr.total_cents;
  const mur = new Date(Date.now() - FRAUDE.attente * 864e5).toISOString().slice(0, 10); // gains de plus de 30 jours : retirables
  let murs = 0; if (doms.length) { const { data: vieux } = await sb.from("enc_stats").select("gains_cents").in("host", doms).lt("day", mur); murs = (vieux || []).reduce((t, x) => t + (x.gains_cents || 0), 0); }
  const { data: cmv } = await sb.from("enc_commissions").select("cents").eq("parrain_id", an.id).lt("day", mur);
  const dispo = Math.floor(murs * part / 100) + (cmv || []).reduce((t, x) => t + x.cents, 0);
  const { data: ret } = await sb.from("enc_retraits").select("id,cents,statut,created_at,paye_le").eq("compte_id", an.id).order("id", { ascending: false });
  const retire = (ret || []).filter((r) => r.statut !== "refuse").reduce((t, r) => t + r.cents, 0);
  return {
    part, paypal: an.paypal || "", gagne_cents: gagne, solde_cents: Math.max(0, dispo - retire), attente_cents: Math.max(0, gagne - Math.max(dispo, retire)), attente_jours: FRAUDE.attente, seuil_cents: 1000,
    themes: Object.entries(THEMES).map(([k, v]) => ({ k, nom: v.nom, en: v.en })), langs: LANGS,
    sites: (sites || []).map((x) => ({ id: x.id, domaine: x.domaine, theme: x.theme, lang: x.lang, nb: x.nb, flottant: !!x.flottant, plein: !!x.plein, pe_freq: x.pe_freq || 0, manuel: !!x.manuel, fl_haut: !!x.fl_haut, bonus_jusqu: x.bonus_jusqu, statut: x.statut, motif: x.motif, vues: parH[x.domaine]?.v || 0, clics: parH[x.domaine]?.c || 0, gains_cents: Math.floor((parH[x.domaine]?.g || 0) * part / 100), gains30_cents: Math.floor((parH[x.domaine]?.g30 || 0) * part / 100) })),
    retraits: ret || [], parrainage: pr, admin: an.email === ALERTE,
    mes_sites: an.email === ALERTE ? await mesSitesStats() : [],
  };
}
// Les sites de Jeremy (100 % des revenus pour lui, hors solde à retirer)
async function mesSitesStats() {
  const doms = MES_SITES.map((x) => x[0]);
  const depuis = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const { data } = await sb.from("enc_stats").select("host,day,vues,clics,gains_cents").in("host", doms);
  const o: Record<string, { v: number; c: number; g: number; g30: number }> = {};
  for (const s of data || []) { const x = (o[s.host] ||= { v: 0, c: 0, g: 0, g30: 0 }); x.v += s.vues; x.c += s.clics; x.g += s.gains_cents || 0; if (s.day >= depuis) x.g30 += s.gains_cents || 0; }
  await sitesEditeurs();
  return MES_SITES.map(([d, nom]) => ({ domaine: d, nom, nb: NB[d] ?? 3, flottant: !!FMT[d]?.fl, plein: !!FMT[d]?.pe, pe_freq: FMT[d]?.pf || 0, manuel: !!FMT[d]?.man, fl_haut: !!FMT[d]?.fh, theme: Object.entries(THEMES).filter(([, v]) => v.sites.includes(d)).map(([, v]) => v.nom).join(", "), vues: o[d]?.v || 0, clics: o[d]?.c || 0, gains_cents: o[d]?.g || 0, gains30_cents: o[d]?.g30 || 0 }));
}
async function editeur(a: string, b: any, an: any) {
  if (a === "ed_etat") return json({ ok: true, ed: await edEtat(an) });
  if (a === "ed_site") {
    const dom = domaineDe(t(b.domaine, 200)), theme = t(b.theme, 30), lang = langDe(b.lang), nb = nbDe(b.nb);
    if (!lang) return json({ ok: false, err: "langue" }, 400);
    if (!dom || !dom.includes(".") || HOSTS.includes(dom)) return json({ ok: false, err: "domaine" }, 400);
    if (!THEMES[theme]) return json({ ok: false, err: "theme" }, 400);
    const { count } = await sb.from("enc_sites").select("id", { count: "exact", head: true }).eq("compte_id", an.id);
    if ((count || 0) >= 10) return json({ ok: false, err: "max" }, 400);
    const { error } = await sb.from("enc_sites").insert({ compte_id: an.id, domaine: dom, theme, lang, nb });
    if (error) return json({ ok: false, err: "deja" }, 400);
    const k = await cfg("admin_key");
    await envoyer(ALERTE, `Encarto : site à valider (${dom})`, gab("Nouveau site éditeur", P(`${E(an.email)} veut afficher Encarto sur <b>${E(dom)}</b> (thème : ${E(THEMES[theme].nom)}, langue : ${E(LANGS[lang])}).`) + P("Vérifie que le site est bien dans cette langue, avec du vrai contenu, sans trafic acheté."), ["Ouvrir le tableau de bord", `https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto?a=admin&k=${k}#sites`]));
    return json({ ok: true, ed: await edEtat(an) });
  }
  if (a === "ed_nb") { await sb.from("enc_sites").update({ nb: nbDe(b.nb) }).eq("id", Number(b.id) || 0).eq("compte_id", an.id); EXT.t = 0; return json({ ok: true, ed: await edEtat(an) }); }
  if (a === "ed_nb_mien") {
    const d = t(b.domaine, 100); if (an.email !== ALERTE || !MES_SITES.some((x) => x[0] === d)) return json({ ok: false, err: "action" }, 403);
    await sb.from("enc_cfg").upsert({ k: "nb:" + d, v: String(nbDe(b.nb)) }); EXT.t = 0; return json({ ok: true, ed: await edEtat(an) });
  }
  if (a === "ed_fmt") { await sb.from("enc_sites").update({ flottant: b.flottant === true, plein: b.plein === true, pe_freq: FREQS.includes(Number(b.pe_freq)) ? Number(b.pe_freq) : 0, manuel: b.manuel === true, fl_haut: b.fl_haut === true }).eq("id", Number(b.id) || 0).eq("compte_id", an.id); EXT.t = 0; return json({ ok: true, ed: await edEtat(an) }); }
  if (a === "ed_fmt_mien") {
    const d = t(b.domaine, 100); if (an.email !== ALERTE || !MES_SITES.some((x) => x[0] === d)) return json({ ok: false, err: "action" }, 403);
    await sb.from("enc_cfg").upsert({ k: "fmt:" + d, v: [b.manuel === true ? "man" : "", b.flottant === true ? "fl" : "", b.fl_haut === true ? "flh" : "", b.plein === true ? "pe:" + (FREQS.includes(Number(b.pe_freq)) ? Number(b.pe_freq) : 0) : ""].filter(Boolean).join(",") || "-" }); EXT.t = 0; return json({ ok: true, ed: await edEtat(an) });
  }
  if (a === "ed_suppr_site") { await sb.from("enc_sites").delete().eq("id", Number(b.id) || 0).eq("compte_id", an.id); EXT.t = 0; return json({ ok: true, ed: await edEtat(an) }); }
  if (a === "ed_paypal") {
    const pp = t(b.paypal, 160).toLowerCase();
    if (pp && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pp)) return json({ ok: false, err: "email" }, 400);
    await sb.from("enc_annonceurs").update({ paypal: pp || null }).eq("id", an.id);
    return json({ ok: true, ed: await edEtat({ ...an, paypal: pp }) });
  }
  if (a === "ed_retrait") {
    const ed = await edEtat(an);
    if (!an.paypal) return json({ ok: false, err: "paypal" }, 400);
    if (ed.solde_cents < ed.seuil_cents) return json({ ok: false, err: "seuil" }, 400);
    await sb.from("enc_retraits").insert({ compte_id: an.id, email: an.email, paypal: an.paypal, cents: ed.solde_cents });
    const k = await cfg("admin_key");
    await envoyer(ALERTE, `Encarto : retrait demandé (${eur(ed.solde_cents)})`, gab("Retrait à payer", P(`${E(an.email)} demande ${eur(ed.solde_cents)} sur le PayPal ${E(an.paypal)}.`) + P("Paie-le depuis ton PayPal, puis marque-le comme payé dans le tableau de bord."), ["Ouvrir le tableau de bord", `https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto?a=admin&k=${k}#retraits`]));
    return json({ ok: true, ed: await edEtat(an) });
  }
  return json({ ok: false, err: "action" }, 400);
}

// ---------- Paiement Gumroad (relais gumroad-ping) ----------
async function ping(k: string, raw: string) {
  if (!k || k !== await cfg("ping_key")) return json({ ok: false }, 403);
  const f = new URLSearchParams(raw);
  const perm = `${f.get("product_permalink") || ""} ${f.get("permalink") || ""} ${f.get("product_name") || ""}`;
  if (!/vxxirw|porari|Crédit publicitaire Encarto|Encarto advertising credit/i.test(perm)) return json({ ok: true, skip: true });
  const sale = t(f.get("sale_id"), 80), mailA = t(f.get("email"), 160).toLowerCase();
  const cents = Math.round(Number(f.get("price") || 0));
  const rembourse = ["refunded", "disputed", "chargebacked"].some((x) => f.get(x) === "true");
  if (!sale) return json({ ok: false, sans_vente: true });
  const { data: deja } = await sb.from("enc_paiements").select("*").eq("sale_id", sale).maybeSingle();
  if (deja) {
    if (rembourse && !deja.rembourse) {
      await sb.from("enc_paiements").update({ rembourse: true }).eq("id", deja.id);
      if (deja.annonceur_id) { const { data: an } = await sb.from("enc_annonceurs").select("credit_cents").eq("id", deja.annonceur_id).maybeSingle(); if (an) await sb.from("enc_annonceurs").update({ credit_cents: Math.max(0, an.credit_cents - deja.cents) }).eq("id", deja.annonceur_id); }
      await envoyer(ALERTE, "↩️ Crédit Encarto remboursé", gab("Remboursement", P(`Vente ${E(sale)} (${E(deja.email)}) : ${eur(deja.cents)} retirés du crédit.`)));
    }
    return json({ ok: true, deja: true });
  }
  if (rembourse || cents <= 0) return json({ ok: true, ignore: true });
  let an: any = null;
  const idA = Number(f.get("url_params[annonceur]")) || 0;
  if (idA) an = (await sb.from("enc_annonceurs").select("*").eq("id", idA).maybeSingle()).data;
  if (!an && mailA) an = (await sb.from("enc_annonceurs").select("*").eq("email", mailA).maybeSingle()).data;
  if (!an && mailA) an = (await sb.from("enc_annonceurs").insert({ email: mailA }).select("*").single()).data;
  const { error } = await sb.from("enc_paiements").insert({ sale_id: sale, annonceur_id: an?.id || null, email: mailA, cents });
  if (error) return json({ ok: true, deja: true });
  if (!an) { await envoyer(ALERTE, "⚠️ Crédit Encarto payé sans compte", gab("Paiement à rattacher", P(`Vente ${E(sale)}, ${eur(cents)}, e-mail ${E(mailA)}. Demande à Claude de le rattacher.`))); return json({ ok: true, sans_compte: true }); }
  const total = an.credit_cents + cents;
  await sb.from("enc_annonceurs").update({ credit_cents: total }).eq("id", an.id);
  await envoyer(an.email, "Votre crédit Encarto est ajouté", gab("Merci pour votre achat", P(`${eur(cents)} ont été ajoutés à votre compte. Votre crédit est maintenant de <b>${eur(total)}</b>.`) + P("Vos annonces validées sont diffusées automatiquement tant qu'il reste du crédit."), ["Ouvrir mon espace", PAGE + "compte/"]));
  await envoyer(ALERTE, `💶 Crédit Encarto vendu : ${eur(cents)} (${an.email})`, gab("Crédit vendu", P(`${E(an.email)} : +${eur(cents)}, crédit total ${eur(total)}. Ajout automatique, rien à faire.`)));
  return json({ ok: true });
}

// ---------- Tableau de bord ----------
async function admin(url: URL) {
  const k = url.searchParams.get("k") || "";
  if (!k || k !== await cfg("admin_key")) return new Response("Accès refusé", { status: 403 });
  const back = new Response(null, { status: 303, headers: { Location: `?a=admin&k=${k}` } });
  const vs = url.searchParams.get("valider_site"), rs = url.searchParams.get("refuser_site"), pr = url.searchParams.get("paye");
  const fs = Number(url.searchParams.get("fraude_site")) || 0;
  if (fs) { // fraude : site retiré, gains des 30 derniers jours annulés, annonceurs remboursés
    const { data: si } = await sb.from("enc_sites").select("id,domaine,enc_annonceurs(email)").eq("id", fs).maybeSingle();
    if (si) {
      const depuis = new Date(Date.now() - FRAUDE.attente * 864e5).toISOString().slice(0, 10);
      const { data: st } = await sb.from("enc_stats").select("day,cid,gains_cents").eq("host", si.domaine).gte("day", depuis).gt("gains_cents", 0);
      const parC: Record<number, number> = {}; for (const x of st || []) parC[x.cid] = (parC[x.cid] || 0) + x.gains_cents;
      let rendu = 0;
      for (const [cid, cents] of Object.entries(parC)) {
        const { data: c } = await sb.from("enc_campagnes").select("id,annonceur_id,gratuit,depense_cents").eq("id", Number(cid)).maybeSingle();
        if (c && c.annonceur_id && !c.gratuit) {
          const { data: an } = await sb.from("enc_annonceurs").select("credit_cents").eq("id", c.annonceur_id).maybeSingle();
          if (an) { await sb.from("enc_annonceurs").update({ credit_cents: an.credit_cents + cents }).eq("id", c.annonceur_id); rendu += cents; }
          await sb.from("enc_campagnes").update({ depense_cents: Math.max(0, (c.depense_cents || 0) - cents) }).eq("id", c.id);
        }
      }
      await sb.from("enc_stats").update({ gains_cents: 0 }).eq("host", si.domaine).gte("day", depuis);
      await sb.from("enc_sites").update({ statut: "refuse", motif: "Trafic non valide détecté : gains des 30 derniers jours annulés.", fraude_le: new Date().toISOString() }).eq("id", si.id);
      EXT.t = 0;
      const em = (si as any).enc_annonceurs?.email;
      if (em) await envoyer(em, `Votre site ${si.domaine} a été retiré d'Encarto`, gab("Site retiré", P(`Nous avons détecté du trafic non valide sur ${E(si.domaine)} (visites automatiques, clics ou affichages artificiels). Le site est retiré du réseau et les gains des ${FRAUDE.attente} derniers jours sont annulés ; les annonceurs ont été remboursés.`)));
      await envoyer(ALERTE, `Encarto : fraude traitée sur ${si.domaine}`, gab("Fraude traitée", P(`${E(si.domaine)} retiré. ${eur(rendu)} rendus aux annonceurs.`)));
    }
    return back;
  }
  if (vs || rs) {
    const { data: si } = await sb.from("enc_sites").select("id,domaine,enc_annonceurs(email,lang)").eq("id", Number(vs || rs)).maybeSingle();
    if (si) {
      await sb.from("enc_sites").update(vs ? { statut: "actif", motif: null } : { statut: "refuse", motif: "Le site ne correspond pas à nos critères (site en français ou en anglais, contenu original, vrais visiteurs)." }).eq("id", si.id);
      if (vs) { // bonus de lancement pour les 10 premiers sites acceptés
        const { count } = await sb.from("enc_sites").select("id", { count: "exact", head: true }).not("bonus_jusqu", "is", null);
        if ((count || 0) < BONUS.sites) { const f = new Date(); f.setMonth(f.getMonth() + BONUS.mois); await sb.from("enc_sites").update({ bonus_jusqu: f.toISOString().slice(0, 10) }).eq("id", si.id).is("bonus_jusqu", null); }
        EXT.t = 0;
      }
      EXT.t = 0;
      const em = (si as any).enc_annonceurs?.email;
      if (em && (si as any).enc_annonceurs?.lang === "en") await envoyer(em, vs ? `Your website ${si.domaine} is approved on Encarto` : `Your website ${si.domaine} was not approved`, gab(vs ? "Website approved" : "Website not approved", vs ? P(`${E(si.domaine)} can now show ads. Paste the code from your publisher dashboard on your website if you haven't already.`) + P("You earn in three ways: 1. Paid ads: 50% of what the advertiser pays, at least €0.50 per 1,000 impressions. 2. Encarto's own ads, when no advertiser is available: €0.05 per 1,000 impressions. 3. Referrals: 10% of what the accounts that sign up with your link spend or earn, for 12 months. Everything adds up in your balance, paid by PayPal from €10.") : P("Your website does not meet our criteria (English or French website, original content, real visitors)."), ["Open my dashboard", PAGE + "en/editeur/"]));
      else if (em) await envoyer(em, vs ? `Votre site ${si.domaine} est accepté sur Encarto` : `Votre site ${si.domaine} n'a pas été accepté`, gab(vs ? "Site accepté" : "Site non accepté", vs ? P(`${E(si.domaine)} peut maintenant afficher des encarts. Collez le code de votre espace éditeur sur votre site si ce n'est pas déjà fait.`) + P("Vous gagnez de trois façons :<br>1. Annonces payantes : 50 % de ce que paie l'annonceur, soit au moins 0,50 € les 1000 affichages.<br>2. Annonces d'Encarto, quand aucun annonceur n'est disponible : 0,05 € les 1000 affichages" + (BONUS.sites ? ", ou 0,20 € pendant 3 mois si votre site fait partie des 10 premiers acceptés (5 € maximum par mois)" : "") + ".<br>3. Parrainage : 10 % de ce que dépensent ou rapportent les comptes qui s'inscrivent avec votre lien, pendant 12 mois. Les annonces d'Encarto sur votre site contiennent déjà votre lien.<br>Tout s'additionne dans votre solde, payé par PayPal dès 10 €.") : P("Votre site ne correspond pas à nos critères (site en français ou en anglais, contenu original, vrais visiteurs)."), ["Ouvrir mon espace éditeur", PAGE + "editeur/"]));
    }
    return back;
  }
  if (pr) {
    const { data: r } = await sb.from("enc_retraits").select("*").eq("id", Number(pr)).maybeSingle();
    if (r && r.statut === "demande") {
      await sb.from("enc_retraits").update({ statut: "paye", paye_le: new Date().toISOString() }).eq("id", r.id);
      if (r.email) await envoyer(r.email, "Votre paiement Encarto est envoyé", gab("Paiement envoyé", P(`${eur(r.cents)} ont été envoyés sur votre compte PayPal ${E(r.paypal)}. Merci de faire partie d'Encarto.`)));
    }
    return back;
  }
  const tg = url.searchParams.get("toggle"), val = url.searchParams.get("valider"), ref = url.searchParams.get("refuser");
  if (tg) {
    const { data } = await sb.from("enc_campagnes").select("actif").eq("id", tg).maybeSingle();
    if (data) await sb.from("enc_campagnes").update({ actif: !data.actif }).eq("id", tg);
    return back;
  }
  if (val || ref) {
    const id = Number(val || ref);
    const { data: c } = await sb.from("enc_campagnes").select("id,titre,annonceur_id,enc_annonceurs(email,credit_cents,lang)").eq("id", id).maybeSingle();
    if (c) {
      const motif = t(url.searchParams.get("motif"), 300) || "L'annonce ne respecte pas nos règles de diffusion.";
      await sb.from("enc_campagnes").update(val ? { statut: "active", motif: null } : { statut: "refusee", motif }).eq("id", id);
      if (val && c.annonceur_id && today() <= OFFRE.fin) { // crédit offert de lancement
        const { data: an } = await sb.from("enc_annonceurs").select("id,email,iph,offert_le,credit_cents,credit_offert_cents").eq("id", c.annonceur_id).maybeSingle();
        const { count } = await sb.from("enc_annonceurs").select("id", { count: "exact", head: true }).not("offert_le", "is", null);
        const { count: meme } = an?.iph ? await sb.from("enc_annonceurs").select("id", { count: "exact", head: true }).eq("iph", an.iph).not("offert_le", "is", null) : { count: 0 };
        if (an && !an.offert_le && an.email !== ALERTE && (count || 0) < OFFRE.max && !(meme || 0)) {
          await sb.from("enc_annonceurs").update({ credit_cents: an.credit_cents + OFFRE.cents, credit_offert_cents: (an.credit_offert_cents || 0) + OFFRE.cents, offert_le: new Date().toISOString() }).eq("id", an.id);
          (c as any).enc_annonceurs.credit_cents = an.credit_cents + OFFRE.cents;
        }
      }
      const em = (c as any).enc_annonceurs?.email;
      if (em) {
        if ((c as any).enc_annonceurs?.lang === "en") {
          if (val) await envoyer(em, "Your Encarto ad is approved", gab("Ad approved", P(`Your ad "${E(c.titre)}" is approved.`) + P((c as any).enc_annonceurs.credit_cents >= 100 ? "It is running now." : "Add credit to start running it."), ["Open my dashboard", PAGE + "en/compte/"]));
          else await envoyer(em, "Your Encarto ad was not approved", gab("Ad not approved", P(`Your ad "${E(c.titre)}" was not approved.`) + P(`Reason: ${E(motif)}`) + P("You can edit it and submit it again from your dashboard."), ["Open my dashboard", PAGE + "en/compte/"]));
        } else if (val) await envoyer(em, "Votre annonce Encarto est validée", gab("Annonce validée", P(`Votre annonce « ${E(c.titre)} » est validée.`) + P((c as any).enc_annonceurs.credit_cents >= PRIX.cpc ? "Elle est diffusée dès maintenant." : "Ajoutez du crédit pour lancer sa diffusion."), ["Ouvrir mon espace", PAGE + "compte/"]));
        else await envoyer(em, "Votre annonce Encarto n'a pas été acceptée", gab("Annonce non acceptée", P(`Votre annonce « ${E(c.titre)} » n'a pas été acceptée.`) + P(`Raison : ${E(motif)}`) + P("Vous pouvez la modifier et la renvoyer depuis votre espace."), ["Ouvrir mon espace", PAGE + "compte/"]));
      }
    }
    return back;
  }
  const depuis = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const [{ data: camps }, { data: st }, { data: dem }, { data: ans }, { data: pay }, { data: v7 }, { data: v1 }, { data: eds }, { data: rets }] = await Promise.all([
    sb.from("enc_campagnes").select("*").order("id", { ascending: false }),
    sb.from("enc_stats").select("*").gte("day", depuis),
    sb.from("enc_demandes").select("*").order("id", { ascending: false }).limit(20),
    sb.from("enc_annonceurs").select("*").order("id", { ascending: false }),
    sb.from("enc_paiements").select("*").order("id", { ascending: false }).limit(20),
    sb.rpc("enc_visites", { p_depuis: new Date(Date.now() - 7 * 864e5).toISOString() }),
    sb.rpc("enc_visites", { p_depuis: new Date(today() + "T00:00:00+01:00").toISOString() }),
    sb.from("enc_sites").select("*,enc_annonceurs(email)").order("id", { ascending: false }),
    sb.from("enc_retraits").select("*").order("id", { ascending: false }).limit(30),
  ]);
  const vis = (l: any, k: string) => (l || []).find((x: any) => x.site === k)?.visiteurs || 0;
  const tot: Record<number, { v: number; c: number }> = {}; const parSite: Record<string, { v: number; c: number; g: number }> = {}; const parJour: Record<string, { v: number; c: number }> = {};
  for (const s of st || []) {
    (tot[s.cid] ||= { v: 0, c: 0 }); tot[s.cid].v += s.vues; tot[s.cid].c += s.clics;
    (parSite[s.host] ||= { v: 0, c: 0, g: 0 }); parSite[s.host].v += s.vues; parSite[s.host].c += s.clics; parSite[s.host].g += s.gains_cents || 0;
    (parJour[s.day] ||= { v: 0, c: 0 }); parJour[s.day].v += s.vues; parJour[s.day].c += s.clics;
  }
  const taux = (o?: { v: number; c: number }) => o && o.v ? (100 * o.c / o.v).toFixed(1) + " %" : "-";
  const mes = MES_SITES.map(([h, nom, k]) => { const o = parSite[h]; return `<tr><td><b>${E(nom)}</b><br><small>${E(h)}</small></td><td>${vis(v1, k)}</td><td>${vis(v7, k)}</td><td>${o?.v || 0}</td><td>${o?.c || 0}</td><td>${taux(o)}</td><td>${eur(o?.g || 0)}</td></tr>`; }).join("");
  const L = (q: string, txt: string) => `<a href="?a=admin&k=${k}&${q}">${txt}</a>`;
  const STS: Record<string, string> = { actif: "Actif", attente: "À valider", refuse: "Refusé" };
  const edl = (eds || []).map((x: any) => { const o = parSite[x.domaine]; return `<tr><td><b>${E(x.domaine)}</b><br><small>${E(x.enc_annonceurs?.email || "")} · ${E(THEMES[x.theme]?.nom || x.theme)} · ${E(LANGS[x.lang] || x.lang)}</small></td><td>${E(STS[x.statut] || x.statut)}</td><td>${o?.v || 0}</td><td>${o?.c || 0}</td><td>${eur(o?.g || 0)}</td><td>${x.statut === "attente" ? L("valider_site=" + x.id, "✅ Valider") + " " + L("refuser_site=" + x.id, "❌ Refuser") : x.statut === "actif" ? L("refuser_site=" + x.id, "Retirer") + " " + L("fraude_site=" + x.id, "🚫 Fraude (annule 30 j)") : L("valider_site=" + x.id, "Accepter")}</td></tr>`; }).join("");
  const rl = (rets || []).map((r) => `<tr><td>${E(String(r.created_at).slice(0, 10))}</td><td>${E(r.email)}<br><small>PayPal : ${E(r.paypal)}</small></td><td>${eur(r.cents)}</td><td>${r.statut === "demande" ? L("paye=" + r.id, "Marquer payé") : r.statut === "paye" ? "Payé le " + E(String(r.paye_le).slice(0, 10)) : E(r.statut)}</td></tr>`).join("");
  const attente = (camps || []).filter((c) => c.statut === "attente").map((c) => `<div class="att">${c.image ? `<img src="${E(c.image)}" alt="">` : ""}<p><b>${E(c.titre)}</b><br>${E(c.texte)}<br><small>${E(c.annonceur)} · ${c.modele === "cpm" ? "CPM " + eur(c.cpc_cents || 200) + " les 1000" : "CPC " + eur(c.cpc_cents || 20) + " le clic"} · bouton « ${E(c.cta)} » · <a href="${E(c.lien)}" target="_blank" rel="noopener">${E(c.lien)}</a> · ${(c.themes || []).length || (c.sites || []).includes("*") ? "thèmes : " + E((c.themes || []).join(", ") || "tous") : "sites : " + E((c.sites || []).join(", "))} · langue : ${E(LANGS[c.lang] || c.lang)}</small></p><p>${L("valider=" + c.id, "✅ Valider")} &nbsp; ${L("refuser=" + c.id, "❌ Refuser")}</p></div>`).join("") || "<p>Rien à valider.</p>";
  const ST: Record<string, string> = { active: "Active", attente: "À valider", pause: "En pause", refusee: "Refusée" };
  const rows = (camps || []).map((c) => `<tr><td><b>${E(c.titre)}</b><br><small>${E(c.annonceur)}</small></td><td>${c.actif ? E(ST[c.statut] || c.statut) : "Coupée"}</td><td>${tot[c.id]?.v || 0}</td><td>${tot[c.id]?.c || 0}</td><td>${taux(tot[c.id])}</td><td>${c.annonceur_id ? eur(c.depense_cents) : "-"}</td><td>${L("toggle=" + c.id, c.actif ? "Couper" : "Rallumer")}</td></tr>`).join("");
  const sites = Object.entries(parSite).filter(([h]) => !MES_SITES.some((m) => m[0] === h) && !(eds || []).some((x: any) => x.domaine === h)).sort((a, b) => b[1].v - a[1].v).map(([h, o]) => `<tr><td>${E(h)}</td><td>${o.v}</td><td>${o.c}</td><td>${taux(o)}</td></tr>`).join("");
  const jours = Object.entries(parJour).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14).map(([d, o]) => `<tr><td>${E(d)}</td><td>${o.v}</td><td>${o.c}</td><td>${taux(o)}</td></tr>`).join("");
  const anl = (ans || []).map((a) => `<tr><td>${E(a.email)}</td><td>${E(a.nom || "")}</td><td>${eur(a.credit_cents)}</td><td>${E(String(a.created_at).slice(0, 10))}</td></tr>`).join("");
  const encaisse = (pay || []).filter((p) => !p.rembourse).reduce((s, p) => s + p.cents, 0);
  const pl = (pay || []).map((p) => `<tr><td>${E(String(p.created_at).slice(0, 10))}</td><td>${E(p.email)}</td><td>${eur(p.cents)}${p.rembourse ? " (remboursé)" : ""}</td></tr>`).join("");
  const dems = (dem || []).map((d) => `<li><b>${E(d.nom)}</b> (${E(d.email)}) ${E(d.site)}<br>${E(d.message)}<br><small>${E(String(d.created_at).slice(0, 16).replace("T", " "))}</small></li>`).join("") || "<li>Aucune pour l'instant.</li>";
  const { data: frs } = await sb.from("enc_rejets").select("host,motif,n").gte("day", new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10));
  const fra: Record<string, number> = {}; for (const x of frs || []) fra[x.host + "|" + x.motif] = (fra[x.host + "|" + x.motif] || 0) + x.n;
  const MOT: Record<string, string> = { robot: "Robot ou outil automatique", sans_langue: "Navigateur sans langue", sans_origine: "Sans page d'origine", mauvaise_origine: "Appel depuis un autre site", jeton: "Jeton absent ou faux", trop_vite: "Vue trop rapide (moins d'1 s)", expire: "Jeton expiré", trop_de_vues_reseau: "Trop de vues du même visiteur (réseau)", trop_de_vues_site: "Trop de vues du même visiteur (site)" };
  const frl = Object.entries(fra).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => { const [h, m] = k.split("|"); return `<tr><td>${E(h || "?")}</td><td>${E(m.startsWith("clic_") ? "Clic : " + (MOT[m.slice(5)] || m.slice(5)) : MOT[m] || m)}</td><td>${n}</td></tr>`; }).join("");
  const vide = (n: number) => `<tr><td colspan=${n}>Pas encore de données.</td></tr>`;
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Encarto : tableau de bord</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:0;background:#EEF3F7;color:#10253F}main{max-width:900px;margin:auto;padding:16px}h1{font-size:22px}h2{font-size:17px;margin-top:28px}.t{overflow-x:auto;background:#fff;border-radius:12px;border:1px solid #D5DEE7}table{border-collapse:collapse;width:100%}td,th{padding:8px 10px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}th{font-size:13px;color:#4A5B70}small{color:#4A5B70}a{color:#10253F;font-weight:600}ul{background:#fff;border-radius:12px;padding:12px 28px;border:1px solid #D5DEE7}.att{background:#fff;border:2px solid #FFB703;border-radius:12px;padding:12px 14px;margin:0 0 10px}.att img{max-width:220px;border-radius:8px;display:block;margin:0 0 8px}.k{display:flex;gap:10px;flex-wrap:wrap}.k div{background:#fff;border:1px solid #D5DEE7;border-radius:12px;padding:10px 14px}.k b{font-size:20px;display:block}</style></head><body><main>
<h1>Encarto : tableau de bord</h1>
<div class="k"><div><b>${(ans || []).length}</b>annonceurs</div><div><b>${eur(encaisse)}</b>encaissés (20 derniers paiements)</div><div><b>${(camps || []).filter((c) => c.statut === "attente").length}</b>annonces à valider</div><div><b>${(eds || []).filter((x: any) => x.statut === "attente").length}</b>sites à valider</div><div><b>${(rets || []).filter((r) => r.statut === "demande").length}</b>retraits à payer</div></div>
<h2>Mes sites</h2><div class="t"><table><tr><th>Site</th><th>Visiteurs aujourd'hui</th><th>Visiteurs 7 jours</th><th>Affichages encart (30 j)</th><th>Clics</th><th>Taux</th><th>Gagné (30 j)</th></tr>${mes}</table></div>
<h2 id="attente">Annonces à valider</h2>${attente}
<h2 id="sites">Sites des éditeurs</h2><div class="t"><table><tr><th>Site</th><th>État</th><th>Affichages (30 j)</th><th>Clics</th><th>Généré (30 j)</th><th></th></tr>${edl || vide(6)}</table></div>
<h2 id="fraude">Anti-fraude : refusés (7 jours)</h2><div class="t"><table><tr><th>Site</th><th>Motif</th><th>Nombre</th></tr>${frl || vide(3)}</table></div>
<h2 id="retraits">Retraits des éditeurs</h2><div class="t"><table><tr><th>Date</th><th>Éditeur</th><th>Montant</th><th></th></tr>${rl || vide(4)}</table></div>
<h2>Annonces (30 derniers jours)</h2><div class="t"><table><tr><th>Annonce</th><th>État</th><th>Vues</th><th>Clics</th><th>Taux</th><th>Dépensé</th><th></th></tr>${rows}</table></div>
<h2>Annonceurs</h2><div class="t"><table><tr><th>E-mail</th><th>Nom</th><th>Crédit</th><th>Inscrit le</th></tr>${anl || vide(4)}</table></div>
<h2>Paiements</h2><div class="t"><table><tr><th>Date</th><th>E-mail</th><th>Montant</th></tr>${pl || vide(3)}</table></div>
<h2>Autres sites</h2><div class="t"><table><tr><th>Site</th><th>Vues</th><th>Clics</th><th>Taux</th></tr>${sites || vide(4)}</table></div>
<h2>Par jour</h2><div class="t"><table><tr><th>Jour</th><th>Vues</th><th>Clics</th><th>Taux</th></tr>${jours || vide(4)}</table></div>
<h2>Messages reçus</h2><ul>${dems}</ul></main></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);
  const a = url.searchParams.get("a") || "";
  const ua = req.headers.get("user-agent") || "";
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  try {
    if (a === "serve") {
      const host = hostOf(url.searchParams.get("h")) || hostOf(req.headers.get("origin"));
      if (!(await autorise(host))) return json([]);
      await sitesEditeurs(); const max = NB[host] ?? 3;
      const f = url.searchParams.get("f") || ""; if (f && !(FORMATS.includes(f) && FMT[host]?.[f as "fl" | "pe"])) return json([]);
      if (!f && max <= 0) return json([]);
      const n = f ? 1 : Math.min(max, 3, Math.max(1, Number(url.searchParams.get("n")) || 1));
      const l = await serve(host, n, langDe(url.searchParams.get("l")) || "fr", f);
      const vis = (await sha("encv|" + ip + "|" + ua)).slice(0, 24);
      return json(await Promise.all(l.map(async (c: any) => ({ id: c.id, titre: c.titre, texte: c.texte, image: c.image, cta: c.cta, label: c.lang === "en" ? "Sponsored" : c.label, t: await jeton(c.id, host, vis, f) }))));
    }
    if (a === "fmt") { // formats en plus activés par le site (lu par e.js, mis en cache 5 min)
      const host = hostOf(url.searchParams.get("h"));
      await sitesEditeurs(); const x = (await autorise(host)) ? { ...(FMT[host] || { fl: false, pe: false, pf: 0, man: false, fh: false }), nb: NB[host] ?? 3 } : { fl: false, pe: false, pf: 0, man: false, fh: false, nb: 0 };
      return new Response(JSON.stringify(x), { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "public, max-age=300" } });
    }
    if (a === "v" || a === "c") {
      const id = Number(url.searchParams.get("id")); const host = hostOf(url.searchParams.get("h"));
      const { data: c } = await sb.from("enc_campagnes").select("id,lien,annonceur_id,modele,cpc_cents,gratuit").eq("id", id).maybeSingle();
      let compte = !!c && (await autorise(host)) && url.searchParams.get("moi") !== "1";
      if (compte) { // contrôles anti-fraude
        const vis = (await sha("encv|" + ip + "|" + ua)).slice(0, 24);
        let motif = a === "v" ? navigateur(req, host, ua) : (!ua || BOT.test(ua) ? "robot" : "");
        if (!motif) motif = await jetonOk(url.searchParams.get("t") || "", c.id, host, vis, a === "v" ? FRAUDE.vueMin : 300, a === "v" ? FRAUDE.vueMax : FRAUDE.clicMax);
        if (!motif && a === "v") {
          const hip = (await sha("encip|" + ip)).slice(0, 24);
          const nj = (await sb.rpc("enc_ipj_inc", { p_k: "i|" + hip })).data || 0, ns = (await sb.rpc("enc_ipj_inc", { p_k: "h|" + host + "|" + hip })).data || 0;
          if (nj > FRAUDE.ipJour) motif = "trop_de_vues_reseau"; else if (ns > FRAUDE.ipSite) motif = "trop_de_vues_site";
        }
        if (motif) { compte = false; await rejet(host, (a === "c" ? "clic_" : "") + motif); }
      }
      if (compte) {
        // un même visiteur n'est compté (et facturé) qu'une fois par jour et par annonce
        const iph = (await sha("enci|" + ip + "|" + ua)).slice(0, 32);
        const { error } = await sb.from(a === "v" ? "enc_vus" : "enc_clics").insert({ cid: c.id, iph, day: today() });
        if (!error) {
          await sb.rpc("enc_hit", { p_cid: c.id, p_host: host, p_kind: a });
          const fois = a === "v" && FORMATS.includes(String(url.searchParams.get("t") || "").split(".")[2]) ? 2 : 1; // flottant et plein écran : l'affichage compte double
          for (let k = 0; k < fois; k++) {
          const payant = c.annonceur_id && !c.gratuit && ((a === "c" && c.modele !== "cpm") || (a === "v" && c.modele === "cpm" && (await sb.rpc("enc_vue_cpm", { p_cid: c.id })).data === true));
          if (a === "v" && c.gratuit) await gainMaison(c.id, host); // éditeurs : 1 centime brut en moyenne tous les 100 affichages (0,05 € net les 1000) ; mes sites : 0,05 € les 1000 affichés pour info, sans paiement
          if (payant) {
            const cents = COUT(c);
            const { data: ok } = await sb.rpc("enc_debit", { p_cid: c.id, p_cents: cents });
            if (ok) {
              await sb.rpc("enc_gain", { p_cid: c.id, p_host: host, p_cents: cents });
              const { data: ao } = await sb.from("enc_annonceurs").select("credit_offert_cents").eq("id", c.annonceur_id).maybeSingle();
              const offert = Math.min(cents, ao?.credit_offert_cents || 0);
              if (offert > 0) await sb.from("enc_annonceurs").update({ credit_offert_cents: (ao!.credit_offert_cents || 0) - offert }).eq("id", c.annonceur_id);
              if (cents - offert > 0) await commissions(c.annonceur_id, host, cents - offert); // pas de commission de parrainage sur le crédit offert
            }
          }
          }
        }
      }
      if (a === "v") return new Response(null, { status: 204, headers: CORS });
      if (!c) return new Response(null, { status: 302, headers: { Location: PAGE } });
      const dest = new URL(c.lien);
      if (c.lien.startsWith(PAGE) && host) { // pub Encarto : on glisse le lien de parrainage du propriétaire du site
        let pid: number | null = null;
        if (HOSTS.includes(host)) pid = (await sb.from("enc_annonceurs").select("id").eq("email", ALERTE).maybeSingle()).data?.id ?? null;
        else pid = (await sb.from("enc_sites").select("compte_id").eq("domaine", host).eq("statut", "actif").maybeSingle()).data?.compte_id ?? null;
        if (pid) { const { data: pa } = await sb.from("enc_annonceurs").select("*").eq("id", pid).maybeSingle(); const code = pa ? await codeParrain(pa) : ""; if (code) dest.searchParams.set("p", code); }
      }
      dest.searchParams.set("utm_source", "encarto"); dest.searchParams.set("utm_medium", host || "inconnu");
      return new Response(null, { status: 302, headers: { Location: dest.toString(), "Cache-Control": "no-store" } });
    }
    if (a === "reseau") { // chiffres publics du réseau pour la page d'accueil
      const { count } = await sb.from("enc_sites").select("id", { count: "exact", head: true }).eq("statut", "actif");
      const depuis = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const { data: st } = await sb.from("enc_stats").select("vues").gte("day", depuis);
      return new Response(JSON.stringify({ sites: MES_SITES.length + (count || 0), vues30: (st || []).reduce((t, x) => t + (x.vues || 0), 0), langues: 2 }), { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
    }
    if (a === "ping" && req.method === "POST") return await ping(url.searchParams.get("k") || "", await req.text());
    if (a === "demande" && req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      const nom = t(b.nom, 120), email = t(b.email, 160), site = t(b.site, 200), message = t(b.message, 2000);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message) return json({ ok: false, err: "champs" }, 400);
      const { count } = await sb.from("enc_demandes").select("id", { count: "exact", head: true }).eq("ip", ip).gte("created_at", new Date(Date.now() - 864e5).toISOString());
      if ((count || 0) >= 3) return json({ ok: false, err: "limite" }, 429);
      await sb.from("enc_demandes").insert({ nom, email, site, message, ip });
      await envoyer(ALERTE, "Encarto : nouveau message", gab("Nouveau message", P(`<b>${E(nom)}</b> (${E(email)})`) + P(`Site : ${E(site)}`) + P(E(message).replace(/\n/g, "<br>"))));
      return json({ ok: true });
    }
    if (a === "admin") return await admin(url);
    if (req.method === "POST") { const b = await req.json().catch(() => ({})); return await annonceurs(req, a, b, ip); }
    return json({ ok: true, service: "encarto" });
  } catch (e) {
    console.log("encarto", String(e).slice(0, 300));
    return json({ ok: false }, 500);
  }
});
