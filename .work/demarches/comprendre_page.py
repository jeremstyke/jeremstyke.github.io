# 29 nov 2026 : page « Comprendre un courrier reçu » (/comprendre-un-courrier/), à partir du gabarit d'un guide.
import re, json, html
ROOT = "site/"
s = open(ROOT + "guides/contacter-la-caf/index.html").read()
URL = "https://pdfdemarches.fr/comprendre-un-courrier/"
T = "Comprendre un courrier de la CAF, des impôts ou de France Travail : explication par l'IA"
D = "Vous avez reçu un courrier administratif et vous ne comprenez pas ? Prenez-le en photo : l'IA explique ce qu'il veut dire, la date limite, quoi faire, et prépare la réponse."
E = lambda x: html.escape(x, quote=True)
s = re.sub(r"<title>.*?</title>", "<title>" + html.escape(T, quote=False) + "</title>", s)
for k in ['name="description"', 'property="og:description"']:
    s = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + E(D), s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(T), s)
s = s.replace("https://pdfdemarches.fr/guides/contacter-la-caf/", URL).replace("og/guides-contacter-la-caf.png", "og/comprendre-un-courrier.png")
s = s.replace('href="../../', 'href="../').replace('src="../../', 'src="../')
faq = [["L'explication est-elle gratuite ?", "Non : elle coûte 1,99 € TTC, en un seul paiement, sans abonnement. Ce prix couvre le coût du service d'IA. Il donne droit à 3 utilisations pendant 24 heures sur votre appareil : 3 explications, ou des lettres rédigées par l'IA sur nos modèles."],
       ["Mon courrier est-il conservé ?", "Non. Le courrier (photo, PDF ou texte) est envoyé à notre service d'IA seulement le temps de l'explication, puis il n'est pas gardé. Vous pouvez cacher votre nom, votre adresse et vos numéros avant l'envoi."],
       ["Quels courriers l'IA peut-elle expliquer ?", "Les courriers de la CAF, de l'Assurance Maladie, des impôts, de France Travail, des caisses de retraite, de l'URSSAF, de la MSA, de la MDPH ou de l'ANTS, mais aussi d'une banque, d'un propriétaire, d'une entreprise ou d'un commissaire de justice."],
       ["L'IA peut-elle se tromper ?", "Oui. Elle explique à partir du texte fourni, sans connaître votre dossier. Vérifiez toujours les dates et les montants sur le courrier, et en cas de doute contactez l'organisme ou un point-justice, gratuit."],
       ["Comment envoyer un courrier papier ?", "Prenez chaque page en photo avec votre téléphone, directement depuis la page (bouton « Prendre en photo »). 5 photos au plus. Pour un courrier reçu en PDF, ajoutez le fichier (4 Mo au plus)."]]
ld = {"@context": "https://schema.org", "@graph": [
  {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Comprendre un courrier", "item": URL}]},
  {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in faq]}]}
