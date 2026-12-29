# Culture G : enregistre l'identifiant d'appli com.jeremstyke.cultureg avec Game Center (29 déc 2026).
from asc import req
B = "com.jeremstyke.cultureg"
s, j = req("GET", "/v1/bundleIds?filter[identifier]=" + B, quiet=True)
d = [x for x in j.get("data", []) if x["attributes"]["identifier"] == B]
if not d:
    s, r = req("POST", "/v1/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": B, "name": "Culture G", "platform": "IOS"}}})
    bid = r["data"]["id"]
else:
    bid = d[0]["id"]
print("BUNDLE", bid)
req("POST", "/v1/bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": {"capabilityType": "GAME_CENTER"}, "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": bid}}}}})
s, j = req("GET", "/v1/apps?limit=50", quiet=True)
for a in j.get("data", []): print("APP", a["id"], a["attributes"]["name"], a["attributes"]["bundleId"])
