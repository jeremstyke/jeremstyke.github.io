# Renvoie l'invitation TestFlight à Jeremy pour l'appli (22 déc 2026).
from asc import req, APP
s, t = req("GET", "/v1/betaTesters?filter[email]=jbe.jury@icloud.com", quiet=True)
tid = t["data"][0]["id"]
s, r = req("POST", "/v1/betaTesterInvitations", {"data": {"type": "betaTesterInvitations", "relationships": {
    "app": {"data": {"type": "apps", "id": APP}}, "betaTester": {"data": {"type": "betaTesters", "id": tid}}}}})
print("INVITATION", s)
