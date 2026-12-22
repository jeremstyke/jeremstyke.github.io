# Annule la soumission en UNRESOLVED_ISSUES puis renvoie la version dans une nouvelle soumission (22 déc 2026).
import runpy
from asc import req, APP
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
for x in subs["data"]:
    if x["attributes"]["state"] == "UNRESOLVED_ISSUES":
        s, r = req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"canceled": True}}}, quiet=True)
        print("ANNULE", s, r.get("data", {}).get("attributes", {}).get("state"))
import time; time.sleep(20)
runpy.run_path("jetbox_envoi2.py")
