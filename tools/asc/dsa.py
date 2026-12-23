# Cherche le statut DSA (commerçant) dans l'API (23 déc 2026).
from asc import req, APP
s, a = req("GET", f"/v1/apps/{APP}", quiet=True)
print("APP_ATTR", a["data"]["attributes"])
print("APP_REL", list(a["data"]["relationships"].keys()))
s, i = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
for x in i["data"]: print("INFO_ATTR", x["attributes"]); print("INFO_REL", list(x["relationships"].keys()))
for p in ["/v1/apps/6846212912", ]:
    s, c = req("GET", p, quiet=True); print("CV_ATTR", {k: v for k, v in c["data"]["attributes"].items() if "trade" in k.lower() or "dsa" in k.lower() or "compliance" in k.lower()})
