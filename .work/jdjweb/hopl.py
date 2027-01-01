# -*- coding: utf-8 -*-
# 1er janv. 2027 (Jeremy) : mini-site de l'appli iPhone Hopl (ex Hoplien) sur jdjweb.app/hopl/ (FR) et /hopl/en/ (EN).
# Appli gratuite, sans pub (build 1). Bouton App Store "Bientôt" tant que l'appli n'est pas validée (STORE = '').
# Pages légales : recopiées de apps/hopl/ par legal_mini.py.  Usage : python3 .work/jdjweb/hopl.py build
import os, sys, shutil, html, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import HOST, PRE, OUT
import legal_mini
from hopl_articles import ARTICLES
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, 'hopl-src')
SLUG = 'hopl'
P = PRE + '/' + SLUG
URL = HOST + P
STORE = ''   # 'https://apps.apple.com/app/id6854930624' une fois l'appli validée
DOM = 'hoplien.fr'   # domaine des liens courts (hopl.fr quand il sera branché)
LEGAL = [('hopl', ''), ('hopl/privacy', 'confidentialite'), ('hopl/terms', 'conditions'), ('hopl/support', 'assistance'),
         ('en/hopl/privacy', 'en/privacy'), ('en/hopl/terms', 'en/terms'), ('en/hopl/support', 'en/support')]
APPLE = ('<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.3 1.2 9.7.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></svg>')

