// Classement Daily Blocks : scores vérifiés en rejouant la partie avec le même moteur que le jeu.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
// deno-lint-ignore-file no-explicit-any
const N = 8, COUL = [0, 1, 2, 3, 4, 5];
const F: any[]=[[[1]],[[1,1]],[[1],[1]],[[1,1,1]],[[1],[1],[1]],[[1,1,1,1]],[[1],[1],[1],[1]],[[1,1,1,1,1]],[[1],[1],[1],[1],[1]],
 [[1,1],[1,1]],[[1,1,1],[1,1,1],[1,1,1]],[[1,1],[1,0]],[[1,1],[0,1]],[[1,0],[1,1]],[[0,1],[1,1]],
 [[1,1,1],[1,0,0],[1,0,0]],[[1,1,1],[0,0,1],[0,0,1]],[[1,0,0],[1,0,0],[1,1,1]],[[0,0,1],[0,0,1],[1,1,1]],
 [[1,1,1],[0,1,0]],[[0,1,0],[1,1,1]],[[1,1],[1,1],[1,1]],[[1,1,1],[1,1,1]]];
const NORM = F.length;
[[[0,1,0],[1,1,1],[0,1,0]],[[1,0,1],[1,1,1]],[[1,0,0],[1,1,0],[0,1,1]]].forEach((f) => F.push(f));
function rng(seed: string){let h=1779033703;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
function etatNeuf(seed: string): any{const st={g:Array(N*N).fill(-1),gem:Array(N*N).fill(false),rev:Array(N*N).fill(false),plat:[],score:0,combo:0,lignes:0,gemmes:0,seed,n:0};remplir(st);return st}
function tirer(st: any){const r=rng(st.seed+"-"+st.n++),p={f:Math.floor(r()*NORM),c:Math.floor(r()*COUL.length),g:-1};const nb=F[p.f].flat().filter(Boolean).length;if(r()<.28)p.g=Math.floor(r()*nb);return p}
function remplir(st: any){st.plat=[tirer(st),tirer(st),tirer(st)]}
const forme=(p: any)=>p.s||F[p.f];
function peut(p: any,r: number,c: number,st: any){const f=forme(p);for(let i=0;i<f.length;i++)for(let j=0;j<f[0].length;j++)if(f[i][j]){const R=r+i,C=c+j;if(R<0||C<0||R>=N||C>=N||st.g[R*N+C]>=0)return false}return true}
function placable(p: any,st: any){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(peut(p,r,c,st))return true;return false}
function tourne(p: any,n=1){let f=forme(p);for(let k=0;k<n;k++)f=f[0].map((_,j)=>f.map(r=>r[j]).reverse());return{...p,s:f}}
function eEff(st: any,cases: number[]){let g=0;cases.forEach(x=>{if(st.gem[x]){g++;st.gem[x]=false}st.g[x]=-1;st.rev[x]=true});if(g){st.gemmes+=g;st.score+=50*g}return g}
function ePose(st: any,k: number,r: number,c: number){const p=st.plat[k],f=forme(p);let nb=0,idx=0;
 for(let i=0;i<f.length;i++)for(let j=0;j<f[0].length;j++)if(f[i][j]){const x=(r+i)*N+c+j;st.g[x]=p.c;if(idx===p.g)st.gem[x]=true;idx++;nb++}
 st.plat[k]=null;st.score+=nb;
 const rows=[],cols=[];for(let i=0;i<N;i++){let a=1,b=1;for(let j=0;j<N;j++){if(st.g[i*N+j]<0)a=0;if(st.g[j*N+i]<0)b=0}if(a)rows.push(i);if(b)cols.push(i)}
 const L=rows.length+cols.length,vid=new Set();rows.forEach(i=>{for(let j=0;j<N;j++)vid.add(i*N+j)});cols.forEach(i=>{for(let j=0;j<N;j++)vid.add(j*N+i)});
 let g=0,gain=0;if(L){g=eEff(st,[...vid]);st.combo++;st.lignes+=L;gain=10*vid.size*L*st.combo;st.score+=gain}else st.combo=0;
 if(st.plat.every(x=>!x))remplir(st);return{L,vid:[...vid],g,gain}}
const zone=(st: any,i: number)=>{const r=Math.floor(i/N),c=i%N,z=[];for(let a=r-1;a<=r+1;a++)for(let b=c-1;b<=c+1;b++)if(a>=0&&b>=0&&a<N&&b<N&&st.g[a*N+b]>=0)z.push(a*N+b);return z};
function eAction(st: any,m: any[]){if(m[0]==="t"){if(!st.plat[m[1]])return false;st.plat[m[1]]=tourne(st.plat[m[1]]);return true}
 if(m[0]==="m"){eEff(st,[m[1]]);return true}if(m[0]==="b"){eEff(st,zone(st,m[1]));return true}
 const p=st.plat[m[0]];if(!p||!peut(p,m[1],m[2],st))return false;ePose(st,m[0],m[1],m[2]);return true}

function rejouer(seed: string, moves: any[], piege: number | null) {
  const st = etatNeuf(seed);
  if (piege !== null) st.plat[0] = { f: NORM + piege, c: 0, g: -1 };
  for (const m of moves) { if (!Array.isArray(m) || !eAction(st, m)) return null; }
  return st;
}
const PSEUDO = /^[\p{L}\p{N} _.\-]{2,16}$/u;
const jourOk = (j: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(j)) return false; const d = (Date.parse(j + "T12:00:00Z") - Date.now()) / 864e5; return d > -2 && d < 1.5; };

