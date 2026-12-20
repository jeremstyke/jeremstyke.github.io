# NoteCork : génère les pages FR et EN (accueil, mur, confidentialité). python3 build.py
import html as _h
import os, json
ICI = os.path.dirname(os.path.abspath(__file__))
BASE = "https://jeremstyke.github.io/notecork"

T = {
 "fr": dict(
  dir="fr/", lang="fr", alt_lang="en", alt_dir="", alt_nom="English",
  title="NoteCork : mur de post-it en ligne gratuit, sans compte",
  desc="Créez un mur de post-it en ligne en 1 clic, gratuit et sans compte. Liste de courses, repas, anniversaire, vacances, mariage, travail : partagez le lien, chacun ajoute ses idées, photos et vidéos.",
  h1="Un mur de post-it en ligne, en 1 clic", lead="Gratuit et sans compte, même pour vous. Partagez le lien : chacun ajoute ses idées, photos, vidéos et fichiers, et tout le monde voit le mur bouger en direct.",
  mail_ph="Votre e-mail pour recevoir le lien (facultatif)", choisir="Choisissez un modèle", mes="Mes murs", creer_ok="Création du mur...",
  how_h="Comment ça marche", how=[("Choisissez un modèle","Liste de courses, repas de la semaine, anniversaire, vacances, mariage, souvenirs de famille, idées entre amis, réunion ou mur vide."),("Partagez le lien","Par WhatsApp, SMS, e-mail ou QR code. Personne n'a besoin de compte."),("Tout le monde participe","Texte, photo, vidéo, fichier, lien YouTube, réactions et commentaires, en direct.")],
  pour_h="Pour tous les moments de la vie", pour=[("En famille","Liste de courses partagée, repas de la semaine, idées cadeaux, souvenirs et photos de vacances."),("Entre amis","Organiser une fête, un week-end, un anniversaire surprise ou un mariage à plusieurs."),("Au travail","Brainstorming, bilan de réunion, idées d'équipe, avec validation avant affichage si besoin."),("Vous gardez la main","Fermez le mur, masquez les prénoms, exportez en PDF ou pour Excel, supprimez quand vous voulez.")],
  faq_h="Questions fréquentes", faq=[("C'est vraiment gratuit ?","Oui. Créer un mur, inviter les participants et ajouter des textes et des photos est gratuit, sans compte et sans limite de nombre de murs. Seules les vidéos demandent le Premium (4,99 € une seule fois par mur)."),("Comment retrouver mon mur ?","Il est gardé sur cet appareil et vous pouvez recevoir son lien par e-mail. Pour le retrouver sur tous vos appareils, connectez-vous avec un simple code reçu par e-mail, sans mot de passe."),("Qui peut voir mon mur ?","Seules les personnes qui ont le lien. Le mur n'est pas listé publiquement."),("Quels fichiers peut-on ajouter ?","Des photos (10 Mo), tous types de fichiers (15 Mo) et des liens YouTube ou web, gratuitement et sans limite. Les vidéos (jusqu'à 3 minutes, compressées automatiquement) sont réservées aux murs Premium : 4,99 € une seule fois par mur."),("Est-ce une alternative à Padlet ?","Oui : NoteCork fait des murs collaboratifs comme Padlet, gratuitement et sans limite de 3 murs.")],
  pied_conf="Confidentialité", conf_dir="confidentialite/", ios_txt="<b>Installer NoteCork sur votre iPhone</b><br>1. Dans votre navigateur, touchez <b>Partager</b> ⬆️.<br>2. Choisissez <b>Sur l’écran d’accueil</b>.<br>3. Touchez <b>Ajouter</b>. C’est tout !",
  # mur
  b_title="Mur NoteCork", add="+ Ajouter", share="Partager", libre="Libre", colonnes="Colonnes", classe="🛡️ Réglages", exporter="Exporter", nouveau="Nouveau mur",
  zm="Dézoomer", zp="Zoomer", txt_l="Texte (un lien YouTube ou web s'affiche en aperçu)", txt_ph="Votre idée, une question, un lien...", nom_l="Votre prénom (facultatif)",
  ajouter_l="Ajouter", photo="📷 Photo", image="🖼️ Image", video="🎬 Vidéo", fichier="📎 Fichier", colonne="Colonne", couleur="Couleur", poser="Poser sur le mur", annuler="Annuler",
  com_ph="Écrire un commentaire...", com_l="Votre commentaire", publier="Publier", fermer="Fermer", signaler="Signaler ce post-it",
  sh_h="Partager ce mur", sh_p="Toute personne qui a ce lien peut ajouter des post-it et commenter, sans créer de compte.", copier="Copier", ma_t="Ajouter « %s » à l'écran d'accueil", ma_s='Revenez voir vos souvenirs en un clic, comme une appli.', ma_btn='Ajouter', ma_ios="Dans votre navigateur, touchez Partager ⬆️ puis « Sur l'écran d'accueil ».", pr_h='⭐ NoteCork Premium', pr_1='🎬 Les vidéos dans le mur, compressées automatiquement', pr_2='♾️ Le mur et tous les souvenirs gardés à vie', pr_3='💳 4,99 € une seule fois pour ce mur, sans abonnement', pr_btn='Passer en Premium', pr_merci='Merci ! Votre mur passe en Premium, ça prend quelques secondes.', pr_ok='⭐ Premium', limite='Gratuit : textes et photos illimités. Vidéos avec Premium, 4,99 € une seule fois par mur.', pr_prix='4,99 €', pay='https://buy.stripe.com/aFaaEQ3OM2ApaED9abcjS08', qr_b='📱 QR code à imprimer', qr_h='Laissez-nous un souvenir !', qr_p="Visez ce code avec l'appareil photo de votre téléphone, puis ajoutez vos mots et vos photos.", qr_h2='Ajoutez votre petit mot !', qr_p2="Visez ce code avec l'appareil photo de votre téléphone, puis ajoutez votre post-it.", qr_bas='Sans appli, sans compte', qr_print='Imprimer', qr_dl="Télécharger l'image", qr_info="Parfait pour les tables d'un mariage ou d'une fête.", bientot='bientôt', vidmsg="L'envoi de vidéos arrive bientôt. En attendant, collez un lien YouTube dans le texte.", sh_plus='Plus', sh_via='Envoyer par', sh_msg='Ajoute tes idées sur notre mur « {titre} » :',
  adm_h="Votre lien privé de gestion", adm_p="Il permet de valider, fermer ou supprimer le mur. Ne le partagez pas.", adm_mail="Recevoir ce lien par e-mail", envoyer="Envoyer",
  cl_p="Réservé à la personne qui a créé le mur.", o1="Valider les post-it avant affichage", o1s="Les nouveaux post-it attendent votre accord.", o2="Fermer le mur", o2s="Tout le monde peut lire, plus personne ne peut ajouter.", o3="Masquer les prénoms", o3s="Pratique pour un sondage ou un bilan anonyme.",
  suppr_mur="Supprimer le mur", ok="OK", val_h="À valider", exp_h="Exporter le mur", exp_p="Gardez une trace du mur ou imprimez-le.", exp_pdf="PDF / imprimer", exp_csv="Tableau (Excel)",
  conf_title="Confidentialité - NoteCork",
 ),
 "en": dict(
  dir="", lang="en", alt_lang="fr", alt_dir="fr/", alt_nom="Français",
  title="NoteCork: free online sticky note board, no sign-up",
  desc="Create an online sticky note board in one click, free and with no account. Shopping list, meals, birthday, holiday, wedding, work: share the link and everyone adds ideas, photos and videos.",
  h1="An online sticky note board in one click", lead="Free and no sign-up, even for you. Share the link: everyone adds ideas, photos, videos and files, and the board updates live for all.",
  mail_ph="Your email to get the link (optional)", choisir="Pick a template", mes="My boards", creer_ok="Creating your board...",
  how_h="How it works", how=[("Pick a template","Shopping list, weekly meals, birthday, holiday, wedding, family memories, ideas with friends, meeting or blank board."),("Share the link","By WhatsApp, text message, email or QR code. Nobody needs an account."),("Everyone joins in","Text, photo, video, file, YouTube link, reactions and comments, live.")],
  pour_h="For every part of life", pour=[("With family","Shared shopping list, weekly meals, gift ideas, memories and holiday photos."),("With friends","Plan a party, a weekend, a surprise birthday or a wedding together."),("At work","Brainstorming, meeting review, team ideas, with approval before posting if needed."),("You stay in control","Close the board, hide names, export to PDF or Excel, delete it whenever you want.")],
  faq_h="FAQ", faq=[("Is it really free?","Yes. Creating a board, inviting people and adding notes and photos is free, with no account and no limit on the number of boards. Only videos need Premium ($4.99 one time per board)."),("How do I find my board again?","It is kept on this device and you can get its link by email. To find it on all your devices, sign in with a simple code sent by email, no password."),("Who can see my board?","Only people who have the link. Boards are not listed publicly."),("What files can I add?","Photos (10 MB), any file (15 MB) and YouTube or web links, free and unlimited. Videos (up to 3 minutes, compressed automatically) are for Premium boards: $4.99 one time per board."),("Is it a Padlet alternative?","Yes: NoteCork makes collaborative boards like Padlet, for free and without the 3-board limit.")],
  pied_conf="Privacy", conf_dir="privacy/", ios_txt="<b>Install NoteCork on your iPhone</b><br>1. In your browser, tap <b>Share</b> ⬆️.<br>2. Choose <b>Add to Home Screen</b>.<br>3. Tap <b>Add</b>. That’s it!",
  b_title="NoteCork board", add="+ Add", share="Share", libre="Free", colonnes="Columns", classe="🛡️ Settings", exporter="Export", nouveau="New board",
  zm="Zoom out", zp="Zoom in", txt_l="Text (a YouTube or web link shows a preview)", txt_ph="Your idea, a question, a link...", nom_l="Your name (optional)",
  ajouter_l="Attach", photo="📷 Photo", image="🖼️ Image", video="🎬 Video", fichier="📎 File", colonne="Column", couleur="Color", poser="Add to the board", annuler="Cancel",
  com_ph="Write a comment...", com_l="Your comment", publier="Post", fermer="Close", signaler="Report this sticky note",
  sh_h="Share this board", sh_p="Anyone with this link can add sticky notes and comment, with no account.", copier="Copy", ma_t='Add “%s” to your home screen', ma_s='Come back to your memories in one tap, like an app.', ma_btn='Add', ma_ios='In your browser, tap Share ⬆️ then “Add to Home Screen”.', pr_h='⭐ NoteCork Premium', pr_1='🎬 Videos on the board, compressed automatically', pr_2='♾️ The board and all its memories kept forever', pr_3='💳 $4.99 once for this board, no subscription', pr_btn='Go Premium', pr_merci='Thank you! Your board is switching to Premium, it takes a few seconds.', pr_ok='⭐ Premium', limite='Free: unlimited notes and photos. Videos with Premium, $4.99 once per board.', pr_prix='$4.99', pay='https://buy.stripe.com/8x200cbhefnb4gffyzcjS09', qr_b='📱 Printable QR code', qr_h='Leave us a memory!', qr_p='Point your phone camera at this code, then add your notes and photos.', qr_h2='Add your note!', qr_p2='Point your phone camera at this code, then add your sticky note.', qr_bas='No app, no account', qr_print='Print', qr_dl='Download image', qr_info='Perfect for wedding or party tables.', bientot='soon', vidmsg='Video uploads are coming soon. For now, paste a YouTube link in the text.', sh_plus='More', sh_via='Send with', sh_msg='Add your ideas to our board “{titre}”:',
  adm_h="Your private admin link", adm_p="It lets you approve, close or delete the board. Do not share it.", adm_mail="Get this link by email", envoyer="Send",
  cl_p="Only for the person who created the board.", o1="Approve sticky notes before they show", o1s="New sticky notes wait for your approval.", o2="Close the board", o2s="Everyone can read, nobody can add.", o3="Hide names", o3s="Handy for an anonymous poll or review.",
  suppr_mur="Delete the board", ok="OK", val_h="To approve", exp_h="Export the board", exp_p="Keep a copy of the board or print it.", exp_pdf="PDF / print", exp_csv="Spreadsheet (Excel)",
  conf_title="Privacy - NoteCork",
 ),
}
MODELES = {
 "fr": [("courses","Liste de courses","Toute la maison ajoute ce qu'il manque, on coche en magasin","Liste de courses",["À acheter","Dans le panier"],"liste",2),
        ("repas","Repas de la semaine","Menus et courses à prévoir","Repas de la semaine",["Menus","Courses à faire","Recettes"],"cols",4),
        ("anniv","Anniversaire","Messages, photos et vidéos pour fêter quelqu'un","Joyeux anniversaire !",["Messages","Photos","Vidéos"],"libre",0),
        ("vacances","Vacances en famille","Avant, pendant, après le voyage","Nos vacances",["À prévoir","Sur place","Photos et vidéos"],"cols",3),
        ("cadeaux","Idées cadeaux","La famille note ses envies","Idées cadeaux de la famille",["Pour les grands","Pour les enfants","Déjà offert"],"cols",1),
        ("mariage","Mariage","Tout organiser à plusieurs","Organisation du mariage",["À faire","En cours","Fait"],"cols",4),
        ("souvenirs","Souvenirs de famille","Photos et vidéos de toute la famille","Nos souvenirs de famille",["Photos","Vidéos","Petits mots"],"libre",1),
        ("bebe","Arrivée de bébé","Photos, vidéos et mots doux pour bébé","Bienvenue bébé !",["Photos","Vidéos","Mots doux"],"libre",2),
        ("brain","Brainstorming","Trouver des idées à plusieurs","Brainstorming",["Idées","À creuser","Retenu"],"libre",2),
        ("reunion","Bilan de réunion","Ce qui marche, à améliorer, actions","Bilan de réunion",["Ce qui marche","À améliorer","Actions"],"cols",3),
        ("sortie","Sortie de classe","Idées, infos pratiques, décidé","Sortie de classe",["Idées","Infos pratiques","Décidé"],"cols",0),
        ("vide","Mur vide","Partir de zéro","Mon mur",["Colonne 1","Colonne 2","Colonne 3"],"libre",5)],
 "en": [("shopping","Shopping list","Everyone at home adds what's missing, tick it off in store","Shopping list",["To buy","In the cart"],"liste",2),
        ("meals","Weekly meals","Menus and groceries to plan","Weekly meals",["Menus","Groceries","Recipes"],"cols",4),
        ("birthday","Birthday","Messages, photos and videos to celebrate someone","Happy birthday!",["Messages","Photos","Videos"],"libre",0),
        ("holiday","Family holiday","Before, during and after the trip","Our holiday",["To plan","On the trip","Photos and videos"],"cols",3),
        ("gifts","Gift ideas","The family shares wish lists","Family gift ideas",["For grown-ups","For kids","Already given"],"cols",1),
        ("wedding","Wedding","Plan everything together","Wedding planning",["To do","Doing","Done"],"cols",4),
        ("memories","Family memories","Photos and videos from the whole family","Our family memories",["Photos","Videos","Notes"],"libre",1),
        ("baby","New baby","Photos, videos and sweet notes for the baby","Welcome, little one!",["Photos","Videos","Sweet notes"],"libre",2),
        ("brain","Brainstorming","Find ideas together","Brainstorming",["Ideas","To explore","Chosen"],"libre",2),
        ("retro","Meeting review","What works, to improve, actions","Meeting review",["What works","To improve","Actions"],"cols",3),
        ("trip","Class trip","Ideas, practical info, decided","Class trip",["Ideas","Practical info","Decided"],"cols",0),
        ("blank","Blank board","Start from scratch","My board",["Column 1","Column 2","Column 3"],"libre",5)],
}
# 19 déc 2026 (Jeremy) : une icône adaptée sur chaque modèle
ICONES = {"courses": "🛒", "shopping": "🛒", "repas": "🍽️", "meals": "🍽️", "anniv": "🎂", "birthday": "🎂", "vacances": "🏖️", "holiday": "🏖️",
          "cadeaux": "🎁", "gifts": "🎁", "mariage": "💍", "wedding": "💍", "souvenirs": "📸", "memories": "📸", "bebe": "🍼", "baby": "🍼",
          "brain": "💡", "reunion": "🗂️", "retro": "🗂️", "sortie": "🎒", "trip": "🎒", "vide": "📝", "blank": "📝"}
