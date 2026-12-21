# Jetbox Mail : remplit la fiche App Store en anglais (U.S.) et envoie les captures (21 déc 2026).
import os, glob, hashlib, requests
from asc import req, APP
DESC = """Jetbox Mail gives you a free temporary email address in one tap. Use it to sign up on websites, get a discount code or download a guide, and keep your real inbox free of spam.

GET AN ADDRESS IN ONE TAP
- A random @jetboxmail.com address is ready as soon as you open the app
- Copy it in one tap and paste it anywhere
- Need a new one? Tap New

VERIFICATION CODES, COPIED IN ONE TAP
- Emails arrive in seconds and the inbox refreshes by itself
- When an email contains a code, Jetbox Mail finds it: tap to copy
- Open attachments and links from your emails

YOUR ADDRESSES, YOUR WAY
- Choose your own name, or keep several addresses on your iPhone
- Switch between them in a second
- Turn on notifications to get an alert as soon as an email arrives

PRIVATE BY DESIGN
- No account and no personal data
- Your addresses are stored only on your iPhone
- Emails are deleted for good after 10 days

Good to know: Jetbox Mail only receives emails, it cannot send them. Anyone who knows an address can open its inbox, so use a random address and never use it for banking or important accounts.

Also available as a Telegram bot and a Chrome extension."""
VLOC = {"description": DESC, "keywords": "temp mail,disposable email,temporary email,burner email,fake email,anonymous inbox,spam,code",
        "promotionalText": "A free temporary email address in one tap. Sign up anywhere, copy verification codes in one tap and keep spam out of your real inbox. No account needed.",
        "supportUrl": "https://jetboxmail.com/", "marketingUrl": "https://jetboxmail.com/"}
ILOC = {"subtitle": "Temp email, free and instant", "privacyPolicyUrl": "https://jetboxmail.com/privacy.html"}

s, j = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
ver = j["data"][0]; print("VERSION", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
req("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"copyright": "2026 Jetbox Mail"}}}, quiet=True)
s, j = req("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreVersionLocalizations", quiet=True)
loc = next((l for l in j["data"] if l["attributes"]["locale"] == "en-US"), j["data"][0]); print("LOCALE", loc["attributes"]["locale"])
req("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": VLOC}}, quiet=True)

s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
info = j["data"][0]
s, k = req("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations", quiet=True)
for l in k["data"]:
    req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": ILOC}}, quiet=True)
req("PATCH", f"/v1/appInfos/{info['id']}", {"data": {"type": "appInfos", "id": info["id"], "relationships": {
    "primaryCategory": {"data": {"type": "appCategories", "id": "UTILITIES"}}, "secondaryCategory": {"data": {"type": "appCategories", "id": "PRODUCTIVITY"}}}}}, quiet=True)
s, a = req("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration", quiet=True)
if s == 200:
    A = {k: "NONE" for k in ["alcoholTobaccoOrDrugUseOrReferences","contests","gamblingSimulated","horrorOrFearThemes","matureOrSuggestiveThemes","medicalOrTreatmentInformation","profanityOrCrudeHumor","sexualContentGraphicAndNudity","sexualContentOrNudity","violenceCartoonOrFantasy","violenceRealistic","violenceRealisticProlongedGraphicOrSadistic","gunsOrOtherWeapons"]}
    A.update({"unrestrictedWebAccess": False, "lootBox": False, "advertising": False, "messagingAndChat": False, "userGeneratedContent": False, "healthOrWellnessTopics": False, "parentalControls": False, "ageAssurance": False})
    for _ in range(6):
        s, r = req("PATCH", f"/v1/ageRatingDeclarations/{a['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": a["data"]["id"], "attributes": A}}, quiet=True)
        if s < 400: print("AGE ok"); break
        bad = [e.get("source", {}).get("pointer", "").split("/")[-1] for e in r.get("errors", [])]
        bad = [b for b in bad if b in A]
        if not bad: break
        for b in bad: A.pop(b)

def upload(kind, files):
    s, j = req("GET", f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets", quiet=True)
    for st in j["data"]:
        if st["attributes"]["screenshotDisplayType"] == kind: req("DELETE", f"/v1/appScreenshotSets/{st['id']}", quiet=True)
    s, st = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": kind},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}}}}, quiet=True)
    for f in files:
        b = open(f, "rb").read()
        s, sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(b)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": st["data"]["id"]}}}}}, quiet=True)
        for op in sc["data"]["attributes"]["uploadOperations"]:
            requests.request(op["method"], op["url"], headers={h["name"]: h["value"] for h in op["requestHeaders"]}, data=b[op["offset"]:op["offset"] + op["length"]])
        req("PATCH", f"/v1/appScreenshots/{sc['data']['id']}", {"data": {"type": "appScreenshots", "id": sc["data"]["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}}, quiet=True)
        print("SHOT", kind, os.path.basename(f))
upload("APP_IPHONE_67", sorted(glob.glob("jetbox/phone_*.png")))
upload("APP_IPAD_PRO_3GEN_129", sorted(glob.glob("jetbox/ipad_*.png")))
print("FIN")
