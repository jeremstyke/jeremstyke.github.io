# Images de partage des articles du blog JDJWeb : python3 blog/og_make.py (depuis .work/jdjweb)
import asyncio, os, sys, html as H
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import blog
from playwright.async_api import async_playwright
OG = os.path.join(blog.DOS, 'og')
ICO = {'apps': '<svg width="110" height="150" viewBox="0 0 110 150"><rect x="6" y="6" width="98" height="138" rx="20" fill="none" stroke="#fff" stroke-width="10"/><rect x="38" y="118" width="34" height="8" rx="4" fill="#fff"/></svg>', 'web': '&lt;/&gt;', 'business': '&#8364;', 'seo': '&#8599;', 'actus': '<svg width="130" height="130" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1Z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg>'}
# 28 déc 2026 (Jeremy) : style clair et épuré (fond blanc, titre foncé, une touche de la couleur de la catégorie)
def page(a, lg):
    x = a[lg]; c = blog.CATS[x['cat']]; en = lg == 'en'; col = c[2]
    ico = ICO[x['cat']].replace('#fff', col).replace('stroke="#fff"', 'stroke="%s"' % col)
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(brico.ttf)}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;font-family:B;color:#14161B;position:relative;overflow:hidden;background:#FFFFFF}}
.bar{{position:absolute;left:0;top:0;bottom:0;width:14px;background:{col}}}
.tint{{position:absolute;right:-120px;top:-120px;width:560px;height:560px;border-radius:50%;background:{col};opacity:.07}}
.top{{position:absolute;left:80px;top:62px;display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px}}
.logo{{position:relative;width:52px;height:52px;border-radius:14px;background:#2F5BEA;color:#fff;display:grid;place-items:center;font-size:36px;font-weight:800}}
.logo i{{position:absolute;right:8px;bottom:8px;width:10px;height:10px;border-radius:50%;background:#FFC93C}}
.chip{{margin-left:12px;background:{col};color:#fff;border-radius:999px;padding:8px 18px;font-size:21px;font-weight:700}}
h1{{position:absolute;left:80px;top:168px;width:740px;font-size:64px;line-height:1.05;font-weight:800;letter-spacing:-.02em;font-variation-settings:"wdth" 86,"opsz" 96}}
.big{{position:absolute;right:90px;top:175px;width:240px;height:240px;border-radius:60px;background:#fff;border:3px solid {col};display:grid;place-items:center;font-size:110px;font-weight:800;color:{col};box-shadow:0 24px 50px rgba(20,22,27,.10)}}
.s{{position:absolute;left:80px;bottom:58px;font-size:23px;font-weight:600;color:#6B7280}}
.ln{{position:absolute;left:80px;bottom:110px;width:90px;height:6px;border-radius:3px;background:{col}}}
</style></head><body><div class="bar"></div><div class="tint"></div>
<div class="top"><div class="logo">J<i></i></div>JDJWeb <span class="chip">{H.escape(c[1] if en else c[0])}</span></div>
<h1>{H.escape(x['h1'])}</h1><div class="big">{ico}</div><div class="ln"></div>
<div class="s">jdjweb.app/{'en/blog' if en else 'blog'}</div></body></html>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for a in blog.articles():
            for lg in ('fr', 'en'):
                f = os.path.join(OG, '_t.html'); open(f, 'w').write(page(a, lg))
                await pg.goto('file://' + f); await pg.wait_for_timeout(300)
                await pg.screenshot(path=os.path.join(OG, '%s-%s.jpg' % (a['id'], lg)), type='jpeg', quality=88)
        os.remove(os.path.join(OG, '_t.html')); await b.close()
asyncio.run(main())