COUL = ["#ffe066","#ffa8b5","#a8e6a1","#9fd3ff","#ffc078","#d8c2ff"]

# 19 déc 2026 : autres langues (espagnol, allemand, italien, portugais), textes dans langues.py
import langues, guides
LANGS = ["en", "fr", "es", "de", "it", "pt"]
for _k, _v in langues.EXTRA.items(): T[_k].update(_v)
T.update(langues.T); MODELES.update(langues.MODELES)
NOMS = langues.NOMS
import souvenirs; souvenirs.appliquer(T, MODELES, ICONES)  # 19 déc 2026 : recentrage « mur de souvenirs »
import mariage; mariage.appliquer(T, MODELES, ICONES); mariage.offre(T)  # 20 déc 2026 : NoteCork 100 % mariage, formule Mariage (prix de lancement jusqu'au 30 avril)
import articles; articles.appliquer(guides.GUIDES)  # 19 déc 2026 : vrais articles SEO
# 20 déc 2026 (Jeremy) : on retire tous les guides qui ne parlent pas de mariage ; leurs adresses renvoient vers l'accueil
GUIDES_RETIRES = [g for g in guides.GUIDES if g["id"] in mariage.GUIDES_HORS]
guides.UI["fr"].update(index_title="Guides du mariage : livre d'or, messages, idées | NoteCork", index_desc="Des guides pour réussir le livre d'or de votre mariage : idées de messages, QR code sur les tables, photos des invités et souvenirs à garder.", index_h1="Guides du mariage", index_intro="Des idées et des conseils pour un livre d'or de mariage que vous relirez toute votre vie.", cta="Créer mon livre d'or gratuitement")
guides.UI["en"].update(index_title="Wedding guides: guestbook, messages, ideas | NoteCork", index_desc="Guides for a great wedding guestbook: message ideas, a QR code on the tables, guest photos and memories to keep.", index_h1="Wedding guides", index_intro="Ideas and tips for a wedding guestbook you will reread all your life.", cta="Create my guestbook for free")
guides.GUIDES[:] = [g for g in guides.GUIDES if g["id"] not in mariage.GUIDES_HORS]
def esc_attr(x): return _h.escape(x, quote=True)

def alts(page):
    """Adresses de la même page dans chaque langue (page : home, board, conf, gi = index des guides, g:<id> = un guide)."""
    if page == "gi": return {k: f"{BASE}/{T[k]['dir']}guides/" for k in ("en", "fr")}
    if page.startswith("g:"):
        g = next(x for x in guides.GUIDES if x["id"] == page[2:])
        return {k: f"{BASE}/{T[k]['dir']}guides/{g[k]['slug']}/" for k in ("en", "fr")}
    return {k: f"{BASE}/{T[k]['dir']}" + ("board/" if page == "board" else T[k]["conf_dir"] if page == "conf" else "") for k in LANGS}
def choix_langue(t, up, page="home"):
    a = alts(page)
    liens = "".join(f'<a href="{a[k].replace(BASE + "/", up)}" hreflang="{k}" lang="{k}"{" aria-current=\"true\"" if k == t["lang"] else ""}>{langues.DRAPEAUX[k]} {NOMS[k]}</a>' for k in LANGS)
    return f'<details class="lgs"><summary aria-label="{t["langue"]}">{langues.DRAPEAUX[t["lang"]]} {t["lang"].upper()} ▾</summary><div>{liens}</div></details>'

OG = ["en", "fr", "es", "de", "it", "pt"]
# 19 déc 2026 (Jeremy) : une appli (PWA) par mur. Sur la page d'un mur, le manifeste est fourni par le serveur pour ce mur.
MANIF_MUR = """<script>(function(){var h=location.hash.slice(1)||new URLSearchParams(location.search).get("m")||"";var l=document.createElement("link");l.rel="manifest";
l.href=/^[a-z0-9]{6,12}(\\.[a-z0-9]{10,40})?$/.test(h)?"https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/notecork?manifest="+encodeURIComponent(h)+"&lang=LANGUE":"../manifest.webmanifest";document.head.appendChild(l)})();</script>"""

def head(t, titre, desc, url, alt, extra=""):
    pre = "../" * (t['dir'].count('/') + extra.count('/'))
    return f"""<!DOCTYPE html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{"".join(f'<link rel="alternate" hreflang="{k}" href="{u}">' for k, u in alts(alt).items())}<link rel="alternate" hreflang="x-default" href="{alts(alt)['en']}">
<meta property="og:title" content="{titre}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:type" content="website">
<link rel="icon" href="{pre}assets/icons/icon-32.png" sizes="32x32"><link rel="icon" href="{pre}assets/icons/icon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="{pre}assets/icons/apple-180.png">
{MANIF_MUR.replace("LANGUE", t['lang']) if extra == "board/" else f'<link rel="manifest" href="{pre}{t[chr(100)+"ir"]}manifest.webmanifest">'}
<meta name="theme-color" content="#2f5d50"><meta name="apple-mobile-web-app-title" content="NoteCork"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta property="og:image" content="{BASE}/assets/og-{t['lang'] if t['lang'] in OG else 'en'}.png?v=2"><meta property="og:image:alt" content="NoteCork, {t.get('sur', 'NoteCork')}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Nunito:wght@500;700;800{'&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&family=Pinyon+Script' if alt == 'home' or extra == 'board/' or extra.startswith('guides') else ''}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}assets/app.css?v=13">
<script src="{pre}assets/stat.js?v=1"></script>
{('<script>window.NC_I18N=' + json.dumps(langues.JS[t['lang']], ensure_ascii=False) + '</script>') if t['lang'] in langues.JS else ''}
</head>
"""

