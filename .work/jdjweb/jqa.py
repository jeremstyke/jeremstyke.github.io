# -*- coding: utf-8 -*-
# 29 déc 2026 (Jeremy : « qr code panda faut faire un site pour lapp iphone iPad c'est tout ») : jdjweb.app/qrcodepanda/ devient
# le mini-site de l'appli iPhone et iPad QR Code Panda (français à la racine, anglais dans /en/). Plus de générateur web.
# Gardé : les guides (référencement, avec un encart vers l'appli) et la page « Mes QR codes » (qr-code-dynamique/, et sa version
# anglaise) pour les quelques comptes qui ont des QR codes modifiables (gestion et suppression du compte), sans lien depuis le site.
# Les QR codes dynamiques imprimés (qrcodegratuit.org/r/<code>) ne dépendent pas de ce site. Appelé à la fin de qr.build().
import os, re, glob, html, json, shutil

STORE_ID = '6850423748'
STORE = 'https://apps.apple.com/app/id' + STORE_ID
LEGAL = {'fr': 'https://jeremstyke.github.io/apps/qrcodepanda/', 'en': 'https://jeremstyke.github.io/apps/en/qrcodepanda/'}
# 31 dec 2026 : pages legales dans le mini-site (legal_mini.py)
LEG = {'fr': {'privacy/': 'confidentialite/', 'terms/': 'conditions/', 'support/': 'assistance/'}, 'en': {'privacy/': 'en/privacy/', 'terms/': 'en/terms/', 'support/': 'en/support/'}}
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qrpanda-src')
GARDER_DOSSIERS = {'guides', 'img', 'og', 'ph', 'assets', 'vendor', 'logos', 'art', 'en'}
GARDER_EN = {'guides'}
# 29 déc 2026 (Jeremy, 23h59) : les guides gardent tout leur contenu sur les QR codes dynamiques (il les ajoutera plus tard
# dans l'appli). Seule la page web qr-code-dynamique/ (et dynamic-qr-code/) part vers l'accueil : ses liens deviennent du texte
# simple et elle sort des menus.
GUIDES_RETIRES = set()
DYN = r'(?:qr-code-dynamique|dynamic-qr-code)'
def sans_dyn(t):
    t = re.sub(r'<li(?:\s[^>]*)?>\s*<a [^>]*href="[^"]*' + DYN + r'/?"[^>]*>(?:(?!</li>).)*?</li>', '', t, flags=re.S)
    t = re.sub(r'<a [^>]*href="[^"]*' + DYN + r'/?(?:[?#][^"]*)?"[^>]*>(.*?)</a>', r'\1', t, flags=re.S)
    return t

APPLE = ('<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.6zM14.1 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z"/></svg>')

