# Gabarit des pages anglaises de PDF Démarches (pdfdemarches.fr/en/), 3 déc 2026.
import json, html
S = '/home/claude/jeremstyke.github.io/.work/demarches/site/'
B = 'https://pdfdemarches.fr'
LOGO = open('/home/claude/scratch/en/logo.svg').read()
CPT = open('/home/claude/scratch/en/cpt.svg').read()
V = {'css': '20261203b', 'consent': '20261203r', 'en': '1'}
ADS = '<script>(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1</script><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8638687738606649" crossorigin="anonymous"></script>'

NAV = [('/en/my-file/', 'My file'), ('/en/understand-a-letter/', 'Understand a letter'), ('/en/prepare-my-file/', 'Prepare my file'),
       ('/en/send-documents/', 'Send documents'), ('/en/', 'PDF tools'), ('/en/scan-a-document/', 'Scan')]

def head(path, title, desc, fr, og, ld, extra_head=''):
    url = B + path
    e = html.escape
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{url}">
<link rel="alternate" hreflang="fr" href="{B}{fr}">
<link rel="alternate" hreflang="x-default" href="{B}{fr}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PDF Démarches">
<meta property="og:locale" content="en_GB">
<meta property="og:locale:alternate" content="fr_FR">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{B}/og/{og}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{B}/og/{og}.png">
<meta name="theme-color" content="#1f4fd1">
<link rel="icon" href="/assets/favicon.ico" sizes="32x32"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/assets/style.css?v={V['css']}">
<script src="/assets/consent.js?v={V['consent']}" defer></script><script defer src="/assets/track.js?v=4"></script>{ADS}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{extra_head}</head>
<body>
<header class="top"><div class="wrap">
<a class="logo" href="/en/">{LOGO}<span>PDF Démarches<small>French paperwork, made simple</small></span></a>
<nav class="main" aria-label="Menu">{''.join(f'<a href="{h}"' + (' aria-current="page"' if h == path else '') + f'>{t}</a>' for h, t in NAV)}<a class="lang" href="{fr}" hreflang="fr" lang="fr">🇫🇷 Français</a></nav><a class="hd-cpt" href="/compte/" aria-label="My account">{CPT}<span>My account</span></a>
</div></header>
'''

def foot(fr, scripts):
    sc = ''.join(f'<script src="{s}" defer></script>' for s in scripts)
    return f'''<footer><div class="wrap">
<div class="cols"><div><b>Your procedures</b><a href="/en/my-file/">My file: deadlines and reminders</a><a href="/en/my-file/#guides">Guided files</a><a href="/en/understand-a-letter/">Understand a French letter</a><a href="/en/prepare-my-file/">Prepare my file</a><a href="/en/send-documents/">Send documents securely</a></div><div><b>Tools</b><a href="/en/">Reduce a PDF</a><a href="/en/">Photos to PDF</a><a href="/en/">Merge PDFs</a><a href="/en/compress-photo/">Compress a photo</a><a href="/en/heic-to-jpg/">HEIC to JPG</a><a href="/en/scan-a-document/">Scan a document</a></div><div><b>In French</b><a href="/" hreflang="fr">Site en français</a><a href="/guides/" hreflang="fr">Guides</a><a href="/modeles/" hreflang="fr">Letter templates</a><a href="/calculateurs/" hreflang="fr">Calculators</a><a href="/creer-un-cv/" hreflang="fr">CV builder</a></div><div><b>The site</b><a href="/a-propos/" hreflang="fr">About (French)</a><a href="/mentions-legales/" hreflang="fr">Legal notice (French)</a><a href="/confidentialite/" hreflang="fr">Privacy (French)</a><a href="#" onclick="if(window.cvlCookies)cvlCookies();return false">Cookies</a><a href="mailto:contact@pdfdemarches.fr" rel="noopener">Contact</a></div></div>
<p class="disclaimer">PDF Démarches is an independent website. It is not affiliated with or endorsed by the CAF, ANTS, France Travail, the Assurance Maladie, the Assurance retraite, the tax office (DGFiP) or any other French administration. Your procedures are always completed on the official websites. Size limits are taken from the official websites and can change: the limit shown when you upload always applies. Your files are processed on your device: without an account they are never sent to our servers; with the optional account, only an encrypted copy that we cannot read is saved.</p>
</div></footer>
{sc}
</body>
</html>
'''

def page(path, fr, title, desc, main, og='accueil', ld=None, scripts=(), extra_head=''):
    ld = ld or {"@context": "https://schema.org", "@type": "WebPage", "name": title, "url": B + path, "inLanguage": "en", "description": desc}
    out = head(path, title, desc, fr, og, ld, extra_head) + main + foot(fr, scripts)
    assert '—' not in out and '–' not in out, path
    import os
    os.makedirs(S + path.strip('/'), exist_ok=True)
    open(S + path.strip('/') + '/index.html', 'w').write(out)
    return len(out)

def faq_ld(items):
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}

def faq_html(items):
    return '<h2>Frequently asked questions</h2>' + ''.join(f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in items)
