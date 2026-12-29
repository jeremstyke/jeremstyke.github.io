# -*- coding: utf-8 -*-
# 29 déc 2026 (Jeremy : « Jetmailbox modifie le site uniquement sur iOS ») : jdjweb.app/jetboxmail/ devient le mini-site de
# l'appli iPhone Jetbox Mail (comme Daily Blocks). Plus de boîte web, plus d'extension Chrome ni de bot Telegram mis en avant.
# Les guides restent (référencement) avec un encart vers l'appli. Appelé à la fin de jb.build(out).
# jetboxmail.com reste actif pour recevoir les mails des adresses @jetboxmail.com (l'appli s'en sert).
import os, re, glob, html, json

STORE_ID = '6850404964'
STORE = 'https://apps.apple.com/app/id' + STORE_ID
EN_LIGNE = False        # passer à True le jour où Apple valide Jetbox Mail
LEGAL = 'https://jeremstyke.github.io/apps/jetboxmail/'
GARDER = ('guides', 'contact-inbox', 'app')        # dossiers gardés tels quels (contact-inbox : boîte privée de Jeremy)

APPLE = ('<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.6zM14.1 5.6c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.8 1 .1 2.1-.5 2.7-1.3z"/></svg>')


def bouton(P, petit=False):
    c = 'store' + (' petit' if petit else '')
    if EN_LIGNE:
        return '<a class="%s" href="%s?src=jdjweb">%s<span><small>Download on the</small>App Store</span></a>' % (c, STORE, APPLE)
    return '<span class="%s bientot">%s<span><small>Coming soon on the</small>App Store</span></span>' % (c, APPLE)


