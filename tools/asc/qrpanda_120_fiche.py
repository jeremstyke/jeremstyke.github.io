# QR Code Panda 1.2.0 (31 déc 2026, Jeremy) : la fiche App Store met en avant « QR code dynamique, gratuit et illimité ».
# Prépare la version 1.2.0 (sans l'envoyer à Apple) : description, texte promotionnel, nouveautés, liens du mini-site.
import re
from asc import req, APP

SEC = {
 "fr": "QR CODE DYNAMIQUE, GRATUIT ET ILLIMITÉ\n- Créez autant de QR codes dynamiques que vous voulez, gratuitement\n- Changez le lien quand vous voulez, même après impression\n- Suivez les scans dans l'onglet Stats : 30 derniers jours, appareils, régions\n- Un compte avec votre adresse e-mail, sans mot de passe",
 "en": "DYNAMIC QR CODES, FREE AND UNLIMITED\n- Create as many dynamic QR codes as you want, for free\n- Change the link anytime, even after printing\n- Track scans in the Stats tab: last 30 days, devices, regions\n- An account with your email address, no password",
}
PROMO = {
 "fr": "Nouveau : QR codes dynamiques gratuits et illimités. Changez le lien même après impression et suivez vos scans.",
 "en": "New: free and unlimited dynamic QR codes. Change the link even after printing and track your scans.",
}
NEW = {
 "fr": "- QR codes dynamiques gratuits et illimités : changez le lien même après impression\n- Nouvel onglet Stats pour suivre vos scans\n- Compte avec votre adresse e-mail, sans mot de passe\n- Choix Statique ou Dynamique à la création d'un QR code",
 "en": "- Free and unlimited dynamic QR codes: change the link even after printing\n- New Stats tab to track your scans\n- Account with your email address, no password\n- Choose Static or Dynamic when creating a QR code",
}
J = "https://jdjweb.app/qrcodepanda"
URL = {"fr": (J + "/assistance/", J + "/"), "en": (J + "/en/support/", J + "/en/")}
EDIT = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED")

s, vs = req("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5", quiet=True)
for v in vs["data"]: print("VERSION", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
v = [x for x in vs["data"] if x["attributes"]["appStoreState"] in EDIT]
if v:
    v = v[0]
    if v["attributes"]["versionString"] != "1.2.0":
        s, r = req("PATCH", f"/v1/appStoreVersions/{v['id']}", {"data": {"type": "appStoreVersions", "id": v["id"], "attributes": {"versionString": "1.2.0"}}}, quiet=True); print("VERSION -> 1.2.0", s)
else:
    s, r = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": "1.2.0"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})
    print("CREEE 1.2.0", s); v = r["data"]
s, ls = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations", quiet=True)
for l in ls["data"]:
    loc = l["attributes"]["locale"]; lg = "fr" if loc.startswith("fr") else "en"
    d = l["attributes"].get("description") or ""
    if SEC[lg].split("\n")[0] not in d:
        m = re.search(r"\n\n(?=[A-ZÀ-Ÿ0-9][A-ZÀ-Ÿ0-9 ,'’&-]{6,}\n)", d)   # avant la première rubrique en majuscules
        d = (d[:m.start()] + "\n\n" + SEC[lg] + d[m.start():]) if m else (SEC[lg] + "\n\n" + d)
    at = {"description": d[:4000], "promotionalText": PROMO[lg], "whatsNew": NEW[lg], "supportUrl": URL[lg][0], "marketingUrl": URL[lg][1]}
    s, r = req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": at}}, quiet=True)
    print("FICHE", loc, s, "" if s == 200 else str(r)[:400])
    print("DEBUT", loc, d[:420].replace("\n", " | "))
