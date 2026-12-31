# CVLibre 1.6.0 (31 déc 2026, demande de Jeremy) : fiche avec les adresses cvlibre.com, nouvelles captures iPhone et iPad (FR, EN),
# nouveautés, dernier build 1.6.0, puis envoi à Apple. La description n'est pas modifiée. Règle 3.1.1 : aucune mention d'argent.
import os, glob, hashlib, time, requests
from asc import req, APP
VERSION = "1.6.0"
NEW = {
 "fr": """Nouveau design, plus simple et plus clair.
- Recherche d'emploi sur l'accueil et Mes offres du jour, avec le score de correspondance avec votre CV
- Rayon en km, filtres simplifiés, alerte chaque matin, à chaque nouvelle offre ou par e-mail
- Entraînement à l'entretien : touchez le micro et répondez à voix haute, l'IA lit les questions et vous conseille
- Mes entraînements : l'historique de vos entretiens et votre progression
- Mes candidatures redessiné, avec rappel le jour de la relance
- Conseils et guides : entretien, recherche d'emploi, France Travail, premier emploi, alternance
- Candidature directe avec votre CV aux offres des entreprises vérifiées""",
 "en": """A new, simpler and cleaner design.
- Job search on the home screen and My jobs of the day, with a match score for your resume
- Distance filter, simpler filters, alerts every morning, for every new job or by email
- Interview practice: tap the mic and answer out loud, AI reads the questions and coaches you
- My practice sessions: your interview history and progress
- Redesigned My applications, with a reminder on follow-up day
- Tips and guides: interviews, job search, resume, follow-ups
- Apply with your resume to jobs posted by verified employers""",
}
PROMO = {
 "fr": "Créez votre CV gratuit, trouvez les offres faites pour vous, entraînez-vous à l'entretien avec l'IA et suivez vos candidatures.",
 "en": "Build your free resume, find the jobs that fit you, practice your interview with AI and track your applications.",
}
URLS = {
 "fr": {"supportUrl": "https://cvlibre.com/appli/", "marketingUrl": "https://cvlibre.com/"},
 "en": {"supportUrl": "https://cvlibre.com/en/support/", "marketingUrl": "https://cvlibre.com/en/"},
}
PRIV = {"fr": "https://cvlibre.com/confidentialite/", "en": "https://cvlibre.com/en/privacy/"}
NOTES = """1. No account is needed: the resume, cover letters and applications are saved on the device. An optional free account (email link, no password) syncs them, and can be deleted in the app (account icon at the top right of the home screen > Delete my account).

2. What is new in 1.6.0: a simpler design, jobs for you on the home screen with a match score computed on the device from the resume, a distance filter, job alerts (local notification each morning, an optional push notification for every new job that matches the saved search, sent from 8 am to 9 pm, which the user turns on with a switch and can turn off at any time, or a daily email the user confirms by email and can unsubscribe from in one click), an interview practice screen (AI asks interview questions, reads them aloud with the system voice, and reviews the answers, with a history of past practice sessions saved on the device; the user can answer by typing or with a microphone button that uses Apple speech recognition, after asking for the microphone and speech recognition permissions), and a Tips and guides screen. Employers do not use the app: the "Hiring?" link opens the website.

3. The app contains no in-app purchase, no paid content and no price. It shows ads (Google AdMob) with the consent form required in Europe and the App Tracking Transparency prompt. Interview practice: the first session each day is free; after that the user can watch an optional rewarded ad to unlock 24 hours of practice (if no ad is available, practice stays open). Nothing is ever sold.

4. To test: open the app, tap "Create my resume" (or "Créer mon CV"), fill in a job title and a city, then go back to the home screen to see "Jobs for you". Interview practice and Tips and guides are in the list on the home screen."""

s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=10", quiet=True)
for v in vs["data"]: print("VER", v["id"], v["attributes"]["versionString"], v["attributes"]["appStoreState"])
EDIT = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY")
ver = next((v for v in vs["data"] if v["attributes"]["appStoreState"] in EDIT), None)
if ver is None:
    s, r = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": VERSION}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    ver = r["data"]
