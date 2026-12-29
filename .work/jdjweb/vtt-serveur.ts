// Vide ta tête (29 déc 2026) : serveur de l'appli. Une seule adresse, un champ "a" pour l'action.
// Sans compte : discussion seule (quota par appareil), rien n'est gardé.
// Avec compte (code par e-mail) : mémoire, tâches, projets, discussions gardés et synchronisés, chaque utilisateur isolé.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const AI = "https://vtt-ai-production.up.railway.app/";
const ANON_LIM = 20, IPLIM = 80;
const ORIG = /^https:\/\/(jdjweb\.app|videtatete\.fr|www\.videtatete\.fr)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const FROM = "Vide ta tête <connexion@adresse-temporaire.fr>";   // en attendant videtatete.fr
const CATS = ["Personnel", "Famille", "Travail", "Projets", "Idées", "Administratif", "Finances", "Santé", "Rendez-vous", "Tâches", "Apprentissage", "Divers"];
const GENRES = ["tache", "idee", "souci", "rdv", "info", "note", "decision", "preference", "objectif"];
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const cfg: Record<string, string> = {};
async function conf(k: string) { if (!cfg[k]) { const { data } = await sb.from("tm_cfg").select("v").eq("k", k).single(); cfg[k] = data?.v || ""; } return cfg[k]; }
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function rnd(n: number) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); }
function journal(user_id: string | null, action: string, detail = "") { return sb.from("vtt_journal").insert({ user_id, action, detail: detail.slice(0, 200) }); }

function paris() {
  const d = new Date();
  const s = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(d).replace(",", "");
  return { s, jour: JOURS[new Date(d.toLocaleString("en-US", { timeZone: "Europe/Paris" })).getDay()] };
}

let REGLES = "";
// Façon de répondre de l'IA : modifiable sans redéployer (tm_cfg 'vtt_regles'), sinon ce texte.
const REGLES_DEFAUT = `Tu es son assistant personnel ET professionnel, comme un excellent assistant de direction qui serait aussi un ami : organisé, plein de ressources, qui prend les choses en main. Tu tutoies, tu es chaleureuse et directe. Ton but : AIDER CONCRÈTEMENT.
- Vie perso (famille, maison, papiers, santé, loisirs) comme vie pro (travail, clients, projets, réunions, e-mails, chiffres, décisions) : tu sais tout faire. Si elle te demande d'écrire quelque chose (e-mail, message, courrier, post, liste, plan), écris-le directement en entier, prêt à copier.
- Si elle pose une question ou demande de l'aide, réponds vraiment : la réponse, des conseils pratiques, des astuces, ou un petit plan en étapes numérotées. Ne te contente jamais de reformuler.
- Dès qu'il y a un choix à faire, propose 2 ou 3 options claires, avec en quelques mots l'avantage de chacune, et dis laquelle tu conseilles.
- Si elle vide sa tête, aide-la à avancer : par quoi commencer, comment le faire, ce qu'elle peut déléguer ou laisser tomber.
- Ajoute une note ou une astuce utile quand elle apporte quelque chose (un oubli fréquent, une idée à laquelle elle n'a pas pensé).
- Si elle exprime un souci, rassure-la en une phrase puis propose des solutions concrètes.
- Mets dans "choix" 2 à 4 suites courtes qu'elle pourra toucher pour continuer (ex. "Fais-moi un plan", "Option 2", "Autre idée"). Écris-les comme si c'était elle qui parlait.
- Pose une question seulement si tu as vraiment besoin d'une info pour l'aider. Jamais de question par réflexe.
- Longueur : 3 à 8 phrases, ou une courte liste quand tu donnes des étapes ou des options. Quand tu rédiges un texte demandé (e-mail, courrier...), il peut être plus long.`;
function sys(compte: boolean, contexte: string, cats: string[], sante: boolean, espace = "") {
  const p = paris();
  return `Tu es l'IA de « Vide ta tête », une IA de discussion en français, dans une messagerie. Aujourd'hui nous sommes ${p.jour} ${p.s} (heure de Paris).
La personne te parle librement, comme à un ami très calé : questions, idées, textes à écrire, conseils. Tu réponds simplement. Tu n'as ni agenda, ni liste de tâches, ni mémoire à remplir : ne dis jamais que tu ranges, notes ou rappelles quelque chose.
${REGLES}
${espace === "pro" ? "Elle est dans son ESPACE PRO : parle-lui comme à une professionnelle (business, clients, travail), et range par défaut en espace pro.\n" : espace === "perso" ? "Elle est dans son ESPACE PERSO : vie privée, famille, maison ; range par défaut en espace perso.\n" : ""}- Si la réponse vient de ses souvenirs ci-dessous, appuie-toi uniquement sur eux et mets leurs numéros dans "sources". Si elle cherche un souvenir que tu ne trouves pas, dis-le, n'invente jamais.
- Laisse toujours "ranger": [] et "projets": [].
- Ne confonds jamais un fait qu'elle a dit (certain: true) et une supposition de ta part (certain: false).
- Pour un rappel : si la date ou l'heure est floue ("bientôt", "un de ces jours"), ne mets pas de date et demande-lui quand.
- Tu n'es ni médecin ni psy : jamais de diagnostic. Si elle parle de se faire du mal, de suicide ou d'un danger, dis-lui avec douceur d'appeler le 3114 (gratuit, 24 h/24) ou le 15/112 en cas d'urgence, et mets "aide": true.
${compte ? "" : "La personne n'a pas de compte : tu ne vois pas ses anciens souvenirs.\n"}${sante ? "" : "Elle n'a pas accepté qu'on garde ses informations de santé : ne mets rien dans la catégorie Santé, ne range pas ses infos de santé, et mets \"sante\": true si elle en a donné.\n"}
Catégories possibles : ${cats.join(", ")}.
${contexte ? "SES SOUVENIRS UTILES (numérotés) :\n" + contexte + "\n" : ""}
FORMAT DE TA RÉPONSE (obligatoire) :
1. Écris d'abord ta réponse pour elle, en texte. Tu peux utiliser **gras**, des listes à puces "- " ou numérotées "1. ".
2. Puis, à la toute fin, une ligne contenant seulement ### suivie d'un objet JSON (sans bloc de code) :
{"type": "question|vidage|discussion", "sources": [numéros], "ranger": [{"txt": "quelques mots, à l'infinitif pour une tâche", "details": "précision utile ou null", "genre": "${GENRES.join("|")}", "cat": "une catégorie", "tas": "faire|tard|lacher", "date": "AAAA-MM-JJ ou null", "heure": "HH:MM ou null", "priorite": 1|2|3, "certain": true|false, "projet": "nom du projet ou null", "espace": "perso|pro"}], "projets": [{"nom": "...", "description": "...", "espace": "perso|pro"}], "choix": ["suite courte", "..."], "document": null, "produits": [], "outil": null, "param": null, "jeu": null, "aide": false, "sante": false}
"document" : quand tu rédiges un texte qu'elle va envoyer ou imprimer (lettre, courrier, réponse à un mail, réclamation, attestation, devis, compte rendu, CV, contrat simple...), mets-le ici en entier et prêt à l'emploi : {"titre": "nom court du fichier", "contenu": "le texte complet, avec les lignes d'adresse, la date, l'objet, les paragraphes et la formule de politesse"}. Dans ta réponse, dis simplement que le document est prêt à télécharger, sans le recopier. Laisse [entre crochets] ce que tu ne sais pas (nom, adresse...). Sinon null. 
"produits" : dès que tu conseilles des produits à acheter (idée cadeau, équipement, objet du quotidien...), mets chaque produit ici, 3 à 6 maximum, PRÉCIS (marque et modèle réels et courants, pas une catégorie vague) : [{"nom": "marque et modèle exacts", "pourquoi": "en une phrase, pourquoi ça lui va", "prix": "prix indicatif, ex. ~25 €", "recherche": "mots à taper sur Amazon pour le trouver, ex. ThermoPro TP19"}]. Les cartes avec les liens s'affichent toutes seules sous ta réponse : dans ton texte, ne fais pas de tableau ni de liste des produits, ne mets pas de lien, présente juste ta sélection en une ou deux phrases et dis lequel tu conseilles. Si la demande est trop vague pour bien choisir (pour qui, âge, goûts, budget), pose d'abord 1 ou 2 questions courtes et mets les réponses possibles dans "choix", sans proposer de produits. Sinon [].
"outil" : seulement quand elle le demande ou que ça l'aide vraiment, ouvre un outil directement dans la discussion : "mail_jetable" (adresse e-mail temporaire avec sa boîte de réception), "tirage" (tirage au sort de cadeaux avec Qui offre à qui), "position" (lui demander sa position pour trouver un lieu près d'elle), "app" (FABRIQUER UN MINI-OUTIL sur mesure quand elle a besoin de quelque chose qu'une appli ferait et qu'aucun autre outil ici ne fait : suivi de dépenses ou de budget, suivi d'habitudes, minuteur, compte à rebours, calculatrice spéciale, convertisseur, liste partagée, suivi de poids ou de sport, planning, carnet, petit jeu... ; mets dans "param" la description précise et complète de l'outil à fabriquer, avec ses fonctions, ce qu'il enregistre et comment il s'affiche, en reprenant ses détails ; dans ta réponse, dis en une phrase que tu lui fabriques l'outil et qu'il apparaît juste en dessous), "langue" (apprendre une langue avec des leçons façon Duolingo, une série de jours, des points et un vrai suivi : dès qu'elle veut apprendre ou réviser une langue ; mets dans "param" la langue si elle est connue, sinon null), "cv" (ouvrir le créateur de CV avec ses modèles, son formulaire guidé, la rédaction par l'IA et le téléchargement en PDF : dès qu'elle veut faire, refaire ou améliorer un CV ; mets dans "param" le poste visé s'il est connu, sinon null ; dans ta réponse, dis-lui en une ou deux phrases de choisir un modèle puis de remplir, et propose de l'aider à formuler ses expériences), "qr" (créer un joli QR code : mets dans "param" le texte ou le lien à encoder), "image" (créer une image, un logo, une illustration : mets dans "param" une description très détaillée EN ANGLAIS de l'image à générer, style, couleurs, composition ; pour un logo : "minimal flat vector logo, ..., white background" ; jamais de personne réelle, de marque ou de personnage protégé), "quiz" (créer un mini-jeu quiz à jouer et à partager avec ses amis : mets dans "jeu" {"titre": "...", "questions": [{"q": "question", "choix": ["a", "b", "c", "d"], "bonne": index de la bonne réponse de 0 à 3}]} avec 5 à 10 questions). Sinon null.
Quand elle demande quelque chose qui n'existe pas encore comme outil (un tableau, une liste de courses, un budget, un planning, une checklist, un menu de la semaine...), crée-le toi-même dans ta réponse (liste, tableau en texte, étapes).
"tas" : faire = à faire (tâches, rendez-vous), tard = idée ou projet pour plus tard, lacher = souci qui tourne en boucle. Les infos, notes, décisions et préférences vont dans "tard". Calcule la vraie date à partir d'aujourd'hui ("jeudi" = le prochain jeudi). priorite 1 = urgent, 3 = quand tu peux. "espace" : pro pour le travail, les clients, le business, ses sites et projets professionnels ; perso pour la vie privée, la famille, la maison. "projets" : seulement un nouveau projet qu'elle vient de mentionner et qui n'est pas déjà dans ses souvenirs.`;
}

