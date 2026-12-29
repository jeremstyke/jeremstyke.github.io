# -*- coding: utf-8 -*-
FR = dict(
    slug='admob-pub-ne-s-affiche-pas-appli-iphone',
    date='2026-12-29',
    cat='apps',
    title="AdMob : pourquoi la pub ne s'affiche pas dans votre appli iPhone (et comment régler ça)",
    desc="Pub AdMob invisible dans une appli iPhone : examen de l'appli, app-ads.txt, nouveaux blocs, no fill, consentement RGPD, ATT, version installée. Les causes dans l'ordre.",
    h1="AdMob : pourquoi la pub ne s'affiche pas dans votre appli iPhone",
    lede="Votre appli vient d'être validée par Apple, la version avec AdMob est en ligne, et pourtant aucune bannière n'apparaît. C'est très fréquent, et dans la grande majorité des cas ce n'est pas un bug de votre code. Voici les causes possibles, de la plus probable à la plus rare, et ce qu'il faut vérifier pour chacune.",
    retenir=[
        "Une nouvelle appli AdMob passe un examen (« app readiness ») de quelques jours, pendant lequel la diffusion est limitée.",
        "Depuis 2025, une appli non vérifiée par un fichier app-ads.txt reste en diffusion limitée : AdMob le cherche sur le site indiqué dans le champ « URL marketing » de la fiche App Store.",
        "L'erreur « no fill » veut dire que la demande a réussi mais qu'aucune annonce n'était disponible : ce n'est pas une panne.",
        "Ne cliquez jamais sur vos propres annonces pour tester : utilisez les annonces de test ou déclarez votre iPhone comme appareil de test.",
    ],
    body='''
<p>Il y a un moment frustrant dans la vie d'une appli gratuite : celui où tout semble prêt, la mise à jour avec la publicité est validée, vous ouvrez l'appli sur votre iPhone... et l'emplacement de la bannière reste vide. Le réflexe est de chercher l'erreur dans le code. Pourtant, la plupart du temps, la cause est ailleurs : dans le compte AdMob, dans la fiche App Store, ou simplement dans le calendrier.</p>
<p>Nous avons rencontré ce cas en lançant nos propres applis iPhone. Ce guide reprend la liste de contrôle que nous suivons, dans l'ordre où il faut vérifier les choses. Il s'appuie sur les pages d'aide officielles d'AdMob, citées en fin d'article.</p>

<h2>1. Vérifiez que c'est bien la bonne version qui tourne</h2>
<p>Cela paraît évident, mais c'est la première cause. Si votre appli existait déjà sans publicité et que la pub arrive avec une mise à jour, votre iPhone garde l'ancienne version tant que la mise à jour n'est pas installée. Les mises à jour automatiques peuvent prendre un ou deux jours.</p>
<ul>
<li>Ouvrez l'App Store, touchez votre photo de profil en haut à droite, puis faites défiler jusqu'à la liste des mises à jour.</li>
<li>Sur la fiche de l'appli, la section « Historique des versions » indique le numéro de la version en ligne : comparez-le à celui affiché dans votre appli (si vous l'affichez dans un écran « À propos », c'est le moment de le faire).</li>
</ul>
<p>Si vous testez une version installée par TestFlight, sachez aussi qu'elle reste une version de test, distincte de celle de l'App Store.</p>

<h2>2. L'examen de l'appli par AdMob (app readiness)</h2>
<p>Quand vous ajoutez une nouvelle appli dans AdMob, elle doit être examinée et approuvée avant de pouvoir diffuser normalement des annonces. Google vérifie notamment l'origine de l'appli et le respect de ses règles. Pendant cet examen, la diffusion est volontairement limitée : vous pouvez voir quelques annonces, ou aucune.</p>
<p>Trois conditions pour que l'examen démarre :</p>
<ol class="etapes">
<li><strong>L'appli doit être publiée</strong>, c'est-à-dire disponible pour les utilisateurs sur l'App Store.</li>
<li><strong>Elle doit être reliée à sa fiche App Store</strong> dans AdMob (on parle d'appli « associée » à un store compatible). Une appli ajoutée comme « non publiée » pendant le développement doit être reliée ensuite, sinon elle ne sera jamais examinée.</li>
<li><strong>Elle doit être vérifiée par un fichier app-ads.txt</strong> (voir le point suivant).</li>
</ol>
<p>Selon l'aide AdMob, l'examen prend généralement deux à trois jours, parfois plus. Vous suivez son état dans votre compte, menu Applis, puis « Afficher toutes les applis » : la colonne d'état indique si l'appli est prête, en cours d'examen, ou si la diffusion est limitée. Vous recevez aussi un e-mail quand l'appli est approuvée. Si elle est refusée, la publicité est bloquée et le centre de règles du compte explique pourquoi.</p>

<h2>3. Le fichier app-ads.txt et l'URL marketing</h2>
<p>C'est la cause qui piège le plus de développeurs iPhone. Le fichier app-ads.txt est un simple fichier texte qui liste les régies autorisées à vendre de la publicité dans vos applis. Pour AdMob, il contient une ligne avec votre identifiant d'éditeur, du type :</p>
<p><code>google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0</code></p>
<p>AdMob ne vous demande pas où il se trouve : il le cherche lui-même, à partir du site de développeur indiqué dans la fiche de l'appli. Et c'est là que tout se joue sur l'App Store : <strong>AdMob lit le champ « URL marketing »</strong> de la fiche, pas l'URL d'assistance. Si ce champ est vide, AdMob ne trouve pas votre fichier, même s'il est parfaitement en ligne.</p>
<p>La marche à suivre :</p>
<ol class="etapes">
<li>Dans App Store Connect, renseignez l'URL marketing de l'appli, par exemple la page de présentation de l'appli sur votre site.</li>
<li>Placez le fichier à la racine du domaine de ce site : <code>https://votresite.com/app-ads.txt</code>. Le crawler utilise le nom de domaine de l'URL, pas son chemin : une URL marketing <code>https://votresite.com/monappli/</code> conduit à chercher <code>https://votresite.com/app-ads.txt</code>.</li>
<li>Attendez au moins 24 heures, le temps qu'AdMob passe vérifier, puis regardez l'onglet app-ads.txt de votre compte.</li>
</ol>
<p>L'enjeu est réel : selon l'aide AdMob, les applis créées depuis janvier 2025 qui ne sont pas vérifiées de cette façon restent en diffusion limitée. Un fichier présent sur le mauvais domaine, ou une URL marketing oubliée, suffit à vous priver de la plupart des annonces.</p>

<h2>4. Des blocs d'annonces tout neufs</h2>
<p>Si vous venez de créer vos blocs d'annonces (bannière, interstitiel, annonce avec récompense), patientez un peu : l'aide AdMob conseille d'attendre environ deux heures après leur création avant de tester. Pendant ce délai, les demandes peuvent échouer sans que rien ne soit cassé.</p>
<p>Profitez-en pour vérifier un classique : l'identifiant du bloc dans votre code doit être celui de la bonne appli et du bon format. Un identifiant de bannière utilisé pour un interstitiel, ou un identifiant copié depuis une autre appli, donne une demande invalide.</p>

<h2>5. « No fill » : la demande a réussi, mais il n'y avait pas d'annonce</h2>
<p>Si vous lisez les journaux de l'appli, vous tomberez peut-être sur l'erreur « no fill » (code 3). Elle surprend, mais elle n'indique pas une panne : la demande d'annonce a bien été traitée, simplement aucun annonceur n'était disponible à ce moment-là pour cet emplacement. La demande des annonceurs varie selon le pays, la plateforme, l'heure et le profil de l'utilisateur.</p>
<p>Le « no fill » est fréquent sur une appli toute nouvelle, avec très peu d'utilisateurs, et dans les jours qui suivent sa sortie. Il diminue avec le temps et le volume. Quelques bonnes pratiques :</p>
<ul>
<li>Ne réservez pas un grand espace vide pour la bannière : masquez-la tant qu'aucune annonce n'est chargée, et affichez-la quand elle arrive. L'utilisateur ne voit pas de trou dans l'écran.</li>
<li>Pour un interstitiel, chargez-le à l'avance et ne l'affichez que s'il est prêt, sans bloquer l'utilisateur.</li>
<li>Pour aller plus loin, la médiation AdMob permet de faire concourir d'autres régies sur vos emplacements, ce qui peut améliorer le taux de remplissage.</li>
</ul>

<h2>6. Le consentement en Europe</h2>
<p>Si vos utilisateurs sont en Europe, le consentement entre en jeu. Depuis le 16 janvier 2024, Google exige une plateforme de gestion du consentement certifiée, compatible avec le cadre TCF de l'IAB, pour diffuser des annonces personnalisées aux utilisateurs de l'Espace économique européen et du Royaume-Uni. La solution la plus simple est le message de consentement proposé par AdMob lui-même (le SDK UMP), à configurer dans la rubrique « Confidentialité et messages » du compte.</p>
<p>Sans plateforme certifiée, seules des annonces dites « limitées » peuvent être diffusées sur ce trafic, avec beaucoup moins d'annonceurs. Et si un utilisateur refuse le consentement, il voit lui aussi moins d'annonces, voire aucune à certains moments. C'est normal : ce n'est pas une panne, c'est la règle.</p>
<p>Point de vigilance : votre code doit attendre la réponse au message de consentement avant de demander des annonces. Demander une annonce avant d'avoir obtenu (ou non) le consentement est une erreur courante.</p>

<h2>7. App Tracking Transparency (ATT)</h2>
<p>Sur iPhone, l'identifiant publicitaire n'est accessible que si l'utilisateur accepte la fenêtre « Autoriser le suivi » d'Apple. S'il refuse, les annonces continuent de s'afficher, mais elles sont moins ciblées et souvent moins bien payées. Le refus de l'ATT ne bloque donc pas la publicité : s'il n'y a aucune annonce du tout, cherchez plutôt du côté des points précédents.</p>
<p>N'oubliez pas les réglages qui vont avec : la phrase d'explication dans le fichier Info.plist (sinon Apple refuse l'appli), et la fiche « Confidentialité » de l'App Store, qui doit déclarer les données collectées par la publicité.</p>

<h2>8. Tester sans risquer votre compte</h2>
<p>Pour voir une annonce tout de suite, la tentation est grande de cliquer sur la sienne. C'est interdit : AdMob considère les clics de l'éditeur sur ses propres annonces comme du trafic non valide, même pour tester, et cela peut mener à la limitation ou à la suspension du compte.</p>
<p>Il existe deux façons sûres de tester :</p>
<ul>
<li><strong>Les blocs de démonstration de Google</strong> : des identifiants fournis dans la documentation, qui affichent toujours une annonce de test. Ils ne sont pas liés à votre compte, mais il faut les remplacer par vos vrais identifiants avant de publier.</li>
<li><strong>Déclarer votre iPhone comme appareil de test</strong> : dans AdMob, menu Paramètres, puis Appareils de test. Votre appareil reçoit alors de vraies annonces, marquées « Test », sur lesquelles vous pouvez cliquer sans risque. Les simulateurs sont automatiquement considérés comme des appareils de test.</li>
</ul>
<p>Si vous utilisez la médiation, le mode test ne s'applique qu'au réseau AdMob : chaque régie tierce a sa propre procédure.</p>

<h2>Lire les rapports avant de toucher au code</h2>
<p>Avant de modifier quoi que ce soit, ouvrez les rapports AdMob pour l'appli et regardez trois chiffres sur les derniers jours. Les <strong>demandes</strong> indiquent si votre appli appelle bien AdMob : zéro demande signifie que le problème est dans l'appli (SDK non démarré, bloc jamais chargé, consentement jamais obtenu). Le <strong>taux de correspondance</strong> (ou taux de remplissage) montre la part des demandes qui ont reçu une annonce : bas mais non nul, c'est le signe d'une diffusion limitée ou d'un manque d'annonceurs, pas d'un bug. Enfin, les <strong>impressions</strong> comptent les annonces réellement affichées : beaucoup d'annonces reçues mais peu d'impressions, c'est souvent une bannière chargée puis masquée, ou un interstitiel préparé mais jamais montré.</p>
<p>Les rapports ont quelques heures de retard : regardez-les le lendemain d'une mise à jour plutôt que dans l'heure. Cette lecture évite de casser une intégration qui fonctionne alors que le vrai sujet est l'examen de l'appli ou le fichier app-ads.txt.</p>

<h2>La liste de contrôle, dans l'ordre</h2>
<div class="tw"><table>
<tr><th>Vérification</th><th>Où regarder</th><th>Délai normal</th></tr>
<tr><td>La version avec la pub est installée</td><td>App Store, mises à jour</td><td>Immédiat</td></tr>
<tr><td>L'appli est reliée à sa fiche App Store</td><td>AdMob, Applis</td><td>Immédiat</td></tr>
<tr><td>L'URL marketing est renseignée</td><td>App Store Connect, fiche de l'appli</td><td>Immédiat</td></tr>
<tr><td>app-ads.txt est à la racine du domaine</td><td>votresite.com/app-ads.txt</td><td>Vérification sous 24 h</td></tr>
<tr><td>L'examen de l'appli est terminé</td><td>AdMob, Applis, état</td><td>2 à 3 jours en général</td></tr>
<tr><td>Les blocs ont quelques heures</td><td>AdMob, blocs d'annonces</td><td>Environ 2 h</td></tr>
<tr><td>Le message de consentement est publié</td><td>AdMob, Confidentialité et messages</td><td>Immédiat</td></tr>
</table></div>
<p>Si tout est en ordre et que les annonces restent rares, c'est souvent une question de volume : avec quelques dizaines d'utilisateurs par jour, le remplissage reste irrégulier. La priorité devient alors de faire connaître l'appli, et les revenus suivront le trafic.</p>
''',
    faq=[
        ("Combien de temps faut-il attendre pour voir les premières pubs AdMob ?", "Comptez environ deux heures pour de nouveaux blocs d'annonces, 24 heures pour la vérification du fichier app-ads.txt, et en général deux à trois jours pour l'examen d'une nouvelle appli, pendant lequel la diffusion est limitée."),
        ("Où AdMob cherche-t-il le fichier app-ads.txt d'une appli iPhone ?", "À la racine du domaine du site indiqué dans le champ « URL marketing » de la fiche App Store, par exemple https://votresite.com/app-ads.txt. L'URL d'assistance ne compte pas."),
        ("Que veut dire l'erreur « no fill » ?", "La demande d'annonce a réussi, mais aucune annonce n'était disponible à ce moment-là. C'est fréquent sur une appli récente avec peu d'utilisateurs, et ce n'est pas une panne."),
        ("Puis-je cliquer sur mes propres annonces pour vérifier qu'elles marchent ?", "Non. C'est considéré comme du trafic non valide et cela peut faire suspendre le compte. Utilisez les blocs de démonstration ou déclarez votre iPhone comme appareil de test."),
        ("Si l'utilisateur refuse le suivi (ATT), voit-il quand même des pubs ?", "Oui, mais elles sont moins ciblées et souvent moins rémunératrices. Le refus de l'ATT ne bloque pas la publicité."),
    ],
    sources=[
        ("Google AdMob : à propos de l'examen des applis (app readiness)", "https://support.google.com/admob/answer/10564477"),
        ("Google AdMob : configurer un fichier app-ads.txt pour votre appli", "https://support.google.com/admob/answer/9363762"),
        ("Google AdMob : codes d'erreur du SDK et requêtes non remplies", "https://support.google.com/admob/answer/15090849"),
        ("Google AdMob : exigences de consentement dans l'EEE, au Royaume-Uni et en Suisse", "https://support.google.com/admob/answer/13554116"),
        ("Google AdMob : activer les annonces de test (iOS)", "https://developers.google.com/admob/ios/test-ads"),
        ("Google AdMob : comment éviter le trafic non valide", "https://support.google.com/admob/answer/3342099"),
    ],
)

