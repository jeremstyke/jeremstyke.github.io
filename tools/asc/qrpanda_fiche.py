# QR Code Panda 1.0 : fiche App Store en anglais (U.S.) et en français, captures, âge, prix, pays, build, puis envoi à Apple (22 déc 2026).
import os, glob, hashlib, time, requests
from asc import req, APP
DESC_EN = """QR Code Panda lets you create free, good-looking QR codes in seconds, and scan any QR code with your camera. No account and no sign-up: your QR codes stay on your iPhone.

CREATE ANY QR CODE
- Link, text, Wi-Fi, contact card, email, SMS and phone number
- Social network links: paste a link and the matching logo is added for you

MAKE IT YOURS
- Choose the colors of the QR code and its background
- Square or round dots
- Add a logo or your own photo in the middle

SAVE AND SHARE
- Keep all your QR codes in the app and find them in one tap
- Save them to Photos or share them in one tap
- Edit or delete them whenever you want

SCAN
- Point the camera at a QR code to open it
- Keep a history of what you scanned

PRIVATE BY DESIGN
- No account, no ads, no tracking
- Everything is created and saved on your device

Tip: always test your QR code with another phone before printing it."""
DESC_FR = """QR Code Panda vous permet de créer gratuitement de jolis QR codes en quelques secondes, et de scanner n'importe quel QR code avec la caméra. Sans compte ni inscription : vos QR codes restent sur votre iPhone.

CRÉEZ TOUS VOS QR CODES
- Lien, texte, Wi-Fi, carte de contact, e-mail, SMS et numéro de téléphone
- Liens de réseaux sociaux : collez un lien, le logo correspondant s'ajoute tout seul

PERSONNALISEZ-LES
- Choisissez les couleurs du QR code et du fond
- Points carrés ou ronds
- Ajoutez un logo ou votre propre photo au centre

ENREGISTREZ ET PARTAGEZ
- Retrouvez tous vos QR codes dans l'appli en un geste
- Enregistrez-les dans Photos ou partagez-les en un geste
- Modifiez-les ou supprimez-les quand vous voulez

SCANNEZ
- Visez un QR code avec la caméra pour l'ouvrir
- Gardez l'historique de vos scans

RESPECT DE LA VIE PRIVÉE
- Ni compte, ni publicité, ni pistage
- Tout est créé et enregistré sur votre appareil

Conseil : testez toujours votre QR code avec un autre téléphone avant de l'imprimer."""
L = {
 "en-US": ({"description": DESC_EN, "keywords": "qr code generator,qr maker,qr scanner,wifi qr,qr code reader,barcode,logo,free,contact",
   "promotionalText": "Create free, good-looking QR codes with your colors and logo, and scan any QR code. No account: everything stays on your iPhone.",
   "supportUrl": "https://jeremstyke.github.io/qrcodepanda/support/", "marketingUrl": "https://jeremstyke.github.io/qrcodepanda/"},
   {"subtitle": "Free QR code maker and scanner", "privacyPolicyUrl": "https://jeremstyke.github.io/qrcodepanda/privacy/"}, "en"),
 "fr-FR": ({"description": DESC_FR, "keywords": "qr code,générateur qr,créer qr code,scanner qr,lecteur qr,wifi,logo,gratuit,carte de visite",
   "promotionalText": "Créez gratuitement de jolis QR codes avec vos couleurs et votre logo, et scannez n'importe quel QR code. Sans compte : tout reste sur votre iPhone.",
   "supportUrl": "https://jeremstyke.github.io/qrcodepanda/support/", "marketingUrl": "https://jeremstyke.github.io/qrcodepanda/"},
   {"subtitle": "Créer et scanner des QR codes", "privacyPolicyUrl": "https://jeremstyke.github.io/qrcodepanda/privacy/"}, "fr"),
}
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
ver = vs["data"][0]; print("VERSION", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
req("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"copyright": "2026 QR Code Panda"}}}, quiet=True)
s, j = req("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreVersionLocalizations", quiet=True)
locs = {l["attributes"]["locale"]: l["id"] for l in j["data"]}
s, ai = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True); info = ai["data"][0]["id"]
s, k = req("GET", f"/v1/appInfos/{info}/appInfoLocalizations", quiet=True)
ilocs = {l["attributes"]["locale"]: l["id"] for l in k["data"]}
for loc, (VA, IA, lang) in L.items():
    if loc in locs: req("PATCH", f"/v1/appStoreVersionLocalizations/{locs[loc]}", {"data": {"type": "appStoreVersionLocalizations", "id": locs[loc], "attributes": VA}}, quiet=True)
    else:
        s, r = req("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": dict(VA, locale=loc), "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver["id"]}}}}})
        locs[loc] = r["data"]["id"]
    if loc in ilocs: req("PATCH", f"/v1/appInfoLocalizations/{ilocs[loc]}", {"data": {"type": "appInfoLocalizations", "id": ilocs[loc], "attributes": IA}}, quiet=True)
    else:
        req("POST", "/v1/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": dict(IA, locale=loc, name="QR Code Panda"), "relationships": {"appInfo": {"data": {"type": "appInfos", "id": info}}}}})
    print("TEXTES", loc)
    for kind, pat in [("APP_IPHONE_67", f"qrpanda/phone_{lang}_*.png"), ("APP_IPAD_PRO_3GEN_129", f"qrpanda/ipad_{lang}_*.png")]:
        s, js = req("GET", f"/v1/appStoreVersionLocalizations/{locs[loc]}/appScreenshotSets", quiet=True)
        for st in js["data"]:
            if st["attributes"]["screenshotDisplayType"] == kind: req("DELETE", f"/v1/appScreenshotSets/{st['id']}", quiet=True)
        s, st = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": kind}, "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": locs[loc]}}}}}, quiet=True)
        for f in sorted(glob.glob(pat)):
            b = open(f, "rb").read()
            s, sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(b)}, "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": st["data"]["id"]}}}}}, quiet=True)
            for op in sc["data"]["attributes"]["uploadOperations"]:
                requests.request(op["method"], op["url"], headers={h["name"]: h["value"] for h in op["requestHeaders"]}, data=b[op["offset"]:op["offset"] + op["length"]])
            req("PATCH", f"/v1/appScreenshots/{sc['data']['id']}", {"data": {"type": "appScreenshots", "id": sc["data"]["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}}, quiet=True)
        print("CAPTURES", loc, kind)
req("PATCH", f"/v1/appInfos/{info}", {"data": {"type": "appInfos", "id": info, "relationships": {"primaryCategory": {"data": {"type": "appCategories", "id": "UTILITIES"}}, "secondaryCategory": {"data": {"type": "appCategories", "id": "PRODUCTIVITY"}}}}}, quiet=True)
s, a = req("GET", f"/v1/appInfos/{info}/ageRatingDeclaration", quiet=True)
NONE = ["alcoholTobaccoOrDrugUseOrReferences","contests","gamblingSimulated","horrorOrFearThemes","matureOrSuggestiveThemes","medicalOrTreatmentInformation","profanityOrCrudeHumor","sexualContentGraphicAndNudity","sexualContentOrNudity","violenceCartoonOrFantasy","violenceRealistic","violenceRealisticProlongedGraphicOrSadistic","gunsOrOtherWeapons"]
NO = ["unrestrictedWebAccess","lootBox","advertising","messagingAndChat","userGeneratedContent","healthOrWellnessTopics","parentalControls","ageAssurance","socialMedia","gambling"]
A = {**{k: "NONE" for k in NONE}, **{k: False for k in NO}}
for _ in range(6):
    s, r = req("PATCH", f"/v1/ageRatingDeclarations/{a['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": a["data"]["id"], "attributes": A}}, quiet=True)
    if s < 400: print("AGE ok"); break
    for e in r.get("errors", []):
        d = e.get("detail", ""); p = e.get("source", {}).get("pointer", "").split("/")[-1]
        if "provide a value for the attribute '" in d: A[d.split("'")[1]] = False
        elif p in A: A.pop(p)
s, pp = req("GET", f"/v1/apps/{APP}/appPricePoints?filter[territory]=USA&limit=1", quiet=True)
req("POST", "/v1/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {"app": {"data": {"type": "apps", "id": APP}}, "baseTerritory": {"data": {"type": "territories", "id": "USA"}}, "manualPrices": {"data": [{"type": "appPrices", "id": "${p}"}]}}},
    "included": [{"type": "appPrices", "id": "${p}", "attributes": {"startDate": None}, "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": pp["data"][0]["id"]}}}}]}, quiet=True)
