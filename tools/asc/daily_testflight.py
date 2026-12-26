# Daily Blocks : groupe TestFlight externe avec lien public (demande de Jeremy du 26 déc 2026)
from asc import req, APP
import json

DESC = "Daily Blocks is a block puzzle game with a new daily challenge. Place the blocks on the grid, clear full rows and columns, and beat your best score."
LOC = dict(description=DESC, feedbackEmail="juryjeremy@gmail.com",
           marketingUrl="https://jeremstyke.github.io/dailyblocks/", privacyPolicyUrl="https://jeremstyke.github.io/dailyblocks/privacy/")

# 1. Infos bêta (anglais)
s, d = req("GET", f"/v1/apps/{APP}/betaAppLocalizations", quiet=True)
locs = {x["attributes"]["locale"]: x["id"] for x in d.get("data", [])}
print("locales", locs)
for lg in ["en-US"] + [l for l in locs if l != "en-US"]:
    if lg in locs:
        req("PATCH", f"/v1/betaAppLocalizations/{locs[lg]}", {"data": {"type": "betaAppLocalizations", "id": locs[lg], "attributes": LOC}}, quiet=True)
    elif lg == "en-US":
        req("POST", "/v1/betaAppLocalizations", {"data": {"type": "betaAppLocalizations", "attributes": dict(LOC, locale="en-US"),
            "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True)

# 2. Infos pour la vérification bêta
s, d = req("GET", f"/v1/apps/{APP}/betaAppReviewDetail", quiet=True)
rd = d.get("data", {})
print("review detail", json.dumps(rd.get("attributes", {})))
# téléphone et nom repris de la fiche de vérification App Store d'une de ses applis
phone = fn = ln = None
for app in [APP, "6850423748", "6846212912", "6846871174", "6850404964"]:
    s, v = req("GET", f"/v1/apps/{app}/appStoreVersions?limit=5", quiet=True)
    for ver in v.get("data", []):
        s, r = req("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreReviewDetail", quiet=True)
        at = (r.get("data") or {}).get("attributes") or {}
        if at.get("contactPhone"): phone, fn, ln = at["contactPhone"], at.get("contactFirstName"), at.get("contactLastName"); break
    if phone: break
print("phone trouvé", bool(phone))
if rd:
    a = {"demoAccountRequired": False, "notes": "No account needed. Open the app and tap Play, or tap the daily challenge."}
    if not rd["attributes"].get("contactEmail"): a["contactEmail"] = "juryjeremy@gmail.com"
    if not rd["attributes"].get("contactFirstName"): a["contactFirstName"] = fn or "Jeremy"
    if not rd["attributes"].get("contactLastName"): a["contactLastName"] = ln or "Jury"
    if phone and not rd["attributes"].get("contactPhone"): a["contactPhone"] = phone
    req("PATCH", f"/v1/betaAppReviewDetails/{rd['id']}", {"data": {"type": "betaAppReviewDetails", "id": rd["id"], "attributes": a}}, quiet=True)

# 3. Dernier build valide
s, d = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=5&fields[builds]=version,processingState,usesNonExemptEncryption,expired", quiet=True)
b = next((x for x in d.get("data", []) if x["attributes"]["processingState"] == "VALID" and not x["attributes"].get("expired")), None)
print("build", b and (b["id"], b["attributes"]))
if not b: raise SystemExit("pas de build valide")
if b["attributes"].get("usesNonExemptEncryption") is None:
    req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
# version de l'appli pour ce build (« À tester »)
s, d = req("GET", f"/v1/builds/{b['id']}/betaBuildLocalizations", quiet=True)
bl = {x["attributes"]["locale"]: x["id"] for x in d.get("data", [])}
WT = "Play today's daily challenge and a few normal games. Tell us if anything looks wrong or feels too hard."
if "en-US" in bl: req("PATCH", f"/v1/betaBuildLocalizations/{bl['en-US']}", {"data": {"type": "betaBuildLocalizations", "id": bl["en-US"], "attributes": {"whatsNew": WT}}}, quiet=True)
else: req("POST", "/v1/betaBuildLocalizations", {"data": {"type": "betaBuildLocalizations", "attributes": {"locale": "en-US", "whatsNew": WT}, "relationships": {"build": {"data": {"type": "builds", "id": b["id"]}}}}}, quiet=True)

# 4. Groupe externe « Public » avec lien public
s, d = req("GET", f"/v1/apps/{APP}/betaGroups?limit=50", quiet=True)
g = next((x for x in d.get("data", []) if not x["attributes"].get("isInternalGroup") and x["attributes"]["name"] == "Public"), None)
if not g:
    s, d = req("POST", "/v1/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Public", "publicLinkEnabled": True, "publicLinkLimitEnabled": False, "feedbackEnabled": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    g = d.get("data")
else:
    req("PATCH", f"/v1/betaGroups/{g['id']}", {"data": {"type": "betaGroups", "id": g["id"], "attributes": {"publicLinkEnabled": True, "publicLinkLimitEnabled": False}}}, quiet=True)
gid = g["id"]

# 5. Build dans le groupe puis envoi à la vérification bêta
req("POST", f"/v1/betaGroups/{gid}/relationships/builds", {"data": [{"type": "builds", "id": b["id"]}]}, quiet=True)
req("POST", "/v1/betaAppReviewSubmissions", {"data": {"type": "betaAppReviewSubmissions", "relationships": {"build": {"data": {"type": "builds", "id": b["id"]}}}}})

# 6. Lien public
s, d = req("GET", f"/v1/betaGroups/{gid}", quiet=True)
print("LIEN_PUBLIC", d.get("data", {}).get("attributes", {}).get("publicLink"))
s, d = req("GET", f"/v1/builds/{b['id']}/betaAppReviewSubmission", quiet=True)
print("REVIEW", json.dumps(d.get("data", {}).get("attributes", {})))
