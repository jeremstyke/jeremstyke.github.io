# -*- coding: utf-8 -*-
# Articles du mini-site Hopl (jdjweb.app/hopl/guides/ et /hopl/en/guides/), le plus récent en premier.
# Chaque article : slug FR et EN, date, et pour chaque langue : title (50-60 car.), desc (140-155 car.), h1, intro (carte), body (HTML), faq [(q, r)].
ARTICLES = [
{
 'date': '2027-01-01',
 'fr': dict(slug='raccourcir-un-lien-et-le-renommer',
  title='Raccourcir un lien et le renommer : le guide simple',
  desc="Raccourcir un lien et le renommer avec une fin personnalisée : comment faire, quel nom choisir, les pièges à éviter et comment suivre les clics ensuite.",
  h1='Raccourcir un lien et le renommer',
  intro="Transformer une adresse à rallonge en un lien court avec le nom de votre choix, et savoir qui clique.",
  body="""<p>Raccourcir un lien et le renommer, c'est transformer une adresse longue et illisible en un lien court qui se termine par un mot que vous choisissez, par exemple <strong>hoplien.fr/mon-cv</strong> au lieu d'une adresse de 120 caractères pleine de chiffres et de paramètres. Le lien court mène exactement à la même page, mais il se lit, se retient et se partage beaucoup plus facilement.</p>
<p>Ce guide explique comment faire en pratique, comment choisir un bon nom, quelles erreurs éviter, et pourquoi il est utile de suivre les clics d'un lien renommé.</p>
<h2>Pourquoi renommer un lien court ?</h2>
<p>Un raccourcisseur classique produit une fin aléatoire, du type <em>x7Kp2</em>. C'est court, mais cela ne dit rien. Un lien renommé apporte trois avantages :</p>
<ul><li><strong>Il inspire confiance.</strong> Une personne qui voit <em>/menu-noel</em> sait où elle va. Une suite de lettres au hasard ressemble à un lien douteux, et beaucoup de gens n'osent pas cliquer.</li>
<li><strong>Il se retient.</strong> Vous pouvez le dire à l'oral, l'écrire sur une affiche ou au tableau, le glisser en fin de vidéo : les gens le tapent sans se tromper.</li>
<li><strong>Il se range.</strong> Quand vous avez plusieurs liens, un nom clair permet de retrouver tout de suite le bon : <em>/cv</em>, <em>/portfolio</em>, <em>/inscription-club</em>.</li></ul>
<h2>Comment raccourcir un lien et le renommer, étape par étape</h2>
<p>La méthode est la même avec la plupart des outils. Avec l'appli Hopl sur iPhone, elle prend moins d'une minute :</p>
<ol><li><strong>Copiez le lien long</strong> dans votre navigateur ou dans l'appli où il se trouve (bouton Partager, puis Copier).</li>
<li><strong>Collez-le</strong> dans le champ prévu. Dans Hopl, un bouton « Coller » le fait en un geste.</li>
<li><strong>Choisissez la fin du lien</strong> : c'est le nom qui apparaîtra après la barre oblique. Dans Hopl, ce champ apparaît une fois connecté avec votre e-mail.</li>
<li><strong>Raccourcissez</strong>, puis copiez ou partagez le lien court.</li>
<li><strong>Testez-le</strong> vous-même avant de l'imprimer ou de l'envoyer à beaucoup de monde.</li></ol>
<p>Si le nom est déjà pris par quelqu'un d'autre, l'outil vous le dit : ajoutez simplement un mot ou une année, par exemple <em>menu-noel-2027</em>.</p>
<h2>Comment choisir un bon nom de lien</h2>
<p>Un bon nom est court, clair et sans ambiguïté. Quelques règles simples :</p>
<ul><li><strong>Restez court</strong> : un à trois mots suffisent. Dans Hopl, la fin du lien compte de 3 à 40 caractères.</li>
<li><strong>Utilisez des lettres minuscules, des chiffres et des tirets</strong>. Évitez les accents et les espaces, qui passent mal dans beaucoup d'applis.</li>
<li><strong>Décrivez la destination</strong>, pas vous-même : <em>/tarifs</em> dit plus que <em>/lien1</em>.</li>
<li><strong>Évitez les lettres qui se confondent</strong> à l'écrit, comme un l minuscule et un I majuscule, ou un 0 et un O.</li>
<li><strong>Pensez à l'oral</strong> : si vous devez épeler le lien au téléphone, un mot simple fait gagner du temps.</li></ul>
<h3>Exemples de noms qui fonctionnent</h3>
<ul><li>Pour une candidature : <em>/cv-marie</em>, <em>/portfolio</em></li>
<li>Pour un commerce : <em>/menu</em>, <em>/avis</em>, <em>/horaires</em></li>
<li>Pour une association : <em>/adhesion</em>, <em>/agenda</em></li>
<li>Pour un événement : <em>/mariage-julie-tom</em>, <em>/inscription-tournoi</em></li></ul>
<h2>Suivre les clics d'un lien renommé</h2>
<p>L'autre intérêt d'un lien court, c'est de savoir s'il est utilisé. Hopl compte chaque clic et affiche, pour chaque lien, le total, les clics du jour, ceux des 7 derniers jours et un graphique sur 30 jours. Vous voyez ainsi si votre affiche a été vue, si votre CV a été ouvert après une candidature, ou quel lien marche le mieux.</p>
<p>Astuce : créez un lien différent par support. Par exemple <em>/menu-affiche</em> sur l'affiche de la vitrine et <em>/menu-insta</em> sur Instagram. Les deux mènent à la même page, mais vous saurez d'où viennent les visites.</p>
<h2>Les erreurs à éviter</h2>
<ul><li><strong>Raccourcir un lien qui va changer</strong> : si la page d'origine disparaît, le lien court mènera à une page d'erreur. Vérifiez que l'adresse est stable.</li>
<li><strong>Imprimer sans tester</strong> : une faute de frappe dans le nom et le lien est perdu sur des centaines de flyers.</li>
<li><strong>Utiliser un nom trop générique</strong> comme <em>/test</em> ou <em>/lien</em> : il est souvent déjà pris, et il ne dit rien à ceux qui le reçoivent.</li>
<li><strong>Cacher une destination douteuse</strong> : les services sérieux bloquent les liens vers des arnaques ou des virus. Un lien court doit toujours mener là où il le dit.</li></ul>
<h2>Sur iPhone : le plus simple</h2>
<p>Sur iPhone, le plus pratique est une appli qui garde tous vos liens au même endroit. Hopl est gratuite et sans publicité : collez un lien, choisissez son nom, partagez-le, puis suivez ses clics depuis l'onglet Mes liens. Votre compte se crée avec votre e-mail et un code à 6 chiffres, sans mot de passe, et vous pouvez le supprimer à tout moment.</p>""",
  faq=[('Peut-on renommer un lien court après l\'avoir créé ?', "En général non : le nom fait partie de l'adresse. Le plus simple est de créer un nouveau lien avec le bon nom, puis de supprimer l'ancien s'il n'a pas encore été partagé."),
       ('Le lien renommé mène-t-il à la même page ?', "Oui. Le lien court renvoie simplement vers l'adresse d'origine, sans la modifier."),
       ('Quels caractères peut-on utiliser dans le nom ?', "Dans Hopl, de 3 à 40 caractères : des lettres, des chiffres et des tirets. Évitez les accents et les espaces."),
       ('Raccourcir un lien est-il gratuit ?', "Avec Hopl, oui : raccourcir un lien, le renommer et voir ses clics est gratuit et sans publicité."),
       ('Que se passe-t-il si le nom est déjà pris ?', "L'outil vous prévient. Ajoutez un mot, une ville ou une année pour le rendre unique.")]),
 'en': dict(slug='shorten-a-link-and-rename-it',
  title='How to shorten a link and rename it: a simple guide',
  desc="Shorten a link and rename it with a custom ending: how to do it, how to pick a good name, the mistakes to avoid and how to track the clicks afterwards.",
  h1='How to shorten a link and rename it',
  intro="Turn a long address into a short link with the name of your choice, and see who clicks.",
  body="""<p>Shortening a link and renaming it means turning a long, unreadable address into a short link that ends with a word you choose, for example <strong>hoplien.fr/my-resume</strong> instead of a 120 character address full of numbers and parameters. The short link leads to exactly the same page, but it is easier to read, remember and share.</p>
<p>This guide shows how to do it in practice, how to pick a good name, which mistakes to avoid, and why it is worth tracking the clicks of a renamed link.</p>
<h2>Why rename a short link?</h2>
<p>A classic link shortener gives you a random ending such as <em>x7Kp2</em>. It is short, but it says nothing. A renamed link has three advantages:</p>
<ul><li><strong>It builds trust.</strong> Someone who sees <em>/christmas-menu</em> knows where they are going. Random letters look suspicious, and many people will not click.</li>
<li><strong>It is easy to remember.</strong> You can say it out loud, print it on a poster or add it at the end of a video: people type it without mistakes.</li>
<li><strong>It keeps you organised.</strong> With several links, a clear name lets you find the right one at once: <em>/resume</em>, <em>/portfolio</em>, <em>/club-signup</em>.</li></ul>
<h2>How to shorten and rename a link, step by step</h2>
<p>The method is the same with most tools. With the Hopl app on iPhone, it takes less than a minute:</p>
<ol><li><strong>Copy the long link</strong> from your browser or the app where it is (Share button, then Copy).</li>
<li><strong>Paste it</strong> into the field. In Hopl, a Paste button does it in one tap.</li>
<li><strong>Choose the ending</strong>: the name that appears after the slash. In Hopl, this field appears once you sign in with your email.</li>
<li><strong>Shorten</strong>, then copy or share the short link.</li>
<li><strong>Test it</strong> yourself before printing it or sending it to many people.</li></ol>
<p>If the name is already taken, the tool tells you: just add a word or a year, for example <em>christmas-menu-2027</em>.</p>
<h2>How to choose a good link name</h2>
<ul><li><strong>Keep it short</strong>: one to three words is enough. In Hopl, the ending can be 3 to 40 characters long.</li>
<li><strong>Use lowercase letters, numbers and hyphens</strong>. Avoid accents and spaces, which break in many apps.</li>
<li><strong>Describe the destination</strong>, not yourself: <em>/prices</em> says more than <em>/link1</em>.</li>
<li><strong>Avoid characters that look alike</strong>, such as a lowercase l and a capital I, or 0 and O.</li>
<li><strong>Think about saying it out loud</strong>: a simple word saves time when you have to spell the link on the phone.</li></ul>
<h3>Examples of names that work</h3>
<ul><li>For a job application: <em>/resume-mary</em>, <em>/portfolio</em></li>
<li>For a shop: <em>/menu</em>, <em>/reviews</em>, <em>/opening-hours</em></li>
<li>For a club: <em>/join</em>, <em>/events</em></li>
<li>For an event: <em>/wedding-julia-tom</em>, <em>/tournament-signup</em></li></ul>
<h2>Track the clicks of a renamed link</h2>
<p>The other benefit of a short link is knowing whether it is used. Hopl counts every click and shows, for each link, the total, today's clicks, the last 7 days and a 30 day chart. You can see whether your poster was noticed, whether your resume was opened after an application, or which link works best.</p>
<p>Tip: create one link per channel, for example <em>/menu-poster</em> on the shop window and <em>/menu-insta</em> on Instagram. Both lead to the same page, but you will know where the visits come from.</p>
<h2>Mistakes to avoid</h2>
<ul><li><strong>Shortening a link that will change</strong>: if the original page disappears, the short link leads to an error page.</li>
<li><strong>Printing without testing</strong>: one typo in the name and the link is lost on hundreds of flyers.</li>
<li><strong>Using a generic name</strong> such as <em>/test</em> or <em>/link</em>: it is often taken and tells people nothing.</li>
<li><strong>Hiding a dubious destination</strong>: serious services block links to scams or malware. A short link should always lead where it says.</li></ul>
<h2>On iPhone: the simplest way</h2>
<p>On iPhone, the most convenient option is an app that keeps all your links in one place. Hopl is free with no ads: paste a link, choose its name, share it, then follow its clicks in the Links tab. Your account is created with your email and a 6 digit code, no password, and you can delete it at any time.</p>""",
  faq=[('Can I rename a short link after creating it?', "Usually not: the name is part of the address. The easiest way is to create a new link with the right name and delete the old one if it has not been shared yet."),
       ('Does the renamed link lead to the same page?', "Yes. The short link simply redirects to the original address without changing it."),
       ('Which characters can I use in the name?', "In Hopl, 3 to 40 characters: letters, numbers and hyphens. Avoid accents and spaces."),
       ('Is shortening a link free?', "With Hopl, yes: shortening a link, renaming it and seeing its clicks is free with no ads."),
       ('What if the name is already taken?', "The tool tells you. Add a word, a city or a year to make it unique.")]),
},
]
