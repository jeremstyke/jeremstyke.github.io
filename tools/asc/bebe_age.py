# Mon suivi bébé : classification par âge (2 janv. 2027). Ajoute les champs qu'Apple réclame.
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
info = j["data"][0]
s, a = req("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration", quiet=True)
print("ACTUEL", a["data"]["attributes"])
A = {k: "NONE" for k in ["alcoholTobaccoOrDrugUseOrReferences","contests","gamblingSimulated","horrorOrFearThemes","matureOrSuggestiveThemes","profanityOrCrudeHumor","sexualContentGraphicAndNudity","sexualContentOrNudity","violenceCartoonOrFantasy","violenceRealistic","violenceRealisticProlongedGraphicOrSadistic","gunsOrOtherWeapons"]}
A.update({"medicalOrTreatmentInformation": "INFREQUENT_OR_MILD", "unrestrictedWebAccess": False, "lootBox": False, "advertising": True, "messagingAndChat": False,
          "userGeneratedContent": False, "healthOrWellnessTopics": True, "parentalControls": False, "ageAssurance": False, "socialMedia": False, "gambling": False})
for _ in range(10):
    s, r = req("PATCH", f"/v1/ageRatingDeclarations/{a['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": a["data"]["id"], "attributes": A}}, quiet=True)
    if s < 400: print("AGE ok", r["data"]["attributes"]); break
    chg = False
    for e in r.get("errors", []):
        d = e.get("detail", ""); ptr = e.get("source", {}).get("pointer", "").split("/")[-1]
        if e.get("code") == "ENTITY_ERROR.ATTRIBUTE.REQUIRED" and "'" in d:
            k = d.split("'")[1]; A[k] = False; chg = True; print("AJOUT", k)
        elif ptr in A: A.pop(ptr); chg = True; print("RETIRE", ptr)
    if not chg: print("AGE", s, r); break
