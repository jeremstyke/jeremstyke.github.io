from asc import *
st, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
for s in subs["data"]:
    print("SOUMISSION", s["id"], s["attributes"]["state"])
    if s["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW"):
        req("PATCH", f"/v1/reviewSubmissions/{s['id']}", {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}}, quiet=True)
