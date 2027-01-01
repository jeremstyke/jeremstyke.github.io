# Mon suivi bébé : enregistre l'identifiant d'appli com.monsuivibebe.app (1er janv. 2027) et liste les apps existantes.
from asc import req
BID = "com.monsuivibebe.app"
if not req("GET", "/v1/bundleIds?filter[identifier]=" + BID, quiet=True)[1].get("data"):
    req("POST", "/v1/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": BID, "name": "Mon suivi bebe", "platform": "IOS"}}})
for b in req("GET", "/v1/bundleIds?filter[identifier]=" + BID, quiet=True)[1].get("data", []): print("BUNDLE", b["attributes"]["identifier"], b["id"])
s, j = req("GET", "/v1/apps?limit=50", quiet=True)
for a in j.get("data", []): print("APP", a["id"], a["attributes"]["name"], a["attributes"]["bundleId"])
