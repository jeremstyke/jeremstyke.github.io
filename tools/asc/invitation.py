# Renvoie l'invitation TestFlight à Jeremy pour l'appli (22 déc 2026).
from asc import req, APP
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
s, t = req("GET", f"/v1/betaGroups/{g['data'][0]['id']}/betaTesters", quiet=True)
tid = [x for x in t["data"] if x["attributes"].get("email") == "jbe.jury@icloud.com"][0]["id"]
print("TID", tid)
s, r = req("POST", "/v1/betaTesterInvitations", {"data": {"type": "betaTesterInvitations", "relationships": {
    "app": {"data": {"type": "apps", "id": APP}}, "betaTester": {"data": {"type": "betaTesters", "id": tid}}}}})
print("INVITATION", s)
