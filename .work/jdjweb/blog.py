# -*- coding: utf-8 -*-
# 28 déc 2026 (Jeremy) : le blog de JDJWeb (business, sites web, applis iPhone), en français (/blog/) et en anglais (/en/blog/).
# Un article = un fichier .work/jdjweb/blog/articles/<id>.py qui définit FR et EN (dict : slug, title, desc, h1, cat, date,
# lede, retenir (liste), body (HTML), faq (liste de couples), sources (liste de couples titre, url), related (ids)).
# Image de partage : .work/jdjweb/blog/og/<id>-fr.jpg et -en.jpg (faites avec blog/og_make.py).
# Appelé par app.py : blog.build(dest, HOST). Écrit aussi blog/sitemap.xml et en/blog/sitemap.xml (repris par le sitemap global).
import os, re, html, glob, json, shutil, importlib.util

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.join(ICI, 'blog')
E = lambda s: html.escape(s, quote=True)
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
CATS = {'apps': ('Applis iPhone', 'iPhone apps', '#2F5BEA'), 'web': ('Sites web', 'Websites', '#1F8A4C'),
        'business': ('Business', 'Business', '#C2412D'), 'seo': ('Référencement', 'SEO', '#8A4FD6')}


def articles():
    out = []
    for f in sorted(glob.glob(os.path.join(DOS, 'articles', '*.py'))):
        spec = importlib.util.spec_from_file_location('a_' + os.path.basename(f)[:-3], f)
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        aid = os.path.basename(f)[:-3]
        out.append({'id': aid, 'fr': m.FR, 'en': m.EN})
    return sorted(out, key=lambda a: a['fr']['date'], reverse=True)


def date_txt(d, en):
    a, m, j = d.split('-')
    return ('%s %d, %s' % (MONTHS[int(m) - 1], int(j), a)) if en else ('%d %s %s' % (int(j), MOIS[int(m) - 1], a))


def mots(h): return len(re.sub(r'<[^>]+>', ' ', h).split())


def toc(body):
    items = []
    def rep(m):
        t = re.sub(r'<[^>]+>', '', m.group(2))
        sid = re.sub(r'[^a-z0-9]+', '-', t.lower().translate(str.maketrans('àâäéèêëîïôöùûüç', 'aaaeeeeiioouuuc'))).strip('-')[:60]
        items.append((sid, t))
        return '<h2 id="%s"%s>%s</h2>' % (sid, m.group(1), m.group(2))
    body = re.sub(r'<h2([^>]*)>(.*?)</h2>', rep, body)
    return body, items


