# Télécharge la spec OpenAPI d'Apple et affiche les schémas Game Center utiles
import requests, zipfile, io, json
z = zipfile.ZipFile(io.BytesIO(requests.get("https://developer.apple.com/sample-code/app-store-connect/app-store-connect-openapi-specification.zip").content))
spec = json.loads(z.read([n for n in z.namelist() if n.endswith(".json")][0]))
S = spec["components"]["schemas"]
for k in ["GameCenterAchievementV2CreateRequest","GameCenterAchievementVersionV2CreateRequest","GameCenterAchievementLocalizationV2CreateRequest","GameCenterAchievementImageV2CreateRequest","GameCenterAchievementImageV2UpdateRequest","GameCenterLeaderboardLocalizationV2CreateRequest","ReviewSubmissionItemCreateRequest"]:
    print("=====", k); print(json.dumps(S.get(k), separators=(",",":"))[:3500])
for p in spec["paths"]:
    if "gameCenterAchievement" in p or "gameCenterLeaderboardLocalization" in p: print("PATH", p, list(spec["paths"][p].keys()))
