// 31 déc 2026 : relie la clé push Apple déjà chez Expo (celle de Jetbox Mail, valable pour toute l'équipe Apple)
// à une autre appli (FULL, BUNDLE). Aucune clé n'est lue ni affichée ici. Lancé par le workflow "Expo : clé push d'une appli".
const T = process.env.EXPO_TOKEN, FULL = process.env.FULL, BUNDLE = process.env.BUNDLE;
async function q(query, variables = {}) {
  const r = await fetch("https://api.expo.dev/graphql", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + T }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) { console.log("::error::" + JSON.stringify(j.errors).slice(0, 1500)); process.exit(1); }
  return j.data;
}
const Q = `query($f:String!){app{byFullName(fullName:$f){id iosAppCredentials{id appleAppIdentifier{bundleIdentifier} pushKey{id keyIdentifier}}}}}`;
const src = (await q(Q, { f: "@folka/jetboxmail" })).app.byFullName.iosAppCredentials.find((c) => c.pushKey?.id);
if (!src) { console.log("::error::aucune clé push chez Expo"); process.exit(1); }
console.log("clé push trouvée :", src.pushKey.keyIdentifier);
const cred = (await q(Q, { f: FULL })).app.byFullName.iosAppCredentials.find((c) => c.appleAppIdentifier?.bundleIdentifier === BUNDLE);
if (!cred) { console.log("::error::identifiants iOS de " + FULL + " introuvables"); process.exit(1); }
if (cred.pushKey?.id === src.pushKey.id) { console.log("déjà reliée"); process.exit(0); }
const s = (await q(`mutation($c:ID!,$p:ID!){iosAppCredentials{setPushKey(id:$c,pushKeyId:$p){id pushKey{keyIdentifier}}}}`, { c: cred.id, p: src.pushKey.id })).iosAppCredentials.setPushKey;
console.log("clé push reliée à " + FULL + " :", s.pushKey.keyIdentifier);
