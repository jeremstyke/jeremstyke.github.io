# 10 déc 2026 (Jeremy) : suppression des guides CV, redirigés vers le créateur de CV ; liens vers des pages redirigées retirés partout.
import os, re, json
from urllib.parse import urljoin, urlparse
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site"); os.chdir(SITE)
DOM = "https://pdfdemarches.fr"
CV = re.compile(r"(^cv-|-cv$|comment-faire-un-cv|comparatif-createurs-cv)")
def stub(v):
    return ('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>PDF Démarches</title>'
            f'<link rel="canonical" href="{DOM}{v}"><meta name="robots" content="noindex,follow">'
            f'<meta http-equiv="refresh" content="0;url={v}"><script>location.replace("{v}"+location.hash)</script></head>'
            f'<body><p>Cette page a été déplacée : <a href="{v}">continuer</a>.</p></body></html>')
RJ = os.path.join(os.path.dirname(SITE), "redirections_lettres.json"); red = json.load(open(RJ))
for g in os.listdir("guides"):
    p = f"guides/{g}/index.html"
    if os.path.isdir(f"guides/{g}") and CV.search(g) and os.path.exists(p) and 'http-equiv="refresh"' not in open(p).read():
        for f in os.listdir(f"guides/{g}"):
            q = f"guides/{g}/{f}"
            if os.path.isfile(q): os.remove(q)
        open(p, "w").write(stub("/creer-un-cv/")); red[f"/guides/{g}/"] = "/creer-un-cv/"
json.dump(red, open(RJ, "w"), ensure_ascii=False, indent=0)
def redir(u):
    p = os.path.join(u.strip("/"), "index.html") if u != "/" else "index.html"
    return os.path.exists(p) and 'http-equiv="refresh"' in open(p).read()
def cible(href, base):
    if href.startswith(("#", "mailto:", "tel:", "javascript:", "data:")): return False
    u = urlparse(urljoin(DOM + base, href))
    if u.netloc != "pdfdemarches.fr": return False
    p = u.path if u.path.endswith("/") or "." in u.path.rsplit("/", 1)[-1] else u.path + "/"
    return p.endswith("/") and redir(p)
n = 0
for r, _, fs in os.walk("."):
    for f in fs:
        if not f.endswith(".html"): continue
        p = os.path.join(r, f); s = open(p).read()
        if 'http-equiv="refresh"' in s: continue
        base = "/" + r[2:] + "/" if r != "." else "/"
        o = s
        def sans(m):
            e = m.group(0); h = re.search(r'href="([^"]*)"', e)
            if not (h and cible(h.group(1), base)): return e
            txt = re.sub(r"<[^>]+>", "", re.sub(r"<a\b.*?</a>", "", e, flags=re.S)).strip()
            return e if len(txt) > 25 and not e.startswith('<a class="card"') else ""
        s = re.sub(r"<li>(?:(?!</?li>).)*?</li>", sans, s, flags=re.S)
        s = re.sub(r'<a class="card"[^>]*>.*?</a>', sans, s, flags=re.S)
        s = re.sub(r"<ul>\s*</ul>", "", s)
        s = re.sub(r'<a\b[^>]*?href=(["\'])([^"\']*)\1[^>]*>(.*?)</a>', lambda m: m.group(3) if cible(m.group(2), base) else m.group(0), s, flags=re.S)
        if s != o: open(p, "w").write(s); n += 1
print(n, "pages nettoyées")
