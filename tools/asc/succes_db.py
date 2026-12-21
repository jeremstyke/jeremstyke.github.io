# Daily Blocks : crée les succès Game Center (FR et EN, avec images) et ajoute FR/EN aux classements (21 déc 2026, demande de Jeremy)
import os, time
from asc import *
import requests as R
IMG = "../../.work/dailyblocks-app/succes/"
SUCCES = [
 ("premiere", 10, "Premier pas", "Termine ta première partie.", "Tu as terminé ta première partie.", "First Steps", "Finish your first game.", "You finished your first game."),
 ("defi1", 20, "Défi relevé", "Termine un défi du jour.", "Tu as terminé un défi du jour.", "Challenge Accepted", "Finish a daily challenge.", "You finished a daily challenge."),
 ("serie7", 50, "Semaine parfaite", "Joue au défi du jour 7 jours d'affilée.", "Tu as joué au défi du jour 7 jours d'affilée.", "Perfect Week", "Play the daily challenge 7 days in a row.", "You played the daily challenge 7 days in a row."),
 ("serie30", 100, "Mois parfait", "Joue au défi du jour 30 jours d'affilée.", "Tu as joué au défi du jour 30 jours d'affilée.", "Perfect Month", "Play the daily challenge 30 days in a row.", "You played the daily challenge 30 days in a row."),
 ("combo3", 30, "Triple ligne", "Efface 3 lignes ou colonnes en un seul coup.", "Tu as effacé 3 lignes ou colonnes en un seul coup.", "Triple Clear", "Clear 3 rows or columns in one move.", "You cleared 3 rows or columns in one move."),
 ("score1000", 30, "1 000 points", "Marque 1 000 points en une partie.", "Tu as marqué 1 000 points en une partie.", "1,000 Points", "Score 1,000 points in one game.", "You scored 1,000 points in one game."),
 ("score5000", 60, "5 000 points", "Marque 5 000 points en une partie.", "Tu as marqué 5 000 points en une partie.", "5,000 Points", "Score 5,000 points in one game.", "You scored 5,000 points in one game."),
 ("niveau10", 40, "Niveau 10", "Réussis le niveau 10.", "Tu as réussi le niveau 10.", "Level 10", "Complete level 10.", "You completed level 10."),
 ("niveau25", 80, "Niveau 25", "Réussis le niveau 25.", "Tu as réussi le niveau 25.", "Level 25", "Complete level 25.", "You completed level 25."),
 ("mots10", 50, "Devin", "Trouve 10 mots cachés.", "Tu as trouvé 10 mots cachés.", "Word Wizard", "Find 10 hidden words.", "You found 10 hidden words."),
 ("galerie10", 50, "Collectionneur", "Ajoute 10 images à ta collection.", "Tu as ajouté 10 images à ta collection.", "Collector", "Add 10 pictures to your collection.", "You added 10 pictures to your collection."),
 ("parties50", 40, "Habitué", "Termine 50 parties.", "Tu as terminé 50 parties.", "Regular", "Finish 50 games.", "You finished 50 games."),
]
st, gc = req("GET", f"/v1/apps/{APP}/gameCenterDetail", quiet=True); gid = gc["data"]["id"]
st, ex = req("GET", f"/v1/gameCenterDetails/{gid}/gameCenterAchievementsV2?limit=50&include=versions", quiet=True)
deja = {a["attributes"]["vendorIdentifier"]: a for a in ex.get("data", [])}
def image(loc_id, fichier):
    data = open(fichier, "rb").read()
    st, r = req("POST", "/v2/gameCenterAchievementImages", {"data": {"type": "gameCenterAchievementImages", "attributes": {"fileName": os.path.basename(fichier), "fileSize": len(data)}, "relationships": {"localization": {"data": {"type": "gameCenterAchievementLocalizations", "id": loc_id}}}}}, quiet=True)
    if st >= 300: return
    im = r["data"]
    for op in im["attributes"].get("uploadOperations") or []:
        h = {x["name"]: x["value"] for x in op.get("requestHeaders") or []}
        rr = R.request(op["method"], op["url"], headers=h, data=data[op["offset"]:op["offset"] + op["length"]]); print("UPLOAD", rr.status_code)
    req("PATCH", f"/v2/gameCenterAchievementImages/{im['id']}", {"data": {"type": "gameCenterAchievementImages", "id": im["id"], "attributes": {"uploaded": True}}}, quiet=True)
