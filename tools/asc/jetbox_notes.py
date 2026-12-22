# Jetbox Mail : notes pour la vérification (réponse à la demande 2.1 d'Apple) (22 déc 2026).
from asc import req, APP
NOTES = open("jetbox/notes.txt", encoding="utf-8").read()
s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
s, rd = req("GET", f"/v1/appStoreVersions/{vs['data'][0]['id']}/appStoreReviewDetail", quiet=True)
s, r = req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": {"notes": NOTES}}}, quiet=True)
print("NOTES", s, len(NOTES))
