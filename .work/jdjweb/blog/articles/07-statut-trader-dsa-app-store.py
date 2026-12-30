# -*- coding: utf-8 -*-
FR = dict(
    slug='statut-trader-dsa-app-store',
    date='2026-12-30',
    cat='business',
    title="Statut de « trader » sur l'App Store : ce que le DSA impose aux développeurs d'applis",
    desc="DSA et App Store : qui est « trader », quelles coordonnées Apple affiche, comment déclarer son statut dans App Store Connect, et ce qui change si vous vous déclarez non trader.",
    h1="Statut de « trader » sur l'App Store : ce que le DSA impose aux développeurs",
    lede="Depuis 2024, App Store Connect pose une question qui déroute beaucoup de développeurs indépendants : « Êtes-vous un trader ? ». Derrière ce mot se cache une obligation européenne, le règlement sur les services numériques (DSA), avec une conséquence très concrète : si vous êtes trader, votre adresse, votre téléphone et votre e-mail s'affichent sur la page de votre appli dans l'Union européenne. Voici comment fonctionne cette règle, et comment faire votre choix en connaissance de cause.",
    retenir=[
        "Sans statut déclaré, une appli ne peut plus recevoir de mise à jour dans l'UE, et depuis le 17 février 2025 elle est retirée de l'App Store européen.",
        "Un trader doit fournir une adresse (ou une boîte postale), un téléphone et un e-mail, vérifiés par Apple puis affichés sur la page de l'appli.",
        "Se déclarer non trader évite l'affichage des coordonnées, mais Apple prévient alors les clients européens que les droits des consommateurs ne s'appliquent pas.",
        "C'est à vous d'évaluer votre situation : Apple ne peut pas décider à votre place et renvoie vers un conseil juridique en cas de doute.",
    ],
    body='''
<p>La première fois que l'on tombe sur l'écran « Digital Services Act » dans App Store Connect, on a tendance à cliquer vite pour passer à la suite. Mauvaise idée : ce choix détermine ce qui sera affiché publiquement sur la page de vos applis, et il a des conséquences juridiques. Nous avons dû le faire nous-mêmes pour nos applis iPhone, et ce guide rassemble ce qu'il faut savoir avant de répondre. Il s'appuie sur les pages officielles d'Apple et sur le texte du règlement, citées en fin d'article. Ce n'est pas un avis juridique.</p>

<h2>D'où vient cette obligation</h2>
<p>Le règlement européen sur les services numériques, connu sous le nom de DSA (Digital Services Act), impose aux grandes plateformes qui mettent en relation des consommateurs et des vendeurs de savoir qui vend quoi. Son article 30, intitulé « Traçabilité des professionnels », oblige ces plateformes à recueillir et vérifier l'identité et les coordonnées des professionnels qui vendent par leur intermédiaire, et à les rendre visibles pour les consommateurs.</p>
<p>L'App Store est l'une de ces plateformes. Apple a donc ajouté une étape dans App Store Connect pour demander à chaque développeur s'il agit en tant que professionnel, en anglais « trader », vis-à-vis des clients européens. Le calendrier a été le suivant :</p>
<ul>
<li><strong>Depuis le 16 octobre 2024</strong>, il faut avoir déclaré son statut pour soumettre une nouvelle appli ou une mise à jour distribuée dans l'Union européenne.</li>
<li><strong>Depuis le 17 février 2025</strong>, les applis dont le statut n'est pas renseigné et vérifié sont retirées de l'App Store dans l'UE, jusqu'à ce que le statut soit fourni.</li>
</ul>
<p>Autrement dit, la question n'est plus facultative : sans réponse, vos applis disparaissent de la vitrine européenne.</p>

<h2>Qui est un « trader » ?</h2>
<p>La définition vient du droit européen. Un trader est toute personne, physique ou morale, qui agit à des fins qui entrent dans le cadre de son activité commerciale, industrielle, artisanale ou libérale. Dit plus simplement : vous êtes trader si vous publiez vos applis dans le cadre d'une activité professionnelle, et non comme un loisir.</p>
<p>Apple insiste sur un point : c'est au développeur de faire cette évaluation. L'entreprise ne peut pas trancher à votre place. Elle donne en revanche des indices dans son aide :</p>
<ul>
<li><strong>Les revenus tirés de l'appli</strong> : une appli payante, des achats intégrés ou une appli financée par la publicité, surtout avec un volume important, plaident pour le statut de trader.</li>
<li><strong>Les pratiques commerciales</strong> : promotion, marketing, activité régulière de publication.</li>
<li><strong>La situation administrative</strong> : un numéro de TVA ou une structure juridique liée à une activité commerciale suggèrent que vous êtes probablement trader.</li>
</ul>
<p>À l'inverse, selon Apple, une personne qui développe pour le plaisir, sans intention de gagner de l'argent avec ses applis, n'est probablement pas un trader. Entre les deux, il existe une zone grise : un développeur seul, avec une petite appli gratuite et quelques bannières publicitaires, doit regarder honnêtement sa situation. En cas de doute, Apple renvoie vers un conseiller juridique.</p>
<p>Précision utile : si vous ne distribuez vos applis que hors de l'UE, ou seulement par TestFlight, vous n'agissez pas comme trader sur l'App Store européen. Vous devez pourtant déclarer un statut quand même, c'est une étape obligatoire du compte.</p>

<h2>Ce que vous devez fournir si vous êtes trader</h2>
<p>Les informations demandées dépendent du type de compte.</p>
<div class="tw"><table>
<tr><th>Type de compte</th><th>Adresse</th><th>Téléphone et e-mail</th></tr>
<tr><td>Organisation (société)</td><td>Reprise automatiquement depuis le numéro D-U-N-S</td><td>À saisir</td></tr>
<tr><td>Particulier</td><td>Adresse postale ou boîte postale à saisir</td><td>À saisir</td></tr>
</table></div>
<p>Tous les traders doivent aussi renseigner leurs informations de paiement si ce n'est pas déjà fait, et certifier qu'ils ne proposent que des produits ou services conformes au droit européen applicable.</p>
<p>Apple ne se contente pas de vos déclarations. L'e-mail et le téléphone sont vérifiés par un code (une vérification manuelle peut être demandée si le numéro ne reçoit pas de codes). Il faut aussi téléverser un document récent qui prouve le nom et l'adresse de votre activité, par exemple un extrait d'immatriculation ou un document officiel de l'entreprise. Si vous indiquez une boîte postale, il faut un justificatif qui vous relie à cette adresse, comme une facture.</p>
<p>Une fois vérifiées, ces coordonnées sont <strong>publiées sur la page App Store de vos applis</strong> dès qu'elles sont distribuées dans l'un des 27 pays de l'Union européenne. Apple précise que ces informations servent uniquement à l'affichage et ne modifient pas votre inscription au programme développeur.</p>

<h2>Le point sensible pour un développeur seul : l'adresse affichée</h2>
<p>Pour une société, afficher l'adresse du siège ne pose pas de problème. Pour un développeur indépendant qui travaille depuis chez lui, c'est une autre affaire : déclarer le statut de trader avec son adresse personnelle revient à la rendre visible à tous les visiteurs européens de la fiche de l'appli.</p>
<p>Les solutions qui existent :</p>
<ul>
<li><strong>Une boîte postale</strong> : Apple l'accepte, à condition de fournir un document qui prouve qu'elle est à votre nom.</li>
<li><strong>Une adresse de domiciliation d'entreprise</strong>, si vous avez une structure : l'adresse du siège s'affiche à la place de votre domicile.</li>
<li><strong>Un numéro et une adresse e-mail dédiés</strong> à vos applis, plutôt que votre numéro personnel.</li>
</ul>
<p>Avant de choisir le statut de non trader uniquement pour éviter l'affichage, gardez en tête que ce choix doit correspondre à votre situation réelle : les coordonnées et le statut déclarés engagent votre responsabilité, et le DSA rend les professionnels responsables de l'exactitude des informations fournies.</p>

<h2>Ce qui change si vous vous déclarez non trader</h2>
<p>Si vous choisissez « This is not a trader account », vous n'avez aucune coordonnée à fournir et rien de plus ne s'affiche sur votre fiche. En contrepartie, Apple informe les consommateurs européens que les droits issus du droit de la consommation ne s'appliquent pas aux contrats conclus avec vous. Pour certains utilisateurs, cette mention peut freiner un achat intégré ou un abonnement.</p>
<p>Ce statut reste cohérent pour un vrai projet personnel. Pour une appli qui génère des revenus réguliers, il mérite réflexion : les indices donnés par Apple (publicité, achats intégrés, volume) vont plutôt dans le sens du statut de trader.</p>

<h2>Déclarer son statut dans App Store Connect, étape par étape</h2>
<p>La déclaration se fait au niveau du compte. Elle demande le rôle de titulaire du compte (Account Holder) ou d'administrateur (Admin).</p>
<ol class="etapes">
<li>Dans App Store Connect, cliquez sur <strong>Business</strong> en haut de la page.</li>
<li>Ouvrez l'onglet <strong>Agreements</strong> et descendez jusqu'à la section <strong>Compliance</strong>.</li>
<li>À côté de <strong>Digital Services Act</strong>, cliquez sur <strong>Complete Compliance Requirements</strong>.</li>
<li>Choisissez « This is a trader account » ou « This is not a trader account ». Dans le second cas, cliquez sur Done : c'est terminé.</li>
<li>Si vous êtes trader, saisissez ou confirmez vos coordonnées, puis validez l'e-mail et le téléphone avec les codes reçus.</li>
<li>Téléversez le justificatif de nom et d'adresse, relisez, puis confirmez.</li>
</ol>
<p>Une fois le statut du compte défini, vous pouvez l'ajuster <strong>appli par appli</strong> : dans Apps, choisissez l'appli, puis dans la barre latérale, rubrique General, ouvrez <strong>App Compliance</strong>. Sous Digital Services Act, le bouton Edit permet de changer le statut de cette appli. C'est pratique si vous avez à la fois une appli commerciale et un petit projet personnel sur le même compte.</p>
<p>Apple ne donne pas de délai précis pour la vérification des documents. Faites-le en avance, et pas la veille de la sortie d'une mise à jour importante.</p>

<h2>Et Google Play, Steam, les autres plateformes ?</h2>
<p>Le DSA s'applique à toutes les grandes plateformes qui permettent aux consommateurs européens de conclure des contrats avec des professionnels. Les autres boutiques d'applis ont donc mis en place des démarches comparables, avec leurs propres écrans et leurs propres justificatifs. Si vous publiez aussi sur Android, attendez-vous à une question du même ordre dans la console de votre boutique, et gardez des réponses cohérentes d'une plateforme à l'autre.</p>

<h2>Les erreurs fréquentes</h2>
<ul>
<li><strong>Répondre trop vite</strong> : le choix « trader » ou « non trader » se modifie ensuite, mais pendant ce temps des informations ont pu être publiées, ou une mention défavorable affichée sur votre fiche.</li>
<li><strong>Utiliser une adresse qui ne correspond pas au justificatif</strong> : Apple compare le document téléversé avec l'adresse saisie. Un justificatif à un autre nom, ou trop ancien, bloque la vérification.</li>
<li><strong>Oublier que le titulaire du compte doit être disponible</strong> : les codes de vérification arrivent sur l'e-mail et le téléphone saisis. Si vous travaillez à plusieurs, prévoyez qui reçoit ces codes.</li>
<li><strong>Croire qu'une appli gratuite échappe forcément à la question</strong> : la gratuité ne suffit pas, c'est l'activité dans son ensemble qui compte, publicité comprise.</li>
<li><strong>Attendre la dernière minute</strong> : la vérification n'a pas de délai annoncé, et sans statut validé, aucune mise à jour ne peut partir dans l'UE.</li>
</ul>

<h2>Notre conseil pratique</h2>
<p>Avant de répondre, posez-vous trois questions simples. Mes applis me rapportent-elles de l'argent, même un peu, par la publicité ou les achats ? Est-ce que je les publie de façon régulière, avec une démarche commerciale ? Ai-je une structure déclarée pour cette activité ? Si la réponse est oui à l'une d'elles, le statut de trader est probablement le plus cohérent, et il vaut mieux organiser tout de suite une adresse et un téléphone dédiés que de publier son domicile.</p>
<p>Dans tous les cas, ne laissez pas la question en suspens : sans statut déclaré, impossible de publier une mise à jour, et vos applis sortent de l'App Store européen.</p>
''',
    faq=[
        ("Que se passe-t-il si je ne déclare pas de statut de trader ?", "Vous ne pouvez plus soumettre de nouvelle appli ni de mise à jour distribuée dans l'UE, et depuis le 17 février 2025 les applis sans statut vérifié sont retirées de l'App Store européen jusqu'à ce que le statut soit fourni."),
        ("Mon adresse personnelle va-t-elle s'afficher sur l'App Store ?", "Seulement si vous vous déclarez trader en tant que particulier avec cette adresse. Apple accepte une boîte postale, avec un justificatif à votre nom, et une société peut afficher l'adresse de son siège."),
        ("Une appli gratuite avec de la publicité fait-elle de moi un trader ?", "Pas automatiquement, mais Apple cite la publicité, surtout en volume important, parmi les indices du statut de trader. L'évaluation vous revient, et en cas de doute un conseiller juridique peut vous aider."),
        ("Peut-on avoir un statut différent selon les applis ?", "Oui. Après la déclaration au niveau du compte, chaque appli peut avoir son propre statut dans App Store Connect, rubrique App Compliance."),
        ("Qui peut faire la déclaration dans App Store Connect ?", "Le titulaire du compte (Account Holder) ou un administrateur (Admin)."),
    ],
    sources=[
        ("Apple : gérer les exigences du Digital Services Act pour les traders (App Store Connect)", "https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-eu-digital-services-act-compliance-information"),
        ("Apple : nouvelle exigence pour les mises à jour d'applis dans l'Union européenne", "https://developer.apple.com/news?id=yfacfeal"),
        ("Apple : prochaines exigences de distribution dans l'Union européenne", "https://developer.apple.com/news/?id=a0nevv65"),
        ("Règlement (UE) 2022/2065 sur les services numériques, article 30", "https://www.springlex.eu/fr/packages/dsa/dsa-regulation/article-30/"),
    ],
)

