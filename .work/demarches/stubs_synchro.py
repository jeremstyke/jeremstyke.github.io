# 10 déc 2026 : redirections pour les pages que la synchro fabriquait (avis des agences, questions), retirées avec la refonte.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
REGLES = {"avis-caf": "/modeles/recours-caf/", "avis-cpam": "/modeles/recours-cpam/", "avis-centre-impots": "/modeles/reclamation-impots/",
          "avis-france-travail": "/modeles/demande-documents-fin-contrat/", "avis-prefecture": "/", "questions": "/"}
def stub(v):
    return ('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>PDF Démarches</title>'
            f'<link rel="canonical" href="https://pdfdemarches.fr{v}"><meta name="robots" content="noindex,follow">'
            f'<meta http-equiv="refresh" content="0;url={v}"><script>location.replace("{v}"+location.hash)</script></head>'
            f'<body><p>Cette page a été déplacée : <a href="{v}">continuer</a>.</p></body></html>')
liste = json.load(open(sys.argv[1]))
red = json.load(open(os.path.join(os.path.dirname(SITE), "redirections_lettres.json")))
for u in liste:
    v = REGLES.get(u.split("/")[1], "/")
    d = os.path.join(SITE, u.strip("/")); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(stub(v)); red[u] = v
json.dump(red, open(os.path.join(os.path.dirname(SITE), "redirections_lettres.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(liste), "redirections ajoutées")
