// Vide ta tête (29 déc 2026) : messagerie façon WhatsApp. Conversations à deux, groupes, canaux, invitation par lien,
// recherche par pseudo, photos, vocaux, fichiers, réactions, réponses, accusés de lecture, temps réel et notifications.
// L'IA répond quand on la mentionne (@IA). Fonction séparée du serveur principal "vtt" ; mêmes sessions (vtt_sessions).
// Temps réel : on n'envoie sur les canaux publics de Supabase Realtime qu'un signal (« il y a du nouveau », « X écrit »),
// jamais le contenu des messages ; l'appli va ensuite chercher les messages ici, avec sa session.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const URL_SB = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const sb = createClient(URL_SB, SRK);
const AI = "https://vtt-ai-production.up.railway.app/";
const ORIG = /^https:\/\/(jdjweb\.app|videtatete\.fr|www\.videtatete\.fr)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const RX_IA = /(^|\s)@(ia|oyla|vide ?ta ?t[eê]te)\b/i;
const KINDS = ["texte", "photo", "vocal", "fichier"];
const cfg: Record<string, string> = {};
async function conf(k: string) { if (!cfg[k]) { const { data } = await sb.from("tm_cfg").select("v").eq("k", k).single(); cfg[k] = data?.v || ""; } return cfg[k]; }
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function rnd(n: number, abc = "abcdefghijkmnpqrstuvwxyz23456789") { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((x) => abc[x % abc.length]).join(""); }
async function qui(t: string) {
  if (!t || t.length < 40) return null;
  const { data } = await sb.from("vtt_sessions").select("user_id, vtt_users(id,email,pseudo,plan,avatar,trouvable,canal_perso,statut,bio,vu_at,handle,tel,annonces_ok)").eq("token_hash", await sha(t)).maybeSingle();
  const u = (data as any)?.vtt_users || null;
  if (u && !u.canal_perso) { u.canal_perso = rnd(16); await sb.from("vtt_users").update({ canal_perso: u.canal_perso }).eq("id", u.id); }
  if (u && (!u.vu_at || Date.now() - new Date(u.vu_at).getTime() > 60000)) sb.from("vtt_users").update({ vu_at: new Date().toISOString() }).eq("id", u.id).then(() => {});
  return u;
}
function nomDe(u: any) { return (u?.pseudo || (/@videtatete\.invalid$/.test(u?.email || "") ? "" : (u?.email || "").split("@")[0]) || "Quelqu'un").slice(0, 30); }
const RX_H = /^[a-z0-9_]{4,30}$/;
const RESERVES = ["admin", "support", "videtatete", "vide_ta_tete", "jdjweb", "officiel", "aide", "help", "moderation", "anthropic", "claude"];
function normH(h: any) { return String(h || "").trim().replace(/^@/, "").toLowerCase(); }
async function hLibre(h: string, sauf: { user?: string; salon?: string }) {
  if (!RX_H.test(h) || RESERVES.includes(h)) return "handle";
  const [{ data: a }, { data: c }] = await Promise.all([sb.from("vtt_users").select("id").eq("handle", h).maybeSingle(), sb.from("vtt_salons").select("id").eq("handle", h).maybeSingle()]);
  if ((a && a.id !== sauf.user) || (c && c.id !== sauf.salon)) return "pris";
  return "";
}
async function entrerLie(lie: string, u: any) {
  if (await membre(lie, u.id)) return;
  const { data: l } = await sb.from("vtt_salons").select("id,type").eq("id", lie).maybeSingle(); if (!l) return;
  const { data: der } = await sb.from("vtt_mess").select("id").eq("salon_id", l.id).order("id", { ascending: false }).limit(1);
  await sb.from("vtt_membres").insert({ salon_id: l.id, user_id: u.id, role: "membre", lu_id: l.type === "canal" ? 0 : (der?.[0]?.id || 0) });
  if (l.type !== "canal") { await sb.from("vtt_mess").insert({ salon_id: l.id, user_id: null, ia: true, texte: "👋 " + nomDe(u) + " a rejoint la conversation." }); signal(l.id, "nouveau"); }
}
async function membre(salon: string, uid: string) { const { data } = await sb.from("vtt_membres").select("role,lu_id").eq("salon_id", salon).eq("user_id", uid).maybeSingle(); return data; }

