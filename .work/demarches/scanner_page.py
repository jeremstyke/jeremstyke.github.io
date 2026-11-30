# 30 nov 2026 : page « Scanner un document avec son téléphone » (/scanner-un-document/), à partir du gabarit d'un guide.
import re, json, html, os
ROOT = "site/"
s = open(ROOT + "guides/contacter-la-caf/index.html").read()
SLUG = "scanner-un-document"
URL = "https://pdfdemarches.fr/" + SLUG + "/"
T = "Scanner un document avec son téléphone en PDF, gratuit et sans appli"
D = "Scannez vos papiers avec l'appareil photo de votre téléphone : bords détectés, page redressée, rendu de scanner et PDF à la bonne taille. Gratuit, sans appli, rien n'est envoyé."
E = lambda x: html.escape(x, quote=True)
s = re.sub(r"<title>.*?</title>", "<title>" + html.escape(T, quote=False) + "</title>", s)
for k in ['name="description"', 'property="og:description"']:
    s = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + E(D), s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(T), s)
s = s.replace("https://pdfdemarches.fr/guides/contacter-la-caf/", URL).replace("og/guides-contacter-la-caf.png", "og/" + SLUG + ".png")
s = s.replace('href="../../', 'href="../').replace('src="../../', 'src="../')
faq = [["Faut-il installer une application ?", "Non. Le scanner fonctionne directement dans le navigateur de votre téléphone (Safari, Chrome), sans appli et sans inscription."],
       ["Mes documents sont-ils envoyés sur Internet ?", "Non. La détection des bords, le redressement et la création du PDF se font sur votre téléphone. Aucune photo n'est envoyée sur un serveur."],
       ["Comment avoir un bon scan ?", "Posez la feuille à plat sur une surface plus sombre qu'elle, dans un endroit bien éclairé, sans ombre de votre téléphone dessus, et prenez la page en entier. Si les bords sont mal trouvés, faites glisser les 4 coins."],
       ["Puis-je scanner plusieurs pages dans un seul PDF ?", "Oui. Scannez les pages les unes après les autres : elles sont réunies dans un seul PDF, dans l'ordre. Vous pouvez retirer une page avant de créer le fichier."],
       ["Le PDF sera-t-il accepté par la CAF ou l'ANTS ?", "Choisissez la taille maximale demandée (1 Mo pour la CAF ou la carte grise, 2 Mo pour la MDPH ou France Travail) : le PDF est réduit automatiquement pour la respecter."],
       ["Quelle est la différence entre Document et Noir et blanc ?", "Document blanchit le fond et fonce l'écriture en gardant les couleurs (tampons, logos). Noir et blanc donne un rendu de photocopie, plus léger, idéal pour du texte."]]
ld = {"@context": "https://schema.org", "@graph": [
  {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Scanner un document", "item": URL}]},
  {"@type": "WebApplication", "name": "Scanner un document avec son téléphone", "url": URL, "applicationCategory": "UtilitiesApplication", "operatingSystem": "Tous", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}},
  {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in faq]}]}
