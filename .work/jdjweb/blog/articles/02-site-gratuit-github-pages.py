# -*- coding: utf-8 -*-
FR = dict(
    slug='heberger-site-gratuit-github-pages-cloudflare',
    date='2026-12-27',
    cat='web',
    title="Héberger un site gratuitement : GitHub Pages et un domaine Cloudflare",
    desc="Mettre un site en ligne gratuitement avec GitHub Pages, le relier à un nom de domaine acheté chez Cloudflare, activer le HTTPS et éviter les pièges du DNS.",
    h1="Héberger un site gratuitement avec GitHub Pages et un domaine Cloudflare",
    lede="Un site rapide, en HTTPS, avec votre propre nom de domaine, pour le seul prix du domaine : c'est possible avec GitHub Pages et Cloudflare. Voici comment tout brancher proprement, ce que ces services autorisent vraiment, et les erreurs de DNS qui font perdre une soirée.",
    retenir=[
        "GitHub Pages héberge gratuitement des sites statiques (HTML, CSS, JavaScript), jusqu'à 1 Go publié.",
        "Cloudflare vend les domaines à prix coûtant, sans marge à l'achat ni au renouvellement.",
        "Domaine nu : 4 enregistrements A vers GitHub ; sous-domaine www : un CNAME vers votre-compte.github.io.",
        "Laissez Cloudflare en « DNS only » (nuage gris) au moins le temps que GitHub délivre le certificat HTTPS.",
    ],
    body='''
<p>Payer un hébergement chaque mois pour un site de quelques pages, c'est souvent de l'argent jeté. Pour un site vitrine, un blog, une documentation ou un petit outil qui tourne dans le navigateur, un hébergement statique gratuit fait parfaitement l'affaire. GitHub Pages est l'un des plus solides, et il se marie très bien avec un nom de domaine acheté chez Cloudflare.</p>
<p>Tous les sites de JDJWeb, y compris celui que vous lisez, sont servis de cette façon. Ce guide reprend la configuration complète, avec les réglages exacts et les limites à connaître avant de vous lancer.</p>

<h2>GitHub Pages en deux mots</h2>
<p>GitHub Pages publie le contenu d'un dépôt GitHub sous forme de site web. Vous poussez vos fichiers, GitHub les sert sur son réseau, avec un certificat HTTPS gratuit. Il existe deux types de sites :</p>
<ul>
<li><strong>Le site de compte</strong>, dans un dépôt nommé <code>votre-compte.github.io</code>, servi à l'adresse du même nom. Un seul par compte.</li>
<li><strong>Les sites de projet</strong>, un par dépôt, servis à l'adresse <code>votre-compte.github.io/nom-du-depot</code>. Chacun peut recevoir son propre nom de domaine.</li>
</ul>
<p>C'est ce second type qui permet de lancer plusieurs sites indépendants depuis un seul compte gratuit, chacun avec son domaine.</p>

<h2>Ce que GitHub Pages permet, et ce qu'il interdit</h2>
<p>Avant de bâtir un projet dessus, lisez les limites officielles. Elles sont généreuses, mais réelles :</p>
<div class="tw"><table>
<tr><th>Limite</th><th>Valeur</th><th>Type</th></tr>
<tr><td>Taille du site publié</td><td>1 Go</td><td>Stricte</td></tr>
<tr><td>Taille du dépôt source</td><td>1 Go</td><td>Recommandée</td></tr>
<tr><td>Bande passante</td><td>100 Go par mois</td><td>Souple</td></tr>
<tr><td>Compilations</td><td>10 par heure</td><td>Souple, sauf publication par GitHub Actions</td></tr>
<tr><td>Durée d'un déploiement</td><td>10 minutes</td><td>Stricte</td></tr>
</table></div>
<p>Surtout, GitHub précise que Pages n'est pas fait pour servir d'hébergement gratuit à une boutique en ligne, à un service logiciel payant (SaaS) ou à un site dont le but principal est de faciliter des transactions commerciales. Un site de contenu qui affiche de la publicité ou des liens d'affiliation reste une zone à apprécier au cas par cas ; un site qui encaisse des paiements devrait plutôt passer par un hébergement adapté. Et, bien sûr, aucune page ne doit servir à faire transiter des mots de passe ou des numéros de carte.</p>
<div class="attention"><p><strong>Statique veut dire statique.</strong> GitHub Pages ne fait tourner aucun code serveur : pas de PHP, pas de base de données. Pour un formulaire, un compte utilisateur ou un compteur, il faut un service à côté (une base comme Supabase, une fonction Cloudflare Workers, un outil de formulaire). C'est une architecture très efficace, mais elle se prévoit dès le départ.</p></div>

<h2>Pourquoi acheter le domaine chez Cloudflare</h2>
<p>Cloudflare Registrar vend les noms de domaine à prix coûtant : vous payez ce que facturent le registre (l'organisme qui gère l'extension, comme <code>.com</code> ou <code>.fr</code>) et l'ICANN, sans marge ajoutée, à l'achat comme au renouvellement. Le masquage des coordonnées dans le WHOIS est inclus, de même que le DNS, le HTTPS et le DNSSEC.</p>
<p>Deux points à connaître avant d'acheter :</p>
<ul>
<li><strong>Le DNS reste chez Cloudflare.</strong> Un domaine enregistré chez Cloudflare utilise obligatoirement leurs serveurs de noms. Ce n'est pas gênant, leur DNS est excellent, mais vous ne pourrez pas pointer le domaine vers les serveurs de noms d'un autre fournisseur sans transférer le domaine.</li>
<li><strong>Toutes les extensions ne sont pas disponibles.</strong> Les plus courantes le sont ; pour certaines extensions nationales, il faudra passer par un autre registraire.</li>
</ul>
<p>Le bonus appréciable : le routage des e-mails de Cloudflare permet de créer gratuitement des adresses comme <code>contact@votredomaine.com</code> qui renvoient vers votre boîte habituelle.</p>

<h2>La mise en place, étape par étape</h2>
<ol class="etapes">
<li><strong>Créer le dépôt et publier.</strong> Dans les réglages du dépôt, section Pages, choisissez la source : une branche (par exemple <code>main</code>, dossier racine ou <code>/docs</code>) ou un workflow GitHub Actions. Votre site apparaît à l'adresse en <code>github.io</code> après quelques secondes.</li>
<li><strong>Vérifier votre domaine sur GitHub.</strong> Dans les réglages de votre compte (Pages), ajoutez le domaine à vérifier. GitHub vous donne un enregistrement TXT à créer chez Cloudflare. Cette étape empêche quelqu'un d'autre de rattacher votre domaine à son propre site si votre configuration change un jour.</li>
<li><strong>Créer les enregistrements DNS chez Cloudflare.</strong> Pour le domaine nu (<code>votredomaine.com</code>), quatre enregistrements A vers les adresses de GitHub Pages : <code>185.199.108.153</code>, <code>185.199.109.153</code>, <code>185.199.110.153</code> et <code>185.199.111.153</code>. Pour <code>www</code>, un enregistrement CNAME vers <code>votre-compte.github.io</code> (sans le nom du dépôt).</li>
<li><strong>Indiquer le domaine dans le dépôt.</strong> Dans Settings &gt; Pages &gt; Custom domain, saisissez le domaine. Si vous publiez depuis une branche, GitHub crée un fichier <code>CNAME</code> dans le dépôt ; avec GitHub Actions, c'est le réglage qui compte.</li>
<li><strong>Attendre le certificat, puis forcer le HTTPS.</strong> GitHub délivre un certificat gratuit quand il voit que le DNS pointe bien vers lui. Une fois la case « Enforce HTTPS » disponible, cochez-la.</li>
</ol>

<h2>Le piège du nuage orange</h2>
<p>Dans Cloudflare, chaque enregistrement DNS a une icône de nuage. Orange, le trafic passe par le proxy de Cloudflare ; gris (« DNS only »), Cloudflare se contente de répondre à la question « où est ce site ? ».</p>
<p>Avec GitHub Pages, le nuage orange provoque deux soucis classiques. D'abord, GitHub ne voit pas que le domaine pointe vers lui, et ne délivre pas le certificat. Ensuite, des redirections en boucle peuvent apparaître si le réglage SSL de Cloudflare n'est pas cohérent avec le HTTPS de GitHub.</p>
<div class="astuce"><p><strong>Notre réglage :</strong> nuage gris sur les enregistrements A et CNAME qui pointent vers GitHub. Le site profite déjà du réseau de diffusion de GitHub. Si vous tenez au proxy de Cloudflare plus tard, activez-le seulement une fois le certificat GitHub en place, et réglez le chiffrement SSL/TLS de Cloudflare sur « Full (strict) ».</p></div>

<h2>Plusieurs sites, un seul compte</h2>
<p>Chaque dépôt de projet peut avoir son propre domaine personnalisé. Concrètement, vous pouvez avoir <code>monblog.com</code> dans un dépôt, <code>monoutil.fr</code> dans un autre, et votre site de compte sur un troisième domaine. Chaque domaine a ses propres enregistrements DNS, tous pointés vers les mêmes adresses GitHub : c'est le fichier <code>CNAME</code> (ou le réglage Pages) de chaque dépôt qui dit à GitHub quel site servir.</p>
<p>Une particularité utile : quand un site de projet reçoit un domaine personnalisé, l'ancienne adresse en <code>github.io/nom-du-depot</code> redirige automatiquement vers le nouveau domaine. Les liens déjà partagés continuent donc de fonctionner.</p>

<h2>Rendre le site vraiment bon</h2>
<p>Un hébergement gratuit ne dispense pas des bases. Quelques points que nous appliquons sur tous nos sites :</p>
<ul>
<li><strong>Une page 404 personnalisée</strong> : un fichier <code>404.html</code> à la racine est servi pour toutes les adresses introuvables. Mettez-y un lien vers l'accueil et vos pages principales.</li>
<li><strong>Un sitemap et un robots.txt</strong> à la racine, pour aider les moteurs de recherche à découvrir toutes les pages.</li>
<li><strong>Des adresses propres</strong> : un dossier par page avec un <code>index.html</code> dedans donne des adresses comme <code>/guide/</code> plutôt que <code>/guide.html</code>.</li>
<li><strong>Des images légères</strong> : au format WebP ou JPEG bien compressé. La limite de 1 Go arrive vite avec des photos non optimisées.</li>
<li><strong>Un fichier <code>.nojekyll</code></strong> si vous publiez des fichiers générés par vos soins : sans lui, GitHub passe le contenu dans Jekyll, qui ignore par exemple les dossiers commençant par un tiret bas.</li>
</ul>

<h2>Publier automatiquement avec GitHub Actions</h2>
<p>Si votre site est généré par un script ou un outil (Astro, Eleventy, Hugo, un simple script Python), le plus propre est de laisser GitHub le construire à chaque modification. Dans les réglages Pages, choisissez « GitHub Actions » comme source, puis ajoutez un fichier de workflow dans <code>.github/workflows/</code>.</p>
<p>Le principe tient en trois actions officielles : <code>actions/configure-pages</code> prépare la publication, <code>actions/upload-pages-artifact</code> envoie le dossier construit, et <code>actions/deploy-pages</code> le met en ligne. Entre les deux, vos propres commandes de construction.</p>
<pre><code>on:
  push:
    branches: [main]
permissions:
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
      - run: python3 build.py
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
      - uses: actions/deploy-pages@v4</code></pre>
<p>Deux avantages concrets : la limite souple de 10 compilations par heure ne s'applique pas aux publications faites par un workflow, et vous pouvez programmer une reconstruction régulière (par exemple toutes les heures avec un déclencheur <code>schedule</code>) pour un site qui affiche du contenu frais. Vérifiez simplement les versions des actions dans la documentation de GitHub au moment où vous l'écrivez.</p>

<h2>Ce que coûte vraiment un site comme celui-ci</h2>
<div class="tw"><table>
<tr><th>Poste</th><th>Coût annuel</th><th>Avec quoi</th></tr>
<tr><td>Hébergement</td><td>0 €</td><td>GitHub Pages (dépôt public)</td></tr>
<tr><td>Certificat HTTPS</td><td>0 €</td><td>Délivré automatiquement par GitHub</td></tr>
<tr><td>Nom de domaine</td><td>Prix du registre</td><td>Cloudflare Registrar, sans marge</td></tr>
<tr><td>Adresse e-mail sur le domaine</td><td>0 €</td><td>Routage des e-mails Cloudflare (réception et renvoi)</td></tr>
<tr><td>DNS et DNSSEC</td><td>0 €</td><td>Inclus chez Cloudflare</td></tr>
</table></div>
<p>Le routage des e-mails de Cloudflare ne fait que recevoir et renvoyer les messages vers votre boîte existante. Pour répondre depuis l'adresse de votre domaine, il faut un service d'envoi en plus, souvent gratuit pour de petits volumes.</p>
<h2>Quand faut-il passer à autre chose ?</h2>
<p>GitHub Pages devient limité quand vous avez besoin de code côté serveur à chaque requête, de règles de redirection fines (GitHub ne gère pas les vraies redirections 301 entre domaines : il faut ruser avec des pages de renvoi), d'en-têtes HTTP personnalisés, ou d'un trafic très élevé et régulier. Dans ces cas, des services comme Cloudflare Pages, Netlify ou un serveur classique prennent le relais.</p>
<p>Il existe aussi une voie intermédiaire, que nous utilisons beaucoup : garder les pages sur GitHub Pages et déplacer seulement les parties dynamiques. Une petite fonction serverless gère un formulaire ou un compte, une base de données hébergée garde ce qui doit l'être, et les pages statiques restent gratuites, rapides et presque impossibles à casser. Vous ne payez et n'entretenez que le petit morceau qui a vraiment besoin d'un serveur.</p>
<p>Mais pour la grande majorité des sites de contenu et des petits outils, c'est une base solide, rapide et gratuite. Le seul coût, c'est le domaine : une dizaine d'euros par an pour une extension courante, selon le registre.</p>
''',
    faq=[
        ("GitHub Pages est-il vraiment gratuit ?", "Oui, pour les dépôts publics avec un compte gratuit. Pour publier depuis un dépôt privé, il faut une offre payante de GitHub."),
        ("Combien de temps pour que le domaine fonctionne ?", "Souvent quelques minutes chez Cloudflare, qui propage vite. Le certificat HTTPS de GitHub peut demander un peu plus de temps après que le DNS est correct."),
        ("Peut-on mettre de la publicité sur un site GitHub Pages ?", "Un site de contenu avec de la publicité n'est pas interdit en soi, mais GitHub exclut l'usage de Pages comme hébergement d'une boutique ou d'un service commercial. Lisez les conditions et restez dans l'esprit : un site de contenu, pas une plateforme de vente."),
        ("Faut-il activer le proxy Cloudflare ?", "Ce n'est pas nécessaire. Laissez les enregistrements en « DNS only » le temps que GitHub délivre le certificat ; activez le proxy seulement si vous en avez un vrai besoin, avec le mode SSL « Full (strict) »."),
    ],
    sources=[
        ("GitHub : limites de GitHub Pages", "https://docs.github.com/fr/pages/getting-started-with-github-pages/github-pages-limits"),
        ("GitHub : gérer un domaine personnalisé", "https://docs.github.com/fr/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site"),
        ("GitHub : vérifier un domaine personnalisé", "https://docs.github.com/fr/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages"),
        ("Cloudflare Registrar", "https://developers.cloudflare.com/registrar/"),
    ],
)

