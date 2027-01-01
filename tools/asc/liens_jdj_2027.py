# 1er janv. 2027 (Jeremy : « tout doit arriver sur jdjweb ») : liens App Store (confidentialité, assistance, site) vers jdjweb.app
# ou le site propre de l'appli (jetboxmail.com), plus jamais jeremstyke.github.io. Versions en vente : intouchables, elles changeront à la prochaine.
from asc import req
J = "https://jdjweb.app"
# appli : {locale: (confidentialité, assistance, site)}
L = {
  "6850423748": {"fr-FR": (J + "/qrcodepanda/confidentialite/", J + "/qrcodepanda/assistance/", J + "/qrcodepanda/"),
                 "en-US": (J + "/qrcodepanda/en/privacy/", J + "/qrcodepanda/en/support/", J + "/qrcodepanda/en/")},
  "6850404964": {"en-US": ("https://jetboxmail.com/privacy/", "https://jetboxmail.com/support/", "https://jetboxmail.com/")},
  "6854930624": {"fr-FR": (J + "/hopl/confidentialite/", J + "/hopl/assistance/", J + "/hopl/"),
                 "en-US": (J + "/hopl/en/privacy/", J + "/hopl/en/support/", J + "/hopl/en/")},
  "6849673246": {"fr-FR": (J + "/dailyblocks/confidentialite/", J + "/dailyblocks/assistance/", J + "/dailyblocks/"),
                 "en-US": (J + "/dailyblocks/en/privacy/", J + "/dailyblocks/en/support/", J + "/dailyblocks/en/")},
}
for app, par in L.items():
    s, infos = req("GET", f"/v1/apps/{app}/appInfos", quiet=True)
    for inf in infos.get("data", []):
        st = inf["attributes"].get("appStoreState") or inf["attributes"].get("state")
        if st == "READY_FOR_SALE": continue
        s, locs = req("GET", f"/v1/appInfos/{inf['id']}/appInfoLocalizations", quiet=True)
        for l in locs.get("data", []):
            loc = l["attributes"]["locale"]
            if loc in par and l["attributes"].get("privacyPolicyUrl") != par[loc][0]:
                s, _ = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"privacyPolicyUrl": par[loc][0]}}})
                print("PRIVACY", app, st, loc, s)
    s, vs = req("GET", f"/v1/apps/{app}/appStoreVersions?filter[platform]=IOS&limit=3", quiet=True)
    for v in vs.get("data", []):
        st = v["attributes"]["appStoreState"]
        if st in ("READY_FOR_SALE", "REPLACED_WITH_NEW_VERSION", "REMOVED_FROM_SALE"): continue
        s, vl = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
        for l in vl.get("data", []):
            loc = l["attributes"]["locale"]
            if loc not in par: continue
            at = {"supportUrl": par[loc][1], "marketingUrl": par[loc][2]}
            if l["attributes"].get("supportUrl") == at["supportUrl"] and l["attributes"].get("marketingUrl") == at["marketingUrl"]: continue
            s, _ = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": at}})
            print("VERSION", app, v["attributes"]["versionString"], st, loc, s)
print("FIN")
