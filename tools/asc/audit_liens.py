# Audit des liens App Store de toutes les applis (1er janv. 2027) : confidentialité, assistance, site. Lecture seule.
from asc import req
s, apps = req("GET", "/v1/apps?limit=50", quiet=True)
for a in apps["data"]:
    aid, nom = a["id"], a["attributes"]["name"]
    s, infos = req("GET", f"/v1/apps/{aid}/appInfos", quiet=True)
    for inf in infos.get("data", [])[:2]:
        s, locs = req("GET", f"/v1/appInfos/{inf['id']}/appInfoLocalizations", quiet=True)
        for l in locs.get("data", []):
            print("INFO", nom, inf["attributes"].get("appStoreState") or inf["attributes"].get("state"), l["attributes"]["locale"], "privacy=", l["attributes"].get("privacyPolicyUrl"))
    s, vs = req("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS&limit=2", quiet=True)
    for v in vs.get("data", []):
        s, vl = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
        for l in vl.get("data", []):
            print("VERS", nom, v["attributes"]["versionString"], v["attributes"]["appStoreState"], l["attributes"]["locale"], "support=", l["attributes"].get("supportUrl"), "site=", l["attributes"].get("marketingUrl"))
