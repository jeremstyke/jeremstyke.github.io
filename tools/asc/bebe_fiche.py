# Mon suivi bébé : remplit la fiche App Store en français et envoie les captures (2 janv. 2027). N'envoie rien à Apple pour vérification.
import os
os.environ["APP"] = "6855256110"
import glob, hashlib, requests
from asc import req, APP

DESC = """Mon suivi bébé, c'est l'appli gratuite pour noter la journée de bébé en un geste et la partager en direct avec l'autre parent, la nounou ou les grands-parents.

UN APPUI, C'EST NOTÉ
- Biberon, tétée, couche, dodo, bain, médicament, poids : un appui suffit
- Le biberon reprend la dernière quantité, un appui long pour les détails
- L'heure se règle avec la roue de l'iPhone, même après coup
- Une remarque libre sur chaque moment

À DEUX, EN DIRECT
- Ce que l'un note, l'autre le voit tout de suite
- Invitez l'autre parent en envoyant un simple lien, sans compte
- Un mode très simple pour la nounou et les grands-parents

PENSÉ POUR LA NUIT
- Quand bébé dort, toute l'appli passe en couleurs sombres et douces
- Elle repasse en mode jour à son réveil
- L'appli voit quand il fait ses nuits et ajuste le prochain biberon

RAPPELS
- Une notification avant le prochain biberon
- Un rappel après un médicament, si vous le demandez

STATS ET SANTÉ
- Lait, sommeil et couches sur 7 jours, comparés à la semaine d'avant
- Courbe de poids et de taille, vaccins, médicaments
- Un PDF à envoyer ou à montrer au pédiatre

UN GUIDE POUR CHAQUE MOIS
- Un guide illustré pour chaque mois, de la naissance à 1 an
- Des guides pratiques : sommeil, biberons, coliques, fièvre, bain...

JUMEAUX ET FRÈRES ET SŒURS
- Jusqu'à 6 bébés dans la même famille, chacun son suivi

GRATUIT ET SANS COMPTE
- Toutes les fonctions sont gratuites, l'appli est financée par une publicité discrète
- Jamais de pub la nuit ni pendant que vous notez
- Vos données restent sur votre téléphone et sur un serveur en Europe, et vous pouvez tout supprimer à tout moment

Mon suivi bébé aide à noter, il ne remplace pas l'avis d'un médecin et ne calcule jamais de dose de médicament. En cas d'urgence, appelez le 15."""

VLOC = {"description": DESC,
        "keywords": "bebe,suivi,biberon,allaitement,tetee,couche,sommeil,nourrisson,naissance,parents,maman,papa,jumeaux",
        "promotionalText": "Biberons, couches et dodos notés en un geste, et partagés en direct entre les parents. Rappels, mode nuit, PDF pour le pédiatre et un guide pour chaque mois. Gratuit, sans compte.",
        "supportUrl": "https://jdjweb.app/monsuivibebe/assistance/", "marketingUrl": "https://jdjweb.app/monsuivibebe/"}
ILOC = {"name": "Mon suivi bébé", "subtitle": "Biberon, couche, dodo à deux", "privacyPolicyUrl": "https://jdjweb.app/monsuivibebe/confidentialite/"}

s, j = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
ver = j["data"][0]; print("VERSION", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
req("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"copyright": "2027 Mon suivi bébé"}}}, quiet=True)
s, j = req("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreVersionLocalizations", quiet=True)
print("LOCALES", [l["attributes"]["locale"] for l in j["data"]])
loc = next((l for l in j["data"] if l["attributes"]["locale"].startswith("fr")), None)
if not loc:
    s, r = req("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": {"locale": "fr-FR"},
        "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": ver["id"]}}}}}, quiet=True)
    loc = r["data"]
s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": VLOC}}, quiet=True)
print("FICHE", s)

s, j = req("GET", f"/v1/apps/{APP}/appInfos", quiet=True)
info = j["data"][0]
s, k = req("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations", quiet=True)
for l in k["data"]:
    s, r = req("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"], "attributes": ILOC}}, quiet=True)
    print("INFO", l["attributes"]["locale"], s)
s, r = req("PATCH", f"/v1/appInfos/{info['id']}", {"data": {"type": "appInfos", "id": info["id"], "relationships": {
    "primaryCategory": {"data": {"type": "appCategories", "id": "HEALTH_AND_FITNESS"}}, "secondaryCategory": {"data": {"type": "appCategories", "id": "LIFESTYLE"}}}}}, quiet=True)
print("CATEGORIES", s)
s, a = req("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration", quiet=True)
if s == 200:
    A = {k: "NONE" for k in ["alcoholTobaccoOrDrugUseOrReferences","contests","gamblingSimulated","horrorOrFearThemes","matureOrSuggestiveThemes","profanityOrCrudeHumor","sexualContentGraphicAndNudity","sexualContentOrNudity","violenceCartoonOrFantasy","violenceRealistic","violenceRealisticProlongedGraphicOrSadistic","gunsOrOtherWeapons"]}
    A.update({"medicalOrTreatmentInformation": "INFREQUENT_OR_MILD", "unrestrictedWebAccess": False, "lootBox": False, "advertising": True, "messagingAndChat": False,
              "userGeneratedContent": False, "healthOrWellnessTopics": True, "parentalControls": False, "ageAssurance": False})
    for _ in range(6):
        s, r = req("PATCH", f"/v1/ageRatingDeclarations/{a['data']['id']}", {"data": {"type": "ageRatingDeclarations", "id": a["data"]["id"], "attributes": A}}, quiet=True)
        if s < 400: print("AGE ok"); break
        bad = [e.get("source", {}).get("pointer", "").split("/")[-1] for e in r.get("errors", [])]
        bad = [b for b in bad if b in A]
        if not bad: print("AGE", s, r); break
        for b in bad: A.pop(b)

def upload(kind, files):
    s, j = req("GET", f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets", quiet=True)
    for st in j["data"]:
        if st["attributes"]["screenshotDisplayType"] == kind: req("DELETE", f"/v1/appScreenshotSets/{st['id']}", quiet=True)
    s, st = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": kind},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}}}}, quiet=True)
    for f in files:
        b = open(f, "rb").read()
        s, sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": os.path.basename(f), "fileSize": len(b)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": st["data"]["id"]}}}}}, quiet=True)
        for op in sc["data"]["attributes"]["uploadOperations"]:
            requests.request(op["method"], op["url"], headers={h["name"]: h["value"] for h in op["requestHeaders"]}, data=b[op["offset"]:op["offset"] + op["length"]])
        req("PATCH", f"/v1/appScreenshots/{sc['data']['id']}", {"data": {"type": "appScreenshots", "id": sc["data"]["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(b).hexdigest()}}}, quiet=True)
        print("CAPTURE", kind, os.path.basename(f))
upload("APP_IPHONE_67", sorted(glob.glob("bebe/phone_*.png")))
print("FIN")