CSS = '''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:ital,wght@0,400;0,500;0,700;1,400&display=swap" rel="stylesheet">
<style>
:root{--bg:#F6F5F2;--ink:#14161B;--mu:#5D6270;--card:#fff;--line:#E5E2DA;--b:#2F5BEA;--soft:#EEF2FF}
@media (prefers-color-scheme:dark){:root{--bg:#121318;--ink:#EEF0F4;--mu:#A3A8B4;--card:#1B1D24;--line:#2A2D36;--soft:#1C2340}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.7 Figtree,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--b)}h1,h2,h3{font-family:'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.02em;line-height:1.15}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}
.nav{display:flex;justify-content:space-between;align-items:center;padding:18px 0}
.brand{display:flex;align-items:center;gap:10px;font:800 20px/1 'Bricolage Grotesque',system-ui,sans-serif;color:var(--ink);text-decoration:none}
.brand b{position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:var(--b);color:#fff;font-size:19px}
.brand b i{position:absolute;right:5px;bottom:5px;width:6px;height:6px;border-radius:50%;background:#FFC93C}
.nav nav{display:flex;gap:8px}.nav nav a{font-size:15px;color:var(--mu);text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:6px 12px}.nav nav a:hover{color:var(--ink)}.nav nav a{white-space:nowrap}
@media (max-width:520px){.nav nav{gap:6px}.nav nav a{font-size:13.5px;padding:5px 10px}.brand{font-size:18px}}
body{overflow-x:hidden}
.prog{position:fixed;top:0;left:0;height:3px;width:0;background:linear-gradient(90deg,#2F5BEA,#FFC93C);z-index:50}
.hero{padding:28px 0 18px;max-width:820px}
.chip{display:inline-block;font:700 13px/1 Figtree,sans-serif;letter-spacing:.02em;color:#fff;background:var(--c);border-radius:999px;padding:7px 12px}
.hero h1{font-size:clamp(34px,5.4vw,58px);margin:16px 0 14px}
.lede{font-size:21px;line-height:1.55;color:var(--mu);margin:0 0 16px}
.meta{font-size:14.5px;color:var(--mu)}
.cover{display:block;width:100%;height:auto;max-width:1100px;aspect-ratio:1200/630;object-fit:cover;border-radius:24px;margin:10px 0 34px;box-shadow:0 20px 50px rgba(20,22,27,.14)}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:48px;align-items:start}
.toc{position:sticky;top:20px;font-size:14.5px;border-left:2px solid var(--line);padding-left:16px}
.toc b{display:block;font-size:12.5px;color:var(--mu);margin-bottom:8px}.toc a{display:block;color:var(--mu);text-decoration:none;padding:4px 0;line-height:1.35}.toc a.on,.toc a:hover{color:var(--ink)}
article{max-width:720px}
article h2{font-size:clamp(26px,3.2vw,32px);margin:46px 0 12px;scroll-margin-top:20px}
article h3{font-size:21px;margin:30px 0 8px}
article p,article li{margin:0 0 16px}article ul,article ol{padding-left:22px}
article strong{font-weight:700}
.retenir{background:var(--soft);border-radius:20px;padding:20px 22px 8px;margin:0 0 30px}
.retenir h2{font-size:19px;margin:0 0 10px}.retenir li{margin-bottom:8px}
.astuce,.attention{border-radius:16px;padding:16px 18px;margin:24px 0;font-size:17px}
.astuce{background:color-mix(in srgb,#1F8A4C 10%,var(--card));border:1px solid color-mix(in srgb,#1F8A4C 30%,transparent)}
.attention{background:color-mix(in srgb,#E8A53A 14%,var(--card));border:1px solid color-mix(in srgb,#E8A53A 40%,transparent)}
.astuce p:last-child,.attention p:last-child{margin:0}
.etapes{counter-reset:e;list-style:none;padding:0}.etapes>li{counter-increment:e;position:relative;padding-left:48px;margin-bottom:20px}
.etapes>li:before{content:counter(e);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:10px;background:var(--b);color:#fff;font:800 16px/32px 'Bricolage Grotesque',sans-serif;text-align:center}
table{width:100%;border-collapse:collapse;margin:22px 0;font-size:16px;background:var(--card);border-radius:14px;overflow:hidden;border:1px solid var(--line)}
th,td{padding:11px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:color-mix(in srgb,var(--line) 50%,var(--card));font-size:14px}
tr:last-child td{border-bottom:0}.tw{overflow-x:auto}
code{font:15px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;background:color-mix(in srgb,var(--line) 60%,transparent);padding:2px 6px;border-radius:6px}
pre{background:#14161B;color:#E8EAF0;border-radius:14px;padding:16px 18px;overflow-x:auto;margin:20px 0}pre code{background:none;padding:0;color:inherit}
.faq details{border-top:1px solid var(--line);padding:4px 0}.faq details:last-child{border-bottom:1px solid var(--line)}
.faq summary{cursor:pointer;font-weight:700;padding:12px 0;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq summary:after{content:" +";color:var(--b)}
.sources{font-size:15px;color:var(--mu)}.sources a{color:var(--mu)}
.rel{margin:50px 0 20px}.rel h2{font-size:26px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.card{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;text-decoration:none;color:var(--ink);transition:transform .3s,box-shadow .3s}
.card:hover{transform:translateY(-4px);box-shadow:0 16px 36px rgba(20,22,27,.12)}
.card img{width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;display:block}.card span{padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px}
.card b{font:800 19px/1.25 'Bricolage Grotesque',sans-serif}.card em{font-style:normal;font-size:14px;color:var(--mu)}
.card .chip{align-self:flex-start;font-size:11.5px;padding:5px 9px}
.alt{font-size:14.5px;color:var(--mu);margin:8px 0 0}
footer{border-top:1px solid var(--line);color:var(--mu);font-size:14px;padding:24px 0 44px;margin-top:40px;display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between}footer a{color:var(--mu)}
.bhero{padding:30px 0 10px}.bhero h1{font-size:clamp(38px,6vw,64px);margin:0 0 10px}.bhero p{font-size:20px;color:var(--mu);max-width:640px;margin:0 0 26px}
.une{display:grid;grid-template-columns:1.2fr 1fr;gap:26px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:26px;overflow:hidden;text-decoration:none;color:var(--ink);margin-bottom:26px}
.une img{width:100%;height:100%;object-fit:cover;aspect-ratio:1200/630;display:block}.une div{padding:22px 26px 22px 0}.une h2{font-size:clamp(24px,3vw,34px);margin:12px 0 10px}.une p{color:var(--mu);margin:0 0 12px}
@media (max-width:900px){.grid{grid-template-columns:minmax(0,1fr)}.toc{display:none}.une{grid-template-columns:1fr}.une div{padding:0 20px 22px}}
@media (prefers-reduced-motion:no-preference){.hero,.cover,.bhero{animation:up .7s cubic-bezier(.2,.8,.2,1) both}.cover{animation-delay:.12s}@keyframes up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}}
</style>'''