CSS = """
:root{--navy:#16213b;--ink:#0f1830;--line:#2a3a63;--sky:#c9d2e6;--mist:#8f9bb8;--sun:#FFD23F;--paper:#f6f7fa}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 "Public Sans",system-ui,sans-serif}
a{color:#2852b8}a:focus-visible{outline:3px solid var(--sun);outline-offset:3px}
h1,h2,h3,.brand{font-family:"Familjen Grotesk",system-ui,sans-serif;line-height:1.1;letter-spacing:-.01em}
.hero{background:var(--navy);color:#fff;overflow:hidden;position:relative}
.hero:before{content:"";position:absolute;right:-180px;top:-200px;width:560px;height:560px;border-radius:50%;background:#1c2a4b}
.in{max-width:1080px;margin:0 auto;padding:0 22px;position:relative}
.top{display:flex;align-items:center;justify-content:space-between;padding:20px 0}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:700;font-size:20px}
.brand img{width:36px;height:36px;border-radius:9px}
.top nav a{color:var(--sky);text-decoration:none;font-weight:600;margin-left:18px;font-size:15px}
.grille{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center;padding:28px 0 0}
.trait{display:block;width:46px;height:6px;border-radius:3px;background:var(--sun);margin-bottom:22px}
h1{font-size:clamp(40px,5.6vw,64px);margin:0 0 18px;font-weight:700}
.lead{font-size:19px;color:var(--sky);max-width:30em;margin:0 0 28px}
.store{display:inline-flex;align-items:center;gap:12px;background:#fff;color:var(--ink);text-decoration:none;border-radius:14px;padding:12px 22px 12px 18px;font-family:"Familjen Grotesk",system-ui,sans-serif;font-weight:700;font-size:22px;line-height:1.05}
.store svg{width:30px;height:30px}.store small{display:block;font:600 12px "Public Sans",system-ui,sans-serif;color:#4a5672}
.store.bientot{background:transparent;color:#fff;border:2px solid var(--line)}.store.bientot small{color:var(--mist)}
.store.petit{font-size:18px;padding:9px 18px 9px 14px}.store.petit svg{width:24px;height:24px}
.note{font-size:14px;color:var(--mist);margin:14px 0 0}
.tel{justify-self:center;width:min(330px,80vw);border-radius:38px 38px 0 0;overflow:hidden;border:7px solid #2a3a63;border-bottom:0;box-shadow:0 30px 60px rgba(0,0,0,.35);margin-top:10px}
.tel img{display:block;width:100%;height:auto}
main .in{padding-top:64px;padding-bottom:20px}
.points{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin:0 0 70px}
.point{background:#fff;border:1px solid #dde2ec;border-radius:18px;padding:22px}
.point h3{font-size:21px;margin:0 0 8px}.point p{margin:0;color:#4a5672;font-size:16px}
.duo{display:grid;grid-template-columns:.8fr 1.2fr;gap:48px;align-items:center;margin:0 0 70px}
.duo.inv{grid-template-columns:1.2fr .8fr}.duo.inv .ecran{order:2}
.ecran{justify-self:center;width:min(290px,70vw);border-radius:30px;overflow:hidden;border:6px solid var(--navy);box-shadow:0 18px 40px rgba(22,33,59,.22)}
.ecran img{display:block;width:100%;height:auto}
h2{font-size:clamp(28px,3.4vw,40px);margin:0 0 14px}
.duo p{color:#4a5672;margin:0 0 12px}
.faq{max-width:760px;margin:0 auto 60px}
.faq details{background:#fff;border:1px solid #dde2ec;border-radius:14px;padding:16px 20px;margin:0 0 10px}
.faq summary{cursor:pointer;font-weight:700;font-family:"Familjen Grotesk",system-ui,sans-serif;font-size:19px}
.faq details p{margin:10px 0 0;color:#4a5672}
.fin{background:var(--navy);color:#fff;border-radius:24px;padding:40px 28px;text-align:center;margin:0 0 60px}
.fin h2{color:#fff}.fin p{color:var(--sky);margin:0 0 24px}
.guides{list-style:none;padding:0;margin:0 0 60px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px 28px}
.guides a{font-weight:600;text-decoration:none}
footer{background:var(--navy);color:var(--mist);font-size:14px;padding:30px 0 40px}
footer nav{display:flex;flex-wrap:wrap;gap:8px 22px;margin:0 0 14px}footer a{color:var(--sky)}
.web{background:var(--ink);color:#fff;padding:56px 0}.web h2{color:#fff}.web p{color:var(--sky);margin:0 0 12px}.web .petitn{font-size:14px;color:var(--mist)}
.webg{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}
@media(max-width:820px){.webg{grid-template-columns:1fr}.grille,.duo,.duo.inv{grid-template-columns:1fr}.duo.inv .ecran{order:0}.points{grid-template-columns:1fr}.guides{grid-template-columns:1fr}
.top nav a:not(:last-child){display:none}.grille{text-align:left}}
@media(prefers-reduced-motion:no-preference){.tel{animation:monte .8s cubic-bezier(.2,.8,.2,1) both}@keyframes monte{from{transform:translateY(40px);opacity:0}}}
"""

FAQ = [
    ('Is Jetbox Mail free?', 'Yes. The app is free, with no account and no subscription. It shows a few ads so it can stay free.'),
    ('Do I need to sign up?', 'No. Open the app and your temporary address is ready. Your addresses are kept on your iPhone.'),
    ('Can I choose my own address?', 'Yes. Pick a name or create a random one, and keep several addresses side by side. A random address is more private: anyone who types the same name can read its inbox.'),
    ('What should I use it for?', 'Verification codes, confirmation links, free trials, Wi-Fi login pages and newsletters you do not want in your real inbox. Not for bank, work or government accounts.'),
    ('Is it on Android or on a computer?', 'The app is for iPhone and iPad. On a computer or an Android phone, use the free inbox on this page, right in your browser.'),
]


def head(P, titre, desc, url, robots=''):
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="%s">%s'
            '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">'
            '<meta property="og:type" content="website"><meta property="og:image" content="%s/app/inbox.jpg"><meta name="twitter:card" content="summary_large_image">'
            '<meta name="theme-color" content="#16213b"><link rel="icon" href="%s/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="%s/apple-touch-icon.png">'
            '%s<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            '<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;700&family=Public+Sans:wght@400;600;700&display=swap" rel="stylesheet">'
            ) % (html.escape(titre), html.escape(desc, True), url, robots, html.escape(titre, True), html.escape(desc, True), url,
                 url.rsplit('/jetboxmail',1)[0] + '/jetboxmail', P, P,
                 '<meta name="apple-itunes-app" content="app-id=%s">' % STORE_ID if EN_LIGNE else '')