EN = dict(
    slug='admob-ads-not-showing-iphone-app',
    date='2026-12-29',
    cat='apps',
    title="AdMob ads not showing in your iPhone app: the causes, in order",
    desc="AdMob ads not showing in an iPhone app: app readiness review, app-ads.txt and the marketing URL, new ad units, no fill, EU consent, ATT and the installed version.",
    h1="AdMob ads not showing in your iPhone app",
    lede="Apple approved your app, the version with AdMob is live, and still no banner shows up. It happens all the time, and in most cases it is not a bug in your code. Here are the possible causes, from the most likely to the rarest, and what to check for each one.",
    retenir=[
        "A new AdMob app goes through an app readiness review of a few days, with limited ad serving in the meantime.",
        "Since 2025, an app that is not verified with an app-ads.txt file stays on limited ad serving: AdMob looks for it on the site in the App Store \"Marketing URL\" field.",
        "A \"no fill\" error means the request worked but no ad was available: it is not an outage.",
        "Never click your own ads to test: use test ads or register your iPhone as a test device.",
    ],
    body='''
<p>There is a frustrating moment in the life of a free app: everything seems ready, the update with ads is approved, you open the app on your iPhone... and the banner slot stays empty. The first reflex is to hunt for a bug in the code. Most of the time, though, the cause is somewhere else: in the AdMob account, in the App Store listing, or simply in the calendar.</p>
<p>We ran into this when launching our own iPhone apps. This guide follows the checklist we use, in the order things should be checked. It is based on AdMob's official help pages, listed at the end.</p>

<h2>1. Make sure the right version is running</h2>
<p>It sounds obvious, but it is the first cause. If your app already existed without ads and the ads come with an update, your iPhone keeps the old version until the update is installed. Automatic updates can take a day or two.</p>
<ul>
<li>Open the App Store, tap your profile picture in the top right corner, and scroll to the list of updates.</li>
<li>On the app page, "Version History" shows the version number that is live: compare it with the one shown in your app (if you display it on an About screen, now is a good time to start).</li>
</ul>
<p>If you are testing a build installed through TestFlight, keep in mind it is a test build, separate from the App Store one.</p>

<h2>2. AdMob's app readiness review</h2>
<p>When you add a new app to AdMob, it has to be reviewed and approved before it can serve ads normally. Google checks things like where the app comes from and whether it follows its policies. During the review, ad serving is deliberately limited: you may see a few ads, or none.</p>
<p>Three conditions for the review to start:</p>
<ol class="etapes">
<li><strong>The app must be published</strong>, meaning available to users on the App Store.</li>
<li><strong>It must be linked to its App Store listing</strong> in AdMob (an app "linked to a supported store"). An app added as "unpublished" during development has to be linked afterwards, otherwise it will never be reviewed.</li>
<li><strong>It must be verified with an app-ads.txt file</strong> (see the next section).</li>
</ol>
<p>According to AdMob's help center, reviews typically take two to three days, sometimes longer. You can follow the status in your account under Apps, then "View all apps": the status column tells you whether the app is ready, under review, or limited. You also get an email when the app is approved. If it is disapproved, ads are blocked and the Policy center explains why.</p>

<h2>3. The app-ads.txt file and the Marketing URL</h2>
<p>This is the cause that trips up the most iPhone developers. The app-ads.txt file is a plain text file listing the ad networks allowed to sell ads in your apps. For AdMob, it holds one line with your publisher ID, like:</p>
<p><code>google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0</code></p>
<p>AdMob does not ask you where it is: it looks for it on its own, based on the developer website listed on the app's store page. And this is where the App Store matters: <strong>AdMob reads the "Marketing URL" field</strong> of your listing, not the Support URL. If that field is empty, AdMob cannot find your file, even if it is perfectly online.</p>
<p>Here is what to do:</p>
<ol class="etapes">
<li>In App Store Connect, fill in the app's Marketing URL, for example the app's page on your website.</li>
<li>Put the file at the root of that site's domain: <code>https://yoursite.com/app-ads.txt</code>. The crawler uses the hostname of the URL, not its path: a Marketing URL of <code>https://yoursite.com/myapp/</code> means it looks for <code>https://yoursite.com/app-ads.txt</code>.</li>
<li>Wait at least 24 hours for AdMob to crawl it, then check the app-ads.txt tab in your account.</li>
</ol>
<p>This matters: according to AdMob's help center, apps created since January 2025 that are not verified this way face limited ad serving. A file on the wrong domain, or a missing Marketing URL, is enough to cost you most of your ads.</p>

<h2>4. Brand new ad units</h2>
<p>If you just created your ad units (banner, interstitial, rewarded), give them a little time: AdMob's help center suggests waiting about two hours after creating them before testing. During that window, requests can fail without anything being broken.</p>
<p>Use the time to check a classic mistake: the ad unit ID in your code must belong to the right app and the right format. A banner ID used for an interstitial, or an ID copied from another app, produces an invalid request.</p>

<h2>5. "No fill": the request worked, but there was no ad</h2>
<p>If you read your app's logs, you may see a "no fill" error (code 3). It is confusing, but it does not mean something is down: the ad request was processed, there just was no advertiser available for that slot at that moment. Advertiser demand varies with country, platform, time of day and user profile.</p>
<p>No fill is common for a brand new app with very few users, especially in the days after launch. It drops with time and volume. A few good habits:</p>
<ul>
<li>Do not reserve a big empty space for the banner: keep it hidden until an ad has loaded, then show it. Users never see a hole in the screen.</li>
<li>For an interstitial, load it in advance and only show it when it is ready, without blocking the user.</li>
<li>To go further, AdMob mediation lets other ad networks compete for your slots, which can improve your fill rate.</li>
</ul>

<h2>6. Consent in Europe</h2>
<p>If your users are in Europe, consent comes into play. Since January 16, 2024, Google has required a certified consent management platform, integrated with the IAB's TCF framework, to serve personalized ads to users in the European Economic Area and the UK. The simplest option is AdMob's own consent message (the UMP SDK), set up under "Privacy &amp; messaging" in your account.</p>
<p>Without a certified platform, only so-called "limited ads" can serve on that traffic, with far fewer advertisers. And when a user declines consent, they also see fewer ads, sometimes none. That is expected: it is the rule, not an outage.</p>
<p>One thing to watch: your code should wait for the answer to the consent message before requesting ads. Requesting an ad before consent has been gathered (or refused) is a common mistake.</p>

<h2>7. App Tracking Transparency (ATT)</h2>
<p>On iPhone, the advertising identifier is only available if the user accepts Apple's "Allow Tracking" prompt. If they decline, ads still show, but they are less targeted and often pay less. Declining ATT does not block ads: if there are no ads at all, look at the previous sections instead.</p>
<p>Do not forget the settings that go with it: the explanation sentence in Info.plist (otherwise Apple rejects the app), and the App Store privacy details, which must declare the data collected by the ads.</p>

<h2>8. Testing without putting your account at risk</h2>
<p>To see an ad right away, it is tempting to click your own. Don't: AdMob treats publishers clicking their own ads as invalid traffic, even for testing, and it can lead to limited serving or a suspended account.</p>
<p>There are two safe ways to test:</p>
<ul>
<li><strong>Google's demo ad units</strong>: IDs provided in the documentation that always return a test ad. They are not tied to your account, but you must replace them with your real IDs before publishing.</li>
<li><strong>Registering your iPhone as a test device</strong>: in AdMob, under Settings, then Test devices. Your device then gets real ads labeled "Test", which you can click safely. Simulators are automatically treated as test devices.</li>
</ul>
<p>If you use mediation, test mode only applies to the AdMob network: each third-party network has its own process.</p>

<h2>Read the reports before touching the code</h2>
<p>Before changing anything, open the AdMob reports for the app and look at three numbers over the last few days. <strong>Requests</strong> tell you whether your app actually calls AdMob: zero requests means the problem is in the app (SDK never started, ad unit never loaded, consent never gathered). The <strong>match rate</strong> (or fill rate) shows the share of requests that got an ad: low but not zero points to limited serving or weak demand, not a bug. Finally, <strong>impressions</strong> count the ads actually shown: plenty of matched requests but few impressions often means a banner that loads and stays hidden, or an interstitial that is prepared and never shown.</p>
<p>Reports lag by a few hours: check them the day after an update rather than within the hour. Reading them first keeps you from breaking an integration that works, when the real issue is the app review or the app-ads.txt file.</p>

<h2>The checklist, in order</h2>
<div class="tw"><table>
<tr><th>Check</th><th>Where to look</th><th>Normal delay</th></tr>
<tr><td>The version with ads is installed</td><td>App Store, updates</td><td>Immediate</td></tr>
<tr><td>The app is linked to its App Store listing</td><td>AdMob, Apps</td><td>Immediate</td></tr>
<tr><td>The Marketing URL is filled in</td><td>App Store Connect, app listing</td><td>Immediate</td></tr>
<tr><td>app-ads.txt is at the domain root</td><td>yoursite.com/app-ads.txt</td><td>Verified within 24 h</td></tr>
<tr><td>The app review is complete</td><td>AdMob, Apps, status</td><td>Usually 2 to 3 days</td></tr>
<tr><td>Ad units are a few hours old</td><td>AdMob, ad units</td><td>About 2 h</td></tr>
<tr><td>The consent message is published</td><td>AdMob, Privacy &amp; messaging</td><td>Immediate</td></tr>
</table></div>
<p>If everything checks out and ads are still rare, it is often a matter of volume: with a few dozen users a day, fill stays patchy. The priority then becomes getting the app known, and revenue will follow the traffic.</p>
''',
    faq=[
        ("How long until the first AdMob ads show up?", "Allow about two hours for new ad units, 24 hours for app-ads.txt verification, and usually two to three days for a new app's readiness review, during which ad serving is limited."),
        ("Where does AdMob look for an iPhone app's app-ads.txt file?", "At the root of the domain of the site in the App Store \"Marketing URL\" field, for example https://yoursite.com/app-ads.txt. The Support URL does not count."),
        ("What does a \"no fill\" error mean?", "The ad request worked, but no ad was available at that moment. It is common for a new app with few users, and it is not an outage."),
        ("Can I click my own ads to check they work?", "No. It counts as invalid traffic and can get your account suspended. Use demo ad units or register your iPhone as a test device."),
        ("If a user declines tracking (ATT), do they still see ads?", "Yes, but they are less targeted and often pay less. Declining ATT does not block ads."),
    ],
    sources=[
        ("Google AdMob: About app readiness", "https://support.google.com/admob/answer/10564477"),
        ("Google AdMob: Set up an app-ads.txt file for your app", "https://support.google.com/admob/answer/9363762"),
        ("Google AdMob: SDK error codes and unfilled requests", "https://support.google.com/admob/answer/15090849"),
        ("Google AdMob: Consent management requirements in the EEA, UK and Switzerland", "https://support.google.com/admob/answer/13554116"),
        ("Google AdMob: Enable test ads (iOS)", "https://developers.google.com/admob/ios/test-ads"),
        ("Google AdMob: How you can prevent invalid activity", "https://support.google.com/admob/answer/3342099"),
    ],
)
