# -*- coding: utf-8 -*-
# 29 déc 2026 (Jeremy) : mini-site de l'appli Daily Blocks sur jdjweb.app/dailyblocks/ (FR) et /dailyblocks/en/ (EN),
# avec la page des défis entre amis jdjweb.app/dailyblocks/d/ (les liens « Défier un ami » de l'appli y arrivent).
# Sources : .work/jdjweb/dailyblocks-src (a/ = polices, icône, captures, images de partage ; legal.json = textes légaux).
# Usage : python3 .work/jdjweb/db.py build   (depuis la racine de jeremstyke.github.io ; appelé par app.py)
#         python3 .work/jdjweb/db.py og      (refait les images de partage, avec Chrome)
import os, sys, json, shutil, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import HOST, PRE, OUT
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, 'dailyblocks-src')
SLUG = 'dailyblocks'
P = PRE + '/' + SLUG            # /dailyblocks sur jdjweb.app
URL = HOST + P                  # https://jdjweb.app/dailyblocks
STORE_ID = '6849673246'
STORE = 'https://apps.apple.com/app/id' + STORE_ID
EN_LIGNE = False                # passer à True le jour où Daily Blocks est sur l'App Store
ADS = 'pub-8638687738606649'    # éditeur AdMob (app-ads.txt)

FONTS = ('@font-face{font-family:"Baloo 2";font-weight:800;font-display:swap;src:url(%(a)s/baloo-800.woff2) format("woff2")}'
         '@font-face{font-family:Nunito;font-weight:700;font-display:swap;src:url(%(a)s/nunito-700.woff2) format("woff2")}'
         '@font-face{font-family:Nunito;font-weight:900;font-display:swap;src:url(%(a)s/nunito-900.woff2) format("woff2")}')

# Couleurs de l'appli : dégradé rose violet, plateau blanc, billes brillantes, bouton jaune
CSS = """
:root{--rose:#ff8fd0;--vio:#8b5cff;--prune:#2b1440;--prune2:#5b3a80;--fond:#fff7fd;--jaune:#ffc93c;--jaune2:#f5a300;
--r:#f43f5e;--y:#fbbf24;--b:#3b82f6;--g:#1fc997;--v:#a855f7}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font:700 17px/1.6 Nunito,system-ui,-apple-system,sans-serif;color:var(--prune);background:var(--fond)}
h1,h2,h3{font-family:"Baloo 2",Nunito,sans-serif;font-weight:800;line-height:1.05;margin:0;letter-spacing:-.01em}
a{color:#7a2fd0}a:focus-visible,button:focus-visible{outline:3px solid var(--prune);outline-offset:3px;border-radius:8px}
img{max-width:100%;height:auto;display:block}
.w{max-width:1080px;margin:0 auto;padding:0 20px}
.b{display:inline-block;width:var(--s,26px);height:var(--s,26px);border-radius:50%;flex:none;
background:radial-gradient(circle at 33% 27%,#fff 0 11%,transparent 13%),radial-gradient(circle at 45% 35%,color-mix(in srgb,var(--c) 75%,#fff) 0,var(--c) 45%,color-mix(in srgb,var(--c) 70%,#000) 100%);
box-shadow:inset 0 calc(var(--s,26px)*-.12) 0 rgba(0,0,0,.14),0 calc(var(--s,26px)*.1) calc(var(--s,26px)*.18) rgba(60,10,90,.25)}
.top{background:linear-gradient(160deg,#ff9ad5 0%,#d98bff 45%,#8b6bff 100%);color:#fff;position:relative;overflow:hidden}
.nav{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 0}
.logo{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font:800 24px/1 "Baloo 2",sans-serif}
.logo img{width:40px;height:40px;border-radius:11px;box-shadow:0 4px 12px rgba(60,10,90,.3)}
.nav nav{display:flex;gap:6px;align-items:center}
.nav nav a{color:#fff;text-decoration:none;font-weight:900;font-size:15px;padding:8px 12px;border-radius:999px}
.nav nav a:hover{background:rgba(255,255,255,.18)}
.nav nav a.lg{background:rgba(255,255,255,.22)}
@media(max-width:560px){.nav nav a.cache{display:none}}
.hero{display:grid;grid-template-columns:1.05fr .95fr;gap:36px;align-items:center;padding:30px 0 70px}
@media(max-width:820px){.hero{grid-template-columns:1fr;padding:14px 0 46px;text-align:center}}
.hero h1{font-size:clamp(40px,6.4vw,72px);text-shadow:0 4px 0 rgba(90,20,120,.18)}
.hero p.l{font-size:clamp(18px,2.2vw,21px);margin:18px 0 26px;max-width:30em;color:#fff;opacity:.96}
@media(max-width:820px){.hero p.l{margin-left:auto;margin-right:auto}}
.cta{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
@media(max-width:820px){.cta{justify-content:center}}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:0 24px;border-radius:18px;font:900 18px/1 Nunito,sans-serif;text-decoration:none;
color:#3d1d00;background:linear-gradient(#ffd75e,var(--jaune));box-shadow:inset 0 -5px 0 rgba(0,0,0,.16),0 10px 24px rgba(120,40,0,.22)}
.btn svg{width:22px;height:22px}
.btn.off{background:rgba(255,255,255,.9);color:var(--prune);box-shadow:inset 0 -4px 0 rgba(0,0,0,.08)}
.btn2{color:#fff;font-weight:900;text-decoration:none;padding:14px 10px;border-bottom:3px solid rgba(255,255,255,.5)}
.btn2:hover{border-color:#fff}
.note{font-size:14px;opacity:.85;margin:12px 0 0}
.tel{position:relative;justify-self:center;width:min(310px,72vw)}
.tel .ecran{border-radius:44px;padding:11px;background:#1c0d33;box-shadow:0 30px 60px rgba(60,10,100,.45),inset 0 0 0 2px #3a2560;transform:rotate(3deg)}
.tel .ecran img{border-radius:34px;width:100%}
.tel .b{position:absolute;animation:tombe .9s cubic-bezier(.3,1.4,.5,1) both}
@keyframes tombe{from{transform:translateY(-120px) scale(.6);opacity:0}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.tel .b{animation:none}}
.vague{display:block;width:100%;height:46px;margin-top:-46px;position:relative}
section{padding:64px 0}
section h2{font-size:clamp(32px,4.4vw,48px);margin-bottom:14px}
section p.s{font-size:19px;max-width:38em;margin:0 0 30px;color:var(--prune2)}
.defi{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}
@media(max-width:820px){.defi{grid-template-columns:1fr}}
.pts{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.pts li{display:flex;gap:14px;align-items:flex-start;background:#fff;border-radius:20px;padding:16px 18px;box-shadow:0 6px 0 #f1dcf6,0 10px 24px rgba(120,40,160,.08)}
.pts li .b{margin-top:3px}.pts li b{display:block;font-weight:900;font-size:18px}
.pts li span{color:var(--prune2);font-size:16px}
.plateau{width:100%;background:#fff;border-radius:28px;padding:16px;display:grid;grid-template-columns:repeat(8,1fr);gap:6px;box-shadow:0 12px 0 #e8cdf4,0 24px 40px rgba(120,40,160,.18);max-width:420px;margin:0 auto}
.plateau i{aspect-ratio:1;border-radius:10px;display:block}.plateau i:not(.b){background:#efe3fb}
.plateau i.b{width:100%;height:auto;aspect-ratio:1;border-radius:50%;--s:36px}
.modes{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
@media(max-width:820px){.modes{grid-template-columns:1fr}}
.mode{background:#fff;border-radius:26px;padding:24px;box-shadow:0 8px 0 #f1dcf6,0 14px 30px rgba(120,40,160,.08)}
.mode .t{display:flex;gap:6px;margin-bottom:14px}
.mode h3{font-size:30px;margin-bottom:8px}.mode p{margin:0;color:var(--prune2)}
.bonus{background:linear-gradient(160deg,#2b1440,#4b1f7a);color:#fff;border-radius:32px;padding:40px;display:grid;grid-template-columns:1fr auto;gap:30px;align-items:center}
@media(max-width:820px){.bonus{grid-template-columns:1fr;padding:28px}}
.bonus h2{color:#fff}.bonus p{color:#e9dcff;margin:0 0 18px;font-size:18px}
.bonus ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.bonus li{display:flex;gap:12px;align-items:center;font-weight:900;font-size:18px}
.bonus li em{font-style:normal;display:grid;place-items:center;width:50px;height:50px;border-radius:16px;background:rgba(255,255,255,.12);font-size:26px;flex:none}
.bonus .tel{width:min(260px,64vw)}.bonus .tel .ecran{transform:rotate(-3deg)}
.carte{max-width:360px;margin:0 auto;border-radius:30px;padding:26px;text-align:center;color:#fff;background:linear-gradient(160deg,#ff9ad5,#8b6bff);box-shadow:0 20px 40px rgba(120,40,160,.3)}
.carte .q{font:800 26px/1.1 "Baloo 2",sans-serif;color:#fff6c2}.carte .sc{font:800 78px/1 "Baloo 2",sans-serif;margin:8px 0 0;text-shadow:0 4px 0 rgba(90,20,120,.25)}
.carte .st{font-size:15px;opacity:.95;margin:4px 0 18px}.carte .bt{display:block;border-radius:16px;padding:14px;font-weight:900;color:#3d1d00;background:linear-gradient(#ffd75e,var(--jaune));box-shadow:inset 0 -4px 0 rgba(0,0,0,.15)}
.faq details{background:#fff;border-radius:18px;margin:0 0 12px;box-shadow:0 5px 0 #f1dcf6}
.faq summary{cursor:pointer;list-style:none;padding:18px 54px 18px 20px;font-weight:900;font-size:18px;position:relative}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";position:absolute;right:20px;top:50%;transform:translateY(-50%);font:800 28px/1 "Baloo 2",sans-serif;color:var(--vio)}
.faq details[open] summary::after{content:"\\2212"}
.faq details p{margin:0;padding:0 20px 18px;color:var(--prune2)}
.fin{text-align:center;background:linear-gradient(160deg,#ff9ad5,#8b6bff);color:#fff;border-radius:34px;padding:46px 24px}
.fin h2{color:#fff}.fin p{margin:10px auto 24px;max-width:30em;font-size:18px}
.fin .cta{justify-content:center}
.doc{max-width:760px}.doc h2{font-size:26px;margin:28px 0 8px}.doc p,.doc li{color:var(--prune2)}
.doc .upd{font-size:14px;opacity:.8}.doc .mail{display:inline-block;margin:6px 0 10px;font-weight:900;font-size:19px}
.tete{padding:6px 0 44px}.tete h1{font-size:clamp(36px,5.4vw,56px)}.tete p{margin:10px 0 0;font-size:19px;opacity:.95;max-width:34em}
.regles{display:grid;gap:16px;counter-reset:n}
.regle{display:grid;grid-template-columns:56px 1fr;gap:16px;align-items:start;background:#fff;border-radius:22px;padding:20px;box-shadow:0 6px 0 #f1dcf6}
.regle::before{counter-increment:n;content:counter(n);display:grid;place-items:center;width:56px;height:56px;border-radius:50%;font:800 28px/1 "Baloo 2",sans-serif;color:#3d1d00;background:linear-gradient(#ffd75e,var(--jaune));box-shadow:inset 0 -4px 0 rgba(0,0,0,.15)}
.regle h2{font-size:24px;margin:4px 0 4px}.regle p{margin:0;color:var(--prune2)}
.astuces{list-style:none;padding:0;margin:0;display:grid;gap:12px}
.astuces li{background:#fff;border-radius:18px;padding:16px 18px;box-shadow:0 5px 0 #f1dcf6;color:var(--prune2)}
.astuces li b{color:var(--prune)}
footer{padding:40px 0 60px;color:var(--prune2);font-size:15px}
footer .w{display:flex;flex-wrap:wrap;gap:14px 22px;justify-content:space-between;align-items:center}
footer nav{display:flex;flex-wrap:wrap;gap:8px 18px}footer a{color:var(--prune2);font-weight:900}
"""

