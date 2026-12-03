import re,json,os,sys
sys.path.insert(0,'/home/claude/scratch/md')
from guides import GUIDES
S='/home/claude/jeremstyke.github.io/.work/demarches/site/'
T=open(S+'pack/index.html').read()
head,rest=T.split('</head>',1)
TITLE="Mon dossier : suivre toutes ses démarches administratives"
DESC="Courrier reçu, dossier à préparer, réponse à envoyer : suivez vos démarches CAF, impôts, MDPH, retraite au même endroit, avec rappels de date limite. Gratuit."
old_t=re.search(r'<title>(.*?)</title>',head).group(1); old_d=re.search(r'name="description" content="(.*?)"',head).group(1)
head=head.replace(old_t,TITLE).replace(old_d,DESC).replace('/pack/','/mon-dossier/').replace('og/pack.png','og/mon-dossier.png').replace('Préparer tout son dossier en une fois','Mon dossier, le suivi de vos démarches')
FAQ=[("Mes démarches sont-elles envoyées sur vos serveurs ?","Non. Le suivi est gardé sur votre appareil, dans votre navigateur, sans compte. Seule exception, si vous la demandez : pour un rappel par e-mail, nous gardons votre adresse, le titre de la démarche et sa date, jusqu'à la date limite. Le lien « Ne plus recevoir » efface tout."),
("Comment recevoir un rappel par e-mail ?","Sur une démarche avec une date limite, cliquez sur « Rappel par e-mail » et indiquez votre adresse. La première fois, confirmez-la avec le lien reçu. Vous êtes prévenu 3 jours avant et la veille. C'est gratuit."),
("Puis-je suivre les démarches d'un proche ?","Oui. Cliquez sur « + Ajouter un proche » (un parent âgé, un enfant, un conjoint...). Chaque démarche est rangée au nom de la bonne personne, et vous voyez d'un coup d'œil ce qui est urgent pour chacun."),
("Comment retrouver mes démarches sur un autre appareil ?","Connectez-vous avec un compte PDF Démarches gratuit sur chaque appareil. Le suivi est synchronisé automatiquement et chiffré avec votre clé secrète : nous ne pouvons pas le lire."),
("Qu'est-ce qu'un dossier guidé ?","Une démarche courante (APL, MDPH, carte d'identité, recours CAF...) découpée en étapes à cocher, avec le bon outil ou le bon modèle de lettre à chaque étape. Vous savez toujours ce qu'il reste à faire."),
("Comment ne pas rater une date limite ?","Ajoutez la démarche avec sa date limite, puis cliquez sur « Ajouter à mon agenda » : votre téléphone ou votre ordinateur vous préviendra 3 jours avant et la veille."),
("Quel est le délai pour contester une décision de la CAF ?","En général 2 mois après la notification de la décision, pour le recours amiable. La date exacte figure sur le courrier : notre calculateur vous donne la date limite."),
("Est-ce gratuit ?","Oui. Le suivi des démarches, les dossiers guidés, les rappels par e-mail et dans l'agenda, l'explication des courriers par l'IA (2 par jour), la préparation des dossiers et les modèles de lettres sont gratuits.")]
ld=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',head,re.S).group(1))
ld["@graph"][0]["itemListElement"][1]={"@type":"ListItem","position":2,"name":"Mon dossier","item":"https://pdfdemarches.fr/mon-dossier/"}
ld["@graph"]=[ld["@graph"][0],{"@type":"WebApplication","name":"Mon dossier, suivi des démarches administratives","url":"https://pdfdemarches.fr/mon-dossier/","applicationCategory":"UtilitiesApplication","operatingSystem":"Tous (navigateur web)","inLanguage":"fr-FR","isAccessibleForFree":True,"description":DESC,"offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"}},
 {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]}]
