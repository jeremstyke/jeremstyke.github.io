import asyncio,sys
from playwright.async_api import async_playwright
T={'fr':('Des applis et des sites simples, utiles et gratuits.','Applis iPhone et iPad, sites web','Fait en France','jdjweb.app'),
   'en':('Simple, useful and free apps and websites.','iPhone and iPad apps, websites','Made in France','jdjweb.app')}
def html(l):
    h,s,f,u=T[l]
    big=['a_cvlibre','a_quioffreaqui','a_qrcodepanda','a_jetboxmail','a_dailyblocks']
    small=['demarches','notecork','hoplien','surfswap','oiseaux']
    pos=[(0,40,150,-6),(170,0,150,4),(340,52,150,-3),(70,200,150,5),(250,185,150,-5)]
    sp=[(18,384,76,-5),(116,374,76,4),(214,386,76,-3),(312,372,76,5),(410,382,76,-4)]
    ic=''.join(f'<img src="{n}.png" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;transform:rotate({r}deg)" class="ic">' for n,(x,y,w,r) in zip(big,pos))
    ic+=''.join(f'<img src="{n}.png" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px;transform:rotate({r}deg)" class="ic sm">' for n,(x,y,w,r) in zip(small,sp))
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:B;src:url(brico.ttf)}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:#F6F5F2;font-family:B;color:#14161B;position:relative;overflow:hidden}}
.glow{{position:absolute;right:-120px;top:-140px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,#DCE4FF 0,#E9EDFB 38%,rgba(246,245,242,0) 70%)}}
.l{{position:absolute;left:72px;top:70px;width:560px}}
.brand{{display:flex;align-items:center;gap:14px;font-weight:800;font-size:34px;font-variation-settings:"wdth" 90}}
.brand b{{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:#2F5BEA;color:#fff;font-size:28px}}
h1{{margin-top:58px;font-size:66px;line-height:1.0;font-weight:800;letter-spacing:-.02em;font-variation-settings:"wdth" 88,"opsz" 96}}
.s{{position:absolute;left:72px;bottom:62px;display:flex;gap:12px;font-size:22px;font-weight:600}}
.s span{{background:#fff;border:1.5px solid #E5E2DA;border-radius:999px;padding:9px 18px}}
.s span.u{{background:#14161B;color:#fff;border-color:#14161B}}
.r{{position:absolute;left:680px;top:58px;width:500px;height:500px}}
.ic{{position:absolute;border-radius:24%;box-shadow:0 18px 40px rgba(20,22,27,.18),0 3px 8px rgba(20,22,27,.10)}}
.sm{{border-radius:22%;box-shadow:0 10px 22px rgba(20,22,27,.15)}}
</style></head><body><div class="glow"></div>
<div class="l"><div class="brand"><b>J</b>JDJWeb</div><h1>{h}</h1></div>
<div class="s"><span>{s}</span><span>{f}</span><span class="u">{u}</span></div>
<div class="r">{ic}</div></body></html>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1200,'height':630})
        for l in ('fr','en'):
            open(f'/tmp/og/{l}.html','w').write(html(l))
            await pg.goto(f'file:///tmp/og/{l}.html'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'/tmp/og/og-{l}.png')
        await b.close()
asyncio.run(main())