// signal temps réel (sans contenu) : au salon, et à chaque membre pour rafraîchir sa liste
async function signal(salon: string, event: string, payload: any = {}) {
  try {
    const { data: mb } = await sb.from("vtt_membres").select("vtt_users(canal_perso)").eq("salon_id", salon);
    const messages = [{ topic: "vtt-" + salon, event, payload: { ...payload, salon } }];
    for (const m of mb || []) { const c = (m as any).vtt_users?.canal_perso; if (c) messages.push({ topic: "vtt-u-" + c, event: "liste", payload: { salon } }); }
    await fetch(URL_SB + "/realtime/v1/api/broadcast", { method: "POST", headers: { apikey: SRK, Authorization: "Bearer " + SRK, "Content-Type": "application/json" }, body: JSON.stringify({ messages }) });
  } catch { /* le signal est un bonus : l'appli vérifie aussi toute seule */ }
}
// notification sur les téléphones des autres membres (appli installée)
let vapidOk = false;
async function pousser(salon: string, auteurId: string | null, titre: string, corps: string) {
  try {
    if (!vapidOk) { webpush.setVapidDetails("mailto:contact@jdjweb.app", await conf("vtt_vapid_pub"), await conf("vtt_vapid_priv")); vapidOk = true; }
    const { data: mb } = await sb.from("vtt_membres").select("user_id").eq("salon_id", salon);
    const ids = (mb || []).map((x: any) => x.user_id).filter((x: string) => x !== auteurId);
    if (!ids.length) return;
    const { data: bl } = auteurId ? await sb.from("vtt_blocages").select("user_id").eq("bloque_id", auteurId).in("user_id", ids) : { data: [] };
    const bloquent = new Set((bl || []).map((x: any) => x.user_id));
    const { data: subs } = await sb.from("vtt_push").select("endpoint,sub,user_id").in("user_id", ids.filter((x: string) => !bloquent.has(x)));
    await Promise.all((subs || []).map(async (s: any) => {
      try { await webpush.sendNotification(s.sub, JSON.stringify({ titre, corps: corps.slice(0, 140), salon }), { TTL: 3600 }); }
      catch (e: any) { if (e?.statusCode === 404 || e?.statusCode === 410) await sb.from("vtt_push").delete().eq("endpoint", s.endpoint); }
    }));
  } catch { /* rien */ }
}
// ---------- modération automatique : l'IA vérifie chaque message, les messages limites partent chez l'admin (Telegram) ----------
const MODO = `Tu es le système de modération de la messagerie « Oyla ». On te donne UN message (texte et/ou image) envoyé par un utilisateur.
Dis s'il doit être vu par l'administrateur. Signale seulement ce qui est vraiment limite ou interdit :
- mineurs : tout contenu sexuel ou sexualisé impliquant des mineurs, ou adulte qui cherche à isoler ou séduire un enfant (gravité 3, toujours)
- sexuel : pornographie, nudité explicite, propositions sexuelles insistantes ou non désirées
- violence : menaces, appel à la violence, violence graphique, images choquantes (blessés, morts)
- guerre_terrorisme : apologie ou propagande de guerre ou de terrorisme, recrutement, images de combat choquantes
- haine : insultes racistes, homophobes, sexistes, harcèlement ciblé
- danger : incitation au suicide ou à l'automutilation, détresse grave (pour qu'un humain puisse aider)
- illegal : vente de drogue ou d'armes, arnaque, phishing, fraude, piratage
Ne signale PAS : discussions normales, actualité racontée sans apologie, humour léger, gros mots entre amis, débats.
Réponds uniquement avec un JSON sur une ligne : {"ok":true} ou {"ok":false,"cat":"<catégorie>","gravite":1|2|3,"raison":"<10 mots max>"}`;
// les alertes arrivent dans la conversation « Modération » de l'admin, dans l'appli (lui seul en est membre)
async function alerteAdmin(texte: string) {
  try {
    const salon = await conf("vtt_modo_salon"); if (!salon) return;
    await sb.from("vtt_mess").insert({ salon_id: salon, user_id: null, ia: true, texte: texte.slice(0, 3900) });
    await sb.from("vtt_salons").update({ last_at: new Date().toISOString() }).eq("id", salon);
    signal(salon, "nouveau");
    pousser(salon, null, "🛡️ Modération", texte.split("\n")[0] + " " + (texte.split("\n")[1] || ""));
  } catch { /* rien */ }
}
async function moderer(id: number, salon: any, u: any, kind: string, texte: string, url: string | null) {
  try {
    if (salon.id === await conf("vtt_modo_salon")) return;
    if (kind === "vocal" || kind === "fichier") { if (!texte || texte.length < 3) return; }
    if (kind === "texte" && texte.replace(/\s/g, "").length < 3) return;
    let fichier: any = null;
    if (kind === "photo" && url) {
      const r = await fetch(url); const t = r.headers.get("content-type") || "image/jpeg";
      if (r.ok && /^image\/(jpeg|png|webp|gif)/.test(t)) { const b = new Uint8Array(await r.arrayBuffer()); if (b.length < 5e6) { let bin = ""; for (let i = 0; i < b.length; i += 32768) bin += String.fromCharCode(...b.subarray(i, i + 32768)); fichier = { media_type: t.split(";")[0], data: btoa(bin) }; } }
    }
    const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({ system: MODO, web: false, max_tokens: 500, fichier, messages: [{ role: "user", content: (kind === "photo" ? "[Image jointe] " : kind === "fichier" ? "[Fichier] " : "") + "Message : " + (texte || "(pas de texte)") }] }), signal: AbortSignal.timeout(60000) });
    const j = await r.json();
    if (j.usage) sb.rpc("vtt_cout", { p_user: u.id, p_in: j.usage.input_tokens || 0, p_out: j.usage.output_tokens || 0 }).then(() => {});
    const m = String(j.text || "").match(/\{[^}]*\}/); if (!m) return;
    const v = JSON.parse(m[0]); if (v.ok !== false) return;
    const cat = String(v.cat || "autre").slice(0, 30), g = Math.max(1, Math.min(3, Number(v.gravite) || 1));
    await sb.from("vtt_signalements").insert({ par: null, mess_id: id, salon_id: salon.id, motif: "IA : " + cat + " (gravité " + g + ") " + String(v.raison || "").slice(0, 120) });
    alerteAdmin((g === 3 ? "🚨🚨 URGENT" : g === 2 ? "🚨" : "⚠️") + " **Message limite**\n**Catégorie :** " + cat + " (gravité " + g + "/3)\n**Raison :** " + String(v.raison || "") +
      "\n**De :** " + nomDe(u) + (u.handle ? " (@" + u.handle + ")" : "") + " · id " + u.id + "\n**Conversation :** " + (salon.type === "duo" ? "privée à deux" : salon.type + " « " + (salon.nom || "") + " »") + " · " + salon.id + "\n**Message n°" + id + " :** " + (texte || "") + (url ? "\n" + url : ""));
  } catch (e) { console.error("modo", String(e)); }
}
function voirSondage(m: any, uid: string) {
  const v = m.v || {}, n = (m.o || []).map(() => 0); let votants = 0;
  for (const k of Object.keys(v)) { const c = v[k] || []; if (c.length) votants++; for (const i of c) if (n[i] != null) n[i]++; }
  return { q: m.q, o: m.o, multi: !!m.multi, n, votants, moi: v[uid] || [], ferme: !!m.ferme, par: m.par === uid };
}
const CATS = ["famille", "amis", "sport", "jeux", "travail", "asso", "parents", "coloc", "voisins", "autre"];
function voirListe(m: any, uid: string) {
  return { titre: m.titre, mode: m.mode, ferme: !!m.ferme, par: m.par === uid, items: (m.items || []).map((x: any) => ({ t: x.t, cap: x.cap || 1, ok: !!x.ok, pris: (x.pris || []).map((p: any) => p.n), moi: (x.pris || []).some((p: any) => p.u === uid) })) };
}
function voirPresence(m: any, uid: string) {
  const r = m.r || {}, L: any = { oui: [], peut: [], non: [] };
  for (const k of Object.keys(r)) if (L[r[k].r]) L[r[k].r].push(r[k].n);
  return { titre: m.titre, quand: m.quand || "", oui: L.oui, peut: L.peut, non: L.non, moi: r[uid]?.r || "", ferme: !!m.ferme, par: m.par === uid };
}
function voirMeta(kind: string, meta: any, uid: string) {
  if (!meta) return meta;
  if (kind === "sondage") return voirSondage(meta, uid);
  if (kind === "liste") return voirListe(meta, uid);
  if (kind === "presence") return voirPresence(meta, uid);
  return meta;
}
function normTel(t: string) {
  let d = String(t || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1); else if (d.startsWith("00")) d = d.slice(2); else if (/^0[1-9]\d{8}$/.test(d)) d = "33" + d.slice(1);
  return /^\d{8,15}$/.test(d) ? d : "";
}
function apercu(kind: string, texte: string) { if (["sondage", "liste", "presence", "equipes"].includes(kind)) return texte || "📋"; return kind === "photo" ? "📷 Photo" + (texte ? " : " + texte : "") : kind === "vocal" ? "🎤 Message vocal" : kind === "fichier" ? "📎 " + (texte || "Fichier") : texte; }
async function stocker(dossier: string, b64: string, type: string, ext: string) {
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  if (bin.length > 15 * 1024 * 1024) throw new Error("gros");
  const path = dossier + "/" + new Date().toISOString().slice(0, 7) + "/" + rnd(20) + "." + ext;
  const up = await sb.storage.from("vtt-chat").upload(path, bin, { contentType: type });
  if (up.error) throw up.error;
  return sb.storage.from("vtt-chat").getPublicUrl(path).data.publicUrl;
}

Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "";
  const H = { "Access-Control-Allow-Origin": ORIG.test(o) ? o : "https://jdjweb.app", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin", "Content-Type": "application/json" };
  const R = (j: any, s = 200) => new Response(JSON.stringify(j), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  if (req.method !== "POST") return R({ error: "forbidden" }, 403);
  let b: any; try { b = await req.json(); } catch { return R({ error: "bad" }, 400); }
  if (!ORIG.test(o) && b?.a !== "lien") return R({ error: "forbidden" }, 403);
  const a = String(b.a || ""), ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();

  if (a === "vapid") return R({ cle: await conf("vtt_vapid_pub") });
  if (a === "lien") {
    // aperçu public d'un lien partagé : @nom (personne, groupe, canal) ou code d'invitation
    const h = normH(b.h);
    if (h) {
      const { data: x } = await sb.from("vtt_users").select("pseudo,email,avatar,statut,bio,handle").eq("handle", h).maybeSingle();
      if (x) return R({ type: "user", nom: nomDe(x), avatar: x.avatar, statut: x.statut || "", bio: x.bio || "", handle: x.handle });
      const { data: s } = await sb.from("vtt_salons").select("id,nom,type,description,avatar,handle,created_by").eq("handle", h).maybeSingle();
      if (!s) return R({ error: "absent" }, 404);
      const { count } = await sb.from("vtt_membres").select("user_id", { count: "exact", head: true }).eq("salon_id", s.id);
      return R({ type: s.type, nom: s.nom, avatar: s.avatar, description: s.description || "", membres: count || 0, handle: s.handle });
    }
    const { data: s } = await sb.from("vtt_salons").select("id,nom,type,description,avatar,created_by").eq("invite", String(b.code || "-")).maybeSingle();
    if (!s) return R({ error: "absent" }, 404);
    const { count } = await sb.from("vtt_membres").select("user_id", { count: "exact", head: true }).eq("salon_id", s.id);
    const { data: c } = await sb.from("vtt_users").select("pseudo,email,avatar").eq("id", s.created_by).maybeSingle();
    return R({ type: s.type, nom: s.type === "duo" ? (c ? nomDe(c) : "") : s.nom, avatar: s.type === "duo" ? c?.avatar : (s.avatar || c?.avatar), par: c ? nomDe(c) : "", par_avatar: c?.avatar || null, description: s.description || "", membres: count || 0 });
  }
  if (a === "apercu") {
    const { data: s } = await sb.from("vtt_salons").select("id,nom,type,description,created_by,avatar,invite,public").eq(b.handle ? "handle" : "invite", String(b.handle || b.code || "").replace(/^@/, "").toLowerCase() || "-").maybeSingle();
    if (!s) return R({ error: "absent" }, 404);
    const { count } = await sb.from("vtt_membres").select("user_id", { count: "exact", head: true }).eq("salon_id", s.id);
    const { data: c } = await sb.from("vtt_users").select("pseudo,email,avatar").eq("id", s.created_by).maybeSingle();
    return R({ salon: { nom: s.nom, type: s.type, description: s.description, avatar: s.type === "duo" ? c?.avatar : s.avatar, membres: count || 0, par: c ? nomDe(c) : null, code: b.handle ? s.invite : undefined } });
  }

  const u = await qui(String(b.t || ""));
  if (!u) return R({ error: "session" }, 401);

  if (a === "profil") return R({ handle: u.handle || "", pseudo: u.pseudo || "", avatar: u.avatar || null, statut: u.statut || "", bio: u.bio || "", trouvable: u.trouvable !== false, tel: u.tel || "", canal: u.canal_perso, id: u.id });
  if (a === "profil_set") {
    const maj: any = {};
    if (b.pseudo != null) { const p = String(b.pseudo).trim().replace(/\s+/g, " ").slice(0, 30); if (p.length < 2) return R({ error: "pseudo" }, 400); maj.pseudo = p; }
    if (b.trouvable != null) maj.trouvable = !!b.trouvable;
    if (b.handle != null) { const h = normH(b.handle); if (h) { const e = await hLibre(h, { user: u.id }); if (e) return R({ error: e }, e === "pris" ? 409 : 400); } maj.handle = h || null; }
    if (b.tel != null) {
      const tl = normTel(b.tel);
      if (String(b.tel).trim() && !tl) return R({ error: "tel" }, 400);
      if (tl) { const { data: x } = await sb.from("vtt_users").select("id").eq("tel", tl).neq("id", u.id).maybeSingle(); if (x) return R({ error: "tel_pris" }, 409); }
      maj.tel = tl || null;
    }
    if (b.statut != null) maj.statut = String(b.statut).trim().slice(0, 80) || null;
    if (b.bio != null) maj.bio = String(b.bio).trim().slice(0, 300) || null;
    if (b.avatar === null) maj.avatar = null;
    if (typeof b.avatar === "string" && b.avatar.length < 1.5e6) { try { maj.avatar = await stocker("avatars", b.avatar, "image/jpeg", "jpg"); } catch { return R({ error: "image" }, 400); } }
    await sb.from("vtt_users").update(maj).eq("id", u.id);
    return R({ ok: true, ...maj });
  }

  if (a === "profil_de") {
    const id = String(b.user || "");
    const { data: x } = await sb.from("vtt_users").select("id,pseudo,email,avatar,statut,bio,vu_at,trouvable,handle").eq("id", id).maybeSingle();
    if (!x) return R({ error: "absent" }, 404);
    // visible si on partage une conversation, ou si la personne est trouvable
    let ok = x.trouvable !== false || x.id === u.id;
    if (!ok) { const { data: mes } = await sb.from("vtt_membres").select("salon_id").eq("user_id", u.id); const ids = (mes || []).map((m: any) => m.salon_id); if (ids.length) { const { data: c } = await sb.from("vtt_membres").select("salon_id").eq("user_id", id).in("salon_id", ids).limit(1); ok = !!c?.length; } }
    if (!ok) return R({ error: "absent" }, 404);
    return R({ id: x.id, handle: x.handle || "", nom: nomDe(x), avatar: x.avatar, statut: x.statut || "", bio: x.bio || "", vu: x.vu_at, moi: x.id === u.id });
  }
  if (a === "chercher") {
    const brut = String(b.q || "").trim().slice(0, 120);
    const estMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(brut), tl = !estMail && /^[\d\s+().-]{8,}$/.test(brut) ? normTel(brut) : "";
    if (estMail || tl) {
      const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("ch" + u.id).slice(0, 64), p_ip: "ch" + ip, p_lim: 60, p_iplim: 200 });
      if (ok === -1) return R({ error: "quota" }, 429);
      const qq = sb.from("vtt_users").select("id,pseudo,avatar,statut,handle").not("pseudo", "is", null).neq("id", u.id);
      const { data: x } = await (estMail ? qq.eq("email", brut.toLowerCase()) : qq.eq("tel", tl)).maybeSingle();
      return R({ gens: x ? [{ id: x.id, nom: x.pseudo, avatar: x.avatar, statut: x.statut, handle: x.handle }] : [], publics: [], exact: estMail ? "mail" : "tel" });
    }
    const q = brut.replace(/[%_,()]/g, "").slice(0, 30);
    if (q.length < 2) return R({ gens: [] });
    const { data } = await sb.from("vtt_users").select("id,pseudo,avatar,statut,handle").eq("trouvable", true).not("pseudo", "is", null).or("pseudo.ilike." + q.replace(/^@/, "") + "%,handle.ilike." + q.replace(/^@/, "").toLowerCase() + "%").neq("id", u.id).limit(15);
    const { data: cx } = await sb.from("vtt_salons").select("nom,handle,avatar,description,invite,type,officiel").not("handle", "is", null).or("handle.ilike." + q.replace(/^@/, "").toLowerCase() + "%,nom.ilike.%" + q.replace(/^@/, "") + "%").limit(10);
    return R({ gens: (data || []).map((x: any) => ({ id: x.id, nom: x.pseudo, avatar: x.avatar, statut: x.statut, handle: x.handle })), publics: (cx || []).map((x: any) => ({ nom: x.nom, handle: x.handle, avatar: x.avatar, description: x.description, code: x.invite, type: x.type, officiel: !!x.officiel })) });
  }
  if (a === "duo_avec") {
    let autre = String(b.user || "");
    if (b.h) { const { data: y } = await sb.from("vtt_users").select("id").eq("handle", normH(b.h)).maybeSingle(); autre = y?.id || ""; }
    const { data: x } = autre ? await sb.from("vtt_users").select("id,trouvable").eq("id", autre).maybeSingle() : { data: null };
    if (!x || autre === u.id) return R({ error: "absent" }, 404);
    const { data: bl } = await sb.from("vtt_blocages").select("user_id").eq("user_id", autre).eq("bloque_id", u.id).maybeSingle();
    if (bl) return R({ error: "absent" }, 404);
    const { data: mes } = await sb.from("vtt_membres").select("salon_id,vtt_salons!inner(type)").eq("user_id", u.id).eq("vtt_salons.type", "duo");
    const ids = (mes || []).map((m: any) => m.salon_id);
    if (ids.length) { const { data: com } = await sb.from("vtt_membres").select("salon_id").eq("user_id", autre).in("salon_id", ids).limit(1); if (com?.length) return R({ id: com[0].salon_id }); }
    const id = "s" + rnd(10);
    await sb.from("vtt_salons").insert({ id, nom: "", type: "duo", invite: rnd(8), created_by: u.id });
    await sb.from("vtt_membres").insert([{ salon_id: id, user_id: u.id, role: "admin" }, { salon_id: id, user_id: autre, role: "admin" }]);
    return R({ id });
  }

  if (a === "push_sub") {
    const s = b.sub; if (!s || !s.endpoint || String(s.endpoint).length > 800) return R({ error: "bad" }, 400);
    await sb.from("vtt_push").upsert({ endpoint: s.endpoint, user_id: u.id, sub: s });
    return R({ ok: true });
  }
  if (a === "push_unsub") { await sb.from("vtt_push").delete().eq("endpoint", String(b.endpoint || "")).eq("user_id", u.id); return R({ ok: true }); }

  if (a === "salons") {
    if (!u.annonces_ok) {
      const off = await conf(String(b.lang || "fr").toLowerCase().startsWith("fr") ? "vtt_off_fr" : "vtt_off_en");
      await sb.from("vtt_users").update({ annonces_ok: true }).eq("id", u.id);
      if (off && !(await membre(off, u.id))) await sb.from("vtt_membres").insert({ salon_id: off, user_id: u.id, role: "membre", lu_id: 0 });
    }
    const { data: mes } = await sb.from("vtt_membres").select("salon_id,role,lu_id,vtt_salons(id,nom,type,description,last_at,avatar,officiel,admins_seuls,categorie)").eq("user_id", u.id);
    const ids = (mes || []).map((m: any) => m.salon_id);
    const out: any[] = [];
    if (ids.length) {
      const { data: tous } = await sb.from("vtt_membres").select("salon_id,user_id,lu_id,vtt_users(pseudo,email,avatar)").in("salon_id", ids);
      await Promise.all((mes || []).map(async (m: any) => {
        const s: any = m.vtt_salons; if (!s) return;
        const [{ data: der }, { count: nl }] = await Promise.all([
          sb.from("vtt_mess").select("id,texte,kind,ia,user_id,created_at,supprime,vtt_users(pseudo,email)").eq("salon_id", s.id).order("id", { ascending: false }).limit(1),
          sb.from("vtt_mess").select("id", { count: "exact", head: true }).eq("salon_id", s.id).gt("id", m.lu_id).or("user_id.is.null,user_id.neq." + u.id).eq("supprime", false)]);
        const autres = (tous || []).filter((x: any) => x.salon_id === s.id && x.user_id !== u.id);
        const d: any = der?.[0];
        out.push({ id: s.id, type: s.type, role: m.role, officiel: !!s.officiel, admins_seuls: !!s.admins_seuls, categorie: s.categorie || null, nom: s.type === "duo" ? (autres[0] ? nomDe(autres[0].vtt_users) : (s.nom || "En attente de ton ami")) : s.nom,
          autre: s.type === "duo" ? autres[0]?.user_id || null : null, avatar: s.type === "duo" ? autres[0]?.vtt_users?.avatar || null : s.avatar, description: s.description, membres: autres.length + 1, nonlus: nl || 0, last_at: s.last_at,
          dernier: d ? { texte: d.supprime ? "Message supprimé" : apercu(d.kind, d.texte).slice(0, 120), auteur: d.ia ? "IA" : d.user_id === u.id ? "Toi" : nomDe(d.vtt_users), moi: d.user_id === u.id,
            lu: d.user_id === u.id && autres.length > 0 && autres.every((x: any) => x.lu_id >= d.id) } : null });
      }));
    }
    out.sort((x, y) => (x.last_at < y.last_at ? 1 : -1));
    return R({ salons: out, pseudo: u.pseudo || "", avatar: u.avatar || null, statut: u.statut || "", canal: u.canal_perso, id: u.id });
  }

  if (a === "creer") {
    const type = b.type === "duo" ? "duo" : "groupe";
    const nom = String(b.nom || "").trim().slice(0, 60) || (type === "duo" ? "" : "Mon groupe");
    const categorie = CATS.includes(b.categorie) ? b.categorie : null;
    const { count } = await sb.from("vtt_salons").select("id", { count: "exact", head: true }).eq("created_by", u.id).gte("created_at", new Date(Date.now() - 864e5).toISOString());
    if ((count || 0) >= 30) return R({ error: "quota" }, 429);
    const h = type === "duo" ? "" : normH(b.handle);
    if (h) { const e = await hLibre(h, {}); if (e) return R({ error: e }, e === "pris" ? 409 : 400); }
    const id = "s" + rnd(10), invite = rnd(8);
    let lie: string | null = null;
    if (b.lier && type !== "duo") {
      lie = "s" + rnd(10);
      const autreType = type === "canal" ? "groupe" : "canal";
      await sb.from("vtt_salons").insert({ id: lie, nom: type === "canal" ? nom + " · Discussion" : nom + " · Annonces", type: autreType, description: autreType === "canal" ? "Les annonces de « " + nom + " »." : "On discute des annonces de « " + nom + " ».", invite: rnd(8), created_by: u.id, public: false, lie: id });
      await sb.from("vtt_membres").insert({ salon_id: lie, user_id: u.id, role: "admin" });
    }
    await sb.from("vtt_salons").insert({ id, nom, type, description: String(b.description || "").slice(0, 300) || null, invite, created_by: u.id, handle: h || null, public: !!h, lie, categorie, admins_seuls: type !== "duo" && !!b.admins_seuls });
    await sb.from("vtt_membres").insert({ salon_id: id, user_id: u.id, role: "admin" });
    return R({ id, invite, lie });
  }

  if (a === "rejoindre") {
    const { data: s } = b.h ? await sb.from("vtt_salons").select("id,type,lie,admins_seuls").eq("handle", normH(b.h)).maybeSingle() : await sb.from("vtt_salons").select("id,type,lie,admins_seuls").eq("invite", String(b.code || "")).maybeSingle();
    if (!s) return R({ error: "absent" }, 404);
    if (await membre(s.id, u.id)) return R({ id: s.id });
    if (s.type === "duo") { const { count } = await sb.from("vtt_membres").select("user_id", { count: "exact", head: true }).eq("salon_id", s.id); if ((count || 0) >= 2) return R({ error: "plein" }, 409); }
    const { data: der } = await sb.from("vtt_mess").select("id").eq("salon_id", s.id).order("id", { ascending: false }).limit(1);
    await sb.from("vtt_membres").insert({ salon_id: s.id, user_id: u.id, role: s.type === "duo" ? "admin" : "membre", lu_id: s.type === "canal" ? 0 : (der?.[0]?.id || 0) });
    if (!s.admins_seuls) {
      await sb.from("vtt_mess").insert({ salon_id: s.id, user_id: null, ia: true, texte: "👋 " + nomDe(u) + " a rejoint la conversation." });
      await sb.from("vtt_salons").update({ last_at: new Date().toISOString() }).eq("id", s.id);
      signal(s.id, "nouveau");
    }
    if (s.lie) await entrerLie(s.lie, u);
    return R({ id: s.id });
  }

  // ---------- tirage au sort de cadeaux : chacun reçoit son tirage en message privé ----------
  if (a === "tirage_creer") {
    const nom = String(b.nom || "").trim().slice(0, 60) || "Père Noël secret";
    const budget = String(b.budget || "").trim().slice(0, 30), date = String(b.date || "").trim().slice(0, 40), mot = String(b.mot || "").trim().slice(0, 300);
    let ids: string[] = [...new Set((Array.isArray(b.ids) ? b.ids : []).map((x: any) => String(x)).filter((x: string) => /^[0-9a-f-]{36}$/.test(x) && x !== u.id))].slice(0, 60) as string[];
    if (b.moi !== false) ids = [u.id, ...ids];
    if (ids.length < 3) return R({ error: "trois" }, 400);
    const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("tir" + u.id).slice(0, 64), p_ip: "tir" + ip, p_lim: 20, p_iplim: 60 });
    if (ok === -1) return R({ error: "quota" }, 429);
    const { data: us } = await sb.from("vtt_users").select("id,pseudo,email").in("id", ids);
    if ((us || []).length !== ids.length) return R({ error: "absent" }, 404);
    const nm: Record<string, string> = {}; for (const x of us || []) nm[x.id] = nomDe(x);
    // tirage sans que personne ne se tire lui-même (permutation en un seul cycle)
    const ord = [...ids]; for (let i = ord.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    const cible: Record<string, string> = {}; ord.forEach((x, i) => { cible[x] = ord[(i + 1) % ord.length]; });
    const details = (budget ? "\n💶 Budget : " + budget : "") + (date ? "\n📅 Échange : " + date : "") + (mot ? "\n📝 " + mot : "");
    // le groupe pour en parler
    const gid = "s" + rnd(10);
    await sb.from("vtt_salons").insert({ id: gid, nom: "🎁 " + nom, type: "groupe", description: "Tirage au sort de cadeaux lancé par " + nomDe(u), invite: rnd(8), created_by: u.id });
    await sb.from("vtt_membres").insert(ids.map((x) => ({ salon_id: gid, user_id: x, role: x === u.id ? "admin" : "membre" })));
    await sb.from("vtt_mess").insert({ salon_id: gid, user_id: null, ia: true, texte: "🎁 " + nomDe(u) + " a lancé le tirage au sort « " + nom + " » avec " + ids.length + " personnes : " + ids.map((x) => nm[x]).join(", ") + ".\nChacun a reçu son tirage en message privé. Chut, c'est secret !" + details });
    // le tirage de chacun, dans une conversation privée rien qu'à lui
    for (const x of ids) {
      const pid = "s" + rnd(10);
      await sb.from("vtt_salons").insert({ id: pid, nom: "🎁 Mon tirage : " + nom, type: "groupe", description: "Ton tirage au sort, visible seulement par toi.", invite: rnd(12), created_by: u.id });
      await sb.from("vtt_membres").insert({ salon_id: pid, user_id: x, role: "admin" });
      await sb.from("vtt_mess").insert({ salon_id: pid, user_id: null, ia: true, texte: "🎁 Tirage au sort « " + nom + " »\nTu offres un cadeau à **" + nm[cible[x]] + "** !" + details + "\n\nGarde le secret. Pour en parler avec tout le monde, va dans le groupe « 🎁 " + nom + " »." });
      signal(pid, "nouveau");
      pousser(pid, null, "🎁 Ton tirage est arrivé", "Tirage « " + nom + " » : découvre à qui tu offres un cadeau.");
    }
    signal(gid, "nouveau");
    return R({ id: gid, n: ids.length });
  }

  const salon = String(b.salon || "");
  const moi = salon ? await membre(salon, u.id) : null;
  if (!moi) return R({ error: "membre" }, 403);
  const { data: S } = await sb.from("vtt_salons").select("id,nom,type,description,invite,avatar,epingle,public,handle,lie,officiel,admins_seuls,categorie").eq("id", salon).single();

  if (a === "msgs") {
    const { data: bl } = await sb.from("vtt_blocages").select("bloque_id").eq("user_id", u.id);
    const bloques = new Set((bl || []).map((x: any) => x.bloque_id));
    let q = sb.from("vtt_mess").select("id,texte,kind,url,meta,reponse_a,ia,user_id,created_at,supprime,modifie,vtt_users(pseudo,email,avatar)").eq("salon_id", salon);
    if (Number(b.apres) > 0) q = q.gt("id", Number(b.apres)).order("id").limit(100);
    else if (Number(b.avant) > 0) q = q.lt("id", Number(b.avant)).order("id", { ascending: false }).limit(50);
    else q = q.order("id", { ascending: false }).limit(60);
    const { data } = await q;
    const rows = (data || []).filter((m: any) => !m.user_id || !bloques.has(m.user_id));
    const ids = rows.map((m: any) => m.id), rep = [...new Set(rows.map((m: any) => m.reponse_a).filter(Boolean))];
    const [{ data: re }, { data: cites }] = await Promise.all([
      ids.length ? sb.from("vtt_reactions").select("mess_id,user_id,emoji").in("mess_id", ids) : Promise.resolve({ data: [] }),
      rep.length ? sb.from("vtt_mess").select("id,texte,kind,ia,user_id,supprime,vtt_users(pseudo,email)").in("id", rep) : Promise.resolve({ data: [] })]);
    const L = rows.map((m: any) => {
      const r = (re || []).filter((x: any) => x.mess_id === m.id), c: any = (cites || []).find((x: any) => x.id === m.reponse_a);
      const agg: Record<string, number> = {}; for (const x of r) agg[x.emoji] = (agg[x.emoji] || 0) + 1;
      return { id: m.id, texte: m.supprime ? "" : m.texte, kind: m.supprime ? "texte" : m.kind, url: m.supprime ? null : m.url, meta: m.supprime ? null : voirMeta(m.kind, m.meta, u.id), supprime: m.supprime, modifie: !!m.modifie,
        ia: m.ia && !m.user_id, sys: m.ia && /^👋 /.test(m.texte), moi: m.user_id === u.id, uid: m.user_id, auteur: m.ia ? "IA" : nomDe(m.vtt_users), avatar: m.vtt_users?.avatar || null, at: m.created_at,
        reac: agg, mareac: (r.find((x: any) => x.user_id === u.id) || {}).emoji || null,
        cite: c ? { id: c.id, auteur: c.ia && !c.user_id ? "IA" : nomDe(c.vtt_users), texte: c.supprime ? "Message supprimé" : apercu(c.kind, c.texte).slice(0, 100) } : null };
    });
    if (!(Number(b.apres) > 0)) L.reverse();
    const { data: mb } = await sb.from("vtt_membres").select("user_id,role,lu_id,vtt_users(pseudo,email,avatar,statut,vu_at)").eq("salon_id", salon);
    let ep: any = null;
    if (S.epingle) { const { data: e } = await sb.from("vtt_mess").select("id,texte,kind,supprime").eq("id", S.epingle).maybeSingle(); if (e && !e.supprime) ep = { id: e.id, texte: apercu(e.kind, e.texte).slice(0, 120) }; }
    let lie: any = null;
    if (S.lie) {
      const { data: l } = await sb.from("vtt_salons").select("id,nom,type,avatar").eq("id", S.lie).maybeSingle();
      if (l) {
        const [mb2, { data: d2 }] = await Promise.all([membre(l.id, u.id), sb.from("vtt_mess").select("id,texte,kind,supprime").eq("salon_id", l.id).eq("supprime", false).is("user_id", null).neq("ia", true).order("id", { ascending: false }).limit(1)]);
        let dern: any = null;
        if (l.type === "canal") { const { data: d3 } = await sb.from("vtt_mess").select("id,texte,kind").eq("salon_id", l.id).eq("supprime", false).not("user_id", "is", null).order("id", { ascending: false }).limit(1); if (d3?.[0]) dern = { id: d3[0].id, texte: apercu(d3[0].kind, d3[0].texte).slice(0, 140) }; }
        lie = { id: l.id, nom: l.nom, type: l.type, avatar: l.avatar, membre: !!mb2, dernier: dern };
      }
    }
    return R({ salon: { id: S.id, nom: S.nom, type: S.type, description: S.description, avatar: S.avatar, epingle: ep, public: S.public, handle: S.handle, lie, officiel: !!S.officiel, admins_seuls: !!S.admins_seuls, categorie: S.categorie || null, invite: (S.type !== "canal" || moi.role === "admin") ? S.invite : null, role: moi.role },
      membres: (mb || []).map((x: any) => ({ id: x.user_id, nom: nomDe(x.vtt_users), avatar: x.vtt_users?.avatar || null, statut: x.vtt_users?.statut || "", vu: x.vtt_users?.vu_at || null, role: x.role, lu: x.lu_id, moi: x.user_id === u.id })), msgs: L, plus: !(Number(b.apres) > 0) && (data || []).length >= 50 });
  }

  if (a === "upload") {
    const type = String(b.type || ""), ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "audio/webm": "webm", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/ogg": "ogg", "application/pdf": "pdf" } as any)[type] || (String(b.nom || "").split(".").pop() || "bin").replace(/[^a-z0-9]/gi, "").slice(0, 5) || "bin";
    const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("up" + u.id).slice(0, 64), p_ip: "up" + ip, p_lim: 200, p_iplim: 600 });
    if (ok === -1) return R({ error: "quota" }, 429);
    try { return R({ url: await stocker("s/" + salon, String(b.data || ""), type || "application/octet-stream", ext) }); }
    catch { return R({ error: "upload" }, 400); }
  }

  if (a === "envoyer") {
    const kind = KINDS.includes(b.kind) ? b.kind : "texte";
    const texte = String(b.texte || "").trim().slice(0, 4000);
    const url = kind !== "texte" && /^https:\/\/[a-z0-9.-]+\.supabase\.co\/storage\/v1\/object\/public\/vtt-chat\//.test(String(b.url || "")) ? String(b.url) : null;
    if (kind === "texte" ? !texte : !url) return R({ error: "vide" }, 400);
    if ((S.type === "canal" || S.admins_seuls) && moi.role !== "admin") return R({ error: "canal" }, 403);
    const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("chat" + u.id).slice(0, 64), p_ip: "chat" + ip, p_lim: 1500, p_iplim: 5000 });
    if (ok === -1) return R({ error: "quota" }, 429);
    const meta = b.meta && typeof b.meta === "object" ? { nom: String(b.meta.nom || "").slice(0, 120) || undefined, duree: Number(b.meta.duree) || undefined, taille: Number(b.meta.taille) || undefined, l: Number(b.meta.l) || undefined, h: Number(b.meta.h) || undefined } : null;
    const reponse_a = Number(b.reponse_a) || null;
    const annonce = !!b.annonce && S.type !== "duo" && moi.role === "admin";
    const meta2 = annonce ? { ...(meta || {}), annonce: true } : meta;
    const { data: m } = await sb.from("vtt_mess").insert({ salon_id: salon, user_id: u.id, texte, kind, url, meta: meta2, reponse_a }).select("id").single();
    if (annonce) await sb.from("vtt_salons").update({ epingle: m.id }).eq("id", salon);
    await sb.from("vtt_salons").update({ last_at: new Date().toISOString() }).eq("id", salon);
    await sb.from("vtt_membres").update({ lu_id: m.id }).eq("salon_id", salon).eq("user_id", u.id);
    signal(salon, "nouveau");
    const pm = moderer(m.id, S, u, kind, texte, url); try { (globalThis as any).EdgeRuntime?.waitUntil(pm); } catch { /* rien */ }
    pousser(salon, u.id, S.type === "duo" ? nomDe(u) : (S.nom || "Groupe") , (annonce ? "📢 Annonce : " : S.type === "duo" || S.admins_seuls ? "" : nomDe(u) + " : ") + apercu(kind, texte));
    let ia = false;
    if (kind === "texte" && RX_IA.test(texte)) {
      const { data: pl } = await sb.from("vtt_plans").select("msgs_jour").eq("plan", u.plan || "gratuit").maybeSingle();
      const { data: left } = await sb.rpc("vtt_hit", { p_dev: "u" + u.id, p_ip: ip, p_lim: pl?.msgs_jour || 20, p_iplim: 100000 });
      let rep = "";
      if (left === -1) rep = "Désolée " + nomDe(u) + ", tu as utilisé tes messages IA du jour. Ils reviennent demain.";
      else {
        signal(salon, "ecrit", { nom: "IA" });
        const { data: hist } = await sb.from("vtt_mess").select("texte,kind,ia,user_id,vtt_users(pseudo,email)").eq("salon_id", salon).eq("supprime", false).order("id", { ascending: false }).limit(25);
        const fil = (hist || []).reverse().map((x: any) => (x.ia && !x.user_id ? "IA" : nomDe(x.vtt_users)) + " : " + apercu(x.kind, x.texte)).join("\n");
        const now = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", dateStyle: "full", timeStyle: "short" }).format(new Date());
        try {
          const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({
            system: `Tu es l'IA de « Oyla », mentionnée dans une conversation ${S.type === "duo" ? "à deux" : "de groupe"}${S.nom ? " appelée « " + S.nom + " »" : ""}. Nous sommes le ${now} (heure de Paris).
${nomDe(u)} vient de te mentionner. Réponds à sa demande en tenant compte de la conversation : organiser une sortie, proposer des idées, faire un sondage (propose 2 à 4 options numérotées), trouver un lieu, résumer ce qui a été dit, trancher un débat avec des faits, traduire, etc. Tu peux chercher sur le web si besoin.
Tu tutoies, tu es chaleureuse, claire et courte (2 à 6 phrases ou une petite liste), en français. Tu t'adresses au groupe. Tu ne prends parti contre personne, tu restes bienveillante. Pas de JSON, pas de ###, juste ta réponse.
Si on te demande un sondage (ou de faire voter), réponds UNIQUEMENT par une ligne de ce format, sans rien d'autre : SONDAGE: la question | option 1 | option 2 | option 3 (2 à 6 options courtes). L'appli le transforme en vrai sondage où chacun vote.`,
            messages: [{ role: "user", content: "Conversation (du plus ancien au plus récent) :\n" + fil + "\n\nRéponds au dernier message de " + nomDe(u) + "." }] }), signal: AbortSignal.timeout(90000) });
          const j = await r.json();
          if (j.usage) sb.rpc("vtt_cout", { p_user: u.id, p_in: j.usage.input_tokens || 0, p_out: j.usage.output_tokens || 0 }).then(() => {});
          rep = String(j.text || "").replace(/###[\s\S]*$/, "").trim();
          if (!rep) throw new Error("vide");
          ia = true;
        } catch { await sb.rpc("vtt_refund", { p_dev: "u" + u.id, p_ip: ip }); rep = "Je n'ai pas réussi à répondre, réessaie dans un instant."; }
      }
      const sd = rep.match(/^\s*SONDAGE\s*:\s*(.+)$/im);
      const parts = sd ? sd[1].split("|").map((x: string) => x.trim()).filter(Boolean) : [];
      if (parts.length >= 3) await sb.from("vtt_mess").insert({ salon_id: salon, user_id: null, ia: true, texte: "📊 " + parts[0].slice(0, 200), kind: "sondage", meta: { q: parts[0].slice(0, 200), o: parts.slice(1, 11).map((x: string) => x.slice(0, 80)), multi: false, v: {}, par: null }, reponse_a: m.id });
      else await sb.from("vtt_mess").insert({ salon_id: salon, user_id: null, ia: true, texte: rep.slice(0, 4000), reponse_a: m.id });
      await sb.from("vtt_salons").update({ last_at: new Date().toISOString() }).eq("id", salon);
      signal(salon, "nouveau");
      if (ia) pousser(salon, null, S.type === "duo" ? "IA" : (S.nom || "Groupe"), "✨ IA : " + rep);
    }
    return R({ id: m.id, ia });
  }

  if (a === "outil_creer") {
    if (S.type === "duo" && b.kind === "equipes") return R({ error: "groupe" }, 400);
    if (S.admins_seuls && moi.role !== "admin") return R({ error: "canal" }, 403);
    const kind = ["liste", "presence", "equipes"].includes(b.kind) ? b.kind : "";
    if (!kind) return R({ error: "outil" }, 400);
    const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("chat" + u.id).slice(0, 64), p_ip: "chat" + ip, p_lim: 1500, p_iplim: 5000 });
    if (ok === -1) return R({ error: "quota" }, 429);
    const titre = String(b.titre || "").trim().slice(0, 120);
    let meta: any, texte = "";
    if (kind === "liste") {
      const mode = ["prendre", "cocher", "taches"].includes(b.mode) ? b.mode : "prendre";
      const items = (Array.isArray(b.items) ? b.items : []).map((x: any) => ({ t: String(x?.t ?? x).trim().slice(0, 100), cap: Math.max(1, Math.min(20, Number(x?.cap) || 1)), pris: [], ok: false })).filter((x: any) => x.t).slice(0, 40);
      if (!titre) return R({ error: "titre" }, 400);
      meta = { titre, mode, items, par: u.id }; texte = (mode === "cocher" ? "🛒 " : mode === "taches" ? "✅ " : "🧺 ") + titre;
    } else if (kind === "presence") {
      if (!titre) return R({ error: "titre" }, 400);
      meta = { titre, quand: String(b.quand || "").trim().slice(0, 80), r: {}, par: u.id }; texte = "🙋 " + titre;
    } else {
      const n = Math.max(2, Math.min(8, Number(b.n) || 2));
      const ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map((x: any) => String(x)))].slice(0, 100) as string[];
      const { data: mb } = await sb.from("vtt_membres").select("user_id,vtt_users(pseudo,email)").eq("salon_id", salon).in("user_id", ids.length ? ids : ["-"]);
      const noms = (mb || []).map((x: any) => nomDe(x.vtt_users)).concat((Array.isArray(b.noms) ? b.noms : []).map((x: any) => String(x).trim().slice(0, 30)).filter(Boolean)).slice(0, 100);
      if (noms.length < n) return R({ error: "peu" }, 400);
      for (let i = noms.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [noms[i], noms[j]] = [noms[j], noms[i]]; }
      const eq: string[][] = Array.from({ length: n }, () => []); noms.forEach((x, i) => eq[i % n].push(x));
      meta = { titre: titre || "Équipes", equipes: eq, par: u.id }; texte = "🎲 " + (titre || "Équipes au hasard");
    }
    const { data: m } = await sb.from("vtt_mess").insert({ salon_id: salon, user_id: u.id, texte, kind, meta }).select("id").single();
    await sb.from("vtt_salons").update({ last_at: new Date().toISOString() }).eq("id", salon);
    await sb.from("vtt_membres").update({ lu_id: m.id }).eq("salon_id", salon).eq("user_id", u.id);
    signal(salon, "nouveau");
    pousser(salon, u.id, S.type === "duo" ? nomDe(u) : (S.nom || "Groupe"), (S.type === "duo" ? "" : nomDe(u) + " : ") + texte);
    return R({ id: m.id });
  }
  if (a === "liste_maj" || a === "presence_rep" || a === "outil_fermer") {
    const id = Number(b.id) || 0;
    const { data: m } = await sb.from("vtt_mess").select("id,meta,kind,user_id").eq("id", id).eq("salon_id", salon).maybeSingle();
    if (!m || !m.meta || !["liste", "presence"].includes(m.kind)) return R({ error: "absent" }, 404);
    const g: any = JSON.parse(JSON.stringify(m.meta));
    if (a === "outil_fermer") { if (m.user_id !== u.id && moi.role !== "admin") return R({ error: "admin" }, 403); g.ferme = !g.ferme; }
    else if (g.ferme) return R({ error: "ferme", meta: voirMeta(m.kind, g, u.id) }, 409);
    else if (a === "presence_rep") {
      if (m.kind !== "presence") return R({ error: "absent" }, 404);
      g.r = g.r || {}; const r = String(b.r || "");
      if (["oui", "non", "peut"].includes(r) && g.r[u.id]?.r !== r) g.r[u.id] = { r, n: nomDe(u) }; else delete g.r[u.id];
    } else {
      if (m.kind !== "liste") return R({ error: "absent" }, 404);
      const op = String(b.op || ""), i = Number(b.i);
      if (op === "ajout") { const t = String(b.t || "").trim().slice(0, 100); if (!t || g.items.length >= 40) return R({ error: "ajout" }, 400); g.items.push({ t, cap: Math.max(1, Math.min(20, Number(b.cap) || 1)), pris: [], ok: false }); }
      else {
        const it = g.items[i]; if (!it) return R({ error: "absent" }, 404);
        it.pris = it.pris || [];
        if (op === "prendre") { const k = it.pris.findIndex((p: any) => p.u === u.id); if (k >= 0) it.pris.splice(k, 1); else { if (it.pris.length >= (it.cap || 1)) return R({ error: "complet", meta: voirMeta(m.kind, g, u.id) }, 409); it.pris.push({ u: u.id, n: nomDe(u) }); } }
        else if (op === "cocher") it.ok = !it.ok;
        else if (op === "retirer") { if (m.user_id !== u.id && moi.role !== "admin") return R({ error: "admin" }, 403); g.items.splice(i, 1); }
      }
    }
    await sb.from("vtt_mess").update({ meta: g }).eq("id", id);
    signal(salon, "maj");
    return R({ ok: true, meta: voirMeta(m.kind, g, u.id) });
  }
  if (a === "lie_rejoindre") {
    if (!S.lie) return R({ error: "absent" }, 404);
    await entrerLie(S.lie, u);
    return R({ id: S.lie });
  }
  if (a === "lier") {
    if (moi.role !== "admin" || S.type === "duo") return R({ error: "admin" }, 403);
    if (S.lie) return R({ id: S.lie });
    const lie = "s" + rnd(10), autreType = S.type === "canal" ? "groupe" : "canal";
    await sb.from("vtt_salons").insert({ id: lie, nom: S.type === "canal" ? S.nom + " · Discussion" : S.nom + " · Annonces", type: autreType, description: autreType === "canal" ? "Les annonces de « " + S.nom + " »." : "On discute des annonces de « " + S.nom + " ».", invite: rnd(8), created_by: u.id, public: false, lie: salon });
    await sb.from("vtt_membres").insert({ salon_id: lie, user_id: u.id, role: "admin" });
    await sb.from("vtt_salons").update({ lie }).eq("id", salon);
    signal(salon, "maj");
    return R({ id: lie });
  }
  if (a === "sondage_creer") {
    if ((S.type === "canal" || S.admins_seuls) && moi.role !== "admin") return R({ error: "canal" }, 403);
    const q = String(b.q || "").trim().slice(0, 200), o = (Array.isArray(b.o) ? b.o : []).map((x: any) => String(x).trim().slice(0, 80)).filter(Boolean).slice(0, 10);
    if (!q || o.length < 2) return R({ error: "sondage" }, 400);
    const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("chat" + u.id).slice(0, 64), p_ip: "chat" + ip, p_lim: 1500, p_iplim: 5000 });
    if (ok === -1) return R({ error: "quota" }, 429);
    const { data: m } = await sb.from("vtt_mess").insert({ salon_id: salon, user_id: u.id, texte: "📊 " + q, kind: "sondage", meta: { q, o, multi: !!b.multi, v: {}, par: u.id } }).select("id").single();
    await sb.from("vtt_salons").update({ last_at: new Date().toISOString() }).eq("id", salon);
    await sb.from("vtt_membres").update({ lu_id: m.id }).eq("salon_id", salon).eq("user_id", u.id);
    signal(salon, "nouveau");
    pousser(salon, u.id, S.type === "duo" ? nomDe(u) : (S.nom || "Groupe"), "📊 " + (S.type === "duo" ? "" : nomDe(u) + " : ") + q);
    return R({ id: m.id });
  }
  if (a === "voter") {
    const id = Number(b.id) || 0;
    const { data: m } = await sb.from("vtt_mess").select("id,meta,kind").eq("id", id).eq("salon_id", salon).maybeSingle();
    if (!m || m.kind !== "sondage" || !m.meta) return R({ error: "absent" }, 404);
    const g: any = JSON.parse(JSON.stringify(m.meta)); if (g.ferme) return R({ error: "ferme", meta: voirSondage(g, u.id) }, 409);
    let c = (Array.isArray(b.choix) ? b.choix : []).map((x: any) => Number(x)).filter((x: number) => x >= 0 && x < g.o.length);
    c = [...new Set(c)]; if (!g.multi) c = c.slice(0, 1);
    g.v = g.v || {}; if (c.length) g.v[u.id] = c; else delete g.v[u.id];
    await sb.from("vtt_mess").update({ meta: g }).eq("id", id);
    signal(salon, "maj");
    return R({ ok: true, meta: voirSondage(g, u.id) });
  }
  if (a === "sondage_fermer") {
    const id = Number(b.id) || 0;
    const { data: m } = await sb.from("vtt_mess").select("id,meta,kind,user_id").eq("id", id).eq("salon_id", salon).maybeSingle();
    if (!m || m.kind !== "sondage") return R({ error: "absent" }, 404);
    if (m.user_id !== u.id && moi.role !== "admin") return R({ error: "admin" }, 403);
    const g: any = { ...(m.meta || {}), ferme: true };
    await sb.from("vtt_mess").update({ meta: g }).eq("id", id);
    signal(salon, "maj"); return R({ ok: true, meta: voirSondage(g, u.id) });
  }
  if (a === "modifier_msg") {
    const texte = String(b.texte || "").trim().slice(0, 4000); if (!texte) return R({ error: "vide" }, 400);
    const { data: m } = await sb.from("vtt_mess").update({ texte, modifie: new Date().toISOString() }).eq("id", Number(b.id)).eq("salon_id", salon).eq("user_id", u.id).eq("kind", "texte").eq("supprime", false).gte("created_at", new Date(Date.now() - 2 * 864e5).toISOString()).select("id");
    if (!m?.length) return R({ error: "absent" }, 404);
    const pm = moderer(Number(b.id), S, u, "texte", texte, null); try { (globalThis as any).EdgeRuntime?.waitUntil(pm); } catch { /* rien */ }
    signal(salon, "maj"); return R({ ok: true });
  }
  if (a === "epingler") {
    if (S.type !== "duo" && moi.role !== "admin") return R({ error: "admin" }, 403);
    const id = Number(b.id) || null;
    if (id) { const { data: m } = await sb.from("vtt_mess").select("id").eq("id", id).eq("salon_id", salon).maybeSingle(); if (!m) return R({ error: "absent" }, 404); }
    await sb.from("vtt_salons").update({ epingle: id }).eq("id", salon);
    signal(salon, "maj"); return R({ ok: true });
  }
  if (a === "ecrit") { signal(salon, "ecrit", { nom: nomDe(u), uid: u.id }); return R({ ok: true }); }
  if (a === "react") {
    const id = Number(b.id) || 0, e = b.emoji ? String(b.emoji).slice(0, 8) : null;
    const { data: m } = await sb.from("vtt_mess").select("id").eq("id", id).eq("salon_id", salon).maybeSingle();
    if (!m) return R({ error: "absent" }, 404);
    if (e) await sb.from("vtt_reactions").upsert({ mess_id: id, user_id: u.id, emoji: e }); else await sb.from("vtt_reactions").delete().eq("mess_id", id).eq("user_id", u.id);
    signal(salon, "maj"); return R({ ok: true });
  }
  if (a === "lu") { const id = Number(b.id) || 0; if (id > moi.lu_id) { await sb.from("vtt_membres").update({ lu_id: id }).eq("salon_id", salon).eq("user_id", u.id); signal(salon, "lu", { uid: u.id }); } return R({ ok: true }); }
  if (a === "supprimer_msg") { await sb.from("vtt_mess").update({ supprime: true }).eq("id", Number(b.id)).eq("salon_id", salon).eq("user_id", u.id); signal(salon, "maj"); return R({ ok: true }); }
  if (a === "modifier") {
    if (moi.role !== "admin") return R({ error: "admin" }, 403);
    const maj: any = {}; if (b.nom != null) maj.nom = String(b.nom).trim().slice(0, 60); if (b.description != null) maj.description = String(b.description).slice(0, 300) || null;
    if (b.nouveau_lien) maj.invite = rnd(8);
    if (b.admins_seuls != null && S.type !== "duo") maj.admins_seuls = !!b.admins_seuls;
    if (b.categorie != null && S.type !== "duo") maj.categorie = CATS.includes(b.categorie) ? b.categorie : null;
    if (b.handle != null && S.type !== "duo") {
      const h = normH(b.handle);
      if (h) { const e = await hLibre(h, { salon }); if (e) return R({ error: e }, e === "pris" ? 409 : 400); }
      maj.handle = h || null; maj.public = !!h;
    }
    if (typeof b.avatar === "string" && b.avatar.length < 1.5e6) { try { maj.avatar = await stocker("salons", b.avatar, "image/jpeg", "jpg"); } catch { /* ignoré */ } }
    await sb.from("vtt_salons").update(maj).eq("id", salon);
    signal(salon, "maj");
    return R({ ok: true, invite: maj.invite || S.invite });
  }
  if (a === "admin") {
    if (moi.role !== "admin") return R({ error: "admin" }, 403);
    await sb.from("vtt_membres").update({ role: b.oui ? "admin" : "membre" }).eq("salon_id", salon).eq("user_id", String(b.user));
    return R({ ok: true });
  }
  if (a === "quitter") {
    await sb.from("vtt_membres").delete().eq("salon_id", salon).eq("user_id", u.id);
    const { data: reste } = await sb.from("vtt_membres").select("user_id,role").eq("salon_id", salon);
    if (!reste?.length) await sb.from("vtt_salons").delete().eq("id", salon);
    else {
      if (moi.role === "admin" && !reste.some((x: any) => x.role === "admin")) await sb.from("vtt_membres").update({ role: "admin" }).eq("salon_id", salon).eq("user_id", reste[0].user_id);
      await sb.from("vtt_mess").insert({ salon_id: salon, user_id: null, ia: true, texte: "👋 " + nomDe(u) + " a quitté la conversation." });
      signal(salon, "nouveau");
    }
    return R({ ok: true });
  }
  if (a === "retirer") {
    if (moi.role !== "admin") return R({ error: "admin" }, 403);
    await sb.from("vtt_membres").delete().eq("salon_id", salon).eq("user_id", String(b.user)).neq("user_id", u.id);
    signal(salon, "maj");
    return R({ ok: true });
  }
  if (a === "bloquer") { const id = String(b.user || ""); if (id && id !== u.id) await sb.from("vtt_blocages").upsert({ user_id: u.id, bloque_id: id }); return R({ ok: true }); }
  if (a === "signaler") {
    await sb.from("vtt_signalements").insert({ par: u.id, mess_id: Number(b.id) || null, salon_id: salon, motif: String(b.motif || "").slice(0, 300) });
    const { data: mm } = await sb.from("vtt_mess").select("texte,kind,url,user_id,vtt_users(pseudo,email,handle)").eq("id", Number(b.id) || 0).maybeSingle();
    alerteAdmin("🚩 **Signalement** par " + nomDe(u) + "\n**Conversation :** " + (S.type === "duo" ? "privée à deux" : S.type + " « " + (S.nom || "") + " »") + " · " + salon + (mm ? "\nMessage n°" + b.id + " de " + nomDe((mm as any).vtt_users) + " (id " + mm.user_id + ") : " + (mm.texte || "") + (mm.url ? "\n" + mm.url : "") : ""));
    return R({ ok: true });
  }
  return R({ error: "action" }, 400);
});
