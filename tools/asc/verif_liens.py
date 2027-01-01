# Vérifie les liens de l'accueil de jdjweb.app (FR et EN) : statut et adresse finale (2 janv. 2027)
import re, urllib.request, ssl
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1"}), timeout=20)
        return r.status, r.geturl(), r.read(3000).decode("utf-8", "ignore")
    except Exception as e:
        return getattr(e, "code", "ERR"), u, str(e)[:120]
vus = set()
for page in ["https://jdjweb.app/", "https://jdjweb.app/en/"]:
    s, f, t = get(page)
    t = urllib.request.urlopen(page, timeout=20).read().decode("utf-8", "ignore")
    for h in re.findall(r'href="([^"#]+)"', t):
        if h.startswith("/"): h = "https://jdjweb.app" + h
        if not h.startswith("http") or h in vus: continue
        vus.add(h)
        s, f, body = get(h)
        js = re.search(r"location\.replace\('([^']+)", body)
        print("LIEN", s, h, "->", f, ("JS->" + js.group(1)) if js else "")
for u in ["https://jetboxmail.com/", "https://jetboxmail.com/privacy/", "https://jetboxmail.com/support/", "https://jetboxmail.com/terms/"]:
    s, f, body = get(u)
    js = re.search(r"location\.replace\(['\"]([^'\"]+)", body)
    print("EXT", s, u, "->", f, ("JS->" + js.group(1)) if js else "", body[:80].replace("\n", " ") if s != 200 else "")
