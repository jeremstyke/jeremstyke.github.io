// Bot Telegram @JetboxMailBot (adresse-temporaire.fr + jetboxmail.com) : adresse jetable dans Telegram, alertes gratuites, Premium en étoiles.
import { createClient } from "npm:@supabase/supabase-js@2";
import { L, lang, t, fmtDate } from "./lang.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const DOMAIN = "adresse-temporaire.fr";
const DOMAIN2 = "jetboxmail.com";
const SITE = "https://adresse-temporaire.fr/";
const siteUrl = (lg: string) => lg === "fr" ? SITE : SITE + "en/";
const BOT = "JetboxMailBot";
const PRICE = 150; // étoiles par mois
const FREE_MAX = 1, PREM_MAX = 100;
const ADMIN_USERNAME = "jeremju";
const STATS_BTN = "📊 Stats";
const SYS = new Set(["contact", "noreply", "no-reply", "admin", "abuse", "postmaster", "support", "hostmaster", "webmaster", "root", "security", "info", "mailer-daemon"]);

let CFG: Record<string, string> = {};
async function cfg(k: string) {
  if (!(k in CFG)) { const { data } = await sb.from("tm_cfg").select("v").eq("k", k).maybeSingle(); CFG[k] = data?.v || ""; }
  return CFG[k];
}
async function tg(method: string, body: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${await cfg("tg_token")}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return await r.json().catch(() => ({}));
}
const esc = (s: string) => String(s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" } as Record<string, string>)[c]);
// les liens VPN (redirection du site ou lien affilié direct) s'affichent comme un appel à l'action (texte déjà échappé en HTML)
const OFFER: Record<string, string> = { fr: "Voir l'offre spéciale", en: "See the special offer", es: "Ver la oferta especial", de: "Zum Sonderangebot", pt: "Ver a oferta especial", it: "Vedi l'offerta speciale", ru: "Смотреть спецпредложение" };
const DELM: Record<string, string> = { fr: "🗑 Supprimer ce mail", en: "🗑 Delete this email", es: "🗑 Eliminar este correo", de: "🗑 E-Mail löschen", pt: "🗑 Apagar este e-mail", it: "🗑 Elimina questa email", ru: "🗑 Удалить письмо" };
// 4 déc 2026 (Jeremy) : on ne lit plus le mail dans Telegram, le bouton ouvre le message sur le site (connecté au compte du bot, adresse privée)
const READ: Record<string, string> = { fr: "📖 Lire le mail sur le site", en: "📖 Read the email on the website", es: "📖 Leer el correo en la web", de: "📖 E-Mail auf der Website lesen", pt: "📖 Ler o e-mail no site", it: "📖 Leggi l'email sul sito", ru: "📖 Читать письмо на сайте" };
async function siteSession(u: U) {
  const { data } = await sb.from("tm_sessions").select("token").eq("user_id", u.id).limit(1).maybeSingle();
  if (data?.token) return data.token as string;
  const b = new Uint8Array(24); crypto.getRandomValues(b); const tok = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  await sb.from("tm_sessions").insert({ token: tok, user_id: u.id });
  return tok;
}
const readUrl = (lg: string, addr: string, id: number, tok: string) => { const d = doms(lg)[0]; return `https://${d}/?a=${encodeURIComponent(addr)}&d=${d}&m=${id}&s=${tok}`; };
const linkify = (h: string, lg: string) => h.replace(/https:\/\/(?:go\.nordvpn\.net\/|(?:adresse-temporaire\.fr|jetboxmail\.com)\/vpn)[^\s<]*/g, (u) => `<a href="${u}">${OFFER[lg] || OFFER.en}</a>`);
function rnd() { const c = "abcdefghijkmnpqrstuvwxyz23456789"; const a = new Uint32Array(10); crypto.getRandomValues(a); let s = ""; for (const x of a) s += c[x % c.length]; return s; }
const isPrem = (u: { premium_until: string | null }) => !!u.premium_until && new Date(u.premium_until).getTime() > Date.now();

// ---------- stats (réservées à l'admin) ----------
async function statsText() {
  const since = new Date(Date.now() - 86400000).toISOString();
  // deno-lint-ignore no-explicit-any
  const n = async (tbl: string, f: (q: any) => any) => { const { count } = await f(sb.from(tbl).select("*", { count: "exact", head: true })); return count || 0; };
  const botTot = await n("tm_users", (q) => q.not("tg_id", "is", null));
  const bot24 = await n("tm_users", (q) => q.not("tg_id", "is", null).gte("created_at", since));
  const site = await n("tm_users", (q) => q.not("email", "like", "%.invalid"));
  const prem = await n("tm_users", (q) => q.gt("premium_until", new Date().toISOString()));
  const adTot = await n("tm_reserved", (q) => q);
  const ad24 = await n("tm_reserved", (q) => q.gte("created_at", since));
  const mails = await n("tm_msgs", (q) => q.not("sender", "like", "Temp Mail Inbox%").gte("created_at", since));
  const { data: s } = await sb.from("tm_users").select("tg_src").not("tg_id", "is", null).gte("created_at", since);
  const by: Record<string, number> = {};
  for (const r of s || []) { const k = r.tg_src || "direct"; by[k] = (by[k] || 0) + 1; }
  const src = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} : ${v}`).join("\n") || "aucun";
  return `📊 <b>Stats (24 h)</b>\n\n🤖 Bot : +${bot24}, ${botTot} au total\n🌐 Comptes site : ${site}\n⭐ Premium actifs : ${prem}\n📬 Adresses créées : ${ad24} (total ${adTot})\n📩 Mails reçus : ${mails}\n\n<b>Sources des nouveaux</b>\n${src}`;
}

// ---------- utilisateurs ----------
type U = { id: string; email: string; premium_until: string | null; tg_id: number | null; tg_lang: string | null; tg_state?: string | null; tg_mid?: number | null; tg_kmid?: number | null };
const UCOLS = "id,email,premium_until,tg_id,tg_lang,tg_state,tg_mid,tg_kmid";
async function getUser(from: { id: number; language_code?: string; username?: string; first_name?: string }, src = "") {
  const { data } = await sb.from("tm_users").select(UCOLS).eq("tg_id", from.id).maybeSingle();
  if (data) return { u: data as U, isNew: false };
  const lg = lang(from.language_code);
  const { data: n } = await sb.from("tm_users").insert({ email: `tg${from.id}@telegram.invalid`, tg_id: from.id, tg_lang: lg, tg_src: src || null }).select(UCOLS).single();
  // nouvel utilisateur : prévenir Jeremy
  const admin = await cfg("tg_admin");
  if (admin && String(from.id) !== admin) {
    await tg("sendMessage", { chat_id: admin, text: `🆕 Jetbox : nouvel utilisateur\n${from.first_name || ""} ${from.username ? "@" + from.username : ""}\nLangue : ${from.language_code || "?"}${src ? "\nSource : " + src : ""}` });
  }
  return { u: n as U, isNew: true };
}
async function addrs(u: U) {
  const { data } = await sb.from("tm_reserved").select("addr").eq("user_id", u.id).order("created_at");
  return (data || []).map((r) => r.addr as string);
}
async function reserveRandom(u: U) {
  for (let i = 0; i < 5; i++) {
    const a = rnd();
    const { error } = await sb.from("tm_reserved").insert({ addr: a, user_id: u.id });
    if (!error) return a;
  }
  return null;
}
async function release(u: U, a: string) {
  const { data } = await sb.from("tm_reserved").delete().eq("addr", a).eq("user_id", u.id).select("addr");
  if (data && data.length) await sb.from("tm_msgs").delete().eq("addr", a);
}
async function hit(k: string, max: number, secs: number) { const { data } = await sb.rpc("tm_hit", { p_k: k, p_max: max, p_secs: secs }); return data !== false; }

const HOME: Record<string, string> = { en: "🏠 Menu", fr: "🏠 Menu", es: "🏠 Menú", de: "🏠 Menü", pt: "🏠 Menu", it: "🏠 Menu", ru: "🏠 Меню" };
const back = (lg: string, cb = "home") => cb === "home" ? [{ text: HOME[lg] || "🏠 Menu", callback_data: "home" }] : [{ text: t(lg, "back"), callback_data: cb }];
// menu fixe en bas de la conversation
function kb(lg: string, prem: boolean) {
  const b = (k: string) => ({ text: t(lg, k) });
  // 30 nov 2026 (Jeremy) : plus d'offre Premium à vendre ; les éventuels Premium gardent leurs fonctions
  const keyboard = prem ? [[b("inbox")], [b("add"), b("pick")], [b("list"), b("fwd")], [b("prem"), b("site")]] : [[b("inbox")], [b("new"), b("pick")], [b("list"), b("site")]];
  return { keyboard, resize_keyboard: true, is_persistent: true };
}
// une adresse vaut sur les deux domaines : francophone = .fr en premier, les autres = jetboxmail.com en premier
const doms = (lg: string) => lg === "fr" ? [DOMAIN, DOMAIN2] : [DOMAIN2, DOMAIN];
const both = (lg: string, a: string) => doms(lg).map((d) => `${a}@${d}`).join("</code>\n<code>");
const copyBtns = (lg: string, a: string) => doms(lg).map((d) => [{ text: `📋 ${a}@${d}`, copy_text: { text: `${a}@${d}` } }]);
const MENU = ["inbox", "new", "add", "pick", "list", "fwd", "prem", "site"];
function menuKey(text: string) { for (const k of MENU) for (const lg of Object.keys(L)) if (L[lg][k] === text) return k; return ""; }
async function showHome(chat: number, u: U, lg: string, first = false, pre = "") {
  let list = await addrs(u);
  if (!list.length) { const a = await reserveRandom(u); if (a) list = [a]; }
  const prem = isPrem(u);
  const main = both(lg, list[list.length - 1]);
  const multi = prem && list.length > 1;
  const shown = list.slice(-10);
  const text = first ? t(lg, "hello", { a: main }) : (multi
    ? t(lg, "addrs", { n: list.length, m: PREM_MAX }) + "\n\n" + shown.map((a) => `<code>${both(lg, a)}</code>`).join("\n\n")
    : t(lg, "addr", { a: main }));
  const rows = multi ? shown.flatMap((a) => copyBtns(lg, a)) : copyBtns(lg, list[list.length - 1]);
  await ui(chat, { text: pre + text, parse_mode: "HTML", reply_markup: { inline_keyboard: rows } });
}
async function showInbox(chat: number, u: U, lg: string) {
  const list = await addrs(u);
  const { data } = list.length ? await sb.from("tm_msgs").select("id,addr,sender,subject,created_at").in("addr", list).order("created_at", { ascending: false }).limit(8) : { data: [] };
  if (!data || !data.length) { await ui(chat, { text: t(lg, "empty"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  const lines = data.map((m, i) => `${i + 1}. <b>${esc((m.subject || t(lg, "nosubj")).slice(0, 60))}</b>\n   ${esc(String(m.sender || "").slice(0, 60))}`).join("\n");
  const tok = await siteSession(u);
  const buttons = data.map((m, i) => [{ text: `${t(lg, "read")} ${i + 1}`, url: readUrl(lg, m.addr, m.id, tok) }]);
  await ui(chat, { text: t(lg, "inboxh") + "\n\n" + lines, parse_mode: "HTML", reply_markup: { inline_keyboard: [...buttons, back(lg)] } });
}
async function readMsg(chat: number, u: U, lg: string, id: number) {
  const list = await addrs(u);
  const { data: m } = await sb.from("tm_msgs").select("id,addr,sender,subject,created_at").eq("id", id).maybeSingle();
  if (!m || !list.includes(m.addr)) { await ui(chat, { text: t(lg, "nomsg"), reply_markup: { inline_keyboard: [back(lg, "inbox")] } }); return; }
  const tok = await siteSession(u);
  await ui(chat, { parse_mode: "HTML", disable_web_page_preview: true,
    text: `📧 <b>${esc(m.subject || t(lg, "nosubj"))}</b>\n${t(lg, "from")} : ${esc(m.sender || "")}\n<code>${m.addr}@${doms(lg)[0]}</code>`,
    reply_markup: { inline_keyboard: [[{ text: READ[lg] || READ.en, url: readUrl(lg, m.addr, m.id, tok) }], [{ text: DELM[lg] || DELM.en, callback_data: "dm:" + m.id }], back(lg, "inbox")] } });
}
// supprime un mail de la boîte (uniquement s'il appartient à une adresse de l'utilisateur)
async function delMsg(chat: number, u: U, lg: string, id: number) {
  const list = await addrs(u);
  if (list.length) await sb.from("tm_msgs").delete().eq("id", id).in("addr", list);
  await showInbox(chat, u, lg);
}
async function showPremium(chat: number, u: U, lg: string) {
  if (isPrem(u)) { await ui(chat, { text: t(lg, "premon", { d: fmtDate(u.premium_until!, lg) }), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  if (!isPrem(u)) { await showHome(chat, u, lg); return; }
  const link = await tg("createInvoiceLink", { title: "Premium", description: t(lg, "premtxt", { p: PRICE }).replace(/<[^>]+>/g, "").slice(0, 255), payload: "prem:" + u.id, currency: "XTR", prices: [{ label: "Premium", amount: PRICE }], subscription_period: 2592000 });
  const rows = link.ok ? [[{ text: t(lg, "buy", { p: PRICE }), url: link.result }]] : [];
  await ui(chat, { text: t(lg, "premtxt", { p: PRICE }), parse_mode: "HTML", reply_markup: { inline_keyboard: [...rows, back(lg)] } });
}


// ---------- Premium : transfert vers la vraie boîte mail (adresse vérifiée par code, comme sur le site)
const PEPPER = "at-7f3c2a9e1b";
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
async function sha(x: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)); return [...new Uint8Array(b)].map((v) => v.toString(16).padStart(2, "0")).join(""); }
const realEmail = (u: U) => !u.email.endsWith(".invalid");
async function setState(u: U, st: string | null) { u.tg_state = st; await sb.from("tm_users").update({ tg_state: st }).eq("id", u.id); }
async function showFwd(chat: number, u: U, lg: string) {
  if (!isPrem(u)) { await showHome(chat, u, lg); return; }
  if (!realEmail(u)) { await setState(u, "email"); await ui(chat, { text: t(lg, "ask"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  const { data } = await sb.from("tm_reserved").select("fwd").eq("user_id", u.id).limit(1).maybeSingle();
  const cur = data?.fwd || "off";
  const opt = (m: string, k: string) => ({ text: (cur === m ? "✅ " : "") + t(lg, k), callback_data: "fm:" + m });
  await ui(chat, { parse_mode: "HTML", text: t(lg, "fwdh", { e: esc(u.email) }), reply_markup: { inline_keyboard: [[opt("off", "m0")], [opt("notif", "m1")], [opt("full", "m2")], [{ text: t(lg, "chmail"), callback_data: "chm" }], back(lg)] } });
}
async function onEmail(chat: number, u: U, lg: string, text: string) {
  const email = text.toLowerCase().trim();
  if (!EMAIL.test(email) || email.endsWith("@" + DOMAIN) || email.endsWith("@" + DOMAIN2)) { await ui(chat, { text: t(lg, "bademail"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  if (!(await hit("tgcode:" + u.id, 5, 3600)) || !(await hit("em:" + email, 5, 3600))) { await ui(chat, { text: t(lg, "rate"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await sb.from("tm_codes").upsert({ email, code_hash: await sha(PEPPER + email + code), expires: new Date(Date.now() + 15 * 60000).toISOString(), tries: 0, sent_at: new Date().toISOString() });
  await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${await cfg("resend")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Temp Mail Inbox <noreply@adresse-temporaire.fr>", to: [email], subject: t(lg, "csubj", { c: code }), text: t(lg, "cbody", { c: code }),
      html: `<div style="font-family:Arial,sans-serif;color:#16213b"><p>${esc(t(lg, "cbody", { c: code })).replace(/\n/g, "<br>").replace(code, `<b style="font-size:26px;letter-spacing:4px">${code}</b>`)}</p></div>` }) }).catch(() => {});
  await setState(u, "code:" + email);
  await ui(chat, { parse_mode: "HTML", text: t(lg, "sent", { e: esc(email) }), reply_markup: { inline_keyboard: [back(lg)] } });
}
async function onCode(chat: number, u: U, lg: string, text: string) {
  const email = String(u.tg_state).slice(5), code = text.replace(/\s/g, "");
  const { data: row } = await sb.from("tm_codes").select("*").eq("email", email).maybeSingle();
  if (!row || new Date(row.expires).getTime() < Date.now() || row.tries >= 5 || row.code_hash !== (await sha(PEPPER + email + code))) {
    if (row) await sb.from("tm_codes").update({ tries: row.tries + 1 }).eq("email", email);
    await setState(u, "email"); await ui(chat, { text: t(lg, "badcode"), reply_markup: { inline_keyboard: [back(lg)] } }); return;
  }
  await sb.from("tm_codes").delete().eq("email", email);
  let me = u;
  const { data: other } = await sb.from("tm_users").select(UCOLS).eq("email", email).maybeSingle();
  if (other && other.id !== u.id) {
    // l'adresse a déjà un compte sur le site : on rattache Telegram, les adresses et le Premium à ce compte
    await sb.from("tm_reserved").update({ user_id: other.id }).eq("user_id", u.id);
    const best = [u.premium_until, other.premium_until].filter(Boolean).sort().pop() || null;
    await sb.from("tm_users").update({ tg_id: null, tg_state: null }).eq("id", u.id);
    if (!realEmail(u)) await sb.from("tm_users").delete().eq("id", u.id);
    const { data: m } = await sb.from("tm_users").update({ tg_id: chat, tg_lang: lg, premium_until: best, tg_state: null }).eq("id", other.id).select(UCOLS).single();
    me = m as U;
  } else {
    await sb.from("tm_users").update({ email, tg_state: null }).eq("id", u.id); me = { ...u, email, tg_state: null };
  }
  await sb.from("tm_reserved").update({ fwd: "full" }).eq("user_id", me.id);
  await ui(chat, { parse_mode: "HTML", text: t(lg, "fwdok", { e: esc(email) }), reply_markup: { inline_keyboard: [[{ text: t(lg, "fwd"), callback_data: "fwd" }], back(lg)] } });
}

// ---------- choisir son adresse (gratuit : remplace l'adresse actuelle ; Premium : en ajoute une)
const LOCAL = /^[a-z0-9][a-z0-9._-]{2,39}$/;
async function onPick(chat: number, u: U, lg: string, text: string) {
  const a = text.toLowerCase().trim().replace("@" + DOMAIN, "").replace("@" + DOMAIN2, "");
  if (!LOCAL.test(a) || SYS.has(a)) { await ui(chat, { text: t(lg, "badname"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  const list = await addrs(u);
  if (list.includes(a)) { await setState(u, null); await showHome(chat, u, lg); return; }
  const prem = isPrem(u);
  if (prem && list.length >= PREM_MAX) { await setState(u, null); await ui(chat, { text: t(lg, "limit"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  if (!(await hit("tgnew:" + u.id, 15, 3600))) { await setState(u, null); await ui(chat, { text: t(lg, "rate"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  const { data: taken } = await sb.from("tm_reserved").select("addr").eq("addr", a).maybeSingle();
  if (taken) { await ui(chat, { text: t(lg, "taken"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  await sb.from("tm_msgs").delete().eq("addr", a); // l'ancienne boîte publique ne doit pas être exposée
  const { data: fm } = await sb.from("tm_reserved").select("fwd").eq("user_id", u.id).limit(1).maybeSingle();
  const { error } = await sb.from("tm_reserved").insert({ addr: a, user_id: u.id, fwd: prem && fm?.fwd ? fm.fwd : "off" });
  if (error) { await ui(chat, { text: t(lg, "taken"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  if (!prem) for (const o of list) await release(u, o);
  await setState(u, null);
  await ui(chat, { text: t(lg, "addr", { a: both(lg, a) }), parse_mode: "HTML", reply_markup: { inline_keyboard: copyBtns(lg, a) } });
}

// ---------- affichage : le menu fixe part avec un nouveau message ; les boutons sous un message le modifient sur place
// Jamais de clavier du bas dans ces messages : ils sont supprimés à chaque action, et le clavier partirait avec.
const CTX = new Map<number, { mid?: number }>();
async function ui(chat: number, body: Record<string, unknown>) {
  const c = CTX.get(chat) || {}; CTX.set(chat, c);
  // deno-lint-ignore no-explicit-any
  let rm = body.reply_markup as any;
  if (rm?.keyboard) { delete body.reply_markup; rm = undefined; }
  if (rm?.inline_keyboard) { rm.inline_keyboard = rm.inline_keyboard.filter((r: unknown[]) => r && r.length); if (!rm.inline_keyboard.length) delete body.reply_markup; }
  if (c.mid) {
    const r = await tg("editMessageText", { chat_id: chat, message_id: c.mid, ...body });
    if (r.ok || /not modified/i.test(String(r.description || ""))) return;
  }
  const r = await tg("sendMessage", { chat_id: chat, ...body });
  if (r.ok) {
    c.mid = r.result.message_id;
    await sb.from("tm_users").update({ tg_mid: r.result.message_id }).eq("tg_id", chat);
  }
}

// ---------- webhook ----------
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  if (req.headers.get("x-telegram-bot-api-secret-token") !== (await cfg("tg_secret"))) return new Response("forbidden", { status: 403 });
  const up = await req.json().catch(() => ({}));
  try {
    // paiement en étoiles
    if (up.pre_checkout_query) { await tg("answerPreCheckoutQuery", { pre_checkout_query_id: up.pre_checkout_query.id, ok: true }); return new Response("ok"); }
    const msg = up.message;
    if (msg?.successful_payment) {
      CTX.set(msg.chat.id, {}); const p = msg.successful_payment; const uid = String(p.invoice_payload || "").replace("prem:", "");
      const exp = p.subscription_expiration_date ? new Date(p.subscription_expiration_date * 1000 + 86400000) : new Date(Date.now() + 31 * 86400000);
      const { data: u } = await sb.from("tm_users").update({ premium_until: exp.toISOString(), tg_sub: p.telegram_payment_charge_id }).eq("id", uid).select(UCOLS).maybeSingle();
      const lg = lang(u?.tg_lang || msg.from?.language_code);
      await ui(msg.chat.id, { text: t(lg, "paid", { d: fmtDate(exp.toISOString(), lg) }), reply_markup: { inline_keyboard: [back(lg)] } });
      const admin = await cfg("tg_admin");
      if (admin) await tg("sendMessage", { chat_id: admin, text: `⭐ Jetbox : paiement Premium ${p.total_amount} étoiles${p.is_recurring ? " (renouvellement)" : ""} de ${msg.from?.username ? "@" + msg.from.username : msg.from?.first_name || "?"}` });
      return new Response("ok");
    }
    if (msg?.text && msg.chat?.type === "private") {
      const from = msg.from; const chat = msg.chat.id; const text = String(msg.text).trim();
      CTX.set(chat, {});
      if (from.username && from.username.toLowerCase() === ADMIN_USERNAME && (await cfg("tg_admin")) !== String(from.id)) {
        await sb.from("tm_cfg").upsert({ k: "tg_admin", v: String(from.id) }); CFG.tg_admin = String(from.id);
      }
      const payload = text.startsWith("/start ") ? text.slice(7).trim() : "";
      const src = payload.startsWith("src_") ? payload.slice(4, 60) : "";
      // liaison avec un compte du site
      if (payload.startsWith("L")) {
        const lgx = lang(from.language_code);
        const { data: lk } = await sb.from("tm_tglink").select("user_id,expires").eq("token", payload.slice(1)).maybeSingle();
        if (!lk || new Date(lk.expires).getTime() < Date.now()) { await ui(chat, { text: t(lgx, "badlink"), reply_markup: { inline_keyboard: [back(lgx)] } }); return new Response("ok"); }
        await sb.from("tm_tglink").delete().eq("token", payload.slice(1));
        const { data: old } = await sb.from("tm_users").select("id,email,premium_until").eq("tg_id", from.id).maybeSingle();
        if (old && old.id !== lk.user_id) {
          // compte créé dans le bot : ses adresses et son Premium passent sur le compte du site
          await sb.from("tm_reserved").update({ user_id: lk.user_id }).eq("user_id", old.id);
          const { data: site } = await sb.from("tm_users").select("premium_until").eq("id", lk.user_id).maybeSingle();
          const best = [old.premium_until, site?.premium_until].filter(Boolean).sort().pop() || null;
          await sb.from("tm_users").update({ tg_id: null }).eq("id", old.id);
          if (old.email.endsWith("@telegram.invalid")) await sb.from("tm_users").delete().eq("id", old.id);
          await sb.from("tm_users").update({ tg_id: from.id, tg_lang: lgx, premium_until: best }).eq("id", lk.user_id);
        } else {
          await sb.from("tm_users").update({ tg_id: from.id, tg_lang: lgx }).eq("id", lk.user_id);
        }
        const { data: u } = await sb.from("tm_users").select(UCOLS).eq("id", lk.user_id).single();
        await tg("sendMessage", { chat_id: chat, text: t(lgx, "menu"), reply_markup: kb(lgx, isPrem(u as U)) });
        await showHome(chat, u as U, lgx, false, t(lgx, "linked") + "\n\n");
        return new Response("ok");
      }
      const { u, isNew } = await getUser(from, src);
      const lg = lang(from.language_code || u.tg_lang || "en");
      if (lg !== u.tg_lang) await sb.from("tm_users").update({ tg_lang: lg }).eq("id", u.id);
      const mk = menuKey(text);
      const isAdm = String(from.id) === (await cfg("tg_admin"));
      const isStats = isAdm && (text.startsWith("/stats") || text === STATS_BTN);
      // le clavier du bas est porte par un message dedie, renvoye au /start ou s'il manque
      if (!u.tg_kmid || text.startsWith("/start")) {
        const kbd = kb(lg, isPrem(u));
        if (isAdm) kbd.keyboard.push([{ text: STATS_BTN }]);
        const k = await tg("sendMessage", { chat_id: chat, text: t(lg, "menu"), reply_markup: kbd });
        if (k.ok) {
          if (u.tg_kmid) await tg("deleteMessage", { chat_id: chat, message_id: u.tg_kmid });
          u.tg_kmid = k.result.message_id;
          await sb.from("tm_users").update({ tg_kmid: u.tg_kmid }).eq("id", u.id);
        }
      }
      // le message precedent du bot et celui de l'utilisateur sont effaces : il ne reste que le dernier ecran
      if (u.tg_mid && u.tg_mid !== u.tg_kmid) await tg("deleteMessage", { chat_id: chat, message_id: u.tg_mid });
      await tg("deleteMessage", { chat_id: chat, message_id: msg.message_id });
      if ((text.startsWith("/") || mk || isStats) && u.tg_state) await setState(u, null);
      if (isStats) await ui(chat, { text: await statsText(), parse_mode: "HTML" });
      else if (mk === "inbox") await showInbox(chat, u, lg);
      else if (mk === "new") await doNew(chat, u, lg);
      else if (mk === "add") await doAdd(chat, u, lg);
      else if (mk === "pick") { await setState(u, "pick"); await ui(chat, { text: t(lg, "pickask"), parse_mode: "HTML" }); }
      else if (mk === "list") await doList(chat, u, lg);
      else if (mk === "fwd") await showFwd(chat, u, lg);
      else if (mk === "prem") await showPremium(chat, u, lg);
      else if (mk === "site") await ui(chat, { text: "🌐 " + DOMAIN, reply_markup: { inline_keyboard: [[{ text: t(lg, "site"), url: siteUrl(lg) }]] } });
      else if (!text.startsWith("/") && u.tg_state === "email") await onEmail(chat, u, lg, text);
      else if (!text.startsWith("/") && u.tg_state === "pick") await onPick(chat, u, lg, text);
      else if (!text.startsWith("/") && String(u.tg_state || "").startsWith("code:")) await onCode(chat, u, lg, text);
      else if (text.startsWith("/start")) await showHome(chat, u, lg, isNew);
      else if (text.startsWith("/inbox")) await showInbox(chat, u, lg);
      else if (text.startsWith("/premium")) await showPremium(chat, u, lg);
      else if (text.startsWith("/help")) await ui(chat, { text: t(lg, "help"), parse_mode: "HTML", reply_markup: { inline_keyboard: [back(lg)] } });
      else if (text.startsWith("/new")) await doNew(chat, u, lg);
      else await showHome(chat, u, lg, isNew);
      return new Response("ok");
    }
    const cq = up.callback_query;
    if (cq) {
      await tg("answerCallbackQuery", { callback_query_id: cq.id });
      const chat = cq.message?.chat?.id; if (!chat) return new Response("ok");
      CTX.set(chat, { mid: cq.message.message_id });
      const { u } = await getUser(cq.from);
      const lg = lang(cq.from.language_code || u.tg_lang || "en");
      const d = String(cq.data || "");
      if (u.tg_state) await setState(u, null);
      if (d === "home") await showHome(chat, u, lg);
      else if (d === "fwd") await showFwd(chat, u, lg);
      else if (d === "pick") { await setState(u, "pick"); await ui(chat, { text: t(lg, "pickask"), parse_mode: "HTML", reply_markup: { inline_keyboard: [back(lg)] } }); }
      else if (d === "chm") { if (isPrem(u)) { await setState(u, "email"); await ui(chat, { text: t(lg, "ask"), reply_markup: { inline_keyboard: [back(lg, "fwd")] } }); } }
      else if (d.startsWith("fm:") && ["off", "notif", "full"].includes(d.slice(3)) && isPrem(u)) { await sb.from("tm_reserved").update({ fwd: d.slice(3) }).eq("user_id", u.id); await showFwd(chat, u, lg); }
      else if (d === "inbox") await showInbox(chat, u, lg);
      else if (d === "prem") await showPremium(chat, u, lg);
      else if (d === "new") await doNew(chat, u, lg);
      else if (d === "add") await doAdd(chat, u, lg);
      else if (d === "list") await doList(chat, u, lg);
      else if (d.startsWith("r:")) await readMsg(chat, u, lg, Number(d.slice(2)));
      else if (d.startsWith("dm:")) await delMsg(chat, u, lg, Number(d.slice(3)));
      else if (d.startsWith("x:")) { await release(u, d.slice(2)); await doList(chat, u, lg); }
      return new Response("ok");
    }
  } catch (e) { console.error("tbot", String(e)); }
  return new Response("ok");
});

async function doNew(chat: number, u: U, lg: string) {
  if (!(await hit("tgnew:" + u.id, 15, 3600))) { await ui(chat, { text: t(lg, "rate"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  if (isPrem(u)) return doAdd(chat, u, lg);
  for (const a of await addrs(u)) await release(u, a);
  await reserveRandom(u);
  await showHome(chat, u, lg);
}
async function doAdd(chat: number, u: U, lg: string) {
  const list = await addrs(u);
  const max = isPrem(u) ? PREM_MAX : FREE_MAX;
  if (list.length >= max) { await ui(chat, { text: t(lg, "limit"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  if (!(await hit("tgnew:" + u.id, 15, 3600))) { await ui(chat, { text: t(lg, "rate"), reply_markup: { inline_keyboard: [back(lg)] } }); return; }
  const { data: fm } = await sb.from("tm_reserved").select("fwd").eq("user_id", u.id).limit(1).maybeSingle();
  const a = await reserveRandom(u);
  if (a && fm?.fwd && fm.fwd !== "off") await sb.from("tm_reserved").update({ fwd: fm.fwd }).eq("addr", a);
  if (a) await ui(chat, { text: t(lg, "addr", { a: both(lg, a) }), parse_mode: "HTML", reply_markup: { inline_keyboard: copyBtns(lg, a) } });
}
async function doList(chat: number, u: U, lg: string) {
  const list = await addrs(u);
  const ds = doms(lg);
  const shown = list.slice(-10);
  const rows = shown.flatMap((a) => [
    [{ text: `📋 ${a}@${ds[0]}`, copy_text: { text: `${a}@${ds[0]}` } }, { text: t(lg, "del"), callback_data: "x:" + a }],
    [{ text: `📋 ${a}@${ds[1]}`, copy_text: { text: `${a}@${ds[1]}` } }],
  ]);
  const body = shown.map((a) => `<code>${both(lg, a)}</code>`).join("\n\n");
  await ui(chat, { parse_mode: "HTML", text: t(lg, "addrs", { n: list.length, m: isPrem(u) ? PREM_MAX : FREE_MAX }) + "\n\n" + body, reply_markup: { inline_keyboard: [...rows, [{ text: t(lg, "add"), callback_data: "add" }], back(lg)] } });
}