T = {
 'fr': dict(
    title='QR Code Panda : créer et scanner des QR codes sur iPhone et iPad, gratuit',
    desc="QR Code Panda est une appli gratuite pour iPhone et iPad : créez des QR codes (lien, Wi-Fi, contact, e-mail, SMS) avec vos couleurs et votre logo, et scannez-les avec l'appareil photo. Sans compte.",
    h1='Des QR codes gratuits et jolis, sur votre iPhone',
    lead="Lien, Wi-Fi, carte de visite, e-mail, SMS : créez un QR code en quelques secondes, avec vos couleurs, votre logo ou une photo. Et scannez ceux que vous croisez. Sans compte, gratuit.",
    dl='Télécharger dans', note='Gratuit pour iPhone et iPad. En français et en anglais.',
    nav=('Comment ça marche', 'Questions', 'Guides'),
    pts=[('Tous les types de QR codes', "Lien, texte, Wi-Fi, contact, e-mail, SMS, téléphone, réseaux sociaux : choisissez, collez, c'est prêt."),
         ('Vos couleurs, votre style', "Couleur des points et du fond, forme des points, logo ou photo au centre. Pour les réseaux, le logo se met tout seul."),
         ('Un scanner intégré', "L'onglet Scanner ouvre l'appareil photo et lit n'importe quel QR code, sans autre appli.")],
    d1=('Prêt à imprimer ou à partager', "Enregistrez le QR code dans vos Photos, partagez-le par message ou par e-mail, ou imprimez-le pour un menu, une vitrine ou une carte de visite. Testez-le toujours avec votre téléphone avant de l'imprimer.", 'creer'),
    d2=('Tous vos QR codes au même endroit', "L'onglet Mes QR codes garde tout ce que vous avez créé, sur votre téléphone. Retrouvez le Wi-Fi du café, le menu du restaurant ou votre carte de visite en un geste.", 'codes'),
    faq=[('QR Code Panda est-il gratuit ?', "Oui. L'appli est gratuite, sans compte et sans abonnement. Elle affiche quelques publicités pour rester gratuite."),
         ('Faut-il créer un compte ?', "Non. Tout est créé et gardé sur votre iPhone ou votre iPad."),
         ('Les QR codes expirent-ils ?', "Non. Un QR code créé avec l'appli contient directement votre lien ou votre texte : il fonctionne tant que ce contenu existe."),
         ('Puis-je mettre mon logo ?', "Oui, un logo ou une photo au centre, avec vos couleurs. Pensez à tester le QR code avant de l'imprimer."),
         ("Et sur Android ou sur ordinateur ?", "QR Code Panda est une appli pour iPhone et iPad.")],
    qh='Questions', gh='Guides', fin=('Créez votre premier QR code', 'Gratuit, sans compte, en quelques secondes.'),
    foot=('Guides', 'Confidentialité', 'Conditions', 'Assistance', 'Contact'), lang_lnk=('English', '/en/'),
    enc_t='QR Code Panda sur iPhone et iPad', enc_d="Créez et scannez des QR codes avec vos couleurs et votre logo. Gratuit, sans compte."),
 'en': dict(
    title='QR Code Panda: free QR code maker and scanner for iPhone and iPad',
    desc='QR Code Panda is a free iPhone and iPad app: create QR codes (link, Wi-Fi, contact, email, SMS) with your colors and logo, and scan them with the camera. No account.',
    h1='Free, beautiful QR codes on your iPhone',
    lead='Link, Wi-Fi, business card, email, SMS: create a QR code in seconds, with your colors, your logo or a photo. And scan the ones you come across. No account, free.',
    dl='Download on the', note='Free for iPhone and iPad. In English and French.',
    nav=('How it works', 'FAQ', 'Guides'),
    pts=[('Every kind of QR code', 'Link, text, Wi-Fi, contact, email, SMS, phone, social networks: pick one, paste, done.'),
         ('Your colors, your style', 'Dot and background colors, dot shape, a logo or photo in the middle. For social networks, the logo is added for you.'),
         ('A built-in scanner', 'The Scan tab opens the camera and reads any QR code, with no other app.')],
    d1=('Ready to print or share', 'Save the QR code to Photos, share it by message or email, or print it for a menu, a shop window or a business card. Always test it with your phone before printing.', 'creer'),
    d2=('All your QR codes in one place', 'The My QR codes tab keeps everything you made, on your phone. Find the cafe Wi-Fi, the restaurant menu or your business card in one tap.', 'codes'),
    faq=[('Is QR Code Panda free?', 'Yes. The app is free, with no account and no subscription. It shows a few ads so it can stay free.'),
         ('Do I need an account?', 'No. Everything is created and kept on your iPhone or iPad.'),
         ('Do the QR codes expire?', 'No. A QR code made with the app holds your link or text directly: it works as long as that content exists.'),
         ('Can I add my logo?', 'Yes, a logo or photo in the middle, with your colors. Test the QR code before you print it.'),
         ('What about Android or a computer?', 'QR Code Panda is an iPhone and iPad app.')],
    qh='FAQ', gh='Guides', fin=('Make your first QR code', 'Free, no account, in seconds.'),
    foot=('Guides', 'Privacy', 'Terms', 'Support', 'Contact'), lang_lnk=('Français', '/'),
    enc_t='QR Code Panda for iPhone and iPad', enc_d='Create and scan QR codes with your colors and logo. Free, no account.'),
}

