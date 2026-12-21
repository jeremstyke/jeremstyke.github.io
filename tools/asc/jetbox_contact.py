# Jetbox Mail : e-mail de contact de la vérification = jbe.jury@icloud.com (22 déc 2026).
from asc import req, APP
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
s, rd = req("GET", f"/v1/appStoreVersions/{vs['data'][0]['id']}/appStoreReviewDetail", quiet=True)
print("AVANT", rd["data"]["attributes"].get("contactEmail"))
s, r = req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": {"contactEmail": "jbe.jury@icloud.com"}}}, quiet=True)
print("APRES", r["data"]["attributes"].get("contactEmail"))
