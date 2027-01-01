# Mon suivi bébé : ajoute les utilisateurs App Store Connect (Jeremy) au groupe TestFlight interne (2 janv. 2027)
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
s, u = req("GET", "/v1/users?limit=20", quiet=True)
users = [(x["id"], x["attributes"].get("username")) for x in u.get("data", [])]
print("USERS", users)
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
grp = [x for x in g.get("data", []) if x["attributes"].get("isInternalGroup")]
gid = grp[0]["id"]
for uid, email in users:
    s, t = req("GET", "/v1/betaTesters?filter[email]=" + email + "&include=betaGroups", quiet=True)
    print("EXISTANT", email, [(x["id"], x["attributes"].get("inviteType")) for x in t.get("data", [])])
    s, r = req("POST", "/v1/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": email},
        "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": gid}]}}}})
    print("AJOUT", email, s)
s, t = req("GET", f"/v1/betaGroups/{gid}/betaTesters", quiet=True)
for y in t.get("data", []): print("TESTER_INTERNE", y["attributes"].get("email"), y["attributes"].get("state"))
s, b = req("GET", f"/v1/betaGroups/{gid}/builds", quiet=True)
print("BUILDS_INTERNE", [x["attributes"].get("version") for x in b.get("data", [])])