T = {
 'fr': dict(
   lang='fr', html_lang='fr', base=P, a=P + '/a',
   nav=[('Comment jouer', P + '/comment-jouer/'), ('Assistance', P + '/assistance/')],
   autre=('English', P + '/en/'),
   title='Daily Blocks : le puzzle de blocs avec un défi par jour',
   desc="Daily Blocks, jeu de puzzle de blocs gratuit sur iPhone et iPad : un défi du jour avec les mêmes pièces pour tout le monde, un mode classique, des niveaux et des images à deviner.",
   h1='Un puzzle de blocs. Un défi par jour, le même pour tout le monde.',
   lede="Glisse les pièces, remplis les lignes, enchaîne les combos. Chaque jour, tout le monde joue avec les mêmes pièces : seule ta première partie compte. Qui fera le meilleur score ?",
   store='Télécharger sur l’App Store', bientot='Bientôt sur l’App Store', bientot_n='Gratuit sur iPhone et iPad, en français et en anglais.',
   voir='Comment jouer',
   s_defi_h='Le défi du jour', s_defi_p="Une partie par jour, les mêmes pièces pour tous. C'est simple, c'est juste, et ça donne envie de revenir demain.",
   pts=[('Les mêmes pièces pour tout le monde', 'Le défi est identique pour tous les joueurs, partout.', 'r'),
        ('Seule ta première partie compte', 'Pas de seconde chance : ça garde le classement juste. Le mode Classique, lui, est illimité.', 'y'),
        ('Garde ta série', 'Joue chaque jour pour faire grimper ta série 🔥.', 'g'),
        ('Un classement en ligne', 'Compare ton score avec les autres joueurs, par pays.', 'b')],
   s_modes_h='Trois façons de jouer',
   modes=[('Défi', 'Le défi du jour, une partie, les mêmes pièces pour tous.', 'ryb'),
          ('Classique', "Joue autant que tu veux et bats ton record.", 'gvy'),
          ('Niveaux', "Des objectifs à atteindre, des étoiles à gagner et des images à collectionner, chapitre après chapitre.", 'bgr')],
   s_bonus_h='Trois bonus pour te sortir du pétrin',
   s_bonus_p="Le plateau se remplit ? Garde tes bonus pour les moments chauds.",
   bonus=[('🔨', 'Le marteau casse une case'), ('💣', 'La bombe vide une zone'), ('🔄', 'La rotation tourne une pièce')],
   s_img_h="L'image cachée",
   s_img_p="Dans certains niveaux et dans le défi, les lignes effacées dévoilent une image. Devine-la le plus tôt possible : plus tu trouves vite, plus ça rapporte. Mais tu n'as qu'un seul essai.",
   s_ami_h='Défie tes amis',
   s_ami_p="À la fin du défi du jour, touche « Défier un ami » et envoie le lien. Ton ami joue avec les mêmes pièces et la même image cachée, et voit tout de suite s'il t'a battu.",
   carte=('⚔️ Léa te défie', '2 480', 'points à battre', 'Relever le défi'),
   faq_h='Questions fréquentes',
   faq=[("Daily Blocks est-il gratuit ?", "Oui, le jeu est gratuit. Il affiche une pub plein écran de temps en temps, et tu peux regarder une courte vidéo si tu veux gagner une bombe."),
        ("Faut-il créer un compte ?", "Non. Ta série, ton record et tes réglages restent sur ton téléphone. Pour le classement, tu choisis juste un pseudo."),
        ("Pourquoi seule ma première partie du jour compte ?", "Le défi du jour est le même pour tout le monde : ne compter que la première partie le garde juste. Le mode Classique n'a pas de limite."),
        ("Comment défier un ami ?", "À la fin du défi du jour, touche « Défier un ami » et envoie le lien par message. Ton ami l'ouvre sur son iPhone et joue le même défi."),
        ("Le jeu marche-t-il sur iPad ?", "Oui, Daily Blocks marche sur iPhone et sur iPad, en français et en anglais.")],
   fin_h='Prêt pour le défi du jour ?', fin_p="Une partie, quelques minutes, et le score de tes amis à battre.",
   pied=[('Comment jouer', P + '/comment-jouer/'), ('Confidentialité', P + '/confidentialite/'), ('Conditions', P + '/conditions/'), ('Assistance', P + '/assistance/')],
   pied_t='Daily Blocks, une appli JDJWeb faite en France.', legal=('Mentions légales', HOST + '/apps/legal/' if False else 'https://jeremstyke.github.io/apps/legal/'),
   og=URL + '/a/og-fr.jpg', og_alt='Daily Blocks : un puzzle de blocs avec un défi du jour',
   shot=P + '/a/play-fr.jpg', shot2=P + '/a/lev-fr.jpg', shot_alt="Une partie de Daily Blocks : le plateau avec des billes de couleur et trois pièces à placer",
   shot2_alt="La carte des niveaux de Daily Blocks", locale='fr_FR'),
 'en': dict(
   lang='en', html_lang='en', base=P + '/en', a=P + '/a',
   nav=[('How to play', P + '/en/how-to-play/'), ('Support', P + '/en/support/')],
   autre=('Français', P + '/'),
   title='Daily Blocks: the block puzzle with a daily challenge',
   desc="Daily Blocks, a free block puzzle game for iPhone and iPad: a daily challenge with the same pieces for everyone, a classic mode, levels and hidden pictures to guess.",
   h1='A block puzzle. One challenge a day, the same for everyone.',
   lede="Drag the pieces, fill the lines, chain the combos. Every day, everyone plays with the same pieces: only your first game counts. Who will get the best score?",
   store='Download on the App Store', bientot='Coming soon to the App Store', bientot_n='Free on iPhone and iPad, in English and French.',
   voir='How to play',
   s_defi_h='The daily challenge', s_defi_p="One game a day, the same pieces for everyone. Simple, fair, and it makes you want to come back tomorrow.",
   pts=[('The same pieces for everyone', 'The challenge is identical for every player, everywhere.', 'r'),
        ('Only your first game counts', 'No second chance: it keeps the leaderboard fair. Classic mode has no limit.', 'y'),
        ('Keep your streak', 'Play every day to grow your streak 🔥.', 'g'),
        ('An online leaderboard', 'Compare your score with other players, by country.', 'b')],
   s_modes_h='Three ways to play',
   modes=[('Daily', 'The daily challenge: one game, the same pieces for everyone.', 'ryb'),
          ('Classic', 'Play as much as you like and beat your best score.', 'gvy'),
          ('Levels', 'Goals to reach, stars to earn and pictures to collect, chapter after chapter.', 'bgr')],
   s_bonus_h='Three boosts to get you out of trouble',
   s_bonus_p='Board filling up? Keep your boosts for the tense moments.',
   bonus=[('🔨', 'The hammer smashes a cell'), ('💣', 'The bomb clears an area'), ('🔄', 'Rotate turns a piece')],
   s_img_h='The hidden picture',
   s_img_p="In some levels and in the daily challenge, cleared lines reveal a picture. Guess it as early as you can: the sooner you find it, the more you win. But you only get one try.",
   s_ami_h='Challenge your friends',
   s_ami_p="At the end of the daily challenge, tap “Challenge a friend” and send the link. Your friend plays with the same pieces and the same hidden picture, and sees right away if they beat you.",
   carte=('⚔️ Emma challenges you', '2,480', 'points to beat', 'Accept the challenge'),
   faq_h='Frequently asked questions',
   faq=[('Is Daily Blocks free?', 'Yes, the game is free. It shows a full-screen ad now and then, and you can watch a short video if you want to earn a bomb.'),
        ('Do I need an account?', 'No. Your streak, best score and settings stay on your phone. For the leaderboard, you just pick a nickname.'),
        ('Why does only my first game of the day count?', 'The daily challenge is the same for everyone: counting only the first game keeps it fair. Classic mode has no limit.'),
        ('How do I challenge a friend?', 'At the end of the daily challenge, tap “Challenge a friend” and send the link. Your friend opens it on their iPhone and plays the same challenge.'),
        ('Does it work on iPad?', 'Yes, Daily Blocks works on iPhone and iPad, in English and French.')],
   fin_h='Ready for today’s challenge?', fin_p='One game, a few minutes, and your friends’ scores to beat.',
   pied=[('How to play', P + '/en/how-to-play/'), ('Privacy', P + '/en/privacy/'), ('Terms', P + '/en/terms/'), ('Support', P + '/en/support/')],
   pied_t='Daily Blocks, a JDJWeb app made in France.', legal=('Legal notice', 'https://jeremstyke.github.io/apps/en/legal/'),
   og=URL + '/a/og-en.jpg', og_alt='Daily Blocks: a block puzzle with a daily challenge',
   shot=P + '/a/play-en.jpg', shot2=P + '/a/lev-en.jpg', shot_alt='A game of Daily Blocks: the board with colorful balls and three pieces to place',
   shot2_alt='The Daily Blocks level map', locale='en_US'),
}
COUL = dict(r='var(--r)', y='var(--y)', b='var(--b)', g='var(--g)', v='var(--v)')
APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.6zM14.1 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z"/></svg>'

