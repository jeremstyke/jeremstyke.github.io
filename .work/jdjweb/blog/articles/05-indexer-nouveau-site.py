# -*- coding: utf-8 -*-
FR = dict(
    slug='indexer-nouveau-site-google-bing',
    date='2026-12-24',
    cat='seo',
    title="Faire indexer un nouveau site sur Google et Bing : la méthode qui marche",
    desc="Faire indexer un nouveau site : Search Console (propriété Domaine), sitemap et index de sitemaps, inspection d'URL, Bing Webmaster Tools et IndexNow, sans pièges.",
    h1="Faire indexer un nouveau site sur Google et Bing",
    lede="Un site tout neuf n'existe pas pour Google tant que Google ne l'a pas trouvé, exploré et jugé utile. On ne peut pas forcer cette décision, mais on peut lui faciliter énormément le travail. Voici la marche à suivre, dans l'ordre, avec les messages de la Search Console qui inquiètent à tort, et ceux qui doivent vraiment alerter.",
    retenir=[
        "Créez une propriété « Domaine » dans la Search Console : elle couvre toutes les adresses du site (http, https, www, sous-domaines).",
        "Envoyez un sitemap, ou un index de sitemaps pour plusieurs sections ; dans une propriété Domaine, saisissez son adresse complète.",
        "IndexNow accélère Bing (et quelques autres moteurs), mais Google ne l'utilise pas.",
        "Une page « explorée, actuellement non indexée » n'est pas une erreur technique : c'est souvent un signal de contenu jugé trop faible.",
    ],
    body='''
<p>Il y a une différence entre être en ligne et être trouvable. Votre site peut fonctionner parfaitement et rester invisible dans les résultats pendant des semaines, simplement parce que les moteurs ne savent pas encore qu'il existe, ou ne voient pas encore de raison de le montrer.</p>
<p>Nous avons lancé de nombreux sites ces derniers mois, et la méthode qui suit est celle que nous appliquons à chaque fois. Elle ne promet pas une place en première page : personne ne peut honnêtement le promettre. Elle garantit en revanche que rien de technique ne bloque votre site.</p>

<h2>Comment Google découvre une page</h2>
<p>Le cheminement se fait en trois temps :</p>
<ol class="etapes">
<li><strong>La découverte</strong> : Google apprend qu'une adresse existe, par un lien depuis une autre page, par un sitemap, ou par une demande dans la Search Console.</li>
<li><strong>L'exploration</strong> : son robot, Googlebot, télécharge la page, puis l'affiche comme un navigateur pour lire le contenu, y compris celui ajouté par JavaScript.</li>
<li><strong>L'indexation</strong> : Google décide de garder la page dans son index, et donc de pouvoir la montrer dans les résultats. Cette étape n'est jamais garantie.</li>
</ol>
<p>Tout ce qui suit sert à rendre les deux premières étapes rapides et sans accroc, pour que la troisième ne dépende plus que de la qualité de vos pages.</p>

<h2>Étape 1 : la Search Console, en propriété « Domaine »</h2>
<p>La Search Console de Google est gratuite et indispensable. Au moment d'ajouter votre site, elle propose deux types de propriétés :</p>
<div class="tw"><table>
<tr><th></th><th>Propriété Domaine</th><th>Propriété Préfixe d'URL</th></tr>
<tr><td>Ce qu'elle couvre</td><td>Tout le domaine : http et https, avec ou sans www, tous les sous-domaines</td><td>Une seule adresse de départ exacte (par exemple https://www.site.fr/)</td></tr>
<tr><td>Validation</td><td>Un enregistrement TXT dans le DNS</td><td>Fichier HTML, balise meta, Google Analytics, Tag Manager ou DNS</td></tr>
<tr><td>Saisie d'un sitemap</td><td>Adresse complète obligatoire</td><td>Chemin relatif possible</td></tr>
</table></div>
<p>La propriété Domaine est la plus complète. Sa validation demande d'ajouter un enregistrement TXT chez votre fournisseur de DNS : c'est l'affaire de deux minutes chez Cloudflare, par exemple.</p>
<div class="attention"><p><strong>Le piège que nous avons nous-mêmes rencontré :</strong> dans une propriété Domaine, le champ « Ajouter un sitemap » n'a pas de préfixe. Si vous tapez seulement <code>sitemap.xml</code>, la Search Console répond « adresse de sitemap incorrecte ». Il faut saisir l'adresse complète, par exemple <code>https://www.monsite.fr/sitemap.xml</code>.</p></div>

<h2>Étape 2 : un sitemap propre (ou un index de sitemaps)</h2>
<p>Le sitemap est un fichier XML qui liste les adresses de vos pages, avec leur date de mise à jour. Il ne force pas l'indexation, mais il évite que des pages restent inconnues faute de liens.</p>
<p>Les règles à connaître :</p>
<ul>
<li>Un sitemap est limité à <strong>50 000 adresses</strong> ou <strong>50 Mo</strong> non compressé. Au-delà, il faut le découper.</li>
<li>Pour regrouper plusieurs sitemaps (un par section, par langue ou par sous-site), on utilise un <strong>index de sitemaps</strong> : un fichier qui liste d'autres sitemaps. Vous n'envoyez alors que l'index.</li>
<li>Les sitemaps cités dans un index doivent se trouver dans le même dossier que l'index, ou plus bas dans l'arborescence. Un index placé à la racine du site peut donc citer tous les sitemaps du site.</li>
<li>Les adresses doivent être complètes et correspondre exactement aux pages réelles : même protocole, même présence ou absence du www, même barre finale.</li>
<li>N'y mettez que des pages que vous voulez voir indexées : pas de pages en <code>noindex</code>, pas de redirections, pas de pages d'erreur.</li>
</ul>
<p>Ajoutez aussi une ligne <code>Sitemap: https://www.monsite.fr/sitemap.xml</code> dans votre fichier <code>robots.txt</code>. Tous les moteurs la lisent, y compris ceux où vous n'avez pas de compte.</p>
<pre><code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;sitemap&gt;
    &lt;loc&gt;https://www.monsite.fr/blog/sitemap.xml&lt;/loc&gt;
    &lt;lastmod&gt;2026-12-24&lt;/lastmod&gt;
  &lt;/sitemap&gt;
  &lt;sitemap&gt;
    &lt;loc&gt;https://www.monsite.fr/outils/sitemap.xml&lt;/loc&gt;
  &lt;/sitemap&gt;
&lt;/sitemapindex&gt;</code></pre>

<h2>Étape 3 : l'inspection d'URL, pour les pages importantes</h2>
<p>L'outil « Inspection de l'URL » de la Search Console montre comment Google voit une page précise : est-elle indexée, quelle version canonique Google a retenue, quand a eu lieu la dernière exploration. Le bouton « Demander une indexation » ajoute la page à la file d'exploration prioritaire.</p>
<p>Utilisez-le pour l'accueil et vos quelques pages les plus importantes, au lancement ou après une grosse mise à jour. Le nombre de demandes est limité chaque jour, et les répéter ne sert à rien : une fois la page dans la file, Google s'en occupe.</p>

<h2>Étape 4 : Bing Webmaster Tools et IndexNow</h2>
<p>Bing pèse moins que Google en France, mais son index alimente d'autres services, dont certains moteurs et assistants. Il serait dommage de l'oublier, d'autant que c'est rapide :</p>
<ul>
<li><strong>Bing Webmaster Tools</strong> permet d'importer directement vos sites depuis la Search Console, sans nouvelle validation.</li>
<li><strong>IndexNow</strong> est un protocole lancé par Microsoft et Yandex : vous signalez une page nouvelle ou modifiée par une simple requête, et les moteurs participants sont prévenus immédiatement. Une notification envoyée à l'un d'eux est partagée avec les autres. Bing, Yandex, Naver, Seznam et Yep le prennent en charge.</li>
</ul>
<p>Pour l'utiliser, vous déposez à la racine du site un fichier texte contenant une clé (par exemple <code>https://www.monsite.fr/votre-cle.txt</code>), puis vous envoyez vos adresses à <code>https://api.indexnow.org/indexnow</code>. Beaucoup d'outils et d'hébergeurs le font automatiquement.</p>
<div class="astuce"><p><strong>À garder en tête :</strong> Google ne participe pas à IndexNow. Pour lui, ce sont le sitemap, les liens et la Search Console qui comptent.</p></div>

<h2>Lire les statuts de la Search Console sans paniquer</h2>
<p>Le rapport « Pages » classe vos adresses selon leur état. Certains statuts sont normaux, d'autres demandent une action :</p>
<div class="tw"><table>
<tr><th>Statut</th><th>Ce que ça veut dire</th><th>Que faire</th></tr>
<tr><td>Détectée, actuellement non indexée</td><td>Google connaît l'adresse mais ne l'a pas encore explorée.</td><td>Patienter ; renforcer les liens internes vers la page.</td></tr>
<tr><td>Explorée, actuellement non indexée</td><td>Google a lu la page et a choisi de ne pas l'indexer pour l'instant.</td><td>Améliorer le contenu : plus utile, plus original, moins proche d'autres pages.</td></tr>
<tr><td>Page en double sans URL canonique sélectionnée</td><td>Google voit plusieurs pages trop proches.</td><td>Fusionner les pages, ou indiquer une balise canonique.</td></tr>
<tr><td>Exclue par la balise « noindex »</td><td>Vous avez demandé à ne pas indexer la page.</td><td>Normal si c'est voulu ; sinon, retirer la balise.</td></tr>
<tr><td>Page avec redirection</td><td>L'adresse renvoie ailleurs.</td><td>Normal pour d'anciennes adresses ; ne pas les mettre dans le sitemap.</td></tr>
</table></div>
<p>Sur un site neuf, voir beaucoup de pages « détectées » ou « explorées, non indexées » les premières semaines est courant. Ce qui doit alerter, c'est quand des pages importantes y restent durablement, ou quand le nombre de pages indexées baisse.</p>

<h2>Les erreurs techniques qui bloquent tout</h2>
<p>Avant d'accuser la qualité du contenu, vérifiez que rien de tout cela ne traîne :</p>
<ul>
<li><strong>Une balise <code>noindex</code> oubliée</strong>, souvent laissée par un outil de création de site en mode « en construction ».</li>
<li><strong>Un <code>robots.txt</code> qui bloque tout</strong> avec <code>Disallow: /</code>. Attention, le <code>robots.txt</code> empêche l'exploration, pas l'indexation : pour retirer une page des résultats, il faut une balise <code>noindex</code> sur une page explorable.</li>
<li><strong>Des balises canoniques qui pointent vers une autre adresse</strong>, par exemple vers l'ancien domaine après un déménagement.</li>
<li><strong>Un contenu qui n'apparaît qu'après une action de l'utilisateur</strong> (clic, défilement) : Googlebot ne clique pas.</li>
<li><strong>Des pages presque vides</strong> ou générées en masse, qui se ressemblent toutes.</li>
</ul>

<h2>Un site sur plusieurs sous-dossiers ou sous-domaines</h2>
<p>Si vous réunissez plusieurs projets sous un même domaine, comme nous l'avons fait, le plus simple est de donner à chaque section son propre sitemap, puis de les regrouper dans un index de sitemaps à la racine. Une seule propriété Domaine dans la Search Console couvre alors l'ensemble, et vous n'envoyez qu'une adresse.</p>
<p>Lors d'un déménagement (un ancien domaine qui renvoie vers le nouveau), gardez les redirections en place durablement, une adresse ancienne vers son équivalent exact, pas tout vers l'accueil. Ajoutez le nouveau domaine dans la Search Console, et si l'ancien en était une propriété, utilisez l'outil de changement d'adresse prévu par Google. Les pages anciennes disparaissent alors progressivement des résultats au profit des nouvelles.</p>
<p>Pensez enfin au maillage entre les sections : un lien depuis l'accueil vers chaque partie, et des liens entre articles proches. Un moteur qui arrive sur une page doit pouvoir rejoindre toutes les autres en quelques clics.</p>
<h2>La liste de contrôle du lancement</h2>
<p>Voici la courte liste que nous passons en revue sur chaque nouveau site avant de considérer le travail d'indexation comme fait :</p>
<ul>
<li>L'accueil et les pages clés s'ouvrent en https, sans erreur, et affichent leur contenu sans aucun clic.</li>
<li>Aucune balise <code>noindex</code> sur les pages à trouver, et une balise canonique qui pointe vers la page elle-même.</li>
<li>Un <code>robots.txt</code> qui autorise l'exploration et cite le sitemap.</li>
<li>Un sitemap, ou un index de sitemaps, envoyé avec son adresse complète dans une propriété Domaine.</li>
<li>L'accueil et deux ou trois pages clés inspectés, avec une demande d'indexation.</li>
<li>Le site importé dans Bing Webmaster Tools, et IndexNow en place si vos outils le permettent.</li>
<li>Un rappel pour revoir le rapport « Pages » deux semaines plus tard.</li>
</ul>
<h2>Combien de temps faut-il attendre ?</h2>
<p>Pour un site neuf, sans liens venant d'autres sites, comptez souvent de quelques jours à quelques semaines pour voir les premières pages dans les résultats, et plusieurs mois pour un trafic régulier. Les pages importantes, bien reliées depuis l'accueil, passent en général les premières.</p>
<p>Ce qui accélère vraiment les choses ne se règle pas dans la Search Console : des pages qui répondent mieux que les autres à une question précise, un maillage interne qui relie chaque page aux pages proches, et quelques liens depuis des sites déjà connus des moteurs (un annuaire sérieux, un partenaire, un article invité). La technique ouvre la porte ; c'est le contenu qui fait entrer.</p>
''',
    faq=[
        ("Peut-on payer Google pour être indexé plus vite ?", "Non. L'indexation dans les résultats naturels ne s'achète pas. La publicité Google Ads affiche des annonces, mais n'a aucun effet sur l'indexation ni sur le classement naturel."),
        ("Faut-il envoyer à nouveau le sitemap à chaque nouvelle page ?", "Non. Une fois le sitemap envoyé, Google le relit régulièrement. Il suffit de le tenir à jour, avec des dates de modification exactes."),
        ("IndexNow fonctionne-t-il avec Google ?", "Non. IndexNow est pris en charge par Bing, Yandex, Naver, Seznam et Yep, mais pas par Google."),
        ("Pourquoi ma page est-elle explorée mais pas indexée ?", "Le plus souvent parce que Google la juge trop proche d'autres pages ou pas assez utile pour l'instant. Enrichissez-la, différenciez-la et reliez-la depuis vos pages importantes."),
    ],
    sources=[
        ("Google Search Central : créer et envoyer un sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=fr"),
        ("Google Search Central : gérer les sitemaps avec un fichier d'index", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps?hl=fr"),
        ("Aide Search Console : ajouter une propriété de site", "https://support.google.com/webmasters/answer/34592?hl=fr"),
        ("IndexNow : questions fréquentes", "https://www.indexnow.org/faq"),
    ],
)

EN = dict(
    slug='get-new-website-indexed-google-bing',
    date='2026-12-24',
    cat='seo',
    title="How to get a new website indexed on Google and Bing",
    desc="Get a new site indexed: Search Console domain property, sitemaps and sitemap index, URL inspection, Bing Webmaster Tools and IndexNow, without the usual traps.",
    h1="How to get a new website indexed on Google and Bing",
    lede="A brand new site does not exist for Google until Google has found it, crawled it and judged it useful. You cannot force that decision, but you can make the job much easier. Here are the steps, in order, along with the Search Console messages that cause needless worry, and the ones that should really get your attention.",
    retenir=[
        "Create a \"Domain\" property in Search Console: it covers every address on the site (http, https, www, subdomains).",
        "Submit a sitemap, or a sitemap index for several sections; in a Domain property, enter its full URL.",
        "IndexNow speeds things up on Bing (and a few other engines), but Google does not use it.",
        "\"Crawled - currently not indexed\" is not a technical error: it often means the content is judged too thin.",
    ],
    body='''
<p>There is a difference between being online and being findable. Your site can work perfectly and stay invisible in search results for weeks, simply because search engines do not know it exists yet, or do not yet see a reason to show it.</p>
<p>We have launched many sites over the past months, and the method below is the one we apply every time. It does not promise a first-page ranking: nobody can honestly promise that. What it does guarantee is that nothing technical is holding your site back.</p>

<h2>How Google discovers a page</h2>
<p>It happens in three stages:</p>
<ol class="etapes">
<li><strong>Discovery</strong>: Google learns that an address exists, through a link from another page, a sitemap, or a request in Search Console.</li>
<li><strong>Crawling</strong>: its robot, Googlebot, downloads the page, then renders it like a browser to read the content, including content added by JavaScript.</li>
<li><strong>Indexing</strong>: Google decides to keep the page in its index, and therefore to be able to show it in results. This step is never guaranteed.</li>
</ol>
<p>Everything that follows is about making the first two stages fast and smooth, so that the third depends only on the quality of your pages.</p>

<h2>Step 1: Search Console, with a "Domain" property</h2>
<p>Google Search Console is free and essential. When you add your site, it offers two property types:</p>
<div class="tw"><table>
<tr><th></th><th>Domain property</th><th>URL-prefix property</th></tr>
<tr><td>What it covers</td><td>The whole domain: http and https, with or without www, every subdomain</td><td>One exact starting address (for example https://www.site.com/)</td></tr>
<tr><td>Verification</td><td>A TXT record in DNS</td><td>HTML file, meta tag, Google Analytics, Tag Manager or DNS</td></tr>
<tr><td>Submitting a sitemap</td><td>Full URL required</td><td>Relative path possible</td></tr>
</table></div>
<p>The Domain property is the most complete. Verifying it means adding a TXT record at your DNS provider: a two-minute job at Cloudflare, for example.</p>
<div class="attention"><p><strong>The trap we hit ourselves:</strong> in a Domain property, the "Add a sitemap" field has no prefix. If you type just <code>sitemap.xml</code>, Search Console answers "invalid sitemap address". You have to enter the full URL, for example <code>https://www.mysite.com/sitemap.xml</code>.</p></div>

<h2>Step 2: a clean sitemap (or a sitemap index)</h2>
<p>A sitemap is an XML file listing your page addresses with their last update date. It does not force indexing, but it prevents pages from staying unknown for lack of links.</p>
<p>The rules to know:</p>
<ul>
<li>A sitemap is limited to <strong>50,000 URLs</strong> or <strong>50 MB</strong> uncompressed. Beyond that, split it.</li>
<li>To group several sitemaps (one per section, language or sub-site), use a <strong>sitemap index</strong>: a file that lists other sitemaps. You then only submit the index.</li>
<li>Sitemaps listed in an index must sit in the same folder as the index, or deeper in the tree. An index at the root of the site can therefore list every sitemap on the site.</li>
<li>Addresses must be absolute and match the real pages exactly: same protocol, same www or not, same trailing slash.</li>
<li>Only include pages you want indexed: no <code>noindex</code> pages, no redirects, no error pages.</li>
</ul>
<p>Also add a <code>Sitemap: https://www.mysite.com/sitemap.xml</code> line to your <code>robots.txt</code> file. Every search engine reads it, including those where you have no account.</p>
<pre><code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;
  &lt;sitemap&gt;
    &lt;loc&gt;https://www.mysite.com/blog/sitemap.xml&lt;/loc&gt;
    &lt;lastmod&gt;2026-12-24&lt;/lastmod&gt;
  &lt;/sitemap&gt;
  &lt;sitemap&gt;
    &lt;loc&gt;https://www.mysite.com/tools/sitemap.xml&lt;/loc&gt;
  &lt;/sitemap&gt;
&lt;/sitemapindex&gt;</code></pre>

<h2>Step 3: URL Inspection, for your key pages</h2>
<p>Search Console's "URL Inspection" tool shows how Google sees a specific page: whether it is indexed, which canonical version Google picked, when it was last crawled. The "Request indexing" button adds the page to the priority crawl queue.</p>
<p>The tool also has a live test: it fetches the current version of the page and shows the rendered HTML and a screenshot. It is the quickest way to check that content loaded by JavaScript is really visible to Google.</p>
<p>Use it for the homepage and your handful of most important pages, at launch or after a big update. Requests are limited each day, and repeating them achieves nothing: once the page is in the queue, Google takes it from there.</p>

<h2>Step 4: Bing Webmaster Tools and IndexNow</h2>
<p>Bing has a smaller share than Google, but its index feeds other services, including some search engines and assistants. It would be a shame to skip it, especially since it is quick:</p>
<ul>
<li><strong>Bing Webmaster Tools</strong> lets you import your sites straight from Search Console, without verifying them again.</li>
<li><strong>IndexNow</strong> is a protocol launched by Microsoft and Yandex: you report a new or updated page with a simple request, and participating engines are notified immediately. A notification sent to one of them is shared with the others. Bing, Yandex, Naver, Seznam and Yep support it.</li>
</ul>
<p>To use it, you place a text file containing a key at the root of the site (for example <code>https://www.mysite.com/your-key.txt</code>), then send your URLs to <code>https://api.indexnow.org/indexnow</code>. Many tools and hosts do it automatically.</p>
<div class="astuce"><p><strong>Keep in mind:</strong> Google does not take part in IndexNow. For Google, the sitemap, links and Search Console are what count.</p></div>

<h2>Reading Search Console statuses without panicking</h2>
<p>The "Pages" report groups your addresses by status. Some statuses are normal, others call for action:</p>
<div class="tw"><table>
<tr><th>Status</th><th>What it means</th><th>What to do</th></tr>
<tr><td>Discovered - currently not indexed</td><td>Google knows the address but has not crawled it yet.</td><td>Wait; strengthen internal links to the page.</td></tr>
<tr><td>Crawled - currently not indexed</td><td>Google read the page and chose not to index it for now.</td><td>Improve the content: more useful, more original, less similar to other pages.</td></tr>
<tr><td>Duplicate without user-selected canonical</td><td>Google sees several pages that are too similar.</td><td>Merge the pages, or set a canonical tag.</td></tr>
<tr><td>Excluded by "noindex" tag</td><td>You asked for the page not to be indexed.</td><td>Normal if intended; otherwise, remove the tag.</td></tr>
<tr><td>Page with redirect</td><td>The address sends visitors elsewhere.</td><td>Normal for old addresses; keep them out of the sitemap.</td></tr>
</table></div>
<p>On a new site, seeing lots of "discovered" or "crawled, not indexed" pages in the first weeks is common. What should worry you is important pages staying there for a long time, or the number of indexed pages going down.</p>

<h2>Technical mistakes that block everything</h2>
<p>Before blaming content quality, check that none of these are lying around:</p>
<ul>
<li><strong>A forgotten <code>noindex</code> tag</strong>, often left by a site builder in "under construction" mode.</li>
<li><strong>A <code>robots.txt</code> that blocks everything</strong> with <code>Disallow: /</code>. Note that <code>robots.txt</code> prevents crawling, not indexing: to remove a page from results, you need a <code>noindex</code> tag on a crawlable page.</li>
<li><strong>Canonical tags pointing to another address</strong>, for example to the old domain after a move.</li>
<li><strong>Content that only appears after a user action</strong> (click, scroll): Googlebot does not click.</li>
<li><strong>Nearly empty pages</strong> or pages generated in bulk that all look alike.</li>
</ul>

<h2>A site spread over several folders or subdomains</h2>
<p>If you bring several projects together under one domain, as we did, the simplest approach is to give each section its own sitemap, then group them in a sitemap index at the root. A single Domain property in Search Console then covers the whole thing, and you only submit one address.</p>
<p>When you move a site (an old domain redirecting to the new one), keep the redirects in place for the long term, each old address pointing to its exact equivalent, not everything to the homepage. Add the new domain to Search Console, and if the old one was a property, use Google's Change of Address tool. The old pages then gradually drop out of results in favor of the new ones.</p>
<p>Finally, think about linking between sections: a link from the homepage to each part, and links between related articles. A search engine landing on any page should be able to reach every other one in a few clicks.</p>
<h2>A launch checklist</h2>
<p>Here is the short list we run through on every new site before considering the indexing work done:</p>
<ul>
<li>The homepage and key pages load over https, without errors, and show real content without any click.</li>
<li>No <code>noindex</code> tag on pages meant to be found, and a canonical tag pointing to the page itself.</li>
<li>A <code>robots.txt</code> that allows crawling and names the sitemap.</li>
<li>A sitemap, or a sitemap index, submitted with its full URL in a Domain property.</li>
<li>The homepage and two or three key pages inspected, with indexing requested.</li>
<li>The site imported into Bing Webmaster Tools, and IndexNow set up if your tools support it.</li>
<li>A reminder to check the "Pages" report again two weeks later.</li>
</ul>
<h2>How long should you wait?</h2>
<p>For a new site with no links from other sites, expect anywhere from a few days to a few weeks to see the first pages in results, and several months for steady traffic. Important pages that are well linked from the homepage usually go first.</p>
<p>What really speeds things up is not a Search Console setting: pages that answer a specific question better than the others, internal linking that connects every page to related pages, and a few links from sites search engines already know (a serious directory, a partner, a guest article). Technique opens the door; content is what gets you in.</p>
<p>So publish regularly, keep each page focused on one question, and give the engines a few weeks. The sites that end up well indexed are rarely the ones with clever tricks; they are the ones that kept adding useful pages after launch day.</p>
''',
    faq=[
        ("Can I pay Google to get indexed faster?", "No. Indexing in organic results cannot be bought. Google Ads shows ads, but has no effect on indexing or organic ranking."),
        ("Do I need to resubmit the sitemap for every new page?", "No. Once submitted, Google rereads the sitemap regularly. Just keep it up to date, with accurate modification dates."),
        ("Does IndexNow work with Google?", "No. IndexNow is supported by Bing, Yandex, Naver, Seznam and Yep, but not by Google."),
        ("Why is my page crawled but not indexed?", "Most often because Google finds it too similar to other pages or not useful enough for now. Enrich it, make it distinct and link to it from your important pages."),
    ],
    sources=[
        ("Google Search Central: build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"),
        ("Google Search Central: manage sitemaps with a sitemap index file", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps"),
        ("Search Console Help: add a website property", "https://support.google.com/webmasters/answer/34592"),
        ("IndexNow: frequently asked questions", "https://www.indexnow.org/faq"),
    ],
)