CSS = """
:root{--ciel:#EDF1FF;--encre:#12173A;--bleu:#2F4BFF;--bleuF:#1F33C9;--soleil:#FFD23F;--gris:#5A6185;--trait:#D5DCF5;--blanc:#fff}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font:400 17px/1.6 'Manrope',system-ui,-apple-system,sans-serif;color:var(--encre);background:var(--ciel)}
a{color:inherit}a:focus-visible{outline:3px solid var(--bleu);outline-offset:3px;border-radius:8px}
.w{max-width:1040px;margin:0 auto;padding:0 20px}
.nav{display:flex;align-items:center;justify-content:space-between;padding:18px 0}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:22px;text-decoration:none;letter-spacing:-.02em}
.brand img{width:40px;height:40px;border-radius:10px}
.nav nav{display:flex;gap:4px}.nav nav a{text-decoration:none;font-weight:700;font-size:15px;color:var(--gris);padding:6px 12px;border-radius:999px}
.nav nav a[aria-current]{background:var(--blanc);color:var(--encre)}
.hero{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center;padding:36px 0 70px}
@media(max-width:840px){.hero{grid-template-columns:1fr;gap:36px;padding:14px 0 50px}}
h1,h2,h3{margin:0;font-weight:800;letter-spacing:-.035em;line-height:1.04}
h1{font-size:clamp(40px,6.4vw,70px)}
.slash{color:var(--bleu)}
.lead{font-size:clamp(18px,2.2vw,21px);color:#343b63;max-width:30em;margin:20px 0 28px}
.store{display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:0 24px;border-radius:16px;background:var(--encre);color:#fff;font-weight:800;font-size:18px;text-decoration:none}
.store.off{background:var(--blanc);color:var(--gris);border:2px dashed var(--trait);cursor:default}
.note{margin:14px 0 0;font-size:14px;color:var(--gris)}
/* la démo : un lien long qui devient court, puis ses clics */
.demo{background:var(--blanc);border-radius:28px;padding:22px;box-shadow:0 24px 60px rgba(31,51,201,.16);border:1px solid var(--trait)}
.long{font:500 14px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--gris);background:var(--ciel);border-radius:14px;padding:12px 14px;word-break:break-all}
.arrow{display:grid;place-items:center;height:42px;color:var(--bleu);font-size:22px}
.short{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--bleu);color:#fff;border-radius:16px;padding:14px 16px}
.short b{font-size:clamp(19px,2.6vw,23px);letter-spacing:-.01em}
.short span{background:var(--soleil);color:var(--encre);font-weight:800;font-size:14px;border-radius:999px;padding:6px 12px}
.chart{margin:20px 0 0}.chart .h{display:flex;justify-content:space-between;font-size:14px;color:var(--gris);margin:0 0 10px}.chart .h b{color:var(--encre);font-size:16px}
.bars{display:flex;align-items:flex-end;gap:5px;height:92px}
.bars i{flex:1;background:#C7D1FF;border-radius:5px 5px 2px 2px}.bars i:last-child{background:var(--bleu)}
section.s{padding:0 0 70px}section.s h2{font-size:clamp(30px,4.2vw,42px);margin:0 0 26px}
.feat{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;list-style:none;margin:0;padding:0}
@media(max-width:800px){.feat{grid-template-columns:1fr}}
.feat li{background:var(--blanc);border-radius:22px;padding:22px;border:1px solid var(--trait)}
.feat h3{font-size:20px;margin:0 0 6px}.feat p{margin:0;color:#3d4470}
.ex{font-weight:800;color:var(--bleu)}
details{border-top:1px solid var(--trait);padding:4px 0}details:last-of-type{border-bottom:1px solid var(--trait)}
summary{cursor:pointer;font-weight:800;font-size:18px;padding:14px 0;list-style:none;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}summary:after{content:"+";color:var(--bleu);font-size:24px;line-height:1}
details[open] summary:after{content:"\\2212"}details p{margin:0 0 16px;color:#3d4470;max-width:44em}
.end{text-align:center;background:var(--encre);color:#fff;border-radius:30px;padding:46px 22px;margin:0 0 60px}
.end h2{font-size:clamp(30px,4.6vw,46px);margin:0 0 12px}.end p{color:#c9d0f2;margin:0 0 24px}
.end .store{background:var(--soleil);color:var(--encre)}.end .store.off{background:transparent;color:#c9d0f2;border-color:#3a4275}
.latest{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;list-style:none;margin:0;padding:0}@media(max-width:800px){.latest{grid-template-columns:1fr}}
.latest a{display:block;height:100%;background:var(--blanc);border:1px solid var(--trait);border-radius:22px;padding:20px;text-decoration:none}.latest a:hover{border-color:var(--bleu)}
.latest b{display:block;font-size:18px;line-height:1.3;margin:0 0 6px}.latest span{color:#3d4470;font-size:15px}.more{display:inline-block;margin:16px 0 0;font-weight:800;color:var(--bleu)}
.prose{max-width:720px;padding:10px 0 50px}.prose h1{font-size:clamp(32px,5vw,48px);margin:10px 0 12px}.prose .meta{color:var(--gris);font-size:14px;margin:0 0 24px}
.prose h2{font-size:26px;margin:36px 0 12px}.prose h3{font-size:20px;margin:24px 0 8px}.prose p,.prose li{color:#262c52}.prose li{margin:0 0 6px}
.crumb{font-size:14px;color:var(--gris);padding:8px 0 0}.crumb a{color:var(--gris)}
footer{border-top:1px solid var(--trait);padding:24px 0 40px;font-size:14px;color:var(--gris)}
footer .w{display:flex;flex-wrap:wrap;gap:10px 22px;justify-content:space-between}footer a{color:var(--gris)}
"""

