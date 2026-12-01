# 30 nov 2026 : page « Envoyer un dossier par lien sécurisé » (/envoyer/), à partir du gabarit d'un guide.
import re, json, html, os
ROOT = "site/"
s = open(ROOT + "guides/contacter-la-caf/index.html").read()
URL = "https://pdfdemarches.fr/envoyer-des-documents/"
T = "Envoyer des documents par lien sécurisé, chiffré et gratuit"
D = "Envoyez vos justificatifs à une assistante sociale, un notaire ou un proche par un lien chiffré : 50 Mo, gratuit, sans inscription, supprimé au bout de 7 jours."
E = lambda x: html.escape(x, quote=True)
s = re.sub(r"<title>.*?</title>", "<title>" + html.escape(T, quote=False) + "</title>", s)
for k in ['name="description"', 'property="og:description"']:
    s = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + E(D), s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(T), s)
s = s.replace("https://pdfdemarches.fr/guides/contacter-la-caf/", URL).replace("og/guides-contacter-la-caf.png", "og/envoyer-des-documents.png")
s = s.replace('href="../../', 'href="../').replace('src="../../', 'src="../')
faq = [["Le service est-il gratuit ?", "Oui, sans inscription et sans publicité dans le lien. Vous pouvez envoyer jusqu'à 50 Mo par lien, et 10 envois par jour."],
       ["Qui peut lire mes documents ?", "Seulement les personnes qui ont le lien complet. Les documents sont chiffrés sur votre appareil avant l'envoi et la clé se trouve dans le lien, après le #. Elle n'est jamais envoyée sur nos serveurs : nous ne pouvons pas les lire."],
       ["Combien de temps le lien reste-t-il valable ?", "7 jours. Ensuite, les documents sont supprimés définitivement. Vous pouvez aussi les supprimer avant, depuis cette page, sur l'appareil qui a fait l'envoi."],
       ["La personne doit-elle créer un compte ?", "Non. Elle ouvre le lien, clique sur Télécharger et récupère les documents, sur téléphone ou sur ordinateur."],
       ["Puis-je envoyer plusieurs documents ?", "Oui. S'il y en a plusieurs, ils sont regroupés dans un seul fichier ZIP, toujours chiffré. Vous pouvez les choisir dans votre appareil ou dans Mes documents."]]
ld = {"@context": "https://schema.org", "@graph": [
  {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"}, {"@type": "ListItem", "position": 2, "name": "Envoyer des documents", "item": URL}]},
  {"@type": "WebApplication", "name": "Envoyer des documents par lien sécurisé", "url": URL, "applicationCategory": "UtilitiesApplication", "operatingSystem": "Tous", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}, "inLanguage": "fr"},
  {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in faq]}]}
