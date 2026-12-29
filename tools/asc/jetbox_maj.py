# Jetbox Mail 1.0 (29 déc 2026) : sans Telegram ni Chrome. ETAPE=annuler : retire de la vérification et met à jour la fiche.
# ETAPE=envoyer : attache le build BUILD à la version 1.0 et renvoie à Apple.
import os, time
from asc import req, APP
L = "https://jeremstyke.github.io/apps/en/jetboxmail"
etape = os.environ.get("BUILD") and "envoyer" or "annuler"
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
v = vs["data"][0]; print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
if etape == "annuler":
    for x in subs["data"]:
        print("SUB", x["id"], x["attributes"]["state"])
        if x["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW", "UNRESOLVED_ISSUES"):
            s, r = req("PATCH", f"/v1/reviewSubmissions/{x['id']}", {"data": {"type": "reviewSubmissions", "id": x["id"], "attributes": {"canceled": True}}}, quiet=True)
            print("ANNULE", s, r.get("data", {}).get("attributes", {}).get("state"))
    s, j = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
    for l in j["data"]:
        d = l["attributes"].get("description") or ""
        d = d.replace("\n\nAlso available as a Telegram bot and a Chrome extension.", "").replace("Also available as a Telegram bot and a Chrome extension.", "").rstrip()
        s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"description": d, "supportUrl": L + "/support/", "marketingUrl": L + "/"}}}, quiet=True)
        print("FICHE", l["attributes"]["locale"], s, "telegram" in d.lower())
    s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
    for info in j["data"]:
        s, k = req("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations", quiet=True)
        for l in k["data"]:
            s, r = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": {"privacyPolicyUrl": L + "/privacy/"}}}, quiet=True)
            print("CONFIDENTIALITE", l["attributes"]["locale"], s)
else:
    for _ in range(40):
        s, bs = req("GET", f"/v1/builds?filter[app]={APP}&filter[version]={os.environ['BUILD']}&limit=1", quiet=True)
        b = bs["data"][0] if bs.get("data") else None
        print("BUILD", b and b["attributes"]["processingState"])
        if b and b["attributes"]["processingState"] == "VALID": break
        time.sleep(30)
    if b and b["attributes"].get("usesNonExemptEncryption") is None:
        req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}}, quiet=True)
    req("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
    dr = [x for x in subs["data"] if x["attributes"]["state"] == "READY_FOR_REVIEW"]
    if dr: sid = dr[0]["id"]
    else:
        s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True); sid = r["data"]["id"]
    req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
    s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, quiet=True)
    print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