T = {
 'fr': dict(lang='fr', dir='', home=HOST + '/', legal=('confidentialite', 'conditions', 'assistance'),
  title='Hopl : raccourcir un lien et voir ses clics, sur iPhone',
  desc='Hopl est une appli iPhone gratuite et sans pub pour raccourcir un lien long en un geste et suivre ses clics jour par jour.',
  h1='Un lien long,<br><span class="slash">un lien court.</span>',
  lead='Colle un lien, Hopl te donne un lien court à copier ou partager. Ensuite, tu vois combien de personnes ont cliqué, jour par jour.',
  soon='Bientôt sur l\u2019App Store', get='Télécharger sur l\u2019App Store', note='Gratuit, sans pub, sans mot de passe.',
  long='https://www.exemple.fr/offres/emploi/2027/assistant-commercial-lyon?ref=newsletter&utm_source=mail',
  code='mon-cv', copy='Copier', clicks='Clics sur 14 jours', total='128 clics',
  ft='Ce que fait Hopl', feats=[
   ('Raccourcir en un geste', 'Colle un lien, touche Raccourcir, c\u2019est prêt. Copie-le ou partage-le directement.'),
   ('Ta propre fin de lien', 'Choisis la fin de ton lien, par exemple <span class="ex">%s/mon-cv</span>.' % DOM),
   ('Les clics de chaque lien', 'Connecte-toi avec ton e-mail : tous tes liens et leurs clics sur 30 jours, sur tous tes appareils.')],
  faq='Questions', faqs=[
   ('Hopl est gratuit ?', 'Oui, entièrement gratuit et sans publicité.'),
   ('Faut-il créer un compte ?', 'Non pour raccourcir un lien. Pour retrouver tes liens et leurs clics, tu te connectes avec ton e-mail et un code à 6 chiffres, sans mot de passe.'),
   ('Mes liens courts marchent-ils pour toujours ?', 'Oui, tant que tu ne les supprimes pas. Les liens vers des arnaques ou des virus sont coupés.'),
   ('Dans quelles langues est l\u2019appli ?', 'Français, anglais, espagnol, allemand, portugais et italien.'),
   ('Je peux supprimer mon compte ?', 'Oui, dans Mon compte. Ton e-mail, tes liens et leurs clics sont effacés tout de suite.')],
  end_h='Ton prochain lien sera court.', end_p='Hopl arrive sur iPhone et iPad.',
  priv='Confidentialité', terms='Conditions', help='Assistance', more='Les autres applis de JDJWeb', other='en/', other_lbl='EN',
  arts='Articles', latest='Derniers articles', all='Tous les articles', lst_title='Articles et conseils sur les liens courts | Hopl', lst_desc='Guides simples pour raccourcir un lien, le personnaliser, le partager et suivre ses clics, avec l\u2019appli Hopl.', lst_h1='Articles et conseils', faqh='Questions fréquentes', upd='Publié le', cta='Essayez Hopl, gratuit et sans pub', g='guides'),
 'en': dict(lang='en', dir='en/', home=HOST + '/en/', legal=('en/privacy', 'en/terms', 'en/support'),
  title='Hopl: shorten a link and see its clicks, on iPhone',
  desc='Hopl is a free iPhone app with no ads to shorten a long link in one tap and track its clicks day by day.',
  h1='A long link,<br><span class="slash">a short link.</span>',
  lead='Paste a link, Hopl gives you a short link to copy or share. Then you see how many people clicked, day by day.',
  soon='Coming soon to the App Store', get='Download on the App Store', note='Free, no ads, no password.',
  long='https://www.example.com/jobs/2027/sales-assistant-london?ref=newsletter&utm_source=mail',
  code='my-resume', copy='Copy', clicks='Clicks over 14 days', total='128 clicks',
  ft='What Hopl does', feats=[
   ('Shorten in one tap', 'Paste a link, tap Shorten, done. Copy it or share it right away.'),
   ('Your own ending', 'Pick the ending of your link, for example <span class="ex">%s/my-resume</span>.' % DOM),
   ('The clicks of every link', 'Sign in with your email: all your links and their clicks over 30 days, on all your devices.')],
  faq='Questions', faqs=[
   ('Is Hopl free?', 'Yes, completely free and with no ads.'),
   ('Do I need an account?', 'Not to shorten a link. To find your links and their clicks, you sign in with your email and a 6-digit code, no password.'),
   ('Do my short links work forever?', 'Yes, as long as you do not delete them. Links to scams or malware are cut off.'),
   ('What languages is the app in?', 'English, French, Spanish, German, Portuguese and Italian.'),
   ('Can I delete my account?', 'Yes, in My account. Your email, your links and their clicks are erased right away.')],
  end_h='Your next link will be short.', end_p='Hopl is coming to iPhone and iPad.',
  priv='Privacy', terms='Terms', help='Support', more='More apps by JDJWeb', other='', other_lbl='FR',
  arts='Guides', latest='Latest guides', all='All guides', lst_title='Guides and tips about short links | Hopl', lst_desc='Simple guides to shorten a link, customise it, share it and track its clicks, with the Hopl app.', lst_h1='Guides and tips', faqh='FAQ', upd='Published on', cta='Try Hopl, free with no ads', g='guides'),
}
BARS = [3, 5, 4, 7, 6, 9, 8, 6, 11, 10, 13, 12, 15, 19]

