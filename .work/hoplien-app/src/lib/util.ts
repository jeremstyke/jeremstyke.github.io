import { FR, LOCALE } from "./i18n";
export const court = (code: string) => "hoplien.fr/" + code;
export const hote = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
export function jours(j: Record<string, number>, n = 30) {
  const out: { d: string; n: number }[] = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); out.push({ d, n: j[d] || 0 }); }
  return out;
}
export function quand(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso), s = (Date.now() - d.getTime()) / 1000;
  if (s < 3600) { const m = Math.max(1, Math.floor(s / 60)); return FR ? "il y a " + m + " min" : m + " min ago"; }
  if (d.toDateString() === new Date().toDateString()) return d.toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
  return d.toLocaleDateString(LOCALE, { day: "numeric", month: "short" });
}