for slug, pts, nf, bf, af, ne, be, ae in SUCCES:
    vid = "dailyblocks." + slug
    if vid in deja:
        a = deja[vid]; print("EXISTE", vid)
        st, vs = req("GET", f"/v2/gameCenterAchievements/{a['id']}/versions", quiet=True); ver = vs["data"][0]["id"]
    else:
        st, r = req("POST", "/v2/gameCenterAchievements", {"data": {"type": "gameCenterAchievements", "attributes": {"referenceName": ne, "vendorIdentifier": vid, "points": pts, "showBeforeEarned": True, "repeatable": False}, "relationships": {"gameCenterDetail": {"data": {"type": "gameCenterDetails", "id": gid}}, "versions": {"data": [{"type": "gameCenterAchievementVersions", "id": "${v1}"}]}}}, "included": [{"type": "gameCenterAchievementVersions", "id": "${v1}"}]})
        if st >= 300: continue
        st, vs = req("GET", f"/v2/gameCenterAchievements/{r['data']['id']}/versions", quiet=True); ver = vs["data"][0]["id"]
    st, locs = req("GET", f"/v2/gameCenterAchievementVersions/{ver}/localizations?include=image", quiet=True)
    have = {l["attributes"]["locale"]: l for l in locs.get("data", [])}
    for loc, n, b, a2, f in (("fr-FR", nf, bf, af, slug + ".png"), ("en-US", ne, be, ae, slug + "_en.png")):
        if loc in have:
            lid = have[loc]["id"]; img = (have[loc].get("relationships", {}).get("image", {}).get("data"))
        else:
            st, r = req("POST", "/v2/gameCenterAchievementLocalizations", {"data": {"type": "gameCenterAchievementLocalizations", "attributes": {"locale": loc, "name": n, "beforeEarnedDescription": b, "afterEarnedDescription": a2}, "relationships": {"version": {"data": {"type": "gameCenterAchievementVersions", "id": ver}}}}}, quiet=True)
            if st >= 300: continue
            lid, img = r["data"]["id"], None
        if not img: image(lid, IMG + f)
    print("OK", vid, ver)
# Classements : nom en français et en anglais
NOMS = {"dailyblocks.jour": ("Défi du jour", "Daily Challenge"), "dailyblocks.record": ("Record", "Best Score")}
st, lbs = req("GET", f"/v1/gameCenterDetails/{gid}/gameCenterLeaderboardsV2?limit=20", quiet=True)
for lb in lbs.get("data", []):
    v = lb["attributes"]["vendorIdentifier"]; fr, en = NOMS.get(v, (None, None))
    if not fr: continue
    st, vs = req("GET", f"/v2/gameCenterLeaderboards/{lb['id']}/versions", quiet=True)
    for ver in vs.get("data", []):
        st, locs = req("GET", f"/v2/gameCenterLeaderboardVersions/{ver['id']}/localizations", quiet=True)
        have = {l["attributes"]["locale"]: l for l in locs.get("data", [])}
        print("CLASSEMENT", v, ver["id"], list(have))
        for loc, n, suf, sing in (("fr-FR", fr, " points", " point"), ("en-US", en, " points", " point")):
            if loc in have: continue
            req("POST", "/v2/gameCenterLeaderboardLocalizations", {"data": {"type": "gameCenterLeaderboardLocalizations", "attributes": {"locale": loc, "name": n, "formatterSuffix": suf, "formatterSuffixSingular": sing}, "relationships": {"version": {"data": {"type": "gameCenterLeaderboardVersions", "id": ver["id"]}}}}})
print("FIN")