def page(t):
    e = html.escape
    a = P + '/a'
    canon = URL + '/' + t['dir']
    btn = ('<a class="store" href="%s">%s%s</a>' % (STORE, APPLE, e(t['get']))) if STORE else ('<span class="store off">%s%s</span>' % (APPLE, e(t['soon'])))
    feats = ''.join('<li><h3>%s</h3><p>%s</p></li>' % (e(h), p) for h, p in t['feats'])
    faqs = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (e(q), e(r)) for q, r in t['faqs'])
    m = max(BARS)
    bars = ''.join('<i style="height:%d%%"></i>' % round(100 * b / m) for b in BARS)
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'MobileApplication', 'name': 'Hopl', 'url': canon, 'description': t['desc'],
                     'operatingSystem': 'iOS', 'applicationCategory': 'UtilitiesApplication', 'inLanguage': t['lang'],
                     'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'publisher': {'@type': 'Organization', 'name': 'JDJWeb', 'url': HOST + '/'}}, ensure_ascii=False)
    pv, tm, hp = (P + '/' + x + '/' for x in t['legal'])
    return ('<!DOCTYPE html><html lang="%(lang)s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<title>%(title)s</title><meta name="description" content="%(desc)s"><link rel="canonical" href="%(canon)s">'
            '<link rel="alternate" hreflang="fr" href="%(url)s/"><link rel="alternate" hreflang="en" href="%(url)s/en/"><link rel="alternate" hreflang="x-default" href="%(url)s/en/">'
            '<meta property="og:type" content="website"><meta property="og:title" content="%(title)s"><meta property="og:description" content="%(desc)s">'
            '<meta property="og:url" content="%(canon)s"><meta property="og:image" content="%(host)s%(a)s/icon.png"><meta name="twitter:card" content="summary">'
            '<meta name="theme-color" content="#EDF1FF"><link rel="icon" href="%(a)s/icon-64.png"><link rel="apple-touch-icon" href="%(a)s/icon-180.png">'
            '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700;800&display=swap" rel="stylesheet">'
            '<style>%(css)s</style><script type="application/ld+json">%(ld)s</script></head><body>'
            '<div class="w"><header class="nav"><a class="brand" href="%(P)s/%(dir)s"><img src="%(a)s/icon-64.png" alt="" width="40" height="40">Hopl</a>'
            '<nav aria-label="Menu"><a href="%(P)s/%(dir)sguides/">%(arts_l)s</a><a href="%(P)s/"%(cfr)s>FR</a><a href="%(P)s/en/"%(cen)s>EN</a></nav></header>'
            '<main><section class="hero"><div><h1>%(h1)s</h1><p class="lead">%(lead)s</p>%(btn)s<p class="note">%(note)s</p></div>'
            '<div class="demo" aria-hidden="true"><div class="long">%(long)s</div><div class="arrow">\u2193</div>'
            '<div class="short"><b>%(dom)s/%(code)s</b><span>%(copy)s</span></div>'
            '<div class="chart"><div class="h"><span>%(clicks)s</span><b>%(total)s</b></div><div class="bars">%(bars)s</div></div></div></section>'
            '<section class="s"><h2>%(ft)s</h2><ul class="feat">%(feats)s</ul></section>'
            '%(latest_block)s<section class="s"><h2>%(faq)s</h2>%(faqs)s</section>'
            '<section class="end"><h2>%(end_h)s</h2><p>%(end_p)s</p>%(btn)s</section></main></div>'
            '<footer><div class="w"><span>Hopl</span><span><a href="%(pv)s">%(priv)s</a> \u00a0 <a href="%(tm)s">%(terms)s</a> \u00a0 <a href="%(hp)s">%(help)s</a></span>'
            '<a href="%(home)s">%(more)s</a></div></footer></body></html>') % dict(
        t, title=e(t['title']), desc=e(t['desc']), canon=canon, url=URL, host=HOST, a=a, P=P, css=CSS, ld=ld, btn=btn,
        cfr=' aria-current="page"' if t['lang'] == 'fr' else '', cen=' aria-current="page"' if t['lang'] == 'en' else '',
        lead=e(t['lead']), note=e(t['note']), long=e(t['long']), dom=DOM, code=e(t['code']), copy=e(t['copy']), clicks=e(t['clicks']),
        total=e(t['total']), bars=bars, ft=e(t['ft']), feats=feats, faq=e(t['faq']), faqs=faqs, end_h=e(t['end_h']), end_p=e(t['end_p']),
        pv=pv, tm=tm, hp=hp, priv=e(t['priv']), terms=e(t['terms']), help=e(t['help']), more=e(t['more']), latest_block=derniers(t), arts_l=e(t['arts']))


