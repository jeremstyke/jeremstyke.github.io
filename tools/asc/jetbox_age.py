# Jetbox Mail : classement par âge (tout à non) (21 déc 2026).
from asc import req, APP
s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
i = j["data"][0]["id"]
s, a = req("GET", f"/v1/appInfos/{i}/ageRatingDeclaration", quiet=True)
print("ACTUEL", a["data"]["attributes"])
A = {}
for k, v in a["data"]["attributes"].items():
    A[k] = v
NONE = ["alcoholTobaccoOrDrugUseOrReferences","contests","gamblingSimulated","horrorOrFearThemes","matureOrSuggestiveThemes","medicalOrTreatmentInformation","profanityOrCrudeHumor","sexualContentGraphicAndNudity","sexualContentOrNudity","violenceCartoonOrFantasy","violenceRealistic","violenceRealisticProlongedGraphicOrSadistic","gunsOrOtherWeapons"]
NO = ["unrestrictedWebAccess","lootBox","advertising","messagingAndChat","userGeneratedContent","healthOrWellnessTopics","parentalControls","ageAssurance","socialMedia","gambling"]
for k in NONE: A[k] = "NONE"
for k in NO: A[k] = False
A = {k: v for k, v in A.items() if k in NONE + NO}
for _ in range(6):
    s, r = req("PATCH", f"/v1/ageRatingDeclarations/{a['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": a["data"]["id"], "attributes": A}})
    if s < 400: print("AGE ok"); break
    for e in r.get("errors", []):
        d = e.get("detail", ""); p = e.get("source", {}).get("pointer", "").split("/")[-1]
        if "provide a value for the attribute '" in d: A[d.split("'")[1]] = False
        elif p in A: A.pop(p)
