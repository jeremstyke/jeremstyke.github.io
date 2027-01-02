# Mon suivi bébé : vérifie App Groups sur l'appli et le widget, puis supprime leurs anciens profils App Store
# pour qu'EAS en recrée avec le groupe (2 janv. 2027)
import os
os.environ["APP"] = "6855256110"
from asc import req
for ident in ("com.monsuivibebe.app", "com.monsuivibebe.app.ExpoWidgetsTarget"):
    s, b = req("GET", f"/v1/bundleIds?filter[identifier]={ident}&include=bundleIdCapabilities,profiles&limit=5", quiet=True)
    bid = next((x for x in b.get("data", []) if x["attributes"]["identifier"] == ident), None)
    if not bid: print("ABSENT", ident); continue
    caps = [x["attributes"]["capabilityType"] for x in b.get("included", []) if x["type"] == "bundleIdCapabilities"]
    print("CAPS", ident, caps)
    for p in [x for x in b.get("included", []) if x["type"] == "profiles"]:
        s, r = req("DELETE", f"/v1/profiles/{p['id']}", quiet=True)
        print("PROFIL SUPPRIME", ident, p["attributes"].get("name"), s)