def e(s): return html.escape(s, quote=True)
def bille(c, s=26, style=''): return '<i class="b" style="--c:%s;--s:%dpx%s"></i>' % (COUL[c], s, (';' + style) if style else '')

def bouton(L):
    if EN_LIGNE:
        return '<a class="btn" href="%s">%s%s</a>' % (STORE, APPLE, e(L['store']))
    return '<span class="btn off">%s%s</span>' % (APPLE, e(L['bientot']))

def tete_html(L, chemin, titre, desc, alt_chemin, og=None, og_alt=None, ld=None, robots=None):
    can = URL + chemin[len(P):]
    fr_u = URL + alt_chemin[0][len(P):]; en_u = URL + alt_chemin[1][len(P):]
    og = og or L['og']; og_alt = og_alt or L['og_alt']
    h = ['<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8">' % L['html_lang'],
         '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
         '<title>%s</title><meta name="description" content="%s">' % (e(titre), e(desc)),
         '<link rel="canonical" href="%s">' % can,
         '<link rel="alternate" hreflang="fr" href="%s"><link rel="alternate" hreflang="en" href="%s"><link rel="alternate" hreflang="x-default" href="%s">' % (fr_u, en_u, en_u),
         '<meta property="og:type" content="website"><meta property="og:site_name" content="Daily Blocks"><meta property="og:locale" content="%s">' % L['locale'],
         '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">' % (e(titre), e(desc), can),
         '<meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="%s">' % (og, e(og_alt)),
         '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="%s">' % og,
         '<meta name="apple-itunes-app" content="app-id=%s">' % STORE_ID if EN_LIGNE else '',
         '<meta name="theme-color" content="#ff9ad5"><link rel="icon" type="image/png" href="%s/icon-64.png"><link rel="apple-touch-icon" href="%s/icon-180.png">' % (L['a'], L['a']),
         '<link rel="preload" href="%s/baloo-800.woff2" as="font" type="font/woff2" crossorigin>' % L['a'],
         ('<meta name="robots" content="%s">' % robots) if robots else '',
         '<style>' + (FONTS % {'a': L['a']}) + CSS + '</style>']
    if ld: h.append('<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False))
    h.append('</head><body>')
    return ''.join(x for x in h if x)

def nav_html(L, autre_href):
    lis = ''.join('<a class="cache" href="%s">%s</a>' % (u, e(n)) for n, u in L['nav'])
    lis += '<a class="lg" href="%s" lang="%s" hreflang="%s">%s</a>' % (autre_href, 'en' if L['lang'] == 'fr' else 'fr', 'en' if L['lang'] == 'fr' else 'fr', e(L['autre'][0]))
    return ('<div class="nav"><a class="logo" href="%s/"><img src="%s/icon-64.png" alt="" width="40" height="40">Daily Blocks</a><nav aria-label="%s">%s</nav></div>'
            % (L['base'], L['a'], 'Menu', lis))

VAGUE = '<svg class="vague" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46V20c180 22 360 26 540 14S900 0 1080 6s270 22 360 26v14z" fill="#fff7fd"/></svg>'

def pied_html(L):
    liens = ''.join('<a href="%s">%s</a>' % (u, e(n)) for n, u in L['pied'])
    liens += '<a href="%s">%s</a>' % (L['legal'][1], e(L['legal'][0]))
    return '<footer><div class="w"><span>%s</span><nav aria-label="Liens">%s</nav></div></footer></body></html>' % (e(L['pied_t']), liens)

def accueil(L):
    autre = P + ('/en/' if L['lang'] == 'fr' else '/')
    ld = {"@context": "https://schema.org", "@type": "MobileApplication", "name": "Daily Blocks", "applicationCategory": "GameApplication",
          "applicationSubCategory": "Puzzle", "operatingSystem": "iOS", "inLanguage": ["fr", "en"], "description": L['desc'],
          "image": URL + '/a/icon.png', "url": URL + ('/' if L['lang'] == 'fr' else '/en/'),
          "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"},
          "publisher": {"@type": "Organization", "name": "JDJWeb", "url": HOST + '/'}}
    if EN_LIGNE: ld["downloadUrl"] = STORE
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in L['faq']]}
    h = tete_html(L, L['base'] + '/', L['title'], L['desc'], (P + '/', P + '/en/'), ld=[ld, faq_ld])
    billes = (bille('r', 54, 'left:-34px;top:12%;animation-delay:.15s') + bille('y', 40, 'right:-22px;top:4%;animation-delay:.3s') +
              bille('b', 46, 'right:-30px;bottom:18%;animation-delay:.45s') + bille('g', 34, 'left:-20px;bottom:8%;animation-delay:.6s') + bille('v', 28, 'left:30%;top:-24px;animation-delay:.75s'))
    h += '<header class="top"><div class="w">' + nav_html(L, autre)
    h += ('<div class="hero"><div><h1>%s</h1><p class="l">%s</p><div class="cta">%s<a class="btn2" href="%s">%s</a></div><p class="note">%s</p></div>'
          '<div class="tel"><div class="ecran"><img src="%s" alt="%s" width="600" height="1299" fetchpriority="high"></div>%s</div></div></div>%s</header>'
          % (e(L['h1']), e(L['lede']), bouton(L), L['nav'][0][1], e(L['voir']), e(L['bientot_n']), L['shot'], e(L['shot_alt']), billes, VAGUE))
    h += '<main>'
    # Défi du jour
    plateau = []
    motif = ['', '', '', '', '', '', '', '', '', '', '', '', '', 'y', '', '', 'r', 'r', 'r', 'r', 'r', 'y', '', '', 'r', 'r', 'r', '', '', 'y', '', '',
             'v', 'v', 'v', 'v', 'b', 'y', 'b', 'b', 'v', '', 'v', 'v', 'b', 'g', 'g', 'g', 'v', 'v', 'v', 'v', 'b', '', 'g', '', '', '', '', '', '', '', '', '']
    for c in motif: plateau.append('<i class="b" style="--c:%s"></i>' % COUL[c] if c else '<i></i>')
    h += ('<section><div class="w defi"><div><h2>%s</h2><p class="s">%s</p><ul class="pts">%s</ul></div><div class="plateau" aria-hidden="true">%s</div></div></section>'
          % (e(L['s_defi_h']), e(L['s_defi_p']), ''.join('<li>%s<div><b>%s</b><span>%s</span></div></li>' % (bille(c, 26), e(t), e(d)) for t, d, c in L['pts']), ''.join(plateau)))
    # Modes
    h += ('<section style="padding-top:20px"><div class="w"><h2>%s</h2><div class="modes">%s</div></div></section>'
          % (e(L['s_modes_h']), ''.join('<article class="mode"><div class="t" aria-hidden="true">%s</div><h3>%s</h3><p>%s</p></article>'
                                       % (''.join(bille(c, 30) for c in cs), e(n), e(d)) for n, d, cs in L['modes'])))
    # Bonus et image cachée
    h += ('<section><div class="w"><div class="bonus"><div><h2>%s</h2><p>%s</p><ul>%s</ul><h2 style="margin-top:34px">%s</h2><p style="margin:0">%s</p></div>'
          '<div class="tel"><div class="ecran"><img src="%s" alt="%s" width="600" height="1299" loading="lazy"></div></div></div></div></section>'
          % (e(L['s_bonus_h']), e(L['s_bonus_p']), ''.join('<li><em aria-hidden="true">%s</em>%s</li>' % (i, e(t)) for i, t in L['bonus']),
             e(L['s_img_h']), e(L['s_img_p']), L['shot2'], e(L['shot2_alt'])))
    # Défier un ami
    q, sc, st, bt = L['carte']
    h += ('<section style="padding-top:10px"><div class="w defi"><div><h2>%s</h2><p class="s">%s</p></div>'
          '<div class="carte" aria-hidden="true"><div class="q">%s</div><div class="sc">%s</div><div class="st">%s</div><span class="bt">%s</span></div></div></section>'
          % (e(L['s_ami_h']), e(L['s_ami_p']), e(q), e(sc), e(st), e(bt)))
    # FAQ
    h += ('<section class="faq" style="padding-top:20px"><div class="w" style="max-width:820px"><h2>%s</h2>%s</div></section>'
          % (e(L['faq_h']), ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(r)) for q, r in L['faq'])))
    h += ('<section style="padding-top:10px"><div class="w"><div class="fin"><h2>%s</h2><p>%s</p><div class="cta">%s</div></div></div></section>'
          % (e(L['fin_h']), e(L['fin_p']), bouton(L)))
    h += '</main>' + pied_html(L)
    return h

