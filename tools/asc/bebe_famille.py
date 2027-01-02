# Mon suivi bébé : donne le dernier build au groupe externe Famille (Doriane) et l'envoie en vérification bêta (2 janv. 2027)
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=1", quiet=True)
b = bs["data"][0]; print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"])
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
fam = next(x for x in g["data"] if x["attributes"]["name"] == "Famille")
s, r = req("POST", f"/v1/betaGroups/{fam['id']}/relationships/builds", {"data": [{"type": "builds", "id": b["id"]}]}, quiet=True)
print("AJOUT GROUPE", s)
s, r = req("POST", "/v1/betaAppReviewSubmissions", {"data": {"type": "betaAppReviewSubmissions", "relationships": {"build": {"data": {"type": "builds", "id": b["id"]}}}}}, quiet=True)
print("REVUE", s, (r.get("data") or {}).get("attributes"), [e.get("detail") for e in r.get("errors", [])][:2])
