# Disponibilité par pays d'une appli (23 déc 2026).
from asc import req, APP
s, a = req("GET", f"/v1/apps/{APP}/appAvailabilityV2", quiet=True)
print("DISPO", s, a.get("data", {}).get("attributes"))
aid = a["data"]["id"]
non, oui = [], []
url = f"/v2/appAvailabilities/{aid}/territoryAvailabilities?limit=200&include=territory"
while url:
    s, t = req("GET", url, quiet=True)
    for x in t.get("data", []):
        ter = x["relationships"]["territory"]["data"]["id"]
        at = x["attributes"]
        (oui if at.get("available") else non).append(f"{ter}:{at.get('contentStatuses')}")
    nxt = t.get("links", {}).get("next")
    url = nxt.split("/v1", 1)[-1] if nxt and "/v1" in nxt else (nxt.split(".com", 1)[-1] if nxt else None)
EU = ["FRA","DEU","BEL","ITA","ESP","NLD","PRT","AUT","IRL","POL","SWE","DNK","FIN","LUX","GRC","CZE","ROU","HUN","SVK","SVN","HRV","BGR","LTU","LVA","EST","CYP","MLT"]
print("OUI", len(oui), "NON", len(non))
print("EUROPE", [x for x in oui + non if x.split(":")[0] in EU][:30])
print("NON", non[:40])
