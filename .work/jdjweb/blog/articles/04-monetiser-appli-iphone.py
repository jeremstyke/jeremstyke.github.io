# -*- coding: utf-8 -*-
FR = dict(
    slug='gagner-argent-appli-iphone-gratuite',
    date='2026-12-25',
    cat='apps',
    title="Gagner de l'argent avec une appli iPhone gratuite : pub, achats, abonnements",
    desc="Monétiser une appli iPhone gratuite : publicité AdMob, App Tracking Transparency, achats intégrés, abonnements, commission Apple à 15 % et règles à respecter.",
    h1="Gagner de l'argent avec une appli iPhone gratuite",
    lede="La plupart des applis qui rapportent sont gratuites au téléchargement. L'argent vient ensuite : de la publicité, d'achats dans l'appli ou d'un abonnement. Chaque modèle a ses règles chez Apple, et ses pièges. Voici comment choisir, ce que prend Apple, et ce qu'il faut mettre en place pour ne pas se faire refuser.",
    retenir=[
        "Pour débloquer du contenu ou des fonctions numériques, Apple impose ses achats intégrés (règle 3.1.1).",
        "La commission est de 15 % pour les développeurs inscrits au Small Business Program (moins d'un million de dollars de revenus par an), 30 % sinon.",
        "Pour la publicité personnalisée, il faut demander l'autorisation de suivi (App Tracking Transparency) et, en Europe, un consentement RGPD.",
        "Commencez par un seul modèle, mesurez, puis ajoutez le suivant : mélanger tout dès le départ fait fuir les utilisateurs.",
    ],
    body='''
<p>Faire payer le téléchargement d'une appli inconnue, c'est demander à quelqu'un d'acheter avant d'avoir essayé. Ça marche pour des outils très spécialisés ou des marques déjà connues, beaucoup moins pour une première appli. Le modèle dominant sur l'App Store est donc le gratuit au téléchargement, avec une façon de gagner de l'argent ensuite.</p>
<p>Ce guide passe en revue les trois grandes sources de revenus, les règles d'Apple qui s'y appliquent, et les réglages techniques qui conditionnent l'acceptation de votre appli. Nous l'écrivons à partir de nos propres applis : nous y avons rencontré la plupart des questions qui suivent.</p>

<h2>Les trois modèles, côte à côte</h2>
<div class="tw"><table>
<tr><th>Modèle</th><th>Comment ça rapporte</th><th>Idéal pour</th><th>Point de vigilance</th></tr>
<tr><td>Publicité</td><td>Affichages et clics sur des annonces</td><td>Applis utilisées souvent, par beaucoup de monde</td><td>Il faut du volume ; une pub trop envahissante fait désinstaller</td></tr>
<tr><td>Achats intégrés</td><td>Paiement unique pour débloquer une fonction ou du contenu</td><td>Jeux, outils avec une version « pro »</td><td>La version gratuite doit rester utile</td></tr>
<tr><td>Abonnement</td><td>Paiement récurrent (mois, année)</td><td>Applis qui apportent une valeur continue</td><td>Il faut justifier chaque mois le prix payé</td></tr>
</table></div>
<p>On peut combiner les modèles, par exemple une appli gratuite avec publicité et un achat pour la retirer. C'est un classique qui fonctionne bien, à condition de le mettre en place étape par étape.</p>

<h2>La publicité : simple à lancer, exigeante à faire rapporter</h2>
<p>La régie la plus utilisée sur mobile est AdMob, de Google. Le principe : vous ajoutez le SDK de la régie dans l'appli, vous créez des emplacements (bannière, interstitiel plein écran, vidéo récompensée), et vous êtes payé selon les affichages et les clics.</p>
<p>Les formats n'ont pas tous la même valeur :</p>
<ul>
<li><strong>La bannière</strong> rapporte peu par affichage, mais reste visible longtemps. Elle convient aux écrans où l'on reste.</li>
<li><strong>L'interstitiel</strong>, en plein écran entre deux étapes, rapporte davantage, mais agace vite s'il arrive au mauvais moment. Placez-le à une pause naturelle (fin de partie, fin d'une action), jamais au milieu d'une tâche.</li>
<li><strong>La vidéo récompensée</strong>, que l'utilisateur choisit de regarder en échange d'un avantage (une vie, un bonus, une fonction débloquée pour la journée), est souvent le format le mieux accepté, parce qu'il est volontaire.</li>
</ul>
<div class="attention"><p><strong>Le chiffre à garder en tête :</strong> les revenus publicitaires dépendent énormément du pays des utilisateurs, du format et du sujet de l'appli. Méfiez-vous des promesses chiffrées que l'on trouve en ligne. La seule mesure qui compte est la vôtre, après quelques semaines d'utilisation réelle.</p></div>

<h2>App Tracking Transparency et consentement : le passage obligé</h2>
<p>Depuis iOS 14.5, une appli qui veut suivre l'utilisateur à travers les applis et sites d'autres sociétés doit lui demander l'autorisation, avec la fenêtre officielle d'Apple (App Tracking Transparency, ou ATT). C'est cette autorisation qui donne accès à l'identifiant publicitaire de l'appareil (IDFA).</p>
<p>Ce qu'il faut savoir en pratique :</p>
<ul>
<li>La fenêtre ATT doit être accompagnée d'un texte d'explication, déclaré dans la configuration de l'appli (clé <code>NSUserTrackingUsageDescription</code>). Un texte vague ou trompeur est un motif de refus.</li>
<li>Si l'utilisateur refuse, vous pouvez continuer à afficher des annonces : le SDK de Google n'envoie simplement pas l'identifiant publicitaire, et les annonces sont moins ciblées.</li>
<li>En Europe, il y a en plus le consentement prévu par le RGPD. Google exige, pour diffuser des annonces auprès des utilisateurs de l'Espace économique européen et du Royaume-Uni, une plateforme de gestion du consentement certifiée. Son outil gratuit (User Messaging Platform) répond à cette exigence et peut aussi afficher un message d'explication juste avant la fenêtre ATT.</li>
</ul>
<div class="astuce"><p><strong>Le bon ordre :</strong> afficher d'abord le formulaire de consentement, puis la fenêtre ATT si nécessaire, et ne charger les annonces qu'une fois les réponses connues. Google recommande d'attendre la fin de la demande ATT avant de charger les publicités.</p></div>
<p>N'oubliez pas les <strong>étiquettes de confidentialité</strong> sur App Store Connect : dès que vous ajoutez un SDK publicitaire, les données qu'il collecte (identifiants, données d'usage, localisation approximative selon les cas) doivent y figurer. Une fiche qui ne correspond pas au comportement réel de l'appli peut être refusée.</p>

<h2>Achats intégrés et abonnements : les règles d'Apple</h2>
<p>La règle centrale est la 3.1.1 des règles d'examen : si vous voulez débloquer des fonctions ou du contenu numérique dans l'appli (version pro, niveaux de jeu, monnaie virtuelle, suppression de la publicité), vous devez passer par les achats intégrés d'Apple. Renvoyer vers un paiement sur votre site, ou utiliser votre propre système de paiement pour ces contenus, fait refuser l'appli.</p>
<p>Il y a des exceptions importantes :</p>
<ul>
<li><strong>Les biens et services physiques</strong>, ou consommés en dehors de l'appli (un produit livré, une course, une réservation), se paient avec d'autres moyens, comme Apple Pay ou un prestataire de paiement classique.</li>
<li><strong>Dans l'Union européenne</strong>, Apple propose aussi d'autres conditions, avec des systèmes de paiement alternatifs ou des liens vers un achat sur le web, chacune avec ses propres frais et conditions. C'est un sujet qui évolue : lisez les conditions en vigueur avant de vous lancer dans cette voie.</li>
</ul>
<p>Côté technique, vous créez vos produits dans App Store Connect (achat consommable, non consommable, abonnement), puis vous les gérez dans l'appli. Pour une appli faite avec Expo ou React Native, des bibliothèques spécialisées, ou un service comme RevenueCat, simplifient beaucoup la gestion des abonnements, des essais gratuits et de la restauration des achats.</p>
<div class="attention"><p><strong>Le bouton « Restaurer les achats » est obligatoire</strong> dès que vous vendez des achats non consommables ou des abonnements. Un utilisateur qui change de téléphone doit retrouver ce qu'il a payé, sans repayer.</p></div>

<h2>Les erreurs qui font refuser une appli monétisée</h2>
<p>Ajouter des revenus à une appli, c'est aussi ajouter des motifs de refus. Voici ceux que l'on croise le plus souvent :</p>
<ul>
<li><strong>Un écran d'abonnement incomplet.</strong> Avant l'achat, l'utilisateur doit voir clairement le prix, la durée, le fait que l'abonnement se renouvelle automatiquement, et des liens vers les conditions d'utilisation et la politique de confidentialité. Un prix en petit sous un gros bouton « Continuer » est un refus assuré.</li>
<li><strong>Une publicité qui gêne l'usage</strong> : annonce qui recouvre un bouton, bouton de fermeture caché, interstitiel déclenché sans action de l'utilisateur, publicité dans un écran destiné aux enfants.</li>
<li><strong>Une récompense promise et non donnée</strong> après une vidéo récompensée.</li>
<li><strong>Une récompense contre une note ou un avis.</strong> Inciter les utilisateurs à noter l'appli en échange d'un avantage est interdit. Pour demander un avis, utilisez la fenêtre officielle d'Apple, qui limite elle-même le nombre de demandes.</li>
<li><strong>Un achat intégré introuvable par l'examinateur</strong> : produit non soumis avec la version, ou en attente de validation. Soumettez toujours vos nouveaux produits en même temps que la version qui les utilise.</li>
</ul>
<h2>Combien prend Apple</h2>
<p>Sur les achats intégrés et les applis payantes, Apple prélève une commission :</p>
<ul>
<li><strong>15 %</strong> pour les développeurs inscrits au <strong>App Store Small Business Program</strong>, réservé à ceux qui ont gagné au plus un million de dollars de revenus nets (après commission) sur l'année civile précédente. L'inscription n'est pas automatique : il faut la demander.</li>
<li><strong>30 %</strong> au-delà, ou si vous n'êtes pas inscrit.</li>
<li>Pour les <strong>abonnements à renouvellement automatique</strong>, la commission tombe à 15 % après un an d'abonnement payé par un même client.</li>
</ul>
<p>La publicité, elle, n'est pas concernée par la commission d'Apple : vous êtes payé directement par la régie.</p>
<p>Les prix se choisissent parmi les paliers proposés par Apple, et ils s'entendent taxes comprises pour les clients européens. Apple collecte et reverse la TVA dans la plupart des pays où l'appli est vendue, puis vous verse vos revenus chaque mois, une fois un montant minimum atteint.</p>

<h2>Quel modèle choisir pour votre appli</h2>
<p>Quelques repères simples, tirés de ce qui marche :</p>
<ul>
<li><strong>Appli utilitaire utilisée de temps en temps</strong> (un outil qu'on ouvre une fois par mois) : la publicité rapporte peu, faute de volume. Un achat unique pour une version complète est souvent plus logique.</li>
<li><strong>Jeu ou appli quotidienne</strong> : la publicité, avec des vidéos récompensées bien placées, et un achat pour retirer les annonces.</li>
<li><strong>Service qui apporte quelque chose de nouveau chaque semaine</strong> (contenu, synchronisation, fonctions qui coûtent cher en serveur) : l'abonnement, avec un essai gratuit.</li>
</ul>
<p>Dans tous les cas, la version gratuite doit être réellement utile. C'est elle qui fait venir les gens, génère les avis et nourrit le bouche-à-oreille. Une appli gratuite bridée au point d'être inutilisable récolte surtout des notes d'une étoile.</p>

<h2>Lancer, mesurer, ajuster</h2>
<p>La meilleure façon de ne pas se tromper est d'avancer par étapes. Publiez d'abord une appli gratuite, sans monétisation ou avec un seul format très discret. Regardez combien de personnes reviennent après une semaine. Si l'appli retient ses utilisateurs, ajoutez un premier modèle de revenus, puis comparez.</p>
<p>App Store Connect fournit les chiffres essentiels : vues de la fiche, téléchargements, taux de conversion, revenus par pays. La console de votre régie publicitaire donne les revenus par format. Croisez les deux avant chaque décision : un format qui rapporte un peu plus mais fait baisser les utilisateurs qui reviennent est rarement une bonne affaire.</p>
<p>Avant de toucher aux prix, regardez la fiche elle-même. App Store Connect permet de tester plusieurs versions de votre page produit (captures, icône, vidéo d'aperçu) les unes contre les autres, avec l'optimisation de la page produit. Une fiche qui convertit mieux amène plus d'utilisateurs dans tous les modèles à la fois, ce qui compte souvent plus qu'un palier de prix.</p>
<p>Enfin, côté administratif, les revenus d'une appli sont des revenus comme les autres. En France, il faut les déclarer, et une activité régulière demande un statut adapté (la micro-entreprise est souvent le point de départ). Renseignez-vous avant les premiers versements, pas après.</p>
''',
    faq=[
        ("Peut-on vendre une version pro avec Stripe ou PayPal dans l'appli ?", "Non, pas pour débloquer des fonctions numériques : Apple impose ses achats intégrés (règle 3.1.1). Des conditions différentes existent dans l'Union européenne, avec leurs propres frais."),
        ("La fenêtre ATT est-elle obligatoire avec AdMob ?", "Elle est obligatoire si vous voulez accéder à l'identifiant publicitaire pour personnaliser les annonces. Sans elle, ou si l'utilisateur refuse, les annonces restent possibles, mais moins ciblées."),
        ("Comment payer 15 % au lieu de 30 % ?", "En vous inscrivant au App Store Small Business Program, si vos revenus nets de l'année civile précédente ne dépassent pas un million de dollars."),
        ("Apple prend-il une commission sur la publicité ?", "Non. Les revenus publicitaires sont versés directement par la régie, sans commission d'Apple."),
    ],
    sources=[
        ("Apple : règles d'examen de l'App Store (section 3, Business)", "https://developer.apple.com/fr/app-store/review/guidelines/#business"),
        ("Apple : App Store Small Business Program", "https://developer.apple.com/app-store/small-business-program/"),
        ("Google AdMob : présenter le message IDFA (App Tracking Transparency)", "https://developers.google.com/admob/ios/privacy/idfa"),
        ("Google AdMob : stratégies de confidentialité pour iOS", "https://support.google.com/admob/answer/9997589"),
    ],
)

