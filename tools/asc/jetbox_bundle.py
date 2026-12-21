# Jetbox Mail : liste les identifiants d'appli et apps, puis enregistre com.jetboxmail.mail (21 déc 2026).
from asc import req
s, j = req("GET", "/v1/bundleIds?limit=200", quiet=True)
for b in j.get("data", []): print("BUNDLE", b["attributes"]["identifier"], b["attributes"]["name"], b["id"])
s, j = req("GET", "/v1/apps?limit=50", quiet=True)
for a in j.get("data", []): print("APP", a["id"], a["attributes"]["name"], a["attributes"]["bundleId"])
if not any(b["attributes"]["identifier"] == "com.jetboxmail.mail" for b in req("GET", "/v1/bundleIds?filter[identifier]=com.jetboxmail.mail", quiet=True)[1].get("data", [])):
    req("POST", "/v1/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": "com.jetboxmail.mail", "name": "Jetbox Mail", "platform": "IOS"}}})
