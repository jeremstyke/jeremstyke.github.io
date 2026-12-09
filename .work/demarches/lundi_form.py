# Encart d'inscription à Lundi Entrepreneur (lettre du lundi, lundientrepreneur.fr) sur les guides Créer son entreprise (9 déc 2026).
# Idempotent : remplace l'encart s'il existe déjà. Appelé à la fin de ranger_site.py.
import os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, "site")
sys.path.insert(0, D)
from entreprise_data1 import G1
from entreprise_data2 import G2
from entreprise_data3 import G3
from entreprise_data4 import G4

ENCART = """<!-- lundi --><aside class="lundi-encart" style="margin:30px 0;padding:22px;border-radius:16px;background:#f7f7f5;border:1px solid #e7e5e0;color:#15171a">
<p style="margin:0 0 4px;font-weight:600;font-size:21px;color:#15171a;font-family:Georgia,serif">Recevez Lundi Entrepreneur</p>
<p style="margin:0 0 14px;color:#5d6166">Chaque lundi matin, 5 minutes pour faire avancer votre entreprise : Urssaf, impôts, factures, aides. Gratuit, une fois par semaine.</p>
<form class="lundi-form" data-source="guide" novalidate style="background:transparent;padding:0;color:#15171a">
<div style="display:flex;gap:8px;flex-wrap:wrap"><input type="email" name="email" autocomplete="email" inputmode="email" placeholder="votre@email.fr" aria-label="Votre e-mail" required style="flex:1;min-width:200px;font-size:16px;padding:12px;border:1px solid #d7d5cf;border-radius:9px">
<button type="submit" style="font-weight:800;font-size:15px;padding:12px 16px;border:0;border-radius:9px;background:#15171a;color:#fff;cursor:pointer">Recevoir la lettre</button></div>
<input type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.45;color:#5d6166;margin-top:10px"><input type="checkbox" name="accord" style="margin-top:2px"><span>J'accepte de recevoir Lundi Entrepreneur chaque lundi par e-mail. Désinscription en un clic. <a href="https://jeremstyke.github.io/lundientrepreneur/confidentialite/">Confidentialité</a></span></label>
<p class="msg" role="status" aria-live="polite" style="margin:8px 0 0;font-weight:600;font-size:14px"></p></form></aside>
<script src="/assets/lundi.js?v=1" defer></script><!-- /lundi -->"""

def poser(p):
    if not os.path.exists(p): return 0
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"\n?<!-- lundi -->.*?<!-- /lundi -->", "", s, flags=re.S)
    if "<h2>Questions fréquentes</h2>" in s:
        s = s.replace("<h2>Questions fréquentes</h2>", ENCART + "\n<h2>Questions fréquentes</h2>", 1)
    elif "</main>" in s:
        s = s.replace("</main>", ENCART + "\n</main>", 1)
    else:
        return 0
    open(p, "w", encoding="utf-8").write(s); return 1

slugs = [g["slug"] for g in G1 + G2 + G3 + G4] + ["compte-bancaire-micro-entreprise"]
n = sum(poser(os.path.join(S, "guides", x, "index.html")) for x in slugs) + poser(os.path.join(S, "creer-mon-entreprise", "index.html"))
print(n, "pages avec l'encart Lundi Entrepreneur")
