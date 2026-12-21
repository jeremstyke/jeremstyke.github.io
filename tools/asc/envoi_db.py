# Daily Blocks 1.1 : met le dernier build, ajoute version + classements + succès à une soumission et l'envoie à Apple
import os, time
from asc import *
NB = os.environ.get("BUILD", "")
st, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
v = [x for x in vs["data"] if x["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "READY_FOR_REVIEW", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")][0]
print("VERSION", v["id"], v["attributes"]["versionString"], v["attributes"]["appStoreState"])
st, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3&include=preReleaseVersion", quiet=True)
for b in bs["data"]: print("BUILD", b["id"], b["attributes"]["version"], b["attributes"]["processingState"])
b = [x for x in bs["data"] if x["attributes"]["version"] == NB] if NB else bs["data"][:1]
if not b or b[0]["attributes"]["processingState"] != "VALID": raise SystemExit("Build pas encore prêt")
b = b[0]
req("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}}, quiet=True)
# conformité export (pas de chiffrement non exempté)
if b["attributes"].get("usesNonExemptEncryption") is None:
    req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
st, gc = req("GET", f"/v1/apps/{APP}/gameCenterDetail", quiet=True); gid = gc["data"]["id"]
items = [("appStoreVersion", "appStoreVersions", v["id"])]
st, lbs = req("GET", f"/v1/gameCenterDetails/{gid}/gameCenterLeaderboardsV2?limit=20", quiet=True)
for lb in lbs["data"]:
    st, x = req("GET", f"/v2/gameCenterLeaderboards/{lb['id']}/versions", quiet=True)
    for ver in x["data"]: items.append(("gameCenterLeaderboardVersion", "gameCenterLeaderboardVersions", ver["id"]))
st, ach = req("GET", f"/v1/gameCenterDetails/{gid}/gameCenterAchievementsV2?limit=50", quiet=True)
for a in ach["data"]:
    st, x = req("GET", f"/v2/gameCenterAchievements/{a['id']}/versions", quiet=True)
    for ver in x["data"]: items.append(("gameCenterAchievementVersion", "gameCenterAchievementVersions", ver["id"]))
print("ELEMENTS", len(items))
for _ in range(20):
    st, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
    if not any(s["attributes"]["state"] in ("CANCELING",) for s in subs["data"]): break
    print("attente annulation..."); time.sleep(15)
dr = [s for s in subs["data"] if s["attributes"]["state"] == "READY_FOR_REVIEW"]
if dr: sid = dr[0]["id"]
else:
    st, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}); sid = r["data"]["id"]
print("SOUMISSION", sid)
for rel, typ, i in items:
    st, r = req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, rel: {"data": {"type": typ, "id": i}}}}}, quiet=True)
    print("AJOUT", rel, i, st)
st, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
