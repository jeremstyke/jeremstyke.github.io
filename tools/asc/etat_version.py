# État de la version en cours et de sa soumission (31 déc 2026)
from asc import req, APP
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=2&include=build", quiet=True)
for v in vs["data"]: print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
for b in vs.get("included", []): print("BUILD", b["attributes"].get("version"))
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=3", quiet=True)
for x in subs["data"]: print("SOUMISSION", x["attributes"]["state"], x["attributes"].get("submittedDate"))
