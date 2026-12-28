import asyncio
from playwright.async_api import async_playwright
H='''<!doctype html><html><head><style>@font-face{font-family:B;src:url(brico.ttf)}*{margin:0}
body{width:512px;height:512px;background:transparent}
.i{width:512px;height:512px;border-radius:%s;background:linear-gradient(150deg,#4A73F5 0%%,#2F5BEA 45%%,#2246C4 100%%);display:grid;place-items:center;position:relative;overflow:hidden}
.i span{font-family:B;font-weight:800;font-size:%dpx;color:#fff;line-height:1;font-variation-settings:"wdth" 90,"opsz" 96;transform:translate(-22px,18px)}
.i:after{content:"";position:absolute;right:%dpx;bottom:%dpx;width:%dpx;height:%dpx;border-radius:50%%;background:#FFC93C}
</style></head><body><div class="i"><span>J</span></div></body></html>'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':512,'height':512})
        for name,rad,fs,dot in (('round','112px',470,70),('full','0',410,60)):
            open('f.html','w').write(H%(rad,fs,dot+22 if name=='round' else dot+60,dot+22 if name=='round' else dot+60,dot,dot))
            await pg.goto('file:///tmp/fav/f.html'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{name}.png',omit_background=True)
        await b.close()
asyncio.run(main())
