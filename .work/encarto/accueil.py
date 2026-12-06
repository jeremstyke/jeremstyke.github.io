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
 "p2l": (["Une ligne de code, aucun minimum de visites", "1 à 3 encarts par page, sans pop-up", "10 % sur les comptes que vous parrainez", "Paiement PayPal dès 10 €"],
         ["One line of code, no minimum traffic", "1 to 3 ads per page, no pop-ups", "10% on the accounts you refer", "PayPal payout from €10"]),
 "q_kick": ("Qualité", "Quality"), "q_h": ("Des affichages réels, des annonces propres.", "Real impressions, clean ads."),
 "q1t": ("Validation humaine", "Human review"), "q1": ("Chaque annonce et chaque site sont vérifiés à la main avant toute diffusion.", "Every ad and every website is checked by hand before anything runs."),
 "q2t": ("Anti-fraude", "Anti-fraud"), "q2": ("Navigateur réel, annonce visible au moins une seconde, un lecteur compté une fois par jour. Robots écartés.", "Real browser, ad visible for at least one second, each reader counted once a day. Bots filtered out."),
 "q3t": ("Sans cookie publicitaire", "No ad cookies"), "q3": ("Aucun pistage des lecteurs. On compte seulement les affichages et les clics.", "No reader tracking. We only count impressions and clicks."),
 "q4t": ("Formats respectueux", "Respectful formats"), "q4": ("Pas de pop-up, pas d'interstitiel, pas de son. Contenus pour adultes et jeux d'argent refusés.", "No pop-ups, no interstitials, no sound. Adult content and gambling are refused."),
 "faq_h": ("Questions fréquentes", "Frequently asked questions"),
 "faq": ([
   ("Combien coûte une annonce ?", "Vous payez à l'affichage, au prix que vous fixez pour 1000 affichages, à partir de 1 € (conseillé : 2 €, soit environ 0,20 € par clic). Vous ajoutez le montant que vous voulez à partir de 5 €, et la diffusion s'arrête toute seule quand le crédit est épuisé. Les nouveaux annonceurs reçoivent 10 € offerts jusqu'au 31 janvier, dès que leur première annonce est validée."),
   ("Quels sites peuvent rejoindre Encarto ?", "Tous les sites avec du vrai contenu, en français ou en anglais, lus par de vrais visiteurs. Il n'y a aucun minimum de taille ni de visites. Pas de trafic acheté, pas de pages remplies de liens."),
   ("Combien je gagne avec mon site ?", "50 % de ce que paient les annonceurs (au moins 0,50 € les 1000 affichages), 0,05 € les 1000 affichages sur les annonces d'Encarto quand aucun annonceur n'est disponible (0,20 € pendant 3 mois pour les 10 premiers sites), et 10 % sur les comptes que vous parrainez pendant 12 mois. Les gains deviennent retirables après 30 jours, le temps de vérifier le trafic."),
   ("Comment s'installe Encarto ?", "Une seule ligne de code à coller sur votre site. L'encart se place tout seul dans vos articles et ne s'affiche que s'il y a une annonce. Vous choisissez de 1 à 3 annonces par page, ou aucune, à tout moment."),
   ("Comment Encarto lutte contre la fraude ?", "Chaque affichage est vérifié : navigateur réel, annonce visible au moins une seconde, venue du bon site, un même lecteur compté une fois par jour et par annonce, avec un plafond par lecteur. Si un site triche, il est retiré, ses gains sont annulés et les annonceurs remboursés."),
   ("Y a-t-il un programme de parrainage ?", "Oui : 10 % de ce que dépensent ou rapportent les comptes inscrits avec votre lien, pendant 12 mois. Les annonces d'Encarto affichées sur un site contiennent déjà le lien de son éditeur."),
  ], [
   ("How much does an ad cost?", "You pay per impression, at the price you set per 1,000 impressions, from €1 (suggested: €2, roughly €0.20 per click). You add any amount from €5, and your ad stops on its own when the credit runs out. New advertisers get €10 of free credit until January 31, as soon as their first ad is approved."),
   ("Which websites can join Encarto?", "Any website with real content, in English or French, read by real visitors. There is no minimum size or traffic. No bought traffic, no pages stuffed with links."),
   ("How much can I earn with my website?", "50% of what advertisers pay (at least €0.50 per 1,000 impressions), €0.05 per 1,000 impressions on Encarto's own ads when no advertiser is available (€0.20 for 3 months for the first 10 websites), and 10% on the accounts you refer for 12 months. Earnings can be withdrawn after 30 days, the time needed to check the traffic."),
   ("How do I install Encarto?", "Just one line of code to paste on your website. The ad places itself in your articles and only shows when there is an ad. You choose 1 to 3 ads per page, or none, at any time."),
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
 "nbfmt": ("fr-FR", "en-GB"),
}

ICON = {
 "check": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 "eye": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>',
 "shield": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.4-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5.1-7.5-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8.6 12.2l2.4 2.4 4.4-4.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 "lock": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>',
 "calm": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M7 10h10M7 14h6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
}

CSS = """
:root{--ink:#0F1B2A;--txt:#3B4858;--mut:#6A7684;--line:#E3E8EE;--bg:#fff;--soft:#F4F7F6;--br:#0E7C6B;--brd:#0A5E51;--tint:#E6F2EF;--r:16px}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--txt);font:16.5px/1.6 "Manrope",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--br)}h1,h2,h3{color:var(--ink);margin:0;letter-spacing:-.02em}
.w{max-width:1120px;margin:0 auto;padding:0 22px}
.top{position:sticky;top:0;z-index:5;background:rgba(255,255,255,.92);backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid var(--line)}
.top .w{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.logo{display:inline-flex;align-items:center;gap:9px;font-weight:800;font-size:21px;color:var(--ink);text-decoration:none;letter-spacing:-.02em}
.logo i{width:26px;height:18px;border-radius:5px;background:var(--br);position:relative;display:inline-block}
.logo i:after{content:"";position:absolute;left:5px;right:5px;top:5px;height:2px;background:#fff;border-radius:2px;box-shadow:0 5px 0 #fff}
nav.m{display:none;gap:26px}nav.m a{color:var(--txt);text-decoration:none;font-weight:600;font-size:15px}nav.m a:hover{color:var(--ink)}
.r{display:flex;align-items:center;gap:12px}
.lang{display:inline-flex;background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:3px}
.lang a{font-weight:700;font-size:13px;letter-spacing:.02em;color:var(--mut);text-decoration:none;padding:5px 11px;border-radius:999px;line-height:1.2}
.lang a:hover{color:var(--ink)}
.lang a[aria-current]{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(15,27,42,.12)}
.bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:700;font-size:15.5px;text-decoration:none;border-radius:11px;padding:12px 20px;border:1.5px solid transparent;cursor:pointer;transition:background .15s,border-color .15s}
.bt.p{background:var(--br);color:#fff}.bt.p:hover{background:var(--brd)}
.bt.o{border-color:#C9D2DC;color:var(--ink);background:#fff}.bt.o:hover{border-color:var(--ink)}
.bt.s{padding:8px 14px;font-size:14px}
a:focus-visible,.bt:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--br);outline-offset:3px}
.hero{padding:56px 0 40px}.hero .w{display:grid;gap:44px;align-items:center}
.k{display:inline-block;font-weight:700;font-size:14px;color:var(--br);margin:0 0 14px}
h1{font-size:clamp(34px,5.6vw,56px);line-height:1.06;font-weight:800;letter-spacing:-.035em}
.lead{font-size:clamp(17px,1.8vw,19px);margin:20px 0 28px;max-width:34em}
.ctas{display:flex;flex-wrap:wrap;gap:12px}
.offer{display:flex;gap:10px;align-items:flex-start;margin:22px 0 0;font-size:14.5px;font-weight:600;color:var(--brd)}
.offer b{display:inline-block;background:var(--tint);border-radius:6px;padding:1px 7px;margin-right:2px}
.shot{background:var(--soft);border-radius:22px;padding:22px;border:1px solid var(--line)}
.br{background:#fff;border-radius:14px;box-shadow:0 18px 50px rgba(15,27,42,.10);overflow:hidden}
.bar{display:flex;align-items:center;gap:6px;padding:10px 14px;border-bottom:1px solid var(--line);background:#FAFBFC}
.bar i{width:9px;height:9px;border-radius:50%;background:#D9DFE6}.bar span{margin-left:10px;flex:1;height:22px;border-radius:6px;background:#EEF2F5}
.art{padding:20px 22px 24px;font-size:14.5px;line-height:1.6}
.art h3{font-size:19px;margin:0 0 10px;letter-spacing:-.01em}.art p{margin:0 0 12px;color:#4A5768}
.ad{border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:14px 0;display:grid;grid-template-columns:110px 1fr;background:#fff;box-shadow:0 0 0 4px var(--tint)}
.ad .im{background:linear-gradient(135deg,#C7E3DA,#EAF1E8);position:relative}
.ad .im:after{content:"";position:absolute;inset:22% 24%;border-radius:50%;background:radial-gradient(circle at 40% 40%,#F2C36B,#D9932E)}
.ad .bd{padding:11px 13px 13px}.ad small{display:block;font-size:11.5px;color:var(--mut);margin-bottom:2px}
.ad b{display:block;color:var(--ink);font-size:14.5px;line-height:1.3;margin-bottom:3px}.ad .x{font-size:13px;color:#4A5768;margin:0 0 8px}
.ad .c{display:inline-block;font-size:12.5px;font-weight:700;color:#fff;background:var(--ink);border-radius:7px;padding:4px 10px}
.stats{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:#fff}
.stats .w{display:grid;grid-template-columns:1fr 1fr;gap:0}
.st{padding:22px 10px}.st b{display:block;font-size:30px;font-weight:800;color:var(--ink);letter-spacing:-.02em;line-height:1.1}.st span{font-size:14px;color:var(--mut)}
sec,section{display:block}
.sc{padding:76px 0}.sc.g{background:var(--soft)}
.hd{max-width:40em;margin:0 0 34px}.hd h2{font-size:clamp(27px,3.6vw,38px);line-height:1.12;font-weight:800;letter-spacing:-.03em}.hd p{margin:14px 0 0;font-size:17px}
.steps{display:grid;gap:16px;counter-reset:s}
.step{background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:22px}
.step:before{counter-increment:s;content:counter(s);display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;background:var(--tint);color:var(--brd);font-weight:800;font-size:15px;margin-bottom:12px}
.step h3{font-size:18px;margin:0 0 6px}.step p{margin:0;font-size:15.5px}
.more{margin:24px 0 0}
.prices{display:grid;gap:18px}
.pc{background:#fff;border:1px solid var(--line);border-radius:20px;padding:28px}
.pc.f{border:2px solid var(--br)}
.pc h3{font-size:16px;color:var(--mut);font-weight:700}.pc .big{display:block;font-size:44px;font-weight:800;color:var(--ink);letter-spacing:-.03em;margin:8px 0 0;line-height:1}
.pc .u{display:block;color:var(--mut);margin:6px 0 18px}
.pc ul{list-style:none;margin:0 0 22px;padding:0}.pc li{display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line);font-size:15.5px}
.pc li svg{width:20px;height:20px;flex:none;color:var(--br);margin-top:2px}
.q{display:grid;gap:16px}
.qi{background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:22px}
.qi svg{width:28px;height:28px;color:var(--br);margin-bottom:10px}.qi h3{font-size:17px;margin:0 0 6px}.qi p{margin:0;font-size:15px}
.faq{max-width:780px}
details{border-bottom:1px solid var(--line);padding:4px 0}
summary{cursor:pointer;list-style:none;font-weight:700;color:var(--ink);font-size:17px;padding:16px 34px 16px 0;position:relative}
summary::-webkit-details-marker{display:none}
summary:after{content:"";position:absolute;right:6px;top:24px;width:10px;height:10px;border-right:2px solid var(--mut);border-bottom:2px solid var(--mut);transform:rotate(45deg);transition:transform .2s}
details[open] summary:after{transform:rotate(-135deg);top:28px}
details p{margin:0 0 18px;max-width:44em}
.end{background:var(--ink);color:#C9D3DE;border-radius:24px;padding:44px 30px;text-align:left}
.end h2{color:#fff;font-size:clamp(26px,3.4vw,36px);font-weight:800;letter-spacing:-.03em}.end p{margin:12px 0 24px;font-size:17px}
.end .bt.o{background:transparent;color:#fff;border-color:#4A5A6E}.end .bt.o:hover{border-color:#fff}
.ct{display:grid;gap:28px}
form{background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:22px}
label{display:block;font-weight:600;font-size:14.5px;color:var(--ink);margin:0 0 12px}
input,textarea{display:block;width:100%;margin-top:6px;font:inherit;font-size:16px;padding:11px 13px;border:1px solid #C9D2DC;border-radius:10px;color:var(--ink);background:#fff}
textarea{min-height:110px;resize:vertical}
.msg{margin:12px 0 0;font-weight:600;font-size:15px}.msg.ok{color:var(--br)}.msg.err{color:#B3261E}
footer{border-top:1px solid var(--line);padding:46px 0 34px;font-size:14.5px}
footer .w{display:grid;gap:28px}footer h4{margin:0 0 10px;color:var(--ink);font-size:14px}
footer ul{list-style:none;margin:0;padding:0}footer li{margin:0 0 6px}footer a{color:var(--txt);text-decoration:none}footer a:hover{color:var(--ink);text-decoration:underline}
footer .tag{color:var(--mut);margin:8px 0 0;max-width:22em}
@media(min-width:720px){.stats .w{grid-template-columns:repeat(4,1fr)}.steps,.q{grid-template-columns:repeat(3,1fr)}.prices{grid-template-columns:1fr 1fr}.q{grid-template-columns:1fr 1fr}.ct{grid-template-columns:1fr 1.2fr}footer .w{grid-template-columns:2fr 1fr 1fr 1fr}.end{padding:56px}}
@media(min-width:980px){nav.m{display:flex}.hero .w{grid-template-columns:1.05fr .95fr}.hero{padding:76px 0 64px}.q{grid-template-columns:repeat(4,1fr)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
"""

def page(i):
    t = lambda k: T[k][i]
    root = t("root")
    li = lambda arr: "".join(f"<li>{ICON['check']}<span>{x}</span></li>" for x in arr)
    fr_href, en_href = ("./", "en/") if i == 0 else ("../", "./")
    switch = (f'<div class="lang" role="group" aria-label="Langue / Language">'
              f'<a href="{fr_href}" hreflang="fr" lang="fr"{" aria-current=\"true\"" if i == 0 else ""}>FR</a>'
              f'<a href="{en_href}" hreflang="en" lang="en"{" aria-current=\"true\"" if i == 1 else ""}>EN</a></div>')
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in t("faq")[:4])
    return f"""<!doctype html>
<html lang="{t('lang')}">
<head>
<meta charset="utf-8">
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
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<header class="top"><div class="w">
<a class="logo" href="{t('here')}"><i aria-hidden="true"></i>encarto</a>
<nav class="m" aria-label="Menu"><a href="compte/">{t('nav_adv')}</a><a href="editeur/">{t('nav_pub')}</a><a href="parrainage/">{t('nav_ref')}</a><a href="#faq">{t('nav_faq')}</a></nav>
<div class="r">{switch}<a class="bt o s" href="compte/">{t('login')}</a></div>
</div></header>
<main>
<section class="hero"><div class="w">
<div>
<span class="k">{t('kicker')}</span>
<h1>{t('h1')}</h1>
<p class="lead">{t('lead')}</p>
<div class="ctas"><a class="bt p" href="compte/">{t('cta_adv')}</a><a class="bt o" href="editeur/">{t('cta_pub')}</a></div>
<p class="offer">{t('offer')}</p>
</div>
<div class="shot" aria-hidden="true"><div class="br"><div class="bar"><i></i><i></i><i></i><span></span></div>
<div class="art"><h3>{t('art_title')}</h3><p>{t('art_p1')}</p>
<div class="ad"><div class="im"></div><div class="bd"><small>{t('ad_label')}</small><b>{t('ad_title')}</b><p class="x">{t('ad_text')}</p><span class="c">{t('ad_cta')}</span></div></div>
<p>{t('art_p2')}</p></div></div></div>
</div></section>

<div class="stats"><div class="w">
<div class="st"><b id="n-sites">10</b><span>{t('st_sites')}</span></div>
<div class="st" id="st-vues"><b id="n-vues">100 %</b><span id="l-vues">{t('st_val')}</span></div>
<div class="st"><b>2</b><span>{t('st_lang')}</span></div>
<div class="st"><b>{'5 €' if i == 0 else '€5'}</b><span>{t('st_min')}</span></div>
</div></div>

<section class="sc" id="annonceurs"><div class="w">
<div class="prices">
<div class="pc f"><h3>{t('adv_kick')}</h3><span class="big">{t('p1big')}</span><span class="u">{t('p1unit')}</span><ul>{li(t('p1l'))}</ul><a class="bt p" href="compte/">{t('cta_adv')}</a></div>
<div class="pc" id="editeurs"><h3>{t('pub_kick')}</h3><span class="big">{t('p2big')}</span><span class="u">{t('p2unit')}</span><ul>{li(t('p2l'))}</ul><a class="bt o" href="editeur/">{t('cta_pub')}</a></div>
</div>
</div></section>

<section class="sc g"><div class="w">
<div class="hd"><h2>{t('q_h')}</h2></div>
<div class="q">
<div class="qi">{ICON['eye']}<h3>{t('q1t')}</h3><p>{t('q1')}</p></div>
<div class="qi">{ICON['shield']}<h3>{t('q2t')}</h3><p>{t('q2')}</p></div>
<div class="qi">{ICON['lock']}<h3>{t('q3t')}</h3><p>{t('q3')}</p></div>
<div class="qi">{ICON['calm']}<h3>{t('q4t')}</h3><p>{t('q4')}</p></div>
</div>
</div></section>

<section class="sc" id="faq"><div class="w">
<div class="hd"><h2>{t('faq_h')}</h2></div>
<div class="faq">{faq}<p style="margin:20px 0 0"><a href="parrainage/">{t('faq_more')}</a></p></div>
</div></section>

<section class="sc" id="contact"><div class="w ct">
<div class="hd" style="margin:0"><h2>{t('c_h')}</h2><p>{t('c_p')}</p></div>
<form id="f" novalidate>
<label>{t('f_nom')}<input name="nom" autocomplete="name" maxlength="120"></label>
<label>{t('f_mail')}<input name="email" type="email" autocomplete="email" required maxlength="160"></label>
<label>{t('f_msg')}<textarea name="message" required maxlength="2000"></textarea></label>
<button class="bt p" type="submit">{t('f_send')}</button>
<p class="msg" id="m" role="status" aria-live="polite"></p>
<p style="font-size:13px;color:var(--mut);margin:12px 0 0">{t('f_priv')}</p>
</form>
</div></section>
</main>

<footer><div class="w">
<div><a class="logo" href="{t('here')}"><i aria-hidden="true"></i>encarto</a><p class="tag">{t('ft_tag')}</p></div>
<div><h4>{t('ft_c1')}</h4><ul><li><a href="compte/">{t('ft_adv1')}</a></li><li><a href="compte/">{t('ft_adv2')}</a></li></ul></div>
<div><h4>{t('ft_c2')}</h4><ul><li><a href="editeur/">{t('ft_pub1')}</a></li><li><a href="editeur/">{t('ft_pub2')}</a></li><li><a href="parrainage/">{t('ft_ref')}</a></li></ul></div>
<div><h4>{t('ft_c3')}</h4><ul><li><a href="#contact">{t('ft_contact')}</a></li><li><a href="mentions-legales/">{t('ft_legal')}</a></li><li><a href="{t('other_href')}" hreflang="{t('other_lang')}">{t('other')}</a></li></ul></div>
</div></footer>
<script>
(function(){{var p=new URLSearchParams(location.search).get('p');if(p)try{{localStorage.setItem('enc_p',p)}}catch(e){{}}}})();
(function(){{
  var API='https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto';
  fetch(API+'?a=reseau').then(function(r){{return r.json()}}).then(function(j){{
    if(j.sites)document.getElementById('n-sites').textContent=j.sites;
    if((j.vues30||0)>=1000){{document.getElementById('n-vues').textContent=j.vues30.toLocaleString('{t('nbfmt')}');document.getElementById('l-vues').textContent={t('st_vues')!r};}}
  }}).catch(function(){{}});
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
</body>
</html>
"""

for i, dst in ((0, "index.html"), (1, "en/index.html")):
    p = os.path.join(ROOT, dst)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(page(i))
print("accueil FR et EN générés")
