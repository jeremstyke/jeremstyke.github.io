# QR Code Panda (31 déc 2026, Jeremy) : la description disait « ni publicité », alors que l'appli a des pubs AdMob. On corrige.
from asc import req, APP
R = {
 "en-US": [("PRIVATE BY DESIGN\n- No account, no ads, no tracking\n- Everything is created and saved on your device", "FREE, NO ACCOUNT\n- Free thanks to ads: you choose whether they are personalized\n- No account: everything is created and saved on your device")],
 "fr-FR": [("RESPECT DE LA VIE PRIVÉE\n- Ni compte, ni publicité, ni pistage\n- Tout est créé et enregistré sur votre appareil", "GRATUIT ET SANS COMPTE\n- Gratuit grâce à la publicité : vous choisissez si elle est personnalisée\n- Sans compte : tout est créé et enregistré sur votre appareil")],
}
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
for v in vs["data"]:
    print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    s, j = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
    for l in j["data"]:
        loc, d = l["attributes"]["locale"], l["attributes"].get("description") or ""
        nd = d
        for a, b in R.get(loc, []): nd = nd.replace(a, b)
        low = nd.lower()
        print("AVANT", loc, "no ads" in d.lower() or "ni publicité" in d.lower(), "APRES", "no ads" in low or "ni publicité" in low)
        if nd != d:
            s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"description": nd}}}, quiet=True)
            print("PATCH", loc, s)
