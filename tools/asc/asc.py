# Aide pour l'API App Store Connect (jeton, GET, POST, PATCH, DELETE). Clé lue dans les secrets GitHub.
import os, time, json, textwrap, jwt, requests
corps = "".join(l for l in os.environ["P8"].replace("\\n", "\n").splitlines() if "PRIVATE KEY" not in l).replace(" ", "")
cle = "-----BEGIN PRIVATE KEY-----\n" + "\n".join(textwrap.wrap(corps, 64)) + "\n-----END PRIVATE KEY-----\n"
def _tok():
    return jwt.encode({"iss": os.environ["ISS"], "iat": int(time.time()), "exp": int(time.time()) + 1100, "aud": "appstoreconnect-v1"}, cle, algorithm="ES256", headers={"kid": os.environ["KID"]})
B = "https://api.appstoreconnect.apple.com"
def req(m, p, d=None, quiet=False):
    h = {"Authorization": "Bearer " + _tok(), "Content-Type": "application/json"}
    r = requests.request(m, p if p.startswith("http") else B + p, headers=h, data=json.dumps(d) if d is not None else None)
    print(m, p, r.status_code)
    if r.status_code >= 400 or not quiet: print(r.text[:1500])
    try: return r.status_code, r.json()
    except Exception: return r.status_code, {}
APP = os.environ.get("APP", "6849673246")
