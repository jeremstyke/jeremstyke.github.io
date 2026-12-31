# Daily Blocks 1.2.0 (31 déc 2026, Jeremy : « Envoie Daily Blocks en vérification chez Apple ») :
# met la version en 1.2.0, les liens vers le mini-site jdjweb.app, puis envoie avec le dernier build 1.2.0 (envoi_db.py).
import os
from asc import req, APP
J = "https://jdjweb.app/dailyblocks"
URL = {"fr": (J + "/assistance/", J + "/", J + "/confidentialite/"), "en": (J + "/en/support/", J + "/en/", J + "/en/privacy/")}
EDIT = ("PREPARE_FOR_SUBMISSION", "READY_FOR_REVIEW", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
for v in vs["data"]: print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
v = [x for x in vs["data"] if x["attributes"]["appStoreState"] in EDIT]
if not v:
    s, r = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": "1.2.0"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    v = r["data"]; print("CREEE", s)
else:
    v = v[0]
    if v["attributes"]["versionString"] != "1.2.0":
        s, r = req("PATCH", f"/v1/appStoreVersions/{v['id']}", {"data": {"type": "appStoreVersions", "id": v["id"], "attributes": {"versionString": "1.2.0"}}}, quiet=True)
        print("VERSION -> 1.2.0", s)
s, ls = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
for l in ls["data"]:
    lg = "fr" if l["attributes"]["locale"].startswith("fr") else "en"
    s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"supportUrl": URL[lg][0], "marketingUrl": URL[lg][1]}}}, quiet=True)
    print("URL", l["attributes"]["locale"], s)
s, infos = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
for inf in infos["data"]:
    s, ls = req("GET", f"/v1/appInfos/{inf['id']}/appInfoLocalizations", quiet=True)
    for l in ls["data"]:
        lg = "fr" if l["attributes"]["locale"].startswith("fr") else "en"
        s, r = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"privacyPolicyUrl": URL[lg][2]}}}, quiet=True)
        print("CONFIDENTIALITE", l["attributes"]["locale"], s)
# le dernier build doit être un 1.2.0 traité par Apple
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=1&include=preReleaseVersion", quiet=True)
b = bs["data"][0]; pv = [x for x in bs.get("included", []) if x["type"] == "preReleaseVersions"]
print("DERNIER BUILD", b["attributes"]["version"], pv[0]["attributes"]["version"] if pv else "?", b["attributes"]["processingState"])
if pv and pv[0]["attributes"]["version"] != "1.2.0": raise SystemExit("Le dernier build n'est pas un 1.2.0")
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "envoi_db.py")).read())