s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
s = re.sub(r'<nav class="crumbs".*?</nav>', '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../">Accueil</a> › <span>Comprendre un courrier</span></nav>', s, count=1, flags=re.S)
s = re.sub(r"<h1>.*?</h1>", "<h1>Comprendre un courrier administratif</h1>", s)
s = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">Vous avez reçu un courrier de la CAF, des impôts, de France Travail ou d\'un autre organisme et vous ne savez pas quoi en penser ? Prenez-le en photo ou collez son texte : l\'IA vous explique <b>ce qu\'il veut dire</b>, <b>la date limite</b>, <b>ce que vous pouvez faire</b>, et prépare la réponse si besoin.</p>', s, count=1, flags=re.S)
CSS = "<style>.cmp-txt,.cmp-q,.cmp-rep{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid #c9d1de;border-radius:10px}.cmp-out{margin-top:18px}.cmp-card{background:#fff;border:1px solid #dfe5ee;border-radius:14px;padding:16px 18px;margin:0 0 16px}.cmp-card h2{margin:6px 0 4px;font-size:1.25rem}.cmp-card h3{margin:16px 0 6px;font-size:1.05rem}.cmp-org{margin:0;color:#5b6475}.cmp-res{font-size:1.05rem;line-height:1.55}.cmp-date{background:#FFF4D6;border-radius:10px;padding:10px 12px}.cmp-badge{display:inline-block;margin:0;padding:3px 10px;border-radius:99px;font-weight:700;font-size:.85rem}.cmp-u3{background:#FBE3E1;color:#9B1C12}.cmp-u2{background:#FFF0CC;color:#7A5300}.cmp-u1{background:#E3F3E9;color:#17633C}.cmp-warn{background:#FFF0CC;border-radius:10px;padding:12px}.cmp-copy{margin-top:10px}.cmp-up{position:relative;display:block;text-align:center;border:2px dashed #2350B8;border-radius:14px;padding:18px 12px;background:#F4F7FD;cursor:pointer;margin:0 0 6px}.cmp-up b{display:block;color:#2350B8;font-size:1.08rem}.cmp-up span{display:block;color:#5b6475;font-size:.9rem;margin-top:4px}.cmp-up input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}.cmp-files{margin:0 0 12px;font-weight:600;color:#17633C}.cmp-x{margin-left:8px;font:inherit;font-size:.85rem;background:none;border:1px solid #c9d1de;border-radius:8px;padding:2px 8px;cursor:pointer}</style>"
tool = CSS + '<div class="tool" data-comprendre><noscript><p>Activez JavaScript pour utiliser l\'outil.</p></noscript><p>Chargement...</p></div>'
s = re.sub(r'<div class="tool" data-tool[^>]*>.*?</div>', lambda m: tool, s, count=1, flags=re.S)
content = """<div class="content">
<h2>Comment ça marche</h2>
<ol><li><b>Prenez le courrier en photo</b>, une photo par page, bien à plat et bien éclairé. Vous pouvez aussi ajouter le PDF reçu dans votre espace en ligne, ou coller le texte.</li><li><b>Ajoutez votre question</b> si vous en avez une.</li><li><b>Réglez 1,99 €</b> (paiement unique sur Gumroad) : l'explication s'affiche en une vingtaine de secondes, avec la date limite, les démarches possibles et une réponse prête à envoyer quand c'est utile.</li></ol>
<p>Vous pouvez cacher votre nom, votre adresse et vos numéros (avec le doigt sur la photo, par exemple) : l'explication reste la même.</p>
<h2>Les courriers qui posent le plus de questions</h2>
<ul><li><b>Trop-perçu ou dette CAF</b> : la Caf vous demande de rembourser de l'argent versé en trop. Vous pouvez contester ou demander une remise, voir notre <a href="../modeles/remise-de-dette-caf/">modèle de demande de remise de dette</a>.</li><li><b>Avis ou mise en demeure des impôts</b> : un montant à payer, souvent avec une majoration. Un délai de paiement est possible : <a href="../modeles/demande-delai-paiement-impots/">modèle de demande de délai</a>.</li><li><b>Refus de l'Assurance Maladie</b> : indemnités journalières, remboursement, arrêt de travail. Le <a href="../modeles/recours-cpam/">recours CPAM</a> se fait dans les 2 mois.</li><li><b>Courriers de France Travail</b> : convocation, radiation, trop-perçu d'allocation. Voir <a href="../guides/contacter-france-travail/">comment contacter France Travail</a>.</li><li><b>Demande de pièces</b> : l'organisme attend un justificatif. Nos outils réduisent et assemblent vos documents au bon format.</li></ul>
<h2>Les réflexes à avoir quand on reçoit un courrier</h2>
<p>Notez la <b>date de réception</b> et gardez l'enveloppe : beaucoup de délais (2 mois pour un recours amiable, par exemple) partent de cette date. Ne laissez pas passer une date limite, même si vous n'êtes pas d'accord : une réponse écrite, même courte, vous protège. Et en cas de doute, appelez l'organisme ou faites-vous aider gratuitement dans un espace France services.</p>
<div class="box liens-utiles"><b>Sur le même sujet</b><ul><li><a href="../modeles/">Modèles de lettres gratuits</a></li><li><a href="../guides/contacter-la-caf/">Contacter la CAF</a></li><li><a href="../guides/contacter-les-impots/">Contacter les impôts</a></li><li><a href="../calculateurs/delai-recours-caf/">Calculer la date limite d'un recours</a></li></ul></div>
<h2>Questions fréquentes</h2>""" + "".join("<details><summary>" + html.escape(q) + "</summary><p>" + html.escape(r) + "</p></details>" for q, r in faq) + "\n</div>\n\n"
a = s.index('<div class="content">'); b = s.index('<div class="promo">')
s = s[:a] + content + s[b:]
s = re.sub(r'<script src="\.\./assets/app\.js\?v=\d+" defer></script>', '<script src="../assets/comprendre.js?v=2" defer></script>', s)
assert "comprendre.js" in s and "data-comprendre" in s and "—" not in s and "–" not in s
import os; os.makedirs(ROOT + "comprendre-un-courrier", exist_ok=True)
open(ROOT + "comprendre-un-courrier/index.html", "w").write(s)
sm = open(ROOT + "sitemap.xml").read()
if URL not in sm: open(ROOT + "sitemap.xml", "w").write(sm.replace("</urlset>", "<url><loc>" + URL + "</loc><lastmod>2026-11-29</lastmod><priority>0.8</priority></url></urlset>"))
print("ok")
