# Mon suivi bébé : état de la vérification bêta (groupe externe Famille) et des testeurs (2 janv. 2027)
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3&include=buildBetaDetail", quiet=True)
for b in bs["data"]:
    s, r = req("GET", f"/v1/builds/{b['id']}/betaAppReviewSubmission", quiet=True)
    st = (r.get("data") or {}).get("attributes", {}).get("betaReviewState") if s == 200 else s
    print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"], "REVUE:", st)
s, g = req("GET", f"/v1/apps/{APP}/betaGroups", quiet=True)
for x in g["data"]:
    s, t = req("GET", f"/v1/betaGroups/{x['id']}/betaTesters?limit=20", quiet=True)
    print("GROUPE", x["attributes"]["name"], "interne" if x["attributes"]["isInternalGroup"] else "externe", [(y["attributes"].get("email"), y["attributes"].get("state")) for y in t.get("data", [])])
    s, bb = req("GET", f"/v1/betaGroups/{x['id']}/builds?limit=5", quiet=True)
    print("   builds:", [y["attributes"]["version"] for y in bb.get("data", [])])
