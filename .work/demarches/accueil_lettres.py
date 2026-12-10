# Accueil « Modèles de lettres » de PDF Démarches (10 déc 2026), et page /guides/ réduite aux guides gardés.
import os, re, json, html
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
os.chdir(SITE)
E = lambda x: html.escape(x, quote=True)

# Descriptions des modèles, reprises de la page /modeles/
cartes = dict(re.findall(r'<a class="card" href="(?:\.\./)?/?modeles/([^/"]+)/"><b>[^<]*</b><span>([^<]*)</span>', open("modeles/index.html", encoding="utf-8").read()))
titres = dict(re.findall(r'<a class="card" href="(?:\.\./)?/?modeles/([^/"]+)/"><b>([^<]*)</b>', open("modeles/index.html", encoding="utf-8").read()))
modeles = sorted(d for d in os.listdir("modeles") if os.path.isdir("modeles/" + d) and os.path.exists(f"modeles/{d}/index.html"))
manquants = [m for m in modeles if m not in titres]
for m in manquants:
    s = open(f"modeles/{m}/index.html", encoding="utf-8").read()
    titres[m] = re.sub(r"<[^>]+>", "", re.search(r"<h1>(.*?)</h1>", s, re.S).group(1)).strip()
    cartes[m] = ""

CATS = [
    ("Résiliation, achats et litiges", ["lettre-resiliation", "retractation-achat", "lettre-reclamation", "mise-en-demeure-paiement"]),
    ("Attestations et famille", ["autorisation-parentale", "attestation-sur-l-honneur", "attestation-vie-commune", "attestation-hebergement", "procuration"]),
    ("Logement", ["preavis-depart-logement", "restitution-depot-de-garantie", "demande-travaux-proprietaire", "echeancier-loyer", "changement-adresse",
                  "refus-augmentation-loyer-dpe-f-g", "demande-diagnostics-bailleur", "contestation-dpe-diagnostiqueur"]),
    ("Travail et emploi", ["lettre-de-demission", "demande-conge-parental", "demande-documents-fin-contrat"]),
    ("CAF, Assurance Maladie et impôts", ["recours-caf", "remise-de-dette-caf", "recours-cpam", "reclamation-impots", "demande-delai-paiement-impots", "relance-dossier-administration"]),
]
ranges = {m for _, l in CATS for m in l}
autres = [m for m in modeles if m not in ranges]
if autres: CATS.append(("Autres modèles", autres))
POPULAIRES = ["autorisation-parentale", "lettre-resiliation", "attestation-sur-l-honneur", "attestation-hebergement", "attestation-vie-commune", "procuration"]

def carte(m):
    return f'<a class="card" href="/modeles/{m}/" data-q="{E((titres[m] + " " + cartes[m]).lower())}"><b>{E(titres[m])}</b><span>{E(cartes[m])}</span></a>'

blocs = "".join(f'<section class="lt-cat"><h2>{E(n)}</h2><div class="grid">' + "".join(carte(m) for m in l if m in titres) + "</div></section>" for n, l in CATS)
# 10 déc 2026 (Jeremy) : pages « Résilier [marque] »
RES = [("basic-fit", "Basic-Fit"), ("fitness-park", "Fitness Park"), ("neoness", "Neoness"), ("keep-cool", "Keep Cool"), ("l-orange-bleue", "L'Orange Bleue"), ("free", "Free"), ("sfr", "SFR"), ("bouygues-telecom", "Bouygues Telecom"), ("orange", "Orange"), ("canal-plus", "Canal+"), ("red-by-sfr", "RED by SFR"), ("sosh", "Sosh"), ("l-appart-fitness", "L'Appart Fitness"), ("on-air", "On Air"), ("vita-liberte", "Vita Liberté"), ("netflix", "Netflix"), ("disney-plus", "Disney+"), ("amazon-prime", "Amazon Prime"), ("spotify", "Spotify"), ("deezer", "Deezer")]
blocs += ('<section class="lt-cat"><h2>Résilier un abonnement, par marque</h2><div class="grid">' + "".join(f'<a class="card" href="/resilier/{sl}/" data-q="{E(("résilier résiliation abonnement " + nm).lower())}"><b>Résilier {E(nm)}</b><span>Préavis, adresse et lettre prête</span></a>' for sl, nm in RES) + '</div></section>')
blocs += ('<section class="lt-cat"><h2>Emploi : CV et candidature</h2><div class="grid">'
          '<a class="card" href="/creer-un-cv/" data-q="cv curriculum vitae créer mon cv"><b>Créer mon CV</b><span>Gratuit, 33 modèles, en PDF</span></a>'
          '<a class="card" href="/lettre-de-motivation/" data-q="lettre de motivation candidature"><b>Lettre de motivation</b><span>Gratuite, prête à télécharger en PDF</span></a></div></section>')

