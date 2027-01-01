# Lecture seule (1er janv. 2027) : captures de toutes les versions en attente chez Apple, téléchargées dans sortie/ pour les vérifier.
import os, requests
from asc import req
ATT = {"WAITING_FOR_REVIEW", "IN_REVIEW", "PREPARE_FOR_SUBMISSION", "READY_FOR_REVIEW"}
s, apps = req("GET", "/v1/apps?limit=50", quiet=True)
for a in apps["data"]:
    nom = a["attributes"]["name"].split(" ")[0].replace(":", "")
    s, vs = req("GET", f"/v1/apps/{a['id']}/appStoreVersions?filter[platform]=IOS&limit=3", quiet=True)
    for v in vs.get("data", []):
        st = v["attributes"]["appStoreState"]
        if st not in ATT: continue
        print("APPLI", a["attributes"]["name"], v["attributes"]["versionString"], st)
        s, vl = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
        for l in vl["data"]:
            loc = l["attributes"]["locale"]
            s, sets = req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets", quiet=True)
            for se in sets.get("data", []):
                t = se["attributes"]["screenshotDisplayType"]
                s, sh = req("GET", f"/v1/appScreenshotSets/{se['id']}/appScreenshots", quiet=True)
                print("  ", loc, t, len(sh.get("data", [])), [x["attributes"].get("fileName") for x in sh.get("data", [])])
                for i, x in enumerate(sh.get("data", [])):
                    ia = x["attributes"].get("imageAsset") or {}
                    u = (ia.get("templateUrl") or "").replace("{w}", "600").replace("{h}", "1300").replace("{f}", "png")
                    if not u: continue
                    d = f"sortie/{nom}"; os.makedirs(d, exist_ok=True)
                    try: open(f"{d}/{loc}_{t}_{i+1}.png", "wb").write(requests.get(u, timeout=30).content)
                    except Exception as e: print("ERREUR", u, e)
