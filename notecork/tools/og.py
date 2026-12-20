# Images de partage NoteCork (style mariage), 1200 x 630, une par langue. 20 déc 2026.
# Usage : serveur local sur le dossier notecork (python3 -m http.server 8765), puis python3 tools/og.py
import asyncio, sys
sys.path.insert(0, "/tmp")
exec(open("/tmp/nc_shot.py").read().split("async def main")[0])
TX = {
 "fr": ("Le livre d'or numérique", "Le livre d'or de votre mariage", "Vos invités scannent le QR code sur les tables et laissent un mot, leurs photos et leurs vidéos.", "Vous étiez magnifiques, merci pour cette journée !", "Camille et Hugo"),
 "en": ("The digital guestbook", "Your wedding guestbook", "Guests scan the QR code on the tables and leave a note, their photos and videos.", "You both looked stunning, thank you for a perfect day!", "Emma and Jack"),
 "es": ("El libro de firmas digital", "El libro de firmas de tu boda", "Los invitados escanean el código QR de las mesas y dejan un mensaje, fotos y vídeos.", "¡Estabais preciosos, gracias por este día!", "Lucía y Pablo"),
 "de": ("Das digitale Gästebuch", "Das Gästebuch eurer Hochzeit", "Die Gäste scannen den QR-Code auf den Tischen und hinterlassen Grüße, Fotos und Videos.", "Ihr wart wunderschön, danke für diesen Tag!", "Lena und Felix"),
 "it": ("Il guestbook digitale", "Il guestbook del vostro matrimonio", "Gli invitati inquadrano il codice QR sui tavoli e lasciano un messaggio, foto e video.", "Eravate bellissimi, grazie per questa giornata!", "Giulia e Marco"),
 "pt": ("O livro de mensagens digital", "O livro de mensagens do seu casamento", "Os convidados escaneiam o QR code nas mesas e deixam um recado, fotos e vídeos.", "Vocês estavam lindos, obrigado por esse dia!", "Ana e Rafael"),
}
def page(k):
    a, h, p, m, s = TX[k]
    return f"""<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=x" rel="stylesheet"><style>
*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;background:#fbf8f4;font-family:Jost;color:#22332c;overflow:hidden;position:relative}}
body::before{{content:"";position:absolute;inset:22px;border:1.5px solid #b08c50;pointer-events:none;z-index:5}}
.g{{position:absolute;left:78px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center}}
.k{{font:400 52px/1 'Pinyon Script';color:#b08c50;margin:0 0 16px}}
h1{{font:500 68px/1.02 'Cormorant Garamond';margin:0 0 22px;letter-spacing:-.01em}}
p{{font:400 24px/1.45 Jost;color:#3d4d46;margin:0 0 30px;max-width:30ch}}
.l{{display:flex;align-items:center;gap:12px;font:600 30px 'Cormorant Garamond'}}.l img{{width:44px;height:44px;border-radius:10px}}
.ph{{position:absolute;right:70px;top:70px;width:440px;height:490px;transform:rotate(2deg);background:#fff;padding:14px;box-shadow:0 24px 50px #22332c33}}
.ph img{{width:100%;height:100%;object-fit:cover;object-position:50% 40%}}
.c{{position:absolute;right:300px;bottom:58px;width:320px;background:#fff;padding:24px 24px 16px;transform:rotate(-4deg);box-shadow:0 18px 40px #22332c2e;border-radius:3px}}
.c::before{{content:"";position:absolute;inset:8px;border:1px solid #b08c5066}}
.c::after{{content:"";position:absolute;top:-7px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f3dfa9,#a9853f)}}
.c q{{quotes:none;display:block;font:600 27px/1.15 Caveat}}.c i{{display:block;margin-top:8px;font:italic 500 19px 'Cormorant Garamond';color:#b08c50}}
</style></head><body><div class="g"><p class="k">{a}</p><h1>{h}</h1><p>{p}</p><div class="l"><img src="/assets/icons/icon-192.png">NoteCork</div></div>
<div class="ph"><img src="/assets/photos/invites.jpg"></div><div class="c"><q>{m}</q><i>{s}</i></div></body></html>"""
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page(viewport={"width": 1200, "height": 630})
        await pg.route("**/fonts.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="text/css", body=CSS))
        await pg.route("http://ncfont.local/**", lambda r: r.fulfill(status=200, content_type="font/woff2", body=open(F + r.request.url.split("ncfont.local/")[1], "rb").read()))
        for k in TX:
            open("/home/claude/notecork/_og.html", "w").write(page(k))
            await pg.goto("http://localhost:8765/_og.html"); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f"/home/claude/notecork/assets/og-{k}.png")
        await b.close()
asyncio.run(main())