n = len(modeles)
MAIN = f'''<main class="wrap">
<h1>Modèles de lettres gratuits, prêts à envoyer</h1>
<p class="lead">Résiliation, attestation, réclamation, préavis, recours : choisissez un modèle, remplissez vos informations et téléchargez votre lettre en PDF. Gratuit, sans inscription.</p>
<p id="dm-compteur" class="dm-compteur" hidden></p>
<form class="lt-search" role="search" onsubmit="return false"><label for="lt-q" class="sr">Chercher un modèle de lettre</label><input id="lt-q" type="search" placeholder="Rechercher une lettre : résiliation, attestation, préavis…" autocomplete="off"></form>
<p class="lt-none" id="lt-none" hidden>Aucun modèle ne correspond. Essayez un autre mot, ou utilisez la <a href="/modeles/lettre-reclamation/">lettre de réclamation</a>, qui s'adapte à la plupart des situations.</p>
<section class="lt-cat lt-pop"><h2>Les plus demandés</h2><div class="grid">{"".join(carte(m) for m in POPULAIRES if m in titres)}</div></section>
{blocs}
<h2>Comment ça marche</h2>
<ol class="lt-steps"><li><b>Choisissez votre modèle</b> parmi les {n} lettres types.</li><li><b>Remplissez le formulaire</b> : la lettre se complète au fur et à mesure.</li><li><b>Téléchargez le PDF</b>, signez-le et envoyez-le, par e-mail ou en recommandé.</li></ol>
<h2>Questions fréquentes</h2>
<details><summary>Les modèles de lettres sont-ils gratuits ?</summary><p>Oui. Tous les modèles sont gratuits, sans inscription et sans limite. Vous téléchargez votre lettre en PDF autant de fois que vous voulez.</p></details>
<details><summary>Mes informations sont-elles envoyées quelque part ?</summary><p>Non. La lettre est créée directement sur votre appareil, dans votre navigateur. Ce que vous tapez n'est pas envoyé sur nos serveurs.</p></details>
<details><summary>Faut-il envoyer la lettre en recommandé ?</summary><p>Pour une résiliation, un préavis, une mise en demeure ou un recours, le recommandé avec accusé de réception est conseillé : il prouve la date d'envoi et de réception. Pour une simple demande, un e-mail ou une lettre simple suffit souvent.</p></details>
<details><summary>Un modèle remplace-t-il un avocat ?</summary><p>Non. Un modèle vous aide à rédiger un courrier clair et complet. Il ne remplace pas un conseil juridique : en cas de doute, renseignez-vous auprès d'un professionnel ou d'une association de consommateurs.</p></details>
</main>
<style>.lt-search{{margin:0 0 18px}}.lt-search input{{width:100%;font-size:18px;padding:14px 16px;border:2px solid var(--line);border-radius:12px;background:#fff;color:var(--ink)}}.lt-search input:focus{{outline:none;border-color:var(--brand)}}.sr{{position:absolute;left:-9999px}}.lt-cat h2{{margin-top:22px}}.lt-steps{{padding-left:22px}}.lt-steps li{{margin:6px 0}}.dm-compteur{{margin:-4px 0 14px;color:#17633C;font-weight:600}}</style>
<script>(function(){{var q=document.getElementById("lt-q"),no=document.getElementById("lt-none");if(!q)return;q.addEventListener("input",function(){{var v=q.value.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").trim(),tot=0;document.querySelectorAll(".lt-cat").forEach(function(c){{var vis=0;c.querySelectorAll(".card").forEach(function(a){{var ok=!v||(a.getAttribute("data-q")||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").indexOf(v)>-1;a.hidden=!ok;if(ok)vis++}});c.hidden=v&&(!vis||c.classList.contains("lt-pop"));tot+=vis}});no.hidden=!v||tot>0}})}})();</script>'''

s = open("index.html", encoding="utf-8").read()
TITRE = "Modèles de lettres gratuits à remplir en PDF | PDF Démarches"  # 10 déc 2026 : titre de nettoyage_textes.py
DESC = "Modèles de lettres gratuits : résiliation, attestation sur l'honneur, autorisation parentale, préavis, réclamation. Remplissez et téléchargez en PDF."
s = re.sub(r"<title>.*?</title>", f"<title>{E(TITRE)}</title>", s)
s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*"', lambda m: m.group(1) + E(DESC) + '"', s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*"', lambda m: m.group(1) + E(TITRE) + '"', s)
s = s.replace('content="Vos papiers au bon format pour vos démarches en ligne"', 'content="Modèles de lettres gratuits en PDF"')
s = re.sub(r'"description": "Site gratuit et indépendant pour préparer[^"]*"', '"description": "Modèles de lettres et de courriers gratuits à remplir en ligne et à télécharger en PDF."', s)
# FAQ des données structurées alignée sur la nouvelle FAQ
faq = [(re.sub("<[^>]+>", "", a), re.sub("<[^>]+>", "", b)) for a, b in re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", MAIN)]
def ld(m):
    d = json.loads(m.group(1))
    g = d.get("@graph", [d])
    g = [x for x in g if x.get("@type") not in ("FAQPage", "WebApplication", "SoftwareApplication", "ItemList", "HowTo")]
    g.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in faq]})
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False) + "</script>"
s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, s, count=1, flags=re.S)
a = s.index('<main'); b = s.index('</main>') + len('</main>')
# 10 déc 2026 : on remplace aussi le style et le script déjà ajoutés après </main> (sinon ils se répètent à chaque passage)
while True:
    m2 = re.match(r'\s*<style>\.lt-search.*?</style>\s*<script>\(function\(\)\{var q=.*?</script>', s[b:], re.S)
    if not m2: break
    b += m2.end()
s = s[:a] + MAIN + s[b:]
open("index.html", "w", encoding="utf-8").write(s)

# 10 déc 2026 (Jeremy) : plus de guides, /guides/ redirige vers l'accueil
print(n, "modèles", manquants)
