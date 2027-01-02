# Mon suivi bébé 1.0 : gratuit, tous les pays, dernier build, infos de vérification, puis envoi à Apple (2 janv. 2027). À lancer seulement quand Jeremy a rempli la Confidentialité de l app.
import time
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
# Gratuit partout (prix de base USA = gratuit)
s, pp = req("GET", f"/v1/apps/{APP}/appPricePoints?filter[territory]=USA&limit=1", quiet=True)
free = pp["data"][0]["id"]; print("PRIX", pp["data"][0]["attributes"])
req("POST", "/v1/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {"app": {"data": {"type": "apps", "id": APP}},
    "baseTerritory": {"data": {"type": "territories", "id": "USA"}}, "manualPrices": {"data": [{"type": "appPrices", "id": "${p}"}]}}},
    "included": [{"type": "appPrices", "id": "${p}", "attributes": {"startDate": None}, "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": free}}}}]})
req("PATCH", f"/v1/apps/{APP}", {"data": {"type": "apps", "id": APP, "attributes": {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"}}})
# Disponible dans tous les pays
s, t = req("GET", "/v1/territories?limit=200", quiet=True)
terr = [{"type": "territories", "id": x["id"]} for x in t["data"]]
s, av = req("GET", f"/v1/apps/{APP}/appAvailabilityV2", quiet=True)
if s >= 400 or not av.get("data"):
    req("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
        "relationships": {"app": {"data": {"type": "apps", "id": APP}}, "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": "${t%d}" % i} for i in range(len(terr))]}}},
        "included": [{"type": "territoryAvailabilities", "id": "${t%d}" % i, "attributes": {"available": True}, "relationships": {"territory": {"data": x}}} for i, x in enumerate(terr)]})
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
v = vs["data"][0]
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=1", quiet=True)
b = bs["data"][0]; print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"])
assert b["attributes"]["processingState"] == "VALID", "build pas encore prêt"
req("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
# Infos de vérification : copiées de la dernière version de CVLibre
s, cv = req("GET", "/v1/apps/6846212912/appStoreVersions?filter[platform]=IOS&limit=1&include=appStoreReviewDetail", quiet=True)
d = [x for x in cv.get("included", []) if x["type"] == "appStoreReviewDetails"]
A = {k: d[0]["attributes"].get(k) for k in ["contactFirstName", "contactLastName", "contactPhone", "contactEmail"]} if d else {}
A.update({"demoAccountRequired": False, "notes": "Mon suivi bebe is a free baby tracker (feeds, diapers, sleep, care, medicines, weight) shared in real time between parents. No account and no login: on first launch, enter a baby first name and your first name, then tap the tiles on the home screen to log events. To test sharing, open Famille > Inviter l'autre parent and open the link on a second device. The app never calculates medicine doses. Ads are shown with Google AdMob after the ATT prompt."})
print("CONTACT", bool(A.get("contactEmail")), bool(A.get("contactPhone")))
s, rd = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail", quiet=True)
if s == 200 and rd.get("data"):
    req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": A}})
else:
    req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": A, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
sid = r["data"]["id"]
req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