CSS = """
.dyn{background:linear-gradient(135deg,#3346E0,#5B6CF5);color:#fff;border-radius:24px;padding:28px 24px;margin:40px 0}
.dyn h2{color:#fff;margin:10px 0 10px}
.dyn p{color:#e3e7ff;line-height:1.6;max-width:62ch}
.dyn ul{list-style:none;padding:0;margin:16px 0 0;display:grid;gap:10px}
.dyn li{background:rgba(255,255,255,.12);border-radius:12px;padding:11px 14px 11px 40px;position:relative;font-weight:600}
.dyn li:before{content:"✓";position:absolute;left:14px;top:10px;font-weight:800;color:#bff5c9}
.dyn-b{display:inline-block;background:#fff;color:#3346E0;font-weight:800;font-size:13px;border-radius:999px;padding:5px 12px}

:root{--b:#3346E0;--bd:#2433b8;--ink:#141a33;--mu:#5a6385;--line:#e2e6f3;--paper:#f5f7fd;--sun:#FFD23F}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 "Figtree",system-ui,sans-serif}
a{color:var(--b)}a:focus-visible{outline:3px solid var(--sun);outline-offset:3px}
h1,h2,h3,.brand{font-family:"Bricolage Grotesque",system-ui,sans-serif;line-height:1.08;letter-spacing:-.02em}
.in{max-width:1080px;margin:0 auto;padding:0 22px;position:relative}
.hero{background:var(--b);color:#fff;overflow:hidden;position:relative}
.hero:after{content:"";position:absolute;right:-160px;top:-180px;width:520px;height:520px;border-radius:50%;background:#3d51ee}
.top{display:flex;align-items:center;justify-content:space-between;padding:18px 0;position:relative;z-index:1}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800;font-size:21px}
.brand img{width:38px;height:38px;border-radius:10px}
.top nav a{color:#dfe3ff;text-decoration:none;font-weight:700;margin-left:18px;font-size:15px}
.grille{display:grid;grid-template-columns:1.05fr .95fr;gap:36px;align-items:center;padding:24px 0 0;position:relative;z-index:1}
h1{font-size:clamp(40px,5.6vw,62px);margin:0 0 16px;font-weight:800}
.lead{font-size:19px;color:#e3e7ff;max-width:30em;margin:0 0 26px}
.store{display:inline-flex;align-items:center;gap:12px;background:#000;color:#fff;text-decoration:none;border-radius:14px;padding:11px 22px 11px 18px;font-family:"Bricolage Grotesque",system-ui,sans-serif;font-weight:700;font-size:22px;line-height:1.05}
.store svg{width:30px;height:30px}.store small{display:block;font:600 12px "Figtree",system-ui,sans-serif;color:#cfd3e6}
.note{font-size:14px;color:#c9cffb;margin:14px 0 0}
.tel{justify-self:center;width:min(320px,78vw);border-radius:36px 36px 0 0;overflow:hidden;border:7px solid #1d2a9a;border-bottom:0;box-shadow:0 30px 60px rgba(10,16,80,.35)}
.tel img{display:block;width:100%;height:auto}
main .in{padding-top:60px;padding-bottom:10px}
.points{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:0 0 66px}
.point{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px}
.point h3{font-size:21px;margin:0 0 8px}.point p{margin:0;color:var(--mu);font-size:16px}
.duo{display:grid;grid-template-columns:.8fr 1.2fr;gap:46px;align-items:center;margin:0 0 66px}
.duo.inv{grid-template-columns:1.2fr .8fr}.duo.inv .ecran{order:2}
.ecran{justify-self:center;width:min(280px,70vw);border-radius:30px;overflow:hidden;border:6px solid var(--ink);box-shadow:0 18px 40px rgba(20,26,51,.2)}
.ecran img{display:block;width:100%;height:auto}
h2{font-size:clamp(28px,3.4vw,40px);margin:0 0 14px}.duo p{color:var(--mu);margin:0 0 12px}
.faq{max-width:760px;margin:0 auto 56px}
.faq details{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 20px;margin:0 0 10px}
.faq summary{cursor:pointer;font-weight:800;font-family:"Bricolage Grotesque",system-ui,sans-serif;font-size:19px}
.faq details p{margin:10px 0 0;color:var(--mu)}
.guides{list-style:none;padding:0;margin:0 0 56px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px 28px}
.guides a{font-weight:700;text-decoration:none}
.fin{background:var(--b);color:#fff;border-radius:24px;padding:40px 28px;text-align:center;margin:0 0 56px}
.fin h2{color:#fff}.fin p{color:#e3e7ff;margin:0 0 22px}
footer.qp{background:var(--ink);color:#aab1cc;font-size:14px;padding:28px 0 38px}
footer.qp nav{display:flex;flex-wrap:wrap;gap:8px 22px;margin:0 0 12px}footer.qp a{color:#dfe3ff}
@media(max-width:820px){.grille,.duo,.duo.inv{grid-template-columns:1fr}.duo.inv .ecran{order:0}.points,.guides{grid-template-columns:1fr}.top nav a:not(:last-child){display:none}}
@media(prefers-reduced-motion:no-preference){.tel{animation:monte .8s cubic-bezier(.2,.8,.2,1) both}@keyframes monte{from{transform:translateY(40px);opacity:0}}}
"""