REGLES = {
 'fr': ("Comment jouer à Daily Blocks", "Les règles de Daily Blocks en 4 étapes, les bonus, l'image cachée et nos astuces pour faire un meilleur score au défi du jour.",
        "Comment jouer", "Les règles tiennent en quatre étapes. Les astuces viennent avec la pratique, en voici quelques-unes pour démarrer.",
        [("Glisse une pièce sur le plateau", "Tu as trois pièces à la fois. Fais glisser chacune sur le plateau de 8 cases sur 8, là où elle tient."),
         ("Remplis une ligne pour l'effacer", "Une ligne ou une colonne complète disparaît et te rapporte des points."),
         ("Enchaîne les combos", "Efface plusieurs lignes d'un coup, ou plusieurs coups de suite, pour faire monter le combo et le score. Les gemmes 💎 sur les pièces rapportent des points en plus."),
         ("Ne te laisse pas bloquer", "La partie s'arrête quand aucune des pièces restantes ne tient sur le plateau. Garde toujours de la place pour les grandes pièces.")],
        "Les bonus", [("🔨 Le marteau", "casse une case."), ("💣 La bombe", "vide une zone. Tu peux en gagner une en regardant une courte vidéo."), ("🔄 La rotation", "tourne une pièce.")],
        "L'image cachée", "Dans certains niveaux et dans le défi, les lignes effacées dévoilent une image. Plus tu la devines tôt, plus ça rapporte. Attention, un seul essai.",
        "Nos astuces", [("Garde le centre libre.", "Remplis d'abord les bords : les grandes pièces ont besoin de place au milieu."),
                        ("Pense aux trois pièces.", "Avant de poser la première, regarde où iront les deux autres."),
                        ("Vise les doubles lignes.", "Effacer deux lignes d'un coup rapporte plus que deux lignes séparées."),
                        ("Garde tes bonus.", "La bombe et le marteau sauvent une partie quand le plateau est presque plein."),
                        ("Défi du jour : prends ton temps.", "Il n'y a pas de chrono et une seule partie compte. Réfléchis à chaque pièce.")],
        "/comment-jouer/", "/en/how-to-play/"),
 'en': ("How to play Daily Blocks", "Daily Blocks rules in 4 steps, the boosts, the hidden picture and our tips to score higher in the daily challenge.",
        "How to play", "The rules fit in four steps. The tips come with practice, here are a few to get you started.",
        [("Drag a piece onto the board", "You get three pieces at a time. Drag each one onto the 8 by 8 board, wherever it fits."),
         ("Fill a line to clear it", "A full row or column disappears and earns you points."),
         ("Chain combos", "Clear several lines at once, or several moves in a row, to build your combo and your score. Gems 💎 on the pieces give extra points."),
         ("Don't get stuck", "The game ends when none of the remaining pieces fits on the board. Always keep room for the big pieces.")],
        "The boosts", [("🔨 The hammer", "smashes a cell."), ("💣 The bomb", "clears an area. You can earn one by watching a short video."), ("🔄 Rotate", "turns a piece.")],
        "The hidden picture", "In some levels and in the daily challenge, cleared lines reveal a picture. The sooner you guess it, the more you win. Careful, one try only.",
        "Our tips", [("Keep the center free.", "Fill the edges first: big pieces need room in the middle."),
                     ("Think about all three pieces.", "Before placing the first one, check where the other two will go."),
                     ("Go for double lines.", "Clearing two lines at once scores more than two separate lines."),
                     ("Save your boosts.", "The bomb and the hammer rescue a game when the board is almost full."),
                     ("Daily challenge: take your time.", "There is no timer and only one game counts. Think about every piece.")],
        "/comment-jouer/", "/en/how-to-play/"),
}

