# QR Code Panda : versions et état (31 déc 2026)
from asc import req, APP
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
for v in vs["data"]: print("VERSION", v["id"], v["attributes"]["versionString"], v["attributes"]["appStoreState"])
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3", quiet=True)
for b in bs["data"]: print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"], b["attributes"]["uploadedDate"])
