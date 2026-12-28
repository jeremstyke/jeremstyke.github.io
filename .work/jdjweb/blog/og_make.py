# Images de partage des articles du blog JDJWeb : python3 blog/og_make.py (depuis .work/jdjweb)
import asyncio, os, sys, html as H
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import blog
from playwright.async_api import async_playwright
OG = os.path.join(blog.DOS, 'og')
ICO = {'apps': '<svg width="110" height="150" viewBox="0 0 110 150"><rect x="6" y="6" width="98" height="138" rx="20" fill="none" stroke="#fff" stroke-width="10"/><rect x="38" y="118" width="34" height="8" rx="4" fill="#fff"/></svg>', 'web': '&lt;/&gt;', 'business': '&#8364;', 'seo': '&#8599;', 'actus': '<svg width="130" height="130" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1Z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/></svg>'}
PAL = {  # 28 déc 2026 (Jeremy : « trop terne, tout bleu ») : une palette vive par catégorie
    'apps': ('#FF2E7E', '#FF8A00', '#7C3AED', '#FFE14D'),
    'web': ('#00B386', '#00C2D1', '#FFD23F', '#FF5E5B'),
    'business': ('#FF5A1F', '#FFB800', '#E11D74', '#3B82F6'),
    'seo': ('#7B2FF7', '#F107A3', '#00D4FF', '#FFE14D'),
    'actus': ('#FF3B5C', '#FF9F1C', '#2EC4B6', '#FFE14D'),
}
def page(a, lg):
    x = a[lg]; c = blog.CATS[x['cat']]; en = lg == 'en'
    p1, p2, p3, p4 = PAL.get(x['cat'], PAL['apps'])
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(brico.ttf)}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;font-family:B;color:#fff;position:relative;overflow:hidden;
background:radial-gradient(700px 520px at 92% 10%,{p3} 0%,transparent 60%),radial-gradient(600px 500px at 0% 100%,{p2} 0%,transparent 62%),linear-gradient(125deg,{p1} 0%,{p2} 100%)}}
.b1{{position:absolute;left:-90px;top:-110px;width:330px;height:330px;border-radius:50%;background:{p4};opacity:.9}}
.b2{{position:absolute;right:300px;bottom:-70px;width:170px;height:170px;border-radius:50%;border:26px solid {p3};opacity:.85}}
.b3{{position:absolute;right:40px;top:40px;width:70px;height:70px;border-radius:18px;background:{p4};transform:rotate(18deg)}}
.cf{{position:absolute;width:16px;height:16px;border-radius:50%}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.22) 2px,transparent 2.2px);background-size:30px 30px;mask-image:linear-gradient(90deg,transparent 0,#000 70%)}}
.sun{{display:none}}
.big{{position:absolute;right:70px;top:150px;width:260px;height:260px;border-radius:64px;background:rgba(255,255,255,.22);border:4px solid #fff;backdrop-filter:blur(6px);display:grid;place-items:center;font-size:120px;font-weight:800;transform:rotate(6deg);box-shadow:0 30px 60px rgba(8,16,60,.35)}}
.big::after{{content:"";position:absolute;right:26px;bottom:26px;width:34px;height:34px;border-radius:50%;background:{p4}}}
.top{{position:absolute;left:70px;top:58px;display:flex;align-items:center;gap:16px;font-weight:800;font-size:32px}}
.logo{{position:relative;width:54px;height:54px;border-radius:15px;background:#fff;color:#2F5BEA;display:grid;place-items:center;font-size:38px;font-weight:800}}
.logo i{{position:absolute;right:8px;bottom:8px;width:10px;height:10px;border-radius:50%;background:#FFC93C}}
.chip{{margin-left:14px;background:#14161B;color:#fff;border-radius:999px;padding:8px 18px;font-size:22px;font-weight:800}}
h1{{position:absolute;left:70px;top:170px;width:760px;text-shadow:0 4px 18px rgba(0,0,0,.18);font-size:62px;line-height:1.04;font-weight:800;letter-spacing:-.02em;font-variation-settings:"wdth" 86,"opsz" 96}}
.s{{position:absolute;left:70px;bottom:56px;font-size:24px;font-weight:600;color:rgba(255,255,255,.85)}}
</style></head><body><div class="b1"></div><div class="dots"></div><div class="b2"></div><div class="b3"></div>
<i class="cf" style="left:560px;top:120px;background:{p4}"></i><i class="cf" style="left:820px;top:520px;background:#fff"></i><i class="cf" style="left:980px;top:90px;background:#fff;width:22px;height:22px"></i><i class="cf" style="left:700px;top:470px;background:{p3}"></i>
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
