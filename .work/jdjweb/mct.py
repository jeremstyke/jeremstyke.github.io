# -*- coding: utf-8 -*-
# 31 déc 2026 (Jeremy) : mini-site du jeu Telegram Meme Coin Tycoon sur jdjweb.app/memecointycoon/ (EN) et /memecointycoon/fr/ (FR).
# Chaque bouton ouvre directement la mini app (t.me/Memecointycoonbot/myapp?startapp=src_...).
# Chiffres en direct : data/stats.json du site du jeu (jeremstyke.github.io/memecointycoon, mis à jour chaque heure).
# Sources : .work/jdjweb/mct-src/a (logo, icônes).  Usage : python3 .work/jdjweb/mct.py build
import os, sys, shutil, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import HOST, PRE, OUT
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, 'mct-src')
SLUG = 'memecointycoon'
P = PRE + '/' + SLUG
URL = HOST + P
STATS = 'https://jeremstyke.github.io/memecointycoon/data/stats.json'
CHAN = 'https://t.me/memecointycoon'

def play(src):
    return 'https://t.me/Memecointycoonbot/myapp?startapp=' + src

TG = ('<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3z"/></svg>')

CSS = """
:root{--night:#170533;--plum:#2b0a57;--grape:#4a1690;--gold:#ffd43b;--gold2:#f59f00;--mint:#4ff0b7;--rose:#ff5d8f;--ink:#f7f1ff;--mute:#b9a9dc;--line:rgba(255,255,255,.12)}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font:400 17px/1.55 'Bricolage Grotesque',system-ui,-apple-system,sans-serif;color:var(--ink);
background:radial-gradient(120% 60% at 80% -10%,#5c1cb0 0%,var(--night) 58%) no-repeat,var(--night)}
a{color:inherit}a:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:10px}
img{display:block;max-width:100%;height:auto}
.w{max-width:1060px;margin:0 auto;padding:0 20px}
.nav{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 0}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;text-decoration:none;letter-spacing:-.01em}
.brand img{width:40px;height:40px;border-radius:10px}
.nav nav{display:flex;gap:4px}
.nav nav a{text-decoration:none;font-weight:600;font-size:15px;color:var(--mute);padding:7px 12px;border-radius:999px}
.nav nav a:hover{color:var(--ink)}.nav nav a[aria-current]{background:var(--plum);color:var(--ink)}
.hero{display:grid;grid-template-columns:1.08fr .92fr;gap:44px;align-items:center;padding:34px 0 64px}
@media(max-width:840px){.hero{grid-template-columns:1fr;gap:34px;padding:16px 0 46px}}
h1,h2,h3{margin:0;font-weight:800;letter-spacing:-.03em;line-height:1.02}
h1{font-size:clamp(42px,6.6vw,74px)}
h1 .up{display:block;color:var(--gold)}
.lead{font-size:clamp(18px,2.2vw,21px);color:#e5dbf8;max-width:31em;margin:20px 0 28px}
.cta{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:58px;padding:0 26px;border-radius:18px;background:var(--gold);color:var(--night);
font-weight:800;font-size:19px;text-decoration:none;box-shadow:0 6px 0 var(--gold2);transition:transform .12s,box-shadow .12s}
.btn:hover{transform:translateY(2px);box-shadow:0 4px 0 var(--gold2)}
.btn:active{transform:translateY(6px);box-shadow:0 0 0 var(--gold2)}
.ghost{color:var(--ink);font-weight:600;text-decoration:none;border-bottom:2px solid var(--line);padding:6px 2px}
.ghost:hover{border-color:var(--mint)}
.free{margin:16px 0 0;font-size:14px;color:var(--mute)}
/* le tableau du marché, en direct */
.board{background:linear-gradient(180deg,rgba(43,10,87,.92),rgba(23,5,51,.92));border:1px solid var(--line);border-radius:26px;padding:18px 18px 10px;
box-shadow:0 30px 80px rgba(0,0,0,.45)}
.bh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:0 4px 12px;border-bottom:1px solid var(--line)}
.bh b{font-size:17px}.bh span{font-size:13px;color:var(--mute)}
.live{display:inline-flex;align-items:center;gap:7px}
.live:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--mint);box-shadow:0 0 0 4px rgba(79,240,183,.18)}
@media(prefers-reduced-motion:no-preference){.live:before{animation:pulse 1.6s infinite}@keyframes pulse{50%{box-shadow:0 0 0 8px rgba(79,240,183,0)}}}
.rows{list-style:none;margin:0;padding:0}
.rows li{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:12px 4px;border-bottom:1px solid var(--line)}
.rows li:last-child{border-bottom:0}
.rows li.e{display:block;color:var(--mute);font-size:15px}
.em{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:24px;background:rgba(255,255,255,.08)}
.nm b{display:block;font-size:16px}.nm span{font-size:13px;color:var(--mute)}
.ch{font-weight:800;font-size:16px;text-align:right;font-variant-numeric:tabular-nums}
.ch.u{color:var(--mint)}.ch.d{color:var(--rose)}
.ch small{display:block;font-weight:400;font-size:12px;color:var(--mute)}
.sk{height:44px;border-radius:12px;background:rgba(255,255,255,.06)}
/* chiffres */
.nums{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:22px;overflow:hidden;margin:0 0 70px}
@media(max-width:700px){.nums{grid-template-columns:repeat(2,1fr)}}
.nums div{background:var(--night);padding:20px 18px}
.nums b{display:block;font-size:clamp(28px,4vw,38px);font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--gold)}
.nums span{font-size:14px;color:var(--mute)}
section.s{padding:0 0 70px}
section.s h2{font-size:clamp(30px,4.2vw,44px);margin:0 0 10px}
section.s p.i{color:var(--mute);margin:0 0 28px;max-width:38em}
.steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;counter-reset:st}
@media(max-width:800px){.steps{grid-template-columns:1fr}}
.steps li{counter-increment:st;border:1px solid var(--line);border-radius:22px;padding:22px;background:rgba(255,255,255,.03)}
.steps li:before{content:counter(st);display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--gold);color:var(--night);font-weight:800;margin:0 0 14px}
.steps h3{font-size:21px;margin:0 0 6px}.steps p{margin:0;color:#ddd1f4}
.feat{display:grid;grid-template-columns:repeat(2,1fr);gap:14px 30px;list-style:none;margin:0;padding:0}
@media(max-width:700px){.feat{grid-template-columns:1fr}}
.feat li{display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-top:1px solid var(--line)}
.feat i{font-style:normal;font-size:26px;line-height:1}
.feat b{display:block;font-size:17px}.feat span{color:#d6c9ef;font-size:15px}
.warn{border:1px dashed rgba(255,212,59,.45);border-radius:18px;padding:16px 18px;color:#f3e7b8;font-size:15px;margin:26px 0 0}
details{border-top:1px solid var(--line);padding:4px 0}details:last-of-type{border-bottom:1px solid var(--line)}
summary{cursor:pointer;font-weight:700;font-size:18px;padding:14px 0;list-style:none;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}summary:after{content:"+";color:var(--gold);font-size:24px;line-height:1}
details[open] summary:after{content:"\\2212"}
details p{margin:0 0 16px;color:#ddd1f4;max-width:44em}
.end{text-align:center;border:1px solid var(--line);border-radius:30px;padding:46px 22px;margin:0 0 60px;
background:radial-gradient(80% 120% at 50% 0%,rgba(255,212,59,.16),transparent 70%)}
.end h2{font-size:clamp(30px,4.6vw,48px);margin:0 0 12px}.end p{color:#e5dbf8;margin:0 0 26px}
.end .cta{justify-content:center}
footer{border-top:1px solid var(--line);padding:26px 0 40px;font-size:14px;color:var(--mute)}
footer .w{display:flex;flex-wrap:wrap;gap:10px 22px;justify-content:space-between}
footer a{color:var(--mute)}
"""