def pied(P):
    return ('<footer><div class="in"><nav><a href="%s/">Jetbox Mail</a><a href="%s/guides/">Guides</a><a href="%sprivacy/">Privacy</a>'
            '<a href="%sterms/">Terms</a><a href="%ssupport/">Support</a><a href="mailto:contact@jetboxmail.com">Contact</a>'
            '<a href="https://jdjweb.app/">JDJWeb</a></nav><div>&copy; 2026 Jetbox Mail. Use for fraud, harassment or any illegal activity is forbidden.</div></div></footer>'
            ) % (P, P, LEGAL, LEGAL, LEGAL)


def css_boite():
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jetbox-src', 'index.html'), encoding='utf-8').read()
    st = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
    return ''.join(r.strip() for r in re.findall(r'[^{}]+\{[^{}]*\}', st) if '.ap' in r.split('{')[0])


def accueil(P, HOST, guides):
    url = HOST + P + '/'
    ld = [{"@context": "https://schema.org", "@type": "MobileApplication", "name": "Jetbox Mail", "operatingSystem": "iOS",
           "applicationCategory": "UtilitiesApplication", "url": url, "image": HOST + P + "/app/icon.png",
           "description": "A free temporary email address on your iPhone: receive verification codes and links without giving your real email.",
           "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
              {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in FAQ]}]
    if EN_LIGNE: ld[0]["downloadUrl"] = STORE
    t = head(P, 'Jetbox Mail: free temp email app for iPhone', 'Jetbox Mail is a free temporary email app for iPhone. Get a disposable address in one tap, copy verification codes, pick a name or keep several addresses. No sign-up.', url)
    t += ''.join('<script type="application/ld+json">%s</script>' % json.dumps(x, ensure_ascii=False) for x in ld)
    t += '<style>%s%s</style><script defer src="%s/t.js"></script></head><body>' % (CSS, css_boite(), P)
    t += ('<header class="hero"><div class="in"><div class="top"><a class="brand" href="%s/"><img src="%s/app/icon.png" alt="" width="36" height="36">Jetbox Mail</a>'
          '<nav><a href="#web">Use it online</a><a href="#how">How it works</a><a href="#faq">FAQ</a><a href="%s/guides/">Guides</a></nav></div>'
          '<div class="grille"><div><span class="trait"></span><h1>A free temp email on your iPhone</h1>'
          '<p class="lead">Get a disposable address in one tap, receive verification codes and links, and keep your real inbox free of spam. No sign-up, no account.</p>'
          '%s<p class="note">%s</p></div>'
          '<div class="tel"><img src="%s/app/inbox.jpg" alt="The Jetbox Mail inbox on iPhone, with a verification code ready to copy" width="660" height="1434" fetchpriority="high"></div></div></div></header>'
          ) % (P, P, P, bouton(P), 'Free for iPhone and iPad.' if EN_LIGNE else 'The app is being reviewed by Apple. It will be free for iPhone and iPad.', P)
    # 29 déc 2026 (Jeremy : « fait le mieux selon toi ») : une boîte web simple sous l'appli, pour Google et les ordinateurs
    t += ('<section class="web" id="web"><div class="in"><div class="webg"><div><h2>No iPhone at hand? Use it right here</h2>'
          '<p>Your temporary address is ready here, in your browser, with no sign-up. New emails show up within seconds and codes are highlighted so you can copy them in one tap.</p>'
          '<p class="petitn">A temp address is public: anyone who types the same name can read it. Never use it for your bank or anything personal. Emails are deleted after 10 days.</p></div>'
          '<div class="appw" id="app" aria-live="polite"></div></div></div></section>'
          '<script src="%s/inbox.js?v=20261229" defer></script>') % P
    t += '<main><div class="in">'
    t += '<div class="points" id="how">' + ''.join('<div class="point"><h3>%s</h3><p>%s</p></div>' % x for x in [
        ('One tap, one address', 'Open the app and your temporary address is ready to copy. Need another one? Tap New.'),
        ('Codes ready to copy', 'Verification codes are spotted in your messages and copied with a single tap.'),
        ('Your names, your addresses', 'Choose a name or keep several addresses side by side, all saved on your iPhone.')]) + '</div>'
    t += ('<section class="duo"><div class="ecran"><img src="%s/app/addresses.jpg" alt="Choosing a name and managing several addresses in Jetbox Mail" width="660" height="1434" loading="lazy"></div>'
          '<div><h2>Keep your real email for what matters</h2><p>Every sign-up is a chance for your email to end up on a marketing list or in a data leak. '
          'Give Jetbox Mail instead: the spam lands in an inbox you can drop at any time.</p>'
          '<p>Use it for free trials, download codes, Wi-Fi login pages and newsletters. Keep your real address for your bank, your work and your friends.</p></div></section>') % P
    t += ('<section class="duo inv"><div class="ecran"><img src="%s/app/message.jpg" alt="Reading a message in Jetbox Mail" width="660" height="1434" loading="lazy"></div>'
          '<div><h2>Read your messages right away</h2><p>New messages show up in the inbox as they arrive. Open one to read it, tap a link, or copy the code and go back to the site you were signing up on.</p>'
          '<p>A site refuses the address? Tell us from the app, and try another one.</p></div></section>') % P
    t += '<section class="faq" id="faq"><h2>Questions</h2>' + ''.join('<details><summary>%s</summary><p>%s</p></details>' % (html.escape(q), html.escape(r)) for q, r in FAQ) + '</section>'
    if guides:
        t += '<h2>Guides</h2><ul class="guides">' + ''.join('<li><a href="%s/guides/%s/">%s</a></li>' % (P, s, html.escape(n)) for s, n in guides) + '</ul>'
    t += '<section class="fin"><h2>Get Jetbox Mail</h2><p>A temporary email address, always in your pocket.</p>%s</section>' % bouton(P)
    t += '</div></main>' + pied(P) + '</body></html>'
    return t


