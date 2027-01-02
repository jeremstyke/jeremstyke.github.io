# Mon suivi bébé : que contient le profil du widget (groupes d'apps) ? (2 janv. 2027)
import os, base64, re, json
os.environ["APP"] = "6855256110"
from asc import req
for ident in ("com.monsuivibebe.app", "com.monsuivibebe.app.ExpoWidgetsTarget"):
    s, b = req("GET", f"/v1/bundleIds?filter[identifier]={ident}&include=bundleIdCapabilities,profiles&fields[profiles]=name,profileContent,createdDate&limit=5", quiet=True)
    bid = next((x for x in b.get("data", []) if x["attributes"]["identifier"] == ident), None)
    print("ID", ident, bid and bid["id"])
    for x in b.get("included", []):
        if x["type"] == "bundleIdCapabilities":
            print("  CAP", x["attributes"]["capabilityType"], json.dumps(x["attributes"].get("settings"))[:300])
        if x["type"] == "profiles":
            c = base64.b64decode(x["attributes"].get("profileContent") or "").decode("latin1", "ignore")
            m = re.search(r"com.apple.security.application-groups</key>\s*<array>(.*?)</array>", c, re.S)
            print("  PROFIL", x["attributes"].get("name"), "GROUPES:", re.findall(r"<string>(.*?)</string>", m.group(1)) if m else "aucun")
