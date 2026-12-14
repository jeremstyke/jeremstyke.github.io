// Jetbox Mail iPhone : notifications quand un mail arrive (14 déc 2026).
// POST /register {token, addrs[]} : le téléphone indique ses adresses (remplace la liste précédente).
// POST /notify {id} : appelé par le déclencheur tm_msgs_push à chaque nouveau mail, envoie la notification par Expo.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST,OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const LOCAL = /^[a-z0-9][a-z0-9._-]{2,39}$/;
const TOKEN = /^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,80}\]$/;
const name = (f: string) => { const m = String(f || "").match(/^\s*"?([^"<]+?)"?\s*</); return (m ? m[1] : String(f || "").replace(/[<>]/g, "")).trim().slice(0, 60) || "New email"; };
function code(t: string) {
  const near = t.match(/(?:code|otp|pin|verification|password|passcode|token)[^\w\n]{0,20}(?:is|:)?\s*([A-Z0-9]{4,8})\b/i);
  if (near && /\d/.test(near[1])) return near[1];
  const d = t.match(/(?:^|[^\d#\/.:,-])(\d{4,8})(?!\d)(?![\/.:,-]\d)/);
  return d && !/^(19|20)\d{2}$/.test(d[1]) ? d[1] : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const path = new URL(req.url).pathname.replace(/^.*\/jbpush/, "");
  try {
    if (path === "/register" && req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      const token = String(b.token || "");
      if (!TOKEN.test(token)) return J({ error: "token" }, 400);
      const addrs = [...new Set((Array.isArray(b.addrs) ? b.addrs : []).map((a: unknown) => String(a).toLowerCase()).filter((a: string) => LOCAL.test(a) && !a.startsWith("alt.")))].slice(0, 30) as string[];
      await sb.from("tm_expo").delete().eq("token", token);
      if (addrs.length) await sb.from("tm_expo").insert(addrs.map((addr) => ({ token, addr })));
      return J({ ok: true, n: addrs.length });
    }
    if (path === "/notify" && req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      const id = Number(b.id);
      if (!id) return J({ error: "id" }, 400);
      const { data: m } = await sb.from("tm_msgs").select("id,addr,sender,subject,body_text,created_at").eq("id", id).maybeSingle();
      if (!m || Date.now() - new Date(m.created_at).getTime() > 120000) return J({ ok: false });
      const { error: dup } = await sb.from("tm_expo_done").insert({ msg_id: id });
      if (dup) return J({ ok: false, dup: true });
      const { data: rows } = await sb.from("tm_expo").select("token").eq("addr", m.addr);
      if (!rows?.length) return J({ ok: true, n: 0 });
      const c = code(`${m.subject || ""} \n ${(m.body_text || "").slice(0, 3000)}`);
      const title = name(m.sender);
      const body = (c ? `Code ${c} · ` : "") + ((m.subject || "").slice(0, 120) || "(no subject)");
      const msgs = rows.map((r) => ({ to: r.token, title, body, sound: "default", data: { addr: m.addr, id: m.id }, threadId: m.addr }));
      const r = await fetch("https://exp.host/--/api/v2/push/send", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(msgs) });
      const out = await r.json().catch(() => ({}));
      // jetons qui ne marchent plus : on les retire
      const dead = (out?.data || []).map((t: { status?: string; details?: { error?: string } }, i: number) => t?.details?.error === "DeviceNotRegistered" ? rows[i].token : null).filter(Boolean);
      if (dead.length) await sb.from("tm_expo").delete().in("token", dead);
      // ménage des marques d'envoi de plus d'un jour
      await sb.from("tm_expo_done").delete().lt("at", new Date(Date.now() - 86400000).toISOString());
      return J({ ok: true, n: msgs.length, dead: dead.length });
    }
    return J({ error: "notfound" }, 404);
  } catch (e) {
    return J({ error: String(e) }, 500);
  }
});
