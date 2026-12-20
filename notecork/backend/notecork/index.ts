// NoteCork : murs de post-it en ligne, gratuits et sans compte (19 déc 2026, demande de Jeremy).
// Tout passe par cette fonction (tables nc_* sans accès public). Un mur a un id public (lien de partage)
// et un jeton admin secret (lien de gestion). Chaque post-it a une clé secrète gardée par son auteur pour le modifier.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const SITE = "https://notecork.com";
const ORIGINS = ["https://jeremstyke.github.io", "https://notecork.com", "https://www.notecork.com", "http://localhost:8797"];
const FROM = "NoteCork <notecork@cvlibre.com>"; // 19 déc 2026 : domaine cvlibre.com déjà validé chez Resend, en attendant notecork.com
const MOI = "juryjeremy@gmail.com";
const BUCKET = "nc-media";
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const MAX_MURS_JOUR = 20, MAX_NOTES_HEURE = 120, MAX_NOTES_MUR = 400, MAX_COM_HEURE = 200;
const LGS = ["fr", "en", "es", "de", "it", "pt"]; // 19 déc 2026 : langues du site
const lg = (x: unknown, d = "en") => (typeof x === "string" && LGS.includes(x) ? x : d);
const dirLg = (l: string) => (l === "en" ? "" : "/" + l);
const TYPES: Record<string, number> = { image: 10, video: 30, fichier: 15 }; // Mo max

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST,OPTIONS", "Vary": "Origin" };
}
const court = (s: unknown, n: number) => String(s ?? "").replace(/\r\n?/g, "\n").trim().slice(0, n);
const ligne = (s: unknown, n: number) => String(s ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const num = (v: unknown, min: number, max: number, def: number) => { const x = Number(v); return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : def; };
function jeton(n: number) {
  const a = "abcdefghijkmnpqrstuvwxyz23456789", b = new Uint8Array(n); crypto.getRandomValues(b);
  return [...b].map((x) => a[x % a.length]).join("");
}
async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function ipHash(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  return (await sha("nc|" + ip + "|" + new Date().toISOString().slice(0, 10))).slice(0, 24);
}
async function compte(table: string, ip: string, depuis: number) {
  const { count } = await sb.from(table).select("id", { count: "exact", head: true }).eq("ip_hash", ip).gte("created_at", new Date(Date.now() - depuis).toISOString());
  return count || 0;
}
async function touche(id: string) { await sb.from("nc_walls").update({ updated_at: new Date().toISOString() }).eq("id", id); }
async function mur(id: unknown) {
  if (typeof id !== "string" || !/^[a-z0-9]{6,12}$/.test(id)) return null;
  const { data } = await sb.from("nc_walls").select("*").eq("id", id).maybeSingle();
  return data;
}
const estAdmin = (w: { admin: string }, k: unknown) => typeof k === "string" && k.length > 10 && k === w.admin;

// Comptes facultatifs (19 déc 2026) : connexion par code à 6 chiffres reçu par e-mail, pour retrouver ses murs partout.
async function sess(t: unknown) {
  if (typeof t !== "string" || t.length < 30) return null;
  const { data } = await sb.from("nc_sessions").select("email").eq("h", await sha("s|" + t)).maybeSingle();
  return data?.email as string | undefined || null;
}
async function listeMurs(email: string) {
  const { data: ls } = await sb.from("nc_liens").select("wall_id,admin,vu").eq("email", email).order("vu", { ascending: false }).limit(200);
  if (!ls?.length) return [];
  const { data: ws } = await sb.from("nc_walls").select("id,titre,admin").in("id", ls.map((l) => l.wall_id));
  const W = new Map((ws || []).map((w) => [w.id, w]));
  return ls.filter((l) => W.has(l.wall_id)).map((l) => { const w = W.get(l.wall_id)!; return { id: w.id, titre: w.titre, admin: l.admin ? w.admin : "", vu: new Date(l.vu).getTime() }; });
}
const TC: Record<string, { suj: string; h: string; p: string; pied: string }> = {
  fr: { suj: "Votre code NoteCork : %s", h: "Votre code de connexion", p: "Tapez ce code sur NoteCork pour retrouver tous vos livres d'or. Il marche pendant 10 minutes.", pied: "Vous n'avez rien demandé ? Ignorez cet e-mail, personne ne pourra se connecter sans ce code." },
  en: { suj: "Your NoteCork code: %s", h: "Your sign-in code", p: "Type this code on NoteCork to find all your guestbooks. It works for 10 minutes.", pied: "Didn't ask for this? Just ignore this email: nobody can sign in without this code." },
  es: { suj: "Tu código NoteCork: %s", h: "Tu código de acceso", p: "Escribe este código en NoteCork para encontrar todos tus libros de firmas. Sirve durante 10 minutos.", pied: "¿No lo has pedido? Ignora este correo: nadie puede entrar sin este código." },
  de: { suj: "Dein NoteCork-Code: %s", h: "Dein Anmeldecode", p: "Gib diesen Code bei NoteCork ein, um alle deine Gästebücher zu finden. Er gilt 10 Minuten.", pied: "Nicht angefordert? Ignoriere diese E-Mail: Ohne diesen Code kann sich niemand anmelden." },
  it: { suj: "Il tuo codice NoteCork: %s", h: "Il tuo codice di accesso", p: "Inserisci questo codice su NoteCork per ritrovare tutti i tuoi guestbook. Vale 10 minuti.", pied: "Non l'hai chiesto? Ignora questa email: nessuno può accedere senza questo codice." },
  pt: { suj: "Seu código NoteCork: %s", h: "Seu código de acesso", p: "Digite este código no NoteCork para encontrar todos os seus livros de mensagens. Ele vale por 10 minutos.", pied: "Não pediu? Ignore este e-mail: ninguém consegue entrar sem este código." },
};
// 20 déc 2026 (Jeremy) : e-mails au style mariage (ivoire, cadre doré, vert eucalyptus)
const CADRE = (corps: string, pied: string) => `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f3eee6;padding:30px 12px"><div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto">
<p style="margin:0 0 18px;text-align:center;font:normal 30px Georgia,serif;color:#22332c">NoteCork</p>
<div style="background:#ffffff;padding:8px;border:1px solid #e3d9c8"><div style="border:1px solid #b08c50;padding:30px 24px">${corps}</div></div>
<p style="font-size:12px;color:#6c7a73;margin:18px 4px 0;line-height:1.5;text-align:center">${pied}</p></div></body></html>`;
function mailCode(code: string, lang: string) {
  const L = TC[lang] || TC.en;
  return [L.suj.replace("%s", code), CADRE(`<h1 style="font:normal 28px/1.2 Georgia,'Times New Roman',serif;color:#22332c;margin:0 0 10px;text-align:center">${L.h}</h1>
<p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#4c5b54;text-align:center">${L.p}</p>
<p style="margin:0 auto;text-align:center;font:normal 38px/1 Georgia,serif;letter-spacing:12px;color:#22332c;background:#fbf8f4;border:1px solid #e3d9c8;padding:18px 0 18px 12px">${code}</p>`, L.pied)];
}

// Notifications (19 déc 2026) : sur Android et ordinateur, on peut être prévenu des nouveaux post-it et commentaires d'un mur.
let VAPID: { publicKey: string; privateKey: string } | null = null;
async function vapid() {
  if (VAPID) return VAPID;
  const { data } = await sb.from("tm_cfg").select("v").eq("k", "nc_vapid").maybeSingle();
  VAPID = data?.v ? JSON.parse(data.v) : null;
  if (VAPID) webpush.setVapidDetails("mailto:" + MOI, VAPID.publicKey, VAPID.privateKey);
  return VAPID;
}
const TN: Record<string, { note: string; com: string; media: string }> = {
  fr: { note: "Nouveau post-it", com: "Nouveau commentaire", media: "📎 Photo, vidéo ou fichier" },
  en: { note: "New sticky note", com: "New comment", media: "📎 Photo, video or file" },
  es: { note: "Nueva nota", com: "Nuevo comentario", media: "📎 Foto, vídeo o archivo" },
  de: { note: "Neue Notiz", com: "Neuer Kommentar", media: "📎 Foto, Video oder Datei" },
  it: { note: "Nuovo post-it", com: "Nuovo commento", media: "📎 Foto, video o file" },
  pt: { note: "Novo post-it", com: "Novo comentário", media: "📎 Foto, vídeo ou arquivo" },
};
async function notifier(w: { id: string; titre: string }, type: "note" | "com", texte: string, sauf: unknown) {
  if (!(await vapid())) return;
  const pause = new Date(Date.now() - 120000).toISOString(); // au plus une notification toutes les 2 minutes par mur et par appareil
  const { data: ls } = await sb.from("nc_push").select("endpoint,sub,lang,dernier").eq("wall_id", w.id).or(`dernier.is.null,dernier.lt.${pause}`).limit(500);
  for (const p of ls || []) {
    if (typeof sauf === "string" && p.endpoint === sauf) continue;
    const L = TN[p.lang] || TN.en;
    const corps = (L[type] + (p.lang === "fr" ? " : " : ": ") + (texte || L.media)).slice(0, 140);
    const url = SITE + dirLg(lg(p.lang)) + "/board/#" + w.id;
    try {
      await webpush.sendNotification(p.sub, JSON.stringify({ titre: w.titre, corps, url, tag: w.id }), { TTL: 86400 });
      await sb.from("nc_push").update({ dernier: new Date().toISOString() }).eq("endpoint", p.endpoint).eq("wall_id", w.id);
    } catch (e) {
      const c = (e as { statusCode?: number }).statusCode;
      if (c === 404 || c === 410) await sb.from("nc_push").delete().eq("endpoint", p.endpoint);
    }
  }
}
const enFond = (p: Promise<unknown>) => { const q = p.catch((e) => console.log("notif", String(e))); try { (globalThis as any).EdgeRuntime?.waitUntil(q); } catch { /* rien */ } };

let KEY = "";
async function cleResend() {
  if (KEY) return KEY;
  const { data } = await sb.from("tm_cfg").select("v").eq("k", "resend_cvlibre").maybeSingle(); KEY = data?.v || "";
  return KEY;
}
async function mail(to: string, subject: string, html: string) {
  const k = await cleResend(); if (!k) return false;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + k, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [to], subject, html }) });
  return r.ok;
}
const T: Record<string, { suj: string; h: string; p1: string; p2: string; b1: string; pied: string }> = {
  fr: { suj: "Votre livre d'or NoteCork : « %s »", h: "Votre livre d'or est prêt", p1: "Le lien à partager avec vos invités (ou le QR code à imprimer depuis le livre d'or) :", p2: "Votre lien privé de gestion (valider, fermer, supprimer). Ne le partagez pas :", b1: "Ouvrir mon livre d'or", pied: "Vous recevez cet e-mail car vous avez créé un livre d'or sur NoteCork. Aucun autre e-mail ne vous sera envoyé." },
  en: { suj: "Your NoteCork guestbook: “%s”", h: "Your guestbook is ready", p1: "The link to share with your guests (or print the QR code from the guestbook):", p2: "Your private admin link (approve, close, delete). Do not share it:", b1: "Open my guestbook", pied: "You get this email because you created a guestbook on NoteCork. We will not send you anything else." },
  es: { suj: "Tu libro de firmas NoteCork: «%s»", h: "Tu libro de firmas está listo", p1: "El enlace para compartir con tus invitados (o imprime el código QR desde el libro):", p2: "Tu enlace privado de gestión (validar, cerrar, borrar). No lo compartas:", b1: "Abrir mi libro de firmas", pied: "Recibes este correo porque creaste un libro de firmas en NoteCork. No te enviaremos nada más." },
  de: { suj: "Euer NoteCork-Gästebuch: „%s“", h: "Euer Gästebuch ist bereit", p1: "Der Link für eure Gäste (oder druckt den QR-Code im Gästebuch aus):", p2: "Euer privater Verwaltungslink (freigeben, schließen, löschen). Nicht teilen:", b1: "Gästebuch öffnen", pied: "Ihr erhaltet diese E-Mail, weil ihr ein Gästebuch auf NoteCork erstellt habt. Wir senden euch sonst nichts." },
  it: { suj: "Il vostro guestbook NoteCork: «%s»", h: "Il vostro guestbook è pronto", p1: "Il link da condividere con gli invitati (o stampate il codice QR dal guestbook):", p2: "Il vostro link privato di gestione (approvare, chiudere, eliminare). Non condividetelo:", b1: "Apri il guestbook", pied: "Ricevete questa email perché avete creato un guestbook su NoteCork. Non vi invieremo altro." },
  pt: { suj: "Seu livro de mensagens NoteCork: «%s»", h: "Seu livro de mensagens está pronto", p1: "O link para compartilhar com os convidados (ou imprima o QR code no livro):", p2: "Seu link privado de gestão (aprovar, fechar, apagar). Não compartilhe:", b1: "Abrir meu livro de mensagens", pied: "Você recebe este e-mail porque criou um livro de mensagens no NoteCork. Não enviaremos mais nada." },
};
async function mailLiens(w: { id: string; admin: string; titre: string; lang: string }, to: string) {
  const L = T[w.lang] || T.en, base = SITE + dirLg(lg(w.lang)) + "/board/#";
  const pub = base + w.id, adm = base + w.id + "." + w.admin;
  const html = CADRE(`<h1 style="font:normal 28px/1.2 Georgia,'Times New Roman',serif;color:#22332c;margin:0 0 4px;text-align:center">${L.h}</h1>
<p style="margin:0 0 22px;font:italic 19px Georgia,serif;color:#b08c50;text-align:center">${esc(w.titre)}</p>
<p style="margin:0 0 6px;font-size:14px;color:#4c5b54">${L.p1}</p><p style="margin:0 0 18px;font-size:14px;word-break:break-all"><a href="${pub}" style="color:#22332c">${pub}</a></p>
<p style="margin:0 0 6px;font-size:14px;color:#4c5b54">${L.p2}</p><p style="margin:0 0 24px;font-size:14px;word-break:break-all"><a href="${adm}" style="color:#22332c">${adm}</a></p>
<p style="margin:0;text-align:center"><a href="${adm}" style="display:inline-block;background:#22332c;color:#fff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:6px">${L.b1}</a></p>`, L.pied);
  return await mail(to, L.suj.replace("%s", w.titre), html);
}