ENC_CSS = ('.qpa{display:flex;align-items:center;gap:16px;background:#3346E0;color:#fff;border-radius:18px;padding:18px 20px;margin:30px 0;flex-wrap:wrap}'
           '.qpa img{border-radius:13px}.qpa div{flex:1;min-width:200px}.qpa b{display:block;font-size:19px}.qpa span{color:#e3e7ff;font-size:15px}'
           '.qpa .store{display:inline-flex;align-items:center;gap:10px;background:#000;color:#fff;text-decoration:none;border-radius:12px;padding:8px 16px 8px 12px;font-weight:700;font-size:17px;line-height:1.05}'
           '.qpa .store svg{width:22px;height:22px}.qpa .store small{display:block;font-size:11px;font-weight:600;color:#cfd3e6}'
           'footer.qp nav{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 10px}')


def bouton(l, src):
    return '<a class="store" href="%s?ct=%s">%s<span><small>%s</small>App Store</span></a>' % (STORE, src, APPLE, T[l]['dl'])


def stub(url):
    return ('<!DOCTYPE html><html><head><meta charset="utf-8"><title>QR Code Panda</title><meta name="robots" content="noindex">'
            '<link rel="canonical" href="%s"><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript>'
            '<script>location.replace(%r)</script></head><body><p><a href="%s">QR Code Panda</a></p></body></html>') % (url, url, url, url)


def pied(l, P):
    t = T[l]; L = P + '/'; g = P + ('/en' if l == 'en' else '') + '/guides/'
    return ('<footer class="qp"><div class="in"><nav><a href="%s">%s</a><a href="%s' + LEG[l]['privacy/'] + '">%s</a><a href="%s' + LEG[l]['terms/'] + '">%s</a><a href="%s' + LEG[l]['support/'] + '">%s</a>'
            '<a href="mailto:contact@qrcodegratuit.org">%s</a><a href="%s%s">%s</a><a href="https://jdjweb.app/">JDJWeb</a></nav>'
            '<div>&copy; 2026 QR Code Panda</div></div></footer>') % (g, t['foot'][0], L, t['foot'][1], L, t['foot'][2], L, t['foot'][3], t['foot'][4],
                                                                     P, t['lang_lnk'][1] if t['lang_lnk'][1] != '/' else '/', t['lang_lnk'][0])