ENCART = ('<aside class="jba"><img src="%(P)s/app/icon.png" alt="" width="56" height="56"><div><b>Jetbox Mail for iPhone</b>'
          '<span>A free temporary email in one tap, with codes ready to copy. No sign-up.</span></div>%(btn)s</aside>')
ENCART_CSS = ('.jba{display:flex;align-items:center;gap:16px;background:#16213b;color:#fff;border-radius:18px;padding:18px 20px;margin:34px 0 10px;flex-wrap:wrap}'
              '.jba img{border-radius:13px}.jba div{flex:1;min-width:200px}.jba b{display:block;font-size:19px}.jba span{color:#c9d2e6;font-size:15px}'
              '.jba .store{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#0f1830;text-decoration:none;border-radius:12px;padding:8px 16px 8px 12px;font-weight:700;font-size:17px;line-height:1.05}'
              '.jba .store svg{width:22px;height:22px}.jba .store small{display:block;font-size:11px;font-weight:600;color:#4a5672}'
              '.jba .store.bientot{background:transparent;color:#fff;border:2px solid #2a3a63}.jba .store.bientot small{color:#8f9bb8}'
              'header.top .nav .acct{display:none}footer nav{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 10px}')


def stub(url):
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Jetbox Mail</title><meta name="robots" content="noindex">'
            '<link rel="canonical" href="%s"><noscript><meta http-equiv="refresh" content="0; url=%s"></noscript>'
            '<script>location.replace(%r)</script></head><body><p><a href="%s">Jetbox Mail</a></p></body></html>') % (url, url, url, url)