T = {
 'en': dict(
  lang='en', dir='', other='fr/', other_lbl='FR', src='src_jdjweb',
  title='Meme Coin Tycoon: launch your own memecoin on Telegram',
  desc='A free memecoin trading game inside Telegram. Start with $1,000 of virtual cash, create your own coin, trade the coins of other players and climb the leaderboard.',
  h1a='Launch a memecoin.', h1b='Pump it to the moon.',
  lead='Meme Coin Tycoon is a free trading game inside Telegram. Every player can create a coin, and every buy or sell from the players moves its price.',
  play='Play on Telegram', news='Tycoon News channel', free='Free, no download. Opens right inside Telegram.',
  board='Biggest moves today', board_live='live', holders='holders', loading='Loading the market...', err='Open the game to see the live market.',
  n=['players', 'coins created', 'blockchains', 'trades in 24 h'],
  how='How to play', how_i='Three steps, and you are trading.',
  steps=[('Get your $1,000', 'Open the game in Telegram. You start with $1,000 of virtual cash and a free bonus every day.'),
         ('Buy early', 'The first buyers of a coin win the most when others buy after them. Watch the market and pick your coins.'),
         ('Create your coin', 'Pick a ticker, an emoji and a color. Invite friends to buy it and climb the leaderboard.')],
  ft='What is inside', ft_i='Everything happens in the mini app, in a few taps.',
  feats=[('🪙', 'Your own memecoin', 'Name it, give it a logo and watch the price react to every trade.'),
         ('⛓️', 'Blockchains', 'Launch a blockchain and earn fees on the coins created on it.'),
         ('⛏️', 'Mining', 'Mine coins every day to grow your portfolio without spending cash.'),
         ('📈', 'Real cryptos and stocks', 'Trade Bitcoin, real stocks and the players\u2019 coins side by side.'),
         ('🏆', 'Weekly leaderboard', 'The best tycoons of the week win game cash and a place on the podium.'),
         ('🎁', 'Daily bonus', 'Come back every day for free cash and keep your streak alive.')],
  warn='Virtual money only. There is no real money in Meme Coin Tycoon: you cannot deposit, withdraw or cash out anything. It is a game, just for fun.',
  faq='Questions', faqs=[
   ('Is Meme Coin Tycoon free?', 'Yes. The game is free to play. Some small extras can be bought with Telegram Stars, but you never need them to play or to win.'),
   ('Do I need a crypto wallet?', 'No. Everything uses virtual cash inside the game. You only need the Telegram app.'),
   ('Can I win real money?', 'No. Coins, cash and prizes are virtual. Nothing can be withdrawn.'),
   ('What languages is it in?', 'The game is in English, French, Spanish, Portuguese, Russian, Indonesian and Arabic.')],
  end_h='Your coin is waiting.', end_p='Open Meme Coin Tycoon in Telegram and make your first trade in under a minute.',
  more='More apps and games by JDJWeb', home=HOST + '/en/'),
 'fr': dict(
  lang='fr', dir='fr/', other='../', other_lbl='EN', src='src_jdjweb_fr',
  title='Meme Coin Tycoon : lance ton propre memecoin sur Telegram',
  desc='Un jeu gratuit de trading de memecoins dans Telegram. Démarre avec 1 000 $ d\u2019argent virtuel, crée ton coin, achète ceux des autres joueurs et grimpe au classement.',
  h1a='Lance ton memecoin.', h1b='Envoie-le sur la lune.',
  lead='Meme Coin Tycoon est un jeu de trading gratuit dans Telegram. Chaque joueur peut créer son coin, et chaque achat ou vente des joueurs fait bouger son prix.',
  play='Jouer sur Telegram', news='Chaîne Tycoon News', free='Gratuit, rien à installer. Le jeu s\u2019ouvre directement dans Telegram.',
  board='Les plus fortes hausses du jour', board_live='en direct', holders='détenteurs', loading='Chargement du marché...', err='Ouvre le jeu pour voir le marché en direct.',
  n=['joueurs', 'coins créés', 'blockchains', 'trades en 24 h'],
  how='Comment jouer', how_i='Trois étapes, et tu trades.',
  steps=[('Reçois tes 1 000 $', 'Ouvre le jeu dans Telegram. Tu démarres avec 1 000 $ d\u2019argent virtuel et un bonus gratuit chaque jour.'),
         ('Achète tôt', 'Les premiers acheteurs d\u2019un coin gagnent le plus quand les autres achètent après eux. Surveille le marché et choisis tes coins.'),
         ('Crée ton coin', 'Choisis un ticker, un emoji et une couleur. Invite tes amis à l\u2019acheter et grimpe au classement.')],
  ft='Ce qu\u2019il y a dedans', ft_i='Tout se passe dans la mini app, en quelques gestes.',
  feats=[('🪙', 'Ton propre memecoin', 'Donne-lui un nom, un logo, et regarde son prix réagir à chaque trade.'),
         ('⛓️', 'Des blockchains', 'Lance ta blockchain et touche des frais sur les coins créés dessus.'),
         ('⛏️', 'Le minage', 'Mine des coins chaque jour pour grossir ton portefeuille sans dépenser.'),
         ('📈', 'Vraies cryptos et actions', 'Trade le Bitcoin, de vraies actions et les coins des joueurs au même endroit.'),
         ('🏆', 'Classement de la semaine', 'Les meilleurs tycoons de la semaine gagnent de l\u2019argent du jeu et une place sur le podium.'),
         ('🎁', 'Bonus quotidien', 'Reviens chaque jour pour de l\u2019argent gratuit et garde ta série.')],
  warn='Argent virtuel uniquement. Il n\u2019y a pas d\u2019argent réel dans Meme Coin Tycoon : impossible de déposer, retirer ou encaisser quoi que ce soit. C\u2019est un jeu, juste pour le plaisir.',
  faq='Questions', faqs=[
   ('Meme Coin Tycoon est gratuit ?', 'Oui. Le jeu est gratuit. Quelques petits bonus s\u2019achètent en étoiles Telegram, mais ils ne sont jamais nécessaires pour jouer ou gagner.'),
   ('Il faut un portefeuille crypto ?', 'Non. Tout se fait avec l\u2019argent virtuel du jeu. Il suffit d\u2019avoir Telegram.'),
   ('On peut gagner de l\u2019argent réel ?', 'Non. Les coins, l\u2019argent et les prix sont virtuels. Rien ne peut être retiré.'),
   ('Le jeu est dans quelles langues ?', 'Anglais, français, espagnol, portugais, russe, indonésien et arabe.')],
  end_h='Ton coin t\u2019attend.', end_p='Ouvre Meme Coin Tycoon dans Telegram et fais ton premier trade en moins d\u2019une minute.',
  more='Les autres applis et jeux de JDJWeb', home=HOST + '/'),
}

