# QR Code Panda 1.1.1 (29 déc 2026) : crée la version, met les nouveautés (EN, FR), attache le build 1.1.1 et l'envoie à Apple.
import time
from asc import req, APP
V = "1.1.1"
NOUV = {"en-US": "Smoother experience and small fixes.", "fr-FR": "Expérience plus fluide et petites corrections."}
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
v = next((x for x in vs["data"] if x["attributes"]["versionString"] == V), None)
if not v:
    s, r = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": V}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    v = r["data"]
print("VERSION", v["id"], v["attributes"]["appStoreState"])
s, locs = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
for l in locs["data"]:
    t = NOUV.get(l["attributes"]["locale"])
    if t:
        s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"whatsNew": t}}}, quiet=True)
        print("NOUVEAUTES", l["attributes"]["locale"], s)
b = None
for _ in range(60):
    s, bs = req("GET", f"/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]={V}&sort=-uploadedDate&limit=1", quiet=True)
    if bs.get("data") and bs["data"][0]["attributes"]["processingState"] == "VALID":
        b = bs["data"][0]; break
    print("BUILD en attente", bs["data"][0]["attributes"]["processingState"] if bs.get("data") else "aucun")
    time.sleep(30)
if not b: raise SystemExit("PAS DE BUILD PRET")
req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
s, r = req("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
print("BUILD", b["attributes"]["version"], s)
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
dr = [x for x in subs["data"] if x["attributes"]["state"] == "READY_FOR_REVIEW"]
if dr: sid = dr[0]["id"]
else:
    s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True); sid = r["data"]["id"]
req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
