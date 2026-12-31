# État des derniers builds CVLibre (31 déc 2026)
from asc import req, APP
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=4", quiet=True)
for b in bs["data"]: print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"], b["attributes"]["uploadedDate"])
