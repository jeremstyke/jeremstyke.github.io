# Jetbox Mail : retire la Chine continentale (formulaires de conformité chinois IA/sécurité), puis envoie à Apple (22 déc 2026).
from asc import req, APP
s, av = req("GET", f"/v1/apps/{APP}/appAvailabilityV2", quiet=True)
aid = av["data"]["id"]
nxt = f"/v2/appAvailabilities/{aid}/territoryAvailabilities?limit=200&include=territory"
while nxt:
    s, t = req("GET", nxt, quiet=True)
    for x in t["data"]:
        if x["relationships"]["territory"]["data"]["id"] == "CHN":
            s, r = req("PATCH", f"/v1/territoryAvailabilities/{x['id']}", {"data": {"type": "territoryAvailabilities", "id": x["id"], "attributes": {"available": False}}}, quiet=True)
            print("CHINE", s, r.get("data", {}).get("attributes"))
    nxt = t.get("links", {}).get("next")
import runpy; runpy.run_path("jetbox_envoi2.py")