def derniers(t):
    e = html.escape; k = t['lang']
    if not ARTICLES: return ''
    li = ''.join('<li><a href="%s/%sguides/%s/"><b>%s</b><span>%s</span></a></li>' % (P, t['dir'], a[k]['slug'], e(a[k]['h1']), e(a[k]['intro'])) for a in ARTICLES[:3])
    return '<section class="s"><h2>%s</h2><ul class="latest">%s</ul><a class="more" href="%s/%sguides/">%s</a></section>' % (e(t['latest']), li, P, t['dir'], e(t['all']))

def coque(t, title, desc, canon, alt_fr, alt_en, corps, ld=''):
    e = html.escape; a = P + '/a'
    btn = ('<a class="store" href="%s">%s%s</a>' % (STORE, APPLE, e(t['get']))) if STORE else ('<span class="store off">%s%s</span>' % (APPLE, e(t['soon'])))
    pv, tm, hp = (P + '/' + x + '/' for x in t['legal'])
    return ('<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="%s">'
            '<link rel="alternate" hreflang="fr" href="%s"><link rel="alternate" hreflang="en" href="%s"><link rel="alternate" hreflang="x-default" href="%s">'
            '<meta property="og:type" content="article"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">'
            '<meta property="og:image" content="%s%s/icon.png"><meta name="twitter:card" content="summary"><meta name="theme-color" content="#EDF1FF">'
            '<link rel="icon" href="%s/icon-64.png"><link rel="apple-touch-icon" href="%s/icon-180.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700;800&display=swap" rel="stylesheet"><style>%s</style>%s</head><body>'
            '<div class="w"><header class="nav"><a class="brand" href="%s/%s"><img src="%s/icon-64.png" alt="" width="40" height="40">Hopl</a>'
            '<nav aria-label="Menu"><a href="%s/%sguides/" aria-current="page">%s</a><a href="%s">FR</a><a href="%s">EN</a></nav></header>'
            '<main>%s<section class="end"><h2>%s</h2><p>%s</p>%s</section></main></div>'
            '<footer><div class="w"><span>Hopl</span><span><a href="%s">%s</a> \u00a0 <a href="%s">%s</a> \u00a0 <a href="%s">%s</a></span><a href="%s">%s</a></div></footer></body></html>') % (
        t['lang'], e(title), e(desc), canon, alt_fr, alt_en, alt_en, e(title), e(desc), canon, HOST, a, a, a, CSS, ld, P, t['dir'], a,
        P, t['dir'], e(t['arts']), alt_fr.replace(HOST, ''), alt_en.replace(HOST, ''), corps, e(t['cta']), e(t['end_p']), btn,
        pv, e(t['priv']), tm, e(t['terms']), hp, e(t['help']), t['home'], e(t['more']))

