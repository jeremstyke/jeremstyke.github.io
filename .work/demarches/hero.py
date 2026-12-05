"""5 déc 2026 (Jeremy) : l'image de partage s'affiche aussi en haut des articles (guides et actus), sous l'introduction."""
import re, html, glob, os, sys
B = 'https://pdfdemarches.fr'
CSS = '<style>.art-img{margin:14px 0 22px}.art-img img{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 2px 12px rgba(16,32,74,.12)}</style>'

def add_hero(path):
    s = open(path).read()
    if 'class="art-img"' in s: return False
    m = re.search(r'<meta property="og:image" content="' + re.escape(B) + r'(/og/[^"]+\.png)"', s)
    if not m: return False
    rel = m.group(1)
    if not os.path.exists(os.path.join(os.path.dirname(__file__), 'site', rel.lstrip('/'))): return False
    alt = re.search(r'<meta property="og:image:alt" content="([^"]*)"', s) or re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    alt = re.sub(r'<[^>]+>', '', alt.group(1)) if alt else ''
    fig = f'{CSS}<figure class="art-img"><img src="{rel}" width="1200" height="630" alt="{html.escape(html.unescape(alt))}" fetchpriority="high" decoding="async"></figure>'
    lead = re.search(r'<p class="lead">.*?</p>', s, re.S)
    if lead: s = s[:lead.end()] + '\n' + fig + s[lead.end():]
    else:
        h = re.search(r'</h1>', s)
        if not h: return False
        s = s[:h.end()] + '\n' + fig + s[h.end():]
    open(path, 'w').write(s); return True

if __name__ == '__main__':
    base = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site')
    files = sys.argv[1:] or [f for f in glob.glob(base + '/guides/*/index.html') + glob.glob(base + '/actus/*/index.html')]
    print(sum(add_hero(f) for f in files), 'articles')
