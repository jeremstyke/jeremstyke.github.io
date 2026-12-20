# Active Game Center et iCloud sur l'identifiant de l'appli chez Apple (clé App Store Connect, variables EXPO_ASC_*),
# puis supprime le profil App Store s'il ne les contient pas encore : eas-cli en refait un neuf juste après.
import os, sys, time, json, urllib.request, jwt

BUNDLE = "com.jeremstyke.dailyblocks"
VOULU = {"GAME_CENTER": None, "ICLOUD": [{"key": "ICLOUD_VERSION", "options": [{"key": "XCODE_6"}]}]}
cle = open(os.environ["EXPO_ASC_API_KEY_PATH"]).read()
tok = jwt.encode({"iss": os.environ["EXPO_ASC_ISSUER_ID"], "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"},
                 cle, algorithm="ES256", headers={"kid": os.environ["EXPO_ASC_KEY_ID"], "typ": "JWT"})

def api(meth, path, body=None):
    r = urllib.request.Request("https://api.appstoreconnect.apple.com" + path, method=meth,
                               data=json.dumps(body).encode() if body else None,
                               headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read()
            return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        print("::warning::", meth, path, e.code, e.read()[:400]); return None

b = api("GET", "/v1/bundleIds?filter[identifier]=" + BUNDLE)
bid = [x for x in b["data"] if x["attributes"]["identifier"] == BUNDLE][0]["id"]
caps = api("GET", f"/v1/bundleIds/{bid}/bundleIdCapabilities") or {"data": []}
deja = {c["attributes"]["capabilityType"] for c in caps["data"]}
print("Capacités actuelles :", sorted(deja))
ajout = False
for c, reglages in VOULU.items():
    if c in deja: continue
    attr = {"capabilityType": c}
    if reglages: attr["settings"] = reglages
    r = api("POST", "/v1/bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": attr,
            "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": bid}}}}})
    print("Ajout", c, "ok" if r else "échec"); ajout = ajout or bool(r)
if ajout:
    profils = api("GET", f"/v1/bundleIds/{bid}/profiles") or {"data": []}
    for p in profils["data"]:
        print("Suppression du profil", p["attributes"].get("name"))
        api("DELETE", "/v1/profiles/" + p["id"])
print("ok")
