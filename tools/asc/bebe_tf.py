# Mon suivi bébé : groupe TestFlight externe « Famille » avec Jeremy et Dorian (1er janv. 2027)
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
TESTEURS = ["jbe.jury@icloud.com", "Doriane.dacier42@gmail.com"]
import json

DESC = "Mon suivi bébé : biberons, couches, dodos, soins, médicaments et poids notés en un geste, synchronisés entre les parents. Gratuit, sans compte."
LOC = dict(description=DESC, feedbackEmail="juryjeremy@gmail.com",
           marketingUrl="https://jdjweb.app/monsuivibebe/", privacyPolicyUrl="https://jdjweb.app/monsuivibebe/confidentialite/")

# 1. Infos bêta (anglais)
s, d = req("GET", f"/v1/apps/{APP}/betaAppLocalizations", quiet=True)
locs = {x["attributes"]["locale"]: x["id"] for x in d.get("data", [])}
print("locales", locs)
for lg in ["fr-FR"] + [l for l in locs if l != "fr-FR"]:
    if lg in locs:
        req("PATCH", f"/v1/betaAppLocalizations/{locs[lg]}", {"data": {"type": "betaAppLocalizations", "id": locs[lg], "attributes": LOC}}, quiet=True)
    elif lg == "fr-FR":
        req("POST", "/v1/betaAppLocalizations", {"data": {"type": "betaAppLocalizations", "attributes": dict(LOC, locale="fr-FR"),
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
    a = {"demoAccountRequired": False, "notes": "No account needed. Enter a baby first name and your first name, then tap the Bottle, Diaper or Sleep buttons to log. Family tab: invite a second parent with a link."}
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
WT = "Note les biberons, couches et dodos pendant quelques jours, invite l'autre parent, et dis-moi ce qui manque ou ce qui gêne."
if "fr-FR" in bl: req("PATCH", f"/v1/betaBuildLocalizations/{bl['en-US']}", {"data": {"type": "betaBuildLocalizations", "id": bl["fr-FR"], "attributes": {"whatsNew": WT}}}, quiet=True)
else: req("POST", "/v1/betaBuildLocalizations", {"data": {"type": "betaBuildLocalizations", "attributes": {"locale": "fr-FR", "whatsNew": WT}, "relationships": {"build": {"data": {"type": "builds", "id": b["id"]}}}}}, quiet=True)

# 4. Groupe externe « Famille » (sur invitation, pas de lien public) avec les testeurs
s, d = req("GET", f"/v1/apps/{APP}/betaGroups?limit=50", quiet=True)
g = next((x for x in d.get("data", []) if not x["attributes"].get("isInternalGroup") and x["attributes"]["name"] == "Famille"), None)
if not g:
    s, d = req("POST", "/v1/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Famille", "feedbackEnabled": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    g = d.get("data")
gid = g["id"]
for email in TESTEURS:
    s, t = req("GET", "/v1/betaTesters?filter[email]=" + email, quiet=True)
    if t.get("data"):
        req("POST", f"/v1/betaGroups/{gid}/relationships/betaTesters", {"data": [{"type": "betaTesters", "id": t["data"][0]["id"]}]}, quiet=True)
    else:
        req("POST", "/v1/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": email},
            "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": gid}]}}}}, quiet=True)

# 5. Build dans le groupe puis envoi à la vérification bêta
req("POST", f"/v1/betaGroups/{gid}/relationships/builds", {"data": [{"type": "builds", "id": b["id"]}]}, quiet=True)
req("POST", "/v1/betaAppReviewSubmissions", {"data": {"type": "betaAppReviewSubmissions", "relationships": {"build": {"data": {"type": "builds", "id": b["id"]}}}}})

# 6. Testeurs
s, t = req("GET", f"/v1/betaGroups/{gid}/betaTesters", quiet=True)
for y in t.get("data", []): print("TESTER", y["attributes"].get("email"), y["attributes"].get("state"))
s, d = req("GET", f"/v1/builds/{b['id']}/betaAppReviewSubmission", quiet=True)
print("REVIEW", json.dumps(d.get("data", {}).get("attributes", {})))