def regles(L):
    lg = L['lang']; titre, desc, h1, chapo, etapes, bh, bonus, ih, ip, ah, astuces, fr_p, en_p = REGLES[lg]
    chemin = P + (fr_p if lg == 'fr' else en_p)
    ld = {"@context": "https://schema.org", "@type": "HowTo", "name": titre, "step": [{"@type": "HowToStep", "name": n, "text": d} for n, d in etapes]}
    h = tete_html(L, chemin, titre + ' | Daily Blocks' if False else titre, desc, (P + fr_p, P + en_p), ld=ld)
    autre = P + (en_p if lg == 'fr' else fr_p)
    h += '<header class="top"><div class="w">' + nav_html(L, autre) + '<div class="tete"><h1>%s</h1><p>%s</p></div></div>%s</header><main>' % (e(h1), e(chapo), VAGUE)
    h += '<section style="padding-top:30px"><div class="w" style="max-width:820px"><div class="regles">%s</div>' % ''.join('<div class="regle"><div><h2>%s</h2><p>%s</p></div></div>' % (e(n), e(d)) for n, d in etapes)
    h += '<h2 style="margin-top:50px">%s</h2><ul class="astuces">%s</ul>' % (e(bh), ''.join('<li><b>%s</b> %s</li>' % (e(n), e(d)) for n, d in bonus))
    h += '<h2 style="margin-top:50px">%s</h2><p class="s">%s</p>' % (e(ih), e(ip))
    h += '<h2 style="margin-top:40px">%s</h2><ul class="astuces">%s</ul>' % (e(ah), ''.join('<li><b>%s</b> %s</li>' % (e(n), e(d)) for n, d in astuces))
    h += '<div class="fin" style="margin-top:56px"><h2>%s</h2><p>%s</p><div class="cta">%s</div></div></div></section></main>' % (e(L['fin_h']), e(L['fin_p']), bouton(L))
    return h + pied_html(L)