def accueil(k):
    t = T[k]; up = "../" * t["dir"].count("/")
    url = f"{BASE}/{t['dir']}"; alt = "home"
    mods = "".join(f'<button type="button" class="mod{' plus' if i >= mariage.NB else ''}" data-m="{i}"><i class="ico" aria-hidden="true">{ICONES.get(m[0], "📌")}</i><b>{m[1]}</b><span>{m[2]}</span></button>' for i, m in enumerate(MODELES[k]))
    faq_ld = json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":r}} for q, r in t["faq"]]}, ensure_ascii=False)
    app_ld = json.dumps({"@context":"https://schema.org","@type":"WebApplication","name":"NoteCork","url":url,"applicationCategory":"EducationalApplication","operatingSystem":"Web","inLanguage":k,"offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"},"description":t["desc"]}, ensure_ascii=False)
    branche = '<svg class="brin" viewBox="0 0 120 300" aria-hidden="true"><path d="M60 298C58 230 66 160 52 90 46 60 50 30 62 4" fill="none" stroke="currentColor" stroke-width="2"/>' + "".join(f'<ellipse cx="{60 + (16 if j % 2 else -16)}" cy="{280 - j * 26}" rx="{15 - j * .7:.1f}" ry="{9 - j * .35:.1f}" transform="rotate({-28 if j % 2 else 28} {60 + (16 if j % 2 else -16)} {280 - j * 26})" fill="currentColor" opacity="{.55 + (j % 3) * .15:.2f}"/>' for j in range(11)) + '</svg>'
    notes = "".join(f'<figure class="carte c{i}"><blockquote>{m}</blockquote><figcaption>{n}</figcaption></figure>' for i, (m, n) in enumerate(t["ex"]))
    return head(t, t["title"], t["desc"], url, alt) + f"""<body class="noces">
<style>
:root{{color-scheme:light}}
.noces{{--iv:#fbf8f4;--en:#22332c;--sa:#7d9479;--ro:#ecd6cd;--or:#b08c50;--pa:#fff;background:var(--iv);color:var(--en);font-family:Jost,Nunito,system-ui,sans-serif}}
.noces h1,.noces h2,.noces h3,.noces summary{{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;letter-spacing:-.01em}}
.hero{{position:relative;overflow:hidden;padding:22px 0 56px;background:radial-gradient(120% 80% at 100% 0,#e7ede3 0,transparent 60%),radial-gradient(90% 70% at 0 100%,#f6e7e1 0,transparent 55%)}}
.nav{{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:30px}}
.nav .logo{{font:600 30px/1 "Cormorant Garamond",Georgia,serif;color:var(--en);text-decoration:none;display:flex;align-items:center;gap:10px;margin-right:auto}}
.nav .logo img{{border-radius:10px}}
.lgs{{position:relative}}.lgs summary{{list-style:none;cursor:pointer;color:var(--en);font:500 14px Jost,sans-serif;padding:8px 12px;border:1px solid #22332c33;border-radius:999px}}
.lgs summary::-webkit-details-marker{{display:none}}
.lgs div{{position:absolute;right:0;top:110%;z-index:70;background:#fff;border-radius:12px;box-shadow:0 10px 24px #0002;padding:6px;min-width:150px}}
.lgs div a{{display:block;padding:9px 12px;color:var(--en);text-decoration:none;font-weight:500;border-radius:8px}}.lgs div a[aria-current]{{background:#eef2ec}}
.bann,.instal{{display:none!important}}
.duo{{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}}
.sur{{font:400 clamp(30px,4.4vw,42px)/1 "Pinyon Script",cursive;color:var(--or);margin:0 0 10px}}
.hero h1{{font-size:clamp(38px,5.6vw,66px);line-height:1.02;margin:0 0 18px;max-width:15ch;font-weight:500}}
.hero .lead{{font-size:18px;line-height:1.6;max-width:46ch;margin:0 0 26px;color:#3d4d46}}
.mail{{max-width:440px;margin:0}}.mail[hidden]{{display:none}}
.mail input{{border:1px solid #22332c2e;background:#fff;color:var(--en);border-radius:999px;padding:12px 18px;font-family:Jost,sans-serif}}
.mail input::placeholder{{color:#6c7a73;opacity:1}}
.table{{position:relative;min-height:430px}}
.brin{{position:absolute;color:var(--sa);width:96px;height:auto;pointer-events:none}}
.table .brin{{right:-6px;top:-30px;transform:rotate(18deg)}}
.carte{{position:absolute;margin:0;width:min(78%,300px);background:var(--pa);padding:26px 24px 18px;box-shadow:0 1px 0 #0000000a,0 18px 40px #22332c1f;border-radius:4px}}
.carte::before{{content:"";position:absolute;inset:8px;border:1px solid #b08c5059;border-radius:2px;pointer-events:none}}
.carte::after{{content:"";position:absolute;top:-6px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f3dfa9,#a9853f);box-shadow:0 2px 3px #0003}}
.carte blockquote{{margin:0;font:600 23px/1.2 Caveat,cursive;color:#2c3a33}}
.carte figcaption{{margin-top:10px;font:italic 500 16px "Cormorant Garamond",serif;color:var(--or)}}
.c0{{left:0;top:10px;transform:rotate(-4deg)}}.c1{{right:4%;top:150px;transform:rotate(3deg);background:#fdf3ef}}.c2{{left:8%;top:282px;transform:rotate(-1.5deg)}}
.choix{{margin-top:54px;text-align:center}}
.choix h2{{font-size:clamp(32px,4vw,44px);margin:0 0 6px;font-weight:500}}
.limite{{margin:0 auto 26px;font-size:15px;max-width:60ch;color:#4c5b54}}
.mods{{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;text-align:center}}
.mods .plus{{display:none}}
.mod{{display:flex;flex-direction:column;align-items:center;position:relative;border:0;background:var(--pa)!important;border-radius:3px;min-height:170px;padding:26px 18px 22px;color:var(--en);box-shadow:0 10px 30px #22332c14;transition:transform .2s,box-shadow .2s}}
.mod::before{{content:"";position:absolute;inset:7px;border:1px solid #b08c5066;pointer-events:none}}
.mod:hover{{transform:translateY(-3px);box-shadow:0 16px 36px #22332c24}}
.mod .ico{{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 12px;border-radius:50%;background:#eef2ec;font-style:normal;font-size:24px}}
.mod b{{display:block;font:600 25px/1.1 "Cormorant Garamond",serif;margin-bottom:6px;overflow-wrap:anywhere;hyphens:auto}}
.mod span{{font-size:14px;color:#55635d;line-height:1.45}}
#etat{{min-height:24px;margin:16px 0 0;font-weight:500}}
#mes{{margin-top:30px;text-align:center}}#mes h2{{font-size:28px;margin:0 0 10px}}
#mes ul{{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}}
#mes li{{display:inline-flex;align-items:center;background:#fff;border:1px solid #22332c1f;border-radius:999px}}
#mes a{{display:inline-block;padding:8px 6px 8px 14px;color:var(--en);text-decoration:none;font-weight:500}}
#mes .x{{border:0;background:none;color:var(--en);cursor:pointer;padding:8px 12px 8px 4px;font-size:14px;opacity:.6}}
section.s{{padding:70px 0}}
section.s h2{{font-size:clamp(32px,4vw,46px);font-weight:500;margin:0 0 28px;text-align:center}}
.etapes{{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:34px;counter-reset:e}}
.etapes li{{counter-increment:e;text-align:center}}
.etapes li::before{{content:counter(e);display:block;font:italic 500 54px/1 "Cormorant Garamond",serif;color:var(--or);margin-bottom:10px}}
.etapes h3,.atouts h3{{font-size:25px;margin:0 0 8px}}.etapes p,.atouts p{{margin:0;color:#4c5b54;line-height:1.6}}
.vert{{background:var(--en);color:#f3efe8}}.vert h2{{color:#fff}}
.atouts{{display:grid;grid-template-columns:repeat(2,1fr);gap:0;border-top:1px solid #ffffff26}}
.atouts div{{padding:26px 28px;border-bottom:1px solid #ffffff26}}.atouts div:nth-child(odd){{border-right:1px solid #ffffff26}}
.vert .atouts p{{color:#cfd8d2}}.vert .atouts h3{{color:#fff}}
.faq{{max-width:760px;margin:0 auto}}
.faq details{{border-bottom:1px solid #22332c1f;padding:16px 0}}
.faq summary{{font-size:22px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px}}
.faq summary::-webkit-details-marker{{display:none}}.faq summary::after{{content:"+";color:var(--or);font-size:26px;line-height:1}}
.faq details[open] summary::after{{content:"−"}}
.faq details p{{margin:10px 0 0;color:#4c5b54;line-height:1.65}}
.noces footer.pied{{opacity:1;color:#5b6862}}.noces footer.pied a{{color:var(--en)}}
.noces :focus-visible{{outline:2px solid var(--or);outline-offset:3px}}
body.noces .compteB{{color:var(--en);margin:14px auto 0;font-weight:500;opacity:.75}}
#ios{{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;background:#fff;color:var(--en);border-radius:16px;padding:14px 44px 14px 16px;box-shadow:0 12px 30px #0003;font-size:15px}}
#ios button{{position:absolute;top:6px;right:6px;border:0;background:none;min-width:40px;min-height:40px;font-size:16px}}
@media (max-width:860px){{.duo{{grid-template-columns:1fr;gap:20px}}.table{{min-height:330px;max-width:460px}}.c1{{top:150px}}.c2{{top:250px}}.carte blockquote{{font-size:21px}}.table .brin{{width:70px;top:-10px}}.mods{{grid-template-columns:repeat(2,1fr);gap:12px}}.etapes{{grid-template-columns:1fr;gap:26px}}.atouts{{grid-template-columns:1fr}}.atouts div:nth-child(odd){{border-right:0}}section.s{{padding:50px 0}}}}
@media (max-width:440px){{.nav .logo{{font-size:26px}}.mod{{min-height:150px;padding:22px 10px 16px}}.mod b{{font-size:21px}}.mod span{{font-size:13px}}.carte{{width:84%;padding:20px 18px 14px}}.c2{{display:none}}.table{{min-height:290px}}.c1{{top:140px}}}}
@media (prefers-reduced-motion:reduce){{.mod{{transition:none}}}}
</style>
<header class="hero"><div class="wrap">
<div class="bann" id="bann" hidden><img src="{up}assets/icons/icon-64.png" width="36" height="36" alt=""><p>{t['bann']}</p><button type="button" class="bi" id="bannOk">{t['bann_btn']}</button><button type="button" class="bx" id="bannX" aria-label="{t['fermer']}">✕</button></div>
<nav class="nav"><a class="logo" href="./"><img src="{up}assets/icons/icon-64.png" width="38" height="38" alt="">NoteCork</a>{choix_langue(t, up)}</nav>
<div class="duo"><div>
<p class="sur">{t['sur']}</p>
<h1>{t['h1']}</h1>
<p class="lead">{t['lead']}</p>
<button type="button" class="instal" id="instal" hidden aria-label="{t['instal']}"></button>
<div class="mail"><input type="email" id="email" autocomplete="email" placeholder="{t['mail_ph']}" aria-label="{t['mail_ph']}"></div>
</div>
<div class="table" aria-hidden="true">{branche}{notes}</div></div>
<div class="choix">
<h2>{t['choisir']}</h2>
<p class="limite">{t['limite']}</p>
<div class="mods" id="mods">{mods}</div>
<p id="etat" role="status"></p>
<div id="mes" hidden><h2>{t['mes']}</h2><ul id="mesL"></ul></div>
</div>
</div></header>
<main>
<section class="s"><div class="wrap"><h2>{t['how_h']}</h2><ol class="etapes">{''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in t['how'])}</ol></div></section>
<section class="s vert"><div class="wrap"><h2>{t['pour_h']}</h2><div class="atouts">{''.join(f'<div><h3>{a}</h3><p>{b}</p></div>' for a,b in t['pour'])}</div></div></section>
<section class="s"><div class="wrap faq"><h2>{t['faq_h']}</h2>{''.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q,r in t['faq'])}</div></section>
</main>
<footer class="pied">{('<p style="margin:0 0 10px">Et pour vos cadeaux : <a href="https://malistedemariage.fr/">Ma liste mariage</a>, des idées de liste de mariage.</p>') if k == "fr" else ""}NoteCork · <a href="{t['conf_dir']}">{t['pied_conf']}</a>{(' · <a href="guides/">' + guides.UI[k]['lien'] + '</a>') if k in guides.UI else ''} · {" · ".join(f'<a href="{up}{T[x]["dir"]}" hreflang="{x}">{langues.DRAPEAUX[x]} {NOMS[x]}</a>' for x in LANGS if x != k)}</footer>
<script>
{{
/* 19 déc 2026 (Jeremy) : bannière d'installation de l'appli (PWA) sur Android seulement, pas de bouton. Fermée = cachée 7 jours. */
let ev=null;const bn=document.getElementById("bann"),ins=document.getElementById("instal");
/* 19 déc 2026 : pas 2 invitations à installer en même temps */
/* 19 déc 2026 (Jeremy) : plus d'invitation à installer sur l'accueil, seulement sur chaque mur (une appli par mur) */
const montre=b=>{{}};bn.hidden=true;ins.hidden=true;
let f=0;try{{f=+localStorage.getItem("nc_bann_ferme")||0}}catch{{}}
if(/Android/i.test(navigator.userAgent)&&Date.now()-f>6048e5)addEventListener("beforeinstallprompt",e=>{{e.preventDefault();ev=e;montre(true)}});
/* iPhone : même bannière, le bouton ouvre les 3 étapes (Apple ne permet pas l'installation en 1 clic) */
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const app=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
let fiche=null;
if(ios&&!app){{
  if(Date.now()-f>6048e5)montre(true);
  fiche=document.createElement("div");fiche.id="ios";fiche.hidden=true;fiche.setAttribute("role","dialog");
  fiche.innerHTML=`{t['ios_txt']}<button type="button" aria-label="{t['fermer']}">✕</button>`;
  document.body.appendChild(fiche);fiche.querySelector("button").onclick=()=>{{fiche.hidden=true}};
}}
const installer=async()=>{{window.NCSTAT?.("install_clic",fiche?"ios":ev?"prompt":"aide");if(fiche){{fiche.hidden=false;return}}if(app){{alert({json.dumps(t['deja'],ensure_ascii=False)});return}}if(!ev){{alert({json.dumps(t['aide'],ensure_ascii=False)});return}}ev.prompt();await ev.userChoice.catch(()=>0);ev=null;montre(false)}};
document.getElementById("bannOk").addEventListener("click",installer);document.getElementById("instal").addEventListener("click",installer);
document.getElementById("bannX").addEventListener("click",()=>{{montre(false);try{{localStorage.setItem("nc_bann_ferme",Date.now())}}catch{{}}}});
/* 19 déc 2026 (Jeremy) : rien sur iPhone (pas d'aide à l'installation), une appli iOS viendra plus tard */
}}
</script>
<script type="application/ld+json">{app_ld}</script>
<script type="application/ld+json">{faq_ld}</script>
<script src="{up}assets/compte.js?v=8"></script>
{('<script>/* ancienne adresse : on emmene une fois les murs de cet appareil sur notecork.com */try{const m=localStorage.getItem("nc_murs");if(m&&m!=="{}"&&!localStorage.getItem("nc_migre")){localStorage.setItem("nc_migre","1");location.replace("https://notecork.com/' + t['dir'] + '#import="+encodeURIComponent(btoa(unescape(encodeURIComponent(m)))))}}catch(e){}</script>') if 'github.io' in BASE else ''}
<script>
{{
const FN="https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/notecork",LANG="{k}";
const MODS={json.dumps([dict(m=m[0],titre=m[3],cols=m[4],mode=m[5]) for m in MODELES[k]], ensure_ascii=False)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}}[c]));
let murs={{}};try{{murs=JSON.parse(localStorage.getItem("nc_murs"))||{{}}}}catch{{}}
const ICO={json.dumps(ICONES,ensure_ascii=False)};window.NC_ICO=ICO;
const ico=m=>ICO[m.modele]||(m.mode==="liste"?"🛒":"📌");window.ncIco=ico;
const SUP={json.dumps(t['sup'],ensure_ascii=False)};
function mesMurs(){{try{{murs=JSON.parse(localStorage.getItem("nc_murs"))||{{}}}}catch{{}}const ls=Object.entries(murs).sort((a,b)=>(b[1].vu||0)-(a[1].vu||0)).slice(0,12);document.getElementById("mes").hidden=!ls.length;document.getElementById("mesL").innerHTML=ls.map(([id,m])=>`<li><a href="board/#${{esc(id)}}">${{ico(m)}} ${{esc(m.titre||id)}}</a><button type="button" class="x" data-id="${{esc(id)}}" title="${{m.admin?SUP.s:SUP.r}}" aria-label="${{m.admin?SUP.s:SUP.r}}">${{m.admin?"🗑️":"✕"}}</button></li>`).join("")}}
mesMurs();addEventListener("nc-murs",mesMurs);
document.getElementById("mesL").addEventListener("click",async e=>{{const b=e.target.closest(".x");if(!b)return;const id=b.dataset.id,m=murs[id];if(!m)return;
if(m.admin){{if(!confirm(SUP.q))return;b.disabled=true;let ok=false;try{{const r=await fetch(FN,{{method:"POST",headers:{{"Content-Type":"application/json"}},body:JSON.stringify({{action:"supprimer_mur",id,admin:m.admin}})}});const j=await r.json().catch(()=>({{}}));ok=!!j.ok||j.err==="introuvable"}}catch{{}}if(!ok){{b.disabled=false;alert(SUP.e);return}}}}
if(!m.admin)window.NCC?.retirer(id);delete murs[id];try{{localStorage.setItem("nc_murs",JSON.stringify(murs))}}catch{{}}mesMurs()}});
let enCours=false;
{{const v=document.getElementById("voirPlus"),md=document.getElementById("mods");if(v)v.addEventListener("click",()=>{{const o=md.classList.toggle("tout");if(o)window.NCSTAT?.("voir_plus");v.textContent=o?v.dataset.b:v.dataset.a;v.setAttribute("aria-expanded",o)}})}}
/* lien venant d'un guide : ?modele=courses&titre=... crée directement le bon mur */
setTimeout(()=>{{const q=new URLSearchParams(location.search),mm=q.get("modele");if(!mm)return;const i=MODS.findIndex(x=>x.m===mm);if(i<0)return;const t=(q.get("titre")||"").slice(0,80);if(t)window.ncTitre=t;history.replaceState(null,"",location.pathname);document.querySelector('.mod[data-m="'+i+'"]')?.click()}},50);
document.getElementById("mods").addEventListener("click",async e=>{{
  const b=e.target.closest(".mod");if(!b||enCours)return;enCours=true;
  const m=MODS[+b.dataset.m],etat=document.getElementById("etat");window.NCSTAT?.("creer",m.m);etat.textContent="{t['creer_ok']}";
  try{{
    const r=await fetch(FN,{{method:"POST",headers:{{"Content-Type":"application/json"}},body:JSON.stringify({{action:"creer",lang:LANG,modele:m.m,titre:window.ncTitre||m.titre,cols:m.cols,mode:m.mode,email:document.getElementById("email").value.trim(),session:window.NCC?.session()||""}})}});
    const j=await r.json();if(!j.id)throw 0;
    murs[j.id]={{titre:window.ncTitre||m.titre,admin:j.admin,vu:Date.now(),modele:m.m,mode:m.mode}};try{{localStorage.setItem("nc_murs",JSON.stringify(murs))}}catch{{}}
    location.href="board/#"+j.id+"."+j.admin;
  }}catch{{etat.textContent="{t['err']}";enCours=false}}
}});
}}
</script>
</body>
</html>
"""

