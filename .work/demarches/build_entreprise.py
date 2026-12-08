# Construit les 25 guides « Créer son entreprise » de PDF Démarches (8 déc 2026). Relançable.
import json, os, subprocess, sys, html
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D)
from entreprise_data1 import G1, SRC
from entreprise_data2 import G2
from entreprise_data3 import G3
E = lambda s: html.escape(s, quote=False)
ALL = G1 + G2 + G3
from entreprise_plus import PLUS
for g in ALL: g['content'] += '\n' + PLUS[g['slug']]
FIXES = [("/creer-mon-entreprise/", "Créer mon entreprise", "Toutes les étapes et les guides"),
         ("/calculateurs/charges-micro-entrepreneur/", "Calculer mes charges", "Cotisations Urssaf 2026 et net")]
for i, g in enumerate(ALL):
    autres = [ALL[(i + k) % len(ALL)] for k in (1, 2)]
    voir = "".join(f'<a class="card" href="{u}"><b>{E(t)}</b><span>{E(s)}</span></a>' for u, t, s in FIXES + [(f"/guides/{a['slug']}/", a["card_t"], a["card_s"]) for a in autres])
    j = dict(g, rub="entreprise", tool_mode="merge", tool_size="2m", tool_label="guichet unique", tool_full=False, date="2026-12-08", voir=voir,
             sources=f'<p class="note">{E(SRC)}</p>')
    p = f"/tmp/ent_{g['slug']}.json"; json.dump(j, open(p, "w"), ensure_ascii=False)
    subprocess.run(["python3", D + "/new_guide.py", p], check=True)
print(len(ALL), "guides")
