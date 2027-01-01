# Hopl : groupe TestFlight interne + Jeremy comme testeur (1er janv. 2027).
from asc import req, APP
s, u = req("GET", "/v1/users?limit=20", quiet=True)
USERS = [x["attributes"].get("username") for x in u.get("data", [])]
print("USERS", USERS)
EMAIL = USERS[0] if USERS else "jbe.jury@icloud.com"
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
grp = [x for x in g.get("data", []) if x["attributes"].get("isInternalGroup")]
if grp:
    gid = grp[0]["id"]
else:
    s, r = req("POST", "/v1/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Interne", "isInternalGroup": True, "hasAccessToAllBuilds": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    gid = r["data"]["id"]
print("GROUPE", gid)
s, t = req("GET", "/v1/betaTesters?filter[email]=" + EMAIL, quiet=True)
if t.get("data"):
    req("POST", f"/v1/betaGroups/{gid}/relationships/betaTesters", {"data": [{"type": "betaTesters", "id": t["data"][0]["id"]}]})
else:
    req("POST", "/v1/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": EMAIL, "firstName": "Jeremy", "lastName": "Jury"},
        "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": gid}]}}}})
s, t = req("GET", f"/v1/betaGroups/{gid}/betaTesters", quiet=True)
for y in t.get("data", []): print("TESTER", y["attributes"].get("email"), y["attributes"].get("state"))
s, b = req("GET", f"/v1/builds?filter[app]={APP}&limit=3", quiet=True)
for x in b.get("data", []): print("BUILD", x["attributes"].get("version"), x["attributes"].get("processingState"))
