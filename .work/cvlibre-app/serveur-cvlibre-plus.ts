// CVLibre+ (achat unique dans l'appli iPhone, com.cvlibre.app.pro) : l'appli envoie la transaction signée par Apple (JWS StoreKit 2)
// avec la session du compte. On vérifie la chaîne de certificats jusqu'à la racine Apple, la signature, l'appli et le produit,
// puis le compte reçoit CVLibre+ à vie (cv_pass jusqu'en 2099 : 20 CV en ligne, comme sur cvlibre.com).
// Un achat remboursé (revocationDate) retire l'avantage au compte lié.
import { createClient } from "npm:@supabase/supabase-js@2";
import { X509Certificate } from "npm:@peculiar/x509@1";

const BUNDLE = "com.cvlibre.app", PRODUIT = "com.cvlibre.app.pro", A_VIE = "2099-12-31T00:00:00Z";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let RACINE: Uint8Array | null = null;
const b64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const egal = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

async function transaction(jws: unknown): Promise<any | null> {
  try {
    const p = String(jws || "").split(".");
    if (p.length !== 3) return null;
    const h = JSON.parse(new TextDecoder().decode(b64u(p[0])));
    if (h.alg !== "ES256" || !Array.isArray(h.x5c) || h.x5c.length < 3) return null;
    if (!RACINE) { const r = await fetch("https://www.apple.com/certificateauthority/AppleRootCA-G3.cer"); if (!r.ok) return null; RACINE = new Uint8Array(await r.arrayBuffer()); }
    if (!egal(b64(h.x5c[2]), RACINE)) return null;
    const [feuille, inter, racine] = h.x5c.slice(0, 3).map((x: string) => new X509Certificate(x));
    if (!(await inter.verify({ publicKey: racine.publicKey, signatureOnly: true })) || !(await feuille.verify({ publicKey: inter.publicKey, signatureOnly: true }))) return null;
    const cle = await crypto.subtle.importKey("spki", feuille.publicKey.rawData, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    if (!(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, b64u(p[2]), new TextEncoder().encode(p[0] + "." + p[1])))) return null;
    const d = JSON.parse(new TextDecoder().decode(b64u(p[1])));
    return d.bundleId === BUNDLE && d.productId === PRODUIT ? d : null;
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return J({ ok: false }, 405);
  const jeton = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const { data: u } = await sb.auth.getUser(jeton);
  if (!u?.user) return J({ ok: false, raison: "compte" }, 401);
  const b = await req.json().catch(() => ({}));
  const d = await transaction(b.jws);
  if (!d) return J({ ok: false, raison: "achat" }, 402);
  const otid = String(d.originalTransactionId || d.transactionId);
  if (d.revocationDate) {
    const { data: x } = await sb.from("cv_apple").update({ revoked: true, updated_at: new Date().toISOString() }).eq("original_transaction_id", otid).select("user_id");
    for (const r of x || []) await sb.from("cv_pass").update({ until: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("user_id", r.user_id);
    return J({ ok: false, raison: "rembourse" }, 402);
  }
  await sb.from("cv_apple").upsert({ original_transaction_id: otid, user_id: u.user.id, revoked: false, updated_at: new Date().toISOString() });
  const { error } = await sb.from("cv_pass").upsert({ user_id: u.user.id, until: A_VIE, updated_at: new Date().toISOString() });
  return error ? J({ ok: false, raison: "serveur" }, 500) : J({ ok: true });
});
