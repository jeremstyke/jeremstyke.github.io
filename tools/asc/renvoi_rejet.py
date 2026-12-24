# Renvoie à Apple une soumission refusée (état UNRESOLVED_ISSUES) après corrections, et annule les soumissions vides.
from asc import req, APP
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=20", quiet=True)
for x in subs["data"]:
    print(x["id"], x["attributes"].get("state"))
for x in subs["data"]:
    st = x["attributes"].get("state")
    if st == "READY_FOR_REVIEW":
        s, it = req("GET", f"/v1/reviewSubmissions/{x['id']}/items", quiet=True)
        if not it["data"]:
            req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"canceled": True}}})
for x in subs["data"]:
    if x["attributes"].get("state") == "UNRESOLVED_ISSUES":
        s, r = req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"submitted": True}}})
        print("RENVOI", x["id"], s)
