# Mon suivi bébé : groupe TestFlight interne + testeurs (1er janv. 2027). Emails en argument : TESTEURS="a@b.c,d@e.f"
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
EMAILS = [e.strip() for e in os.environ.get("TESTEURS", "jbe.jury@icloud.com").split(",") if e.strip()]
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
grp = [x for x in g.get("data", []) if x["attributes"].get("isInternalGroup")]
if grp:
    gid = grp[0]["id"]
else:
    s, r = req("POST", "/v1/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Interne", "isInternalGroup": True, "hasAccessToAllBuilds": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    gid = r["data"]["id"]
print("GROUPE", gid)
for email in EMAILS:
    s, t = req("GET", "/v1/betaTesters?filter[email]=" + email, quiet=True)
    if t.get("data"):
        req("POST", f"/v1/betaGroups/{gid}/relationships/betaTesters", {"data": [{"type": "betaTesters", "id": t["data"][0]["id"]}]})
    else:
        req("POST", "/v1/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": email},
            "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": gid}]}}}})
s, t = req("GET", f"/v1/betaGroups/{gid}/betaTesters", quiet=True)
for y in t.get("data", []): print("TESTER", y["attributes"].get("email"), y["attributes"].get("state"))
s, b = req("GET", f"/v1/builds?filter[app]={APP}&limit=3", quiet=True)
for x in b.get("data", []): print("BUILD", x["attributes"].get("version"), x["attributes"].get("processingState"))