EN = dict(
    slug='free-website-hosting-github-pages-cloudflare',
    date='2026-12-27',
    cat='web',
    title="Free website hosting with GitHub Pages and a Cloudflare domain",
    desc="Host a website for free on GitHub Pages, connect a domain bought from Cloudflare, enable HTTPS and avoid the DNS mistakes that waste an evening.",
    h1="Free website hosting with GitHub Pages and a Cloudflare domain",
    lede="A fast website, served over HTTPS on your own domain, for the price of the domain alone: GitHub Pages and Cloudflare make it possible. Here is how to wire everything up properly, what these services really allow, and the DNS mistakes that cost an evening.",
    retenir=[
        "GitHub Pages hosts static sites (HTML, CSS, JavaScript) for free, up to 1 GB published.",
        "Cloudflare sells domains at cost, with no markup on registration or renewal.",
        "Apex domain: 4 A records pointing to GitHub; www subdomain: a CNAME to your-account.github.io.",
        "Keep Cloudflare on \"DNS only\" (grey cloud), at least until GitHub has issued the HTTPS certificate.",
    ],
    body='''
<p>Paying for hosting every month for a site with a handful of pages is often money down the drain. For a landing page, a blog, documentation or a small tool that runs in the browser, free static hosting does the job perfectly. GitHub Pages is one of the most reliable options, and it pairs very well with a domain bought from Cloudflare.</p>
<p>Every JDJWeb site, including the one you are reading, is served this way. This guide walks through the full setup, with the exact settings and the limits you should know before you start.</p>

<h2>GitHub Pages in a nutshell</h2>
<p>GitHub Pages publishes the contents of a GitHub repository as a website. You push your files, GitHub serves them on its network with a free HTTPS certificate. There are two kinds of sites:</p>
<ul>
<li><strong>The user site</strong>, in a repository named <code>your-account.github.io</code>, served at the same address. One per account.</li>
<li><strong>Project sites</strong>, one per repository, served at <code>your-account.github.io/repo-name</code>. Each one can get its own custom domain.</li>
</ul>
<p>The second kind is what lets you run several independent sites from a single free account, each on its own domain.</p>

<h2>What GitHub Pages allows, and what it does not</h2>
<p>Before you build a project on it, read the official limits. They are generous, but real:</p>
<div class="tw"><table>
<tr><th>Limit</th><th>Value</th><th>Type</th></tr>
<tr><td>Published site size</td><td>1 GB</td><td>Hard</td></tr>
<tr><td>Source repository size</td><td>1 GB</td><td>Recommended</td></tr>
<tr><td>Bandwidth</td><td>100 GB per month</td><td>Soft</td></tr>
<tr><td>Builds</td><td>10 per hour</td><td>Soft, except when publishing with GitHub Actions</td></tr>
<tr><td>Deployment duration</td><td>10 minutes</td><td>Hard</td></tr>
</table></div>
<p>Above all, GitHub states that Pages is not meant to be free hosting for an online store, a paid software service (SaaS) or a site whose main purpose is facilitating commercial transactions. A content site showing ads or affiliate links sits in a grey area to judge case by case; a site that takes payments should rather use proper hosting. And of course, no page should be used to pass passwords or card numbers.</p>
<div class="attention"><p><strong>Static means static.</strong> GitHub Pages runs no server code: no PHP, no database. For a form, user accounts or a counter, you need a service on the side (a database like Supabase, a Cloudflare Workers function, a form tool). It is a very efficient architecture, but it has to be planned from day one.</p></div>

<h2>Why buy the domain from Cloudflare</h2>
<p>Cloudflare Registrar sells domains at cost: you pay what the registry (the organization running the extension, such as <code>.com</code>) and ICANN charge, with no markup, on registration and on renewal. WHOIS privacy is included, along with DNS, HTTPS and DNSSEC.</p>
<p>Two things to know before buying:</p>
<ul>
<li><strong>DNS stays at Cloudflare.</strong> A domain registered with Cloudflare must use their nameservers. That is not a problem, their DNS is excellent, but you cannot point the domain to another provider's nameservers without transferring it out.</li>
<li><strong>Not every extension is available.</strong> The common ones are; for some country extensions, you will need another registrar.</li>
</ul>
<p>A nice bonus: Cloudflare Email Routing lets you create addresses such as <code>contact@yourdomain.com</code> for free, forwarded to your usual inbox.</p>

<h2>The setup, step by step</h2>
<ol class="etapes">
<li><strong>Create the repository and publish.</strong> In the repository settings, Pages section, pick the source: a branch (for example <code>main</code>, root or <code>/docs</code> folder) or a GitHub Actions workflow. Your site appears on its <code>github.io</code> address within seconds.</li>
<li><strong>Verify your domain on GitHub.</strong> In your account settings (Pages), add the domain to verify. GitHub gives you a TXT record to create at Cloudflare. This step stops anyone else from attaching your domain to their own site if your setup changes one day.</li>
<li><strong>Create the DNS records at Cloudflare.</strong> For the apex domain (<code>yourdomain.com</code>), four A records pointing to GitHub Pages: <code>185.199.108.153</code>, <code>185.199.109.153</code>, <code>185.199.110.153</code> and <code>185.199.111.153</code>. For <code>www</code>, a CNAME record pointing to <code>your-account.github.io</code> (without the repository name).</li>
<li><strong>Set the domain in the repository.</strong> Under Settings &gt; Pages &gt; Custom domain, enter the domain. When publishing from a branch, GitHub creates a <code>CNAME</code> file in the repository; with GitHub Actions, the setting is what counts.</li>
<li><strong>Wait for the certificate, then enforce HTTPS.</strong> GitHub issues a free certificate once it sees the DNS pointing at it. When the "Enforce HTTPS" box becomes available, tick it.</li>
</ol>

<h2>The orange cloud trap</h2>
<p>In Cloudflare, every DNS record has a cloud icon. Orange means traffic goes through Cloudflare's proxy; grey ("DNS only") means Cloudflare simply answers the question "where is this site?".</p>
<p>With GitHub Pages, the orange cloud causes two classic problems. First, GitHub does not see the domain pointing at it, so it does not issue the certificate. Second, redirect loops can appear if Cloudflare's SSL setting does not match GitHub's HTTPS.</p>
<div class="astuce"><p><strong>Our setting:</strong> grey cloud on the A and CNAME records that point to GitHub. The site already benefits from GitHub's delivery network. If you want Cloudflare's proxy later, only turn it on once GitHub's certificate is in place, and set Cloudflare's SSL/TLS encryption to "Full (strict)".</p></div>

<h2>Several sites, one account</h2>
<p>Each project repository can have its own custom domain. In practice, you can have <code>myblog.com</code> in one repository, <code>mytool.io</code> in another, and your user site on a third domain. Each domain has its own DNS records, all pointing to the same GitHub addresses: the <code>CNAME</code> file (or Pages setting) of each repository tells GitHub which site to serve.</p>
<p>A useful detail: when a project site gets a custom domain, the old <code>github.io/repo-name</code> address automatically redirects to the new domain. Links you already shared keep working.</p>

<h2>Making the site genuinely good</h2>
<p>Free hosting does not excuse skipping the basics. A few things we apply on all our sites:</p>
<ul>
<li><strong>A custom 404 page</strong>: a <code>404.html</code> file at the root is served for every address not found. Put a link to the homepage and your main pages there.</li>
<li><strong>A sitemap and a robots.txt</strong> at the root, to help search engines discover every page.</li>
<li><strong>Clean URLs</strong>: one folder per page with an <code>index.html</code> inside gives addresses like <code>/guide/</code> instead of <code>/guide.html</code>.</li>
<li><strong>Lightweight images</strong>: WebP or well-compressed JPEG. The 1 GB limit arrives fast with unoptimized photos.</li>
<li><strong>A <code>.nojekyll</code> file</strong> if you publish files you generate yourself: without it, GitHub runs the content through Jekyll, which for instance ignores folders starting with an underscore.</li>
</ul>

<h2>Publishing automatically with GitHub Actions</h2>
<p>If your site is generated by a script or a tool (Astro, Eleventy, Hugo, a plain Python script), the cleanest approach is to let GitHub build it on every change. In the Pages settings, choose "GitHub Actions" as the source, then add a workflow file under <code>.github/workflows/</code>.</p>
<p>The idea fits in three official actions: <code>actions/configure-pages</code> prepares the deployment, <code>actions/upload-pages-artifact</code> uploads the built folder, and <code>actions/deploy-pages</code> puts it live. In between, your own build commands.</p>
<pre><code>on:
  push:
    branches: [main]
permissions:
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
      - run: python3 build.py
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
      - uses: actions/deploy-pages@v4</code></pre>
<p>Two concrete benefits: the soft limit of 10 builds per hour does not apply to deployments made by a workflow, and you can schedule a regular rebuild (for example hourly with a <code>schedule</code> trigger) for a site that shows fresh content. Just check the current action versions in GitHub's documentation when you write yours.</p>

<h2>What a site like this really costs</h2>
<div class="tw"><table>
<tr><th>Item</th><th>Yearly cost</th><th>With</th></tr>
<tr><td>Hosting</td><td>0</td><td>GitHub Pages (public repository)</td></tr>
<tr><td>HTTPS certificate</td><td>0</td><td>Issued automatically by GitHub</td></tr>
<tr><td>Domain name</td><td>Registry price</td><td>Cloudflare Registrar, no markup</td></tr>
<tr><td>Email address on the domain</td><td>0</td><td>Cloudflare Email Routing (receive and forward)</td></tr>
<tr><td>DNS and DNSSEC</td><td>0</td><td>Included at Cloudflare</td></tr>
</table></div>
<p>Cloudflare Email Routing only receives messages and forwards them to your existing inbox. To reply from your domain address, you need a sending service on top, often free for small volumes.</p>
<h2>A quick checklist before you share the link</h2>
<ul>
<li>Both <code>yourdomain.com</code> and <code>www.yourdomain.com</code> load, and one redirects to the other.</li>
<li>The padlock shows in the browser and "Enforce HTTPS" is ticked.</li>
<li>Your 404 page appears for a made-up address.</li>
<li>The sitemap opens at <code>/sitemap.xml</code> and is listed in <code>robots.txt</code>.</li>
<li>Every page has a unique title and description, and a share image for social networks.</li>
</ul>
<h2>When should you move on?</h2>
<p>GitHub Pages gets limiting when you need server-side code on every request, fine-grained redirect rules (GitHub does not do real 301 redirects between domains: you have to work around it with forwarding pages), custom HTTP headers, or very high and steady traffic. In those cases, services such as Cloudflare Pages, Netlify or a classic server take over.</p>
<p>There is also a middle path that we use a lot: keep the pages on GitHub Pages, and move only the dynamic parts elsewhere. A small serverless function handles a form or an account, a hosted database stores what needs storing, and the static pages stay free, fast and nearly impossible to break. You only pay for, and maintain, the small piece that really needs a server.</p>
<p>But for the vast majority of content sites and small tools, it is a solid, fast and free foundation. The only cost is the domain: around ten dollars a year for a common extension, depending on the registry.</p>
''',
    faq=[
        ("Is GitHub Pages really free?", "Yes, for public repositories on a free account. Publishing from a private repository requires a paid GitHub plan."),
        ("How long until the domain works?", "Often a few minutes at Cloudflare, which propagates quickly. GitHub's HTTPS certificate can take a little longer once the DNS is correct."),
        ("Can I run ads on a GitHub Pages site?", "A content site with ads is not banned as such, but GitHub excludes using Pages to host a store or a commercial service. Read the terms and stay in the spirit: a content site, not a sales platform."),
        ("Should I turn on Cloudflare's proxy?", "It is not necessary. Keep the records on \"DNS only\" until GitHub issues the certificate; only enable the proxy if you really need it, with SSL mode \"Full (strict)\"."),
    ],
    sources=[
        ("GitHub: GitHub Pages limits", "https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits"),
        ("GitHub: managing a custom domain", "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site"),
        ("GitHub: verifying your custom domain", "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages"),
        ("Cloudflare Registrar", "https://developers.cloudflare.com/registrar/"),
    ],
)