elif ver["attributes"]["versionString"] != VERSION:
    req("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"versionString": VERSION}}})
vid = ver["id"]; print("VERSION", vid)

s, j = req("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations", quiet=True)
locs = {l["attributes"]["locale"]: l for l in j["data"]}
print("LOCALES", list(locs))
for loc, l in locs.items():
    lg = "fr" if loc.startswith("fr") else "en"
    A = dict(URLS[lg], whatsNew=NEW[lg], promotionalText=PROMO[lg])
    s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": A}}, quiet=True)
    if s >= 400:  # première version : pas de nouveautés possibles
        A.pop("whatsNew"); req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": A}}, quiet=True)
    print("TEXTES", loc, s)
    for kind, pat in [("APP_IPHONE_67", f"cvlibre/phone_{lg}_*.png"), ("APP_IPAD_PRO_3GEN_129", f"cvlibre/ipad_{lg}_*.png")]:
        s, js = req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets", quiet=True)
        for st in js["data"]:
            if st["attributes"]["screenshotDisplayType"] == kind: req("DELETE", f"/v1/appScreenshotSets/{st['id']}", quiet=True)
        s, st = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": kind}, "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": l["id"]}}}}}, quiet=True)
        for f in sorted(glob.glob(pat)):
            b = open(f, "rb").read()
            s, sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(b)}, "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": st["data"]["id"]}}}}}, quiet=True)
            for op in sc["data"]["attributes"]["uploadOperations"]:
                requests.request(op["method"], op["url"], headers={h["name"]: h["value"] for h in op["requestHeaders"]}, data=b[op["offset"]:op["offset"] + op["length"]])
            req("PATCH", f"/v1/appScreenshots/{sc['data']['id']}", {"data": {"type": "appScreenshots", "id": sc["data"]["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}}, quiet=True)
        print("CAPTURES", loc, kind, len(glob.glob(pat)))

s, ai = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
for info in ai["data"]:
    s, k = req("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations", quiet=True)
    for l in k.get("data", []):
        lg = "fr" if l["attributes"]["locale"].startswith("fr") else "en"
        req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"privacyPolicyUrl": PRIV[lg]}}}, quiet=True)
print("CONFIDENTIALITE ok")

# Dernier build 1.6.0 traité par Apple (on attend jusqu'à 20 min)
bid = None
for _ in range(50):
    s, bs = req("GET", f"/v1/builds?filter[app]={APP}&filter[preReleaseVersion.version]={VERSION}&sort=-uploadedDate&limit=1", quiet=True)
    d = bs.get("data") or []
    if d: print("BUILD", d[0]["attributes"]["version"], d[0]["attributes"]["processingState"])
    mini = int(os.environ.get("BUILD") or 0)  # numéro de build minimum attendu (entrée « build » du workflow)
    if d and d[0]["attributes"]["processingState"] == "VALID" and int(d[0]["attributes"]["version"]) >= mini: bid = d[0]["id"]; break
    time.sleep(30)
if not bid: raise SystemExit("Pas de build 1.6.0 prêt")
s, bd = req("GET", f"/v1/builds/{bid}", quiet=True)
if bd["data"]["attributes"].get("usesNonExemptEncryption") is None:
    req("PATCH", f"/v1/builds/{bid}", {"data": {"type": "builds", "id": bid, "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
req("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": bid}})

s, rd = req("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail", quiet=True)
if s == 200 and rd.get("data"):
    req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": {"notes": NOTES, "demoAccountRequired": False}}}, quiet=True)
else:
    s, cv = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5&include=appStoreReviewDetail", quiet=True)
    d = [x for x in cv.get("included", []) if x["type"] == "appStoreReviewDetails"]
    RA = {k: d[0]["attributes"].get(k) for k in ["contactFirstName", "contactLastName", "contactPhone", "contactEmail"]} if d else {}
    RA.update({"notes": NOTES, "demoAccountRequired": False})
    req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": RA, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
print("NOTES ok")

time.sleep(5)
s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True)
if s >= 400:
    s, ex = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&filter[state]=READY_FOR_REVIEW,UNRESOLVED_ISSUES", quiet=True)
    sid = ex["data"][0]["id"]
else: sid = r["data"]["id"]
req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
