# -*- coding: utf-8 -*-
FR = dict(
    slug='publier-appli-iphone-sans-mac',
    date='2026-12-28',
    cat='apps',
    title="Publier une appli iPhone sans Mac en 2026 : la méthode complète",
    desc="Créer, compiler et publier une appli iPhone sur l'App Store sans Mac, avec Expo, EAS Build, EAS Submit et App Store Connect. Étapes, coûts, pièges.",
    h1="Publier une appli iPhone sans Mac : la méthode complète",
    lede="Pas de Mac ? Ce n'est plus un obstacle. Avec Expo et ses services en ligne, on peut compiler, signer et envoyer une appli sur l'App Store depuis un PC Windows, Linux, ou même un Chromebook. Voici le chemin complet, avec ce qui coûte de l'argent et ce qui fait perdre du temps.",
    retenir=[
        "Il faut un compte Apple Developer (99 USD par an, prix affiché en euros à l'inscription), mais pas de Mac.",
        "EAS Build compile et signe l'appli sur les serveurs d'Expo ; EAS Submit l'envoie sur App Store Connect.",
        "Le simulateur iPhone n'existe que sur Mac : on teste sur un vrai iPhone, via TestFlight.",
        "Le plus long n'est pas technique : fiche App Store, captures, confidentialité et examen d'Apple.",
    ],
    body='''
<p>Pendant des années, la règle était simple : pour publier sur l'App Store, il fallait Xcode, et Xcode ne tourne que sur macOS. Cette règle n'a pas disparu, elle a été déplacée. La compilation se fait toujours sur un Mac, mais ce Mac peut être celui de quelqu'un d'autre, loué à la minute ou fourni par un service. C'est exactement ce que propose Expo avec ses services EAS (Expo Application Services).</p>
<p>C'est la méthode que nous utilisons chez JDJWeb pour nos applis iPhone, comme CVLibre ou QR Code Panda. Ce guide reprend tout le parcours, de la première ligne de code jusqu'à l'appli visible sur l'App Store, en signalant les étapes où la plupart des gens bloquent.</p>

<h2>Ce dont vous avez vraiment besoin</h2>
<p>La liste est plus courte qu'on ne le croit :</p>
<ul>
<li><strong>Un ordinateur sous Windows, Linux ou macOS</strong>, avec Node.js installé. C'est lui qui sert à écrire le code et à lancer les commandes.</li>
<li><strong>Un compte Apple Developer payant.</strong> Apple l'affiche à 99 USD par an, converti dans la devise locale au moment de l'inscription. Sans lui, impossible de publier sur l'App Store.</li>
<li><strong>Un compte Expo</strong>, gratuit pour commencer.</li>
<li><strong>Un iPhone</strong> pour tester. Ce point est souvent oublié, et il est important : nous y revenons plus bas.</li>
</ul>
<div class="attention"><p><strong>À savoir avant de payer Apple :</strong> l'inscription au programme peut prendre quelques jours, surtout si vous vous inscrivez au nom d'une société (Apple vérifie alors l'entreprise, avec un numéro D-U-N-S). En tant que particulier, c'est en général plus rapide. Lancez cette démarche dès le début du projet, pas la veille de la sortie.</p></div>

<h2>Pourquoi le Mac n'est plus obligatoire</h2>
<p>Une appli iPhone doit être compilée avec les outils d'Apple, puis signée avec un certificat lié à votre compte développeur. Ces deux opérations demandent macOS. EAS Build les fait pour vous, sur des machines macOS hébergées par Expo : vous envoyez votre projet, vous récupérez un fichier <code>.ipa</code> signé, prêt pour l'App Store.</p>
<p>Ensuite, EAS Submit envoie ce fichier sur App Store Connect, le site d'Apple qui gère vos applis. La documentation d'Expo le dit sans détour : EAS Submit fonctionne sur macOS, Linux et Windows, et un Mac n'est pas nécessaire pour publier une version iOS.</p>
<p>Il existe d'autres chemins, comme louer un Mac dans le cloud ou utiliser un service d'intégration continue avec des machines macOS. Pour un projet React Native ou Expo, EAS est de loin le plus simple, parce qu'il gère aussi les certificats à votre place.</p>

<h2>Étape par étape, de zéro à l'App Store</h2>
<ol class="etapes">
<li><strong>Créer le projet Expo.</strong> La commande <code>npx create-expo-app</code> génère un projet prêt à l'emploi. Vous développez ensuite en JavaScript ou TypeScript, avec React Native.</li>
<li><strong>Tester pendant le développement.</strong> L'appli Expo Go, installée sur votre iPhone, affiche votre projet en direct quand vous scannez le QR code donné par le serveur de développement. Pratique au début, mais limité dès que vous ajoutez du code natif ou des modules qui n'y sont pas inclus.</li>
<li><strong>Installer l'outil EAS.</strong> <code>npm install -g eas-cli</code>, puis <code>eas login</code> avec votre compte Expo, et <code>eas build:configure</code> pour créer le fichier <code>eas.json</code>.</li>
<li><strong>Remplir l'identité de l'appli.</strong> Dans <code>app.json</code> (ou <code>app.config.js</code>) : le nom, l'icône, l'écran de démarrage et surtout l'identifiant unique iOS (<code>ios.bundleIdentifier</code>, par exemple <code>com.votrenom.monappli</code>). Il ne pourra plus changer une fois l'appli publiée.</li>
<li><strong>Lancer la compilation.</strong> <code>eas build --platform ios --profile production</code>. Au premier lancement, EAS vous demande de vous connecter à votre compte Apple et propose de créer lui-même le certificat de distribution et le profil de provisionnement. Acceptez : c'est ce qui vous évite d'avoir à le faire sur un Mac.</li>
<li><strong>Créer la fiche sur App Store Connect.</strong> Sur appstoreconnect.apple.com, ajoutez une nouvelle appli avec le même identifiant que dans votre projet.</li>
<li><strong>Envoyer la version.</strong> <code>eas submit --platform ios</code>, en choisissant la version compilée à l'étape 5. Vous pouvez aussi tout enchaîner avec <code>eas build --platform ios --auto-submit</code>.</li>
<li><strong>Tester avec TestFlight, puis soumettre.</strong> La version apparaît dans TestFlight après le traitement par Apple. Testez-la sur votre iPhone, complétez la fiche, puis cliquez sur « Ajouter pour examen ».</li>
</ol>
<div class="astuce"><p><strong>Astuce :</strong> l'envoi automatique (<code>--auto-submit</code>) dépose la version dans TestFlight, mais ne la soumet pas à l'examen d'Apple. C'est voulu : vous gardez la main sur le moment de la sortie.</p></div>

<h2>Tester sans simulateur</h2>
<p>C'est la vraie limite de la méthode. Le simulateur iPhone est une application macOS : sans Mac, vous n'y avez pas accès. Vous testez donc sur un appareil réel, de deux façons :</p>
<ul>
<li><strong>TestFlight</strong>, l'outil de test officiel d'Apple. Vous installez l'appli TestFlight sur votre iPhone, et chaque nouvelle version envoyée y apparaît. Vous pouvez aussi inviter des testeurs externes, après une vérification rapide d'Apple.</li>
<li><strong>Une version de développement</strong> (profil « development » d'EAS), installée directement sur les iPhone enregistrés dans votre compte. Plus rapide pour itérer, un peu plus technique à mettre en place.</li>
</ul>
<p>En pratique, tester sur un vrai téléphone est même un avantage : vous voyez les vraies performances, la vraie taille des boutons sous le pouce, le vrai comportement du clavier. Ce que le simulateur cache souvent.</p>

<h2>Ce que ça coûte vraiment</h2>
<div class="tw"><table>
<tr><th>Poste</th><th>Coût</th><th>Remarque</th></tr>
<tr><td>Apple Developer Program</td><td>99 USD par an</td><td>Prix converti en euros à l'inscription. Obligatoire pour publier.</td></tr>
<tr><td>Expo (offre gratuite)</td><td>0 €</td><td>Un nombre limité de compilations iOS par mois et une file d'attente partagée.</td></tr>
<tr><td>Expo (offres payantes)</td><td>Variable</td><td>Plus de compilations, priorité dans la file, machines plus rapides.</td></tr>
<tr><td>Un iPhone de test</td><td>Celui que vous avez</td><td>Un modèle récent suffit pour tester l'essentiel.</td></tr>
</table></div>
<p>Pour une première appli, l'offre gratuite d'Expo suffit largement : vous ne compilerez pas une version de production tous les jours. Le seul coût incompressible reste l'abonnement Apple.</p>

<h2>La fiche App Store : là où les débutants perdent des jours</h2>
<p>La partie technique se fait en un après-midi. La fiche, elle, demande de la préparation. App Store Connect exige notamment :</p>
<ul>
<li><strong>Des captures d'écran</strong> aux tailles demandées pour l'iPhone, et pour l'iPad si votre appli le prend en charge. Sans Mac, le plus simple est de faire des captures sur votre propre iPhone, puis de les mettre au bon format.</li>
<li><strong>Une adresse de politique de confidentialité</strong> accessible en ligne. Une simple page sur votre site suffit, à condition qu'elle dise vraiment ce que fait l'appli.</li>
<li><strong>Les « étiquettes de confidentialité »</strong> (rubrique Confidentialité de l'app) : quelles données l'appli collecte, et pourquoi. Si vous ajoutez de la publicité ou des statistiques, les outils tiers comptent aussi.</li>
<li><strong>La classification par âge</strong>, via un questionnaire.</li>
<li><strong>La question sur le chiffrement</strong> (conformité à l'export). La plupart des applis qui n'utilisent que le HTTPS standard peuvent déclarer l'exemption ; avec Expo, on peut l'indiquer une fois pour toutes dans la configuration iOS (clé <code>ITSAppUsesNonExemptEncryption</code>).</li>
</ul>

<h2>Passer l'examen d'Apple du premier coup</h2>
<p>Chaque version est vérifiée par l'équipe d'examen d'Apple avant publication. Les refus les plus fréquents pour une première appli ne sont presque jamais techniques. Ils viennent plutôt :</p>
<ul>
<li>d'une appli <strong>trop pauvre</strong>, qui ressemble à un simple site web enveloppé dans une appli ;</li>
<li>de <strong>liens cassés</strong> ou d'un écran vide quand le réseau est coupé ;</li>
<li>d'une <strong>connexion obligatoire</strong> sans compte de démonstration fourni à l'examinateur ;</li>
<li>de <strong>métadonnées trompeuses</strong> : captures qui ne montrent pas l'appli réelle, mots-clés hors sujet ;</li>
<li>d'un <strong>paiement de contenus numériques</strong> qui ne passe pas par les achats intégrés d'Apple.</li>
</ul>
<p>Prenez le temps de remplir la case « Notes pour l'examen » : expliquez en deux phrases à quoi sert l'appli et comment tester la fonction principale. Un examinateur qui comprend vite est un examinateur qui valide vite.</p>
<div class="astuce"><p><strong>Si l'appli est refusée :</strong> ce n'est pas grave. Le message d'Apple cite la règle concernée. Corrigez, répondez dans le Centre de résolution, puis soumettez de nouveau. Une nouvelle compilation n'est nécessaire que si le code doit changer.</p></div>

<h2>Les erreurs de compilation les plus fréquentes</h2>
<p>Quand une compilation EAS échoue, le journal détaillé est accessible depuis la page de la compilation sur expo.dev. Dans la grande majorité des cas, la cause est l'une de celles-ci :</p>
<ul>
<li><strong>Un identifiant qui ne correspond pas.</strong> Le <code>bundleIdentifier</code> du projet doit être exactement celui de la fiche App Store Connect. Une seule lettre de différence, et l'envoi est refusé.</li>
<li><strong>Un numéro de compilation déjà utilisé.</strong> Apple refuse deux versions avec le même numéro. L'incrémentation automatique d'EAS règle le problème une fois pour toutes.</li>
<li><strong>Une icône avec de la transparence.</strong> L'icône de l'App Store doit être un carré de 1024 × 1024 pixels sans couche alpha. Un PNG exporté avec un fond transparent provoque un refus à l'envoi.</li>
<li><strong>Une dépendance qui n'est pas compatible.</strong> Un module installé sans passer par <code>npx expo install</code> peut ne pas correspondre à votre version du SDK Expo. La commande <code>npx expo-doctor</code> repère ces écarts avant même de lancer la compilation.</li>
<li><strong>La double authentification d'Apple.</strong> Au premier lancement, EAS vous demande le code reçu sur vos appareils Apple. Pour automatiser ensuite les envois, créez une clé d'API App Store Connect : plus besoin de vous connecter à chaque fois.</li>
</ul>
<h2>Les mises à jour, ensuite</h2>
<p>Une fois l'appli publiée, le cycle devient très court. Pour une nouvelle version : augmentez le numéro de version, relancez <code>eas build</code> puis <code>eas submit</code>, et soumettez la nouvelle version depuis App Store Connect. Le numéro de compilation peut être incrémenté automatiquement par EAS (option <code>autoIncrement</code> dans <code>eas.json</code>), ce qui évite un refus d'envoi pour numéro déjà utilisé.</p>
<p>Pour les corrections qui ne touchent que le JavaScript, Expo propose aussi des mises à jour à distance (EAS Update), sans repasser par l'App Store. Elles sont pratiques pour corriger un texte ou un petit bug, mais ne remplacent pas une vraie version : tout ce qui change le comportement de l'appli de façon importante doit repasser par l'examen.</p>

<h2>Faut-il quand même acheter un Mac un jour ?</h2>
<p>Pas forcément. Pour une appli faite avec Expo, vous pouvez tenir des années sans Mac. Il devient utile si vous voulez écrire du code natif en Swift, déboguer finement des problèmes de performance, ou utiliser Xcode Cloud, le service d'Apple, qui demande un premier paramétrage dans Xcode.</p>
<p>Notre conseil : commencez sans. Publiez une première version, voyez si l'appli trouve son public, et investissez dans du matériel seulement si le projet le justifie. C'est exactement l'esprit d'un projet indépendant : dépenser l'argent là où il fait la différence.</p>
''',
    faq=[
        ("Peut-on publier une appli iPhone gratuitement ?", "Non. L'appli elle-même peut être gratuite pour vos utilisateurs, mais l'abonnement au programme Apple Developer est payant (99 USD par an) et obligatoire pour publier sur l'App Store."),
        ("Expo Go suffit-il pour publier ?", "Non. Expo Go sert à tester pendant le développement. Pour l'App Store, il faut une vraie version compilée et signée, faite avec EAS Build."),
        ("Combien de temps dure l'examen d'Apple ?", "Souvent moins de 48 heures pour une appli simple, mais cela varie selon les périodes. Prévoyez de la marge avant une date de sortie importante."),
        ("Peut-on faire une appli iPad avec la même méthode ?", "Oui. Il suffit d'activer la prise en charge de la tablette dans la configuration iOS du projet, puis de fournir des captures iPad sur App Store Connect."),
    ],
    sources=[
        ("Expo : envoyer une appli iOS sur l'App Store (EAS Submit)", "https://docs.expo.dev/submit/ios/"),
        ("Expo : créer une version iOS de production", "https://docs.expo.dev/tutorial/eas/ios-production-build/"),
        ("Apple : choix d'un abonnement développeur", "https://developer.apple.com/fr/support/compare-memberships/"),
        ("Apple : règles d'examen de l'App Store", "https://developer.apple.com/fr/app-store/review/guidelines/"),
    ],
)