# Confidentialité : 29 déc 2026, ajout du classement en ligne (pseudo, pays, scores, identifiant au hasard ; effaçable depuis l'appli)
CLASSEMENT = {
 'fr': "<h2>Classement en ligne</h2><p>Pour le classement, l'appli envoie à notre serveur ton pseudo, ton pays et tes scores, avec un identifiant tiré au hasard sur ton téléphone. Pas de nom, pas d'e-mail. Tu peux effacer ton pseudo et tous tes scores du classement depuis l'appli.</p>",
 'en': "<h2>Online leaderboard</h2><p>For the leaderboard, the app sends our server your nickname, your country and your scores, with a random identifier created on your phone. No name, no email. You can erase your nickname and all your scores from the leaderboard in the app.</p>",
}
LEGAL = {
 'fr': [('confidentialite', 'privacy', 'Confidentialité', "Ce que Daily Blocks fait de tes données : pas de compte, Game Center, classement en ligne, publicité AdMob."),
        ('conditions', 'terms', "Conditions d’utilisation", "Les conditions d'utilisation de l'appli Daily Blocks."),
        ('assistance', 'support', 'Assistance', "Une question sur Daily Blocks ? Écris-nous, et retrouve les réponses aux questions fréquentes.")],
 'en': [('privacy', 'privacy', 'Privacy', "What Daily Blocks does with your data: no account, Game Center, online leaderboard, AdMob ads."),
        ('terms', 'terms', 'Terms of use', 'The terms of use of the Daily Blocks app.'),
        ('support', 'support', 'Support', 'A question about Daily Blocks? Write to us, and find answers to common questions.')],
}
def legal_page(L, slug, cle, titre, desc, txt):
    lg = L['lang']
    fr_slug = {'privacy': 'confidentialite', 'terms': 'conditions', 'support': 'assistance'}[cle]
    fr_c, en_c = P + '/' + fr_slug + '/', P + '/en/' + cle + '/'
    chemin = fr_c if lg == 'fr' else en_c
    corps = txt
    if cle == 'privacy':
        corps = corps.replace('28 décembre 2026', '29 décembre 2026').replace('December 28, 2026', 'December 29, 2026')
        i = corps.find('<h2>', corps.find('<h2>') + 1)
        i = corps.find('<h2>', i + 1)   # après « Pas de compte » et « Game Center et iCloud »
        corps = corps[:i] + CLASSEMENT[lg] + corps[i:]
    h = tete_html(L, chemin, titre + ' | Daily Blocks', desc, (fr_c, en_c))
    h += '<header class="top"><div class="w">' + nav_html(L, en_c if lg == 'fr' else fr_c) + '<div class="tete"><h1>%s</h1></div></div>%s</header>' % (e(titre), VAGUE)
    h += '<main><section style="padding-top:30px"><div class="w doc">%s</div></section></main>' % corps
    return h + pied_html(L)