JS = '''<script>(function(){var p=document.querySelector('.prog');if(p){var f=function(){var a=document.querySelector('article');if(!a)return;var r=a.getBoundingClientRect(),h=a.offsetHeight-innerHeight;p.style.width=Math.max(0,Math.min(100,(-r.top)/Math.max(1,h)*100))+'%'};addEventListener('scroll',f,{passive:true});f()}
var L=[].slice.call(document.querySelectorAll('.toc a'));if(L.length&&'IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){L.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id)})}})},{rootMargin:'0px 0px -70% 0px'});L.forEach(function(a){var t=document.getElementById(a.getAttribute('href').slice(1));if(t)io.observe(t)})}})();</script>'''


def head(title, desc, url, alt_url, lang, og, extra=''):
    o = 'en' if lang == 'fr' else 'fr'
    return ('<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="%s">'
            '<link rel="alternate" hreflang="%s" href="%s"><link rel="alternate" hreflang="%s" href="%s">'
            '<meta property="og:type" content="article"><meta property="og:title" content="%s"><meta property="og:description" content="%s">'
            '<meta property="og:url" content="%s"><meta property="og:image" content="%s"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            '<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#2F5BEA">'
            '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png">%s%s</head><body>') % (
        lang, E(title), E(desc), url, lang, url, o, alt_url, E(title), E(desc), url, og, CSS, extra)


def nav(en, host, alt_url):
    b = host + ('/en/blog/' if en else '/blog/')
    return ('<div class="prog"></div><div class="wrap"><header class="nav"><a class="brand" href="%s"><b>J<i></i></b>JDJWeb</a>'
            '<nav><a href="%s">%s</a><a href="%s">%s</a><a href="%s" hreflang="%s">%s</a></nav></header>') % (
        host + ('/en/' if en else '/'), b, 'Blog', host + ('/en/#applis' if en else '/#applis'), 'Apps' if en else 'Applis',
        alt_url, 'fr' if en else 'en', '🇫🇷 Français' if en else '🇬🇧 English')


def foot(en, host):
    return ('<footer><span>%s</span><span><a href="%s">%s</a> · <a href="https://jeremstyke.github.io/apps/legal/">%s</a></span></footer></div>' % (
        'JDJWeb, independent apps and websites made in France.' if en else 'JDJWeb, applis et sites indépendants faits en France.',
        host + ('/en/blog/' if en else '/blog/'), 'All articles' if en else 'Tous les articles', 'Legal notice' if en else 'Mentions légales')) + JS + '</body></html>'


def card(a, lg, host):
    x = a[lg]; en = lg == 'en'
    c = CATS.get(x['cat'], ('', '', '#2F5BEA'))
    return ('<a class="card" href="%s"><img src="%s" alt="" loading="lazy" width="600" height="315"><span><i class="chip" style="--c:%s;font-style:normal">%s</i>'
            '<b>%s</b><em>%s · %d min</em></span></a>') % (
        url_of(a, lg, host), host + '/blog/og/%s-%s.jpg' % (a['id'], lg), c[2], c[1] if en else c[0], E(x['h1']),
        date_txt(x['date'], en), max(3, round(mots(x['body']) / 220)))


