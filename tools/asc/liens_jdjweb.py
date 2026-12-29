# Liens App Store vers jdjweb.app (29 déc 2026, demande de Jeremy) : site marketing et assistance de chaque appli.
# Ne modifie que les versions encore modifiables (en préparation, refusée...). À relancer à chaque nouvelle version.
from asc import req
LIENS = {
  "6850423748": {"fr-FR": ("https://jdjweb.app/qrcodepanda/", "https://jdjweb.app/qrcodepanda/contact/"),
                 "en-US": ("https://jdjweb.app/qrcodepanda/en/", "https://jdjweb.app/qrcodepanda/contact/")},
  "6850404964": {"en-US": ("https://jdjweb.app/jetboxmail/", "https://jdjweb.app/jetboxmail/legal.html")},
  "6849673246": {"fr-FR": ("https://jdjweb.app/dailyblocks/", "https://jdjweb.app/dailyblocks/assistance/"),
                 "en-US": ("https://jdjweb.app/dailyblocks/en/", "https://jdjweb.app/dailyblocks/en/support/")},
}
MODIF = {"PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY"}
for app, par in LIENS.items():
    s, vs = req("GET", f"/v1/apps/{app}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
    for v in vs.get("data", []):
        st = v["attributes"]["appStoreState"]
        if st not in MODIF: print("APP", app, v["attributes"]["versionString"], st, "non modifiable"); continue
        s, ls = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
        for l in ls.get("data", []):
            u = par.get(l["attributes"]["locale"])
            if u:
                s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"marketingUrl": u[0], "supportUrl": u[1]}}}, quiet=True)
                print("APP", app, v["attributes"]["versionString"], l["attributes"]["locale"], s)
