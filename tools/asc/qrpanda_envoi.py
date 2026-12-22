# QR Code Panda : sous-titre français, puis envoi à Apple (22 déc 2026).
import runpy
from asc import req, APP
s, ai = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
for info in ai["data"]:
    s, k = req("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations?limit=50", quiet=True)
    for l in k["data"]:
        if l["attributes"]["locale"] == "fr-FR":
            s, r = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"subtitle": "Créer et scanner des QR codes", "privacyPolicyUrl": "https://jeremstyke.github.io/qrcodepanda/privacy/"}}}, quiet=True)
            print("SOUSTITRE FR", s)
runpy.run_path("jetbox_envoi2.py")