def accueil(l, P, HOST, guides):
    t = T[l]; base = P + ('/en' if l == 'en' else '')
    url = HOST + base + '/'; alt = {'fr': HOST + P + '/', 'en': HOST + P + '/en/'}
    ld = [{"@context": "https://schema.org", "@type": "MobileApplication", "name": "QR Code Panda", "operatingSystem": "iOS, iPadOS",
           "applicationCategory": "UtilitiesApplication", "url": url, "downloadUrl": STORE, "image": HOST + P + "/app/icon.png", "inLanguage": l,
           "description": t['desc'], "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR" if l == 'fr' else "USD"}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
              {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in t['faq']]}]
    h = ('<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
         '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="%s">'
         '<link rel="alternate" hreflang="fr" href="%s"><link rel="alternate" hreflang="en" href="%s"><link rel="alternate" hreflang="x-default" href="%s">'
         '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s"><meta property="og:type" content="website">'
         '<meta property="og:image" content="%s/app/home-%s.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="apple-itunes-app" content="app-id=%s">'
         '<meta name="theme-color" content="#3346E0"><link rel="icon" href="%s/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="%s/apple-touch-icon.png">'
         '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">'
         ) % (l, html.escape(t['title']), html.escape(t['desc'], True), url, alt['fr'], alt['en'], alt['fr'], html.escape(t['title'], True),
              html.escape(t['desc'], True), url, HOST + P, l, STORE_ID, P, P)
    h += ''.join('<script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False) for x in ld)
    h += '<style>%s</style><script defer src="%s/track.js"></script></head><body>' % (CSS, P)
    h += ('<header class="hero"><div class="in"><div class="top"><a class="brand" href="%s/"><img src="%s/app/icon.png" alt="" width="38" height="38">QR Code Panda</a>'
          '<nav><a href="#comment">%s</a><a href="#faq">%s</a><a href="%s/guides/">%s</a></nav></div>'
          '<div class="grille"><div><h1>%s</h1><p class="lead">%s</p>%s<p class="note">%s</p></div>'
          '<div class="tel"><img src="%s/app/home-%s.jpg" alt="" width="660" height="1434" fetchpriority="high"></div></div></div></header>'
          ) % (base, P, t['nav'][0], t['nav'][1], base, t['nav'][2], t['h1'], t['lead'], bouton(l, 'site-hero'), t['note'], P, l)
    h += '<main><div class="in"><div class="points" id="comment">' + ''.join('<div class="point"><h3>%s</h3><p>%s</p></div>' % x for x in t['pts']) + '</div>'
    for cls, (ti, tx, img) in (('duo', t['d1']), ('duo inv', t['d2'])):
        h += ('<section class="%s"><div class="ecran"><img src="%s/app/%s-%s.jpg" alt="" width="660" height="1434" loading="lazy"></div>'
              '<div><h2>%s</h2><p>%s</p></div></section>') % (cls, P, img, l, ti, tx)
    # 31 déc 2026 (Jeremy) : QR codes dynamiques gratuits et illimités (version 1.2.0, en vérification chez Apple : « Bientôt dans l'appli »)
    DY = {'fr': ("Bientôt dans l'appli", "QR codes dynamiques, gratuits et illimités",
                 "Un QR code dynamique garde la même image, mais vous pouvez changer le lien vers lequel il mène, quand vous voulez. Pratique pour un menu, une affiche, une carte de visite ou un flyer déjà imprimés.",
                 ["Créez autant de QR codes dynamiques que vous voulez, gratuitement", "Changez le lien même après impression, sans réimprimer", "Suivez les scans dans l'onglet Stats : 30 derniers jours, appareils, régions", "Un compte avec votre adresse e-mail, sans mot de passe"]),
          'en': ("Coming soon to the app", "Dynamic QR codes, free and unlimited",
                 "A dynamic QR code keeps the same image, but you can change the link it opens, whenever you want. Handy for a menu, a poster, a business card or a flyer that is already printed.",
                 ["Create as many dynamic QR codes as you want, for free", "Change the link even after printing, no reprint needed", "Track scans in the Stats tab: last 30 days, devices, regions", "An account with your email address, no password"])}[l]
    h += ('<section class="dyn" id="dynamique"><span class="dyn-b">%s</span><h2>%s</h2><p>%s</p><ul>%s</ul></section>'
          % (DY[0], DY[1], DY[2], ''.join('<li>%s</li>' % html.escape(x) for x in DY[3])))
    h += '<section class="faq" id="faq"><h2>%s</h2>' % t['qh'] + ''.join('<details><summary>%s</summary><p>%s</p></details>' % (html.escape(q), html.escape(r)) for q, r in t['faq']) + '</section>'
    if guides:
        h += '<h2>%s</h2><ul class="guides">%s</ul>' % (t['gh'], ''.join('<li><a href="%s/guides/%s/">%s</a></li>' % (base, s, html.escape(n)) for s, n in guides))
    h += '<section class="fin"><h2>%s</h2><p>%s</p>%s</section></div></main>' % (t['fin'][0], t['fin'][1], bouton(l, 'site-fin'))
    return h + pied(l, P) + '</body></html>'


def mini_site(out, P, HOST):
    w = lambda f, x: (os.makedirs(os.path.dirname(f), exist_ok=True), open(f, 'w', encoding='utf-8').write(x))
    home = {'fr': HOST + P + '/', 'en': HOST + P + '/en/'}
    # 1) images de l'appli
    os.makedirs(os.path.join(out, 'app'), exist_ok=True)
    for f in glob.glob(os.path.join(SRC, '*')):
        shutil.copy(f, os.path.join(out, 'app'))
    # 2) pages du générateur web : renvoi vers l'accueil de l'appli (dans la bonne langue)
    for f in glob.glob(os.path.join(out, '**', 'index.html'), recursive=True):
        rel = os.path.relpath(f, out).replace(os.sep, '/')
        parts = rel.split('/')
        en = parts[0] == 'en'
        top = parts[1] if en and len(parts) > 2 else (parts[0] if not en and len(parts) > 1 else '')
        if rel in ('index.html', 'en/index.html'): continue
        if (en and top in GARDER_EN) or (not en and top in GARDER_DOSSIERS - {'en'}): continue
        legal = {'confidentialite': 'privacy/', 'privacy': 'privacy/', 'mentions-legales': 'terms/', 'legal': 'terms/', 'contact': 'support/'}.get(top)
        w(f, stub(HOST + P + '/' + LEG['en' if en else 'fr'][legal] if legal else home['en' if en else 'fr']))
    # 3) guides : encart vers l'appli, pied de page de l'appli, plus de lien « Mes QR codes » ni vers le générateur
    guides = {'fr': [], 'en': []}
    for l, g in (('fr', os.path.join(out, 'guides')), ('en', os.path.join(out, 'en', 'guides'))):
        for f in sorted(glob.glob(os.path.join(g, '*', 'index.html'))) + [os.path.join(g, 'index.html')]:
            if not os.path.exists(f): continue
            if os.path.basename(os.path.dirname(f)) in GUIDES_RETIRES:
                w(f, stub(home[l])); continue
            t = open(f, encoding='utf-8').read()
            if 'location.replace' in t[:600]: continue
            t = sans_dyn(t)
            enc = ('<aside class="qpa"><img src="%s/app/icon.png" alt="" width="56" height="56"><div><b>%s</b><span>%s</span></div>%s</aside>'
                   % (P, T[l]['enc_t'], T[l]['enc_d'], bouton(l, 'site-guide')))
            t = re.sub(r'<footer>.*?</footer>', pied(l, P), t, flags=re.S)
            t = re.sub(r'<span class="top-d">.*?</span>', '', t, flags=re.S)
            t = t.replace('</style>', ENC_CSS + '</style>', 1) if '</style>' in t else t.replace('</head>', '<style>%s</style></head>' % ENC_CSS, 1)
            if '<nav class="sommaire"' in t:
                t = t.replace('<nav class="sommaire"', enc + '<nav class="sommaire"', 1)
            else:
                t = re.sub(r'(</h1>(?:\s*<p class="lead">.*?</p>)?)', lambda m: m.group(1) + enc, t, count=1, flags=re.S)
            if not t.count('class="qpa"'):
                t = t.replace('</main>', enc + '</main>', 1)
            w(f, t)
            if os.path.basename(os.path.dirname(f)) != 'guides':
                m = re.search(r'<h1>(.*?)</h1>', t, re.S)
                if m: guides[l].append((os.path.basename(os.path.dirname(f)), re.sub('<[^>]+>', '', m.group(1))))
    import legal_mini; legal_mini.ecrire(out, P, HOST, legal_mini.QR)
    w(os.path.join(out, 'index.html'), accueil('fr', P, HOST, guides['fr']))
    w(os.path.join(out, 'en', 'index.html'), accueil('en', P, HOST, guides['en']))
    # 4) plus d'appli web installable ; sitemap et llms.txt de l'appli
    for f in ('site.webmanifest', 'sw.js'):
        p = os.path.join(out, f)
        if os.path.exists(p): os.remove(p)
    urls = [home['fr'], home['en'], home['fr'] + 'guides/', home['en'] + 'guides/'] + \
           [home['fr'] + 'guides/%s/' % s for s, _ in guides['fr']] + [home['en'] + 'guides/%s/' % s for s, _ in guides['en']]
    w(os.path.join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
      + ''.join('<url><loc>%s</loc></url>' % u for u in urls) + '</urlset>')
    w(os.path.join(out, 'llms.txt'), '# QR Code Panda\n\n> QR Code Panda est une appli gratuite pour iPhone et iPad (français et anglais) : créer des QR codes '
      '(lien, Wi-Fi, contact, e-mail, SMS, téléphone, réseaux sociaux) avec ses couleurs et son logo, et scanner des QR codes. Sans compte.\n\n'
      '## Liens\n- [QR Code Panda](%s)\n- [English](%s)\n- [App Store](%s)\n\n## Guides\n%s\n'
      % (home['fr'], home['en'], STORE, '\n'.join('- [%s](%sguides/%s/)' % (n, home['fr'], s) for s, n in guides['fr'])))
