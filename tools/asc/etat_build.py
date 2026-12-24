from asc import req, APP
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3&include=preReleaseVersion", quiet=True)
for b in bs["data"]:
    a = b["attributes"]; print("BUILD", a.get("version"), a.get("processingState"), a.get("expired"), a.get("usesNonExemptEncryption"))
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=3&include=build", quiet=True)
for v in vs["data"]:
    print("VERSION", v["attributes"]["versionString"], v["attributes"].get("appStoreState"), (v["relationships"]["build"].get("data") or {}).get("id"))
