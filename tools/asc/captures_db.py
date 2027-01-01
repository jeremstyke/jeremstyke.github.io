# Lecture seule : miniatures des captures iPhone de Daily Blocks 1.2.0 (en attente), imprimées en base64 dans le journal.
import requests, base64
from asc import req
APP = "6849673246"
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=1", quiet=True)
v = vs["data"][0]
s, vl = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
for l in vl["data"]:
    s, sets = req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets", quiet=True)
    for se in sets["data"]:
        if se["attributes"]["screenshotDisplayType"] != "APP_IPHONE_67": continue
        s, sh = req("GET", f"/v1/appScreenshotSets/{se['id']}/appScreenshots", quiet=True)
        for i, x in enumerate(sh["data"]):
            u = x["attributes"]["imageAsset"]["templateUrl"].replace("{w}", "300").replace("{h}", "650").replace("{f}", "jpg")
            print("IMG%d %s" % (i + 1, base64.b64encode(requests.get(u, timeout=30).content).decode()))