const LIMITE_GRATUIT = 50; // 20 déc 2026 : messages visibles en gratuit
const pub = (w: Record<string, unknown>, admin: boolean) => ({ id: w.id, titre: w.titre, mode: w.mode, cols: w.cols, moder: w.moder, ferme: w.ferme, anon: w.anon, lang: w.lang, maj: w.updated_at, premium: !!w.premium, modele: w.modele || "", admin });
const noteOut = (n: Record<string, unknown>, anon: boolean) => ({ id: n.id, t: n.t, a: anon ? "" : n.a, c: n.c, col: n.col, x: n.x, y: n.y, r: n.r, media: n.media, ok: n.ok, re: n.re, at: n.created_at });

/* 19 déc 2026 (Jeremy) : NoteCork Premium, 4,99 € par mur, payé par lien Stripe (client_reference_id = id du mur).
   Stripe prévient ici (webhook signé, secret dans tm_cfg 'nc_stripe_whsec') et le mur passe en Premium. */
async function hmacHex(cle: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(cle), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(msg)))].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function stripeWebhook(req: Request) {
  const brut = await req.text(), sig = req.headers.get("stripe-signature") || "";
  const t = /t=(\d+)/.exec(sig)?.[1], v1s = [...sig.matchAll(/v1=([0-9a-f]+)/g)].map((m) => m[1]);
  const { data } = await sb.from("tm_cfg").select("v").eq("k", "nc_stripe_whsec").maybeSingle();
  if (!t || !data?.v || Math.abs(Date.now() / 1000 - +t) > 600) return new Response("sig", { status: 400 });
  const attendu = await hmacHex(data.v, t + "." + brut);
  if (!v1s.includes(attendu)) return new Response("sig", { status: 400 });
  const ev = JSON.parse(brut), o = ev?.data?.object || {};
  if ((ev.type === "checkout.session.completed" && o.payment_status === "paid") || ev.type === "checkout.session.async_payment_succeeded") {
    const id = String(o.client_reference_id || "");
    if (o.metadata?.site === "notecork" && /^[a-z0-9]{6,12}$/.test(id)) {
      const { data: w } = await sb.from("nc_walls").update({ premium: true, premium_at: new Date().toISOString(), premium_session: String(o.id || "").slice(0, 80) }).eq("id", id).select("id,titre").maybeSingle();
      await mail(MOI, "NoteCork : 1 vente Premium 🎉", `<p>Mur ${esc(id)} (${esc(String(w?.titre || "introuvable"))}) passé en Premium.</p><p>Montant : ${(+o.amount_total || 0) / 100} ${esc(String(o.currency || "").toUpperCase())}</p>`);
    }
  }
  return new Response("ok");
}

