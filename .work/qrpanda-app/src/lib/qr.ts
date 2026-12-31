// Contenu des QR codes, détection des réseaux sociaux, stockage local (rien n'est envoyé).
import AsyncStorage from "@react-native-async-storage/async-storage";
import QRCode from "qrcode";

export type TypeQR = "lien" | "texte" | "wifi" | "contact" | "email" | "sms" | "tel";
export const TYPES: TypeQR[] = ["lien", "texte", "wifi", "contact", "email", "sms", "tel"];
export type Champs = Record<string, string>;
export type Style = { fg: string; bg: string; forme: "carres" | "ronds"; logo: string | null; photo: string | null; logoCouleur?: string };
export type Code = { id: string; nom: string; type: TypeQR; champs: Champs; style: Style; cree: number; maj: number };
export const STYLE_DEFAUT: Style = { fg: "#12151c", bg: "#ffffff", forme: "carres", logo: null, photo: null };

const esc = (s: string) => String(s || "").replace(/([\\;,:"])/g, "\\$1");
export function contenu(type: TypeQR, c: Champs): string {
  const v = (k: string) => (c[k] || "").trim();
  switch (type) {
    case "lien": { if (v("dyn")) return "https://qrcodegratuit.org/r/" + v("dyn"); const u = v("url"); return u && !/^[a-z][a-z0-9+.-]*:/i.test(u) ? "https://" + u : u; }
    case "texte": return v("texte");
    case "wifi": return v("ssid") ? `WIFI:T:${v("secu") || "WPA"};S:${esc(v("ssid"))};P:${esc(v("mdp"))};;` : "";
    case "contact": return v("prenom") || v("nom") || v("tel") || v("email") ? ["BEGIN:VCARD", "VERSION:3.0", `N:${v("nom")};${v("prenom")};;;`, `FN:${(v("prenom") + " " + v("nom")).trim()}`, v("societe") && `ORG:${v("societe")}`, v("tel") && `TEL;TYPE=CELL:${v("tel")}`, v("email") && `EMAIL:${v("email")}`, "END:VCARD"].filter(Boolean).join("\n") : "";
    case "email": return v("email") ? `mailto:${v("email")}` + (v("objet") || v("message") ? "?" + [v("objet") && "subject=" + encodeURIComponent(v("objet")), v("message") && "body=" + encodeURIComponent(v("message"))].filter(Boolean).join("&") : "") : "";
    case "sms": return v("numero") ? `SMSTO:${v("numero")}:${v("message")}` : "";
    case "tel": return v("numero") ? `tel:${v("numero").replace(/\s+/g, "")}` : "";
  }
}

export function matrice(texte: string): boolean[][] | null {
  if (!texte) return null;
  try {
    const q = QRCode.create(texte, { errorCorrectionLevel: "H" });
    const n = q.modules.size, d = q.modules.data, m: boolean[][] = [];
    for (let r = 0; r < n; r++) { const l: boolean[] = []; for (let c = 0; c < n; c++) l.push(!!d[r * n + c]); m.push(l); }
    return m;
  } catch { return null; }
}

// Réseaux sociaux reconnus dans un lien : logo et couleur appliqués d'office (l'utilisateur peut les retirer).
export const RESEAUX: Record<string, { nom: string; couleur: string; re: RegExp }> = {
  instagram: { nom: "Instagram", couleur: "#c13584", re: /(^|\.)instagram\.com|instagr\.am/ },
  facebook: { nom: "Facebook", couleur: "#1877f2", re: /(^|\.)(facebook\.com|fb\.com|fb\.me)/ },
  tiktok: { nom: "TikTok", couleur: "#000000", re: /(^|\.)tiktok\.com/ },
  youtube: { nom: "YouTube", couleur: "#cc0000", re: /(^|\.)(youtube\.com|youtu\.be)/ },
  x: { nom: "X", couleur: "#000000", re: /(^|\.)(x\.com|twitter\.com)/ },
  linkedin: { nom: "LinkedIn", couleur: "#0a66c2", re: /(^|\.)linkedin\.com/ },
  whatsapp: { nom: "WhatsApp", couleur: "#128c4a", re: /(^|\.)(whatsapp\.com|wa\.me)/ },
  snapchat: { nom: "Snapchat", couleur: "#12151c", re: /(^|\.)snapchat\.com/ },
  pinterest: { nom: "Pinterest", couleur: "#bd081c", re: /(^|\.)(pinterest\.[a-z.]+|pin\.it)/ },
  spotify: { nom: "Spotify", couleur: "#1a9e4b", re: /(^|\.)(spotify\.com|spoti\.fi)/ },
  telegram: { nom: "Telegram", couleur: "#229ed9", re: /(^|\.)(t\.me|telegram\.me|telegram\.org)/ },
  "threads": { nom: "Threads", couleur: "#000000", re: /(^|\.)threads\.(net|com)/ },
  "bluesky": { nom: "Bluesky", couleur: "#1185fe", re: /(^|\.)bsky\.(app|social)/ },
  "discord": { nom: "Discord", couleur: "#5865f2", re: /(^|\.)(discord\.gg|discord\.com)/ },
  "twitch": { nom: "Twitch", couleur: "#9146ff", re: /(^|\.)twitch\.tv/ },
  "reddit": { nom: "Reddit", couleur: "#ff4500", re: /(^|\.)reddit\.com/ },
  "messenger": { nom: "Messenger", couleur: "#0084ff", re: /(^|\.)(m\.me|messenger\.com)/ },
  "vimeo": { nom: "Vimeo", couleur: "#1ab7ea", re: /(^|\.)vimeo\.com/ },
  "soundcloud": { nom: "SoundCloud", couleur: "#ff5500", re: /(^|\.)soundcloud\.com/ },
  "deezer": { nom: "Deezer", couleur: "#a238ff", re: /(^|\.)(deezer\.com|deezer\.page\.link)/ },
  "apple-podcast": { nom: "Podcasts", couleur: "#9933cc", re: /(^|\.)podcasts\.apple\.com/ },
  "tumblr": { nom: "Tumblr", couleur: "#36465d", re: /(^|\.)tumblr\.com/ },
  "mastodon": { nom: "Mastodon", couleur: "#6364ff", re: /(^|\.)mastodon\.[a-z]+/ },
  "signal": { nom: "Signal", couleur: "#3a76f0", re: /(^|\.)signal\.(me|org)/ },
  "viber": { nom: "Viber", couleur: "#7360f2", re: /(^|\.)viber\.com/ },
  "line": { nom: "LINE", couleur: "#06c755", re: /(^|\.)line\.me/ },
  "wechat": { nom: "WeChat", couleur: "#07c160", re: /(^|\.)wechat\.com/ },
  "behance": { nom: "Behance", couleur: "#1769ff", re: /(^|\.)behance\.net/ },
  "dribbble": { nom: "Dribbble", couleur: "#ea4c89", re: /(^|\.)dribbble\.com/ },
  "github": { nom: "GitHub", couleur: "#181717", re: /(^|\.)github\.com/ },
  "tripadvisor": { nom: "Tripadvisor", couleur: "#00af87", re: /(^|\.)tripadvisor\.[a-z.]+/ },
  "linktree": { nom: "Linktree", couleur: "#1a7f37", re: /(^|\.)linktr\.ee/ },
  "vinted": { nom: "Vinted", couleur: "#09b1ba", re: /(^|\.)vinted\.[a-z.]+/ },
  "google-maps": { nom: "Google Maps", couleur: "#34a853", re: /(^|\.)(maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)/ },
  "kick": { nom: "Kick", couleur: "#1a7f37", re: /(^|\.)kick\.com/ },
  "tinder": { nom: "Tinder", couleur: "#fe3c72", re: /(^|\.)tinder\.com/ },
};
export function reseau(url: string): string | null {
  try { const h = new URL(/^[a-z]+:/i.test(url) ? url : "https://" + url).hostname.toLowerCase(); for (const [k, r] of Object.entries(RESEAUX)) if (r.re.test(h)) return k; } catch {}
  return null;
}
export const LOGOS: Record<string, number> = {
  "instagram": require("../../assets/logos/instagram.png"),
  "facebook": require("../../assets/logos/facebook.png"),
  "tiktok": require("../../assets/logos/tiktok.png"),
  "youtube": require("../../assets/logos/youtube.png"),
  "x": require("../../assets/logos/x.png"),
  "linkedin": require("../../assets/logos/linkedin.png"),
  "whatsapp": require("../../assets/logos/whatsapp.png"),
  "snapchat": require("../../assets/logos/snapchat.png"),
  "pinterest": require("../../assets/logos/pinterest.png"),
  "spotify": require("../../assets/logos/spotify.png"),
  "telegram": require("../../assets/logos/telegram.png"),
  "threads": require("../../assets/logos/threads.png"),
  "bluesky": require("../../assets/logos/bluesky.png"),
  "discord": require("../../assets/logos/discord.png"),
  "twitch": require("../../assets/logos/twitch.png"),
  "reddit": require("../../assets/logos/reddit.png"),
  "messenger": require("../../assets/logos/messenger.png"),
  "vimeo": require("../../assets/logos/vimeo.png"),
  "soundcloud": require("../../assets/logos/soundcloud.png"),
  "deezer": require("../../assets/logos/deezer.png"),
  "apple-podcast": require("../../assets/logos/apple-podcast.png"),
  "tumblr": require("../../assets/logos/tumblr.png"),
  "mastodon": require("../../assets/logos/mastodon.png"),
  "signal": require("../../assets/logos/signal.png"),
  "viber": require("../../assets/logos/viber.png"),
  "line": require("../../assets/logos/line.png"),
  "wechat": require("../../assets/logos/wechat.png"),
  "behance": require("../../assets/logos/behance.png"),
  "dribbble": require("../../assets/logos/dribbble.png"),
  "github": require("../../assets/logos/github.png"),
  "tripadvisor": require("../../assets/logos/tripadvisor.png"),
  "linktree": require("../../assets/logos/linktree.png"),
  "vinted": require("../../assets/logos/vinted.png"),
  "google-maps": require("../../assets/logos/google-maps.png"),
  "google": require("../../assets/logos/google.png"),
  "kick": require("../../assets/logos/kick.png"),
  "tinder": require("../../assets/logos/tinder.png"),
};
// Logos rangés par catégorie (icônes Tabler, licence MIT) : réseaux sociaux d'abord, puis le reste.
// Pour l'instant seulement les réseaux sociaux (décision de Jeremy du 11 déc 2026).
export const CATEGORIES_LOGOS: { cle: string; logos: string[] }[] = [
  { cle: "reseaux", logos: ["instagram", "facebook", "tiktok", "youtube", "x", "linkedin", "whatsapp", "snapchat", "pinterest", "spotify", "telegram", "threads", "bluesky", "discord", "twitch", "reddit", "messenger", "vimeo", "soundcloud", "deezer", "apple-podcast", "tumblr", "mastodon", "signal", "viber", "line", "wechat", "behance", "dribbble", "github", "tripadvisor", "linktree", "vinted", "google-maps", "google", "kick", "tinder"] },
];

// Stockage
const K = "qrp_codes_v1", KH = "qrp_scans_v1";
type Ecouteur = () => void; const ecouteurs = new Set<Ecouteur>();
export function abonner(f: Ecouteur) { ecouteurs.add(f); return () => { ecouteurs.delete(f); }; }
const prevenir = () => ecouteurs.forEach((f) => f());
export async function codes(): Promise<Code[]> { try { return JSON.parse((await AsyncStorage.getItem(K)) || "[]"); } catch { return []; } }
export async function code(id: string) { return (await codes()).find((c) => c.id === id) || null; }
export async function enregistrer(c: Code) { const l = (await codes()).filter((x) => x.id !== c.id); l.unshift(c); await AsyncStorage.setItem(K, JSON.stringify(l)); prevenir(); }
export async function supprimer(id: string) { await AsyncStorage.setItem(K, JSON.stringify((await codes()).filter((x) => x.id !== id))); prevenir(); }
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export type Scan = { t: string; d: number };
export async function scans(): Promise<Scan[]> { try { return JSON.parse((await AsyncStorage.getItem(KH)) || "[]"); } catch { return []; } }
export async function ajouterScan(t: string) { const l = (await scans()).filter((s) => s.t !== t); l.unshift({ t, d: Date.now() }); await AsyncStorage.setItem(KH, JSON.stringify(l.slice(0, 100))); prevenir(); }
export async function effacerScans() { await AsyncStorage.removeItem(KH); prevenir(); }
export function resume(c: Code): string {
  const v = c.champs;
  return c.type === "lien" ? v.url : c.type === "wifi" ? v.ssid : c.type === "contact" ? `${v.prenom || ""} ${v.nom || ""}`.trim() : c.type === "email" ? v.email : c.type === "sms" || c.type === "tel" ? v.numero : (v.texte || "").slice(0, 60);
}
