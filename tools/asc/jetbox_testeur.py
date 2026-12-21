# Jetbox Mail : ajoute Jeremy au groupe TestFlight interne (21 déc 2026).
from asc import req, APP
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
gid = g["data"][0]["id"]
s, u = req("GET", "/v1/users?limit=20", quiet=True)
for x in u.get("data", []): print("USER", x["attributes"].get("username"), x["attributes"].get("roles"))
s, t = req("GET", "/v1/betaTesters?filter[email]=jbe.jury@icloud.com", quiet=True)
if t.get("data"):
    req("POST", f"/v1/betaGroups/{gid}/relationships/betaTesters", {"data": [{"type": "betaTesters", "id": t["data"][0]["id"]}]})
else:
    req("POST", "/v1/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": "jbe.jury@icloud.com", "firstName": "Jeremy", "lastName": "Jury"},
        "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": gid}]}}}})
s, t = req("GET", f"/v1/betaGroups/{gid}/betaTesters", quiet=True)
for y in t["data"]: print("TESTER", y["attributes"].get("email"), y["attributes"].get("state"))