def page(t):
    e = html.escape
    a = P + '/a'
    lien = play(t['src'])
    canon = URL + '/' + t['dir']
    alt_en, alt_fr = URL + '/', URL + '/fr/'
    steps = ''.join('<li><h3>%s</h3><p>%s</p></li>' % (e(h), e(p)) for h, p in t['steps'])
    feats = ''.join('<li><i aria-hidden="true">%s</i><div><b>%s</b><span>%s</span></div></li>' % (i, e(h), e(p)) for i, h, p in t['feats'])
    faqs = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(r)) for q, r in t['faqs'])
    import json
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'VideoGame', 'name': 'Meme Coin Tycoon', 'url': canon, 'description': t['desc'],
                     'genre': 'Simulation', 'gamePlatform': 'Telegram', 'applicationCategory': 'Game', 'inLanguage': t['lang'],
                     'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'publisher': {'@type': 'Organization', 'name': 'JDJWeb', 'url': HOST + '/'}}, ensure_ascii=False)
    js = ("(function(){var L=%s,fmt=function(n){return Number(n||0).toLocaleString(L)};"
          "var ul=document.getElementById('rows'),err=%s,hold=%s;"
          "function row(c){var g=c.chg!=null?Number(c.chg):null;var li=document.createElement('li');"
          "var em=document.createElement('span');em.className='em';em.textContent=c.emoji||'🪙';em.style.background=(c.color||'#ffffff')+'26';"
          "var nm=document.createElement('span');nm.className='nm';var b=document.createElement('b');b.textContent='$'+(c.ticker||'');var s=document.createElement('span');"
          "s.textContent=(c.name||'')+(c.holders?' \\u00b7 '+fmt(c.holders)+' '+hold:'');nm.appendChild(b);nm.appendChild(s);"
          "var ch=document.createElement('span');ch.className='ch '+(g==null||g>=0?'u':'d');ch.textContent=g==null?'':(g>=0?'+':'')+g+' %%';"
          "var sm=document.createElement('small');sm.textContent='$'+Number(c.price||0).toLocaleString(L,{maximumSignificantDigits:4});ch.appendChild(sm);"
          "li.appendChild(em);li.appendChild(nm);li.appendChild(ch);return li}"
          "fetch(%s,{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){"
          "var l=(d.gainers&&d.gainers.length?d.gainers:(d.top_coins||[])).slice(0,5);ul.innerHTML='';"
          "if(!l.length){ul.innerHTML='<li class=e>'+err+'</li>'}l.forEach(function(c){ul.appendChild(row(c))});"
          "var k={players:d.players,coins:d.coins,chains:d.chains,trades24:d.trades24};for(var x in k){var el=document.getElementById('n-'+x);if(el&&k[x]!=null)el.textContent=fmt(k[x])}"
          "}).catch(function(){ul.innerHTML='<li class=e>'+err+'</li>'})})();") % (json.dumps(t['lang']), json.dumps(e(t['err'])), json.dumps(t['holders']), json.dumps(STATS))
    nums = ''.join('<div><b id="n-%s">&nbsp;</b><span>%s</span></div>' % (k, e(l)) for k, l in zip(('players', 'coins', 'chains', 'trades24'), t['n']))
    return ('<!DOCTYPE html><html lang="%(lang)s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<title>%(title)s</title><meta name="description" content="%(desc)s"><link rel="canonical" href="%(canon)s">'
            '<link rel="alternate" hreflang="en" href="%(alt_en)s"><link rel="alternate" hreflang="fr" href="%(alt_fr)s"><link rel="alternate" hreflang="x-default" href="%(alt_en)s">'
            '<meta property="og:type" content="website"><meta property="og:title" content="%(title)s"><meta property="og:description" content="%(desc)s">'
            '<meta property="og:url" content="%(canon)s"><meta property="og:image" content="%(host)s%(a)s/icon.png"><meta name="twitter:card" content="summary">'
            '<meta name="theme-color" content="#170533"><link rel="icon" href="%(a)s/icon-64.png"><link rel="apple-touch-icon" href="%(a)s/icon-180.png">'
            '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&display=swap" rel="stylesheet">'
            '<style>%(css)s%(cssg)s</style><script type="application/ld+json">%(ld)s</script></head><body>'
            '<div class="w"><header class="nav"><a class="brand" href="%(P)s/%(dir)s"><img src="%(a)s/icon-64.png" alt="" width="40" height="40">Meme Coin Tycoon</a>'
            '<nav aria-label="Language"><a href="%(P)s/"%(cen)s>EN</a><a href="%(P)s/fr/"%(cfr)s>FR</a></nav></header>'
            '<main><section class="hero"><div><h1>%(h1a)s<span class="up">%(h1b)s</span></h1><p class="lead">%(lead)s</p>'
            '<div class="cta"><a class="btn" href="%(lien)s">%(tg)s%(play)s</a><a class="ghost" href="%(chan)s">%(news)s</a></div><p class="free">%(free)s</p></div>'
            '<div class="board" aria-live="polite"><div class="bh"><b>%(board)s</b><span class="live">%(board_live)s</span></div>'
            '<ul class="rows" id="rows"><li><span class="sk"></span><span class="sk"></span><span class="sk"></span></li><li><span class="sk"></span><span class="sk"></span><span class="sk"></span></li><li><span class="sk"></span><span class="sk"></span><span class="sk"></span></li></ul></div></section>'
            '<div class="nums">%(nums)s</div>'
            '<section class="s" id="how"><h2>%(how)s</h2><p class="i">%(how_i)s</p><ol class="steps">%(steps)s</ol></section>'
            '<section class="s"><h2>%(ft)s</h2><p class="i">%(ft_i)s</p><ul class="feat">%(feats)s</ul><p class="warn">%(warn)s</p></section>'
            '<section class="s"><h2>%(faq)s</h2>%(faqs)s</section>'
            '<section class="end"><h2>%(end_h)s</h2><p>%(end_p)s</p><div class="cta"><a class="btn" href="%(lien)s">%(tg)s%(play)s</a></div></section></main></div>'
            '<footer><div class="w"><span>Meme Coin Tycoon</span><a href="%(home)s">%(more)s</a><a href="%(chan)s">@memecointycoon</a></div></footer>'
            '<script>%(js)s</script></body></html>') % dict(
        t, title=e(t['title']), desc=e(t['desc']), canon=canon, alt_en=alt_en, alt_fr=alt_fr, host=HOST, a=a, P=P, css=CSS, cssg=__import__('mct_guides').CSS_G, ld=ld,
        cen=' aria-current="page"' if t['lang'] == 'en' else '', cfr=' aria-current="page"' if t['lang'] == 'fr' else '',
        h1a=e(t['h1a']), h1b=e(t['h1b']), lead=e(t['lead']), lien=lien, tg=TG, play=e(t['play']), chan=CHAN, news=e(t['news']), free=e(t['free']),
        board=e(t['board']), board_live=e(t['board_live']), nums=nums, how=e(t['how']), how_i=e(t['how_i']), steps=steps, ft=e(t['ft']),
        ft_i=e(t['ft_i']), feats=feats, warn=e(t['warn']), faq=e(t['faq']), faqs=faqs, end_h=e(t['end_h']), end_p=e(t['end_p']),
        home=t['home'], more=e(t['more']), js=js)

