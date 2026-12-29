# Liste, pour chaque appli, l'état de la dernière version et ses liens (marketing, assistance, confidentialité) par langue (29 déc 2026).
from asc import req
s, j = req("GET", "/v1/apps?limit=50", quiet=True)
for a in j.get("data", []):
    print("\nAPP", a["id"], a["attributes"]["name"], a["attributes"]["bundleId"])
    s, vs = req("GET", f"/v1/apps/{a['id']}/appStoreVersions?filter[platform]=IOS&limit=3", quiet=True)
    for v in vs.get("data", [])[:2]:
        print("  VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"], v["id"])
        s, ls = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
        for l in ls.get("data", []):
            at = l["attributes"]; print("    ", at["locale"], "| marketing:", at.get("marketingUrl"), "| assistance:", at.get("supportUrl"))
    s, ai = req("GET", f"/v1/apps/{a['id']}/appInfos", quiet=True)
    for inf in ai.get("data", [])[:1]:
        s, ls = req("GET", f"/v1/appInfos/{inf['id']}/appInfoLocalizations", quiet=True)
        for l in ls.get("data", []): print("    INFO", l["attributes"]["locale"], "| confidentialité:", l["attributes"].get("privacyPolicyUrl"))