def ios_only(out, P, HOST):
    w = lambda f, t: open(f, 'w', encoding='utf-8').write(t)
    home = HOST + P + '/'
    # 1) tout ce qui n'est pas gardé disparaît (boîte web, pubs, PWA, page annonceurs, page VPN...)
    for f in glob.glob(os.path.join(out, '*')):
        n = os.path.basename(f)
        if n in GARDER or n in ('t.js', 'inbox.js', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'logo.svg'):
            continue
        if os.path.isdir(f):
            for h in glob.glob(os.path.join(f, '**', '*'), recursive=True):
                if os.path.isfile(h): os.remove(h)
            for h in sorted(glob.glob(os.path.join(f, '**'), recursive=True), key=len, reverse=True):
                if os.path.isdir(h): os.rmdir(h)
            os.makedirs(f); w(os.path.join(f, 'index.html'), stub(home))
        elif n.endswith('.html'):
            dest = {'privacy.html': LEGAL + 'privacy/', 'legal.html': LEGAL + 'terms/'}.get(n, home)
            w(f, stub(dest))
        else:
            os.remove(f)
    w(os.path.join(out, 'sw.js'), "self.addEventListener('install',function(){self.skipWaiting()});"
      "self.addEventListener('activate',function(e){e.waitUntil(self.registration.unregister())});")
    # 2) guides : plus d'extension, de bot, de compte ni de Pro ; encart appli à la fin
    g = os.path.join(out, 'guides')
    # guides sur des fonctions qui n'existent plus (extension, compte, Pro, transfert) : renvoi vers l'accueil
    RETIRES = ('temp-mail-chrome-extension', 'temporary-email-with-password', 'temp-mail-forward')
    for r in RETIRES:
        if os.path.isdir(os.path.join(g, r)): w(os.path.join(g, r, 'index.html'), stub(home))
    btn = bouton(P, True).replace('class="store petit', 'class="store')
    guides = []
    for f in sorted(glob.glob(os.path.join(g, '*', 'index.html'))) + [os.path.join(g, 'index.html')]:
        t = open(f, encoding='utf-8').read()
        if 'location.replace' in t[:600]: continue
        t = re.sub(r'<footer>.*?</footer>', pied(P), t, flags=re.S)
        t = re.sub(r'<a class="acct"[^>]*>.*?</a>', '', t, flags=re.S)
        t = re.sub(r'<link rel="manifest"[^>]*>', '', t)
        t = re.sub(r'<meta name="(?:apple-)?mobile-web-app-[^>]*>', '', t)
        for r in RETIRES:
            t = re.sub(r'<li><a href="[^"]*/%s/"[^<]*</a>(?:[^<]*)</li>' % r, '', t)
            t = re.sub(r'<a href="[^"]*/%s/"[^>]*>(.*?)</a>' % r, r'\1', t, flags=re.S)
            t = re.sub(r',?\s*\{"@type": "BlogPosting", "headline": "[^"]*", "url": "[^"]*/%s/", "datePublished": "[^"]*"\}' % r, '', t)
            t = t.replace('"itemListElement": [, ', '"itemListElement": [').replace('[, {', '[{')
        t = re.sub(r'<a [^>]*(?:chromewebstore|t\.me/JetboxMailBot)[^>]*>.*?</a>', '', t, flags=re.S)
        t = t.replace('</style>', ENCART_CSS + '</style>', 1)
        if '</article>' in t:
            enc = ENCART % {'P': P, 'btn': btn}
            t, k = re.subn(r'<div class="cta">.*?</div>', lambda m: enc, t, count=1, flags=re.S)   # ancien encart « boîte sur l'accueil »
            if not k: t = t.replace('</article>', enc + '</article>', 1)
            m = re.search(r'<h1>(.*?)</h1>', t, re.S)
            if m: guides.append((os.path.basename(os.path.dirname(f)), re.sub('<[^>]+>', '', m.group(1))))
        else:   # page liste des guides : encart en haut, ancien encart retiré
            t = re.sub(r'<div class="cta">.*?</div>', '', t, flags=re.S)
            t = re.sub(r'(<main[^>]*>)', lambda m: m.group(1) + ENCART % {'P': P, 'btn': btn}, t, count=1)
        w(f, t)
    w(os.path.join(out, 'index.html'), accueil(P, HOST, guides))
    # 3) sitemap et llms.txt
    urls = [home, home + 'guides/'] + [home + 'guides/%s/' % s for s, _ in guides]
    w(os.path.join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
      + ''.join('<url><loc>%s</loc></url>' % u for u in urls) + '</urlset>')
    w(os.path.join(out, 'llms.txt'), '# Jetbox Mail\n\n> Jetbox Mail is a free temporary (disposable) email app for iPhone and iPad: a temp address in one tap, '
      'verification codes ready to copy, choose a name or keep several addresses. No sign-up.\n\n## Links\n- [Jetbox Mail](%s)\n%s\n\n## Guides\n%s\n'
      % (home, '- [App Store](%s)' % STORE if EN_LIGNE else '- App Store: coming soon', '\n'.join('- [%s](%sguides/%s/)' % (n, home, s) for s, n in guides)))
