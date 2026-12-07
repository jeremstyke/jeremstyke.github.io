// 7 déc 2026 (Jeremy : « le site devrait géolocaliser les gens pour les aider »).
// GET ?lat=..&lng=..&insee=.. -> les agences les plus proches (Caf, CPAM, France Travail, impôts, préfecture)
// et les aides locales (mairie, CCAS, conseil départemental, région), d'après l'annuaire officiel service-public.
// Rien n'est enregistré sur la personne : la position sert seulement au calcul de la réponse.
import { createClient } from "jsr:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS", "access-control-allow-headers": "content-type" };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json", "cache-control": "public, max-age=600" } });
const ANN = "https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records";

const j = (x: unknown) => { try { return typeof x === "string" ? JSON.parse(x) : x; } catch { return null; } };
function fiche(r: any) {
  const ad = (j(r.adresse) || [])[0] || {};
  const site = ((j(r.site_internet) || [])[0] || {}).valeur || "";
  const tel = ((j(r.telephone) || [])[0] || {}).valeur || "";
  const piv = ((j(r.pivot) || [])[0] || {}).type_service_local || "";
  return { type: piv, nom: r.nom, adresse: [ad.numero_voie, [ad.code_postal, ad.nom_commune].filter(Boolean).join(" ")].filter(Boolean).join(", "), site, tel };
}
async function ann(where: string, n = 20) {
  const r = await fetch(`${ANN}?select=nom,pivot,site_internet,telephone,adresse&where=${encodeURIComponent(where)}&limit=${n}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) return [];
  return ((await r.json()).results || []).map(fiche);
}

async function local(insee: string, dep: string) {
  const { data: c } = await sb.from("dm_local_cache").select("data,maj").eq("insee", insee).maybeSingle();
  if (c && Date.now() - new Date(c.maj).getTime() < 30 * 864e5) return c.data;
  const [commune, cd, geo] = await Promise.all([
    ann(`code_insee_commune="${insee}"`, 30),
    ann(`pivot like "*\\"cg\\"*" and code_insee_commune like "${dep}*"`, 3),
    fetch(`https://geo.api.gouv.fr/communes/${insee}?fields=nom,region,departement`, { signal: AbortSignal.timeout(6000) }).then((r) => r.ok ? r.json() : null).catch(() => null),
  ]);
  let region: any[] = [];
  if (geo?.region?.nom) region = (await ann(`nom like "Conseil régional*" and nom like "*${geo.region.nom.replace(/"/g, "")}*"`, 3)).slice(0, 1);
  const garde = (t: string) => commune.filter((x: any) => x.type === t).slice(0, 1);
  const data = {
    commune: geo?.nom || "", departement: geo?.departement?.nom || "", region: geo?.region?.nom || "",
    mairie: garde("mairie")[0] || null, ccas: garde("ccas")[0] || null,
    cd: cd.filter((x: any) => x.type === "cg")[0] || null, cr: region[0] || null,
  };
  await sb.from("dm_local_cache").upsert({ insee, data, maj: new Date().toISOString() });
  return data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const u = new URL(req.url);
  const lat = Number(u.searchParams.get("lat")), lng = Number(u.searchParams.get("lng"));
  const insee = (u.searchParams.get("insee") || "").replace(/[^0-9AB]/gi, "").slice(0, 5).toUpperCase();
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || !lat) return out({ error: "position" }, 400);
  const dep = insee ? (/^2[AB]/.test(insee) ? "20" : insee.slice(0, 2)) : null;
  const [ag, lo] = await Promise.all([
    sb.rpc("dm_agences_proches", { p_lat: lat, p_lng: lng, p_dep: dep, p_n: 2 }),
    insee ? local(insee, insee.startsWith("97") ? insee.slice(0, 3) : (dep === "20" ? insee.slice(0, 2) : dep!)).catch(() => null) : Promise.resolve(null),
  ]);
  return out({ agences: ag.data || [], local: lo });
});