def url_of(a, lg, host): return host + ('/en/blog/' if lg == 'en' else '/blog/') + a[lg]['slug'] + '/'


def page_article(a, lg, tous, host):
    x = a[lg]; en = lg == 'en'; o = 'fr' if en else 'en'
    url, alt = url_of(a, lg, host), url_of(a, o, host)
    og = host + '/blog/og/%s-%s.jpg' % (a['id'], lg)
    c = CATS.get(x['cat'], ('', '', '#2F5BEA'))
    body, items = toc(x['body'])
    n = mots(x['body'])
    ld = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": x['h1'], "description": x['desc'], "inLanguage": lg,
           "datePublished": x['date'], "dateModified": x.get('maj', x['date']), "image": og, "mainEntityOfPage": url, "wordCount": n,
           "author": {"@type": "Organization", "name": "JDJWeb", "url": host + '/'}, "publisher": {"@type": "Organization", "name": "JDJWeb", "logo": {"@type": "ImageObject", "url": host + '/icon-512.png'}}}]
    if x.get('faq'):
        ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', r)}} for q, r in x['faq']]})
    ld.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "JDJWeb", "item": host + ('/en/' if en else '/')},
        {"@type": "ListItem", "position": 2, "name": "Blog", "item": host + ('/en/blog/' if en else '/blog/')},
        {"@type": "ListItem", "position": 3, "name": x['h1'], "item": url}]})
    h = head(x['title'], x['desc'], url, alt, lg, og, '<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False))
    h += nav(en, host, alt)
    h += ('<div class="hero"><span class="chip" style="--c:%s">%s</span><h1>%s</h1><p class="lede">%s</p>'
          '<p class="meta">%s · %d %s · JDJWeb</p></div>') % (c[2], c[1] if en else c[0], E(x['h1']), x['lede'], date_txt(x['date'], en),
                                                          max(3, round(n / 220)), 'min read' if en else 'min de lecture')
    h += '<img class="cover" src="%s" alt="%s" width="1200" height="630">' % (og, E(x['h1']))
    tc = ''.join('<a href="#%s">%s</a>' % (i, E(t)) for i, t in items)
    h += '<div class="grid"><article>'
    if x.get('retenir'):
        h += '<div class="retenir"><h2>%s</h2><ul>%s</ul></div>' % ('Key takeaways' if en else 'À retenir', ''.join('<li>%s</li>' % r for r in x['retenir']))
    h += body
    if x.get('faq'):
        h += '<h2 id="faq">%s</h2><div class="faq">%s</div>' % ('FAQ' if en else 'Questions fréquentes', ''.join('<details><summary>%s</summary><p>%s</p></details>' % (E(q), r) for q, r in x['faq']))
    if x.get('sources'):
        h += '<h2 id="sources">Sources</h2><ul class="sources">%s</ul>' % ''.join('<li><a href="%s" rel="noopener" target="_blank">%s</a></li>' % (u, E(t)) for t, u in x['sources'])
    h += '<p class="alt">%s <a href="%s" hreflang="%s">%s</a></p>' % ('Cet article existe aussi' if not en else 'This article is also available', alt, o, 'en anglais 🇬🇧' if not en else 'in French 🇫🇷')
    h += '</article><aside class="toc"><b>%s</b>%s</aside></div>' % ('In this article' if en else 'Dans cet article', tc + ('<a href="#faq">%s</a>' % ('FAQ' if en else 'Questions fréquentes') if x.get('faq') else ''))
    rel = [b for b in tous if b['id'] != a['id']][:3]
    if rel:
        h += '<section class="rel"><h2>%s</h2><div class="cards">%s</div></section>' % ('Keep reading' if en else 'À lire aussi', ''.join(card(b, lg, host) for b in rel))
    return h + foot(en, host)


def page_index(tous, lg, host):
    en = lg == 'en'
    url = host + ('/en/blog/' if en else '/blog/'); alt = host + ('/blog/' if en else '/en/blog/')
    t = 'JDJWeb blog: websites, iPhone apps and indie business' if en else 'Blog JDJWeb : sites web, applis iPhone et business en solo'
    d = ('Practical, detailed guides on building websites, publishing iPhone apps and running an independent online business.' if en else
         'Des guides concrets et détaillés pour créer des sites, publier des applis iPhone et faire tourner un business en ligne indépendant.')
    h = head(t, d, url, alt, lg, host + '/og2-%s.jpg' % lg).replace('content="article"', 'content="website"', 1) + nav(en, host, alt)
    h += '<div class="bhero"><h1>%s</h1><p>%s</p></div>' % ('The blog' if en else 'Le blog', d)
    if tous:
        a = tous[0]; x = a[lg]; c = CATS.get(x['cat'], ('', '', '#2F5BEA'))
        h += ('<a class="une" href="%s"><img src="%s" alt="" width="1200" height="630"><div><span class="chip" style="--c:%s">%s</span><h2>%s</h2><p>%s</p><p class="meta">%s</p></div></a>') % (
            url_of(a, lg, host), host + '/blog/og/%s-%s.jpg' % (a['id'], lg), c[2], c[1] if en else c[0], E(x['h1']), E(x['desc']), date_txt(x['date'], en))
        h += '<div class="cards">%s</div>' % ''.join(card(b, lg, host) for b in tous[1:])
    return h + foot(en, host)


def build(dest, host):
    tous = articles()
    os.makedirs(os.path.join(dest, 'blog', 'og'), exist_ok=True)
    for f in glob.glob(os.path.join(DOS, 'og', '*.jpg')):
        shutil.copy(f, os.path.join(dest, 'blog', 'og', os.path.basename(f)))
    for lg in ('fr', 'en'):
        base = os.path.join(dest, 'en', 'blog') if lg == 'en' else os.path.join(dest, 'blog')
        os.makedirs(base, exist_ok=True)
        open(os.path.join(base, 'index.html'), 'w', encoding='utf-8').write(page_index(tous, lg, host))
        urls = [(host + ('/en/blog/' if lg == 'en' else '/blog/'), tous[0][lg]['date'] if tous else '2026-12-28')]
        for a in tous:
            d = os.path.join(base, a[lg]['slug']); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page_article(a, lg, tous, host))
            urls.append((url_of(a, lg, host), a[lg].get('maj', a[lg]['date'])))
        open(os.path.join(base, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            ''.join('<url><loc>%s</loc><lastmod>%s</lastmod></url>\n' % u for u in urls) + '</urlset>\n')
    print('blog :', len(tous), 'articles x 2 langues')
    return tous


def bloc_accueil(tous, en, host):
    # bloc « Le blog » sur l'accueil de jdjweb.app, avant « Derniers articles » (demande de Jeremy du 28 déc 2026)
    if not tous: return ''
    lg = 'en' if en else 'fr'
    return ('<!--jdj-blog--><section class="sec arts" id="blog"><h2>%s</h2><p class="s">%s <a href="%s">%s</a></p><div class="arl">%s</div></section><!--/jdj-blog-->') % (
        'From the blog' if en else 'Le blog JDJWeb',
        'Guides on websites, iPhone apps and indie business.' if en else 'Nos guides sur les sites web, les applis iPhone et le business en solo.',
        host + ('/en/blog/' if en else '/blog/'), 'All articles' if en else 'Tous les articles',
        ''.join(('<a class="art" style="--c:%s" href="%s"><img class="ai" src="%s" alt="" loading="lazy" width="600" height="315"><span class="ab">'
                 '<span class="as">%s</span><span class="at">%s</span><time datetime="%s">%s</time></span></a>') % (
            CATS.get(a[lg]['cat'], ('', '', '#2F5BEA'))[2], url_of(a, lg, host), host + '/blog/og/%s-%s.jpg' % (a['id'], lg),
            CATS.get(a[lg]['cat'], ('', '', ''))[1 if en else 0], E(a[lg]['h1']), a[lg]['date'], date_txt(a[lg]['date'], en)) for a in tous[:3]))