async function rang(table: string, score: number, jour?: string) {
  let q = sb.from(table).select("id", { count: "exact", head: true }).gt("score", score);
  let t = sb.from(table).select("id", { count: "exact", head: true });
  if (jour) { q = q.eq("jour", jour); t = t.eq("jour", jour); }
  const [a, b] = await Promise.all([q, t]);
  return { rang: (a.count || 0) + 1, total: b.count || 0 };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  let b: any; try { b = await req.json(); } catch { return J({ ok: false }, 400); }
  const id = String(b.id || "");
  if (!/^[a-z0-9]{16,40}$/.test(id)) return J({ ok: false, raison: "id" }, 400);
  const a = b.a;

  if (a === "top") {
    const libre = b.mode === "libre", jour = String(b.jour || "");
    if (!libre && !jourOk(jour)) return J({ ok: false }, 400);
    let q = sb.from(libre ? "db_libre" : "db_jour").select("id, score, db_joueurs(pseudo, pays)").order("score", { ascending: false }).order("at").limit(50);
    if (!libre) q = q.eq("jour", jour);
    const { data } = await q;
    const top = (data || []).map((x: any) => ({ p: x.db_joueurs?.pseudo || "?", pays: x.db_joueurs?.pays || "", s: x.score, moi: x.id === id }));
    let moi = null;
    const m = libre ? await sb.from("db_libre").select("score").eq("id", id).maybeSingle() : await sb.from("db_jour").select("score").eq("id", id).eq("jour", jour).maybeSingle();
    if (m.data) moi = { s: m.data.score, ...(await rang(libre ? "db_libre" : "db_jour", m.data.score, libre ? undefined : jour)) };
    const tot = libre ? await sb.from("db_libre").select("id", { count: "exact", head: true }) : await sb.from("db_jour").select("id", { count: "exact", head: true }).eq("jour", jour);
    return J({ ok: true, top, moi, total: tot.count || 0 });
  }

  if (a === "suppr") { await sb.from("db_joueurs").delete().eq("id", id); return J({ ok: true }); }

  const pseudo = String(b.pseudo || "").trim().replace(/\s+/g, " ");
  if (!PSEUDO.test(pseudo)) return J({ ok: false, raison: "pseudo" }, 400);
  const pays = /^[A-Z]{2}$/.test(String(b.pays || "")) ? String(b.pays) : "";
  await sb.from("db_joueurs").upsert({ id, pseudo, pays });
  if (a === "pseudo") return J({ ok: true });

  if (a === "score") {
    const moves = Array.isArray(b.moves) ? b.moves.slice(0, 3000) : [];
    const score = Math.floor(Number(b.score) || 0);
    if (b.mode === "jour") {
      const jour = String(b.jour || "");
      if (!jourOk(jour)) return J({ ok: false, raison: "jour" }, 400);
      const st = rejouer("bloc-" + jour, moves, null);
      if (!st || score < st.score || score > st.score + 940) return J({ ok: false, raison: "partie" }, 400);
      await sb.from("db_jour").upsert({ jour, id, score, lignes: st.lignes }, { onConflict: "jour,id", ignoreDuplicates: true });
      const { data } = await sb.from("db_jour").select("score").eq("jour", jour).eq("id", id).single();
      return J({ ok: true, s: data?.score, ...(await rang("db_jour", data?.score ?? score, jour)) });
    }
    const seed = String(b.seed || "");
    if (!/^libre-[0-9.e-]{3,30}$/.test(seed)) return J({ ok: false, raison: "seed" }, 400);
    const piege = Number.isInteger(b.piege) && b.piege >= 0 && b.piege <= 2 ? b.piege : null;
    const st = rejouer(seed, moves, piege);
    if (!st || score < st.score || score > st.score + 940) return J({ ok: false, raison: "partie" }, 400);
    const { data: old } = await sb.from("db_libre").select("score").eq("id", id).maybeSingle();
    if (!old || score > old.score) await sb.from("db_libre").upsert({ id, score, at: new Date().toISOString() });
    const best = Math.max(score, old?.score || 0);
    return J({ ok: true, s: best, ...(await rang("db_libre", best)) });
  }
  return J({ ok: false }, 400);
});
