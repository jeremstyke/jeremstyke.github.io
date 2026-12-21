# Jetbox Mail : état du build et testeurs TestFlight (21 déc 2026).
from asc import req, APP
s, j = req("GET", f"/v1/builds?filter[app]={APP}&include=buildBetaDetail", quiet=True)
for b in j["data"]: print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"], b["attributes"].get("expired"))
for x in j.get("included", []): print("BETA", x["attributes"])
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
for x in g["data"]:
    print("GROUP", x["id"], x["attributes"]["name"], x["attributes"]["isInternalGroup"], x["attributes"].get("hasAccessToAllBuilds"))
    s, t = req("GET", f"/v1/betaGroups/{x['id']}/betaTesters", quiet=True)
    for y in t["data"]: print("  TESTER", y["attributes"].get("email"), y["attributes"].get("state"))
