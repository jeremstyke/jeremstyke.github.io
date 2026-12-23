# QR Code Panda 1.1.0 (23 déc 2026) : pub AdMob. Crée la version 1.1.0, met les nouveautés (EN, FR),
# classement par âge « Publicité = oui », attache le dernier build 1.1.0.
# N'envoie pas : l'envoi se fait ensuite avec jetbox_envoi2.py.
import time
from asc import req, APP

NOUV = {"en-US": "QR Code Panda stays free thanks to ads. You choose whether ads are personalized, and you can change it any time in My QR codes.",
        "fr-FR": "QR Code Panda reste gratuit grâce à la publicité. Vous choisissez si les pubs sont personnalisées, et pouvez changer d'avis à tout moment dans Mes QR codes."}

# 1) Version 1.1.0
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
v = next((x for x in vs["data"] if x["attributes"]["versionString"] == "1.1.0"), None)
if not v:
    s, r = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": "1.1.0"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    v = r["data"]
print("VERSION", v["id"], v["attributes"]["appStoreState"])

# 2) Nouveautés
s, locs = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
for l in locs["data"]:
    t = NOUV.get(l["attributes"]["locale"])
    if t:
        s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"whatsNew": t}}}, quiet=True)
        print("NOUVEAUTES", l["attributes"]["locale"], s)

# 3) Classement par âge : publicité = oui
s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
infos = sorted(j["data"], key=lambda x: x["attributes"].get("appStoreState") != "PREPARE_FOR_SUBMISSION")
for inf in infos:
    s, a = req("GET", f"/v1/appInfos/{inf['id']}/ageRatingDeclaration", quiet=True)
    if s >= 400: continue
    s, r = req("PATCH", f"/v1/ageRatingDeclarations/{a['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": a["data"]["id"], "attributes": {"advertising": True}}}, quiet=True)
    print("AGE pub", inf["attributes"].get("appStoreState"), s)
    if s < 400: break

# 4) Build 1.1.0 (attend qu'il soit traité)
b = None
for _ in range(40):
    s, bs = req("GET", f"/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]=1.1.0&sort=-uploadedDate&limit=1", quiet=True)
    if bs.get("data") and bs["data"][0]["attributes"]["processingState"] == "VALID":
        b = bs["data"][0]; break
    print("BUILD en attente", bs["data"][0]["attributes"]["processingState"] if bs.get("data") else "aucun")
    time.sleep(30)
if not b: raise SystemExit("PAS DE BUILD 1.1.0 PRET")
req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
s, r = req("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
print("BUILD", b["attributes"]["version"], s)

print("PRET : envoi avec jetbox_envoi2.py (app_id 6850423748) une fois la confidentialité App Store mise à jour par Jeremy")