s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
s = re.sub(r'<nav class="crumbs".*?</nav>', '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../">Accueil</a> › <span>Envoyer des documents</span></nav>', s, count=1, flags=re.S)
s = re.sub(r"<h1>.*?</h1>", "<h1>Envoyer des documents par lien sécurisé</h1>", s)
s = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">Envoyez vos justificatifs à une assistante sociale, un notaire, une agence ou un proche, sans pièce jointe trop lourde. Vos documents sont <b>chiffrés sur votre appareil</b> : la personne reçoit un lien, nous ne pouvons pas les lire. Gratuit, 50 Mo, supprimé au bout de 7 jours.</p>', s, count=1, flags=re.S)
CSS = "<style>.env-drop{display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center;border:2px dashed #c9d1de;border-radius:14px;padding:26px 14px;text-align:center;cursor:pointer;background:#fff}.env-drop:hover{border-color:#17784A}.env-drop span{color:#5b6475;font-size:.92rem}.env-sec{display:inline-block;font:inherit;font-weight:600;padding:9px 14px;border-radius:10px;border:1px solid #c9d1de;background:#fff;color:inherit;cursor:pointer;text-decoration:none;margin:10px 8px 0 0}.env-liste{list-style:none;padding:0;margin:12px 0}.env-liste li{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #eef1f5}.env-liste li small{color:#5b6475}.env-liste button{border:0;background:none;font-size:1rem;cursor:pointer}.env-tot{font-weight:600}.env-lab{display:block;font-weight:600;margin:14px 0 6px}.env-msg,.env-lien{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #c9d1de;border-radius:10px}.env-go{margin-top:14px}.env-go[disabled]{opacity:.5}.env-out{margin-top:16px}.env-ok{background:#fff;border:1px solid #dfe5ee;border-radius:14px;padding:16px 18px}.env-big{font-size:1.25rem;font-weight:700;margin:0 0 10px}.env-row{display:flex;flex-wrap:wrap;gap:0;align-items:center}.env-petit{font-size:.9rem;color:#5b6475}.env-err{background:#fdecec;border-radius:10px;padding:12px 14px}.env-bar{height:8px;background:#eef1f5;border-radius:99px;overflow:hidden}.env-bar i{display:block;height:100%;width:0;background:#17784A;transition:width .2s}.env-pick{margin-top:8px}.env-chk{display:block;padding:6px 0}.env-mot{margin:10px 0;padding:10px 14px;border-left:4px solid #E8C77A;background:#FBF3DF;border-radius:8px}.env-anciens{margin-top:22px}.env-anciens h3{font-size:1rem}.env-anciens small{color:#5b6475}</style>"
tool = CSS + '<div class="tool" data-envoyer><noscript><p>Activez JavaScript pour utiliser l\'outil.</p></noscript><p>Chargement...</p></div>'
s = re.sub(r'<div class="tool" data-tool[^>]*>.*?</div>', lambda m: tool, s, count=1, flags=re.S)
content = """<div class="content">
<h2>Comment ça marche</h2>
<ol><li><b>Choisissez vos documents</b> sur votre téléphone ou votre ordinateur, ou directement dans <a href="../mes-documents/">Mes documents</a>. 50 Mo au total.</li><li><b>Cliquez sur « Créer le lien sécurisé »</b> : vos documents sont chiffrés sur votre appareil, puis envoyés.</li><li><b>Envoyez le lien</b> par SMS, e-mail ou messagerie à la personne qui doit les recevoir. Elle les télécharge sans créer de compte.</li></ol>
<p>Le lien fonctionne 7 jours. Ensuite, les documents sont supprimés pour de bon. Vous pouvez aussi les supprimer avant, depuis cette page.</p>
<h2>Pourquoi un lien plutôt qu'une pièce jointe</h2>
<p>Beaucoup de boîtes mail refusent les pièces jointes de plus de 20 ou 25 Mo, et un dossier complet (pièce d'identité, avis d'imposition, fiches de paie, justificatif de domicile) dépasse vite cette taille. Un e-mail reste aussi dans les boîtes de réception, parfois des années. Avec un lien qui expire, vos papiers ne traînent pas.</p>
<h2>Vos documents vous appartiennent</h2>
<p>Le chiffrement se fait dans votre navigateur, avec une clé tirée au hasard pour chaque envoi. Cette clé est placée dans le lien, après le signe #, une partie qu'un navigateur n'envoie jamais à un serveur. Nous ne recevons donc que des données illisibles : ni nous, ni notre hébergeur ne pouvons lire vos documents. Envoyez le lien uniquement à la bonne personne, car toute personne qui l'a peut télécharger les documents.</p>
<p>Avant d'envoyer, pensez à mettre vos fichiers au bon format avec nos outils gratuits : <a href="../">réduire la taille d'un PDF</a>, transformer une photo en PDF ou en fusionner plusieurs.</p>
<div class="box liens-utiles"><b>Sur le même sujet</b><ul><li><a href="../mes-documents/">Mes documents : vos fichiers prêts pour la prochaine démarche</a></li><li><a href="../pack/">Préparer mon dossier : tous les justificatifs au bon format</a></li><li><a href="../modeles/attestation-hebergement/">Attestation d'hébergement à remplir</a></li></ul></div>
<h2>Questions fréquentes</h2>""" + "".join("<details><summary>" + html.escape(q) + "</summary><p>" + html.escape(r) + "</p></details>" for q, r in faq) + "\n</div>\n\n"
a = s.index('<div class="content">'); b = s.index('<div class="promo">')
s = s[:a] + content + s[b:]
s = re.sub(r'(<script src="\.\./assets/app\.js\?v=\d+" defer></script>)', r'\1<script src="../assets/envoyer.js?v=6b" defer></script>', s)
assert "envoyer.js" in s and "data-envoyer" in s and "—" not in s and "–" not in s
os.makedirs(ROOT + "envoyer-des-documents", exist_ok=True)
# 1 dec 2026 (Jeremy) : pas de pub ni de bandeau cookies sur la page où l'on récupère des documents (lien ?d=)
_tag = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8638687738606649" crossorigin="anonymous"></script>'
s = s.replace(_tag, '<script>window.dmNoAds=/[?&]d=/.test(location.search);if(!window.dmNoAds){var _a=document.createElement("script");_a.async=1;_a.crossOrigin="anonymous";_a.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8638687738606649";document.head.appendChild(_a);}</script>', 1)
open(ROOT + "envoyer-des-documents/index.html", "w").write(s)
sm = open(ROOT + "sitemap.xml").read()
if URL not in sm: open(ROOT + "sitemap.xml", "w").write(sm.replace("</urlset>", "<url><loc>" + URL + "</loc><lastmod>2026-11-30</lastmod><priority>0.8</priority></url></urlset>"))
print("ok")
