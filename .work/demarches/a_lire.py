# 5 déc 2026 (Jeremy) : bloc « À lire aussi » en bas des actus et des guides de PDF Démarches.
# Actus : les 3 actus les plus récentes (hors celle de la page). Guides : les 3 guides les plus proches (mots du titre et de l'adresse).
# Idempotent (entre <!--alire--> et <!--/alire-->). Lancé par build_llms.py, donc à chaque publication.
import glob, html, json, os, re
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
STOP = set("de du des la le les un une et a au aux en pour sur par avec sans son sa ses vos votre comment quoi quel quelle quels quelles est faire fait qui que ou plus moins d l 2026 2027 guide exemple exemples conseils conseil modele modèle gratuit gratuite faut bien tout tous".split())
CSS = "<style>.alire{margin:34px 0 8px}.alire h2{font-size:1.25rem;margin:0 0 12px}.alire .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.alire .card{display:block;padding:14px 16px;border:1px solid #dfe3ea;border-radius:12px;text-decoration:none;color:inherit;background:#fff}.alire .card:hover{border-color:#17784A}.alire .card b{display:block;line-height:1.3;margin-bottom:4px}.alire .card span{font-size:.9rem;color:#5b6475}</style>"

def lire(p):
    s = open(p).read()
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    t = html.unescape(re.sub(r"<[^>]+>", "", h1.group(1))).strip() if h1 else ""
    return s, t, html.unescape(d.group(1)) if d else ""

def mots(x):
    x = re.sub(r"[^a-z0-9àâçéèêëîïôûùüÿœ ]", " ", x.lower().replace("-", " "))
    return {w for w in x.split() if len(w) > 2 and w not in STOP}

def court(t, n=60):
    t = re.sub(r"\s*:\s.*$", "", t) if len(t) > 40 else t
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "..."

def famille(slug):
    for k, f in (("cv", "cv"), ("lettre-de-motivation", "cv"), ("candidature", "cv"), ("entretien", "cv"), ("taille-max", "taille"), ("contacter", "contact"),
                 ("dates", "dates"), ("calendrier", "dates"), ("paiement", "dates"), ("versement", "dates"), ("photo", "fichier"), ("scanner", "fichier"),
                 ("fichier", "fichier"), ("pdf", "fichier"), ("format", "fichier")):
        if k in slug.split("-") or slug.startswith(k): return f
    return ""

def bloc(items):
    cards = "".join(f'<a class="card" href="{u}"><b>{html.escape(t)}</b><span>{html.escape(s)}</span></a>' for u, t, s in items)
    return f'<!--alire-->{CSS}<section class="alire" aria-labelledby="alire-t"><h2 id="alire-t">À lire aussi</h2><div class="grid">{cards}</div></section><!--/alire-->'

def poser(p, s, b):
    s = re.sub(r"<!--alire-->.*?<!--/alire-->\n?", "", s, flags=re.S)
    if "\n</main>" not in s: return False
    s = s.replace("\n</main>", "\n" + b + "\n</main>", 1)
    open(p, "w").write(s); return True

n = 0
# Actus
A = json.load(open(os.path.join(D, "actus/actus.json")))
info = {}
for a in A:
    p = os.path.join(D, "actus", a["slug"], "index.html")
    if os.path.exists(p): info[a["slug"]] = lire(p)
for a in A:
    if a["slug"] not in info: continue
    autres = [b for b in A if b["slug"] != a["slug"] and b["slug"] in info][:3]
    if not autres: continue
    items = [(f"/actus/{b['slug']}/", b.get("card_t") or court(info[b["slug"]][1]), b.get("card_s") or b.get("cat", "")) for b in autres]
    s = info[a["slug"]][0]
    n += poser(os.path.join(D, "actus", a["slug"], "index.html"), s, bloc(items))
# Guides : titres courts des cartes de la page /guides/ quand ils existent
CARTE = {m.group(1): (html.unescape(m.group(2)), html.unescape(m.group(3))) for m in re.finditer(r'<a class="card" href="[./]*/?guides/([^/"]+)/"><b>(.*?)</b><span>(.*?)</span>', open(os.path.join(D, "guides/index.html")).read())}
G = {}
for p in glob.glob(os.path.join(D, "guides/*/index.html")):
    slug = p.split("/")[-2]
    s, t, d = lire(p)
    if 'http-equiv="refresh"' in s or not t: continue
    G[slug] = (p, s, t, d, mots(slug + " " + t))
for slug, (p, s, t, d, m) in G.items():
    sc = []
    for o, (_, _, t2, d2, m2) in G.items():
        if o == slug: continue
        j = len(m & m2) / (len(m | m2) or 1) + (0.5 if famille(slug) and famille(slug) == famille(o) else 0) + (0.05 if o in CARTE else 0)
        sc.append((j, o))
    sc.sort(key=lambda x: (-x[0], x[1]))
    # Pas assez proches : on complète avec les guides les plus consultés.
    POP = ["envoyer-document-france-travail", "combien-de-temps-garder-papiers", "justificatif-de-domicile", "erreur-televersement-document", "dates-versement-caf", "pieces-dossier-mdph"]
    bons = [x for x in sc if x[0] >= 0.12][:3]
    for o in POP:
        if len(bons) >= 3: break
        if o != slug and o in G and o not in [b[1] for b in bons]: bons.append((0, o))
    sc = bons
    items = [(f"/guides/{o}/", court(CARTE[o][0]), CARTE[o][1]) if o in CARTE else (f"/guides/{o}/", court(G[o][2]), court(G[o][3], 90)) for _, o in sc[:3]]
    n += poser(p, s, bloc(items))
print("à lire aussi :", n, "pages")