EN = dict(
    slug='publish-iphone-app-without-mac',
    date='2026-12-28',
    cat='apps',
    title="How to publish an iPhone app without a Mac in 2026",
    desc="Build, sign and publish an iPhone app on the App Store without a Mac, using Expo, EAS Build, EAS Submit and App Store Connect. Steps, costs and pitfalls.",
    h1="How to publish an iPhone app without a Mac",
    lede="No Mac? That is no longer a blocker. With Expo and its cloud services, you can build, sign and ship an app to the App Store from a Windows PC, a Linux machine or even a Chromebook. Here is the full path, including what costs money and what wastes time.",
    retenir=[
        "You need an Apple Developer account (99 USD a year, shown in local currency at enrollment), but no Mac.",
        "EAS Build compiles and signs the app on Expo's servers; EAS Submit uploads it to App Store Connect.",
        "The iOS Simulator only runs on macOS: you test on a real iPhone, through TestFlight.",
        "The slow part is not technical: the store listing, screenshots, privacy details and Apple's review.",
    ],
    body='''
<p>For years the rule was simple: to publish on the App Store you needed Xcode, and Xcode only runs on macOS. That rule has not disappeared, it has moved. Compiling still happens on a Mac, but that Mac can belong to someone else, rented by the minute or provided by a service. That is exactly what Expo offers with EAS (Expo Application Services).</p>
<p>It is the method we use at JDJWeb for our iPhone apps, such as CVLibre and QR Code Panda. This guide covers the whole journey, from the first line of code to an app live on the App Store, and flags the steps where most people get stuck.</p>

<h2>What you actually need</h2>
<p>The list is shorter than you might think:</p>
<ul>
<li><strong>A computer running Windows, Linux or macOS</strong>, with Node.js installed. You use it to write code and run commands.</li>
<li><strong>A paid Apple Developer account.</strong> Apple lists it at 99 USD a year, converted to your local currency at enrollment. Without it, you cannot publish on the App Store.</li>
<li><strong>An Expo account</strong>, free to start.</li>
<li><strong>An iPhone</strong> for testing. People often forget this one, and it matters: more on that below.</li>
</ul>
<div class="attention"><p><strong>Before you pay Apple:</strong> enrollment can take a few days, especially if you enroll as a company (Apple then verifies the business with a D-U-N-S number). As an individual it is usually faster. Start this at the beginning of the project, not the day before launch.</p></div>

<h2>Why a Mac is no longer required</h2>
<p>An iPhone app has to be compiled with Apple's tools, then signed with a certificate tied to your developer account. Both steps need macOS. EAS Build does them for you on macOS machines hosted by Expo: you send your project and get back a signed <code>.ipa</code> file, ready for the App Store.</p>
<p>EAS Submit then uploads that file to App Store Connect, Apple's website for managing your apps. Expo's documentation is blunt about it: EAS Submit works on macOS, Linux and Windows, so you do not need a Mac to ship iOS builds.</p>
<p>There are other routes, such as renting a cloud Mac or using a CI service with macOS runners. For a React Native or Expo project, EAS is by far the simplest, because it also manages certificates for you.</p>

<h2>Step by step, from zero to the App Store</h2>
<ol class="etapes">
<li><strong>Create the Expo project.</strong> <code>npx create-expo-app</code> generates a ready-to-use project. You then build in JavaScript or TypeScript with React Native.</li>
<li><strong>Test while you build.</strong> The Expo Go app on your iPhone shows your project live when you scan the QR code from the development server. Handy at first, but limited once you add native code or modules it does not include.</li>
<li><strong>Install the EAS tool.</strong> <code>npm install -g eas-cli</code>, then <code>eas login</code> with your Expo account, and <code>eas build:configure</code> to create <code>eas.json</code>.</li>
<li><strong>Fill in the app's identity.</strong> In <code>app.json</code> (or <code>app.config.js</code>): name, icon, splash screen and above all the unique iOS identifier (<code>ios.bundleIdentifier</code>, for example <code>com.yourname.myapp</code>). It cannot change once the app is published.</li>
<li><strong>Run the build.</strong> <code>eas build --platform ios --profile production</code>. The first time, EAS asks you to sign in to your Apple account and offers to create the distribution certificate and provisioning profile itself. Say yes: that is what spares you from doing it on a Mac.</li>
<li><strong>Create the listing on App Store Connect.</strong> On appstoreconnect.apple.com, add a new app with the same identifier as your project.</li>
<li><strong>Upload the build.</strong> <code>eas submit --platform ios</code>, picking the build from step 5. You can also chain everything with <code>eas build --platform ios --auto-submit</code>.</li>
<li><strong>Test in TestFlight, then submit.</strong> The build shows up in TestFlight once Apple has processed it. Test it on your iPhone, complete the listing, then click "Add for Review".</li>
</ol>
<div class="astuce"><p><strong>Tip:</strong> auto-submit puts the build into TestFlight, but does not submit it for App Review. That is by design: you stay in control of the release date.</p></div>

<h2>Testing without a simulator</h2>
<p>This is the real limit of the method. The iOS Simulator is a macOS app: without a Mac, you do not have it. So you test on a real device, in one of two ways:</p>
<ul>
<li><strong>TestFlight</strong>, Apple's official testing tool. Install the TestFlight app on your iPhone and every new build appears there. You can also invite external testers after a quick review by Apple.</li>
<li><strong>A development build</strong> (EAS "development" profile), installed directly on iPhones registered in your account. Faster to iterate with, slightly more technical to set up.</li>
</ul>
<p>In practice, testing on a real phone is even an advantage: you see real performance, real button sizes under your thumb and real keyboard behavior. Things a simulator often hides.</p>

<h2>What it really costs</h2>
<div class="tw"><table>
<tr><th>Item</th><th>Cost</th><th>Note</th></tr>
<tr><td>Apple Developer Program</td><td>99 USD a year</td><td>Converted to local currency at enrollment. Required to publish.</td></tr>
<tr><td>Expo (free plan)</td><td>0</td><td>A limited number of iOS builds per month and a shared queue.</td></tr>
<tr><td>Expo (paid plans)</td><td>Varies</td><td>More builds, priority in the queue, faster machines.</td></tr>
<tr><td>A test iPhone</td><td>The one you own</td><td>A recent model is enough to test the essentials.</td></tr>
</table></div>
<p>For a first app, Expo's free plan is plenty: you will not ship a production build every day. The only unavoidable cost is Apple's membership.</p>

<h2>The App Store listing: where beginners lose days</h2>
<p>The technical part takes an afternoon. The listing needs preparation. App Store Connect requires, among other things:</p>
<ul>
<li><strong>Screenshots</strong> in the sizes required for iPhone, and for iPad if your app supports it. Without a Mac, the easiest way is to take screenshots on your own iPhone and resize them.</li>
<li><strong>A privacy policy URL</strong> that is publicly reachable. A simple page on your website works, as long as it describes what the app really does.</li>
<li><strong>Privacy "nutrition labels"</strong> (App Privacy section): what data the app collects and why. If you add ads or analytics, third-party SDKs count too.</li>
<li><strong>An age rating</strong>, through a questionnaire.</li>
<li><strong>The encryption question</strong> (export compliance). Most apps that only use standard HTTPS can claim the exemption; with Expo you can set it once in the iOS config (<code>ITSAppUsesNonExemptEncryption</code>).</li>
</ul>

<h2>Passing App Review the first time</h2>
<p>Every version is checked by Apple's review team before release. The most common rejections for a first app are rarely technical. They usually come from:</p>
<ul>
<li>an app that is <strong>too thin</strong>, basically a website wrapped in an app;</li>
<li><strong>broken links</strong> or a blank screen when the network is off;</li>
<li>a <strong>mandatory sign-in</strong> with no demo account given to the reviewer;</li>
<li><strong>misleading metadata</strong>: screenshots that do not show the real app, off-topic keywords;</li>
<li><strong>payments for digital content</strong> that do not go through Apple's in-app purchase.</li>
</ul>
<p>Take the time to fill in the "Notes for Review" box: explain in two sentences what the app does and how to test its main feature. A reviewer who understands quickly approves quickly.</p>
<div class="astuce"><p><strong>If the app is rejected:</strong> no drama. Apple's message cites the guideline involved. Fix it, reply in the Resolution Center and resubmit. You only need a new build if the code has to change.</p></div>

<h2>The most common build errors</h2>
<p>When an EAS build fails, the detailed log is available on the build's page at expo.dev. In the vast majority of cases, the cause is one of these:</p>
<ul>
<li><strong>A mismatched identifier.</strong> The project's <code>bundleIdentifier</code> must be exactly the one on the App Store Connect listing. One letter off and the upload is rejected.</li>
<li><strong>A build number already used.</strong> Apple refuses two builds with the same number. EAS auto-increment solves this once and for all.</li>
<li><strong>An icon with transparency.</strong> The App Store icon must be a 1024 × 1024 pixel square with no alpha channel. A PNG exported with a transparent background gets rejected at upload.</li>
<li><strong>An incompatible dependency.</strong> A module installed without <code>npx expo install</code> may not match your Expo SDK version. <code>npx expo-doctor</code> catches these mismatches before you even start a build.</li>
<li><strong>Apple's two-factor authentication.</strong> On the first run, EAS asks for the code sent to your Apple devices. To automate uploads afterwards, create an App Store Connect API key: no more signing in every time.</li>
</ul>
<p>Most of these problems happen once. After the first successful build, the whole chain usually runs without a hitch for months.</p>
<h2>Updates afterwards</h2>
<p>Once the app is live, the cycle gets very short. For a new version: bump the version number, run <code>eas build</code> then <code>eas submit</code>, and submit the new version in App Store Connect. EAS can increment the build number automatically (<code>autoIncrement</code> in <code>eas.json</code>), which avoids upload errors for a number already used.</p>
<p>For fixes that only touch JavaScript, Expo also offers over-the-air updates (EAS Update), without going back through the App Store. They are handy for fixing a label or a small bug, but they do not replace a real release: anything that significantly changes how the app behaves should go through review again.</p>

<h2>Should you buy a Mac someday?</h2>
<p>Not necessarily. For an Expo app, you can go for years without one. A Mac becomes useful if you want to write native Swift code, dig into performance issues, or use Xcode Cloud, Apple's own service, which needs an initial setup in Xcode.</p>
<p>Our advice: start without one. Ship a first version, see whether the app finds an audience, and only invest in hardware if the project justifies it. That is the spirit of an independent project: spend money where it makes a difference.</p>
''',
    faq=[
        ("Can I publish an iPhone app for free?", "No. The app itself can be free for your users, but the Apple Developer Program membership is paid (99 USD a year) and required to publish on the App Store."),
        ("Is Expo Go enough to publish?", "No. Expo Go is for testing during development. The App Store needs a real compiled and signed build, made with EAS Build."),
        ("How long does App Review take?", "Often under 48 hours for a simple app, but it varies. Leave some margin before an important launch date."),
        ("Can I make an iPad app the same way?", "Yes. Enable tablet support in the project's iOS config, then provide iPad screenshots in App Store Connect."),
    ],
    sources=[
        ("Expo: submit to the Apple App Store (EAS Submit)", "https://docs.expo.dev/submit/ios/"),
        ("Expo: create a production build for iOS", "https://docs.expo.dev/tutorial/eas/ios-production-build/"),
        ("Apple: choosing a membership", "https://developer.apple.com/support/compare-memberships/"),
        ("Apple: App Store Review Guidelines", "https://developer.apple.com/app-store/review/guidelines/"),
    ],
)
