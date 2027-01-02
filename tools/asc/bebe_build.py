# Mon suivi bébé : état des derniers builds dans App Store Connect
import os
os.environ["APP"] = "6855256110"
from asc import req, APP
s, bs = req("GET", f"/v1/builds?filter[app]={APP}&sort=-uploadedDate&limit=3", quiet=True)
for b in bs["data"]: print("BUILD", b["attributes"]["version"], b["attributes"]["processingState"], b["attributes"]["uploadedDate"])