# Page des défis : jdjweb.app/dailyblocks/d/?s=SEED&p=POINTS&n=PSEUDO&l=LANGUE (même format que l'ancienne page)
DEFI = r"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Daily Blocks : un ami te défie !</title>
<meta name="description" content="Un ami te défie sur Daily Blocks : mêmes pièces, même image cachée. Feras-tu mieux ?">
<meta property="og:type" content="website"><meta property="og:site_name" content="Daily Blocks">
<meta property="og:title" content="⚔️ Un ami te défie sur Daily Blocks"><meta property="og:description" content="Mêmes pièces, même image cachée. Feras-tu mieux ?">
<meta property="og:image" content="%(url)s/a/og-defi.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Un ami te défie sur Daily Blocks. A friend challenges you on Daily Blocks.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="%(url)s/a/og-defi.jpg">
<meta name="robots" content="noindex"><meta name="theme-color" content="#ff9ad5">
<link rel="icon" type="image/png" href="%(a)s/icon-64.png"><link rel="apple-touch-icon" href="%(a)s/icon-180.png">
<link rel="preload" href="%(a)s/baloo-800.woff2" as="font" type="font/woff2" crossorigin>
<style>%(fonts)s
:root{--r:#f43f5e;--y:#fbbf24;--b:#3b82f6;--g:#1fc997;--v:#a855f7}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:28px 18px calc(28px + env(safe-area-inset-bottom));
font:700 17px/1.5 Nunito,system-ui,-apple-system,sans-serif;color:#fff;background:linear-gradient(165deg,#ff9ad5 0%%,#d98bff 48%%,#7b5cff 100%%);overflow-x:hidden}
.b{position:fixed;border-radius:50%%;width:var(--s);height:var(--s);pointer-events:none;
background:radial-gradient(circle at 33%% 27%%,#fff 0 11%%,transparent 13%%),radial-gradient(circle at 45%% 35%%,color-mix(in srgb,var(--c) 75%%,#fff) 0,var(--c) 45%%,color-mix(in srgb,var(--c) 70%%,#000) 100%%);
box-shadow:inset 0 calc(var(--s)*-.12) 0 rgba(0,0,0,.14),0 10px 20px rgba(60,10,90,.25);animation:flotte 6s ease-in-out infinite alternate}
@keyframes flotte{to{transform:translateY(-14px)}}
main{width:100%%;max-width:420px;text-align:center;position:relative}
.logo{display:inline-flex;align-items:center;gap:10px;font:800 26px/1 "Baloo 2",sans-serif;color:#fff;text-decoration:none;margin-bottom:62px}
.logo img{width:46px;height:46px;border-radius:13px;box-shadow:0 6px 16px rgba(60,10,90,.3)}
.carte{background:#fff;color:#2b1440;border-radius:34px;padding:30px 24px 24px;box-shadow:0 14px 0 rgba(255,255,255,.35),0 30px 60px rgba(60,10,100,.35);position:relative;animation:entre .6s cubic-bezier(.3,1.4,.5,1) both}
@keyframes entre{from{transform:translateY(30px) scale(.94);opacity:0}}
.av{width:78px;height:78px;margin:-70px auto 12px;border-radius:50%%;display:grid;place-items:center;font:800 38px/1 "Baloo 2",sans-serif;color:#fff;
background:radial-gradient(circle at 33%% 27%%,#fff 0 9%%,transparent 11%%),radial-gradient(circle at 45%% 35%%,#ff7a95,var(--r) 50%%,#a3182f);box-shadow:0 0 0 6px #fff,0 10px 22px rgba(120,20,60,.3)}
.qui{font:800 30px/1.1 "Baloo 2",sans-serif;margin:0}
.qui span{color:#a12bd8}
.lab{margin:18px 0 0;font-weight:900;color:#7a5b98;font-size:14px;letter-spacing:.04em;text-transform:uppercase}
.score{font:800 clamp(72px,24vw,104px)/1 "Baloo 2",sans-serif;margin:2px 0 4px;background:linear-gradient(180deg,#ff5fa2,#8b5cff);-webkit-background-clip:text;background-clip:text;color:transparent}
.sous{margin:0 0 22px;color:#5b3a80}
.mini{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;background:#f3e9fc;border-radius:16px;padding:9px;margin:0 auto 22px;max-width:260px}
.mini i{aspect-ratio:1;border-radius:6px;background:#e6d6f7}
.mini i.o{border-radius:50%%;background:radial-gradient(circle at 33%% 27%%,#fff 0 12%%,transparent 14%%),radial-gradient(circle at 45%% 35%%,color-mix(in srgb,var(--c) 75%%,#fff) 0,var(--c) 50%%,color-mix(in srgb,var(--c) 70%%,#000) 100%%)}
.btn{display:block;width:100%%;min-height:62px;border:0;border-radius:20px;font:900 20px/62px Nunito,sans-serif;text-decoration:none;color:#3d1d00;
background:linear-gradient(#ffd75e,#ffbe0b);box-shadow:inset 0 -6px 0 rgba(0,0,0,.15),0 12px 26px rgba(255,170,0,.35);animation:pouls 1.8s ease-in-out 1s 3}
@keyframes pouls{50%%{transform:scale(1.035)}}
.btn:focus-visible,.store:focus-visible{outline:3px solid #2b1440;outline-offset:3px}
.store{display:none;align-items:center;gap:14px;margin-top:14px;padding:14px 16px;border-radius:20px;background:#f6effd;color:#2b1440;text-decoration:none;text-align:left}
.store.on{display:flex}.store img{width:52px;height:52px;border-radius:13px;flex:none}
.store b{display:block;font-weight:900}.store small{display:block;color:#6b4d8a;font-size:14px;line-height:1.35;margin-top:2px}
.note{margin:18px 0 0;color:#fff;font-size:15px;opacity:.92}
.liens{margin-top:20px;font-size:14px}.liens a{color:#fff;font-weight:900}
@media(prefers-reduced-motion:reduce){.b,.carte,.btn{animation:none}}
</style></head><body>
<i class="b" style="--c:var(--r);--s:58px;left:6%%;top:8%%"></i><i class="b" style="--c:var(--y);--s:40px;right:8%%;top:14%%;animation-delay:-2s"></i>
<i class="b" style="--c:var(--b);--s:50px;right:5%%;bottom:12%%;animation-delay:-4s"></i><i class="b" style="--c:var(--g);--s:34px;left:9%%;bottom:16%%;animation-delay:-1s"></i>
<main>
 <a class="logo" href="%(base)s/" id="home"><img src="%(a)s/icon-180.png" alt="" width="46" height="46">Daily Blocks</a>
 <div class="carte">
  <div class="av" id="av" aria-hidden="true">?</div>
  <h1 class="qui" id="qui"></h1>
  <p class="lab" id="lab"></p>
  <div class="score" id="score">0</div>
  <p class="sous" id="sous"></p>
  <div class="mini" aria-hidden="true" id="mini"></div>
  <a class="btn" id="go" href="#"></a>
  <a class="store" id="store" href="%(store)s"><img src="%(a)s/icon-180.png" alt="" width="52" height="52"><span><b id="storeT"></b><small id="storeS"></small></span></a>
 </div>
 <p class="note" id="note"></p>
 <p class="liens"><a id="decouvrir" href="%(base)s/"></a></p>
</main>
<script>
(function(){
 var q=new URLSearchParams(location.search);
 var EN=(q.get("l")||navigator.language||"fr").slice(0,2).toLowerCase()!=="fr";
 var T=function(fr,en){return EN?en:fr};
 document.documentElement.lang=EN?"en":"fr";
 var s=q.get("s")||"",p=Math.max(0,parseInt(q.get("p"),10)||0),n=(q.get("n")||"").replace(/[^\p{L}\p{N} _.\-]/gu,"").trim().slice(0,16);
 var ok=/^(bloc-\d{4}-\d{2}-\d{2}|libre-0\.\d{4,20})$/.test(s);
 var qui=n||T("Un ami","A friend");
 document.title=T("Daily Blocks : "+qui+" te défie !","Daily Blocks: "+qui+" challenges you!");
 var $=function(i){return document.getElementById(i)};
 $("av").textContent=n?n.charAt(0).toUpperCase():"⚔";
 $("qui").innerHTML="";var sp=document.createElement("span");sp.textContent=qui;$("qui").appendChild(sp);$("qui").appendChild(document.createTextNode(" "+T("te défie !","challenges you!")));
 $("lab").textContent=T("Score à battre","Score to beat");
 $("sous").textContent=T("Mêmes pièces, même image cachée. Feras-tu mieux ?","Same pieces, same hidden picture. Can you do better?");
 $("go").textContent=T("Relever le défi","Accept the challenge");
 $("storeT").textContent=T("Pas encore le jeu ?","Don't have the game yet?");
 $("storeS").textContent=T("Télécharge Daily Blocks, gratuit sur iPhone et iPad, puis reviens sur ce lien.","Get Daily Blocks, free on iPhone and iPad, then come back to this link.");
 $("decouvrir").textContent=T("Découvrir Daily Blocks","Discover Daily Blocks");
 if(EN){$("home").href="%(base)s/en/";$("decouvrir").href="%(base)s/en/"}
 // le score défile jusqu'au total
 var el=$("score"),fmt=new Intl.NumberFormat(EN?"en-US":"fr-FR"),t0=null,dur=900;
 var red=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(red||!p){el.textContent=fmt.format(p)}else{requestAnimationFrame(function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur);el.textContent=fmt.format(Math.round(p*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step)})}
 // petit plateau tiré du défi (toujours le même pour un même lien)
 var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;var rnd=function(){h=(h*1103515245+12345)>>>0;return h/4294967296};
 var C=["var(--r)","var(--y)","var(--b)","var(--g)","var(--v)"],m=$("mini");
 for(var r=0;r<8;r++)for(var c=0;c<8;c++){var x=document.createElement("i");if(r>2&&rnd()<.25+r*.06){x.className="o";x.style.setProperty("--c",C[Math.floor(rnd()*5)])}m.appendChild(x)}
 var store=$("store"),go=$("go");
 if(!ok){go.style.display="none";$("lab").textContent="";el.textContent="";$("sous").textContent=T("Ce lien de défi n'est pas valide. Demande à ton ami de te le renvoyer.","This challenge link is not valid. Ask your friend to send it again.");store.classList.add("on");return}
 var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 if(!ios){go.style.display="none";store.classList.add("on");$("note").textContent=T("Daily Blocks se joue sur iPhone et iPad : ouvre ce lien sur ton iPhone pour relever le défi.","Daily Blocks is played on iPhone and iPad: open this link on your iPhone to accept the challenge.");return}
 go.href="dailyblocks://defi?s="+encodeURIComponent(s)+"&p="+p+"&n="+encodeURIComponent(n);
 go.addEventListener("click",function(){setTimeout(function(){if(!document.hidden)store.classList.add("on")},1400)});
})();
</script></body></html>"""

def ecrire(chemin, t):
    d = os.path.join(OUT, chemin.lstrip('/'))
    if d.endswith('/'): d += 'index.html'
    os.makedirs(os.path.dirname(d), exist_ok=True)
    open(d, 'w', encoding='utf-8').write(t)

def build():
    base = OUT + '/' + SLUG
    if os.path.isdir(base): shutil.rmtree(base)
    shutil.copytree(os.path.join(SRC, 'a'), os.path.join(base, 'a'))
    legal = json.load(open(os.path.join(SRC, 'legal.json'), encoding='utf-8'))
    for lg in ('fr', 'en'):
        L = T[lg]
        pre = '' if lg == 'fr' else '/en'
        ecrire(SLUG + pre + '/', accueil(L))
        ecrire(SLUG + (REGLES[lg][11] if lg == 'fr' else REGLES[lg][12]), regles(L))
        for slug, cle, titre, desc in LEGAL[lg]:
            ecrire(SLUG + pre + '/' + slug + '/', legal_page(L, slug, cle, titre, desc, legal[lg + '-' + cle]))
    ecrire(SLUG + '/d/', DEFI % {'url': URL, 'a': P + '/a', 'base': P, 'store': STORE, 'fonts': FONTS % {'a': P + '/a'}})
    # sitemap du mini-site (repris par le sitemap général)
    urls = [P + '/', P + '/en/', P + '/comment-jouer/', P + '/en/how-to-play/', P + '/confidentialite/', P + '/en/privacy/',
            P + '/conditions/', P + '/en/terms/', P + '/assistance/', P + '/en/support/']
    open(os.path.join(base, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ''.join('<url><loc>%s</loc></url>\n' % (HOST + u) for u in urls) + '</urlset>\n')
    open(os.path.join(base, 'llms.txt'), 'w').write(
        "# Daily Blocks\n\n> Jeu de puzzle de blocs gratuit pour iPhone et iPad (français et anglais), par JDJWeb. Un défi du jour avec les mêmes pièces pour tout le monde, "
        "un mode Classique illimité, des niveaux avec des images à collectionner, trois bonus (marteau, bombe, rotation) et un classement en ligne par pays.\n\n"
        "- [Présentation](%s/)\n- [Comment jouer](%s/comment-jouer/)\n- [English](%s/en/)\n- [How to play](%s/en/how-to-play/)\n- [Confidentialité](%s/confidentialite/)\n- [Privacy](%s/en/privacy/)\n"
        % ((URL,) * 6))
    try:
        import guides
        guides.pastille(base)   # pastille JDJWeb en bas des pages qui ont un pied de page (pas la page des défis)
    except Exception as x:
        print('pastille :', x)
    print('Daily Blocks :', base)

def og():
    # images de partage 1200 x 630, dessinées en HTML et photographiées avec Chrome
    import asyncio
    from playwright.async_api import async_playwright
    a = 'file://' + os.path.join(SRC, 'a')
    fonts = FONTS % {'a': a}
    def carte(titre, sous, shot, defi=False):
        bl = ''.join('<i class="b" style="--c:%s;--s:%dpx;left:%dpx;top:%dpx"></i>' % x for x in
                     [('var(--r)', 64, 420, 540), ('var(--y)', 46, 520, 40), ('var(--b)', 58, 690, 500), ('var(--g)', 38, 600, 560), ('var(--v)', 30, 80, 60)])
        droite = ('<div class="tel"><img src="%s/%s"></div>' % (a, shot)) if shot else \
                 '<div class="dc"><div class="av">⚔️</div><div class="q">%s</div><div class="sc">?</div><div class="bt">%s</div></div>' % ('Score à battre', sous)
        return ('<html><head><style>' + fonts + CSS + 'body{margin:0;width:1200px;height:630px;overflow:hidden;background:linear-gradient(160deg,#ff9ad5,#d98bff 45%,#8b6bff);color:#fff;position:relative}'
                '.b{position:absolute}.g{position:absolute;left:70px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center}'
                '.lo{display:flex;align-items:center;gap:16px;font:800 40px/1 "Baloo 2";margin-bottom:26px}.lo img{width:76px;height:76px;border-radius:20px;box-shadow:0 8px 20px rgba(60,10,90,.3)}'
                'h1{font-size:66px;line-height:1.02;text-shadow:0 5px 0 rgba(90,20,120,.18)}p{font-size:28px;margin:18px 0 0;opacity:.95}'
                '.tel{position:absolute;right:90px;top:60px;width:300px;border-radius:44px;padding:11px;background:#1c0d33;transform:rotate(4deg);box-shadow:0 30px 60px rgba(60,10,100,.45)}.tel img{border-radius:34px;width:100%}'
                '.dc{position:absolute;right:90px;top:95px;width:380px;background:#fff;color:#2b1440;border-radius:36px;padding:34px 28px;text-align:center;box-shadow:0 30px 60px rgba(60,10,100,.4);transform:rotate(3deg)}'
                '.dc .av{font-size:58px}.dc .q{font:800 34px/1.1 "Baloo 2";margin-top:6px}.dc .sc{font:800 120px/1 "Baloo 2";background:linear-gradient(#ff5fa2,#8b5cff);-webkit-background-clip:text;color:transparent}'
                '.dc .bt{border-radius:18px;padding:16px;font:900 24px/1 Nunito;color:#3d1d00;background:linear-gradient(#ffd75e,#ffbe0b);box-shadow:inset 0 -5px 0 rgba(0,0,0,.15)}'
                '</style></head><body>' + bl + '<div class="g"><div class="lo"><img src="%s/icon-180.png">Daily Blocks</div><h1>%s</h1><p>%s</p></div>%s</body></html>'
                % (a, html.escape(titre), html.escape(sous if shot else 'A friend challenges you!'), droite))
    pages = {'og-fr.jpg': carte('Un défi par jour, le même pour tout le monde.', 'Le puzzle de blocs gratuit sur iPhone et iPad.', 'play-fr.jpg'),
             'og-en.jpg': carte('One challenge a day, the same for everyone.', 'The free block puzzle for iPhone and iPad.', 'play-en.jpg'),
             'og-defi.jpg': carte('Un ami te défie !', 'Relever le défi', None)}
    async def run():
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
            pg = await b.new_page(viewport={'width': 1200, 'height': 630})
            for nom, h in pages.items():
                f = '/tmp/og-db.html'; open(f, 'w').write(h)
                await pg.goto('file://' + f); await pg.wait_for_timeout(400)
                await pg.screenshot(path=os.path.join(SRC, 'a', nom), type='jpeg', quality=86)
            await b.close()
    asyncio.run(run())
    print('images de partage :', ', '.join(pages))

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    og() if cmd == 'og' else build()
