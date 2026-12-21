# Jetbox Mail 1.0 : envoi à Apple (réutilise le brouillon de soumission) (22 déc 2026).
from asc import req, APP
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
v = vs["data"][0]; print("VERSION", v["attributes"]["appStoreState"])
s, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10", quiet=True)
dr = [x for x in subs["data"] if x["attributes"]["state"] == "READY_FOR_REVIEW"]
if dr: sid = dr[0]["id"]
else:
    s, r = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}}, quiet=True); sid = r["data"]["id"]
req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
s, r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, quiet=True)
print("ETAT", r.get("data", {}).get("attributes", {}).get("state"))
