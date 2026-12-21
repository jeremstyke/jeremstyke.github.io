// Ajoute la clé push Apple (APNs) aux identifiants Expo de Jetbox Mail, sans rebuild.
// Lancé par le workflow "Jetbox Mail : clé push" avec EXPO_TOKEN et le contenu du .p8 (secret APNS_KEY_P8).
const T = process.env.EXPO_TOKEN, P8 = process.env.P8_FILE ? (await import("fs")).readFileSync(process.env.P8_FILE, "utf8") : "";
const KEY_ID = process.env.KEY_ID, TEAM = process.env.TEAM, FULL = "@folka/jetboxmail", BUNDLE = "com.jetboxmail.mail";
async function q(query, variables = {}) {
  const r = await fetch("https://api.expo.dev/graphql", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + T }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) { console.log("::error::" + JSON.stringify(j.errors).slice(0, 1500)); process.exit(1); }
  return j.data;
}
const acc = (await q(`query($n:String!){account{byName(accountName:$n){id}}}`, { n: "folka" })).account.byName.id;
console.log("compte", acc);
let team = (await q(`query($a:ID!,$t:String!){appleTeam{byAppleTeamIdentifier(accountId:$a,identifier:$t){id}}}`, { a: acc, t: TEAM })).appleTeam.byAppleTeamIdentifier;
console.log("équipe", team?.id);
if (!team) { console.log("::error::équipe Apple absente chez Expo"); process.exit(1); }
const app = (await q(`query($f:String!){app{byFullName(fullName:$f){id iosAppCredentials{id appleAppIdentifier{bundleIdentifier} pushKey{id keyIdentifier}}}}}`, { f: FULL })).app.byFullName;
const cred = app.iosAppCredentials.find((c) => c.appleAppIdentifier?.bundleIdentifier === BUNDLE);
console.log("identifiants iOS", cred?.id, "clé actuelle", cred?.pushKey?.keyIdentifier || "aucune");
if (!cred) { console.log("::error::identifiants iOS introuvables"); process.exit(1); }
// 14 déc 2026 : la première clé envoyée était abîmée (Expo : InvalidCredentials) ; on remplace toujours la clé existante.
if (cred.pushKey?.id) {
  await q(`mutation($i:ID!){applePushKey{deleteApplePushKey(id:$i){id}}}`, { i: cred.pushKey.id });
  console.log("ancienne clé supprimée", cred.pushKey.keyIdentifier);
}
const pk = (await q(`mutation($i:ApplePushKeyInput!,$a:ID!){applePushKey{createApplePushKey(applePushKeyInput:$i,accountId:$a){id keyIdentifier}}}`, { i: { keyP8: P8, keyIdentifier: KEY_ID, appleTeamId: team.id }, a: acc })).applePushKey.createApplePushKey;
console.log("clé créée", pk.keyIdentifier);
const s = (await q(`mutation($c:ID!,$p:ID!){iosAppCredentials{setPushKey(id:$c,pushKeyId:$p){id pushKey{keyIdentifier}}}}`, { c: cred.id, p: pk.id })).iosAppCredentials.setPushKey;
console.log("clé push liée à l'appli :", s.pushKey.keyIdentifier);
