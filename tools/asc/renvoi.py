# Renvoie à la vérification une soumission en UNRESOLVED_ISSUES (22 déc 2026).
from asc import req, APP
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
for x in subs["data"]: print("SUB", x["id"], x["attributes"]["state"])
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
print("VERSION", vs["data"][0]["attributes"]["appStoreState"])
for x in subs["data"]:
    if x["attributes"]["state"] == "UNRESOLVED_ISSUES":
        s, r = req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"submitted": True}}})
        print("ETAT", s, r.get("data", {}).get("attributes", {}).get("state"))