EN = dict(
    slug='app-store-trader-status-dsa',
    date='2026-12-30',
    cat='business',
    title="App Store trader status: what the EU Digital Services Act requires from app developers",
    desc="DSA and the App Store: who counts as a trader, which contact details Apple shows, how to declare your status in App Store Connect, and what changes if you say you are not a trader.",
    h1="App Store trader status: what the Digital Services Act requires from developers",
    lede="Since 2024, App Store Connect has been asking a question that puzzles many independent developers: \"Are you a trader?\" Behind the word is an EU law, the Digital Services Act (DSA), with a very concrete consequence: if you are a trader, your address, phone number and email are shown on your app's page in the European Union. Here is how the rule works, and how to make your choice with your eyes open.",
    retenir=[
        "Without a declared status, an app can no longer receive updates in the EU, and since February 17, 2025 it is removed from the EU App Store.",
        "A trader must provide an address (or a P.O. box), a phone number and an email, verified by Apple and then shown on the app page.",
        "Declaring yourself a non-trader keeps your details off the page, but Apple then tells EU customers that consumer protection rights do not apply.",
        "The assessment is yours to make: Apple cannot decide for you and points to legal advice if you are unsure.",
    ],
    body='''
<p>The first time you land on the "Digital Services Act" screen in App Store Connect, it is tempting to click through quickly. Bad idea: this choice decides what is shown publicly on your app pages, and it has legal consequences. We had to go through it for our own iPhone apps, and this guide gathers what you should know before answering. It is based on Apple's official pages and the text of the regulation, listed at the end. It is not legal advice.</p>

<h2>Where the requirement comes from</h2>
<p>The EU Digital Services Act (DSA) requires large platforms that connect consumers with sellers to know who is selling what. Its Article 30, titled "Traceability of traders", makes these platforms collect and verify the identity and contact details of the professionals selling through them, and make them visible to consumers.</p>
<p>The App Store is one of those platforms. So Apple added a step in App Store Connect asking every developer whether they act as a professional, a "trader", toward EU customers. The timeline was:</p>
<ul>
<li><strong>Since October 16, 2024</strong>, you must have declared your status to submit a new app or an update distributed in the European Union.</li>
<li><strong>Since February 17, 2025</strong>, apps whose status has not been provided and verified are removed from the App Store in the EU until the status is provided.</li>
</ul>
<p>In other words, the question is no longer optional: without an answer, your apps disappear from the EU storefront.</p>

<h2>Who is a "trader"?</h2>
<p>The definition comes from EU law. A trader is any natural or legal person acting for purposes related to their trade, business, craft or profession. Put simply: you are a trader if you publish your apps as part of a professional activity, not as a hobby.</p>
<p>Apple is clear on one point: the developer has to make this assessment. The company cannot decide for you. It does, however, give some indicators in its help pages:</p>
<ul>
<li><strong>Revenue from the app</strong>: a paid app, in-app purchases or an ad-funded app, especially at high volume, points toward trader status.</li>
<li><strong>Commercial practices</strong>: promotion, marketing, a regular publishing activity.</li>
<li><strong>Your administrative situation</strong>: a VAT number or a legal structure tied to a commercial activity suggests you are probably a trader.</li>
</ul>
<p>On the other hand, according to Apple, someone who builds apps for fun, with no intention of earning money from them, is unlikely to be a trader. In between there is a grey zone: a solo developer with a small free app and a few banner ads should look at their situation honestly. If in doubt, Apple suggests consulting a legal advisor.</p>
<p>A useful detail: if you only distribute your apps outside the EU, or only through TestFlight, you are not acting as a trader on the EU App Store. You still have to declare a status, though; it is a mandatory account step.</p>

<h2>What you must provide as a trader</h2>
<p>The information required depends on the type of account.</p>
<div class="tw"><table>
<tr><th>Account type</th><th>Address</th><th>Phone and email</th></tr>
<tr><td>Organization (company)</td><td>Pulled automatically from the D-U-N-S number</td><td>To be entered</td></tr>
<tr><td>Individual</td><td>Postal address or P.O. box to be entered</td><td>To be entered</td></tr>
</table></div>
<p>All traders must also provide payment account details if they have not already, and certify that they only offer products or services that comply with applicable EU law.</p>
<p>Apple does not just take your word for it. The email and phone number are verified with a code (manual verification can be requested if the number cannot receive codes). You also have to upload a current document proving your business name and address, such as a business registration or official company record. If you give a P.O. box, you need a document linking you to that address, such as a bill.</p>
<p>Once verified, these details are <strong>published on your apps' App Store pages</strong> whenever they are distributed in any of the 27 EU countries. Apple notes that this information is for display only and does not change your Apple Developer Program membership.</p>

<h2>The sensitive point for solo developers: the displayed address</h2>
<p>For a company, showing the registered office address is no problem. For an independent developer working from home, it is another story: declaring trader status with your personal address means showing it to every EU visitor of your app page.</p>
<p>The options that exist:</p>
<ul>
<li><strong>A P.O. box</strong>: Apple accepts it, provided you supply a document showing it is in your name.</li>
<li><strong>A business address service</strong>, if you have a company: the registered office address is shown instead of your home.</li>
<li><strong>A dedicated phone number and email address</strong> for your apps, rather than your personal number.</li>
</ul>
<p>Before choosing non-trader status just to avoid the display, keep in mind that the choice must match your real situation: the status and details you declare are your responsibility, and the DSA makes traders responsible for the accuracy of the information they provide.</p>

<h2>What changes if you declare yourself a non-trader</h2>
<p>If you choose "This is not a trader account", you have no contact details to provide and nothing more is shown on your page. In return, Apple informs EU consumers that rights stemming from consumer protection law do not apply to contracts with you. For some users, that notice may discourage an in-app purchase or a subscription.</p>
<p>This status makes sense for a genuine personal project. For an app that brings in regular revenue, it deserves some thought: the indicators Apple gives (ads, in-app purchases, volume) lean toward trader status.</p>

<h2>Declaring your status in App Store Connect, step by step</h2>
<p>The declaration is made at account level. It requires the Account Holder or Admin role.</p>
<ol class="etapes">
<li>In App Store Connect, click <strong>Business</strong> at the top of the page.</li>
<li>Open the <strong>Agreements</strong> tab and scroll down to the <strong>Compliance</strong> section.</li>
<li>Next to <strong>Digital Services Act</strong>, click <strong>Complete Compliance Requirements</strong>.</li>
<li>Choose "This is a trader account" or "This is not a trader account". In the second case, click Done: you are finished.</li>
<li>If you are a trader, enter or confirm your details, then verify the email and phone number with the codes you receive.</li>
<li>Upload the document proving your name and address, review, then confirm.</li>
</ol>
<p>Once the account status is set, you can adjust it <strong>app by app</strong>: in Apps, select the app, then in the sidebar under General, open <strong>App Compliance</strong>. Under Digital Services Act, the Edit button lets you change the status for that app. Handy if you have both a commercial app and a small personal project on the same account.</p>
<p>Apple does not give a precise timeframe for document verification. Do it ahead of time, not the day before an important update.</p>

<h2>What about Google Play, Steam and other platforms?</h2>
<p>The DSA applies to every large platform that lets EU consumers enter into contracts with traders. Other app stores have therefore set up similar processes, with their own screens and their own supporting documents. If you also publish on Android, expect a similar question in your store's console, and keep your answers consistent from one platform to the next.</p>

<h2>Common mistakes</h2>
<ul>
<li><strong>Answering too fast</strong>: you can change the trader or non-trader choice later, but in the meantime details may have been published, or an unfavorable notice shown on your page.</li>
<li><strong>Using an address that does not match the document</strong>: Apple compares the uploaded document with the address you entered. A document in another name, or one that is too old, blocks verification.</li>
<li><strong>Forgetting that the account holder must be reachable</strong>: verification codes go to the email and phone number you entered. If several people work on the account, decide who receives them.</li>
<li><strong>Assuming a free app automatically avoids the question</strong>: being free is not enough; what counts is the activity as a whole, ads included.</li>
<li><strong>Waiting until the last minute</strong>: verification has no announced timeframe, and without a validated status no update can ship in the EU.</li>
<li><strong>Giving inconsistent answers across stores</strong>: if you are a trader on one platform and a non-trader on another for the same app and the same activity, it is hard to justify should a consumer or an authority ask.</li>
</ul>

<h2>A note on taxes and legal status</h2>
<p>Declaring yourself a trader to Apple does not create a business, and declaring yourself a non-trader does not exempt you from your local tax and registration rules. These are separate questions. If your apps earn money, check the rules of your own country on declaring that income and on whether you need a registered activity, ideally with an accountant or the relevant public service.</p>

<h2>Our practical advice</h2>
<p>Before answering, ask yourself three simple questions. Do my apps earn me money, even a little, through ads or purchases? Do I publish them regularly, with a commercial approach? Do I have a registered structure for this activity? If the answer to any of them is yes, trader status is probably the most consistent choice, and it is better to set up a dedicated address and phone number right away than to publish your home address.</p>
<p>Either way, do not leave the question hanging: without a declared status, you cannot publish updates, and your apps leave the EU App Store.</p>
''',
    faq=[
        ("What happens if I do not declare a trader status?", "You can no longer submit new apps or updates distributed in the EU, and since February 17, 2025 apps without a verified status are removed from the EU App Store until the status is provided."),
        ("Will my home address be shown on the App Store?", "Only if you declare yourself a trader as an individual with that address. Apple accepts a P.O. box, with a document in your name, and a company can show its registered office address."),
        ("Does a free app with ads make me a trader?", "Not automatically, but Apple lists advertising, especially at high volume, among the indicators of trader status. The assessment is yours, and a legal advisor can help if you are unsure."),
        ("Can different apps have different statuses?", "Yes. After the account-level declaration, each app can have its own status in App Store Connect, under App Compliance."),
        ("Who can make the declaration in App Store Connect?", "The Account Holder or an Admin."),
    ],
    sources=[
        ("Apple: Manage European Union Digital Services Act trader requirements (App Store Connect)", "https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-eu-digital-services-act-compliance-information"),
        ("Apple: New requirement for app updates in the European Union", "https://developer.apple.com/news?id=yfacfeal"),
        ("Apple: Upcoming requirements for app distribution in the European Union", "https://developer.apple.com/news/?id=a0nevv65"),
        ("Regulation (EU) 2022/2065 (Digital Services Act), Article 30", "https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-30/"),
    ],
)