EN = dict(
    slug='make-money-free-iphone-app',
    date='2026-12-25',
    cat='apps',
    title="How to make money with a free iPhone app: ads, purchases, subscriptions",
    desc="Monetizing a free iPhone app: AdMob ads, App Tracking Transparency, in-app purchases, subscriptions, Apple's 15% commission and the rules to follow.",
    h1="How to make money with a free iPhone app",
    lede="Most apps that make money are free to download. The money comes later: from ads, in-app purchases or a subscription. Each model has its own rules at Apple, and its own traps. Here is how to choose, what Apple takes, and what to set up so your app does not get rejected.",
    retenir=[
        "To unlock digital content or features, Apple requires its in-app purchase system (guideline 3.1.1).",
        "The commission is 15% for developers in the Small Business Program (under 1 million dollars in yearly proceeds), 30% otherwise.",
        "Personalized ads require the tracking permission prompt (App Tracking Transparency) and, in Europe, GDPR consent.",
        "Start with one model, measure, then add the next: stacking everything on day one drives users away.",
    ],
    body='''
<p>Charging for the download of an unknown app means asking people to buy before they have tried. It works for very specialized tools or brands people already know, much less for a first app. The dominant model on the App Store is therefore free to download, with a way to earn money afterwards.</p>
<p>This guide reviews the three main revenue sources, the Apple rules that apply to each, and the technical settings that decide whether your app gets approved. We write it from our own apps: we ran into most of the questions below.</p>

<h2>The three models, side by side</h2>
<div class="tw"><table>
<tr><th>Model</th><th>How it earns</th><th>Best for</th><th>Watch out for</th></tr>
<tr><td>Ads</td><td>Ad impressions and clicks</td><td>Apps used often, by many people</td><td>You need volume; intrusive ads drive uninstalls</td></tr>
<tr><td>In-app purchases</td><td>One-time payment to unlock a feature or content</td><td>Games, tools with a "pro" version</td><td>The free version must stay useful</td></tr>
<tr><td>Subscription</td><td>Recurring payment (monthly, yearly)</td><td>Apps that deliver ongoing value</td><td>You must justify the price every month</td></tr>
</table></div>
<p>Models can be combined, for example a free app with ads and a purchase to remove them. It is a classic that works well, as long as you roll it out step by step.</p>

<h2>Ads: easy to start, demanding to make profitable</h2>
<p>The most widely used mobile ad network is Google's AdMob. The idea: you add the network's SDK to the app, create ad units (banner, full-screen interstitial, rewarded video), and get paid for impressions and clicks.</p>
<p>Formats are not worth the same:</p>
<ul>
<li><strong>Banners</strong> earn little per impression but stay visible for a long time. They suit screens where people linger.</li>
<li><strong>Interstitials</strong>, full screen between two steps, earn more but annoy quickly if they arrive at the wrong moment. Place them at a natural pause (end of a game, end of an action), never in the middle of a task.</li>
<li><strong>Rewarded videos</strong>, which users choose to watch in exchange for a benefit (a life, a bonus, a feature unlocked for the day), are often the best accepted format, because they are voluntary.</li>
</ul>
<div class="attention"><p><strong>The number to keep in mind:</strong> ad revenue varies enormously with your users' country, the format and the app's topic. Be wary of revenue promises you find online. The only figure that counts is yours, after a few weeks of real use.</p></div>

<h2>App Tracking Transparency and consent: the mandatory step</h2>
<p>Since iOS 14.5, an app that wants to track users across other companies' apps and websites must ask for permission through Apple's official prompt (App Tracking Transparency, or ATT). That permission unlocks access to the device's advertising identifier (IDFA).</p>
<p>What you need to know in practice:</p>
<ul>
<li>The ATT prompt must come with an explanation text declared in the app's configuration (<code>NSUserTrackingUsageDescription</code>). A vague or misleading text is a reason for rejection.</li>
<li>If the user declines, you can keep showing ads: Google's SDK simply does not send the advertising identifier, and ads are less targeted.</li>
<li>In Europe, GDPR consent comes on top. To serve ads to users in the European Economic Area and the UK, Google requires a certified consent management platform. Its free tool (User Messaging Platform) meets that requirement and can also show an explainer message right before the ATT prompt.</li>
</ul>
<div class="astuce"><p><strong>The right order:</strong> show the consent form first, then the ATT prompt if needed, and only load ads once the answers are known. Google recommends waiting for the ATT request to complete before loading ads.</p></div>
<p>Do not forget the <strong>privacy labels</strong> in App Store Connect: as soon as you add an ad SDK, the data it collects (identifiers, usage data, coarse location in some cases) must be listed. A listing that does not match how the app really behaves can be rejected.</p>

<h2>In-app purchases and subscriptions: Apple's rules</h2>
<p>The central rule is guideline 3.1.1: if you want to unlock features or digital content inside the app (pro version, game levels, virtual currency, ad removal), you must use Apple's in-app purchase. Sending users to pay on your website, or using your own payment system for that content, gets the app rejected.</p>
<p>There are important exceptions:</p>
<ul>
<li><strong>Physical goods and services</strong>, or services consumed outside the app (a delivered product, a ride, a booking), can be paid with other methods, such as Apple Pay or a regular payment provider.</li>
<li><strong>In the European Union</strong>, Apple also offers alternative terms, with alternative payment processing or links to web purchases, each with its own fees and conditions. This area keeps changing: read the current terms before going down that road.</li>
</ul>
<p>Technically, you create your products in App Store Connect (consumable, non-consumable, subscription), then handle them in the app. For an Expo or React Native app, dedicated libraries or a service such as RevenueCat make managing subscriptions, free trials and purchase restoration much simpler.</p>
<div class="attention"><p><strong>A "Restore Purchases" button is mandatory</strong> as soon as you sell non-consumables or subscriptions. A user who switches phones must get back what they paid for, without paying again.</p></div>

<h2>Mistakes that get a monetized app rejected</h2>
<p>Adding revenue to an app also adds reasons for rejection. These are the ones we see most often:</p>
<ul>
<li><strong>An incomplete subscription screen.</strong> Before buying, users must clearly see the price, the duration, the fact that the subscription renews automatically, and links to the terms of use and the privacy policy. A price in small print under a big "Continue" button is a guaranteed rejection.</li>
<li><strong>Ads that get in the way</strong>: an ad covering a button, a hidden close button, an interstitial fired without any user action, ads on a screen meant for children.</li>
<li><strong>A promised reward that never arrives</strong> after a rewarded video.</li>
<li><strong>A reward in exchange for a rating or review.</strong> Incentivizing users to rate the app is not allowed. To ask for a review, use Apple's official prompt, which limits how often it can appear.</li>
<li><strong>An in-app purchase the reviewer cannot find</strong>: a product not submitted with the build, or still waiting for approval. Always submit new products together with the version that uses them.</li>
</ul>
<p>None of these are hard to avoid. A quick review of your purchase and ad screens with Apple's guidelines open in another tab catches almost all of them before the reviewer does.</p>
<h2>How much Apple takes</h2>
<p>On in-app purchases and paid apps, Apple takes a commission:</p>
<ul>
<li><strong>15%</strong> for developers enrolled in the <strong>App Store Small Business Program</strong>, reserved for those who earned at most one million dollars in proceeds (after commission) in the previous calendar year. Enrollment is not automatic: you have to apply.</li>
<li><strong>30%</strong> above that, or if you are not enrolled.</li>
<li>For <strong>auto-renewable subscriptions</strong>, the commission drops to 15% after a subscriber's first year of paid service.</li>
</ul>
<p>Advertising is not subject to Apple's commission: the ad network pays you directly.</p>
<p>Prices are picked from Apple's price points, and they include taxes for European customers. Apple collects and remits VAT or sales tax in most countries where the app is sold, then pays out your earnings monthly, once a minimum amount is reached.</p>

<h2>Which model for your app</h2>
<p>A few simple guidelines, based on what works:</p>
<ul>
<li><strong>A utility used occasionally</strong> (a tool opened once a month): ads earn little for lack of volume. A one-time purchase for a full version is often more sensible.</li>
<li><strong>A game or a daily app</strong>: ads, with well-placed rewarded videos, plus a purchase to remove them.</li>
<li><strong>A service that brings something new every week</strong> (content, sync, features that cost real server money): a subscription, with a free trial.</li>
</ul>
<p>In every case, the free version must be genuinely useful. It is what brings people in, earns reviews and drives word of mouth. A free app crippled to the point of being unusable mostly collects one-star ratings.</p>

<h2>Launch, measure, adjust</h2>
<p>The best way not to get it wrong is to move in steps. Publish a free app first, with no monetization or a single very discreet format. Look at how many people come back after a week. If the app keeps its users, add a first revenue model, then compare.</p>
<p>App Store Connect provides the key numbers: product page views, downloads, conversion rate, revenue by country. Your ad network's console gives revenue by format. Cross-check both before each decision: a format that earns a little more but lowers returning users is rarely a good deal.</p>
<p>Before touching prices, look at the store page itself. App Store Connect lets you test different versions of your product page (screenshots, icon, preview video) against each other, a feature called product page optimization. A page that converts better brings more users into every model at once, which often matters more than shaving a price point.</p>
<p>Finally, on the admin side, app income is income like any other. Wherever you live, it has to be declared, and regular activity usually requires a proper business status. Look into it before the first payouts, not after. Keeping a simple monthly record of downloads, revenue by source and payouts received will make that conversation much easier, whether with an accountant or with the tax office.</p>
''',
    faq=[
        ("Can I sell a pro version through Stripe or PayPal inside the app?", "Not to unlock digital features: Apple requires its in-app purchase system (guideline 3.1.1). Different terms exist in the European Union, with their own fees."),
        ("Is the ATT prompt mandatory with AdMob?", "It is mandatory if you want access to the advertising identifier to personalize ads. Without it, or if the user declines, ads are still possible but less targeted."),
        ("How do I pay 15% instead of 30%?", "By enrolling in the App Store Small Business Program, if your proceeds in the previous calendar year did not exceed one million dollars."),
        ("Does Apple take a cut of ad revenue?", "No. Ad revenue is paid directly by the ad network, with no Apple commission."),
    ],
    sources=[
        ("Apple: App Store Review Guidelines (section 3, Business)", "https://developer.apple.com/app-store/review/guidelines/#business"),
        ("Apple: App Store Small Business Program", "https://developer.apple.com/app-store/small-business-program/"),
        ("Google AdMob: present the IDFA message (App Tracking Transparency)", "https://developers.google.com/admob/ios/privacy/idfa"),
        ("Google AdMob: privacy strategies for iOS", "https://support.google.com/admob/answer/9997589"),
    ],
)
