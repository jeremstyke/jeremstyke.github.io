# Retire Daily Blocks 1.1 de la vérification (demande de Jeremy du 21 déc 2026, 10h23 : ajouter les succès avant)
from asc import *
st, subs = req("GET", f"/v1/reviewSubmissions?filter[app]={APP}&limit=10")
for s in subs.get("data", []):
    print("SOUMISSION", s["id"], s["attributes"].get("state"))
    if s["attributes"].get("state") in ("WAITING_FOR_REVIEW", "IN_REVIEW"):
        req("PATCH", f"/v1/reviewSubmissions/{s['id']}", {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}})
st, gc = req("GET", f"/v1/apps/{APP}/gameCenterDetail")
gid = (gc.get("data") or {}).get("id"); print("GCDETAIL", gid)
if gid:
    req("GET", f"/v1/gameCenterDetails/{gid}/gameCenterLeaderboards?limit=10")
    req("GET", f"/v1/gameCenterDetails/{gid}/gameCenterAchievements?limit=10")
    req("GET", f"/v2/gameCenterDetails/{gid}/gameCenterLeaderboardsV2?limit=10")
for lid in ("8d3a7e0d-aca3-44a1-85bc-64cb157981a1", "99f8f124-821f-426c-9b0c-17d6e34d2b8f"):
    req("GET", f"/v2/gameCenterLeaderboardVersions/{lid}?include=localizations,leaderboard")
