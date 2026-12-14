// One Planet Tap: API du jeu (Supabase function "opt"). Chaque tap donne un point au pays du joueur.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const PEPPER = "opt-9c41e7";
const NICK = /^[A-Za-z0-9_]{3,16}$/;
const CC = /^[A-Z]{2}$/;
// Pseudos refusés (anglais, français, espagnol...) : on compare sans chiffres ni soulignés, en minuscules
const BAD = ["fuck","shit","bitch","cunt","dick","cock","pussy","whore","slut","nigg","fag","retard","rape","nazi","hitler","kkk","porn","penis","vagina","jizz","twat","wank","bastard","asshole","merde","pute","salope","connard","connasse","encule","enculé","batard","couille","nique","niquer","tapette","negre","bougnoul","youpin","puta","mierda","coño","pendejo","maricon","cabron","polla","verga","scheisse","fotze","cazzo","stronzo","troia","admin","moderator","apple","official"];
const clean = (n: string) => n.toLowerCase().replace(/1/g, "i").replace(/0/g, "o").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/[0-9_]/g, "");
const badNick = (n: string) => { const c = clean(n); return BAD.some((w) => c.includes(w.replace(/é/g, "e"))); };

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function hit(k: string, max: number, secs: number) { const { data } = await sb.rpc("tm_hit", { p_k: k, p_max: max, p_secs: secs }); return data !== false; }
async function auth(b: { id?: string; secret?: string }) {
  if (!b.id || !b.secret || !/^[0-9a-f-]{36}$/.test(b.id)) return null;
  const { data } = await sb.from("opt_players").select("id,cc,cc_changed_at,banned,secret_h").eq("id", b.id).maybeSingle();
  if (!data || data.secret_h !== (await sha(PEPPER + b.secret))) return null;
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const path = new URL(req.url).pathname.replace(/^.*\/opt/, "") || "/";
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "x";
  // deno-lint-ignore no-explicit-any
  const b: any = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  try {
    if (path === "/join") {
      const nick = String(b.nick || "").trim(), cc = String(b.cc || "").toUpperCase(), secret = String(b.secret || "");
      if (!NICK.test(nick)) return J({ error: "nick" }, 400);
      if (badNick(nick)) return J({ error: "nick_bad" }, 400);
      if (!CC.test(cc) || secret.length < 24) return J({ error: "bad" }, 400);
      if (!(await hit("optjoin:" + ip, 10, 3600))) return J({ error: "rate" }, 429);
      const { data, error } = await sb.from("opt_players").insert({ nick, cc, secret_h: await sha(PEPPER + secret) }).select("id").single();
      if (error) return J({ error: String(error.code) === "23505" ? "nick_taken" : "bad" }, 409);
      return J({ id: data.id });
    }
    const me = await auth(b);
    if (!me) return J({ error: "auth" }, 401);
    if (path === "/tap") {
      const { data } = await sb.rpc("opt_tap", { p_player: me.id, p_n: Math.floor(Number(b.n) || 0) });
      return J(data);
    }
    if (path === "/state") { const { data } = await sb.rpc("opt_state", { p_player: me.id }); return J(data); }
    if (path === "/nick") {
      const nick = String(b.nick || "").trim();
      if (!NICK.test(nick)) return J({ error: "nick" }, 400);
      if (badNick(nick)) return J({ error: "nick_bad" }, 400);
      const { error } = await sb.from("opt_players").update({ nick }).eq("id", me.id);
      return error ? J({ error: "nick_taken" }, 409) : J({ ok: true });
    }
    if (path === "/country") {
      // Changer de pays : une fois tous les 7 jours, pour éviter de jouer pour deux pays
      const cc = String(b.cc || "").toUpperCase();
      if (!CC.test(cc)) return J({ error: "bad" }, 400);
      if (me.cc_changed_at && Date.now() - new Date(me.cc_changed_at).getTime() < 7 * 86400000) return J({ error: "wait" }, 429);
      await sb.from("opt_players").update({ cc, cc_changed_at: new Date().toISOString() }).eq("id", me.id);
      return J({ ok: true });
    }
    if (path === "/report") {
      const t = String(b.target || "");
      if (!/^[0-9a-f-]{36}$/.test(t) || t === me.id) return J({ error: "bad" }, 400);
      if (!(await hit("optrep:" + me.id, 20, 86400))) return J({ error: "rate" }, 429);
      await sb.from("opt_reports").insert({ target: t, reporter: me.id });
      // 3 signalements de joueurs différents : pseudo masqué en attendant que Jeremy regarde
      const { data: r } = await sb.from("opt_reports").select("reporter").eq("target", t);
      if (new Set((r || []).map((x) => x.reporter)).size >= 3) await sb.from("opt_players").update({ nick: "Player_" + t.slice(0, 6) }).eq("id", t);
      return J({ ok: true });
    }
    if (path === "/delete") {
      // Suppression du compte : le joueur disparaît, les points déjà donnés à son pays restent (anonymes)
      await sb.from("opt_reports").delete().or(`target.eq.${me.id},reporter.eq.${me.id}`);
      await sb.from("opt_players").delete().eq("id", me.id);
      return J({ ok: true });
    }
    return J({ error: "notfound" }, 404);
  } catch (e) { return J({ error: String(e) }, 500); }
});
