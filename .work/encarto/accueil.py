# Génère la page d'accueil Encarto en français (encarto/index.html) et en anglais (encarto/en/index.html)
# 6 déc 2026 : refonte « pro » demandée par Jeremy. Lancer : python3 .work/encarto/accueil.py
import os, html

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "encarto")

T = {
 "lang": ("fr", "en"),
 "title": ("Encarto : la publicité native au milieu des articles", "Encarto: native ads inside the articles people read"),
 "desc": ("Encarto, régie publicitaire en libre-service : une annonce claire au milieu des articles, sans pop-up. Annoncez dès 5 €, ou gagnez de l'argent avec votre site.",
          "Encarto, the self-serve ad network: one clear ad in the middle of articles, no pop-ups. Advertise from €5, or earn money with your website."),
 "canon": ("https://jeremstyke.github.io/encarto/", "https://jeremstyke.github.io/encarto/en/"),
 "root": ("", "../"),
 "here": ("./", "./"),
 "other_href": ("en/", "../"), "other_lang": ("en", "fr"), "other": ("English", "Français"),
 "nav_adv": ("Annonceurs", "Advertisers"), "nav_pub": ("Éditeurs", "Publishers"), "nav_ref": ("Parrainage", "Referrals"), "nav_faq": ("FAQ", "FAQ"),
 "login": ("Connexion", "Log in"),
 "kicker": ("Régie publicitaire en libre-service", "Self-serve ad network"),
 "h1": ("La publicité qui se lit, au milieu des articles.", "Ads that get read, right inside the article."),
 "lead": ("Encarto place une seule annonce claire entre deux paragraphes, là où l'attention est réelle. Les annonceurs paient à l'affichage, les sites touchent 50 % des revenus.",
          "Encarto places one clear ad between two paragraphs, where attention is real. Advertisers pay per impression, websites earn 50% of the revenue."),
 "cta_adv": ("Créer une annonce", "Create an ad"), "cta_pub": ("Monétiser mon site", "Monetize my website"),
 "offer": ("Offre de lancement : 10 € de crédit offerts aux nouveaux annonceurs jusqu'au 31 janvier.", "Launch offer: €10 of free credit for new advertisers until January 31."),
 "art_title": ("Bien choisir sa mangeoire pour l'hiver", "How to choose a bird feeder for winter"),
 "art_p1": ("Quand les températures baissent, les oiseaux du jardin ont besoin d'énergie. Une mangeoire bien placée, à l'abri du vent et des chats, change tout.",
            "When temperatures drop, garden birds need energy. A well-placed feeder, sheltered from wind and cats, makes all the difference."),
 "art_p2": ("Privilégiez un modèle facile à nettoyer et des graines adaptées aux espèces de votre région.", "Choose a model that is easy to clean and seeds suited to the species in your area."),
 "ad_label": ("Sponsorisé", "Sponsored"), "ad_title": ("Graines bio pour oiseaux, livrées chez vous", "Organic bird seed, delivered to your door"),
 "ad_text": ("Mélanges de saison préparés en France. -15 % sur la première commande.", "Seasonal mixes made in France. 15% off your first order."), "ad_cta": ("Voir l'offre", "See the offer"),
 "st_sites": ("sites dans le réseau", "websites in the network"), "st_vues": ("affichages vérifiés sur 30 jours", "verified impressions in 30 days"),
 "st_val": ("des annonces validées à la main", "of ads reviewed by hand"),
 "st_lang": ("langues : français et anglais", "languages: English and French"), "st_min": ("pour lancer une campagne", "to start a campaign"),
 "adv_kick": ("Pour les annonceurs", "For advertisers"),
 "adv_h": ("Votre annonce devant des lecteurs, pas à côté.", "Your ad in front of readers, not beside them."),
 "adv_p": ("Commerce, artisan, application ou site : vous touchez des lecteurs attentifs, sur les thèmes qui comptent pour vous, avec un budget que vous contrôlez au centime.",
           "Shop, local business, app or website: reach attentive readers on the topics that matter to you, with a budget you control to the cent."),
 "adv_s1t": ("Créez votre annonce", "Create your ad"), "adv_s1": ("Un titre, deux lignes, une image et votre lien, avec l'aperçu en direct. Deux minutes suffisent.", "A title, two lines, an image and your link, with a live preview. Two minutes is enough."),
 "adv_s2t": ("Fixez votre prix", "Set your price"), "adv_s2": ("Vous choisissez ce que vous payez pour 1000 affichages, dès 1 €. Les clics ne sont jamais facturés.", "You choose what you pay per 1,000 impressions, from €1. Clicks are never charged."),
 "adv_s3t": ("Suivez vos résultats", "Track your results"), "adv_s3": ("Affichages, clics, coût par clic et crédit restant en direct. Pause ou modification en un clic.", "Impressions, clicks, cost per click and remaining credit, live. Pause or edit in one click."),
 "pub_kick": ("Pour les éditeurs", "For publishers"),
 "pub_h": ("Une ligne de code, 50 % des revenus.", "One line of code, 50% of the revenue."),
 "pub_p": ("Encart discret, sans pop-up ni son, qui respecte vos lecteurs. Aucun minimum de taille ni de visites : un petit blog qui démarre est le bienvenu.",
           "An unobtrusive ad, no pop-ups and no sound, that respects your readers. No minimum size or traffic: a small blog just starting out is welcome."),
 "pub_s1t": ("Inscrivez votre site", "Add your website"), "pub_s1": ("Créez votre compte avec votre e-mail, indiquez votre site et son thème. On le vérifie à la main.", "Sign up with your email, enter your website and its topic. We check it by hand."),
 "pub_s2t": ("Collez le code", "Paste the code"), "pub_s2": ("Une seule ligne avant &lt;/body&gt;. Les encarts se placent tout seuls, de 1 à 3 par page, comme vous le décidez.", "One line before &lt;/body&gt;. Ads place themselves, 1 to 3 per page, as you decide."),
 "pub_s3t": ("Encaissez", "Get paid"), "pub_s3": ("50 % des annonces payantes, 0,05 € les 1000 affichages sur nos propres annonces, et 10 % de parrainage. PayPal dès 10 €.", "50% of paid ads, €0.05 per 1,000 impressions on our own ads, and 10% referral earnings. PayPal from €10."),
 "price_kick": ("Tarifs", "Pricing"), "price_h": ("Simple et transparent.", "Simple and transparent."),
 "p1t": ("Annonceurs", "Advertisers"), "p1big": ("dès 1 €", "from €1"), "p1unit": ("les 1000 affichages", "per 1,000 impressions"),
 "p1l": (["Vous fixez votre prix, annonce validée à la main", "Crédit dès 5 €, sans abonnement, clics gratuits", "Statistiques en direct : affichages, clics, coût par clic", "10 € offerts jusqu'au 31 janvier"],
         ["You set your price, ads reviewed by hand", "Credit from €5, no subscription, clicks free", "Live stats: impressions, clicks, cost per click", "€10 free until January 31"]),
 "p2t": ("Éditeurs", "Publishers"), "p2big": ("50 %", "50%"), "p2unit": ("des revenus publicitaires", "of the ad revenue"),
 "p2l": (["Une ligne de code, aucun minimum de visites", "Encarts où vous voulez, plus flottant et plein écran au choix", "10 % sur les comptes que vous parrainez", "Paiement PayPal dès 10 €"],
         ["One line of code, no minimum traffic", "Ads wherever you want, plus optional floating and full screen", "10% on the accounts you refer", "PayPal payout from €10"]),
 "q_kick": ("Qualité", "Quality"), "q_h": ("Des affichages réels, des annonces propres.", "Real impressions, clean ads."),
 "q1t": ("Validation humaine", "Human review"), "q1": ("Chaque annonce et chaque site sont vérifiés à la main avant toute diffusion.", "Every ad and every website is checked by hand before anything runs."),
 "q2t": ("Anti-fraude", "Anti-fraud"), "q2": ("Navigateur réel, annonce visible au moins une seconde, un lecteur compté une fois par jour. Robots écartés.", "Real browser, ad visible for at least one second, each reader counted once a day. Bots filtered out."),
 "q3t": ("Sans cookie publicitaire", "No ad cookies"), "q3": ("Aucun pistage des lecteurs. On compte seulement les affichages et les clics.", "No reader tracking. We only count impressions and clicks."),
 "q4t": ("Formats respectueux", "Respectful formats"), "q4": ("Pas de son ni de pop-up surprise. Encart flottant et plein écran seulement si l'éditeur les active, toujours fermables. Contenus pour adultes et jeux d'argent refusés.", "No sound, no surprise pop-ups. Floating and full-screen ads only if the publisher turns them on, always closable. Adult content and gambling are refused."),
 "faq_h": ("Questions fréquentes", "Frequently asked questions"),
 "faq": ([
   ("Combien coûte une annonce ?", "Vous payez à l'affichage, au prix que vous fixez pour 1000 affichages, à partir de 1 € (conseillé : 2 €, soit environ 0,20 € par clic). Vous ajoutez le montant que vous voulez à partir de 5 €, et la diffusion s'arrête toute seule quand le crédit est épuisé. En encart flottant ou en plein écran, bien plus visibles, un affichage compte double. Les nouveaux annonceurs reçoivent 10 € offerts jusqu'au 31 janvier, dès que leur première annonce est validée."),
   ("Quels sites peuvent rejoindre Encarto ?", "Tous les sites avec du vrai contenu, en français ou en anglais, lus par de vrais visiteurs. Il n'y a aucun minimum de taille ni de visites. Pas de trafic acheté, pas de pages remplies de liens."),
   ("Combien je gagne avec mon site ?", "50 % de ce que paient les annonceurs (au moins 0,50 € les 1000 affichages), 0,05 € les 1000 affichages sur les annonces d'Encarto quand aucun annonceur n'est disponible (0,20 € pendant 3 mois pour les 10 premiers sites), et 10 % sur les comptes que vous parrainez pendant 12 mois. Les gains deviennent retirables après 30 jours, le temps de vérifier le trafic."),
   ("Comment s'installe Encarto ?", "Une seule ligne de code à coller sur votre site. L'encart se place tout seul dans vos articles, ou exactement où vous voulez (barre latérale, sous un outil...) en collant <code>&lt;div data-encarto-place&gt;&lt;/div&gt;</code>. Il ne s'affiche que s'il y a une annonce. Vous choisissez de 1 à 3 annonces par page, ou aucune, à tout moment."),
   ("Comment Encarto lutte contre la fraude ?", "Chaque affichage est vérifié : navigateur réel, annonce visible au moins une seconde, venue du bon site, un même lecteur compté une fois par jour et par annonce, avec un plafond par lecteur. Si un site triche, il est retiré, ses gains sont annulés et les annonceurs remboursés."),
   ("Y a-t-il un programme de parrainage ?", "Oui : 10 % de ce que dépensent ou rapportent les comptes inscrits avec votre lien, pendant 12 mois. Les annonces d'Encarto affichées sur un site contiennent déjà le lien de son éditeur."),
  ], [
   ("How much does an ad cost?", "You pay per impression, at the price you set per 1,000 impressions, from €1 (suggested: €2, roughly €0.20 per click). You add any amount from €5, and your ad stops on its own when the credit runs out. As a floating or full-screen ad, which are much more visible, an impression counts double. New advertisers get €10 of free credit until January 31, as soon as their first ad is approved."),
   ("Which websites can join Encarto?", "Any website with real content, in English or French, read by real visitors. There is no minimum size or traffic. No bought traffic, no pages stuffed with links."),
   ("How much can I earn with my website?", "50% of what advertisers pay (at least €0.50 per 1,000 impressions), €0.05 per 1,000 impressions on Encarto's own ads when no advertiser is available (€0.20 for 3 months for the first 10 websites), and 10% on the accounts you refer for 12 months. Earnings can be withdrawn after 30 days, the time needed to check the traffic."),
   ("How do I install Encarto?", "Just one line of code to paste on your website. The ad places itself in your articles, or exactly where you want (sidebar, under a tool...) by pasting <code>&lt;div data-encarto-place&gt;&lt;/div&gt;</code>. It only shows when there is an ad. You choose 1 to 3 ads per page, or none, at any time."),
   ("How does Encarto fight fraud?", "Every impression is checked: real browser, ad visible for at least one second, coming from the right website, each reader counted once per day and per ad, with a cap per reader. If a website cheats, it is removed, its earnings are cancelled and advertisers are refunded."),
   ("Is there a referral program?", "Yes: 10% of what the accounts that sign up with your link spend or earn, for 12 months. Encarto's own ads shown on a website already carry its publisher's link."),
  ]),
 "faq_more": ("Tout savoir sur le parrainage", "All about referrals"),
 "end_h": ("Prêt à commencer ?", "Ready to start?"),
 "end_p": ("Créer un compte prend une minute : une adresse e-mail suffit, sans mot de passe.", "Creating an account takes a minute: an email address is enough, no password."),
 "c_h": ("Une autre question ?", "Another question?"),
 "c_p": ("Écrivez-nous, on vous répond par e-mail.", "Write to us and we'll reply by email."),
 "f_nom": ("Votre nom", "Your name"), "f_mail": ("Votre e-mail", "Your email"), "f_msg": ("Votre message", "Your message"), "f_send": ("Envoyer", "Send"),
 "f_priv": ("Vos coordonnées servent uniquement à vous répondre.", "Your details are only used to reply to you."),
 "m_need": ("Indiquez votre e-mail et votre message.", "Enter your email and your message."),
 "m_wait": ("Envoi en cours...", "Sending..."), "m_ok": ("Merci, votre message est bien envoyé.", "Thanks, your message has been sent."),
 "m_lim": ("Vous avez déjà envoyé plusieurs messages aujourd'hui.", "You have already sent several messages today."), "m_err": ("L'envoi n'a pas marché. Réessayez.", "Sending failed. Please try again."),
 "ft_tag": ("La publicité native, simple et honnête.", "Simple, honest native advertising."),
 "ft_c1": ("Annonceurs", "Advertisers"), "ft_c2": ("Éditeurs", "Publishers"), "ft_c3": ("Encarto", "Encarto"),
 "ft_adv1": ("Créer une annonce", "Create an ad"), "ft_adv2": ("Espace annonceur", "Advertiser dashboard"),
 "ft_pub1": ("Inscrire mon site", "Add my website"), "ft_pub2": ("Espace éditeur", "Publisher dashboard"),
 "ft_ref": ("Parrainage", "Referrals"), "ft_legal": ("Mentions légales", "Legal notice"), "ft_contact": ("Contact", "Contact"),
 "ex_title": ("Gagnez de l'argent avec votre site", "Earn money with your website"),
 "ex_text": ("Un encart Encarto, au milieu d'un article.", "An Encarto ad, in the middle of an article."),
 "cap": ("L'encart se place tout seul dans vos articles, ou là où vous voulez : barre latérale, sous un outil, en bas de page. Il s'adapte à la largeur.", "The ad places itself in your articles, or wherever you want: sidebar, under a tool, bottom of the page. It adapts to the width."),
 "d_art": ("Dans un article", "Inside an article"), "d_side": ("Dans la barre latérale", "In the sidebar"),
 "ad1t": ("Faites connaître votre activité", "Get your business seen"),
 "ad1x": ("Une annonce au milieu des articles, comme celle-ci. Vous payez à l'affichage, au prix que vous fixez.", "An ad in the middle of articles, like this one. You pay per impression, at the price you set."),
 "ad1c": ("Créer mon annonce", "Create my ad"),
 "ad2t": ("Gagnez de l'argent avec votre site", "Earn money with your website"),
 "ad2x": ("Une ligne de code et vous touchez 50 % des revenus des annonces.", "One line of code and you earn 50% of the ad revenue."),
 "ad2c": ("Inscrire mon site", "Add my website"),
 "nav_fmt": ("Formats", "Formats"), "fm_h": ("Nos formats", "Our formats"),
 "fm1t": ("Dans l'article", "In the article"), "fm1": ("Entre deux paragraphes, placé automatiquement.", "Between two paragraphs, placed automatically."),
 "fm2t": ("À l'emplacement choisi", "In a chosen slot"), "fm2": ("Barre latérale, sous un outil, bas de page.", "Sidebar, under a tool, bottom of the page."),
 "fm3t": ("Flottant", "Floating"), "fm3": ("Petite barre en bas ou en haut, fermable.", "Small bar at the bottom or top, closable."),
 "fm4t": ("Plein écran", "Full screen"), "fm4": ("Entre deux pages, fermable tout de suite.", "Between two pages, closable right away."),
 "fm_all": ("Voir tous les formats en détail", "See all formats in detail"),
 "nbfmt": ("fr-FR", "en-GB"),
}