head=re.sub(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',head,flags=re.S)
ORGS=["CAF","Impôts","France Travail","Assurance maladie (CPAM)","Assurance retraite","MSA","MDPH","URSSAF","ANTS","Préfecture, ANEF","Bailleur, logement","Banque, assurance","CNIEG","Camieg","Autre"]
css='''<style>
.md-go{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:18px 0 26px}
.md-go a{display:block;padding:18px;border:1px solid #d9dee6;border-radius:14px;background:#fff;text-decoration:none;color:inherit}
.md-go a:hover{border-color:#1f4fd1}.md-go b{display:block;font-size:18px;margin:6px 0 4px}.md-go span{color:#4f5a6e;font-size:15px}.md-go i{font-style:normal;font-size:26px}
.md-box{border:1px solid #d9dee6;border-radius:14px;background:#fff;padding:18px;margin:0 0 26px}
.md-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end}
.md-form label{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600}
.md-form .btn{border:0;font:inherit;font-weight:700;cursor:pointer;min-height:44px}
.md-form input,.md-form select{font:inherit;padding:10px;border:1px solid #c5ccd8;border-radius:10px;background:#fff}
.md-list{list-style:none;margin:16px 0 0;padding:0}
.md-list li{border-top:1px solid #e6e9ef;padding:12px 0;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
.md-list .t{flex:1 1 220px}.md-list .t b{display:block}.md-list small{color:#4f5a6e}
.md-d{font-weight:700;font-size:14px;padding:3px 10px;border-radius:999px;background:#e8eefc;color:#1f4fd1}
.md-d.urg{background:#fde8e8;color:#b42318}.md-d.ok{background:#e3f2eb;color:#17784a}
.md-list select{font:inherit;padding:6px;border-radius:8px;border:1px solid #c5ccd8}
.md-list button,.md-list a.btnl{font:inherit;font-size:14px;padding:6px 10px;border-radius:8px;border:1px solid #c5ccd8;background:#f6f8fb;cursor:pointer;color:inherit;text-decoration:none}
.md-vide{color:#4f5a6e;margin:14px 0 0}
.md-gd{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:0 0 26px}
.md-gd button{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:14px;border:1px solid #d9dee6;border-radius:14px;background:#fff;font:inherit;color:inherit;cursor:pointer}
.md-gd button:hover{border-color:#1f4fd1}.md-gd i{font-style:normal;font-size:24px;line-height:1}.md-gd b{display:block}.md-gd span span{color:#4f5a6e;font-size:14px}
.md-list details{flex:1 1 100%;margin:2px 0 0}.md-list summary{cursor:pointer;color:#1f4fd1;font-weight:600;font-size:15px}
.md-ck{list-style:none;margin:8px 0 0;padding:0}.md-list .md-ck li{border:0;padding:5px 0;display:flex;gap:8px;align-items:flex-start;flex-wrap:nowrap}
.md-ck input{width:20px;height:20px;flex:0 0 20px;margin:2px 0 0}.md-ck .f{color:#6b7385;text-decoration:line-through}
.md-ck a{font-size:14px;white-space:nowrap}
.md-ed{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 0;font-size:14px}
.md-ed input{font:inherit;padding:6px;border-radius:8px;border:1px solid #c5ccd8}
.md-rp{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px;background:#f6f8fb;border-radius:10px;padding:10px}
.md-rp input{font:inherit;padding:8px;border-radius:8px;border:1px solid #c5ccd8;flex:1 1 200px}
.md-ok{font-size:14px;color:#17784a;font-weight:600}
.md-pp{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.md-pp button{font:inherit;font-size:15px;padding:8px 14px;border-radius:999px;border:1px solid #c5ccd8;background:#fff;cursor:pointer;color:inherit;min-height:40px}
.md-pp button[aria-pressed="true"]{background:#1f4fd1;border-color:#1f4fd1;color:#fff}
.md-pp button span{display:inline-block;min-width:20px;padding:0 6px;margin-left:4px;border-radius:999px;background:#fde8e8;color:#b42318;font-size:13px;font-weight:700}
.md-pp .add{border-style:dashed;color:#1f4fd1}
.md-pr{margin:0 0 10px}.md-pr button{font:inherit;font-size:14px;background:none;border:0;color:#b42318;cursor:pointer;padding:4px 0;text-decoration:underline}
.md-sync{font-size:14px;color:#4f5a6e;margin:12px 0 0}
.md-msg{padding:12px 14px;border-radius:12px;background:#e3f2eb;color:#17784a;font-weight:600;margin:0 0 16px}
.md-msg.err{background:#fde8e8;color:#b42318}

</style>'''
opts="".join(f'<option>{o}</option>' for o in ORGS)
GD='<h2 id="guides">Démarrer un dossier guidé</h2>\n<p>Choisissez votre démarche : elle s\'ajoute à votre suivi avec toutes les étapes à cocher, et le bon outil à chaque étape.</p>\n<div class="md-gd"><button type="button" data-g="apl"><i>🏠</i><span><b>Demander l\'APL</b><span>Aide au logement, en ligne sur caf.fr</span></span></button><button type="button" data-g="mdph"><i>♿</i><span><b>Faire une demande MDPH</b><span>AAH, PCH, RQTH, carte mobilité inclusion</span></span></button><button type="button" data-g="identite"><i>🪪</i><span><b>Refaire sa carte d\'identité ou son passeport</b><span>Pré-demande, rendez-vous en mairie, retrait</span></span></button><button type="button" data-g="carte-grise"><i>🚗</i><span><b>Faire sa carte grise</b><span>Achat d\'un véhicule, changement de titulaire</span></span></button><button type="button" data-g="france-travail"><i>💼</i><span><b>S\'inscrire à France Travail</b><span>Après une fin de contrat ou un licenciement</span></span></button><button type="button" data-g="recours-caf"><i>⚖️</i><span><b>Contester une décision de la CAF</b><span>Trop-perçu, baisse ou refus d\'aide</span></span></button><button type="button" data-g="logement-social"><i>🏢</i><span><b>Demander un logement social</b><span>Demande en ligne et numéro unique</span></span></button><button type="button" data-g="retraite"><i>🧓</i><span><b>Demander sa retraite</b><span>À commencer 6 mois avant la date de départ</span></span></button><button type="button" data-g="demenagement"><i>📦</i><span><b>Déménager sans rien oublier</b><span>Préavis, dépôt de garantie, changements d\'adresse</span></span></button></div>\n'
main=f'''<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="../">Accueil</a> › <span>Mon dossier</span></nav>
<h1>Mon dossier : toutes vos démarches au même endroit</h1>
<p class="lead"><b>Gratuit et sans inscription.</b> Un courrier à comprendre, un dossier à préparer, une réponse à envoyer, une date limite à ne pas rater : tout commence ici.</p>
<div class="md-go">
<a href="../comprendre-un-courrier/"><i>📩</i><b>J'ai reçu un courrier</b><span>Photographiez-le : l'IA vous explique ce qu'on vous demande et pour quand.</span></a>
<a href="../pack/"><i>🗂️</i><b>Je prépare un dossier</b><span>La liste des pièces, chaque fichier au bon format, tout dans un ZIP.</span></a>
<a href="../modeles/"><i>✍️</i><b>Je dois répondre</b><span>Recours, attestation, lettre : un modèle prêt à remplir.</span></a>
</div>
{GD}<h2 id="suivi">Mes démarches en cours</h2>
<p class="md-msg" id="md-m" hidden></p>
<div class="md-pp" id="md-pp" role="group" aria-label="Pour qui"></div><p class="md-pr"><button type="button" id="md-prm" hidden>Retirer ce proche</button></p>
<div class="md-box">
<p style="margin:0 0 12px">Notez chaque démarche avec sa date limite. Le suivi reste sur cet appareil. Rappel dans votre agenda ou par e-mail, au choix.</p>
<form class="md-form" id="md-f">
<label>Pour<select id="md-p"></select></label>
<label>Organisme<select id="md-o">{opts}</select></label>
<label>Démarche<input id="md-t" required maxlength="80" placeholder="Ex. : renvoyer l'avis d'imposition"></label>
<label>Date limite<input id="md-dl" type="date"></label>
<button class="btn" type="submit">Ajouter</button>
</form>
<ul class="md-list" id="md-l"></ul>
<p class="md-sync" id="md-sync"></p>
<p class="md-vide" id="md-v">Aucune démarche ici pour l'instant. Ajoutez-en une ci-dessus, ou démarrez un dossier guidé.</p>
</div>
<div class="content">
<h2>Comment utiliser Mon dossier</h2>
<ol class="steps">
<li><b>Un courrier arrive</b> : ouvrez <a href="../comprendre-un-courrier/">Comprendre un courrier</a>, photographiez-le, et notez ici ce qu'on vous demande avec la date limite.</li>
<li><b>Des pièces sont demandées</b> : <a href="../pack/">Préparer mon dossier</a> transforme vos photos et PDF en fichiers acceptés par l'organisme (CAF, ANTS, MDPH...).</li>
<li><b>Vous devez répondre ou contester</b> : partez d'un <a href="../modeles/">modèle de lettre</a>, et calculez votre <a href="../calculateurs/delai-recours-caf/">date limite de recours</a>.</li>
<li><b>Vous envoyez</b> : sur le site de l'organisme, ou par <a href="../envoyer-des-documents/">lien sécurisé</a>. Passez la démarche en « Envoyé » : vous saurez quand relancer.</li>
</ol>
<h2>Pour vous et pour vos proches</h2>
<p>Beaucoup de démarches se font pour quelqu'un d'autre : le dossier MDPH d'un enfant, la retraite d'un parent, l'APL d'un étudiant. Ajoutez vos proches et gardez une liste par personne, avec les dates limites de chacun au même endroit.</p>
<h2>Les dates limites à surveiller</h2>
<ul>
<li><b>Recours contre une décision CAF, CPAM ou MSA</b> : en général 2 mois après la notification. Le courrier indique toujours le délai exact.</li>
<li><b>Pièces demandées par un organisme</b> : la date figure sur le courrier. Sans réponse, le dossier peut être suspendu.</li>
<li><b>Déclarations régulières</b> (ressources trimestrielles, actualisation France Travail) : un rappel dans votre agenda évite les oublis.</li>
</ul>
<p>Le bouton « Ajouter à mon agenda » crée un rendez-vous dans le calendrier de votre téléphone ou de votre ordinateur, avec un rappel 3 jours avant et la veille. Ça marche avec l'agenda de l'iPhone, Google Agenda et Outlook.</p>
<h2>Vos données restent chez vous</h2>
<p>Sans compte, le suivi est enregistré dans votre navigateur, sur cet appareil. Avec un compte gratuit, il est synchronisé entre vos appareils, chiffré avec votre clé secrète : nous ne voyons ni vos démarches ni vos dates. Pour garder vos justificatifs à l'abri, utilisez <a href="../mes-documents/">Mes documents</a>, chiffré.</p>
<h2>Questions fréquentes</h2>
{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in FAQ)}
<h2>Voir aussi</h2><div class="grid"><a class="card" href="../comprendre-un-courrier/"><b>Comprendre un courrier</b><span>L'IA explique en mots simples</span></a><a class="card" href="../pack/"><b>Préparer mon dossier</b><span>Toutes les pièces au bon format</span></a><a class="card" href="../calculateurs/delai-recours-caf/"><b>Délai de recours</b><span>CAF, CPAM, MSA</span></a></div>
</div>
'''
G={g[0]:{"t":g[2],"o":g[3],"e":g[5]} for g in GUIDES}
js='<script>'+open('/home/claude/scratch/md/md.js').read().replace('__GUIDES__',json.dumps(G,ensure_ascii=False))+'</script>'
i=rest.find('<main'); j=rest.find('</main>')
body=rest[:i]+main+rest[j:]
body=body.replace('</body>',js+'</body>',1)
out=head.replace('</head>','')+css+'</head>'+body
assert '—' not in out and '–' not in out
os.makedirs(S+'mon-dossier',exist_ok=True); open(S+'mon-dossier/index.html','w').write(out)
print('ok',len(out))
