# QR Code Panda 1.2.0 (31 déc 2026, Jeremy : « tu peux envoyer le build ») : attache le dernier build 1.2.0 traité,
# met les notes et le compte de démonstration pour Apple (QR codes dynamiques : connexion par code e-mail), puis envoie.
# Le code du compte de test arrive par BUILD (entrée du workflow) ; il est changé après la vérification d'Apple.
import os, time
from asc import req, APP
V = "1.2.0"
CODE = os.environ.get("BUILD", "").strip()
NOTES = ("Dynamic QR codes (new in 1.2.0) need a free account. Sign in with the demo account: in the Stats tab tap Sign in, "
         "enter the email test@qrcodegratuit.org, tap Send the code, then enter the code given as the password below (no email is sent for this account). "
         "Static QR codes work without an account. In the Stats tab, a short rewarded video unlocks the stats for 24 hours; "
         "if no video is available, the stats open anyway. Ads are shown by Google AdMob, with the App Tracking Transparency prompt.")
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
v = next((x for x in vs["data"] if x["attributes"]["versionString"] == V), None)
if not v: raise SystemExit("version 1.2.0 absente : lancer qrpanda_120_fiche.py")
print("VERSION", v["attributes"]["appStoreState"])
b = None
for _ in range(40):
    s, bs = req("GET", f"/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]={V}&sort=-uploadedDate&limit=1", quiet=True)
    if bs.get("data") and bs["data"][0]["attributes"]["processingState"] == "VALID": b = bs["data"][0]; break
    time.sleep(30)
if not b: raise SystemExit("PAS DE BUILD PRET")
req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
s, r = req("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}}, quiet=True)
print("BUILD", b["attributes"]["version"], s)
s, d = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail", quiet=True)
att = {"notes": NOTES, "demoAccountRequired": True, "demoAccountName": "test@qrcodegratuit.org", "demoAccountPassword": CODE}
if d.get("data"):
    s, r = req("PATCH", f"/v1/appStoreReviewDetails/{d['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": d["data"]["id"], "attributes": att}}, quiet=True)
else:
    s, r = req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": att, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}}, quiet=True)
print("NOTES", s, "" if s in (200, 201) else str(r)[:300])
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
dr = [x for x in subs["data"] if x["attributes"]["state"] == "READY_FOR_REVIEW"]
if dr: sid = dr[0]["id"]
else:
    s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True); sid = r["data"]["id"]
s, r = req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}}, quiet=True)
print("AJOUT", s, "" if s in (200, 201) else str(r)[:400])
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, quiet=True)
print("ETAT", s, r.get("data", {}).get("attributes", {}).get("state"), "" if s == 200 else str(r)[:600])