def tete_pied(lang, title, desc, canon, alts, og, extra):
    e = html.escape
    a = P + '/a'
    import mct_guides
    hl = ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (k, v) for k, v in alts.items())
    pre = '' if lang == 'en' else 'fr/'
    haut = ('<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="%s">%s'
            '<meta property="og:type" content="article"><meta property="og:title" content="%s"><meta property="og:description" content="%s">'
            '<meta property="og:url" content="%s"><meta property="og:image" content="%s"><meta name="twitter:card" content="summary_large_image">'
            '<meta name="theme-color" content="#170533"><link rel="icon" href="%s/icon-64.png"><link rel="apple-touch-icon" href="%s/icon-180.png">'
            '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&display=swap" rel="stylesheet">'
            '<style>%s%s</style>%s</head><body><div class="w"><header class="nav"><a class="brand" href="%s/%s"><img src="%s/icon-64.png" alt="" width="40" height="40">Meme Coin Tycoon</a>'
            '<nav aria-label="Menu"><a href="%s/%sguides/">Guides</a><a href="%s/"%s>EN</a><a href="%s/fr/"%s>FR</a></nav></header>') % (
        lang, e(title), e(desc), canon, hl, e(title), e(desc), canon, og, a, a, CSS, mct_guides.CSS_G, extra, P, pre, a,
        P, pre, P, ' aria-current="page"' if lang == 'en' else '', P, ' aria-current="page"' if lang == 'fr' else '')
    bas = ('</div><footer><div class="w"><span>Meme Coin Tycoon</span><a href="%s/%s">%s</a><a href="%s">@memecointycoon</a></div></footer></body></html>'
           % (P, pre, 'The game' if lang == 'en' else 'Le jeu', CHAN))
    return haut, bas

def build():
    base = os.path.join(OUT, SLUG)
    if os.path.isdir(base): shutil.rmtree(base)
    shutil.copytree(os.path.join(SRC, 'a'), os.path.join(base, 'a'))
    for k in ('en', 'fr'):
        d = os.path.join(base, T[k]['dir'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(T[k]))
    # 2 janv. 2027 : rubrique Guides (EN et FR), bloc « Derniers guides » sur l'accueil, sitemap
    import mct_guides
    mct_guides.build(base, P, URL, HOST, CSS, TG, play, tete_pied)
    print('Meme Coin Tycoon :', base)

if __name__ == '__main__' and sys.argv[1:] == ['build']:
    build()