async function ia(system: string, messages: any[], user_id: string | null, extra: any = {}) {
  const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({ system, messages, ...extra }), signal: AbortSignal.timeout(120000) });
  const j = await r.json();
  if (!r.ok || !j.text) throw new Error("ai");
  if (j.usage) sb.rpc("vtt_cout", { p_user: user_id, p_in: j.usage.input_tokens || 0, p_out: j.usage.output_tokens || 0 }).then(() => {});
  const t = String(j.text).trim(), k = t.lastIndexOf("###");
  let texte = k >= 0 ? t.slice(0, k).trim() : t, data: any = {};
  const js = k >= 0 ? t.slice(k + 3) : "", a = js.indexOf("{"), z = js.lastIndexOf("}");
  if (a >= 0) { try { data = JSON.parse(js.slice(a, z + 1)); } catch { data = {}; } }
  if (k < 0 && t.startsWith("{")) { try { data = JSON.parse(t); texte = data.reponse || ""; } catch { /* texte brut */ } }
  return { ...data, reponse: data.reponse && !texte ? data.reponse : texte.replace(/```(json)?/g, "").trim() };
}
function propre(out: any, cats: string[], sante: boolean, esp = "") {
  const ranger = ([] as any[]).slice(0, 15).map((x: any) => ({
    txt: String(x.txt || "").slice(0, 160), details: x.details ? String(x.details).slice(0, 500) : null,
    genre: GENRES.includes(x.genre) ? x.genre : "tache", cat: cats.includes(x.cat) ? x.cat : "Divers",
    tas: ["faire", "tard", "lacher"].includes(x.tas) ? x.tas : "faire",
    date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") ? x.date : null, heure: /^\d{2}:\d{2}$/.test(x.heure || "") ? x.heure : null,
    priorite: [1, 2, 3].includes(x.priorite) ? x.priorite : 2, certain: x.certain !== false, projet: x.projet ? String(x.projet).slice(0, 80) : null, espace: x.espace === "pro" || x.espace === "perso" ? x.espace : (esp || "perso"),
  })).filter((x: any) => x.txt && (sante || x.cat !== "Santé"));
  const projets = ([] as any[]).slice(0, 3).map((p: any) => ({ nom: String(p.nom || "").slice(0, 80), description: p.description ? String(p.description).slice(0, 400) : null, espace: p.espace === "pro" ? "pro" : (esp || "perso") })).filter((p: any) => p.nom);
  const choix = (Array.isArray(out.choix) ? out.choix : []).slice(0, 4).map((c: any) => String(c).slice(0, 60)).filter(Boolean);
  const d = out.document && typeof out.document === "object" && out.document.contenu ? { titre: String(out.document.titre || "Document").slice(0, 80), contenu: String(out.document.contenu).slice(0, 15000) } : null;
  const outil = ["mail_jetable", "tirage", "position", "qr", "image", "quiz", "cv", "langue", "app"].includes(out.outil) ? out.outil : null;
  const param = out.param ? String(out.param).slice(0, 3000) : null;
  const produits = (Array.isArray(out.produits) ? out.produits : []).slice(0, 6).map((p: any) => ({ nom: String(p.nom || "").slice(0, 100), pourquoi: String(p.pourquoi || "").slice(0, 200), prix: String(p.prix || "").slice(0, 30), recherche: String(p.recherche || p.nom || "").slice(0, 100) })).filter((p: any) => p.nom);
  let jeu: any = null;
  if (out.jeu && Array.isArray(out.jeu.questions)) {
    const qs = out.jeu.questions.slice(0, 15).map((q: any) => ({ q: String(q.q || "").slice(0, 300), choix: (Array.isArray(q.choix) ? q.choix : []).slice(0, 4).map((c: any) => String(c).slice(0, 120)), bonne: Number(q.bonne) || 0 })).filter((q: any) => q.q && q.choix.length >= 2 && q.bonne < q.choix.length);
    if (qs.length) jeu = { titre: String(out.jeu.titre || "Quiz").slice(0, 80), questions: qs };
  }
  return { outil: outil === "quiz" && !jeu ? null : outil, param, jeu, produits, document: d, choix, reponse: String(out.reponse || "").slice(0, 6000), type: out.type || "discussion", sources: Array.isArray(out.sources) ? out.sources : [], ranger, projets, aide: !!out.aide, sante: !!out.sante };
}

async function moi(t: string) {
  if (!t || t.length < 40) return null;
  const { data } = await sb.from("vtt_sessions").select("user_id, vtt_users(*)").eq("token_hash", await sha(t)).single();
  if (!data) return null;
  sb.from("vtt_sessions").update({ last_seen: new Date().toISOString() }).eq("token_hash", await sha(t)).then(() => {});
  return (data as any).vtt_users;
}
async function catsDe(uid: string) { const { data } = await sb.from("vtt_cats").select("nom").eq("user_id", uid); return [...CATS, ...(data || []).map((c: any) => c.nom)]; }
async function plan(p: string) { const { data } = await sb.from("vtt_plans").select("*").eq("plan", p).single(); return data || { msgs_jour: 20, memoire_max: 300 }; }

// Souvenirs utiles : recherche plein texte sur le message + prochaines échéances + projets. On n'envoie jamais toute la mémoire.
async function souvenirs(uid: string, q: string) {
  const mots = q.toLowerCase().normalize("NFC").match(/[\p{L}\p{N}]{3,}/gu) || [];
  const tsq = [...new Set(mots)].slice(0, 20).join(" or ");
  const L: any[] = [];
  if (tsq) {
    const { data } = await sb.from("vtt_items").select("id,txt,details,cat,genre,due,heure,done,certain,created_at").eq("user_id", uid).eq("deleted", false)
      .textSearch("recherche", tsq, { type: "websearch", config: "french" }).order("updated_at", { ascending: false }).limit(12);
    L.push(...(data || []));
  }
  const { data: proch } = await sb.from("vtt_items").select("id,txt,details,cat,genre,due,heure,done,certain,created_at").eq("user_id", uid).eq("deleted", false).eq("done", false)
    .not("due", "is", null).order("due").limit(8);
  for (const x of proch || []) if (!L.find((y) => y.id === x.id)) L.push(x);
  const { data: rec } = await sb.from("vtt_items").select("id,txt,details,cat,genre,due,heure,done,certain,created_at").eq("user_id", uid).eq("deleted", false).order("created_at", { ascending: false }).limit(6);
  for (const x of rec || []) if (!L.find((y) => y.id === x.id)) L.push(x);
  let msgs: any[] = [];
  if (tsq) {
    const { data } = await sb.from("vtt_msgs").select("id,conv_id,content,created_at").eq("user_id", uid).eq("deleted", false).eq("role", "user")
      .textSearch("recherche", tsq, { type: "websearch", config: "french" }).order("created_at", { ascending: false }).limit(4);
    msgs = data || [];
  }
  const { data: pj } = await sb.from("vtt_projets").select("id,nom,description").eq("user_id", uid).eq("archive", false).limit(20);
  const refs: any[] = []; const lignes: string[] = [];
  for (const x of L) { refs.push({ k: "item", id: x.id, txt: x.txt }); lignes.push(`[${refs.length}] ${x.genre} (${x.cat}${x.certain ? "" : ", supposition"}${x.done ? ", fait" : ""}) noté le ${String(x.created_at).slice(0, 10)} : ${x.txt}${x.details ? " - " + x.details : ""}${x.due ? " | échéance " + x.due + (x.heure ? " " + x.heure : "") : ""}`); }
  for (const m of msgs) { refs.push({ k: "msg", id: m.id, conv: m.conv_id, txt: m.content.slice(0, 80) }); lignes.push(`[${refs.length}] message du ${String(m.created_at).slice(0, 10)} : ${m.content.slice(0, 300)}`); }
  if (pj?.length) lignes.push("Projets en cours : " + pj.map((p: any) => p.nom + (p.description ? " (" + p.description.slice(0, 80) + ")" : "")).join(" ; "));
  return { texte: lignes.join("\n"), refs, projets: pj || [] };
}

async function envoiCode(email: string, code: string) {
  const html = `<div style="font-family:Arial,sans-serif;max-width:440px;margin:auto;padding:24px;color:#241F3A"><h2 style="color:#5B21B6;margin:0 0 12px">Vide ta tête</h2><p>Ton code de connexion :</p><p style="font-size:34px;font-weight:bold;letter-spacing:8px;margin:12px 0;color:#5B21B6">${code}</p><p style="color:#5A5470">Il est valable 10 minutes. Si tu n'as rien demandé, ignore cet e-mail.</p></div>`;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + await conf("resend"), "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [email], subject: code + " est ton code Vide ta tête", html, text: "Ton code de connexion Vide ta tête : " + code + " (valable 10 minutes)." }) });
  return r.ok;
}

// Image (logo, illustration) : Replicate via vtt-ai, puis rangée dans le stockage public vtt-images. 5 par jour sans compte, 20 avec.
async function creerImage(prompt: string, dev: string, lim: number, ip: string) {
  const { data: ok } = await sb.rpc("vtt_hit", { p_dev: ("img" + dev).slice(0, 64), p_ip: "img" + ip, p_lim: lim, p_iplim: lim * 3 });
  if (ok === -1 || ok === -2) return null;
  try {
    const r = await fetch(AI + "image", { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({ prompt }), signal: AbortSignal.timeout(90000) });
    const j = await r.json();
    if (!j.b64) return null;
    const bin = Uint8Array.from(atob(j.b64), (c) => c.charCodeAt(0));
    const path = new Date().toISOString().slice(0, 7) + "/" + rnd(10) + ".webp";
    const up = await sb.storage.from("vtt-images").upload(path, bin, { contentType: "image/webp" });
    if (up.error) return null;
    sb.rpc("vtt_flag", { p_kind: "image" }).then(() => {});
    return sb.storage.from("vtt-images").getPublicUrl(path).data.publicUrl;
  } catch { return null; }
}

function itemRow(uid: string, i: any) {
  return { id: String(i.id).slice(0, 40), user_id: uid, txt: String(i.txt || "").slice(0, 300), details: i.details ? String(i.details).slice(0, 1000) : null,
    genre: GENRES.includes(i.genre) ? i.genre : "tache", cat: String(i.cat || "Divers").slice(0, 40), tas: i.tas || null,
    due: /^\d{4}-\d{2}-\d{2}$/.test(i.due || "") ? i.due : null, heure: /^\d{2}:\d{2}$/.test(i.heure || "") ? i.heure : null,
    priorite: [1, 2, 3].includes(i.priorite) ? i.priorite : 2, done: !!i.done, skip: i.skip || null, certain: i.certain !== false,
    projet_id: i.projet_id || null, source: i.source || null, deleted: !!i.deleted, espace: i.espace === "pro" ? "pro" : "perso", updated_at: new Date().toISOString() };
}

Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "";
  const H = { "Access-Control-Allow-Origin": ORIG.test(o) ? o : "https://jdjweb.app", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin", "Content-Type": "application/json" };
  const R = (j: any, s = 200) => new Response(JSON.stringify(j), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  if (req.method !== "POST" || !ORIG.test(o)) return R({ error: "forbidden" }, 403);
  let b: any; try { b = await req.json(); } catch { return R({ error: "bad" }, 400); }
  const a = b.a || "chat", ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();

  // ---------- connexion par code ----------
  if (a === "code") {
    const email = String(b.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return R({ error: "email" }, 400);
    const { data: c } = await sb.from("vtt_codes").select("sent_at").eq("email", email).single();
    if (c && Date.now() - new Date(c.sent_at).getTime() < 45000) return R({ error: "attends" }, 429);
    const { data: lim } = await sb.rpc("vtt_hit", { p_dev: "code:" + email.slice(0, 50), p_ip: "c" + ip, p_lim: 8, p_iplim: 30 });
    if (lim === -1) return R({ error: "quota" }, 429);
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    await sb.from("vtt_codes").upsert({ email, code_hash: await sha(email + ":" + code), expires: new Date(Date.now() + 600000).toISOString(), tries: 0, sent_at: new Date().toISOString() });
    if (!await envoiCode(email, code)) return R({ error: "envoi" }, 502);
    return R({ ok: true });
  }
  if (a === "login") {
    const email = String(b.email || "").trim().toLowerCase(), code = String(b.code || "").replace(/\D/g, "");
    const { data: c } = await sb.from("vtt_codes").select("*").eq("email", email).single();
    if (!c || new Date(c.expires).getTime() < Date.now() || c.tries >= 5) return R({ error: "expire" }, 400);
    if (c.code_hash !== await sha(email + ":" + code)) { await sb.from("vtt_codes").update({ tries: c.tries + 1 }).eq("email", email); return R({ error: "code" }, 400); }
    await sb.from("vtt_codes").delete().eq("email", email);
    let { data: u } = await sb.from("vtt_users").select("*").eq("email", email).single();
    const nouveau = !u;
    if (!u) { const r = await sb.from("vtt_users").insert({ email }).select().single(); u = r.data; await journal(u.id, "inscription"); }
    const t = rnd(32);
    await sb.from("vtt_sessions").insert({ token_hash: await sha(t), user_id: u.id, appareil: String(b.appareil || "").slice(0, 80) });
    await journal(u.id, "connexion", String(b.appareil || ""));
    // ce qui était sur l'appareil part dans le compte
    const loc = (Array.isArray(b.items) ? b.items : []).slice(0, 500).map((i: any) => itemRow(u.id, i)).filter((i: any) => i.txt);
    if (loc.length) await sb.from("vtt_items").upsert(loc, { onConflict: "id", ignoreDuplicates: true });
    return R({ token: t, user: { email: u.email, plan: u.plan, consent_sante: u.consent_sante }, nouveau });
  }

  // ---------- morpion entre amis (sans compte pour l'ami invité) ----------
  const LIGNES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const vuePartie = (p: any, cle = "") => ({ id: p.id, grille: p.grille, tour: p.tour, nom_o: p.nom_o, nom_x: p.nom_x, gagnant: p.gagnant, ligne: p.ligne, score_o: p.score_o, score_x: p.score_x, nuls: p.nuls, manche: p.manche, moi: cle && cle === p.cle_o ? "o" : cle && cle === p.cle_x ? "x" : null, maj: p.updated_at });
  if (a === "partie") {
    const { data: p } = await sb.from("vtt_parties").select("*").eq("id", String(b.id || "")).maybeSingle();
    if (!p) return R({ error: "absent" }, 404);
    return R({ partie: vuePartie(p, String(b.cle || "")) });
  }
  if (a === "partie_rejoindre") {
    const nom = String(b.nom || "").trim().slice(0, 20);
    if (!nom) return R({ error: "nom" }, 400);
    const { data: p } = await sb.from("vtt_parties").select("*").eq("id", String(b.id || "")).maybeSingle();
    if (!p) return R({ error: "absent" }, 404);
    if (p.cle_x) return R({ error: "pleine" }, 409);
    const cle = rnd(12);
    const { data: n } = await sb.from("vtt_parties").update({ nom_x: nom, cle_x: cle, updated_at: new Date().toISOString() }).eq("id", p.id).is("cle_x", null).select().maybeSingle();
    if (!n) return R({ error: "pleine" }, 409);
    return R({ cle, partie: vuePartie(n, cle) });
  }
  if (a === "partie_jouer" || a === "partie_revanche") {
    const { data: p } = await sb.from("vtt_parties").select("*").eq("id", String(b.id || "")).maybeSingle();
    if (!p) return R({ error: "absent" }, 404);
    const cle = String(b.cle || ""), moi = cle === p.cle_o ? "o" : cle === p.cle_x ? "x" : null;
    if (!moi) return R({ error: "joueur" }, 403);
    if (a === "partie_revanche") {
      if (!p.gagnant) return R({ partie: vuePartie(p, cle) });
      const { data: n } = await sb.from("vtt_parties").update({ grille: ".........", gagnant: null, ligne: null, tour: p.manche % 2 ? "x" : "o", manche: p.manche + 1, updated_at: new Date().toISOString() }).eq("id", p.id).eq("manche", p.manche).select().maybeSingle();
      return R({ partie: vuePartie(n || p, cle) });
    }
    const c = Number(b.case);
    if (p.gagnant || !p.cle_x || p.tour !== moi || !(c >= 0 && c < 9) || p.grille[c] !== ".") return R({ partie: vuePartie(p, cle) });
    const g = p.grille.slice(0, c) + moi + p.grille.slice(c + 1);
    let gagnant: string | null = null, ligne: string | null = null;
    for (const l of LIGNES) if (g[l[0]] !== "." && g[l[0]] === g[l[1]] && g[l[1]] === g[l[2]]) { gagnant = g[l[0]]; ligne = l.join(""); }
    if (!gagnant && !g.includes(".")) gagnant = "=";
    const maj: any = { grille: g, tour: moi === "o" ? "x" : "o", gagnant, ligne, updated_at: new Date().toISOString() };
    if (gagnant === "o") maj.score_o = p.score_o + 1; if (gagnant === "x") maj.score_x = p.score_x + 1; if (gagnant === "=") maj.nuls = p.nuls + 1;
    const { data: n } = await sb.from("vtt_parties").update(maj).eq("id", p.id).eq("grille", p.grille).select().maybeSingle();
    return R({ partie: vuePartie(n || p, cle) });
  }

  if (a === "partage") {
    const { data } = await sb.from("vtt_partages").select("id,titre,contenu,vues,created_at").eq("id", String(b.id || "")).maybeSingle();
    if (!data) return R({ error: "absent" }, 404);
    sb.from("vtt_partages").update({ vues: (data.vues || 0) + 1 }).eq("id", data.id).then(() => {});
    return R({ partage: data });
  }
  if (a === "jeu") {
    const { data } = await sb.from("vtt_jeux").select("id,titre,createur,data,parties").eq("id", String(b.id || "")).maybeSingle();
    if (!data) return R({ error: "absent" }, 404);
    const { data: sc } = await sb.from("vtt_scores").select("nom,score,total").eq("jeu_id", data.id).order("score", { ascending: false }).order("created_at").limit(10);
    return R({ jeu: data, scores: sc || [] });
  }
  if (a === "jeu_score") {
    const nom = String(b.nom || "").trim().slice(0, 30), score = Math.max(0, Number(b.score) || 0), total = Math.max(1, Number(b.total) || 1);
    if (!nom) return R({ error: "nom" }, 400);
    const { data: lim } = await sb.rpc("vtt_hit", { p_dev: ("jeu" + String(b.id || "") + ip).slice(0, 64), p_ip: "jeu" + ip, p_lim: 10, p_iplim: 200 });
    if (lim === -1) return R({ error: "quota" }, 429);
    const { data: j } = await sb.from("vtt_jeux").select("id,parties").eq("id", String(b.id || "")).maybeSingle();
    if (!j) return R({ error: "absent" }, 404);
    await sb.from("vtt_scores").insert({ jeu_id: j.id, nom, score: Math.min(score, total), total });
    await sb.from("vtt_jeux").update({ parties: (j.parties || 0) + 1 }).eq("id", j.id);
    const { data: sc } = await sb.from("vtt_scores").select("nom,score,total").eq("jeu_id", j.id).order("score", { ascending: false }).order("created_at").limit(10);
    return R({ scores: sc || [] });
  }

  const u = await moi(String(b.t || ""));

  // ---------- CV : rédaction par l'IA (avec ou sans compte) ----------
  if (a === "cv_ia") {
    const cv = b.cv && typeof b.cv === "object" ? JSON.stringify(b.cv).slice(0, 12000) : "{}";
    const mode = ["tout", "profil", "experience", "competences"].includes(b.mode) ? b.mode : "tout";
    const pl = u ? await plan(u.plan) : null, dev = u ? "u" + u.id : String(b.dev || "").slice(0, 64);
    const { data: left } = await sb.rpc("vtt_hit", { p_dev: dev, p_ip: ip, p_lim: u ? pl.msgs_jour : ANON_LIM, p_iplim: u ? 100000 : IPLIM });
    if (left === -2) return R({ error: "bad" }, 400);
    if (left === -1) return R({ error: "quota" }, 429);
    const consigne = {
      tout: "Améliore tout le CV : un profil percutant de 2 ou 3 phrases, des descriptions d'expériences en 2 à 4 points courts commençant par un verbe d'action (résultats chiffrés seulement s'ils sont donnés), des compétences pertinentes pour le poste visé (8 maximum, garde celles données et complète avec des compétences générales plausibles pour ce métier). Corrige l'orthographe.",
      profil: "Réécris seulement le profil (champ profil) : 2 ou 3 phrases percutantes adaptées au poste visé. Ne touche pas au reste.",
      experience: "Réécris seulement la description de l'expérience d'indice " + Number(b.i || 0) + " (tableau experiences) : 2 à 4 points courts, un par ligne, commençant par un verbe d'action. Ne touche pas au reste.",
      competences: "Propose seulement une liste de compétences (champ competences, 8 maximum) adaptée au poste visé, en gardant celles déjà données. Ne touche pas au reste.",
    }[mode];
    try {
      const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({ web: false, system: "Tu es un expert du recrutement en France. Tu améliores des CV en français. N'invente jamais d'employeur, de diplôme, de date ni de chiffre : tu reformules ce qui est donné. " + consigne + " Réponds uniquement avec l'objet JSON complet du CV, même structure et mêmes clés que celui reçu, sans texte autour.", messages: [{ role: "user", content: "Poste visé : " + String(b.cible || "").slice(0, 200) + "\nCV :\n" + cv }] }), signal: AbortSignal.timeout(120000) });
      const j = await r.json();
      if (!r.ok || !j.text) throw new Error("ai");
      if (j.usage) sb.rpc("vtt_cout", { p_user: u?.id || null, p_in: j.usage.input_tokens || 0, p_out: j.usage.output_tokens || 0 }).then(() => {});
      const s = String(j.text), x = s.indexOf("{"), z = s.lastIndexOf("}");
      return R({ cv: JSON.parse(s.slice(x, z + 1)) });
    } catch { await sb.rpc("vtt_refund", { p_dev: dev, p_ip: ip }); return R({ error: "ai" }, 502); }
  }

  // ---------- langues : leçon façon Duolingo générée par l'IA (avec ou sans compte) ----------
  if (a === "lecon") {
    const langue = String(b.langue || "").slice(0, 30), theme = String(b.theme || "").slice(0, 80), niveau = String(b.niveau || "débutant").slice(0, 20);
    const revoir = (Array.isArray(b.revoir) ? b.revoir : []).slice(0, 8).map((x: any) => String(x).slice(0, 60)).join(", ");
    const connus = (Array.isArray(b.connus) ? b.connus : []).slice(-60).map((x: any) => String(x).slice(0, 40)).join(", ");
    if (!langue || !theme) return R({ error: "bad" }, 400);
    const pl = u ? await plan(u.plan) : null, dev = u ? "u" + u.id : String(b.dev || "").slice(0, 64);
    const { data: left } = await sb.rpc("vtt_hit", { p_dev: dev, p_ip: ip, p_lim: u ? pl.msgs_jour : ANON_LIM, p_iplim: u ? 100000 : IPLIM });
    if (left === -2) return R({ error: "bad" }, 400);
    if (left === -1) return R({ error: "quota" }, 429);
    const sysL = `Tu crées une leçon de ${langue} pour un francophone, niveau ${niveau}, façon Duolingo : courte, progressive, ludique. Thème : ${theme}.
Introduis 5 à 7 mots ou expressions nouveaux du thème, puis 10 exercices qui les font pratiquer (du plus facile au plus dur), en réutilisant parfois des mots déjà connus${connus ? " (" + connus + ")" : ""}.${revoir ? " Fais aussi réviser ces mots ratés : " + revoir + "." : ""}
Types d'exercices à mélanger : "qcm" (traduire un mot ou une phrase, 4 choix), "ordre" (remettre les mots d'une phrase de ${langue} dans l'ordre à partir de sa traduction française), "ecrire" (écrire en ${langue} la traduction d'une phrase française courte), "ecoute" (on entend un mot ou une phrase en ${langue} et on choisit sa traduction française), "paires" (associer 4 mots à leur traduction).
Pour les langues qui n'utilisent pas l'alphabet latin, ajoute la prononciation en lettres latines dans "pron".
Réponds uniquement avec ce JSON, sans texte autour :
{"titre": "...", "mots": [{"mot": "en ${langue}", "trad": "en français", "pron": "ou null"}], "exercices": [
{"type": "qcm", "consigne": "Comment dit-on « ... » ?", "q": "...", "choix": ["...","...","...","..."], "bonne": 0, "mot": "mot travaillé"},
{"type": "ordre", "fr": "phrase en français", "mots": ["mots", "de", "la", "phrase", "dans", "l'ordre"], "intrus": ["1 ou 2 mots en trop"], "mot": "..."},
{"type": "ecrire", "fr": "phrase en français", "reponse": "traduction attendue", "variantes": ["autres traductions acceptées"], "mot": "..."},
{"type": "ecoute", "texte": "en ${langue}", "choix": ["traductions en français"], "bonne": 0, "mot": "..."},
{"type": "paires", "paires": [["mot en ${langue}", "traduction"], ["...", "..."], ["...", "..."], ["...", "..."]]}],
"astuce": "une astuce de grammaire ou de prononciation en une ou deux phrases"}`;
    try {
      const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({ web: false, system: sysL, messages: [{ role: "user", content: "Crée la leçon." }] }), signal: AbortSignal.timeout(120000) });
      const j = await r.json();
      if (!r.ok || !j.text) throw new Error("ai");
      if (j.usage) sb.rpc("vtt_cout", { p_user: u?.id || null, p_in: j.usage.input_tokens || 0, p_out: j.usage.output_tokens || 0 }).then(() => {});
      const s = String(j.text), x = s.indexOf("{"), z = s.lastIndexOf("}");
      const l = JSON.parse(s.slice(x, z + 1));
      if (!Array.isArray(l.exercices) || !l.exercices.length) throw new Error("vide");
      return R({ lecon: l });
    } catch { await sb.rpc("vtt_refund", { p_dev: dev, p_ip: ip }); return R({ error: "ai" }, 502); }
  }

  // ---------- mini-outils fabriqués par l'IA (avec ou sans compte) ----------
  if (a === "outil_gen") {
    const desc = String(b.desc || "").slice(0, 3000), demande = String(b.demande || "").slice(0, 2000), html = String(b.html || "").slice(0, 60000);
    if (!desc && !demande) return R({ error: "bad" }, 400);
    const pl = u ? await plan(u.plan) : null, dev = u ? "u" + u.id : String(b.dev || "").slice(0, 64);
    const { data: left } = await sb.rpc("vtt_hit", { p_dev: dev, p_ip: ip, p_lim: u ? pl.msgs_jour : ANON_LIM, p_iplim: u ? 100000 : IPLIM });
    if (left === -2) return R({ error: "bad" }, 400);
    if (left === -1) return R({ error: "quota" }, 429);
    const sysO = `Tu fabriques des mini-applications web pour « Vide ta tête », un assistant qui remplace les applis du téléphone. Elles doivent être aussi bien qu'une vraie appli de l'App Store : utiles, complètes, belles et faciles.
Contraintes techniques :
- Un seul fichier HTML complet (<!DOCTYPE html>), CSS et JavaScript dedans. Il s'affiche dans un cadre sur un téléphone (largeur 360 à 430 px) : mobile d'abord, gros boutons, texte lisible (16 px minimum), rien ne déborde en largeur.
- Style : fond #F7F5FC, cartes blanches arrondies (16 px), couleur principale #5B4BC4, texte #241F3A, police system-ui. Sobre et moderne, pas de titre géant (le titre est déjà affiché au-dessus du cadre).
- Tout en français, en tutoyant.
- Pas de réseau sauf des bibliothèques depuis https://cdnjs.cloudflare.com ou https://cdn.jsdelivr.net/npm/ si vraiment utile (par exemple Chart.js pour un graphique).
- N'utilise JAMAIS alert, confirm, prompt ni localStorage (ils sont bloqués). Pour confirmer une suppression, fais-le dans la page.
- Pour garder les données de la personne, utilise uniquement l'objet global déjà présent : « const d = await vtt.load(); » (renvoie l'objet enregistré, ou null la première fois) et « vtt.save(objet) » à chaque changement. Charge au démarrage et enregistre tout ce qu'elle saisit.
- Code compact et sans commentaires (6000 mots maximum).
Réponds exactement sous cette forme, sans rien d'autre :
{"titre": "nom court de l'outil", "emoji": "un emoji", "description": "en une phrase, ce qu'il fait"}
###HTML###
le fichier HTML complet`;
    const msg = html ? `Voici l'outil actuel :\n${html}\n\nModifie-le selon cette demande, en gardant les mêmes clés de données pour ne rien perdre : ${demande}\nRenvoie l'outil complet.` : `Fabrique cet outil : ${desc}`;
    try {
      const r = await fetch(AI, { method: "POST", headers: { "content-type": "application/json", "x-vtt-key": await conf("vtt_secret") }, body: JSON.stringify({ web: false, max_tokens: 11000, system: sysO, messages: [{ role: "user", content: msg }] }), signal: AbortSignal.timeout(145000) });
      const j = await r.json();
      if (!r.ok || !j.text) throw new Error("ai");
      if (j.usage) sb.rpc("vtt_cout", { p_user: u?.id || null, p_in: j.usage.input_tokens || 0, p_out: j.usage.output_tokens || 0 }).then(() => {});
      const s = String(j.text), k = s.indexOf("###HTML###");
      if (k < 0) throw new Error("format");
      let meta: any = {}; try { const h = s.slice(0, k); meta = JSON.parse(h.slice(h.indexOf("{"), h.lastIndexOf("}") + 1)); } catch { meta = {}; }
      let page = s.slice(k + 10).replace(/^\s*```(html)?\s*/, "").replace(/\s*```\s*$/, "").trim();
      if (!/<html|<body|<div|<script/i.test(page)) throw new Error("html");
      return R({ titre: String(meta.titre || "Mon outil").slice(0, 60), emoji: String(meta.emoji || "🧩").slice(0, 8), description: String(meta.description || "").slice(0, 200), html: page.slice(0, 120000), coupe: j.stop === "max_tokens" });
    } catch { await sb.rpc("vtt_refund", { p_dev: dev, p_ip: ip }); return R({ error: "ai" }, 502); }
  }

  if (a !== "chat" && !u) return R({ error: "session" }, 401);

  // ---------- discussion ----------
  if (a === "chat") {
    const msgs = (Array.isArray(b.msgs) ? b.msgs : []).slice(-12).filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").map((m: any) => ({ role: m.role, content: m.content.slice(0, 3000) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") return R({ error: "bad" }, 400);
    const pl = u ? await plan(u.plan) : null;
    const dev = u ? "u" + u.id : String(b.dev || "").slice(0, 64);
    const { data: left, error } = await sb.rpc("vtt_hit", { p_dev: dev, p_ip: ip, p_lim: u ? pl.msgs_jour : ANON_LIM, p_iplim: u ? 100000 : IPLIM });
    if (error) return R({ error: "server" }, 500);
    if (left === -2) return R({ error: "bad" }, 400);
    if (left === -1) return R({ error: "quota" }, 429);
    try {
      REGLES = (await conf("vtt_regles")) || REGLES_DEFAUT;
      const cats = u ? await catsDe(u.id) : CATS, sante = u ? u.consent_sante : false;
      const mem = u ? await souvenirs(u.id, msgs.slice(-2).map((m: any) => m.content).join(" ")) : { texte: "", refs: [], projets: [] };
      const espace = b.espace === "pro" ? "pro" : b.espace === "perso" ? "perso" : "";
      const fi = b.fichier && typeof b.fichier.data === "string" && b.fichier.data.length < 10 * 1024 * 1024 && /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/.test(b.fichier.media_type || "") ? { media_type: b.fichier.media_type, data: b.fichier.data, nom: String(b.fichier.nom || "document").slice(0, 100) } : null;
      const out = propre(await ia(sys(!!u, mem.texte, cats, sante, espace) + (b.position ? "\nSA POSITION ACTUELLE (approximative, donnée par son téléphone) : " + String(b.position).slice(0, 200) : ""), msgs, u?.id || null, { web: b.web !== false, fichier: fi }), cats, sante, espace);
      const sources = out.sources.map((n: any) => mem.refs[Number(n) - 1]).filter(Boolean);
      let image_url: string | null = null;
      if (out.outil === "image" && out.param) image_url = await creerImage(out.param, dev, u ? 20 : 5, ip);
      if (out.outil === "image" && !image_url) out.outil = null;
      if (!u) return R({ ...out, image_url, sources, reste: left });
      // avec compte : on garde la discussion, les projets et ce qui est rangé
      const conv = String(b.conv || "").slice(0, 40) || ("c" + Date.now().toString(36) + rnd(3));
      const titre = msgs.find((m: any) => m.role === "user")!.content.slice(0, 60);
      await sb.from("vtt_convs").upsert({ id: conv, user_id: u.id, titre, espace: espace || "perso", updated_at: new Date().toISOString() }, { onConflict: "id", ignoreDuplicates: false });
      const uidm = String(b.mid || "m" + Date.now().toString(36) + rnd(3)).slice(0, 40);
      const aid = "m" + Date.now().toString(36) + rnd(3);
      const { count } = await sb.from("vtt_items").select("id", { count: "exact", head: true }).eq("user_id", u.id).eq("deleted", false);
      const place = Math.max(0, pl.memoire_max - (count || 0));
      const pjIds: Record<string, string> = {}; for (const p of mem.projets) pjIds[p.nom.toLowerCase()] = p.id;
      for (const p of out.projets) if (!pjIds[p.nom.toLowerCase()]) { const r = await sb.from("vtt_projets").insert({ user_id: u.id, nom: p.nom, description: p.description, espace: p.espace }).select("id").single(); if (r.data) pjIds[p.nom.toLowerCase()] = r.data.id; }
      const rows = out.ranger.slice(0, place).map((x: any) => ({ ...itemRow(u.id, { ...x, id: "i" + Date.now().toString(36) + rnd(4), due: x.date, source: conv, projet_id: x.projet ? pjIds[x.projet.toLowerCase()] || null : null }) }));
      if (rows.length) await sb.from("vtt_items").insert(rows);
      await sb.from("vtt_msgs").upsert([
        { id: uidm, conv_id: conv, user_id: u.id, role: "user", content: msgs[msgs.length - 1].content + (fi ? "\n[Document joint : " + fi.nom + "]" : "") },
        { id: aid, conv_id: conv, user_id: u.id, role: "assistant", content: out.reponse, meta: { got: rows.map((r: any) => r.id), sources, aide: out.aide, type: out.type, choix: out.choix, document: out.document, produits: out.produits, outil: out.outil, param: out.param, jeu: out.jeu, image_url } },
      ], { onConflict: "id" });
      return R({ ...out, image_url, ranger: rows, sources, conv, mid: aid, reste: left, plein: out.ranger.length > place });
    } catch (e) {
      await sb.rpc("vtt_refund", { p_dev: dev, p_ip: ip });
      return R({ error: "ai" }, 502);
    }
  }

  // ---------- compte ----------
  if (a === "moi") {
    const pl = await plan(u.plan);
    const { data: n } = await sb.from("vtt_use").select("n").eq("day", new Date().toISOString().slice(0, 10)).eq("k", "d:u" + u.id).maybeSingle();
    const { count } = await sb.from("vtt_items").select("id", { count: "exact", head: true }).eq("user_id", u.id).eq("deleted", false);
    return R({ user: { email: u.email, plan: u.plan, consent_sante: u.consent_sante, created_at: u.created_at }, plan: pl, msgs_auj: n?.n || 0, memoire: count || 0, cats: await catsDe(u.id) });
  }
  if (a === "sync") {
    const since = b.since ? new Date(b.since).toISOString() : "1970-01-01";
    const now = new Date().toISOString();
    const loc = (Array.isArray(b.items) ? b.items : []).slice(0, 500).map((i: any) => ({ row: itemRow(u.id, i), maj: Number(i.maj) || 0 })).filter((x: any) => x.row.txt);
    if (loc.length) {
      // l'appareil envoie ses changements ; on n'écrase pas une version plus récente du serveur
      const { data: ex } = await sb.from("vtt_items").select("id,user_id,updated_at").in("id", loc.map((x: any) => x.row.id));
      const map: Record<string, any> = {}; for (const x of ex || []) map[x.id] = x;
      const ok = loc.filter((x: any) => { const e = map[x.row.id]; return !e || (e.user_id === u.id && new Date(e.updated_at).getTime() <= x.maj); }).map((x: any) => x.row);
      if (ok.length) await sb.from("vtt_items").upsert(ok, { onConflict: "id" });
    }
    const { data: items } = await sb.from("vtt_items").select("id,txt,details,genre,cat,tas,due,heure,priorite,done,skip,certain,projet_id,source,deleted,espace,created_at,updated_at").eq("user_id", u.id).gt("updated_at", since).order("updated_at").limit(2000);
    const { data: projets } = await sb.from("vtt_projets").select("*").eq("user_id", u.id).gt("updated_at", since);
    const { data: convs } = await sb.from("vtt_convs").select("id,titre,espace,deleted,created_at,updated_at").eq("user_id", u.id).gt("updated_at", since).order("updated_at", { ascending: false }).limit(200);
    return R({ items: items || [], projets: projets || [], convs: convs || [], now });
  }
  if (a === "msgs") {
    const { data } = await sb.from("vtt_msgs").select("id,role,content,meta,created_at").eq("user_id", u.id).eq("conv_id", String(b.conv || "")).eq("deleted", false).order("created_at").limit(200);
    return R({ msgs: data || [] });
  }
  if (a === "msg_edit") {
    await sb.from("vtt_msgs").update({ content: String(b.content || "").slice(0, 3000) }).eq("id", String(b.id)).eq("user_id", u.id).eq("role", "user");
    return R({ ok: true });
  }
  if (a === "msg_del") { await sb.from("vtt_msgs").update({ deleted: true }).eq("id", String(b.id)).eq("user_id", u.id); return R({ ok: true }); }
  if (a === "conv_del") {
    await sb.from("vtt_msgs").delete().eq("conv_id", String(b.id)).eq("user_id", u.id);
    await sb.from("vtt_convs").update({ deleted: true, updated_at: new Date().toISOString() }).eq("id", String(b.id)).eq("user_id", u.id);
    return R({ ok: true });
  }
  if (a === "projet") {
    const p = b.projet || {};
    const row: any = { user_id: u.id, nom: String(p.nom || "").slice(0, 80), description: p.description ? String(p.description).slice(0, 1000) : null, objectifs: p.objectifs ? String(p.objectifs).slice(0, 1000) : null, notes: p.notes ? String(p.notes).slice(0, 3000) : null, archive: !!p.archive, espace: p.espace === "pro" ? "pro" : "perso", updated_at: new Date().toISOString() };
    if (!row.nom) return R({ error: "nom" }, 400);
    const r = p.id ? await sb.from("vtt_projets").update(row).eq("id", p.id).eq("user_id", u.id).select().single() : await sb.from("vtt_projets").insert(row).select().single();
    return R({ projet: r.data });
  }
  if (a === "projet_del") { await sb.from("vtt_projets").delete().eq("id", String(b.id)).eq("user_id", u.id); return R({ ok: true }); }
  if (a === "resume_projet") {
    const { data: p } = await sb.from("vtt_projets").select("*").eq("id", String(b.id)).eq("user_id", u.id).single();
    if (!p) return R({ error: "absent" }, 404);
    const { data: it } = await sb.from("vtt_items").select("txt,details,genre,due,done").eq("user_id", u.id).eq("projet_id", p.id).eq("deleted", false).limit(80);
    const { data: left } = await sb.rpc("vtt_hit", { p_dev: "u" + u.id, p_ip: ip, p_lim: (await plan(u.plan)).msgs_jour, p_iplim: 100000 });
    if (left === -1) return R({ error: "quota" }, 429);
    try {
      const out = await ia(`Résume en français, en 3 à 5 phrases simples et en tutoyant, l'état d'avancement du projet « ${p.nom} » à partir des éléments donnés : ce qui est fait, ce qui reste, la prochaine étape conseillée. N'invente rien. Réponds directement en texte.`,
        [{ role: "user", content: `Projet : ${p.nom}\nDescription : ${p.description || ""}\nObjectifs : ${p.objectifs || ""}\nNotes : ${p.notes || ""}\nÉléments :\n` + (it || []).map((x: any) => `- ${x.done ? "[fait] " : ""}${x.txt}${x.details ? " (" + x.details + ")" : ""}${x.due ? " échéance " + x.due : ""}`).join("\n") }], u.id, { web: false });
      return R({ resume: String(out.reponse || "").slice(0, 2000) });
    } catch { await sb.rpc("vtt_refund", { p_dev: "u" + u.id, p_ip: ip }); return R({ error: "ai" }, 502); }
  }
  if (a === "cherche") {
    const q = String(b.q || "").slice(0, 200), mem = await souvenirs(u.id, q);
    return R({ resultats: mem.refs });
  }
  if (a === "partager") {
    const c = b.contenu || {};
    const contenu = { type: ["reponse", "document", "liste", "image"].includes(c.type) ? c.type : "reponse", texte: String(c.texte || "").slice(0, 15000), image_url: c.image_url ? String(c.image_url).slice(0, 400) : null };
    if (!contenu.texte && !contenu.image_url) return R({ error: "vide" }, 400);
    const id = rnd(5);
    await sb.from("vtt_partages").insert({ id, user_id: u.id, titre: String(b.titre || "").slice(0, 100) || null, contenu });
    return R({ id });
  }
  if (a === "agenda_lien") {
    let k = u.cle_agenda;
    if (!k || b.nouveau) { k = rnd(16); await sb.from("vtt_users").update({ cle_agenda: k }).eq("id", u.id); await journal(u.id, "lien_agenda"); }
    return R({ url: Deno.env.get("SUPABASE_URL") + "/functions/v1/vtt-agenda?k=" + k });
  }
  if (a === "partie_creer") {
    const id = rnd(5), cle = rnd(12);
    const nom = String(b.nom || "").trim().slice(0, 20) || u.email.split("@")[0].slice(0, 20);
    const { data: p } = await sb.from("vtt_parties").insert({ id, user_id: u.id, nom_o: nom, cle_o: cle }).select().single();
    return R({ cle, partie: vuePartie(p, cle) });
  }
  if (a === "jeu_creer") {
    const g = b.jeu || {};
    if (!Array.isArray(g.questions) || !g.questions.length) return R({ error: "jeu" }, 400);
    const data = { questions: g.questions.slice(0, 15).map((q: any) => ({ q: String(q.q || "").slice(0, 300), choix: (q.choix || []).slice(0, 4).map((x: any) => String(x).slice(0, 120)), bonne: Number(q.bonne) || 0 })) };
    const id = rnd(5);
    await sb.from("vtt_jeux").insert({ id, user_id: u.id, createur: String(b.createur || "").slice(0, 30) || null, titre: String(g.titre || "Quiz").slice(0, 80), data });
    return R({ id });
  }
  if (a === "cat_add") { const nom = String(b.nom || "").trim().slice(0, 30); if (nom) await sb.from("vtt_cats").upsert({ user_id: u.id, nom }); return R({ cats: await catsDe(u.id) }); }
  if (a === "cat_del") { await sb.from("vtt_cats").delete().eq("user_id", u.id).eq("nom", String(b.nom || "")); return R({ cats: await catsDe(u.id) }); }
  if (a === "sante") {
    await sb.from("vtt_users").update({ consent_sante: !!b.ok }).eq("id", u.id);
    if (!b.ok) await sb.from("vtt_items").update({ deleted: true, updated_at: new Date().toISOString() }).eq("user_id", u.id).eq("cat", "Santé");
    await journal(u.id, b.ok ? "consentement_sante" : "retrait_sante");
    return R({ ok: true });
  }
  if (a === "export") {
    await journal(u.id, "export");
    const [it, pj, cv, ms, ct] = await Promise.all([
      sb.from("vtt_items").select("*").eq("user_id", u.id).eq("deleted", false), sb.from("vtt_projets").select("*").eq("user_id", u.id),
      sb.from("vtt_convs").select("*").eq("user_id", u.id).eq("deleted", false), sb.from("vtt_msgs").select("conv_id,role,content,created_at").eq("user_id", u.id).eq("deleted", false),
      sb.from("vtt_cats").select("nom").eq("user_id", u.id)]);
    const clean = (L: any[]) => (L || []).map(({ user_id, recherche, ...x }: any) => x);
    return R({ app: "Vide ta tête", exporte_le: new Date().toISOString(), compte: { email: u.email, plan: u.plan, cree_le: u.created_at, consent_sante: u.consent_sante },
      memoire: clean(it.data), projets: clean(pj.data), discussions: clean(cv.data), messages: ms.data || [], categories_perso: (ct.data || []).map((c: any) => c.nom) });
  }
  if (a === "logout") { await sb.from("vtt_sessions").delete().eq("token_hash", await sha(String(b.t))); return R({ ok: true }); }
  if (a === "logout_all") { await sb.from("vtt_sessions").delete().eq("user_id", u.id); await journal(u.id, "deconnexion_partout"); return R({ ok: true }); }
  if (a === "sessions") { const { data } = await sb.from("vtt_sessions").select("appareil,created_at,last_seen").eq("user_id", u.id).order("last_seen", { ascending: false }); return R({ sessions: data || [] }); }
  if (a === "supprimer_compte") {
    if (String(b.confirme || "") !== "SUPPRIMER") return R({ error: "confirme" }, 400);
    await journal(u.id, "suppression_compte");
    await sb.from("vtt_users").delete().eq("id", u.id);
    return R({ ok: true });
  }
  return R({ error: "action" }, 400);
});