CSS = """
:root{--ink:#111827;--txt:#4B5563;--mut:#6B7280;--line:#E5E7EB;--soft:#F9FAFB;--br:#0E7C6B;--brd:#0A5E51}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--txt);font:16px/1.65 "Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--br)}h1,h2,h3{color:var(--ink);margin:0;letter-spacing:-.02em}
.w{max-width:960px;margin:0 auto;padding:0 20px}
.top{border-bottom:1px solid var(--line)}
.top .w{display:flex;align-items:center;justify-content:space-between;height:60px;gap:12px}
.logo{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:19px;color:var(--ink);text-decoration:none}
.logo i{width:22px;height:15px;border-radius:4px;background:var(--br);position:relative;display:inline-block}
.logo i:after{content:"";position:absolute;left:4px;right:4px;top:4px;height:2px;background:#fff;border-radius:2px;box-shadow:0 4px 0 #fff}
.r{display:flex;align-items:center;gap:16px;font-size:14px}
.r a{color:var(--txt);text-decoration:none;font-weight:500}.r a:hover{color:var(--ink)}
.r .on{color:var(--ink);font-weight:600}
.sep{color:var(--line)}
.bt{display:inline-block;font:inherit;font-weight:600;font-size:15px;text-decoration:none;border-radius:8px;padding:11px 18px;border:1px solid transparent}
.bt.p{background:var(--ink);color:#fff}.bt.p:hover{background:#000}
.bt.o{border-color:var(--line);color:var(--ink);background:#fff}.bt.o:hover{border-color:#9CA3AF}
a:focus-visible,.bt:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--br);outline-offset:3px}
.hero{padding:64px 0 48px}
h1{font-size:clamp(30px,5vw,46px);line-height:1.12;font-weight:700;max-width:16em}
.lead{font-size:17px;margin:16px 0 26px;max-width:36em}
.ctas{display:flex;flex-wrap:wrap;gap:10px}
.offer{margin:20px 0 0;font-size:14px;color:var(--mut)}.offer b{color:var(--br);font-weight:600}
.demo{margin:48px 0 0}
.ln{height:9px;border-radius:5px;background:#EEF0F3;margin:0 0 10px}
.demo{display:grid;gap:28px;align-items:start}
.dl{font-size:12px;font-weight:600;color:var(--mut);margin:0 0 10px}
.encarto{margin:18px 0;border:1px solid rgba(127,127,127,.28);border-radius:12px;overflow:hidden;background:rgba(127,127,127,.05);box-shadow:0 4px 16px rgba(0,0,0,.08);container-type:inline-size;color:var(--ink)}
.side .encarto{margin:0}
.enc-a{display:grid;grid-template-columns:1fr}
.enc-i{position:relative;display:block}.enc-i:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.28))}
.enc-o{position:absolute;right:10px;top:9px;z-index:1;background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px}
.encarto img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover}
.enc-b{display:block;padding:12px 14px 14px}
.enc-t{display:block;font-weight:700;font-size:16px;line-height:1.3;margin:0 0 4px}
.enc-x{display:block;font-size:14px;line-height:1.45;margin:0 0 10px;color:var(--txt)}
.enc-c{display:inline-block;padding:6px 13px;border:1.5px solid currentColor;border-radius:999px;font-weight:600;font-size:13px}
@container (min-width:520px){.enc-a{grid-template-columns:240px 1fr;align-items:center}.enc-i{margin:12px 0 12px 12px;border-radius:8px;overflow:hidden}}
.cap{font-size:13px;color:var(--mut);margin:6px 0 0}
.sc{padding:56px 0;border-top:1px solid var(--line)}
h2{font-size:clamp(22px,3vw,28px);font-weight:700;margin:0 0 24px}
.two{display:grid;gap:40px}
.col h3{font-size:14px;font-weight:600;color:var(--mut);margin:0 0 6px}
.col .big{display:block;font-size:30px;font-weight:700;color:var(--ink);letter-spacing:-.02em;line-height:1.2}
.col .u{display:block;color:var(--mut);font-size:15px;margin:0 0 16px}
.col ul{margin:0 0 20px;padding:0 0 0 18px}.col li{margin:0 0 6px}
.q{display:grid;gap:22px}.q h3{font-size:16px;margin:0 0 4px}.q p{margin:0;font-size:15px}
.faq{max-width:720px}
details{border-bottom:1px solid var(--line)}
summary{cursor:pointer;list-style:none;font-weight:600;color:var(--ink);padding:16px 28px 16px 0;position:relative}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";position:absolute;right:4px;top:13px;font-size:22px;font-weight:400;color:var(--mut)}
details[open] summary:after{content:"\2212"}
details p{margin:0 0 16px;font-size:15px}
form{max-width:520px}
label{display:block;font-weight:500;font-size:14px;color:var(--ink);margin:0 0 12px}
input,textarea{display:block;width:100%;margin-top:5px;font:inherit;font-size:16px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;color:var(--ink)}
textarea{min-height:100px;resize:vertical}
.msg{margin:10px 0 0;font-size:14px;font-weight:500}.msg.ok{color:var(--br)}.msg.err{color:#B91C1C}
footer{border-top:1px solid var(--line);padding:28px 0;font-size:14px;color:var(--mut)}
footer .w{display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between}
footer nav{display:flex;flex-wrap:wrap;gap:8px 18px}footer a{color:var(--mut);text-decoration:none}footer a:hover{color:var(--ink)}
.fm4{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.fm{display:block;text-decoration:none;color:var(--txt)}.fm b{display:block;color:var(--ink);font-size:15px;margin:10px 0 2px}.fm>span:not(.mini){display:block;font-size:14px;line-height:1.45}
.fm:hover b{text-decoration:underline}
.mini{position:relative;display:block;height:150px;border:1px solid var(--line);border-radius:14px;background:#fff;padding:16px 14px;overflow:hidden}
.mini i{display:block;height:7px;border-radius:4px;background:#E9ECF0;margin:0 0 8px}
.mini b{display:block;margin:0}
.m-art b{height:34px;border-radius:6px;background:#D7EEE8;border:1px solid #9FD3C6;margin:6px 0 12px}
.m-side{padding-right:42%}.m-side b{position:absolute;right:12px;top:16px;width:34%;height:70px;border-radius:6px;background:#D7EEE8;border:1px solid #9FD3C6}
.m-fl b{position:absolute;left:10px;right:10px;bottom:10px;height:22px;border-radius:6px;background:#D7EEE8;border:1px solid #9FD3C6;box-shadow:0 4px 10px rgba(0,0,0,.08)}
.m-pe:after{content:"";position:absolute;inset:0;background:rgba(17,24,39,.45)}.m-pe b{position:absolute;z-index:1;left:22%;right:22%;top:24px;bottom:24px;border-radius:8px;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.2)}
.m-pe b:before{content:"";position:absolute;left:8px;right:8px;top:8px;height:45%;border-radius:5px;background:#D7EEE8}
@media(min-width:720px){.fm4{grid-template-columns:repeat(4,1fr)}.demo{grid-template-columns:1fr 240px}.two{grid-template-columns:1fr 1fr}.q{grid-template-columns:1fr 1fr}.hero{padding:96px 0 64px}}
"""

