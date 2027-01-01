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
            u = x["attributes"]["imageAsset"]["templateUrl"].replace("{w}", "230").replace("{h}", "500").replace("{f}", "jpg")
            b = base64.b64encode(requests.get(u, timeout=30).content).decode()
            print("LEN", i + 1, len(b), u[:60], flush=True)
            for k in range(0, len(b), 3000): print("IMG%d:%03d:%s" % (i + 1, k // 3000, b[k:k + 3000]), flush=True)
