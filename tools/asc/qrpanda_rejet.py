# Refus Apple du 24 déc 2026 (QR Code Panda 1.1.0) : sous-titre sans mention de prix, notes pour la revue (QR de test, demande de suivi).
import re
from asc import req, APP

s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
for inf in j["data"]:
    s, locs = req("GET", f"/v1/appInfos/{inf['id']}/appInfoLocalizations", quiet=True)
    for l in locs["data"]:
        st = l["attributes"].get("subtitle") or ""
        print(inf["attributes"].get("appStoreState") or inf["attributes"].get("state"), l["attributes"]["locale"], "|", st)
        neuf = re.sub(r"(?i)\b(free|gratuit[es]*|gratis|kostenlos|gratuito|gratuita)\b\s*", "", st).strip()
        neuf = neuf[:1].upper() + neuf[1:] if neuf else neuf
        if neuf != st:
            s, r = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"subtitle": neuf}}}, quiet=True)
            print("  ->", neuf, s)

s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
v = [x for x in vs["data"] if x["attributes"]["versionString"] == "1.1.0"][0]
print("version", v["attributes"].get("appStoreState"))
notes = ("How to test the QR scanner: open this test QR code on another screen and scan it with the Scanner tab: "
 "https://jeremstyke.github.io/qrcodepanda/review-qr.png (it opens https://qrcodegratuit.org/). "
 "You can also create a QR code in the app (Create tab), then display it on another device and scan it. "
 "No account or login is needed. "
 "App Tracking Transparency: the system tracking permission request is shown on first launch, before any ad or tracking data is loaded. "
 "Screen recording on a physical iPhone (fresh install of build 1.1.0 (3)): https://jeremstyke.github.io/qrcodepanda/review/att-1.1.0.mp4 "
 "If tracking was already decided on the review device, reset it in Settings > Privacy & Security > Tracking, then reinstall the app.")
s, d = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail", quiet=True)
if d and d.get("data"):
    s, r = req("PATCH", f"/v1/appStoreReviewDetails/{d['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": d["data"]["id"], "attributes": {"notes": notes, "demoAccountRequired": False}}}, quiet=True)
else:
    s, r = req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": {"notes": notes, "demoAccountRequired": False}, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}}, quiet=True)
print("notes", s)
