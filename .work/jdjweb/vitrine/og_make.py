import asyncio
from playwright.async_api import async_playwright
T={'fr':('Des applis et des sites simples, utiles et gratuits.','Applis iPhone, iPad et sites web','jdjweb.app'),
   'en':('Simple, useful and free apps and websites.','iPhone and iPad apps, and websites','jdjweb.app')}
def html(l):
    h,s,u=T[l]
    big=['a_cvlibre','a_quioffreaqui','a_qrcodepanda','a_jetboxmail','a_dailyblocks']
    pos=[(20,80,160,-8),(200,25,160,5),(375,95,160,-4),(100,265,160,6),(290,290,160,-6)]
    ic=''.join(f'<img src="{n}.png" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;transform:rotate({r}deg)" class="ic">' for n,(x,y,w,r) in zip(big,pos))
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(brico.ttf)}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;font-family:B;color:#fff;position:relative;overflow:hidden;
background:radial-gradient(900px 600px at 85% 30%,#4A73F5 0%,rgba(74,115,245,0) 60%),linear-gradient(135deg,#1B2F8A 0%,#2246C4 55%,#2F5BEA 100%)}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.10) 1.5px,transparent 1.6px);background-size:28px 28px;mask-image:linear-gradient(90deg,#000 0,transparent 55%)}}
.sun{{position:absolute;right:120px;top:300px;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,rgba(255,201,60,.55),rgba(255,201,60,0) 65%)}}
.l{{position:absolute;left:70px;top:66px;width:540px}}
.brand{{display:flex;align-items:center;gap:16px;font-weight:800;font-size:38px;font-variation-settings:"wdth" 90}}
.logo{{position:relative;width:62px;height:62px;border-radius:17px;background:#fff;color:#2F5BEA;display:grid;place-items:center;font-size:44px;font-weight:800;box-shadow:0 8px 20px rgba(0,0,0,.18)}}
.logo i{{position:absolute;right:9px;bottom:9px;width:11px;height:11px;border-radius:50%;background:#FFC93C}}
h1{{margin-top:54px;font-size:66px;line-height:1.02;font-weight:800;letter-spacing:-.02em;font-variation-settings:"wdth" 86,"opsz" 96}}
h1 em{{font-style:normal;color:#FFC93C}}
.s{{position:absolute;left:70px;bottom:60px;display:flex;align-items:center;gap:16px;font-size:24px;font-weight:600}}
.s span{{color:rgba(255,255,255,.85)}}
.s b{{background:#FFC93C;color:#14161B;border-radius:999px;padding:10px 20px;font-weight:800}}
.r{{position:absolute;left:640px;top:60px;width:600px;height:520px}}
.ic{{position:absolute;border-radius:24%;box-shadow:0 24px 50px rgba(8,16,60,.45),0 4px 10px rgba(8,16,60,.25);outline:4px solid rgba(255,255,255,.9);outline-offset:-1px}}
</style></head><body><div class="dots"></div><div class="sun"></div>
<div class="l"><div class="brand"><div class="logo">J<i></i></div>JDJWeb</div><h1>{h}</h1></div>
<div class="s"><b>{u}</b><span>{s}</span></div>
<div class="r">{ic}</div></body></html>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1200,'height':630})
        for l in ('fr','en'):
            open(f'/tmp/og/{l}2.html','w').write(html(l))
            await pg.goto(f'file:///tmp/og/{l}2.html'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'/tmp/og/og2-{l}.png')
        await b.close()
asyncio.run(main())
