# -*- coding: utf-8 -*-
FR = dict(
    slug='adsense-contenu-faible-valeur-informative',
    date='2026-12-31',
    cat='seo',
    title="Refus AdSense « contenu à faible valeur informative » : causes et corrections",
    desc="Votre site est refusé par AdSense pour « contenu à faible valeur informative » ? Les vraies causes (pages vides, outils sans texte, contenu repris) et la méthode pour corriger avant de redemander un examen.",
    h1="Refus AdSense pour « contenu à faible valeur informative » : comment corriger",
    lede="C'est le motif de refus AdSense le plus fréquent, et le plus frustrant, parce qu'il est vague. Il ne veut pas dire que votre site est mauvais : il veut dire que Google n'y voit pas encore assez de contenu original et utile pour y placer des annonces. Voici ce que ce message recouvre vraiment, et la méthode que nous suivons pour corriger un site avant de redemander un examen.",
    retenir=[
        "« Contenu à faible valeur informative » vise le contenu, pas la technique : pages vides, pages trop courtes, contenu repris d'ailleurs, site qui ressemble à beaucoup d'autres.",
        "Les pages qui ne servent qu'à un outil (formulaire, recherche, compte) sont souvent jugées vides si elles n'ont presque pas de texte.",
        "Les pages vides générées par un script (fiche sans paramètre, page de résultat sans résultat) doivent être en noindex.",
        "Une page « À propos » et une page de contact claires aident Google à comprendre qui publie et pourquoi.",
        "Ne redemandez pas un examen le lendemain : laissez à Google le temps d'explorer et d'indexer les pages corrigées.",
    ],
    body='''
<p>Vous avez ajouté le code AdSense, attendu quelques jours, et la réponse tombe : « Nous avons détecté des cas de non-respect des règles », suivi de la mention <strong>contenu à faible valeur informative</strong>. Pas de liste de pages, pas d'exemple. Juste un rappel des règles et un bouton pour demander un nouvel examen une fois le problème « résolu ».</p>
<p>Nous avons reçu ce refus pour l'un de nos sites, un site d'emploi avec créateur de CV. Ce guide reprend ce que nous avons appris en le corrigeant, et s'appuie sur les pages d'aide officielles d'AdSense et de la recherche Google citées en fin d'article.</p>

<h2>Ce que veut dire ce refus, en clair</h2>
<p>AdSense veut placer des annonces à côté de contenus que les internautes viennent vraiment lire ou utiliser. Les règles du programme interdisent par exemple de placer des annonces sur une page ne proposant aucun contenu, ou sur des pages publiées uniquement dans le but de diffuser des annonces. Le message « faible valeur informative » est la version générale de ce principe : Google estime que votre site, dans son ensemble, n'apporte pas assez de valeur propre.</p>
<p>Trois points importants :</p>
<ul>
<li><strong>Ce n'est pas une sanction définitive.</strong> Vous pouvez corriger et redemander un examen autant de fois que nécessaire.</li>
<li><strong>Google juge le site, pas une page.</strong> Quelques pages excellentes ne compensent pas des dizaines de pages vides.</li>
<li><strong>Le robot voit ce que voit un visiteur sans compte.</strong> Une page qui n'affiche son contenu qu'après connexion ou après une action paraît vide.</li>
</ul>

<h2>Les causes les plus fréquentes</h2>
<h3>1. Des pages vides générées automatiquement</h3>
<p>C'est la cause qui surprend le plus. Beaucoup de sites ont des modèles de page qui se remplissent avec un paramètre dans l'adresse : une fiche produit, une fiche d'offre d'emploi, un profil, une page de résultats. Sans paramètre, la page s'affiche vide ou avec un simple message « introuvable ». Si cette page est indexable et liée quelque part, le robot la trouve, et elle compte comme une page sans contenu.</p>
<p>Même chose pour les pages de recherche interne sans résultat, les pages de catégorie vides et les pages de pagination très lointaines.</p>
<h3>2. Des pages outils presque sans texte</h3>
<p>Un formulaire, un convertisseur, un tableau de bord, un créateur de document : pour vous, c'est le cœur du site. Pour le robot, c'est souvent une page avec un titre, trois champs et un bouton. Si la plupart de vos pages sont de ce type, le site paraît pauvre, même si les outils sont utiles.</p>
<h3>3. Du contenu repris d'ailleurs</h3>
<p>Annonces récupérées par une API, fiches produits du fabricant, textes réécrits à partir d'autres sites, flux d'actualités : ce contenu existe déjà ailleurs. Il peut être utile à vos visiteurs, mais il ne compte pas comme une valeur propre. Les règles de Google sur le spam visent explicitement le contenu recopié ou simplement reformulé sans apport.</p>
<h3>4. Beaucoup de pages qui se ressemblent</h3>
<p>Des dizaines de pages construites sur le même modèle, où seul un mot change (une ville, un métier, un produit), sont typiques du contenu produit à la chaîne. Les règles de Google parlent d'abus de contenu à grande échelle quand des pages sont créées en masse surtout pour le référencement.</p>
<h3>5. Un site trop jeune ou trop petit</h3>
<p>Un site de quelques pages, ou un site récent que Google a encore peu exploré, manque souvent simplement de matière. Ce n'est pas une faute, mais il faudra attendre que le contenu soit en place et indexé.</p>
<h3>6. Une navigation ou une identité floues</h3>
<p>Pas de menu clair, pas de page qui explique qui publie le site, pas de moyen de contact : tout cela n'est pas un motif de refus en soi, mais rend plus difficile de juger le site digne de confiance.</p>

<h2>La méthode pour corriger, étape par étape</h2>
<ol class="etapes">
<li><strong>Faites l'inventaire de vos pages indexables.</strong> Listez toutes les pages qui ne sont pas en noindex, avec leur nombre de mots. Un petit script qui retire les balises HTML et compte les mots suffit. Repérez celles qui ont moins de 300 mots environ.</li>
<li><strong>Mettez en noindex les modèles vides.</strong> Une fiche qui se remplit par un paramètre doit être en <code>noindex</code> par défaut, et passer en <code>index</code> seulement quand le contenu est chargé. Même chose pour les pages de résultats et les pages techniques (connexion, compte, panier).</li>
<li><strong>Ajoutez du vrai contenu sous vos outils.</strong> Sous chaque outil important, écrivez un guide utile : comment ça marche, des conseils, des exemples, une foire aux questions. Pas du remplissage : des informations qu'un utilisateur cherche vraiment. Visez au moins 300 à 500 mots utiles par page outil.</li>
<li><strong>Distinguez clairement votre contenu de celui des autres.</strong> Si vous affichez des contenus de partenaires (annonces, produits), indiquez leur provenance, et entourez-les de contenu à vous : guides, comparatifs, conseils.</li>
<li><strong>Enrichissez ou regroupez les pages trop proches.</strong> Mesurez la ressemblance entre vos pages en série. Celles qui ne se distinguent que par un mot doivent être enrichies (exemples propres, conseils spécifiques) ou regroupées en une seule page plus complète.</li>
<li><strong>Publiez des guides originaux.</strong> Choisissez des sujets que votre public recherche vraiment, et écrivez des articles complets, concrets, avec des étapes et des exemples. C'est ce qui donne au site sa valeur propre.</li>
<li><strong>Ajoutez une page « À propos » et un contact.</strong> Expliquez ce que fait le site, d'où viennent ses contenus, comment ils sont vérifiés, et comment vous joindre. Reliez-la dans le pied de page de toutes les pages.</li>
<li><strong>Vérifiez que le code AdSense et ads.txt sont en place.</strong> La balise de validation (ou le script AdSense) doit être sur les pages, et le fichier <code>ads.txt</code> à la racine du domaine doit contenir votre ligne d'éditeur. Sans cela, l'examen ne peut pas aboutir.</li>
</ol>

<h2>Combien de temps attendre avant de redemander un examen</h2>
<p>La tentation est de cocher « J'ai corrigé les problèmes » dès le lendemain. C'est souvent une erreur : si Google n'a pas encore exploré les pages corrigées, il revoit le même site et refuse à nouveau. Avant de redemander :</p>
<ul>
<li>soumettez votre sitemap à jour dans la Search Console ;</li>
<li>demandez l'indexation de vos pages principales avec l'outil d'inspection d'URL ;</li>
<li>vérifiez dans le rapport d'indexation que les nouvelles pages sont bien « indexées » et que les pages vides sont bien exclues par la balise noindex.</li>
</ul>
<p>Dans notre cas, nous comptons trois à quatre semaines entre les corrections et la nouvelle demande. Ce délai n'est pas une règle officielle, mais il laisse à Google le temps de voir le site sous son nouveau jour.</p>

<h2>Notre cas concret : un site d'emploi refusé, puis corrigé</h2>
<p>Notre site d'emploi et de CV gratuit cumulait presque toutes les causes décrites plus haut. En faisant l'inventaire, nous avons trouvé trois familles de pages problématiques.</p>
<p><strong>Les fiches générées par paramètre.</strong> Les modèles de fiche d'offre et de fiche entreprise s'affichaient vides quand on les ouvrait sans identifiant. Ils étaient indexables, et quelques liens internes y menaient. Nous les avons passés en <code>noindex</code> par défaut : le script de la page remet <code>index, follow</code> seulement quand l'offre ou l'entreprise est bien chargée. Une fiche réelle reste donc indexable, une fiche vide ne l'est plus.</p>
<p><strong>Les pages outils.</strong> Le suivi de candidatures, l'entraînement à l'entretien et la recherche d'offres étaient des pages très utiles, mais avec moins de 150 mots chacune. Sous chacune, nous avons ajouté un vrai guide : comment l'utiliser, les erreurs fréquentes, des conseils concrets, puis une foire aux questions balisée en données structurées. Chaque page est passée à plus de 600 mots utiles, sans rien retirer à l'outil.</p>
<p><strong>Le contenu des partenaires.</strong> Les offres d'emploi viennent en grande partie d'API publiques. Elles existent donc ailleurs. Nous avons gardé ces offres, car elles sont utiles, mais nous les avons entourées de contenu propre : douze guides complets pour les candidats (réussir un entretien, relancer une candidature, négocier son salaire, trouver une alternance, etc.), chacun écrit pour répondre à une question précise.</p>
<p>Enfin, nous avons créé une page « À propos » qui explique d'où viennent les offres, ce qui est gratuit, comment le site est financé et comment nous joindre, avec un lien dans le pied de page des quelque deux cents pages du site. Nous avons ensuite installé la balise AdSense et le fichier <code>ads.txt</code>, soumis le sitemap à jour et lancé les demandes d'indexation des pages principales.</p>
<p>Ce qui frappe, avec le recul, c'est qu'aucune de ces corrections n'est technique au sens strict. Il s'agit surtout de regarder son site comme un visiteur qui arrive sans contexte : est-ce que chaque page qu'il peut trouver sur Google lui apporte quelque chose ? Si la réponse est non pour une page, il faut l'enrichir, la regrouper ou la retirer de l'index.</p>

<h2>Ce qu'il ne faut pas faire</h2>
<ul>
<li><strong>Ne générez pas des dizaines d'articles creux</strong> pour « gonfler » le site. Le contenu produit en masse sans valeur ajoutée est justement ce que les règles visent.</li>
<li><strong>Ne copiez pas de textes d'autres sites</strong>, même reformulés.</li>
<li><strong>Ne cachez pas de texte</strong> (texte blanc sur fond blanc, blocs masqués) pour augmenter le nombre de mots.</li>
<li><strong>Ne supprimez pas vos outils</strong> : ils sont utiles. Il faut seulement les accompagner de contenu.</li>
</ul>

<h2>Une liste de contrôle avant de cocher la case</h2>
<ul>
<li>Aucune page indexable n'est vide ou presque vide.</li>
<li>Chaque page outil a un guide utile en dessous.</li>
<li>Les contenus de partenaires sont identifiés et entourés de contenu propre.</li>
<li>Les pages en série sont réellement différentes les unes des autres.</li>
<li>Il existe des guides originaux sur les sujets que recherche votre public.</li>
<li>Une page « À propos » et un moyen de contact sont accessibles depuis toutes les pages.</li>
<li>La balise AdSense et le fichier ads.txt sont en place.</li>
<li>La Search Console montre les nouvelles pages comme indexées.</li>
</ul>
<p>Si vous cochez tout, vous avez fait l'essentiel. Le reste, c'est du temps et de la régularité : un site qui publie du contenu utile chaque semaine finit par convaincre, Google comme ses visiteurs.</p>
''',
    faq=[
        ("Que veut dire « contenu à faible valeur informative » sur AdSense ?", "Google estime que le site n'apporte pas assez de contenu original et utile pour y placer des annonces : pages vides ou trop courtes, contenu repris d'ailleurs, pages produites à la chaîne ou site encore trop petit."),
        ("Un site outil peut-il être accepté par AdSense ?", "Oui, à condition que les pages outils soient accompagnées de vrai contenu : explications, conseils, exemples, questions fréquentes. Une page avec seulement un formulaire paraît vide au robot."),
        ("Faut-il supprimer les pages pauvres ?", "Pas forcément. Enrichissez celles qui ont un intérêt, regroupez celles qui se ressemblent, et mettez en noindex les pages techniques ou les modèles vides."),
        ("Combien de temps attendre avant de redemander un examen ?", "Assez longtemps pour que Google explore et indexe les pages corrigées. Nous comptons trois à quatre semaines, en suivant l'indexation dans la Search Console."),
        ("Le fichier ads.txt est-il obligatoire ?", "Il est fortement recommandé : il déclare que votre compte est autorisé à vendre les annonces du site. Placez-le à la racine du domaine avec votre ligne d'éditeur Google."),
    ],
    sources=[
        ("Google AdSense : résoudre les problèmes liés au contenu de votre site", "https://support.google.com/adsense/answer/81904"),
        ("Google AdSense : règlement du programme", "https://support.google.com/adsense/answer/48182"),
        ("Google Search Central : créer des contenus utiles, fiables et people-first", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"),
        ("Google Search Central : règles concernant le spam dans la recherche Google", "https://developers.google.com/search/docs/essentials/spam-policies"),
        ("Google AdSense : ads.txt, guide", "https://support.google.com/adsense/answer/12171612"),
    ],
)

EN = dict(
    slug='adsense-low-value-content-fix',
    date='2026-12-31',
    cat='seo',
    title="AdSense \"low value content\" rejection: the causes and how to fix them",
    desc="Rejected by AdSense for \"low value content\"? The real causes (empty pages, tools with no text, copied content) and the method to fix your site before requesting another review.",
    h1="AdSense \"low value content\" rejection: how to fix it",
    lede="It is the most common AdSense rejection, and the most frustrating one, because it is vague. It does not mean your site is bad: it means Google does not yet see enough original, useful content to place ads on it. Here is what the message really covers, and the method we follow to fix a site before requesting another review.",
    retenir=[
        "\"Low value content\" is about content, not tech: empty pages, very short pages, copied content, a site that looks like many others.",
        "Pages that only host a tool (form, search, account) are often seen as empty if they have almost no text.",
        "Empty pages generated by a script (a template with no parameter, a results page with no results) should be noindex.",
        "A clear About page and a contact option help Google understand who publishes the site and why.",
        "Do not request a review the next day: give Google time to crawl and index the fixed pages.",
    ],
    body='''
<p>You added the AdSense code, waited a few days, and the answer arrives: "We found some policy violations", followed by <strong>low value content</strong>. No list of pages, no example. Just a reminder of the rules and a button to request another review once the issue is "fixed".</p>
<p>We received this rejection for one of our sites, a job site with a resume builder. This guide is what we learned while fixing it, based on the official AdSense and Google Search help pages listed at the end.</p>

<h2>What the rejection means, in plain words</h2>
<p>AdSense wants to place ads next to content people actually come to read or use. The program policies, for example, do not allow ads on a page with no content, or on pages published only to show ads. "Low value content" is the general version of that principle: Google thinks your site, as a whole, does not bring enough value of its own.</p>
<p>Three important points:</p>
<ul>
<li><strong>It is not a permanent penalty.</strong> You can fix things and request a new review as many times as needed.</li>
<li><strong>Google judges the site, not one page.</strong> A few great pages do not make up for dozens of empty ones.</li>
<li><strong>The crawler sees what a visitor without an account sees.</strong> A page that only shows its content after login or after an action looks empty.</li>
</ul>

<h2>The most common causes</h2>
<h3>1. Empty pages generated automatically</h3>
<p>This one surprises people the most. Many sites have page templates that fill in from a parameter in the address: a product page, a job posting, a profile, a results page. Without the parameter, the page is blank or shows a simple "not found" message. If that page is indexable and linked somewhere, the crawler finds it, and it counts as a page with no content.</p>
<p>The same goes for internal search pages with no results, empty category pages and very deep pagination pages.</p>
<h3>2. Tool pages with almost no text</h3>
<p>A form, a converter, a dashboard, a document builder: to you, it is the heart of the site. To the crawler, it is often a page with a title, three fields and a button. If most of your pages are like this, the site looks thin, even if the tools are useful.</p>
<h3>3. Content taken from elsewhere</h3>
<p>Listings pulled from an API, manufacturer product sheets, texts rewritten from other sites, news feeds: this content already exists elsewhere. It may help your visitors, but it does not count as value of your own. Google's spam policies explicitly target content that is copied or simply reworded without adding anything.</p>
<h3>4. Many pages that look alike</h3>
<p>Dozens of pages built from the same template where only one word changes (a city, a job, a product) are typical of mass-produced content. Google's policies call it scaled content abuse when pages are created in bulk mainly for search rankings.</p>
<h3>5. A site that is too young or too small</h3>
<p>A site with a handful of pages, or a new site Google has barely crawled, often simply lacks material. It is not a fault, but you will have to wait until the content is in place and indexed.</p>
<h3>6. Unclear navigation or identity</h3>
<p>No clear menu, no page explaining who runs the site, no way to get in touch: none of this is a rejection reason on its own, but it makes it harder to judge the site as trustworthy.</p>

<h2>The method to fix it, step by step</h2>
<ol class="etapes">
<li><strong>List your indexable pages.</strong> List every page that is not noindex, with its word count. A small script that strips HTML tags and counts words is enough. Flag the ones under roughly 300 words.</li>
<li><strong>Set empty templates to noindex.</strong> A page that fills in from a parameter should be <code>noindex</code> by default, and switch to <code>index</code> only when the content has loaded. Same for results pages and technical pages (login, account, cart).</li>
<li><strong>Add real content under your tools.</strong> Under each important tool, write a useful guide: how it works, tips, examples, a FAQ. Not filler: information a user actually looks for. Aim for at least 300 to 500 useful words per tool page.</li>
<li><strong>Clearly separate your content from other people's.</strong> If you show partner content (listings, products), say where it comes from, and surround it with content of your own: guides, comparisons, tips.</li>
<li><strong>Enrich or merge pages that are too similar.</strong> Measure how much your series pages overlap. Pages that differ by a single word should be enriched (their own examples, specific tips) or merged into one fuller page.</li>
<li><strong>Publish original guides.</strong> Pick topics your audience really searches for, and write complete, practical articles with steps and examples. That is what gives the site its own value.</li>
<li><strong>Add an About page and a contact option.</strong> Explain what the site does, where its content comes from, how it is checked, and how to reach you. Link it in the footer of every page.</li>
<li><strong>Check that the AdSense code and ads.txt are in place.</strong> The verification tag (or the AdSense script) must be on the pages, and the <code>ads.txt</code> file at the root of the domain must contain your publisher line. Without them, the review cannot succeed.</li>
</ol>

<h2>How long to wait before requesting a review</h2>
<p>The temptation is to tick "I confirm I have fixed the issues" the next day. It is often a mistake: if Google has not crawled the fixed pages yet, it sees the same site and rejects it again. Before you request a review:</p>
<ul>
<li>submit your updated sitemap in Search Console;</li>
<li>request indexing of your main pages with the URL Inspection tool;</li>
<li>check in the indexing report that the new pages are "indexed" and that empty pages are excluded by the noindex tag.</li>
</ul>
<p>In our case, we plan three to four weeks between the fixes and the new request. It is not an official rule, but it gives Google time to see the site in its new shape.</p>

<h2>Our real case: a job site rejected, then fixed</h2>
<p>Our free job and resume site had almost every cause described above. When we listed our pages, we found three families of problem pages.</p>
<p><strong>Pages generated from a parameter.</strong> The job posting and company page templates showed up empty when opened without an ID. They were indexable, and a few internal links pointed to them. We set them to <code>noindex</code> by default: the page script switches to <code>index, follow</code> only once the job or company has actually loaded. A real posting stays indexable; an empty template no longer is.</p>
<p><strong>Tool pages.</strong> The application tracker, interview practice and job search were genuinely useful pages, but each had fewer than 150 words. Under each one, we added a real guide: how to use it, common mistakes, practical tips, then a FAQ marked up with structured data. Every page went past 600 useful words, without taking anything away from the tool.</p>
<p><strong>Partner content.</strong> Most job listings come from public APIs, so they already exist elsewhere. We kept them, because they help job seekers, but we surrounded them with original content: twelve complete guides for candidates (acing an interview, following up on an application, negotiating salary, finding an apprenticeship and more), each written to answer one specific question.</p>
<p>Finally, we created an About page explaining where the listings come from, what is free, how the site is funded and how to reach us, linked from the footer of the roughly two hundred pages on the site. We then added the AdSense tag and the <code>ads.txt</code> file, submitted the updated sitemap and requested indexing for the main pages.</p>
<p>Looking back, what stands out is that none of these fixes is technical in the strict sense. The work is mostly about looking at your site like a visitor who arrives with no context: does every page they can find on Google give them something? If the answer is no for a page, enrich it, merge it, or remove it from the index.</p>
<p>A few habits also helped us keep the site in good shape after the fixes. Every new page type now starts as noindex until it has real content. Every new tool ships with its guide and FAQ on day one, not later. And once a month we run the same word-count script over the sitemap, so a thin page never sits unnoticed for long. These habits cost a few minutes a week, and they keep the site ready for any future review, by AdSense or by Google Search itself.</p>

<h2>What not to do</h2>
<ul>
<li><strong>Do not generate dozens of shallow articles</strong> to "pad" the site. Mass-produced content with no added value is exactly what the rules target.</li>
<li><strong>Do not copy text from other sites</strong>, even reworded.</li>
<li><strong>Do not hide text</strong> (white text on a white background, hidden blocks) to raise the word count.</li>
<li><strong>Do not remove your tools</strong>: they are useful. They just need content around them.</li>
</ul>

<h2>A checklist before you tick the box</h2>
<ul>
<li>No indexable page is empty or nearly empty.</li>
<li>Every tool page has a useful guide below it.</li>
<li>Partner content is labeled and surrounded by original content.</li>
<li>Series pages are genuinely different from one another.</li>
<li>There are original guides on the topics your audience searches for.</li>
<li>An About page and a contact option are reachable from every page.</li>
<li>The AdSense tag and the ads.txt file are in place.</li>
<li>Search Console shows the new pages as indexed.</li>
</ul>
<p>If you can tick everything, you have done the essential work. The rest is time and consistency: a site that publishes useful content every week ends up convincing both Google and its visitors.</p>
''',
    faq=[
        ("What does \"low value content\" mean in AdSense?", "Google thinks the site does not offer enough original, useful content to place ads on it: empty or very short pages, content copied from elsewhere, mass-produced pages, or a site that is still too small."),
        ("Can a tool website be approved by AdSense?", "Yes, as long as tool pages come with real content: explanations, tips, examples, FAQs. A page with only a form looks empty to the crawler."),
        ("Should I delete thin pages?", "Not necessarily. Enrich the useful ones, merge the ones that look alike, and set technical pages or empty templates to noindex."),
        ("How long should I wait before requesting a review?", "Long enough for Google to crawl and index the fixed pages. We plan three to four weeks, tracking indexing in Search Console."),
        ("Is the ads.txt file required?", "It is strongly recommended: it declares that your account is authorized to sell the site's ads. Put it at the root of the domain with your Google publisher line."),
    ],
    sources=[
        ("Google AdSense: fix site content issues", "https://support.google.com/adsense/answer/81904"),
        ("Google AdSense: program policies", "https://support.google.com/adsense/answer/48182"),
        ("Google Search Central: creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"),
        ("Google Search Central: spam policies for Google web search", "https://developers.google.com/search/docs/essentials/spam-policies"),
        ("Google AdSense: ads.txt guide", "https://support.google.com/adsense/answer/12171612"),
    ],
)
