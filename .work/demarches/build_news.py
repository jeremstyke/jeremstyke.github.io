"""5 déc 2026 : plan du site Google News (actus des 2 derniers jours) et flux RSS des actus.
Lancé par new_actu.py après chaque actu, et chaque jour par la tâche de publication."""
import json, re, html, os, datetime
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'site'); B = 'https://pdfdemarches.fr'
A = json.load(open(os.path.join(S, 'actus/actus.json')))
def info(slug):
    s = open(os.path.join(S, 'actus', slug, 'index.html')).read()
    h1 = re.sub(r'<[^>]+>', '', re.search(r'<h1>(.*?)</h1>', s, re.S).group(1))
    desc = re.search(r'<meta name="description" content="([^"]*)"', s)
    return html.unescape(h1), html.unescape(desc.group(1)) if desc else ''
today = datetime.date.today()
x = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">']
for a in A:
    if (today - datetime.date.fromisoformat(a['date'])).days > 2: continue
    t, _ = info(a['slug'])
    x.append(f'<url><loc>{B}/actus/{a["slug"]}/</loc><news:news><news:publication><news:name>PDF Démarches</news:name><news:language>fr</news:language></news:publication><news:publication_date>{a["date"]}</news:publication_date><news:title>{html.escape(t)}</news:title></news:news></url>')
x.append('</urlset>')
open(os.path.join(S, 'sitemap-news.xml'), 'w').write('\n'.join(x) + '\n')
def rfc(d): return datetime.datetime.fromisoformat(d + 'T08:00:00+01:00').strftime('%a, %d %b %Y %H:%M:%S +0100')
r = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel>',
     '<title>Actus des démarches - PDF Démarches</title>', f'<link>{B}/actus/</link>', f'<atom:link href="{B}/actus/feed.xml" rel="self" type="application/rss+xml"/>',
     '<description>Les nouveautés des démarches administratives : CAF, France Travail, impôts, retraite, handicap. Chaque actu cite ses sources officielles.</description>',
     '<language>fr-FR</language>', f'<image><url>{B}/og/actus.png</url><title>Actus des démarches - PDF Démarches</title><link>{B}/actus/</link></image>']
for a in A[:30]:
    t, d = info(a['slug']); u = f'{B}/actus/{a["slug"]}/'
    r.append(f'<item><title>{html.escape(t)}</title><link>{u}</link><guid isPermaLink="true">{u}</guid><pubDate>{rfc(a["date"])}</pubDate><category>{html.escape(a.get("cat",""))}</category><description>{html.escape(d)}</description><media:content url="{B}/og/actus-{a["slug"]}.png" medium="image" width="1200" height="630"/></item>')
r.append('</channel></rss>')
open(os.path.join(S, 'actus/feed.xml'), 'w').write('\n'.join(r) + '\n')
print('news', len(x) - 3, 'rss', min(len(A), 30))