/* 19 déc 2026 (Jeremy) : une appli (PWA) par mur. La page du mur pointe vers ce manifeste :
   l'icône porte le nom du mur et ouvre directement ce mur (avec le lien de gestion si c'est l'organisateur). */
// icône par type de mur (assets/icons/m/<id>-192.png) et nom court qui tient sous l'icône
const ICO_EN: Record<string, string> = { guestbook: "livredor", birthday: "anniv", baby: "bebe", farewell: "depart", tribute: "hommage", christening: "bapteme", hen: "evjf", teacher: "maitresse", memories: "souvenirs", holiday: "vacances", wedding: "mariage", shopping: "courses", meals: "repas", gifts: "cadeaux", retro: "reunion", trip: "sortie", blank: "vide" };
const ICO_OK = new Set(["livredor", "anniv", "bebe", "depart", "hommage", "bapteme", "evjf", "maitresse", "souvenirs", "vacances", "mariage", "courses", "repas", "cadeaux", "brain", "reunion", "sortie", "vide"]);
const iconeMur = (m: string) => { const k = ICO_EN[m] || m; return ICO_OK.has(k) ? k : ""; };
function nomCourt(t: string) {
  t = t.replace(/[!?.…]+/g, "").replace(/\s+/g, " ").trim(); if (t.length <= 13) return t;
  const w = t.split(" "), caps = w.slice(1).filter((x) => /^[A-ZÀ-Ý]/.test(x));
  if (caps.length) { const s = caps.join(caps.length === 2 ? " & " : " "); if (s.length <= 12) return s; if (caps[0].length <= 12) return caps[0]; }
  const stop = /^(de|du|des|la|le|les|mon|ma|mes|notre|nos|pour|et|à|a|au|aux|un|une|the|of|for|my|our|and|el|los|las|der|die|das|il|lo|o|os|as)$/i;
  let r = ""; for (const x of w.filter((x) => !stop.test(x) && !/^[dlj][’']/i.test(x)).reverse()) { const n = r ? x + " " + r : x; if (n.length > 12) break; r = n; } // les derniers mots sont souvent les plus parlants
  r = r || t.slice(0, 12); return r.charAt(0).toUpperCase() + r.slice(1);
}
async function manifeste(req: Request, u: URL) {
  const h = String(u.searchParams.get("manifest") || ""), [id, adm] = h.split(".");
  const w = await mur(id); const l = lg(u.searchParams.get("lang"));
  if (!w) return new Response("{}", { status: 404, headers: { ...cors(req), "Content-Type": "application/manifest+json" } });
  const ok = estAdmin(w, adm), base = SITE + dirLg(l) + "/board/";
  const titre = String(w.titre || "NoteCork"), ic = iconeMur(String(w.modele || ""));
  const m = {
    id: "/board/?w=" + w.id, name: titre + " | NoteCork", short_name: nomCourt(titre),
    description: "NoteCork", lang: l, start_url: base + "?m=" + w.id + (ok ? "." + adm : "") + "&src=pwa_mur", scope: base,
    display: "standalone", background_color: "#2f5d50", theme_color: "#2f5d50",
    icons: ic ? [{ src: SITE + "/assets/icons/m/" + ic + "-192.png", sizes: "192x192", type: "image/png" }, { src: SITE + "/assets/icons/m/" + ic + "-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }]
      : [{ src: SITE + "/assets/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { src: SITE + "/assets/icons/icon-512.png", sizes: "512x512", type: "image/png" }, { src: SITE + "/assets/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
  return new Response(JSON.stringify(m), { headers: { ...cors(req), "Access-Control-Allow-Origin": "*", "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
}

Deno.serve(async (req) => {
  if (req.method === "POST" && new URL(req.url).searchParams.get("stripe") === "1") return await stripeWebhook(req);
  { const u = new URL(req.url); if (req.method === "GET" && u.searchParams.get("manifest")) return await manifeste(req, u); }
  const h = { ...cors(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
  let b: Record<string, any> = {};
  try { b = await req.json(); } catch { return out({ err: "json" }, 400); }
  const ip = await ipHash(req);
  try {
    switch (b.action) {
      case "creer": {
        if ((await compte("nc_walls", ip, 864e5)) >= MAX_MURS_JOUR) return out({ err: "trop" }, 429);
        const lang = lg(b.lang, "fr");
        const cols = (Array.isArray(b.cols) ? b.cols : []).slice(0, 6).map((c: unknown) => ligne(c, 40)).filter(Boolean);
        const w = { id: jeton(8), admin: jeton(24), titre: ligne(b.titre, 80) || (lang === "en" ? "My board" : "Mon mur"), modele: ligne(b.modele, 20), mode: ["cols", "liste"].includes(b.mode) ? b.mode : "libre", cols: cols.length ? cols : ["1", "2", "3"], lang, ip_hash: ip, email: null as string | null };
        const em = ligne(b.email, 200).toLowerCase();
        if (em && EMAIL.test(em)) w.email = em;
        const { error } = await sb.from("nc_walls").insert(w);
        if (error) return out({ err: "db" }, 500);
        const em2 = await sess(b.session);
        if (em2) await sb.from("nc_liens").upsert({ email: em2, wall_id: w.id, admin: true });
        let envoye = false; if (w.email) envoye = await mailLiens(w, w.email);
        return out({ id: w.id, admin: w.admin, envoye });
      }
      case "lire": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        const adm = estAdmin(w, b.admin);
        if (b.maj && b.maj === w.updated_at && !b.force) return out({ same: true });
        if (!b.maj) await sb.from("nc_walls").update({ vues: (w.vues || 0) + 1 }).eq("id", w.id);
        let q = sb.from("nc_notes").select("*").eq("wall_id", w.id).lt("signal", 3).order("id");
        if (!adm) q = q.eq("ok", true);
        let { data: notes } = await q;
        // 20 déc 2026 (Jeremy) : en gratuit, seuls les 50 premiers messages validés sont visibles ; les suivants sont gardés mais cachés
        let caches = 0;
        if (!w.premium && notes) { let k = 0; notes = notes.filter((n) => { if (!n.ok) return true; k++; if (k > LIMITE_GRATUIT) { caches++; return false; } return true; }); }
        const { data: coms } = await sb.from("nc_comments").select("id,note_id,a,t,created_at").eq("wall_id", w.id).order("id");
        return out({ caches, mur: pub(w, adm), notes: (notes || []).map((n) => noteOut(n, w.anon)), coms: (coms || []).map((c) => ({ id: c.id, n: c.note_id, a: w.anon ? "" : c.a, t: c.t })) });
      }
      case "upload": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        if (w.ferme && !estAdmin(w, b.admin)) return out({ err: "ferme" }, 403);
        const type = TYPES[b.type] ? b.type : "fichier", taille = num(b.taille, 0, 1e9, 0);
        if ((type === "video" || /\.(mp4|mov|m4v|webm|avi|mkv|3gp)$/i.test(ligne(b.nom, 120))) && !w.premium) return out({ err: "premium" }, 402); // vidéos : Premium seulement
        if (taille > TYPES[type] * 1048576) return out({ err: "lourd", max: TYPES[type] }, 413);
        const ext = (ligne(b.nom, 120).split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6) || "bin";
        const path = `${w.id}/${jeton(16)}.${ext}`;
        const { data, error } = await sb.storage.from(BUCKET).createSignedUploadUrl(path);
        if (error || !data) return out({ err: "stockage" }, 500);
        const url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
        return out({ signed: data.signedUrl, token: data.token, path, url });
      }
      case "ajouter": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        const adm = estAdmin(w, b.admin);
        if (w.ferme && !adm) return out({ err: "ferme" }, 403);
        if ((await compte("nc_notes", ip, 36e5)) >= MAX_NOTES_HEURE) return out({ err: "trop" }, 429);
        const { count } = await sb.from("nc_notes").select("id", { count: "exact", head: true }).eq("wall_id", w.id);
        if ((count || 0) >= MAX_NOTES_MUR) return out({ err: "plein" }, 403);
        let media = null;
        if (b.media && typeof b.media.path === "string" && b.media.path.startsWith(w.id + "/")) {
          const type = TYPES[b.media.type] ? b.media.type : "fichier";
          if (type === "video" && !w.premium) return out({ err: "premium" }, 402);
          media = { type, url: sb.storage.from(BUCKET).getPublicUrl(b.media.path).data.publicUrl, nom: ligne(b.media.nom, 120), taille: num(b.media.taille, 0, 1e9, 0) };
          if (type === "image" && typeof b.media.mini === "string" && b.media.mini.startsWith(w.id + "/")) (media as Record<string, unknown>).mini = sb.storage.from(BUCKET).getPublicUrl(b.media.mini).data.publicUrl; // 19 déc 2026 : miniature
          if (type === "image" && Array.isArray(b.media.autres)) { // 19 déc 2026 : plusieurs photos par post-it (10 max)
            const pu = (x: unknown) => typeof x === "string" && x.startsWith(w.id + "/") ? sb.storage.from(BUCKET).getPublicUrl(x).data.publicUrl : null;
            const au = b.media.autres.slice(0, 9).map((x: Record<string, unknown>) => ({ url: pu(x?.path), mini: pu(x?.mini) })).filter((x: { url: string | null }) => x.url).map((x: { url: string; mini: string | null }) => x.mini ? x : { url: x.url });
            if (au.length) (media as Record<string, unknown>).autres = au;
          }
        }
        const t = court(b.t, 1000);
        if (!t && !media) return out({ err: "vide" }, 400);
        const n = { wall_id: w.id, cle: jeton(16), t, a: ligne(b.a, 40), c: num(b.c, 0, 9, 0) | 0, col: num(b.col, 0, 5, 0) | 0, x: num(b.x, 0, 0.95, 0.1), y: num(b.y, 0, 0.98, 0.1), r: num(b.r, -4, 4, 0) | 0, media, ok: adm || !w.moder, ip_hash: ip };
        const { data, error } = await sb.from("nc_notes").insert(n).select("id").single();
        if (error) return out({ err: "db" }, 500);
        await touche(w.id);
        if (n.ok) enFond(notifier(w, "note", ligne(t, 100), b.moi));
        return out({ id: data.id, cle: n.cle, ok: n.ok, cache: !w.premium && (count || 0) >= LIMITE_GRATUIT });
      }
      case "bouger": case "modifier": case "suppr": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        const { data: n } = await sb.from("nc_notes").select("id,cle,wall_id").eq("id", num(b.note, 0, 1e12, 0)).eq("wall_id", w.id).maybeSingle();
        if (!n) return out({ err: "introuvable" }, 404);
        const adm = estAdmin(w, b.admin), auteur = typeof b.cle === "string" && b.cle === n.cle;
        if (b.action === "bouger") {
          if (w.ferme && !adm) return out({ err: "ferme" }, 403);
          await sb.from("nc_notes").update({ x: num(b.x, 0, 0.95, 0.1), y: num(b.y, 0, 0.98, 0.1), col: num(b.col, 0, 5, 0) | 0 }).eq("id", n.id);
        } else if (!adm && !auteur && !(w.mode === "liste" && !w.ferme)) return out({ err: "interdit" }, 403); // liste de courses : tout le monde peut retirer un article
        else if (b.action === "modifier") await sb.from("nc_notes").update({ t: court(b.t, 1000) }).eq("id", n.id);
        else {
          const { data: m } = await sb.from("nc_notes").select("media").eq("id", n.id).maybeSingle();
          const u = [m?.media?.url, m?.media?.mini, ...((Array.isArray(m?.media?.autres) ? m.media.autres : []).flatMap((x: Record<string, unknown>) => [x?.url, x?.mini]))].filter(Boolean).map((x) => String(x).split("/" + BUCKET + "/")[1]).filter(Boolean);
          if (u.length) await sb.storage.from(BUCKET).remove(u);
          await sb.from("nc_notes").delete().eq("id", n.id);
        }
        await touche(w.id);
        return out({ ok: true });
      }
      case "reagir": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        const k = ["l", "h", "r"].includes(b.k) ? b.k : null; if (!k) return out({ err: "k" }, 400);
        const { data: n } = await sb.from("nc_notes").select("id,re").eq("id", num(b.note, 0, 1e12, 0)).eq("wall_id", w.id).maybeSingle();
        if (!n) return out({ err: "introuvable" }, 404);
        const re = { l: 0, h: 0, r: 0, ...(n.re || {}) }; re[k] = Math.max(0, (re[k] || 0) + (b.d > 0 ? 1 : -1));
        await sb.from("nc_notes").update({ re }).eq("id", n.id); await touche(w.id);
        return out({ re });
      }
      case "commenter": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        if (w.ferme && !estAdmin(w, b.admin)) return out({ err: "ferme" }, 403);
        if ((await compte("nc_comments", ip, 36e5)) >= MAX_COM_HEURE) return out({ err: "trop" }, 429);
        const t = court(b.t, 500); if (!t) return out({ err: "vide" }, 400);
        const { data: n } = await sb.from("nc_notes").select("id").eq("id", num(b.note, 0, 1e12, 0)).eq("wall_id", w.id).maybeSingle();
        if (!n) return out({ err: "introuvable" }, 404);
        await sb.from("nc_comments").insert({ note_id: n.id, wall_id: w.id, a: ligne(b.a, 40), t, ip_hash: ip });
        await touche(w.id);
        enFond(notifier(w, "com", ligne(t, 100), b.moi));
        return out({ ok: true });
      }
      case "signaler": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        const { data: n } = await sb.from("nc_notes").select("id,signal,t,media").eq("id", num(b.note, 0, 1e12, 0)).eq("wall_id", w.id).maybeSingle();
        if (!n) return out({ err: "introuvable" }, 404);
        await sb.from("nc_notes").update({ signal: (n.signal || 0) + 1 }).eq("id", n.id); await touche(w.id);
        if (!n.signal) await mail(MOI, "NoteCork : post-it signalé", `<p>Mur ${esc(w.id)} (${esc(w.titre)}), post-it ${n.id} :</p><p>${esc(n.t)}</p><p>${n.media ? esc(String(n.media.url)) : ""}</p><p>Masqué automatiquement à 3 signalements.</p>`);
        return out({ ok: true });
      }
      case "reglages": {
        const w = await mur(b.id); if (!w || !estAdmin(w, b.admin)) return out({ err: "interdit" }, 403);
        const s = b.set || {}, up: Record<string, unknown> = { updated_at: new Date().toISOString() };
        for (const k of ["moder", "ferme", "anon"]) if (typeof s[k] === "boolean") up[k] = s[k];
        if (typeof s.titre === "string") up.titre = ligne(s.titre, 80) || w.titre;
        if (["cols", "libre", "liste"].includes(s.mode)) up.mode = s.mode;
        if (Array.isArray(s.cols)) { const c = s.cols.slice(0, 6).map((x: unknown) => ligne(x, 40)).filter(Boolean); if (c.length) up.cols = c; }
        await sb.from("nc_walls").update(up).eq("id", w.id);
        return out({ ok: true });
      }
      case "valider": {
        const w = await mur(b.id); if (!w || !estAdmin(w, b.admin)) return out({ err: "interdit" }, 403);
        const id = num(b.note, 0, 1e12, 0);
        if (b.ok) await sb.from("nc_notes").update({ ok: true }).eq("id", id).eq("wall_id", w.id);
        else await sb.from("nc_notes").delete().eq("id", id).eq("wall_id", w.id);
        await touche(w.id);
        return out({ ok: true });
      }
      case "envoyer_lien": {
        const w = await mur(b.id); if (!w || !estAdmin(w, b.admin)) return out({ err: "interdit" }, 403);
        const em = ligne(b.email, 200).toLowerCase(); if (!EMAIL.test(em)) return out({ err: "email" }, 400);
        await sb.from("nc_walls").update({ email: em }).eq("id", w.id);
        return out({ envoye: await mailLiens(w, em) });
      }
      case "supprimer_mur": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        if (!estAdmin(w, b.admin)) return out({ err: "interdit" }, 403);
        const { data: f } = await sb.storage.from(BUCKET).list(w.id, { limit: 1000 });
        if (f?.length) await sb.storage.from(BUCKET).remove(f.map((x) => `${w.id}/${x.name}`));
        await sb.from("nc_walls").delete().eq("id", w.id);
        return out({ ok: true });
      }
      case "code_envoyer": {
        const em = ligne(b.email, 200).toLowerCase(); if (!EMAIL.test(em)) return out({ err: "email" }, 400);
        const h1 = new Date(Date.now() - 36e5).toISOString();
        const { count: ci } = await sb.from("nc_code_log").select("id", { count: "exact", head: true }).eq("ip_hash", ip).gte("created_at", h1);
        const { count: ce } = await sb.from("nc_code_log").select("id", { count: "exact", head: true }).eq("email", em).gte("created_at", h1);
        if ((ci || 0) >= 10 || (ce || 0) >= 5) return out({ err: "trop" }, 429);
        const b2 = new Uint32Array(1); crypto.getRandomValues(b2); const code = String(100000 + (b2[0] % 900000));
        await sb.from("nc_codes").upsert({ email: em, h: await sha("c|" + em + "|" + code), exp: new Date(Date.now() + 6e5).toISOString(), essais: 0, created_at: new Date().toISOString() });
        await sb.from("nc_code_log").insert({ email: em, ip_hash: ip });
        const [suj, html] = mailCode(code, lg(b.lang, "fr"));
        return out({ envoye: await mail(em, suj, html) });
      }
      case "code_verifier": {
        const em = ligne(b.email, 200).toLowerCase(), code = String(b.code ?? "").replace(/\D/g, "");
        const { data: c } = await sb.from("nc_codes").select("*").eq("email", em).maybeSingle();
        if (!c || new Date(c.exp).getTime() < Date.now() || c.essais >= 5) return out({ err: "expire" }, 400);
        if (c.h !== await sha("c|" + em + "|" + code)) { await sb.from("nc_codes").update({ essais: c.essais + 1 }).eq("email", em); return out({ err: "code" }, 400); }
        await sb.from("nc_codes").delete().eq("email", em);
        await sb.from("nc_users").upsert({ email: em, lang: lg(b.lang, "fr") }, { onConflict: "email", ignoreDuplicates: true });
        const t = jeton(40);
        await sb.from("nc_sessions").insert({ h: await sha("s|" + t), email: em });
        return out({ session: t, email: em });
      }
      case "mes_murs": {
        const em = await sess(b.session); if (!em) return out({ err: "session" }, 401);
        const loc = (Array.isArray(b.murs) ? b.murs : []).slice(0, 100).filter((m: any) => m && typeof m.id === "string" && /^[a-z0-9]{6,12}$/.test(m.id));
        if (loc.length) {
          const { data: ws } = await sb.from("nc_walls").select("id,admin").in("id", loc.map((m: any) => m.id));
          const { data: ex } = await sb.from("nc_liens").select("wall_id,admin").eq("email", em).in("wall_id", loc.map((m: any) => m.id));
          const A = new Map((ex || []).map((l) => [l.wall_id, l.admin])), W = new Map((ws || []).map((w) => [w.id, w]));
          const up = loc.filter((m: any) => W.has(m.id)).map((m: any) => ({ email: em, wall_id: m.id, admin: !!A.get(m.id) || estAdmin(W.get(m.id)!, m.admin), vu: new Date(num(m.vu, 0, 9e15, Date.now()) || Date.now()).toISOString() }));
          if (up.length) await sb.from("nc_liens").upsert(up);
        }
        return out({ email: em, murs: await listeMurs(em) });
      }
      case "retirer": {
        const em = await sess(b.session); if (!em) return out({ err: "session" }, 401);
        await sb.from("nc_liens").delete().eq("email", em).eq("wall_id", ligne(b.id, 12));
        return out({ ok: true });
      }
      case "deconnexion": {
        if (typeof b.session === "string") await sb.from("nc_sessions").delete().eq("h", await sha("s|" + b.session));
        return out({ ok: true });
      }
      case "supprimer_compte": {
        const em = await sess(b.session); if (!em) return out({ err: "session" }, 401);
        await sb.from("nc_users").delete().eq("email", em);
        await sb.from("nc_codes").delete().eq("email", em);
        await sb.from("nc_code_log").delete().eq("email", em);
        return out({ ok: true });
      }
      case "push_cle": return out({ cle: (await vapid())?.publicKey || "" });
      case "push_abonner": {
        const w = await mur(b.id); if (!w) return out({ err: "introuvable" }, 404);
        const sub = b.sub || {};
        if (typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 800 || !sub.keys?.p256dh || !sub.keys?.auth) return out({ err: "sub" }, 400);
        const { count } = await sb.from("nc_push").select("endpoint", { count: "exact", head: true }).eq("endpoint", sub.endpoint);
        if ((count || 0) >= 200) return out({ err: "trop" }, 429);
        await sb.from("nc_push").upsert({ endpoint: sub.endpoint, wall_id: w.id, sub: { endpoint: sub.endpoint, keys: { p256dh: ligne(sub.keys.p256dh, 200), auth: ligne(sub.keys.auth, 100) } }, lang: lg(b.lang) });
        return out({ ok: true });
      }
      case "push_desabonner": {
        if (typeof b.endpoint === "string") { let q = sb.from("nc_push").delete().eq("endpoint", b.endpoint); if (typeof b.id === "string") q = q.eq("wall_id", b.id); await q; }
        return out({ ok: true });
      }
      default: return out({ err: "action" }, 400);
    }
  } catch (e) {
    console.log("erreur", String(e));
    return out({ err: "serveur" }, 500);
  }
});
