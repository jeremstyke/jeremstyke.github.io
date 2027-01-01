# QR Code Panda 1.2.0 (1er janv. 2027, Jeremy : « S'il faut retirer et renvoyer fais-le ») : retire la version de la file,
# remplace les captures iPhone et iPad (statique ou dynamique, onglet Stats, nouvel accueil) et la renvoie.
import os, glob, hashlib, time, requests
from asc import req, APP
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
v = [x for x in vs["data"] if x["attributes"]["versionString"] == "1.2.0"][0]; vid = v["id"]; print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
for x in subs["data"]:
    if x["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW", "UNRESOLVED_ISSUES"):
        s, r = req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"canceled": True}}}, quiet=True)
        print("ANNULE", s)
for _ in range(40):
    s, v = req("GET", f"/v1/appStoreVersions/{vid}", quiet=True); st = v["data"]["attributes"]["appStoreState"]
    print("ETAT VERSION", st)
    if st in ("DEVELOPER_REJECTED", "PREPARE_FOR_SUBMISSION", "REJECTED"): break
    time.sleep(10)
s, ls = req("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations", quiet=True)
def upload(loc, kind, files):
    s, j = req("GET", f"/v1/appStoreVersionLocalizations/{loc}/appScreenshotSets", quiet=True)
    for st in j["data"]:
        if st["attributes"]["screenshotDisplayType"] == kind: req("DELETE", f"/v1/appScreenshotSets/{st['id']}", quiet=True)
    s, st = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": kind},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc}}}}}, quiet=True)
    for f in files:
        b = open(f, "rb").read()
        s, sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(b)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": st["data"]["id"]}}}}}, quiet=True)
        for op in sc["data"]["attributes"]["uploadOperations"]:
            requests.request(op["method"], op["url"], headers={h["name"]: h["value"] for h in op["requestHeaders"]}, data=b[op["offset"]:op["offset"] + op["length"]])
        req("PATCH", f"/v1/appScreenshots/{sc['data']['id']}", {"data": {"type": "appScreenshots", "id": sc["data"]["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}}, quiet=True)
        print("SHOT", kind, os.path.basename(f))
for l in ls["data"]:
    print("LOCALE", l["attributes"]["locale"])
    lg = "fr" if l["attributes"]["locale"].startswith("fr") else "en"
    upload(l["id"], "APP_IPHONE_67", sorted(glob.glob(f"qrpanda120/phone_{lg}_*.png")))
    upload(l["id"], "APP_IPAD_PRO_3GEN_129", sorted(glob.glob(f"qrpanda120/ipad_{lg}_*.png")))
# attendre la fin du traitement des images
for _ in range(30):
    bad = 0
    for l in ls["data"]:
        s, j = req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets?include=appScreenshots", quiet=True)
        for x in j.get("included", []):
            st = (x["attributes"].get("assetDeliveryState") or {}).get("state")
            if st != "COMPLETE": bad += 1
            if st == "FAILED": print("ECHEC", x["attributes"]["fileName"])
    print("EN TRAITEMENT", bad)
    if bad == 0: break
    time.sleep(10)
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&filter[state]=READY_FOR_REVIEW&limit=5", quiet=True)
if subs.get("data"): sid = subs["data"][0]["id"]
else:
    s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True); sid = r["data"]["id"]
s, _ = req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}}, quiet=True)
print("ITEM", s)
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, quiet=True)
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