def board(k):
    t = T[k]; url = f"{BASE}/{t['dir']}board/"; alt = "board"
    return head(t, t["b_title"], t["desc"], url, alt, "board/").replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"') + f"""<body class="mur-noces">
<style>
.mur-noces{{--acc:#8a6a35;--bar:#22332c}}
.mur-noces #zone,.mur-noces #mur,body.mur-noces.souv #zone,body.mur-noces.souv #mur{{background-color:#fbf8f4;background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22220%22%20height%3D%22220%22%3E%3Cg%20fill%3D%22%237d9479%22%20stroke%3D%22%237d9479%22%20opacity%3D%22.13%22%3E%3Cg%20transform%3D%22rotate%28-25%2040%2070%29%22%3E%3Cpath%20d%3D%22M40%20122C42%2090%2036%2050%2042%2018%22%20fill%3D%22none%22%20stroke-width%3D%221.4%22/%3E%3Cg%20stroke%3D%22none%22%3E%3Cellipse%20cx%3D%2231%22%20cy%3D%22110%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%2830%2031%20110%29%22/%3E%3Cellipse%20cx%3D%2249%22%20cy%3D%2295%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%28-30%2049%2095%29%22/%3E%3Cellipse%20cx%3D%2231%22%20cy%3D%2280%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%2830%2031%2080%29%22/%3E%3Cellipse%20cx%3D%2249%22%20cy%3D%2265%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%28-30%2049%2065%29%22/%3E%3Cellipse%20cx%3D%2231%22%20cy%3D%2250%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%2830%2031%2050%29%22/%3E%3Cellipse%20cx%3D%2249%22%20cy%3D%2235%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%28-30%2049%2035%29%22/%3E%3C/g%3E%3C/g%3E%3Cg%20transform%3D%22translate%28120%20105%29%20rotate%2835%2040%2070%29%20scale%28.8%29%22%3E%3Cpath%20d%3D%22M40%20122C42%2090%2036%2050%2042%2018%22%20fill%3D%22none%22%20stroke-width%3D%221.4%22/%3E%3Cg%20stroke%3D%22none%22%3E%3Cellipse%20cx%3D%2231%22%20cy%3D%22110%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%2830%2031%20110%29%22/%3E%3Cellipse%20cx%3D%2249%22%20cy%3D%2295%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%28-30%2049%2095%29%22/%3E%3Cellipse%20cx%3D%2231%22%20cy%3D%2280%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%2830%2031%2080%29%22/%3E%3Cellipse%20cx%3D%2249%22%20cy%3D%2265%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%28-30%2049%2065%29%22/%3E%3Cellipse%20cx%3D%2231%22%20cy%3D%2250%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%2830%2031%2050%29%22/%3E%3Cellipse%20cx%3D%2249%22%20cy%3D%2235%22%20rx%3D%228%22%20ry%3D%224.6%22%20transform%3D%22rotate%28-30%2049%2035%29%22/%3E%3C/g%3E%3C/g%3E%3C/g%3E%3C/svg%3E"),radial-gradient(70% 50% at 100% 0,#e7ede3 0,transparent 70%),radial-gradient(60% 45% at 0 100%,#f6e7e1 0,transparent 70%);background-size:220px 220px,100% 100%,100% 100%;background-attachment:local,scroll,scroll}}
.mur-noces .outils{{background:#f3eee6}}
.limBar{{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin:0;padding:10px 16px;background:#f6e7e1;color:#22332c;font:500 15px Jost,sans-serif}}
.limBar[hidden],.pubMur[hidden]{{display:none}}
.limBar button{{border:0;border-radius:6px;background:#22332c;color:#fff;font:600 14px Jost,sans-serif;padding:8px 14px}}
.pubMur{{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:#fffdf8;border-top:1px solid #e3d9c8;font:500 13px Jost,sans-serif;box-shadow:0 -6px 18px #22332c12}}
.pubMur a,.pubMur #pubLien{{color:#22332c;text-decoration:none;border:0;background:none;font:inherit;text-align:left}}
.pubMur #pubX{{flex:none;border:1px solid #e3d9c8;background:#fff;border-radius:999px;padding:5px 10px;font:500 12px Jost,sans-serif;color:#55635d}}
body.avecPub #zone{{padding-bottom:56px}}
.mur-noces .col{{background:#22332c0a;border:1px solid #b08c5033}}
.mur-noces .col h3{{background:#fff;color:#22332c;font:600 22px/1.1 "Cormorant Garamond",Georgia,serif;border-radius:6px}}
.mur-noces .vide{{background:#fff;color:#22332c;border:1px solid #b08c5059;border-radius:6px;box-shadow:0 12px 30px #22332c14}}
.mur-noces .n::before,.mur-noces .mod::before{{background:radial-gradient(circle at 35% 35%,#f3dfa9,#a9853f)}}
.mur-noces .n{{box-shadow:0 10px 24px #22332c1f,0 1px 2px #22332c14}}
.mur-noces .top{{background:#fbf8f4;color:#22332c;border-bottom:1px solid #e3d9c8;padding:12px 16px 14px;display:grid;grid-template-columns:1fr auto;grid-template-areas:"logo share" "titre titre" "add add";gap:10px 12px;align-items:center}}
.mur-noces .top .logo{{grid-area:logo;font:600 20px/1 "Cormorant Garamond",Georgia,serif;color:#55635d;opacity:1;flex-basis:auto}}
.mur-noces .top .logo img{{width:24px;height:24px;border-radius:6px}}
.mur-noces .top h1{{grid-area:titre;font:600 34px/1.05 "Cormorant Garamond",Georgia,serif;color:#22332c;text-align:center;margin:4px 0 0}}
.mur-noces .top h1 small{{font:400 13px/1.4 Jost,sans-serif;color:#6c7a73;opacity:1;margin-top:6px}}
.mur-noces #titreTxt[contenteditable=true]{{border-bottom:1px dashed #b08c5088}}
.mur-noces #titreTxt[contenteditable=true]:focus{{background:#fff;border-bottom-color:#b08c50}}
.mur-noces .top #add{{grid-area:add;width:100%;min-height:50px;border-radius:999px;background:#22332c;color:#fff;font:600 17px Jost,sans-serif}}
.mur-noces .top #share{{grid-area:share;min-height:38px;padding:0 16px;border-radius:999px;background:#fff;color:#22332c;border:1px solid #e3d9c8;font:500 14px Jost,sans-serif}}
@media (min-width:760px){{.mur-noces .top{{grid-template-columns:auto 1fr auto auto;grid-template-areas:"logo titre share add"}}.mur-noces .top #add{{width:auto;padding:0 24px}}.mur-noces .top h1{{margin:0}}}}
.mur-noces .outils{{padding:8px 12px;border-bottom:1px solid #e3d9c8;gap:6px}}
.mur-noces .outils button{{min-height:34px;padding:0 12px;border:1px solid #e3d9c8;border-radius:999px;background:#fff;font:500 13px Jost,sans-serif;color:#22332c}}
.mur-noces .outils button.on{{background:#22332c;border-color:#22332c;color:#fff}}
.mur-noces .outils .sep{{height:20px;background:#e3d9c8}}
.mur-noces .vide{{font-family:Jost,sans-serif;font-size:16px}}
.mur-noces dialog{{background:#fbf8f4;color:#22332c;border-radius:8px;padding:24px 22px;font-family:Jost,Nunito,sans-serif;box-shadow:0 24px 60px #22332c40}}
.mur-noces dialog h2{{font:600 32px/1.05 "Cormorant Garamond",Georgia,serif;margin:0 0 14px}}
.mur-noces dialog label.t{{font:500 14px Jost,sans-serif;color:#55635d;margin:16px 0 6px}}
.mur-noces dialog input[type=text],.mur-noces dialog input[type=email],.mur-noces dialog textarea,.mur-noces dialog select{{font-family:Jost,sans-serif;border:1px solid #e3d9c8;border-radius:6px;background:#fff;color:#22332c}}
.mur-noces #txt{{font:600 24px/1.25 Caveat,cursive;min-height:130px;padding:14px;resize:vertical}}
.mur-noces #txt::placeholder{{color:#9aa49f}}
.mur-noces dialog :focus-visible{{outline:2px solid #b08c50;outline-offset:2px}}
.mur-noces .pj{{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}}
.mur-noces .pj label{{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:74px;padding:8px 4px;border:1px solid #e3d9c8;border-radius:8px;background:#fff;font:500 13px Jost,sans-serif;color:#22332c;text-align:center;transition:border-color .15s,background .15s}}
.mur-noces .pj label:hover,.mur-noces .pj label:focus-within{{border-color:#b08c50;background:#fffdf8}}
.mur-noces .pj label i{{font-style:normal;font-size:24px;line-height:1}}
.mur-noces .couls{{gap:12px}}.mur-noces .couls button{{width:36px;height:36px;border:2px solid #fff;box-shadow:0 0 0 1px #e3d9c8}}
.mur-noces .couls button.on{{box-shadow:0 0 0 2px #22332c}}
.mur-noces dialog .row{{display:flex;gap:8px;align-items:stretch}}
.mur-noces #dlgAdd .row,.mur-noces #dlgPremium .row{{flex-direction:column;gap:6px;margin-top:22px}}
.mur-noces #dlgShare p{{margin:0 0 14px;color:#55635d}}
.mur-noces #url,.mur-noces #urlAdmin,.mur-noces #mailAdmin{{flex:1 1 auto!important;min-width:0;height:48px;font-size:15px;padding:0 12px}}
.mur-noces #copier{{background:#22332c;min-height:48px;padding:0 16px;flex:none}}
.mur-noces #dlgShare .row{{flex-wrap:nowrap}}
.mur-noces #copierAdmin,.mur-noces #envoyerLien{{flex:none;min-height:48px;border:1px solid #e3d9c8!important;background:#fff!important;text-decoration:none!important;color:#22332c!important;padding:0 14px}}
.mur-noces #dlgShare p.t{{font:500 14px Jost,sans-serif;color:#55635d;margin:20px 0 8px}}
.mur-noces .reseaux{{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.mur-noces .reseaux button{{background:#fff!important;color:#22332c!important;border:1px solid #e3d9c8!important;border-radius:8px!important;min-height:48px;font:500 14px Jost,sans-serif!important;display:flex;align-items:center;justify-content:center;gap:7px;box-shadow:none!important}}
.mur-noces .reseaux button::before{{content:"";width:9px;height:9px;border-radius:50%;background:var(--c,#b08c50);flex:none}}
.mur-noces .reseaux button[data-r=natif]::before{{display:none}}
.mur-noces .reseaux button:hover{{border-color:#b08c50!important}}
.mur-noces .qrb{{display:flex!important;width:100%;justify-content:center;margin:16px 0 4px!important;min-height:52px;border:1px solid #b08c50!important;background:#fffdf8!important;color:#22332c!important;text-decoration:none!important;font:600 16px Jost,sans-serif!important;border-radius:8px!important}}
.mur-noces #lienAdmin{{margin-top:18px;padding-top:14px;border-top:1px solid #e3d9c8}}
.mur-noces #dlgShare > .row:last-child .btn.l{{width:100%;margin-top:10px}}
.mur-noces dialog .btn{{border-radius:6px;font-family:Jost,sans-serif;font-weight:600}}
.mur-noces dialog .btn.acc{{background:#22332c;min-height:52px;font-size:17px}}
.mur-noces dialog .btn.l{{border:0;background:none;color:#55635d;text-decoration:underline;min-height:40px}}
.mur-noces dialog .info{{color:#55635d}}
</style>
<header class="top">
  <a class="logo" href="../"><img src="{'../' * (t['dir'].count('/') + 1)}assets/icons/icon-64.png" width="28" height="28" alt="">NoteCork</a>
  <h1 id="titre"><span id="titreTxt" spellcheck="false">…</span><small id="titreSous"></small></h1>
  <button class="btn acc" id="add" type="button">{t['add']}</button>
  <button class="btn w" id="share" type="button">{t['share']}</button>
</header>
<nav class="outils" id="outils" aria-label="Outils">
  <button type="button" id="mLibre">{t['libre']}</button>
  <button type="button" id="mCols">{t['colonnes']}</button>
  <span class="sep"></span>
  <button type="button" id="zMoins" aria-label="{t['zm']}">−</button>
  <button type="button" id="zPlus" aria-label="{t['zp']}">+</button>
  <span class="sep"></span>
  <button type="button" id="bClasse" class="admin" hidden>{t['classe']}</button>
  <button type="button" id="bSuppr" class="admin" hidden>🗑️ {t['suppr_mur']}</button>
  <button type="button" id="bValider" hidden></button>
  <button type="button" id="bDiapo" hidden></button>
  <button type="button" id="bNotif" hidden>🔔</button>
  <button type="button" id="bExport">{t['exporter']}</button>
  <button type="button" onclick="location.href='../'">{t['nouveau']}</button>
</nav>
<p class="bande" id="bandeFerme" hidden>{t['bande']}</p>
<div id="couv" hidden><div><h2 id="couvT"></h2><p id="couvN"></p></div></div>
<p class="limBar" id="limBar" hidden><span id="limTxt" data-t="{esc_attr(t['lim_bar'])}"></span><button type="button" id="limBtn">{t['lim_btn']}</button></p>
<div id="zone"><main id="mur" aria-label="NoteCork"></main></div>
<aside class="pubMur" id="pubMur" hidden data-ok="{esc_attr(t['lim_ok'])}">{f'<a href="{t["pub_url"]}" target="_blank" rel="noopener sponsored" id="pubLien">{t["pub_txt"]}</a>' if t['pub_url'] else f'<button type="button" id="pubLien">{t["pub_txt"]}</button>'}<button type="button" id="pubX">{t['pub_x']}</button></aside>

<dialog id="dlgAdd">
  <h2>{t.get('add_h', t['add'].replace('+ ',''))}</h2>
  <label class="t" for="txt">{t['txt_l']}</label>
  <textarea id="txt" maxlength="1000" placeholder="{t['txt_ph']}"></textarea>
  <label class="t" for="nom">{t['nom_l']}</label>
  <input type="text" id="nom" maxlength="40" autocomplete="given-name">
  <label class="t">{t['ajouter_l']}</label>
  <div class="pj">
    <label><i aria-hidden="true">{t['photo'].split(' ',1)[0]}</i><span>{t['photo'].split(' ',1)[1]}</span><input type="file" id="fCam" accept="image/*" capture="environment"></label>
    <label><i aria-hidden="true">{t['image'].split(' ',1)[0]}</i><span>{t['image'].split(' ',1)[1]}</span><input type="file" id="fImg" accept="image/*" multiple></label>
    <label><i aria-hidden="true">{t['video'].split(' ',1)[0]}</i><span>{t['video'].split(' ',1)[1]}</span><input type="file" id="fVid" accept="video/*"></label>
    <label><i aria-hidden="true">{t['fichier'].split(' ',1)[0]}</i><span>{t['fichier'].split(' ',1)[1]}</span><input type="file" id="fDoc"></label>
  </div>
  <p class="info" id="apercu" role="status"></p>
  <div id="choixCol"><label class="t" for="selCol">{t['colonne']}</label><select id="selCol"></select></div>
  <label class="t">{t['couleur']}</label>
  <div class="couls" id="couls"></div>
  <div class="row"><button class="btn acc" id="poser" type="button" data-t="{esc_attr(t['poser'])}">{t['poser']}</button><button class="btn l" data-close type="button">{t['annuler']}</button></div>
</dialog>
<dialog id="dlgCom">
  <h2 id="comT"></h2>
  <ul class="liste" id="comL"></ul>
  <label class="t" for="comTxt">{t['com_l']}</label>
  <textarea id="comTxt" maxlength="500" placeholder="{t['com_ph']}"></textarea>
  <div class="row"><button class="btn" id="comOk" type="button">{t['publier']}</button><button class="btn l" data-close type="button">{t['fermer']}</button></div>
  <p class="info"><button type="button" id="signaler" style="border:0;background:none;text-decoration:underline;padding:0">{t['signaler']}</button></p>
</dialog>
<dialog id="dlgShare">
  <h2>{t['sh_h']}</h2>
  <p>{t['sh_p']}</p>
  <div class="row"><input type="text" id="url" readonly style="flex:1 1 200px"><button class="btn" id="copier" type="button">{t['copier']}</button></div>
  <p class="t">{t['sh_via']}</p>
  <div class="reseaux" id="reseaux" data-msg="{esc_attr(t['sh_msg'])}">
    <button type="button" data-r="natif" hidden>📤 {t['sh_plus']}</button>
    <button type="button" data-r="wa" style="--c:#25d366">WhatsApp</button>
    <button type="button" data-r="ms" style="--c:#0084ff">Messenger</button>
    <button type="button" data-r="sms" style="--c:#34c759">SMS</button>
    <button type="button" data-r="mail" style="--c:#6b7280">E-mail</button>
    <button type="button" data-r="tg" style="--c:#229ed9">Telegram</button>
  </div>
  <button type="button" class="btn l qrb" id="qrOuvrir">{t['qr_b']}</button>
  <div id="lienAdmin" hidden>
    <label class="t">{t['adm_h']}</label><p class="info">{t['adm_p']}</p>
    <div class="row"><input type="text" id="urlAdmin" readonly style="flex:1 1 200px"><button class="btn l" id="copierAdmin" type="button">{t['copier']}</button></div>
    <label class="t" for="mailAdmin">{t['adm_mail']}</label>
    <div class="row"><input type="email" id="mailAdmin" autocomplete="email" style="flex:1 1 200px"><button class="btn l" id="envoyerLien" type="button">{t['envoyer']}</button></div>
  </div>
  <div class="row"><button class="btn l" data-close type="button">{t['fermer']}</button></div>
</dialog>
<div id="murApp" class="murapp" hidden data-t="{esc_attr(t['ma_t'])}" data-ios="{esc_attr(t['ma_ios'])}"><img src="{'../' * (t['dir'].count('/') + 1)}assets/icons/icon-192.png" width="44" height="44" alt=""><p><b id="maT"></b><span id="maS">{t['ma_s']}</span></p><button type="button" class="btn acc" id="maBtn">{t['ma_btn']}</button><button type="button" class="maX" id="maX" aria-label="{esc_attr(t['fermer'])}">✕</button></div>
<dialog id="dlgPremium" data-pay="{t['pay']}" data-merci="{esc_attr(t['pr_merci'])}" data-ok="{esc_attr(t['pr_ok'])}">
  <h2>{t['pr_h']}</h2>
  <ul class="prem"><li>{t['pr_1']}</li><li>{t['pr_2']}</li><li>{t['pr_3']}</li></ul>
  <div class="row"><button class="btn acc" id="prPayer" type="button">{t['pr_btn']} ({t['pr_prix']})</button></div>
  <div class="row"><button class="btn l" data-close type="button">{t['fermer']}</button></div>
</dialog>
<dialog id="dlgQr" data-h="{esc_attr(t['qr_h'])}" data-p="{esc_attr(t['qr_p'])}" data-h2="{esc_attr(t['qr_h2'])}" data-p2="{esc_attr(t['qr_p2'])}" data-bas="{esc_attr(t['qr_bas'])}">
  <h2>{t['qr_b'].replace('📱 ','')}</h2>
  <p class="info">{t['qr_info']}</p>
  <img id="qrImg" alt="QR code" style="width:100%;max-width:360px;display:block;margin:6px auto 12px;border-radius:12px;box-shadow:0 4px 14px #0002">
  <div class="row"><button class="btn" id="qrPrint" type="button">🖨️ {t['qr_print']}</button><button class="btn l" id="qrDl" type="button">⬇️ {t['qr_dl']}</button></div>
  <div class="row"><button class="btn l" data-close type="button">{t['fermer']}</button></div>
</dialog>
<dialog id="dlgClasse">
  <h2>{t['classe'].replace('🛡️ ','')}</h2>
  <p>{t['cl_p']}</p>
  <label class="sw"><input type="checkbox" id="optMod"><span><b>{t['o1']}</b><small>{t['o1s']}</small></span></label>
  <label class="sw"><input type="checkbox" id="optFerme"><span><b>{t['o2']}</b><small>{t['o2s']}</small></span></label>
  <label class="sw"><input type="checkbox" id="optAnon"><span><b>{t['o3']}</b><small>{t['o3s']}</small></span></label>
  <div class="row"><button class="btn" data-close type="button">{t['ok']}</button><button class="btn l" id="supprMur" type="button">{t['suppr_mur']}</button></div>
</dialog>
<dialog id="dlgVal"><h2>{t['val_h']}</h2><ul class="liste" id="valL"></ul><div class="row"><button class="btn l" data-close type="button">{t['fermer']}</button></div></dialog>
<dialog id="dlgExport"><h2>{t['exp_h']}</h2><p>{t['exp_p']}</p><div class="row"><button class="btn" id="expPdf" type="button">{t['exp_pdf']}</button><button class="btn" id="expCsv" type="button">{t['exp_csv']}</button></div><div class="row"><button class="btn l" data-close type="button">{t['fermer']}</button></div></dialog>
<dialog id="grand"><img id="grandImg" alt=""><button type="button" id="grandPrec" class="gnav" aria-label="‹" hidden>‹</button><button type="button" id="grandSuiv" class="gnav" aria-label="›" hidden>›</button><span id="grandPos"></span></dialog>
<dialog id="diapo"><div id="diapoCorps"></div><span id="diapoPos"></span><button type="button" id="diapoX" aria-label="✕">✕</button></dialog>
<div id="toast" role="status" hidden></div>
<script src="{'../' * (t['dir'].count('/') + 1)}assets/compte.js?v=8"></script>
<script src="{'../' * (t['dir'].count('/') + 1)}assets/board.js?v=28"></script>
<script src="{'../' * (t['dir'].count('/') + 1)}assets/notif.js?v=3"></script>
</body>
</html>
"""

CONF = {
 "fr": """<h1>Confidentialité et règles d'utilisation</h1>
<p>NoteCork est un service gratuit de murs de post-it en ligne. Aucun compte n'est nécessaire ; un compte facultatif permet de retrouver ses murs sur tous ses appareils.</p>
<h2>Ce que nous enregistrons</h2>
<ul><li>Le contenu de vos murs : titres, post-it, prénoms indiqués, réactions, commentaires, et les photos, vidéos et fichiers que vous ajoutez.</li>
<li>L'adresse e-mail, seulement si vous la donnez pour recevoir le lien de votre mur ou pour vous connecter. Elle sert uniquement à ces envois (lien du mur, code de connexion), jamais à de la publicité.</li>
<li>Si vous vous connectez : la liste des murs liés à votre compte. Le code de connexion n'est gardé que sous forme chiffrée, 10 minutes au plus.</li>
<li>Une empreinte anonyme de l'adresse IP, recalculée chaque jour, pour limiter les abus. L'adresse IP elle-même n'est pas conservée.</li></ul>
<p>Votre appareil garde les liens de vos murs et vos préférences (stockage local du navigateur). Des statistiques de visite anonymes sont comptées sans cookie (pages vues, murs créés). Aucun cookie publicitaire, aucun traceur.</p>
<h2>Qui voit vos murs</h2>
<p>Seules les personnes qui ont le lien d'un mur peuvent le voir. Les murs ne sont pas listés publiquement ni indexés. Le lien de gestion permet de valider, fermer ou supprimer le mur : gardez-le pour vous.</p>
<h2>Supprimer vos données</h2>
<p>La personne qui a créé un mur peut le supprimer à tout moment (bouton 🗑️ Supprimer le mur, dans le mur ou dans « Mes murs ») : le mur, ses post-it, ses commentaires et ses fichiers sont effacés. L'auteur d'un post-it peut le supprimer depuis l'appareil qui l'a publié. Si vous avez un compte, vous pouvez le supprimer vous-même à tout moment (Mon compte, Supprimer mon compte) : votre e-mail et la liste de vos murs sont effacés.</p>
<h2>Règles</h2>
<p>Il est interdit de publier des contenus illégaux, haineux, violents, à caractère sexuel, ou qui portent atteinte à la vie privée ou aux droits d'autrui. Chaque post-it peut être signalé (bouton 💬, puis Signaler) : il est masqué automatiquement après plusieurs signalements et nous le vérifions.</p>
<h2>Hébergement</h2>
<p>Le site est hébergé par GitHub Pages. Les données et fichiers sont stockés chez Supabase, dans l'Union européenne.</p>""",
 "en": """<h1>Privacy and terms of use</h1>
<p>NoteCork is a free online sticky note board service. No account is needed; an optional account lets you find your boards on all your devices.</p>
<h2>What we store</h2>
<ul><li>The content of your boards: titles, sticky notes, names you type, reactions, comments, and the photos, videos and files you add.</li>
<li>Your email address, only if you give it to receive your board link or to sign in. It is used only for those emails (board link, sign-in code), never for advertising.</li>
<li>If you sign in: the list of boards linked to your account. The sign-in code is only kept encrypted, for 10 minutes at most.</li>
<li>An anonymous fingerprint of your IP address, recomputed every day, to limit abuse. The IP address itself is not kept.</li></ul>
<p>Your device keeps your board links and preferences (browser local storage). Anonymous visit statistics are counted without cookies (page views, boards created). No advertising cookies, no trackers.</p>
<h2>Who sees your boards</h2>
<p>Only people who have a board's link can see it. Boards are not listed publicly or indexed. The admin link lets you approve, close or delete the board: keep it to yourself.</p>
<h2>Deleting your data</h2>
<p>The person who created a board can delete it at any time (🗑️ Delete the board button, on the board or in “My boards”): the board, its sticky notes, comments and files are erased. The author of a sticky note can delete it from the device that posted it. If you have an account, you can delete it yourself at any time (My account, Delete my account): your email and your list of boards are erased.</p>
<h2>Rules</h2>
<p>You must not post illegal, hateful, violent or sexual content, or content that breaches someone's privacy or rights. Any sticky note can be reported (💬 button, then Report): it is hidden automatically after several reports and we review it.</p>
<h2>Hosting</h2>
<p>The site is hosted by GitHub Pages. Data and files are stored by Supabase, in the European Union.</p>""",
}

CONF.update(langues.CONF)
def conf(k):
    t = T[k]; d = t["conf_dir"]
    url = f"{BASE}/{t['dir']}{d}"; alt = "conf"
    return head(t, t["conf_title"], t["desc"], url, alt, d) + f"""<body class="mur-noces">
<style>
.mur-noces{{--acc:#8a6a35}}
.mur-noces .top{{background:#fbf8f4;color:#22332c;border-bottom:1px solid #e3d9c8;padding:12px 16px 14px;display:grid;grid-template-columns:1fr auto;grid-template-areas:"logo share" "titre titre" "add add";gap:10px 12px;align-items:center}}
.mur-noces .top .logo{{grid-area:logo;font:600 20px/1 "Cormorant Garamond",Georgia,serif;color:#55635d;opacity:1;flex-basis:auto}}
.mur-noces .top .logo img{{width:24px;height:24px;border-radius:6px}}
.mur-noces .top h1{{grid-area:titre;font:600 34px/1.05 "Cormorant Garamond",Georgia,serif;color:#22332c;text-align:center;margin:4px 0 0}}
.mur-noces .top h1 small{{font:400 13px/1.4 Jost,sans-serif;color:#6c7a73;opacity:1;margin-top:6px}}
.mur-noces #titreTxt[contenteditable=true]{{border-bottom:1px dashed #b08c5088}}
.mur-noces #titreTxt[contenteditable=true]:focus{{background:#fff;border-bottom-color:#b08c50}}
.mur-noces .top #add{{grid-area:add;width:100%;min-height:50px;border-radius:999px;background:#22332c;color:#fff;font:600 17px Jost,sans-serif}}
.mur-noces .top #share{{grid-area:share;min-height:38px;padding:0 16px;border-radius:999px;background:#fff;color:#22332c;border:1px solid #e3d9c8;font:500 14px Jost,sans-serif}}
@media (min-width:760px){{.mur-noces .top{{grid-template-columns:auto 1fr auto auto;grid-template-areas:"logo titre share add"}}.mur-noces .top #add{{width:auto;padding:0 24px}}.mur-noces .top h1{{margin:0}}}}
.mur-noces .outils{{padding:8px 12px;border-bottom:1px solid #e3d9c8;gap:6px}}
.mur-noces .outils button{{min-height:34px;padding:0 12px;border:1px solid #e3d9c8;border-radius:999px;background:#fff;font:500 13px Jost,sans-serif;color:#22332c}}
.mur-noces .outils button.on{{background:#22332c;border-color:#22332c;color:#fff}}
.mur-noces .outils .sep{{height:20px;background:#e3d9c8}}
.mur-noces .vide{{font-family:Jost,sans-serif;font-size:16px}}
.mur-noces dialog{{background:#fbf8f4;color:#22332c;border-radius:8px;padding:24px 22px;font-family:Jost,Nunito,sans-serif;box-shadow:0 24px 60px #22332c40}}
.mur-noces dialog h2{{font:600 32px/1.05 "Cormorant Garamond",Georgia,serif;margin:0 0 14px}}
.mur-noces dialog label.t{{font:500 14px Jost,sans-serif;color:#55635d;margin:16px 0 6px}}
.mur-noces dialog input[type=text],.mur-noces dialog input[type=email],.mur-noces dialog textarea,.mur-noces dialog select{{font-family:Jost,sans-serif;border:1px solid #e3d9c8;border-radius:6px;background:#fff;color:#22332c}}
.mur-noces #txt{{font:600 24px/1.25 Caveat,cursive;min-height:130px;padding:14px;resize:vertical}}
.mur-noces #txt::placeholder{{color:#9aa49f}}
.mur-noces dialog :focus-visible{{outline:2px solid #b08c50;outline-offset:2px}}
.mur-noces .pj{{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}}
.mur-noces .pj label{{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:74px;padding:8px 4px;border:1px solid #e3d9c8;border-radius:8px;background:#fff;font:500 13px Jost,sans-serif;color:#22332c;text-align:center;transition:border-color .15s,background .15s}}
.mur-noces .pj label:hover,.mur-noces .pj label:focus-within{{border-color:#b08c50;background:#fffdf8}}
.mur-noces .pj label i{{font-style:normal;font-size:24px;line-height:1}}
.mur-noces .couls{{gap:12px}}.mur-noces .couls button{{width:36px;height:36px;border:2px solid #fff;box-shadow:0 0 0 1px #e3d9c8}}
.mur-noces .couls button.on{{box-shadow:0 0 0 2px #22332c}}
.mur-noces dialog .row{{display:flex;gap:8px;align-items:stretch}}
.mur-noces #dlgAdd .row,.mur-noces #dlgPremium .row{{flex-direction:column;gap:6px;margin-top:22px}}
.mur-noces #dlgShare p{{margin:0 0 14px;color:#55635d}}
.mur-noces #url,.mur-noces #urlAdmin,.mur-noces #mailAdmin{{flex:1 1 auto!important;min-width:0;height:48px;font-size:15px;padding:0 12px}}
.mur-noces #copier{{background:#22332c;min-height:48px;padding:0 16px;flex:none}}
.mur-noces #dlgShare .row{{flex-wrap:nowrap}}
.mur-noces #copierAdmin,.mur-noces #envoyerLien{{flex:none;min-height:48px;border:1px solid #e3d9c8!important;background:#fff!important;text-decoration:none!important;color:#22332c!important;padding:0 14px}}
.mur-noces #dlgShare p.t{{font:500 14px Jost,sans-serif;color:#55635d;margin:20px 0 8px}}
.mur-noces .reseaux{{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}
.mur-noces .reseaux button{{background:#fff!important;color:#22332c!important;border:1px solid #e3d9c8!important;border-radius:8px!important;min-height:48px;font:500 14px Jost,sans-serif!important;display:flex;align-items:center;justify-content:center;gap:7px;box-shadow:none!important}}
.mur-noces .reseaux button::before{{content:"";width:9px;height:9px;border-radius:50%;background:var(--c,#b08c50);flex:none}}
.mur-noces .reseaux button[data-r=natif]::before{{display:none}}
.mur-noces .reseaux button:hover{{border-color:#b08c50!important}}
.mur-noces .qrb{{display:flex!important;width:100%;justify-content:center;margin:16px 0 4px!important;min-height:52px;border:1px solid #b08c50!important;background:#fffdf8!important;color:#22332c!important;text-decoration:none!important;font:600 16px Jost,sans-serif!important;border-radius:8px!important}}
.mur-noces #lienAdmin{{margin-top:18px;padding-top:14px;border-top:1px solid #e3d9c8}}
.mur-noces #dlgShare > .row:last-child .btn.l{{width:100%;margin-top:10px}}
.mur-noces dialog .btn{{border-radius:6px;font-family:Jost,sans-serif;font-weight:600}}
.mur-noces dialog .btn.acc{{background:#22332c;min-height:52px;font-size:17px}}
.mur-noces dialog .btn.l{{border:0;background:none;color:#55635d;text-decoration:underline;min-height:40px}}
.mur-noces dialog .info{{color:#55635d}}
</style>
<header class="top"><a class="logo" href="../">NoteCork</a></header>
<main class="wrap" style="max-width:760px;padding-top:20px;padding-bottom:40px">{CONF[k]}</main>
<footer class="pied"><a href="../">NoteCork</a></footer>
</body>
</html>
"""

def sw(s, p):
    pre = "../" * p.count("/")
    return s.replace("</body>", f'<script>if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("{pre}sw.js").catch(()=>{{}}))</script>\n</body>')

def ecrire(p, s):
    s = sw(s, p)
    p = os.path.join(ICI, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    assert "\u2014" not in s and "\u2013" not in s, p
    open(p, "w").write(s)

def seo():
    """robots.txt, sitemap.xml (avec hreflang et images) et llms.txt, pour Google, Bing et les IA."""
    import datetime
    jour = datetime.date.today().isoformat()
    u = []
    for page, prio, freq in (("home", "1.0", "weekly"), ("conf", "0.3", "yearly")):
        A = alts(page)
        liens = "".join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{A[x]}"/>' for x in LANGS) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{A["en"]}"/>'
        for k in LANGS:
            img = f"\n<image:image><image:loc>{BASE}/assets/og-{k if k in OG else 'en'}.png</image:loc></image:image>" if page == "home" else ""
            u.append(f"<url><loc>{A[k]}</loc><lastmod>{jour}</lastmod><changefreq>{freq}</changefreq><priority>{prio}</priority>\n{liens}{img}</url>")
    for page in ["gi"] + ["g:" + g["id"] for g in guides.GUIDES]:
        A = alts(page)
        liens = "".join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{A[x]}"/>' for x in A) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{A["en"]}"/>'
        for k in A:
            u.append(f"<url><loc>{A[k]}</loc><lastmod>{jour}</lastmod><changefreq>monthly</changefreq><priority>{'0.6' if page == 'gi' else '0.8'}</priority>\n{liens}</url>")
    open(os.path.join(ICI, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "\n".join(u) + "\n</urlset>\n")
    open(os.path.join(ICI, "robots.txt"), "w").write(f"""User-agent: *
Allow: /
Disallow: /board/
""" + "".join(f"Disallow: /{T[x]['dir']}board/\n" for x in LANGS if x != "en") + f"""
# IA : bienvenue (OpenAI, Anthropic, Google, Perplexity, Microsoft...)
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: bingbot
Allow: /

Sitemap: {BASE}/sitemap.xml
""")
    fr, en = T["fr"], T["en"]
    mods = lambda k: "\n".join(f"- {m[1]} : {m[2]}" if k == "fr" else f"- {m[1]}: {m[2]}" for m in MODELES[k])
    faq = lambda k: "\n\n".join(f"### {q}\n{r}" for q, r in T[k]["faq"])
    open(os.path.join(ICI, "llms.txt"), "w").write(f"""# NoteCork

> NoteCork is a free digital wedding guestbook. The couple creates a guestbook in one click, with no account, prints the QR code for the tables, and guests leave a message, their photos and videos from their phone, with no app. Available in English, French, Spanish, German, Italian and Portuguese.

- Website: {BASE}/
- Other languages: French {BASE}/fr/, Spanish {BASE}/es/, German {BASE}/de/, Italian {BASE}/it/, Portuguese {BASE}/pt/
- Free plan: guestbook kept forever, 50 messages with photos shown (later messages are kept and unlocked with the Wedding plan), a small ad at the bottom of the guestbook.
- Wedding plan: one payment per guestbook, no subscription: unlimited messages, guest videos, no ads. {'Launch price: $4.99 or 4.99 EUR until April 30, 2027, then $14.99 or 14.99 EUR.' if mariage._dt.date.today() <= mariage.FIN_LANCEMENT else 'Price: $14.99 or 14.99 EUR.'}
- No account needed to create or join a board. Optional sign-in with a 6-digit code sent by email (no password) to find your boards on every device.
- Works on phone, tablet and computer, in the browser. Can be installed as an app (PWA) on Android, iPhone and computer.
- Privacy: boards are only visible to people who have the link. Data is stored in the European Union. Privacy policy: {BASE}/privacy/

## Templates

{chr(10).join(f'- {m[1]}: {m[2]}' for m in MODELES['en'][:mariage.NB])}

## Main features

- Guests need no app and no account: they scan the QR code or open the link
- Free layout or columns (drag notes between columns)
- Photos (10 MB), any file (15 MB), YouTube and web links, free
- Printable QR code card for the tables, in a wedding style
- Guest videos up to 3 minutes with the Wedding plan
- Slideshow of all photos
- Reactions and comments on each sticky note
- Settings for the owner: approve sticky notes before they appear, close the board, hide names
- Report button: a reported sticky note is hidden after several reports
- Export as PDF or spreadsheet
- The board owner can delete the whole board at any time

## FAQ

{faq("en")}

## Guides

""" + "\n".join(f"- {g['en']['h1']}: {BASE}/guides/{g['en']['slug']}/" for g in guides.GUIDES) + f"""

## Other languages

""" + "\n".join(f"- {NOMS[x]}: {BASE}/{T[x]['dir']}" for x in LANGS if x != "en") + f"""

## Version française

NoteCork : mur de post-it en ligne gratuit et sans compte, alternative à Padlet. {BASE}/fr/

{mods("fr")}

{faq("fr")}
""")

def idmod(k, fr_id):
    i = [m[0] for m in MODELES["fr"]].index(fr_id)
    return MODELES[k][i][0]

STYLE_G = """<style>
.gh{background:var(--bar);color:#fff;padding:22px 0 34px}.gh .logo{font:700 30px/1 Caveat,cursive;color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:10px}
.gh h1{font:700 clamp(36px,8vw,56px)/1.05 Caveat,cursive;margin:22px 0 12px}.gh p{max-width:640px;font-size:18px;line-height:1.55;color:#e6f2ec;margin:0 0 20px}
.cta{display:inline-flex;flex-direction:column;align-items:flex-start;background:var(--acc);color:#fff;text-decoration:none;border-radius:16px;padding:14px 22px;font-weight:800;font-size:18px;box-shadow:0 8px 20px #0003}
.cta small{font-weight:600;font-size:13px;opacity:.9}.gs{padding:26px 0}.gs h2{font:700 34px/1.1 Caveat,cursive;margin:0 0 14px}
.gl{list-style:none;padding:0;margin:0;display:grid;gap:10px}.gl li{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.gl li::before{content:"📌 "}.et{counter-reset:e;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.et div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;counter-increment:e}.et h3{margin:0 0 6px;font-size:18px}.et h3::before{content:counter(e) ". "}.et p{margin:0}
.gi{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}.gi a{display:block;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;color:inherit;text-decoration:none}
.art p,.art li{font-size:17px;line-height:1.65}.art ul{padding-left:20px}.art li{margin:6px 0}.art h3{margin:22px 0 8px;font-size:19px}.art blockquote{margin:10px 0;padding:10px 14px;background:var(--card);border-left:4px solid #e2b33c;border-radius:8px}
.ph{margin:26px 0 6px}.ph img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:6px;box-shadow:0 14px 34px #22332c22}.ph.haut{margin-top:-30px}
body{background:#fbf8f4;color:#22332c;font-family:Jost,Nunito,sans-serif}.gh{background:#22332c!important}.gh .logo{font:600 28px/1 "Cormorant Garamond",Georgia,serif!important}
.gh h1,.gs h2{font-family:"Cormorant Garamond",Georgia,serif!important;font-weight:600!important;letter-spacing:-.01em}.gh h1{font-size:clamp(34px,6vw,52px)!important}.gs h2{font-size:32px!important}
.cta{background:#b08c50!important;border-radius:6px!important}.art blockquote{border-left-color:#b08c50!important}.gl li::before{content:"♡ "!important;color:#b08c50}
.gi a b{display:block;font-size:17px;margin-bottom:4px}.gi a span{font-size:14px;opacity:.8}.fil{font-size:14px;margin:14px 0 0}.fil a{color:#fff}
</style>"""

def photo(nom, k, up, haut=False):
    alt = mariage.PHOTOS[nom][0 if k == "fr" else 1]
    return (f'<figure class="ph{" haut" if haut else ""}"><img src="{up}assets/photos/{nom}.jpg" srcset="{up}assets/photos/{nom}-640.jpg 640w, {up}assets/photos/{nom}.jpg 1280w" '
            f'sizes="(max-width:900px) 100vw, 860px" alt="{alt}" width="1280" height="840" {"fetchpriority=\"high\"" if haut else "loading=\"lazy\""} decoding="async"></figure>')

def page_guide(k, g):
    t = T[k]; u = guides.UI[k]; G = g[k]; up = "../" * (t["dir"].count("/") + 2)
    url = f"{BASE}/{t['dir']}guides/{G['slug']}/"
    accueil_url = up + t["dir"]
    titre = g.get("titre", {}).get(k, "")
    cta = f"{accueil_url}?modele={idmod(k, g['modele'])}" + (f"&titre={titre.replace(' ', '%20').replace(chr(39), '%27')}" if titre else "") + f"&src=guide_{g['id']}"
    faq_ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in G["faq"]]}, ensure_ascii=False)
    howto = json.dumps({"@context": "https://schema.org", "@type": "HowTo", "name": G["h1"], "step": [{"@type": "HowToStep", "name": a, "text": b} for a, b in G["etapes"]]}, ensure_ascii=False)
    autres = "".join(f'<a href="../{x[k]["slug"]}/"><b>{x[k]["h1"]}</b><span>{x[k]["desc"][:90]}...</span></a>' for x in guides.GUIDES if x["id"] != g["id"])[:0] or "".join(f'<a href="../{x[k]["slug"]}/"><b>{x[k]["h1"]}</b></a>' for x in guides.GUIDES if x["id"] != g["id"])
    ph = mariage.PHOTOS_GUIDE.get(g["id"], ("invites", "alliances"))
    btn = f'<a class="cta" href="{cta}" onclick="window.NCSTAT&&NCSTAT(\'guide_cta\',\'{g["id"]}\')">{u["cta"]}<small>{u["cta_s"]}</small></a>'
    return head(t, G["title"], G["desc"], url, "g:" + g["id"], "guides/x/") + STYLE_G + f"""<body>
<header class="gh"><div class="wrap"><a class="logo" href="{accueil_url}"><img src="{up}assets/icons/icon-64.png" width="36" height="36" alt="">NoteCork</a>
<p class="fil"><a href="{accueil_url}">{u['accueil']}</a> › <a href="../">{u['lien']}</a></p>
<h1>{G['h1']}</h1><p>{G['intro']}</p>{btn}</div></header>
<main class="wrap">
{photo(ph[0], k, up, True)}
{''.join(f'<section class="gs art"><h2>{a}</h2>{h}</section>' + (photo(ph[1], k, up) if i == 1 else '') for i, (a, h) in enumerate(G.get('article', [])))}
<section class="gs"><h2>{u['etapes']}</h2><div class="et">{''.join(f'<div><h3>{a}</h3><p>{b}</p></div>' for a, b in G['etapes'])}</div></section>
<section class="gs"><h2>{u['pourquoi']}</h2><ul class="gl">{''.join(f'<li>{x}</li>' for x in G['pourquoi'])}</ul></section>
<section class="gs"><h2>{u['idees']}</h2><ul class="gl">{''.join(f'<li>{x}</li>' for x in G['idees'])}</ul></section>
<section class="gs"><h2>{u['faq']}</h2>{''.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q, r in G['faq'])}</section>
<section class="gs" style="text-align:center">{btn}</section>
{f'<section class="gs"><h2>{u["autres"]}</h2><div class="gi">{autres}</div></section>' if autres else ''}
</main>
<footer class="pied"><a href="{accueil_url}">NoteCork</a> · <a href="../">{u['lien']}</a> · <a href="{up}{T['fr' if k == 'en' else 'en']['dir']}guides/{g['fr' if k == 'en' else 'en']['slug']}/" hreflang="{'fr' if k == 'en' else 'en'}">{NOMS['fr' if k == 'en' else 'en']}</a></footer>
<script type="application/ld+json">{faq_ld}</script><script type="application/ld+json">{howto}</script>
</body>
</html>
"""

def page_guides(k):
    t = T[k]; u = guides.UI[k]; up = "../" * (t["dir"].count("/") + 1)
    url = f"{BASE}/{t['dir']}guides/"
    return head(t, u["index_title"], u["index_desc"], url, "gi", "guides/") + STYLE_G + f"""<body>
<header class="gh"><div class="wrap"><a class="logo" href="{up}{t['dir']}"><img src="{up}assets/icons/icon-64.png" width="36" height="36" alt="">NoteCork</a>
<h1>{u['index_h1']}</h1><p>{u['index_intro']}</p></div></header>
<main class="wrap"><section class="gs"><div class="gi">{''.join(f'<a href="{x[k]["slug"]}/"><img src="{up}assets/photos/{mariage.PHOTOS_GUIDE.get(x["id"], ("invites",))[0]}-640.jpg" alt="" width="640" height="420" loading="lazy" style="display:block;width:calc(100% + 32px);margin:-14px -16px 12px;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:14px 14px 0 0"><b>{x[k]["h1"]}</b><span>{x[k]["desc"]}</span></a>' for x in guides.GUIDES)}</div></section></main>
<footer class="pied"><a href="{up}{t['dir']}">NoteCork</a> · <a href="{up}{T['fr' if k == 'en' else 'en']['dir']}guides/" hreflang="{'fr' if k == 'en' else 'en'}">{NOMS['fr' if k == 'en' else 'en']}</a></footer>
</body>
</html>
"""

def manifeste(k):
    t = T[k]
    if k == "en": return
    m = json.load(open(os.path.join(ICI, "manifest.webmanifest")))
    m.update(description=t["man"], lang=k, start_url="./?src=pwa", scope="../")
    if "related_applications" in m: m["related_applications"] = [{"platform": "webapp", "url": f"{BASE}/{t['dir']}manifest.webmanifest"}]
    m["icons"] = [dict(i, src="../" + i["src"].lstrip("./")) if not i["src"].startswith("../") else i for i in m["icons"]]
    os.makedirs(os.path.join(ICI, t["dir"]), exist_ok=True)
    open(os.path.join(ICI, t["dir"], "manifest.webmanifest"), "w").write(json.dumps(m, ensure_ascii=False, indent=2) + "\n")

for k in ("fr", "en"):
    ecrire(T[k]["dir"] + "guides/index.html", page_guides(k))
    for g in guides.GUIDES: ecrire(T[k]["dir"] + "guides/" + g[k]["slug"] + "/index.html", page_guide(k, g))
    for g in GUIDES_RETIRES:
        acc = "../../" + ("" if k == "fr" else "")
        ecrire(T[k]["dir"] + "guides/" + g[k]["slug"] + "/index.html", f'<!DOCTYPE html><html lang="{k}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>NoteCork</title><link rel="canonical" href="{BASE}/{T[k]["dir"]}"><meta http-equiv="refresh" content="0;url=../../"></head><body><a href="../../">NoteCork</a></body></html>\n')
for k in LANGS:
    manifeste(k)
    t = T[k]
    ecrire(t["dir"] + "index.html", accueil(k))
    ecrire(t["dir"] + "board/index.html", board(k))
    ecrire(t["dir"] + t["conf_dir"] + "index.html", conf(k))
seo()
print("ok")
