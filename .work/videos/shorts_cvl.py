# 16 déc 2026 : 2 Shorts CVLibre (lettre de motivation, CV gratuit). Captures du vrai site servi en local (port 8777).
import json, re
from playwright.sync_api import sync_playwright
exec(open("compose.py",encoding="utf-8").read().split("# Hoplien")[0])
B="http://localhost:8777"
def SHOT(pg,sel,f):
    bb=pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+scrollX,r.top+scrollY,r.width,r.height]}",sel)
    pg.screenshot(path=CAP+f,full_page=True,clip={"x":bb[0],"y":bb[1],"width":bb[2],"height":min(bb[3],1300)})
CONS=json.dumps({"t":9e12,"v":"no"})
with sync_playwright() as p:
    b=p.chromium.launch()
    c=b.new_context(viewport={"width":390,"height":693},device_scale_factor=1080/390,service_workers="block",locale="fr-FR")
    c.add_init_script("try{localStorage.setItem('cvlibre.consent',%s)}catch(e){}"%json.dumps(CONS))
    c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(B) else r.abort())
    pg=c.new_page()
    hide="document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e);if(s.position==='fixed'&&e.getBoundingClientRect().top>300)e.style.display='none'})"
    # lettre
    pg.goto(B+"/lettre-de-motivation/"); pg.wait_for_timeout(1200); pg.evaluate(hide)
    pg.fill("#lt-job","Conseillère de vente"); pg.fill("#lt-company","Maison Rivoli")
    pg.fill("#lt-why","J'apprécie votre façon de conseiller chaque cliente et la qualité de vos collections")
    pg.fill("#lt-profile","Vendeuse depuis 4 ans en boutique de mode, j'ai l'habitude d'accueillir, de conseiller et de fidéliser la clientèle")
    pg.evaluate("document.getElementById('lt-job').scrollIntoView({block:'start'});scrollBy(0,-170)"); pg.wait_for_timeout(400); pg.screenshot(path=CAP+"l1.png")
    pg.click("#lt-gen"); pg.wait_for_timeout(1200)
    pg.fill("#lt-name","Camille Martin"); pg.fill("#lt-city","Lyon")
    pg.set_viewport_size({"width":390,"height":1400}); pg.wait_for_timeout(600); SHOT(pg,"#lt-box","l2.png"); pg.set_viewport_size({"width":390,"height":693})
    pg.evaluate("document.getElementById('lt-print').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500); pg.screenshot(path=CAP+"l3.png")
    # CV
    pg.goto(B+"/"); pg.wait_for_timeout(1200); pg.evaluate(hide); pg.screenshot(path=CAP+"v1.png")
    pg.goto(B+"/creer-un-cv/"); pg.wait_for_timeout(1500)
    for k,v in {"#f-name":"Camille Martin","#f-title":"Vendeuse en prêt-à-porter","#f-email":"camille.martin@exemple.fr","#f-phone":"06 12 34 56 78","#f-city":"Lyon (69)"}.items(): pg.fill(k,v)
    pg.fill("#f-summary","Vendeuse depuis 4 ans en boutique de mode, à l'aise avec la clientèle et la caisse.")
    pg.fill("#exp-0-role","Vendeuse"); pg.fill("#exp-0-company","Boutique de prêt-à-porter"); pg.fill("#exp-0-from","2022"); pg.fill("#exp-0-to","Aujourd'hui")
    pg.fill("#exp-0-desc","Accueil et conseil des clientes\nEncaissement\nMise en rayon et inventaires")
    pg.fill("#f-skills","Conseil client, Encaissement, Merchandising")
    pg.evaluate("document.getElementById('f-title').scrollIntoView({block:'center'})"); pg.wait_for_timeout(400); pg.screenshot(path=CAP+"v2.png")
    pg.click("#tab-view"); pg.wait_for_timeout(1200)
    pg.evaluate("document.getElementById('pbox').scrollIntoView({block:'center'})"); pg.wait_for_timeout(800); SHOT(pg,"#pbox","v3.png")
    sw=pg.locator("#swatches button")
    if sw.count()>2: sw.nth(1).click(); pg.wait_for_timeout(900)
    pg.wait_for_timeout(500); SHOT(pg,"#pbox","v4.png")
    b.close()
def FULL(f):
    from PIL import Image as I
    im=I.open(CAP+f); w,h=im.size; s2=W/w; return (0,0,W,int(h*s2))
N,C,L="#14213d","#2350B8","#9DB7FF"
card("l_0.png",N,[("Pas de lettre de motivation ?",BL(108),"#FFFFFF"),("Gratuite, prête en 3 minutes.",SB(60),L)])
screen("l_1.png","l1.png","1. Le poste et vos atouts",capbg=C)
screen("l_2.png","l2.png","2. La lettre se rédige toute seule",crop=FULL("l2.png"),capbg=C)
screen("l_3.png","l3.png","3. Téléchargez en PDF, sans filigrane",capbg=C)
card("l_4.png","#FFD23F",[("cvlibre.com",BL(150),N),("Gratuit, sans inscription.",SB(60),N)],foot="Lien dans la bio de la chaîne",accfg=N)
card("v_0.png",N,[("Un CV propre, 100 % gratuit",BL(108),"#FFFFFF"),("Sans inscription, sans filigrane.",SB(60),L)])
screen("v_1.png","v1.png","Ouvrez cvlibre.com",capbg=C)
screen("v_2.png","v2.png","Remplissez les cases",capbg=C)
screen("v_3.png","v3.png","L'aperçu se met à jour en direct",crop=FULL("v3.png"),capbg=C)
screen("v_4.png","v4.png","Choisissez la couleur, puis PDF",crop=FULL("v4.png"),capbg=C)
card("v_5.png","#FFD23F",[("cvlibre.com",BL(150),N),("Gratuit, sans inscription.",SB(60),N)],foot="Lien dans la bio de la chaîne",accfg=N)
print("ok")
