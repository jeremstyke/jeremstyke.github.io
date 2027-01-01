# Lecture seule : jeux de captures de la version CVLibre en vente (type d'écran, nombre, noms de fichiers).
from asc import req
APP = "6846212912"
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=2", quiet=True)
for v in vs["data"]:
    print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
    s, vl = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
    for l in vl["data"]:
        s, sets = req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets", quiet=True)
        for st in sets.get("data", []):
            s, sh = req("GET", f"/v1/appScreenshotSets/{st['id']}/appScreenshots", quiet=True)
            names = [x["attributes"].get("fileName") for x in sh.get("data", [])]
            print(" ", l["attributes"]["locale"], st["attributes"]["screenshotDisplayType"], len(names), names[:5])
