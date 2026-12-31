# 31 déc 2026 (Jeremy) : les liens App Store de QR Code Panda et Jetbox Mail (assistance, site web, confidentialité)
# mènent vers leur mini-site sur jdjweb.app. CVLibre et Qui offre à qui gardent leur propre site.
# Seules les versions et fiches modifiables changent ; une version déjà en vente garde ses liens jusqu'à la prochaine.
from asc import req

J = "https://jdjweb.app"
URLS = {
 "qr": {"fr": (J + "/qrcodepanda/assistance/", J + "/qrcodepanda/", J + "/qrcodepanda/confidentialite/"),
        "en": (J + "/qrcodepanda/en/support/", J + "/qrcodepanda/en/", J + "/qrcodepanda/en/privacy/")},
 "jb": {"fr": (J + "/jetboxmail/support/", J + "/jetboxmail/", J + "/jetboxmail/privacy/"),
        "en": (J + "/jetboxmail/support/", J + "/jetboxmail/", J + "/jetboxmail/privacy/")},
}
EDIT = {"PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "WAITING_FOR_REVIEW", "INVALID_BINARY"}

s, apps = req("GET", "/v1/apps?limit=50", quiet=True)
for a in apps["data"]:
    b = a["attributes"]["bundleId"].lower(); nom = a["attributes"]["name"]
    cle = "jb" if "jetbox" in b else "qr" if ("qr" in b or "panda" in b) else None
    if not cle: continue
    print("==", nom, b, a["id"])
    s, vs = req("GET", f"/v1/apps/{a['id']}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
    for v in vs["data"]:
        st = v["attributes"]["appStoreState"]
        print("VERSION", v["attributes"]["versionString"], st)
        if st not in EDIT: continue
        s, ls = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
        for l in ls["data"]:
            lg = "fr" if l["attributes"]["locale"].startswith("fr") else "en"
            sup, mkt, _ = URLS[cle][lg]
            s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"supportUrl": sup, "marketingUrl": mkt}}}, quiet=True)
            print("  URL", l["attributes"]["locale"], s)
    s, infos = req("GET", f"/v1/apps/{a['id']}/appInfos", quiet=True)
    for inf in infos["data"]:
        s, ls = req("GET", f"/v1/appInfos/{inf['id']}/appInfoLocalizations", quiet=True)
        for l in ls["data"]:
            lg = "fr" if l["attributes"]["locale"].startswith("fr") else "en"
            s, r = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"privacyPolicyUrl": URLS[cle][lg][2]}}}, quiet=True)
            print("  CONFIDENTIALITE", inf["attributes"].get("appStoreState") or inf["attributes"].get("state"), l["attributes"]["locale"], s, "(409 = fiche en vente, change à la prochaine version)" if s == 409 else "")