def art_page(t, a):
    e = html.escape; k = t['lang']; x = a[k]
    canon = URL + '/' + t['dir'] + 'guides/' + x['slug'] + '/'
    fr = URL + '/guides/' + a['fr']['slug'] + '/'; en = URL + '/en/guides/' + a['en']['slug'] + '/'
    faq = ''.join('<h3>%s</h3><p>%s</p>' % (e(q), e(r)) for q, r in x['faq'])
    ld = '<script type="application/ld+json">%s</script><script type="application/ld+json">%s</script>' % (
        json.dumps({'@context': 'https://schema.org', '@type': 'Article', 'headline': x['h1'], 'description': x['desc'], 'datePublished': a['date'], 'dateModified': a['date'],
                    'inLanguage': k, 'mainEntityOfPage': canon, 'image': HOST + P + '/a/icon.png', 'author': {'@type': 'Organization', 'name': 'JDJWeb'}, 'publisher': {'@type': 'Organization', 'name': 'JDJWeb', 'url': HOST + '/'}}, ensure_ascii=False),
        json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for q, r in x['faq']]}, ensure_ascii=False))
    d = a['date'].split('-'); dt = ('%s/%s/%s' % (d[2], d[1], d[0])) if k == 'fr' else ('%s-%s-%s' % (d[0], d[1], d[2]))
    corps = ('<p class="crumb"><a href="%s/%s">Hopl</a> \u203a <a href="%s/%sguides/">%s</a></p><article class="prose"><h1>%s</h1><p class="meta">%s %s</p>%s<h2>%s</h2>%s</article>'
             % (P, t['dir'], P, t['dir'], e(t['arts']), e(x['h1']), e(t['upd']), dt, x['body'], e(t['faqh']), faq))
    return coque(t, x['title'], x['desc'], canon, fr, en, corps, ld)

def list_page(t):
    e = html.escape; k = t['lang']
    canon = URL + '/' + t['dir'] + 'guides/'
    li = ''.join('<li><a href="%s/%sguides/%s/"><b>%s</b><span>%s</span></a></li>' % (P, t['dir'], a[k]['slug'], e(a[k]['h1']), e(a[k]['intro'])) for a in ARTICLES)
    corps = '<section class="s" style="padding-top:20px"><h1 style="font-size:clamp(34px,5vw,52px);margin:0 0 24px">%s</h1><ul class="latest">%s</ul></section>' % (e(t['lst_h1']), li)
    return coque(t, t['lst_title'], t['lst_desc'], canon, URL + '/guides/', URL + '/en/guides/', corps)

def articles(base):
    urls = [URL + '/', URL + '/en/']
    for k in ('fr', 'en'):
        t = T[k]; d = os.path.join(base, t['dir'], 'guides'); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(list_page(t)); urls.append(URL + '/' + t['dir'] + 'guides/')
        for a in ARTICLES:
            dd = os.path.join(d, a[k]['slug']); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, 'index.html'), 'w', encoding='utf-8').write(art_page(t, a)); urls.append(URL + '/' + t['dir'] + 'guides/' + a[k]['slug'] + '/')
    lm = ARTICLES[0]['date'] if ARTICLES else ''
    open(os.path.join(base, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ''.join('<url><loc>%s</loc>%s</url>\n' % (u, ('<lastmod>%s</lastmod>' % lm) if lm else '') for u in urls) + '</urlset>\n')

def build():
    base = os.path.join(OUT, SLUG)
    if os.path.isdir(base): shutil.rmtree(base)
    shutil.copytree(os.path.join(SRC, 'a'), os.path.join(base, 'a'))
    for k in ('fr', 'en'):
        d = os.path.join(base, T[k]['dir'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(T[k]))
    articles(base)
    n = legal_mini.ecrire(base, P, HOST, LEGAL)
    print('Hopl :', base, '+', n, 'pages légales')

if __name__ == '__main__' and sys.argv[1:] == ['build']:
    build()
