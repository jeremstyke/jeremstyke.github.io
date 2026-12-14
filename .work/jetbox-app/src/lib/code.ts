// Finds a verification code (4 to 8 digits, or a short code next to the word "code") in an email.
export function findCode(...parts: string[]): string | null {
  const t = parts.filter(Boolean).join(" \n ");
  const near = t.match(/(?:code|otp|pin|verification|password|passcode|token)[^\w\n]{0,20}(?:is|:)?\s*([A-Z0-9]{4,8})\b/i);
  if (near && /\d/.test(near[1])) return near[1];
  const d = t.match(/(?:^|[^\d#\/.:,-])(\d{4,8})(?!\d)(?![\/.:,-]\d)/);
  if (d && !/^(19|20)\d{2}$/.test(d[1])) return d[1];
  return null;
}

export function sender(f: string) {
  const m = String(f || "").match(/^\s*"?([^"<]+?)"?\s*<([^>]+)>/);
  return m ? { name: m[1].trim(), mail: m[2].trim() } : { name: String(f || "").trim(), mail: String(f || "").trim() };
}

export function when(iso: string) {
  const d = new Date(iso), now = new Date();
  const s = Math.max(0, (now.getTime() - d.getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return Math.floor(s / 60) + " min";
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
