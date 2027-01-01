# Jetbox Mail (1er janv. 2027, Jeremy : « remplace tout de suite ») : retire la 1.0 de la file d'Apple, la renomme 1.0.1,
# y attache le dernier build 1.0.1 (nom choisi réservé au téléphone, privé) et la renvoie à Apple.
import time
from asc import req, APP
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
v = vs["data"][0]; vid = v["id"]; print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
for x in subs["data"]:
    if x["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW", "UNRESOLVED_ISSUES"):
        s, r = req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"canceled": True}}}, quiet=True)
        print("ANNULE", s, r.get("data", {}).get("attributes", {}).get("state"))
for _ in range(30):
    s, v = req("GET", f"/v1/appStoreVersions/{vid}", quiet=True); st = v["data"]["attributes"]["appStoreState"]
    print("ETAT VERSION", st)
    if st in ("DEVELOPER_REJECTED", "PREPARE_FOR_SUBMISSION", "REJECTED"): break
    time.sleep(10)
s, r = req("PATCH", f"/v1/appStoreVersions/{vid}", {"data": {"type": "appStoreVersions", "id": vid, "attributes": {"versionString": "1.0.1"}}}, quiet=True)
print("RENOMMEE", s)
bid = None
for _ in range(40):
    s, bs = req("GET", f"/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]=1.0.1&sort=-uploadedDate&limit=1", quiet=True)
    d = bs.get("data") or []
    if d: print("BUILD", d[0]["attributes"]["version"], d[0]["attributes"]["processingState"])
    if d and d[0]["attributes"]["processingState"] == "VALID": bid = d[0]["id"]; break
    time.sleep(30)
if not bid: raise SystemExit("pas de build 1.0.1")
s, bd = req("GET", f"/v1/builds/{bid}", quiet=True)
if bd["data"]["attributes"].get("usesNonExemptEncryption") is None:
    req("PATCH", f"/v1/builds/{bid}", {"data": {"type": "builds", "id": bid, "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
s, r = req("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}}, quiet=True)
print("BUILD ATTACHE", s)
s, rd = req("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail", quiet=True)
if s == 200 and rd.get("data"):
    n = rd["data"]["attributes"].get("notes") or ""
    add = "Chosen names: when a user picks a custom name (My addresses > Choose a name), it is reserved for that iPhone through an anonymous identifier (no account, no email, no personal data), so only that device can read its inbox. One chosen name per iPhone. Random addresses stay open to anyone who knows them, as the app explains."
    if "Chosen names" not in n:
        s, _ = req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": {"notes": (n + "\n\n" + add).strip()[:3900]}}}, quiet=True)
        print("NOTES", s)
time.sleep(5)
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&filter[state]=READY_FOR_REVIEW&limit=5", quiet=True)
if subs.get("data"): sid = subs["data"][0]["id"]
else:
    s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True); sid = r["data"]["id"]
s, _ = req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}, quiet=True)
print("ITEM", s)
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, quiet=True)
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