def page(i):
    t = lambda k: T[k][i]
    fr_href, en_href = ("./", "en/") if i == 0 else ("../", "./")
    img = t("root") + ("pub-gagner.png" if i == 0 else "pub-gagner-en.png")
    A = [(t("ad1t"), t("ad1x"), t("ad1c"), t("root") + ("pub-annoncer.png" if i == 0 else "pub-annoncer-en.png")),
         (t("ad2t"), t("ad2x"), t("ad2c"), t("root") + ("pub-gagner.png" if i == 0 else "pub-gagner-en.png"))]
    def ad(k):
        ti, tx, c, im = A[k]
        return (f'<aside class="encarto"><span class="enc-a"><span class="enc-i"><img src="{im}" alt="" loading="lazy"><span class="enc-o">{t("ad_label")}</span></span>'
                f'<span class="enc-b"><span class="enc-t">{ti}</span><span class="enc-x">{tx}</span><span class="enc-c">{c}</span></span></span></aside>')
    li = lambda arr: "".join(f"<li>{x}</li>" for x in arr)
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in t("faq")[:4])
    lang = (f'<a href="{fr_href}" hreflang="fr" lang="fr"{" class=on" if i == 0 else ""}>FR</a><span class="sep">|</span>'
            f'<a href="{en_href}" hreflang="en" lang="en"{" class=on" if i == 1 else ""}>EN</a>')
    return f"""<!doctype html>
<html lang="{t('lang')}">
<head>
<meta charset="utf-8">
<script>/* Encarto : langue du visiteur (FR si navigateur en français, sinon EN), choix mémorisé */(function(){{var k='enc_lang',m=location.pathname.match(/^(.*?\\/encarto\\/)(en\\/)?(.*)$/);if(!m)return;var en=!!m[2],fr=m[1]+m[3],enu=m[1]+'en/'+m[3],q=location.search+location.hash;function lier(){{document.querySelectorAll('a[data-l]').forEach(function(a){{var e=a.getAttribute('data-l')==='en';a.href=(e?enu:fr)+q;if(e===en)a.className='on'}})}}document.addEventListener('click',function(e){{var a=e.target.closest&&e.target.closest('a[hreflang]');if(a)try{{localStorage.setItem(k,a.getAttribute('hreflang'))}}catch(x){{}}}},true);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lier);else lier();try{{if(localStorage.getItem(k)||/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent))return}}catch(x){{return}}var l=((navigator.languages&&navigator.languages[0])||navigator.language||'fr').slice(0,2).toLowerCase();if(l!=='fr'&&!en)location.replace(enu+q);else if(l==='fr'&&en)location.replace(fr+q)}})();</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t('title')}</title>
<meta name="description" content="{html.escape(t('desc'))}">
<link rel="canonical" href="{t('canon')}">
<link rel="alternate" hreflang="fr" href="https://jeremstyke.github.io/encarto/">
<link rel="alternate" hreflang="en" href="https://jeremstyke.github.io/encarto/en/">
<meta property="og:title" content="{html.escape(t('title'))}">
<meta property="og:description" content="{html.escape(t('desc'))}">
<meta property="og:image" content="https://jeremstyke.github.io/encarto/og.png">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='2' y='6' width='28' height='20' rx='5' fill='%230E7C6B'/%3E%3Crect x='8' y='12' width='16' height='2.5' rx='1.2' fill='%23fff'/%3E%3Crect x='8' y='17.5' width='16' height='2.5' rx='1.2' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<header class="top"><div class="w">
<a class="logo" href="./"><i aria-hidden="true"></i>encarto</a>
<div class="r"><a href="formats/">{t('nav_fmt')}</a>{lang}<a href="compte/" style="margin-left:6px">{t('login')}</a></div>
</div></header>
<main>
<section class="hero"><div class="w">
<h1>{t('h1')}</h1>
<p class="lead">{t('lead')}</p>
<div class="ctas"><a class="bt p" href="compte/">{t('cta_adv')}</a><a class="bt o" href="editeur/">{t('cta_pub')}</a></div>
<p class="offer"><b>{t('offer')}</b></p>
<div class="demo" aria-hidden="true">
<div class="art"><p class="dl">{t('d_art')}</p>
<div class="ln" style="width:92%"></div><div class="ln" style="width:100%"></div><div class="ln" style="width:70%"></div>
{ad(0)}
<div class="ln" style="width:96%"></div><div class="ln" style="width:58%"></div></div>
<div class="side"><p class="dl">{t('d_side')}</p>{ad(1)}</div>
</div>
<p class="cap">{t('cap')}</p></div>
</div></section>

<section class="sc" id="formats"><div class="w">
<h2>{t('fm_h')}</h2>
<div class="fm4">
<a class="fm" href="formats/#article"><span class="mini m-art"><i></i><i></i><b></b><i></i></span><b>{t('fm1t')}</b><span>{t('fm1')}</span></a>
<a class="fm" href="formats/#emplacement"><span class="mini m-side"><i></i><i></i><i></i><b></b></span><b>{t('fm2t')}</b><span>{t('fm2')}</span></a>
<a class="fm" href="formats/#flottant"><span class="mini m-fl"><i></i><i></i><i></i><b></b></span><b>{t('fm3t')}</b><span>{t('fm3')}</span></a>
<a class="fm" href="formats/#plein-ecran"><span class="mini m-pe"><i></i><i></i><i></i><b></b></span><b>{t('fm4t')}</b><span>{t('fm4')}</span></a>
</div>
<p style="margin:22px 0 0;font-size:15px"><a href="formats/">{t('fm_all')}</a></p>
</div></section>

<section class="sc" id="tarifs"><div class="w two">
<div class="col"><h3>{t('adv_kick')}</h3><span class="big">{t('p1big')}</span><span class="u">{t('p1unit')}</span><ul>{li(t('p1l'))}</ul><a class="bt p" href="compte/">{t('cta_adv')}</a></div>
<div class="col"><h3>{t('pub_kick')}</h3><span class="big">{t('p2big')}</span><span class="u">{t('p2unit')}</span><ul>{li(t('p2l'))}</ul><a class="bt o" href="editeur/">{t('cta_pub')}</a></div>
</div></section>

<section class="sc"><div class="w">
<h2>{t('q_h')}</h2>
<div class="q">
<div><h3>{t('q1t')}</h3><p>{t('q1')}</p></div>
<div><h3>{t('q2t')}</h3><p>{t('q2')}</p></div>
<div><h3>{t('q3t')}</h3><p>{t('q3')}</p></div>
<div><h3>{t('q4t')}</h3><p>{t('q4')}</p></div>
</div>
</div></section>

<section class="sc" id="faq"><div class="w">
<h2>{t('faq_h')}</h2>
<div class="faq">{faq}<p style="margin:18px 0 0;font-size:15px"><a href="parrainage/">{t('faq_more')}</a></p></div>
</div></section>

<section class="sc" id="contact"><div class="w">
<h2 style="margin-bottom:6px">{t('c_h')}</h2><p style="margin:0 0 20px">{t('c_p')}</p>
<form id="f" novalidate>
<label>{t('f_nom')}<input name="nom" autocomplete="name" maxlength="120"></label>
<label>{t('f_mail')}<input name="email" type="email" autocomplete="email" required maxlength="160"></label>
<label>{t('f_msg')}<textarea name="message" required maxlength="2000"></textarea></label>
<button class="bt p" type="submit">{t('f_send')}</button>
<p class="msg" id="m" role="status" aria-live="polite"></p>
<p style="font-size:13px;color:var(--mut);margin:10px 0 0">{t('f_priv')}</p>
</form>
</div></section>
</main>

<footer><div class="w">
<span>Encarto</span>
<nav><a href="formats/">{t('nav_fmt')}</a><a href="compte/">{t('ft_adv2')}</a><a href="editeur/">{t('ft_pub2')}</a><a href="parrainage/">{t('ft_ref')}</a><a href="mentions-legales/">{t('ft_legal')}</a></nav>
</div></footer>
<script>
(function(){{var p=new URLSearchParams(location.search).get('p');if(p)try{{localStorage.setItem('enc_p',p)}}catch(e){{}}}})();
(function(){{
  var API='https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto';
  var f=document.getElementById('f'),m=document.getElementById('m');
  f.addEventListener('submit',function(e){{
    e.preventDefault();
    var d=new FormData(f),email=(d.get('email')||'').trim(),msg=(d.get('message')||'').trim();
    if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)||!msg){{m.className='msg err';m.textContent={t('m_need')!r};return;}}
    var b=f.querySelector('button');b.disabled=true;m.className='msg';m.textContent={t('m_wait')!r};
    fetch(API+'?a=demande',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify({{nom:d.get('nom'),email:email,site:'',message:'[Question {t('lang')}] '+msg}})}})
      .then(function(r){{return r.json()}}).then(function(j){{
        if(j&&j.ok){{f.reset();m.className='msg ok';m.textContent={t('m_ok')!r};}}
        else{{m.className='msg err';m.textContent=j&&j.err==='limite'?{t('m_lim')!r}:{t('m_err')!r};}}
      }}).catch(function(){{m.className='msg err';m.textContent={t('m_err')!r};}}).then(function(){{b.disabled=false}});
  }});
}})();
</script>
<script src="/encarto/ia.js" defer></script>
</body>
</html>
"""

for i, dst in ((0, "index.html"), (1, "en/index.html")):
    p = os.path.join(ROOT, dst)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(page(i))
print("accueil FR et EN générés")