req("PATCH", f"/v1/apps/{APP}", {"data": {"type": "apps", "id": APP, "attributes": {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"}}}, quiet=True)
s, t = req("GET", "/v1/territories?limit=200", quiet=True)
terr = [{"type": "territories", "id": x["id"]} for x in t["data"]]
s, av = req("GET", f"/v1/apps/{APP}/appAvailabilityV2", quiet=True)
if s >= 400 or not av.get("data"):
    s, r = req("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}, "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": "${t%d}" % i} for i in range(len(terr))]}}},
        "included": [{"type": "territoryAvailabilities", "id": "${t%d}" % i, "attributes": {"available": x["id"] != "CHN"}, "relationships": {"territory": {"data": x}}} for i, x in enumerate(terr)]}, quiet=True)
    print("PAYS", s)
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=1", quiet=True)
req("PATCH", f"/v1/appStoreVersions/{ver['id']}/relationships/build", {"data": {"type": "builds", "id": bs["data"][0]["id"]}}, quiet=True)
s, cv = req("GET", "/v1/apps/6846212912/appStoreVersions?filter[platform]=IOS&limit=1&include=appStoreReviewDetail", quiet=True)
d = [x for x in cv.get("included", []) if x["type"] == "appStoreReviewDetails"]
RA = {k: d[0]["attributes"].get(k) for k in ["contactFirstName", "contactLastName", "contactPhone"]} if d else {}
RA.update({"contactEmail": "jbe.jury@icloud.com", "demoAccountRequired": False, "notes": open("qrpanda/notes.txt", encoding="utf-8").read()})
s, rd = req("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreReviewDetail", quiet=True)
if s == 200 and rd.get("data"):
    req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": RA}}, quiet=True)
else:
    req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": RA, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver["id"]}}}}}, quiet=True)
print("VERIF ok")
time.sleep(5)
s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True)
sid = r["data"]["id"]
req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver["id"]}}}}})
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