s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
s = re.sub(r'<nav class="crumbs".*?</nav>', '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../">Accueil</a> › <span>Scanner un document</span></nav>', s, count=1, flags=re.S)
s = re.sub(r"<h1>.*?</h1>", "<h1>Scanner un document avec son téléphone</h1>", s)
s = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">Prenez vos papiers en photo : le site <b>trouve les bords de la feuille, la redresse et lui donne un rendu de scanner</b>, puis crée un PDF à la bonne taille pour la CAF, l\'ANTS ou les impôts. Gratuit, sans appli, et rien n\'est envoyé sur Internet.</p>', s, count=1, flags=re.S)
CSS = """<style>.scn-start{display:flex;flex-direction:column;gap:10px;align-items:stretch}.scn-cam{font-size:1.15rem;padding:18px}.scn-gal,.scn-lien{background:none;border:0;color:#2350B8;text-decoration:underline;font:inherit;cursor:pointer;padding:6px}.scn-aide{font-size:.95rem;color:#5b6475;margin:4px 0 0}.scn-t{margin:0 0 10px}.scn-edit{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;margin:0 auto 12px;max-width:520px}.scn-cv{display:block;width:100%;height:auto;border-radius:8px}.scn-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.scn-svg polygon{fill:rgba(35,80,184,.15);stroke:#2350B8;stroke-width:6;vector-effect:non-scaling-stroke}.scn-h{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid #2350B8;box-shadow:0 1px 4px rgba(0,0,0,.35);touch-action:none;cursor:grab}.scn-h.on{transform:scale(1.25);background:#2350B8}.scn-row{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 14px}.scn-sec{font:inherit;font-weight:600;padding:10px 14px;border-radius:10px;border:1px solid #c9d1de;background:#fff;cursor:pointer}.scn-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.scn-chip{font:inherit;padding:9px 14px;border-radius:999px;border:1px solid #c9d1de;background:#fff;cursor:pointer}.scn-chip.on{background:#10204a;color:#fff;border-color:#10204a}.scn-res{display:block;max-width:100%;max-height:70vh;margin:0 auto;border:1px solid #dfe5ee;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.08)}.scn-pages{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin:0 0 16px}.scn-pg{position:relative;margin:0;text-align:center;font-size:.85rem}.scn-pg img{width:100%;aspect-ratio:3/4;object-fit:cover;border:1px solid #dfe5ee;border-radius:6px;background:#fff}.scn-del{position:absolute;top:4px;right:4px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(16,32,74,.85);color:#fff;cursor:pointer}.scn-fin{margin-top:18px;padding-top:14px;border-top:1px dashed #dfe5ee}.scn-fin select,.scn-fin input[type=text]{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #c9d1de;border-radius:10px;margin:4px 0 10px}</style>"""
tool = CSS + '<div class="tool" data-scanner><noscript><p>Activez JavaScript pour utiliser le scanner.</p></noscript><p>Chargement...</p></div>'
s = re.sub(r'<div class="tool" data-tool[^>]*>.*?</div>', lambda m: tool, s, count=1, flags=re.S)
content = """<div class="content">
<h2>Comment ça marche</h2>
<ol><li><b>Touchez « Scanner un document »</b> : l'appareil photo s'ouvre. Prenez la feuille en entier, posée à plat sur une table plus sombre.</li><li><b>Vérifiez le cadrage</b> : les bords sont trouvés automatiquement. Faites glisser les 4 coins si besoin.</li><li><b>Choisissez le rendu</b> : Document (fond blanc, écriture nette), Noir et blanc (comme une photocopie) ou la photo d'origine.</li><li><b>Ajoutez les autres pages</b>, puis créez le PDF à la taille demandée par l'administration.</li></ol>
<h2>Les conseils pour un scan lisible</h2>
<ul><li><b>De la lumière, sans ombre</b> : près d'une fenêtre en journée, plutôt qu'avec le flash qui fait un reflet.</li><li><b>Un fond contrasté</b> : une feuille blanche sur une table en bois ou un tissu foncé, pour que les bords soient bien trouvés.</li><li><b>Le téléphone bien au-dessus</b> : tenez-le parallèle à la feuille, à 30 ou 40 cm. Le site corrige l'angle, mais moins il y en a, plus le texte est net.</li><li><b>Une page par photo</b> : pour un recto verso, scannez le recto puis le verso, ils seront dans le même PDF.</li></ul>
<h2>Vos documents restent sur votre téléphone</h2>
<p>Pièce d'identité, avis d'imposition, fiche de paie : tout le traitement se fait dans votre navigateur. Aucune photo n'est envoyée sur un serveur. Le PDF est gardé dans <a href="../mes-documents/">Mes documents</a>, sur votre appareil, pour la prochaine démarche.</p>
<p>Votre PDF est encore trop lourd ou vous devez le joindre à d'autres fichiers ? Utilisez nos outils pour <a href="../">réduire la taille d'un PDF ou fusionner plusieurs PDF</a>. Pour le transmettre à une personne, <a href="../envoyer-des-documents/">envoyez-le par lien sécurisé</a>.</p>
<div class="box liens-utiles"><b>Sur le même sujet</b><ul><li><a href="../guides/scanner-document-telephone/">Bien scanner un document avec son téléphone (iPhone, Android)</a></li><li><a href="../guides/recto-verso-carte-identite-pdf/">Recto verso de la carte d'identité en un seul PDF</a></li><li><a href="../guides/scanner-avis-imposition-plusieurs-pages/">Scanner un avis d'imposition de plusieurs pages</a></li><li><a href="../pack/">Préparer tout un dossier en une fois</a></li></ul></div>
<h2>Questions fréquentes</h2>""" + "".join("<details><summary>" + html.escape(q) + "</summary><p>" + html.escape(r) + "</p></details>" for q, r in faq) + "\n</div>\n\n"
a = s.index('<div class="content">'); b = s.index('<div class="promo">')
s = s[:a] + content + s[b:]
s = re.sub(r'(<script src="\.\./assets/app\.js\?v=\d+" defer></script>)', r'\1<script src="../assets/scanner.js?v=1" defer></script>', s)
assert "scanner.js" in s and "data-scanner" in s and "—" not in s and "–" not in s
os.makedirs(ROOT + SLUG, exist_ok=True)
open(ROOT + SLUG + "/index.html", "w").write(s)
sm = open(ROOT + "sitemap.xml").read()
if URL not in sm: open(ROOT + "sitemap.xml", "w").write(sm.replace("</urlset>", "<url><loc>" + URL + "</loc><lastmod>2026-11-30</lastmod><priority>0.8</priority></url></urlset>"))
print("ok")
