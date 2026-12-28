# Images de partage des articles du blog JDJWeb : python3 blog/og_make.py (depuis .work/jdjweb)
import asyncio, os, sys, html as H
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import blog
from playwright.async_api import async_playwright
OG = os.path.join(blog.DOS, 'og')
ICO = {'apps': '<svg width="110" height="150" viewBox="0 0 110 150"><rect x="6" y="6" width="98" height="138" rx="20" fill="none" stroke="#fff" stroke-width="10"/><rect x="38" y="118" width="34" height="8" rx="4" fill="#fff"/></svg>', 'web': '&lt;/&gt;', 'business': '&#8364;', 'seo': '&#8599;'}
def page(a, lg):
    x = a[lg]; c = blog.CATS[x['cat']]; en = lg == 'en'
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(brico.ttf)}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;font-family:B;color:#fff;position:relative;overflow:hidden;
background:radial-gradient(800px 560px at 88% 20%,#4A73F5 0%,rgba(74,115,245,0) 60%),linear-gradient(135deg,#1B2F8A 0%,#2246C4 55%,#2F5BEA 100%)}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.10) 1.5px,transparent 1.6px);background-size:28px 28px;mask-image:linear-gradient(90deg,#000 0,transparent 60%)}}
.sun{{position:absolute;right:-40px;bottom:-90px;width:460px;height:460px;border-radius:50%;background:radial-gradient(circle,rgba(255,201,60,.5),rgba(255,201,60,0) 65%)}}
.big{{position:absolute;right:70px;top:150px;width:260px;height:260px;border-radius:64px;background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.35);display:grid;place-items:center;font-size:120px;font-weight:800;transform:rotate(6deg);box-shadow:0 30px 60px rgba(8,16,60,.35)}}
.big::after{{content:"";position:absolute;right:26px;bottom:26px;width:34px;height:34px;border-radius:50%;background:#FFC93C}}
.top{{position:absolute;left:70px;top:58px;display:flex;align-items:center;gap:16px;font-weight:800;font-size:32px}}
.logo{{position:relative;width:54px;height:54px;border-radius:15px;background:#fff;color:#2F5BEA;display:grid;place-items:center;font-size:38px;font-weight:800}}
.logo i{{position:absolute;right:8px;bottom:8px;width:10px;height:10px;border-radius:50%;background:#FFC93C}}
.chip{{margin-left:14px;background:#FFC93C;color:#14161B;border-radius:999px;padding:8px 18px;font-size:22px;font-weight:800}}
h1{{position:absolute;left:70px;top:170px;width:760px;font-size:62px;line-height:1.04;font-weight:800;letter-spacing:-.02em;font-variation-settings:"wdth" 86,"opsz" 96}}
.s{{position:absolute;left:70px;bottom:56px;font-size:24px;font-weight:600;color:rgba(255,255,255,.85)}}
</style></head><body><div class="dots"></div><div class="sun"></div>
<div class="top"><div class="logo">J<i></i></div>JDJWeb <span class="chip">{H.escape(c[1] if en else c[0])}</span></div>
<h1>{H.escape(x['h1'])}</h1><div class="big">{ICO[x['cat']]}</div>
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
