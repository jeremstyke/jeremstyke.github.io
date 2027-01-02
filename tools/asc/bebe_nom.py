# Tibou : change le nom et le texte de la fiche App Store (sans les captures), 2 janv. 2027. Ancien en-tête : en français et envoie les captures (2 janv. 2027). N'envoie rien à Apple pour vérification.
import os
os.environ["APP"] = "6855256110"
import glob, hashlib, requests
from asc import req, APP

DESC = """Tibou, c'est l'appli gratuite pour noter la journée de bébé en un geste et la partager en direct avec l'autre parent, la nounou ou les grands-parents.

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

Tibou aide à noter, il ne remplace pas l'avis d'un médecin et ne calcule jamais de dose de médicament. En cas d'urgence, appelez le 15."""

VLOC = {"description": DESC,
        "keywords": "bebe,suivi,biberon,allaitement,tetee,couche,sommeil,nourrisson,naissance,parents,maman,papa,jumeaux",
        "promotionalText": "Biberons, couches et dodos notés en un geste et partagés en direct entre parents. Rappels, mode nuit, PDF pour le pédiatre, un guide par mois. Gratuit, sans compte.",
        "supportUrl": "https://jdjweb.app/monsuivibebe/assistance/", "marketingUrl": "https://jdjweb.app/monsuivibebe/"}
ILOC = {"name": "Tibou : suivi bébé", "subtitle": "Biberon, couche, dodo à deux", "privacyPolicyUrl": "https://jdjweb.app/monsuivibebe/confidentialite/"}

s, j = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS", quiet=True)
ver = j["data"][0]; print("VERSION", ver["attributes"]["versionString"], ver["attributes"]["appStoreState"])
req("PATCH", f"/v1/appStoreVersions/{ver['id']}", {"data": {"type": "appStoreVersions", "id": ver["id"], "attributes": {"copyright": "2027 Tibou"}}}, quiet=True)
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
    print("INFO", l["attributes"]["locale"], s, "" if s < 300 else r)
