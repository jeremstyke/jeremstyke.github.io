# Vraies vidéos YouTube (tutos de 2 à 5 minutes, format 16:9, sans voix, textes à l'écran).
# Usage : python3 tuto.py <scenario> <port> <sortie_dir>
# Le scénario est une fonction async plus bas (cvlibre_cv_ia, ...). On filme le vrai site servi en local,
# avec un curseur et des légendes ajoutés dans la page. Les appels réseau sont simulés (aucun vrai lien, aucun vrai appel IA).
# Le script écrit <sortie_dir>/rec.webm et <sortie_dir>/chapitres.json (secondes depuis le début de l'enregistrement).
import asyncio, json, sys, time, os, glob, shutil
from playwright.async_api import async_playwright

W, H = 1600, 900
CSS = """
#tuto-cur{position:fixed;z-index:2147483647;width:26px;height:26px;margin:-4px 0 0 -4px;pointer-events:none;transition:transform .12s}
#tuto-cur svg{width:26px;height:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
#tuto-cur.clic{transform:scale(.8)}
#tuto-cap{position:fixed;z-index:2147483646;left:50%;bottom:34px;transform:translateX(-50%);max-width:1100px;background:rgba(15,23,42,.94);color:#fff;
 font:600 30px/1.3 Inter,"Source Sans 3",Arial,sans-serif;padding:16px 30px;border-radius:16px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:opacity .3s}
#tuto-cap small{display:block;font-weight:500;font-size:21px;opacity:.8;margin-top:4px}
#tuto-cap:empty{opacity:0}
#tuto-chap{position:fixed;z-index:2147483646;right:28px;top:96px;background:#FFD23F;color:#0F172A;font:800 20px Inter,Arial,sans-serif;padding:8px 16px;border-radius:10px}
#tuto-chap:empty{display:none}
"""
JS = """(()=>{if(document.getElementById('tuto-cur'))return;const s=document.createElement('style');s.textContent=%s;
const c=document.createElement('div');c.id='tuto-cur';c.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 2l7 19 2.5-7.5L20 11z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const p=document.createElement('div');p.id='tuto-cap';const h=document.createElement('div');h.id='tuto-chap';
const add=()=>{document.head.appendChild(s);document.body.appendChild(c);document.body.appendChild(p);document.body.appendChild(h);
 const x=sessionStorage.getItem('tuto-xy');if(x){const[a,b]=x.split(',');c.style.left=a+'px';c.style.top=b+'px'}};
if(document.body)add();else document.addEventListener('DOMContentLoaded',add);
addEventListener('mousemove',e=>{c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';sessionStorage.setItem('tuto-xy',e.clientX+','+e.clientY)},true);
addEventListener('mousedown',()=>c.classList.add('clic'),true);addEventListener('mouseup',()=>c.classList.remove('clic'),true);})()""" % json.dumps(CSS)

class T:
    def __init__(s, page): s.p = page; s.t0 = time.time(); s.chap = []; s.x = W // 2; s.y = H // 2
    def now(s): return round(time.time() - s.t0, 1)
    async def wait(s, sec): await s.p.wait_for_timeout(int(sec * 1000))
    async def cap(s, txt, sub=""):
        await s.p.evaluate("([t,u])=>{const e=document.getElementById('tuto-cap');if(e)e.innerHTML=t?(t+(u?'<small>'+u+'</small>':'')):''}", [txt, sub])
    async def chapitre(s, titre):
        s.chap.append((s.now(), titre))
        await s.p.evaluate("t=>{const e=document.getElementById('tuto-chap');if(e)e.textContent=t}", titre)
    async def move(s, x, y, steps=30):
        await s.p.mouse.move(x, y, steps=steps); s.x, s.y = x, y
    async def to(s, sel):
        el = s.p.locator(sel).first
        if getattr(s, "centre", False): await el.evaluate("e=>e.scrollIntoView({block:'center',behavior:'smooth'})"); await s.wait(.7)
        else: await el.scroll_into_view_if_needed(); await s.wait(.3)
        b = await el.bounding_box()
        await s.move(b["x"] + min(b["width"] / 2, 60), b["y"] + b["height"] / 2)
        return el
    async def click(s, sel, pause=.4):
        el = await s.to(sel); await s.wait(pause)
        await s.p.mouse.down(); await s.wait(.08); await s.p.mouse.up()
        await s.wait(.5)
    async def typ(s, sel, txt, delay=28):
        await s.click(sel); await s.p.keyboard.type(txt, delay=delay)
    async def scroll(s, dy, steps=25):
        for _ in range(steps): await s.p.mouse.wheel(0, dy / steps); await s.wait(.03)

# ---------- scénarios ----------
CV_IA = {"cv": {"name": "Camille Martin", "title": "Vendeuse en prêt-à-porter", "email": "camille.martin@exemple.fr", "phone": "06 12 34 56 78", "city": "Lyon (69)", "link": "",
  "summary": "Vendeuse depuis 4 ans en boutique de prêt-à-porter, à l'aise avec la clientèle et la caisse. Je cherche un poste de vendeuse ou de conseillère de vente dans une enseigne de mode à Lyon.",
  "exp": [{"role": "Vendeuse", "company": "Boutique de prêt-à-porter", "city": "Lyon", "from": "2022", "to": "Aujourd'hui", "desc": "Accueil et conseil des clientes\nEncaissement et ouverture de la caisse\nMise en rayon et réception des livraisons\nParticipation aux inventaires"},
          {"role": "Vendeuse saisonnière", "company": "Grand magasin", "city": "Lyon", "from": "2020", "to": "2022", "desc": "Renfort pendant les soldes et les fêtes\nConseil et vente au rayon femme"}],
  "edu": [{"degree": "Bac pro Métiers du commerce et de la vente", "school": "Lycée professionnel", "from": "2017", "to": "2020", "desc": ""}],
  "skills": ["Conseil client", "Encaissement", "Merchandising", "Gestion des stocks", "Travail en équipe"],
  "langs": [{"name": "Anglais", "level": "Intermédiaire (B1)"}], "hobbies": "Couture, course à pied"}, "left": 4}

async def cvlibre_cv_ia(t, base):
    p = t.p
    async def ia(route):
        await asyncio.sleep(2.5)
        await route.fulfill(status=200, content_type="application/json", body=json.dumps(CV_IA))
    await p.route("**/cvlibre-ai-production.up.railway.app/fill", ia)
    async def rw(route):
        await asyncio.sleep(2)
        await route.fulfill(status=200, content_type="application/json", body=json.dumps({"text": "Vendeuse en prêt-à-porter depuis 4 ans, je conseille les clientes avec le sourire, je tiens la caisse et je participe à la mise en valeur des collections. Je souhaite rejoindre une enseigne de mode à Lyon pour développer mes ventes et fidéliser la clientèle.", "left": 3}))
    await p.route("**/cvlibre-ai-production.up.railway.app/rewrite", rw)
    await p.goto(base + "/"); await t.wait(1.2)
    await t.chapitre("1. Ouvrir CVLibre")
    await t.cap("Allez sur cvlibre.com", "Gratuit, sans inscription, sans filigrane")
    await t.move(800, 400); await t.wait(2.5)
    await t.scroll(500); await t.wait(2); await t.scroll(-500); await t.wait(1)
    await t.cap("Cliquez sur « Créer mon CV »")
    await t.click('a.btn[href="/creer-un-cv/"]', pause=1)
    await p.wait_for_load_state("networkidle"); await t.wait(1.5)
    await t.chapitre("2. Remplir le CV avec l'IA")
    await t.cap("Décrivez votre parcours en quelques lignes", "Ou ajoutez votre ancien CV en PDF ou en photo")
    await t.wait(2)
    await t.typ("#ai-text", "Je suis vendeuse depuis 2022 dans une boutique de vêtements à Lyon, avant j'ai fait les soldes et les fêtes au grand magasin pendant 2 ans. Bac pro commerce en 2020. Je parle un peu anglais, j'aime la couture.", delay=22)
    await t.wait(1)
    await t.cap("Cliquez sur « Remplir mon CV »", "L'IA travaille 5 à 15 secondes")
    await t.click("#ai-go", pause=.8); await t.wait(4)
    await t.cap("Votre CV est rempli", "Relisez toujours : l'IA peut se tromper")
    await t.wait(3.5)
    await t.chapitre("3. Vérifier et corriger")
    await t.cap("Corrigez ce que vous voulez, l'aperçu suit en direct")
    await t.click("#f-title"); await p.keyboard.press("End")
    await p.keyboard.type(" et conseillère de vente", delay=40); await t.wait(2)
    await t.scroll(600); await t.wait(2.5); await t.scroll(600); await t.wait(2)
    await t.cap("Ajoutez une expérience ou une formation en un clic")
    await t.to('[data-add="exp"]'); await t.wait(2.5)
    await t.chapitre("4. Reformuler avec l'IA")
    await t.cap("Une phrase vous plaît moyennement ?", "Cliquez sur « Reformuler avec l'IA » sous le texte")
    await t.to('[data-k="summary"]'); await t.wait(2.5)
    await t.click('[data-rw="summary"]', pause=.8); await t.wait(3.5)
    await t.cap("Le texte est réécrit, vous gardez la main", "Modifiez-le librement ensuite")
    await t.wait(4)
    await t.chapitre("5. Choisir le modèle")
    await t.cap("Changez de modèle", "33 modèles, tous gratuits")
    async def modele(n):
        if await p.locator("#tpl-cur").is_visible(): await t.click("#tpl-cur", pause=.6); await t.wait(1)
        await t.click(f'[data-tpl="{n}"]:visible', pause=.6); await t.wait(2.5)
    for n in ("classique", "sobre", "moderne"): await modele(n)
    await t.cap("Choisissez la couleur")
    sw = p.locator("#swatches button")
    if await sw.count() > 2:
        for i in (2, 4, 1):
            b = await sw.nth(i).bounding_box()
            if b: await t.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2); await t.wait(.4); await sw.nth(i).click(); await t.wait(1.6)
    await t.chapitre("6. Aller plus loin")
    await t.cap("Avec le Pass CVLibre : adapter le CV à une offre, score ATS, traduction", "4,99 € pour 3 mois, sans abonnement")
    await t.to("#tailor summary"); await t.wait(4.5)
    await t.chapitre("7. Télécharger en PDF")
    await t.cap("Téléchargez votre CV en PDF", "Sans filigrane, sans créer de compte")
    await t.to("#print"); await t.wait(3)
    await t.cap("C'est fini : votre CV est prêt en quelques minutes", "cvlibre.com")
    await t.wait(3.5)

async def pdfdemarches_reduire_caf(t, base):
    # 30 nov 2026 : réduire un PDF trop lourd pour la CAF (outil 100 % local, rien n'est simulé)
    p = t.p
    fichier = "/home/claude/videos/demo/quittance-loyer-scan.pdf"  # PDF fictif de 6 Mo (« DOCUMENT D'EXEMPLE »)
    await p.goto(base + "/"); await t.wait(1.2)
    await t.chapitre("1. Le problème")
    await t.cap("La CAF refuse votre PDF trop lourd ?", "Sur caf.fr, visez environ 1 Mo par fichier")
    await t.move(800, 420); await t.wait(3)
    await t.cap("Allez sur pdfdemarches.fr", "Gratuit, sans inscription : le fichier reste sur votre appareil")
    await t.scroll(350); await t.wait(2.5); await t.scroll(-350); await t.wait(1)
    await t.chapitre("2. Ouvrir la page CAF")
    await t.cap("Ouvrez la page de votre organisme : ici la CAF")
    await p.goto(base + "/caf/"); await p.wait_for_load_state("networkidle"); await t.wait(1.5)
    await t.cap("La taille conseillée est déjà réglée pour la CAF", "1 Mo par fichier, 10 Mo au total par envoi")
    await t.wait(3.5)
    await t.chapitre("3. Ajouter votre PDF")
    await t.cap("Cliquez sur « Choisir des fichiers »", "Ou glissez votre PDF dans le cadre")
    await t.to("label.drop"); await t.wait(1)
    async with p.expect_file_chooser() as fc:
        await p.mouse.down(); await t.wait(.08); await p.mouse.up()
    await (await fc.value).set_files(fichier); await t.wait(1.5)
    await t.cap("Votre PDF fait 6 Mo : trop lourd pour la CAF")
    await t.scroll(260); await t.wait(3)
    await t.chapitre("4. Réduire la taille")
    await t.cap("Taille maximale : 1 Mo pour la CAF", "Vous pouvez choisir un autre organisme ou une autre taille")
    await t.to("select"); await t.wait(3)
    await t.cap("Cliquez sur « Réduire la taille »")
    await t.click("button.go", pause=.8); await t.wait(1)
    await t.cap("La réduction se fait sur votre appareil", "Votre document n'est envoyé nulle part")
    await p.locator("a.dl").first.wait_for(state="visible", timeout=60000); await t.wait(1)
    await t.chapitre("5. Télécharger")
    await t.scroll(320); await t.wait(.6)
    await t.to("a.dl"); await t.wait(.5)
    await t.cap("Votre PDF passe sous 1 Mo", "Téléchargez-le, puis envoyez-le sur caf.fr")
    await t.wait(4.5)
    await t.cap("Même chose pour les impôts, l'ANTS, France Travail ou la MDPH", "Choisissez l'organisme dans la liste")
    await t.wait(4)
    await t.cap("C'est fini : votre PDF est prêt pour la CAF", "pdfdemarches.fr")
    await t.wait(3.5)


async def pdfdemarches_fusionner(t, base):
    # 6 déc 2026 : réunir plusieurs justificatifs en un seul PDF (outil 100 % local, rien n'est simulé ; PDF fictifs « DOCUMENT D'EXEMPLE »)
    p = t.p
    d = "/home/claude/videos/demo/"
    fichiers = [d + "1-justificatif-domicile.pdf", d + "3-attestation-employeur.pdf", d + "2-avis-imposition.pdf"]
    await p.goto(base + "/"); await t.wait(1.2)
    await t.chapitre("1. Le problème")
    await t.cap("Le site vous demande UN seul fichier ?", "Mais vous avez plusieurs justificatifs à envoyer")
    await t.move(800, 420); await t.wait(3.5)
    await t.cap("Réunissez-les en un seul PDF sur pdfdemarches.fr", "Gratuit, sans inscription : vos fichiers restent sur votre appareil")
    await t.wait(3.5)
    await t.chapitre("2. Ouvrir l'outil Fusionner")
    await p.goto(base + "/guides/fusionner-justificatifs-un-seul-pdf/"); await p.wait_for_load_state("networkidle"); await t.wait(1.2)
    await t.to(".tool-tabs"); await t.wait(.5)
    await t.cap("L'onglet « Fusionner » est déjà choisi")
    await t.click(".tool-tabs [data-m=merge]"); await t.wait(2.5)
    await t.chapitre("3. Ajouter vos fichiers")
    await t.cap("Cliquez sur « Choisir des fichiers »", "Sélectionnez tous vos PDF ou photos en même temps")
    await t.to(".tool label.drop"); await t.wait(1)
    async with p.expect_file_chooser() as fc:
        await p.mouse.down(); await t.wait(.08); await p.mouse.up()
    await (await fc.value).set_files(fichiers); await t.wait(1.5)
    await t.scroll(260); await t.wait(1)
    await t.cap("Vos 3 justificatifs sont dans la liste", "Des PDF ou des photos, ça marche aussi")
    await t.wait(3)
    await t.chapitre("4. Mettre dans le bon ordre")
    await t.cap("Remettez-les dans l'ordre avec la flèche ↑", "L'avis d'impôt passe en deuxième position")
    await t.click(".tool ul.files li:nth-child(3) button[title=Monter]", pause=.8); await t.wait(2.5)
    await t.cap("L'ordre de la liste sera celui des pages")
    await t.wait(2.5)
    await t.chapitre("5. Choisir la taille")
    await t.cap("Choisissez l'organisme : la bonne taille est réglée", "Ici la MDPH : 2 Mo maximum")
    await t.to(".tool select"); await t.wait(1)
    await p.locator(".tool select").first.select_option(label="MDPH (2 Mo max)"); await t.wait(2.5)
    await t.chapitre("6. Fusionner et télécharger")
    await t.cap("Cliquez sur le bouton pour créer votre PDF")
    await t.click(".tool button.go", pause=.8); await t.wait(1)
    await p.locator(".tool a.dl").first.wait_for(state="visible", timeout=60000); await t.wait(1)
    await t.scroll(300); await t.wait(.6)
    await t.to(".tool a.dl"); await t.wait(.5)
    await t.cap("Un seul PDF avec tous vos justificatifs", "Téléchargez-le, puis envoyez-le sur le site de l'organisme")
    await t.wait(4.5)
    await t.cap("Votre PDF est trop lourd ? L'onglet « Réduire un PDF » le compresse", "Dans le même outil, gratuitement")
    await t.to(".tool-tabs [data-m=compress]"); await t.wait(4)
    await t.cap("C'est fini : un seul fichier, prêt à envoyer", "pdfdemarches.fr")
    await t.wait(3.5)


# ---------- QR Code Gratuit (10 déc 2026) : vrai site servi en local, rien n'est envoyé ----------
async def qr_prep(t, base, chemin):
    p = t.p; t.centre = True
    async def total(route): await route.fulfill(status=200, content_type="application/json", body='[{"n":29}]')
    await p.route("**/rest/v1/qrd_total*", total)
    await p.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.pub-man,.pub-mini{display:none!important}';document.head.appendChild(s)})")
    await p.goto(base + chemin); await p.wait_for_load_state("networkidle"); await t.wait(1.2)

async def ouvrir(t, sel):
    if not await t.p.locator(sel).evaluate("e=>e.open"): await t.click(sel + " > summary", pause=.5); await t.wait(1)

async def qr_logo(t, base):
    p = t.p
    await qr_prep(t, base, "/")
    await t.chapitre("1. Le piège des QR codes « gratuits »")
    await t.cap("Beaucoup de sites coupent votre QR code au bout de 14 jours", "Puis demandent un abonnement pour le réactiver")
    await t.move(800, 300); await t.wait(4)
    await t.cap("Sur qrcodegratuit.org, il ne s'arrête jamais", "Gratuit, sans inscription : le lien est dans le dessin du code")
    await t.to("ul.promesse"); await t.wait(4)
    await t.chapitre("2. Entrer votre lien")
    await t.cap("Tapez l'adresse de votre site", "Le QR code apparaît tout de suite à droite")
    await t.typ("#f-url", "lapizzeriadumarche.fr", delay=60); await t.wait(3)
    await t.chapitre("3. Choisir les couleurs")
    await t.cap("Ouvrez « Couleurs » et choisissez un style")
    await ouvrir(t, "#plus")
    await t.click('[data-preset^="#7a1f3d"]', pause=.6); await t.wait(1.5)
    await t.click('[data-preset^="#b45309"]', pause=.6); await t.wait(2.5)
    await t.chapitre("4. Ajouter un logo")
    await t.cap("Ajoutez votre logo, ou une des icônes offertes", "Ici une pizza pour une pizzeria")
    await ouvrir(t, "#sec-logo")
    await t.to("#galerie"); await t.wait(1.5)
    await t.click('#galerie button[data-f="ic-pizza.svg"]', pause=.8); await t.wait(2.5)
    await t.chapitre("5. Formes et légende")
    await t.cap("Changez la forme des points et des coins")
    await ouvrir(t, "#sec-formes")
    await t.to("#s-dots"); await p.select_option("#s-dots", "dots"); await t.wait(1.5)
    await t.to("#s-eye"); await p.select_option("#s-eye", "dot"); await t.wait(2)
    await t.cap("Ajoutez un petit texte sous le code", "Par exemple « Scannez notre carte »")
    await ouvrir(t, "#sec-leg")
    if not await p.locator("#t-on").is_checked(): await t.click("#t-on"); await t.wait(.5)
    await t.click("#t-cap"); await p.keyboard.press("Control+A"); await p.keyboard.type("Scannez notre carte", delay=50); await t.wait(2.5)
    await t.chapitre("6. Télécharger")
    await t.cap("Téléchargez en PNG haute qualité ou en SVG pour l'imprimeur")
    await t.to("#dl-png"); await t.wait(3)
    await t.cap("Testez-le avec l'appareil photo de votre téléphone avant d'imprimer", "Il marchera pour toujours, même si le site disparaît")
    await t.wait(4.5)
    await t.cap("C'est fini : un QR code à vos couleurs, gratuit pour toujours", "qrcodegratuit.org")
    await t.wait(3.5)

async def qr_wifi(t, base):
    p = t.p
    await qr_prep(t, base, "/qr-code-wifi/")
    await t.chapitre("1. Le Wi-Fi sans dicter le mot de passe")
    await t.cap("Marre de dicter le mot de passe du Wi-Fi ?", "Vos invités scannent, et ils sont connectés")
    await t.move(800, 300); await t.wait(4)
    await t.cap("Allez sur qrcodegratuit.org, onglet « Wi-Fi »", "Gratuit, sans inscription")
    await t.to('[data-type="wifi"]'); await t.wait(2.5)
    await t.chapitre("2. Nom et mot de passe")
    await t.cap("Tapez le nom de votre réseau Wi-Fi", "Il est écrit sous votre box, souvent « SSID »")
    await t.typ("#f-ssid", "Livebox-Maison", delay=60); await t.wait(1.5)
    await t.cap("Puis le mot de passe, exactement comme sur la box", "Attention aux majuscules")
    await t.typ("#f-pass", "Soleil2026!", delay=70); await t.wait(1.5)
    await t.cap("Laissez la sécurité sur WPA, c'est le cas de presque toutes les box")
    await t.to("#f-sec"); await t.wait(3)
    await t.chapitre("3. Le personnaliser")
    await t.cap("Ajoutez l'icône Wi-Fi au centre")
    await ouvrir(t, "#sec-logo")
    await t.click('#galerie button[data-f="ic-wifi.svg"]', pause=.8); await t.wait(2)
    await t.cap("Et un texte sous le code")
    await ouvrir(t, "#sec-leg")
    if not await p.locator("#t-on").is_checked(): await t.click("#t-on"); await t.wait(.5)
    await t.click("#t-cap"); await p.keyboard.press("Control+A"); await p.keyboard.type("Wi-Fi invités", delay=50); await t.wait(2.5)
    await t.chapitre("4. Imprimer et afficher")
    await t.cap("Téléchargez-le et imprimez-le", "Sur le frigo, dans l'entrée, dans une chambre d'hôtes")
    await t.to("#dl-png"); await t.wait(3.5)
    await t.cap("Le mot de passe reste sur votre appareil", "Rien n'est envoyé : le QR code est créé dans votre navigateur")
    await t.wait(4)
    await t.cap("Vous changez le mot de passe de la box ?", "Refaites simplement un nouveau QR code, en 30 secondes")
    await t.wait(4)
    await t.cap("C'est fini : le Wi-Fi en un scan", "qrcodegratuit.org")
    await t.wait(3.5)

async def qr_masse(t, base):
    p = t.p
    await qr_prep(t, base, "/qr-code-en-masse/")
    await t.chapitre("1. Des dizaines de QR codes d'un coup")
    await t.cap("Un QR code par table, par produit ou par invité ?", "Créez-les tous d'un coup, gratuitement")
    await t.move(800, 300); await t.wait(4)
    await t.cap("Jusqu'à 1000 QR codes, depuis une liste ou un fichier Excel", "qrcodegratuit.org/qr-code-en-masse")
    await t.to("ul.promesse"); await t.wait(3.5)
    await t.chapitre("2. Coller votre liste")
    await t.cap("Une ligne par QR code", "Pour lui donner un nom : Nom;lien")
    lignes = "\n".join(f"Table {i};https://lapizzeriadumarche.fr/menu?table={i}" for i in range(1, 13))
    await t.click("#m-liste"); await p.keyboard.insert_text(lignes); await p.locator("#m-liste").dispatch_event("input"); await t.wait(3)
    await t.cap("Vous avez un fichier Excel ou CSV ?", "Onglet « Importer un fichier », puis choisissez la colonne")
    await t.to("#m-mode-f"); await t.wait(3)
    await t.chapitre("3. Le style")
    await t.cap("Choisissez la forme et le texte sous chaque code", "Ici le nom : Table 1, Table 2...")
    await t.to("#m-forme"); await p.select_option("#m-forme", "dots"); await t.wait(2)
    await t.to("#m-apercu"); await t.wait(3.5)
    await t.chapitre("4. Télécharger")
    await t.cap("Un fichier par QR code dans un ZIP", "En PNG jusqu'à 2048 px, ou en SVG pour l'imprimeur")
    await t.to("#m-zip"); await t.wait(3.5)
    await t.cap("Ou des planches A4 prêtes à imprimer, avec traits de coupe", "6, 12 ou 20 codes par page")
    await t.to("#m-grille"); await t.wait(1); await p.select_option("#m-grille", "2x3"); await t.wait(1.5)
    await t.click("#m-pdf", pause=.8); await t.wait(4)
    await t.cap("Tout est créé dans votre navigateur", "Votre liste n'est envoyée nulle part")
    await t.wait(4)
    await t.cap("Besoin de changer les liens après l'impression ?", "Choisissez « Dynamiques » : compte gratuit, avec les statistiques de scans")
    await t.to("#m-type-d"); await t.wait(4.5)
    await t.cap("C'est fini : tous vos QR codes en une minute", "qrcodegratuit.org")
    await t.wait(3.5)

async def cvlibre_cv_gratuit(t, base):
    # 14 déc 2026 : CV rempli à la main (site du 12 déc : 4 modèles, 4 couleurs), rien n'est simulé
    p = t.p; t.centre = True
    await p.goto(base + "/"); await t.wait(1.2)
    await t.chapitre("1. Ouvrir CVLibre")
    await t.cap("Un CV propre, gratuit, sans inscription", "cvlibre.com : pas de filigrane, pas de compte")
    await t.move(800, 420); await t.wait(3.5)
    await t.cap("Cliquez sur « Créer mon CV »")
    await t.click('a[href="/creer-un-cv/"]', pause=1)
    await p.wait_for_load_state("networkidle"); await t.wait(1.5)
    await t.cap("Vous avez déjà un CV ? Importez-le ici", "Sinon, remplissez les cases : c'est ce qu'on fait ici")
    await t.to("#ai-file-lab"); await t.wait(3.5)
    await t.chapitre("2. Vos coordonnées")
    await t.cap("Tapez votre nom et le poste visé", "L'aperçu à droite se met à jour en direct")
    await t.typ("#f-name", "Camille Martin", 45); await t.wait(.6)
    await t.typ("#f-title", "Vendeuse en prêt-à-porter", 40); await t.wait(.6)
    await t.typ("#f-email", "camille.martin@exemple.fr", 30)
    await t.typ("#f-phone", "06 12 34 56 78", 40)
    await t.typ("#f-city", "Lyon (69)", 45); await t.wait(1.5)
    await t.chapitre("3. Le profil")
    await t.cap("Deux ou trois phrases pour vous présenter", "Ce que vous faites, ce que vous cherchez")
    await t.typ("#f-summary", "Vendeuse depuis 4 ans en boutique de mode, à l'aise avec la clientèle et la caisse. Je cherche un poste de conseillère de vente à Lyon.", 18); await t.wait(1.5)
    await t.chapitre("4. Expérience et compétences")
    await t.cap("Ajoutez vos expériences, la plus récente en premier")
    await t.typ("#exp-0-role", "Vendeuse", 45)
    await t.typ("#exp-0-company", "Boutique de prêt-à-porter", 30)
    await t.typ("#exp-0-city", "Lyon", 45)
    await t.typ("#exp-0-from", "Sept. 2022", 45)
    await t.typ("#exp-0-to", "Aujourd'hui", 45)
    await t.typ("#exp-0-desc", "Accueil et conseil des clientes\nEncaissement et ouverture de la caisse\nMise en rayon et inventaires", 20); await t.wait(1.2)
    await t.cap("Une autre expérience ? « Ajouter » en un clic", "Pareil pour les formations et les langues")
    await t.to('[data-add="exp"]'); await t.wait(2.5)
    await t.cap("Vos compétences, séparées par des virgules")
    await t.typ("#f-skills", "Conseil client, Encaissement, Merchandising, Travail en équipe", 22); await t.wait(1.5)
    await t.chapitre("5. Modèle et couleur")
    await p.evaluate("scrollTo({top:0,behavior:'smooth'})"); await t.wait(1)
    await t.cap("Choisissez le modèle", "4 modèles, tous gratuits")
    for n in ("classique", "sobre", "moderne"):
        await t.click(f'[data-tpl="{n}"]:visible', pause=.5); await t.wait(2.2)
    await t.cap("Puis la couleur")
    sw = p.locator("#swatches button")
    for i in (1, 2, 0):
        if await sw.count() > i:
            bb = await sw.nth(i).bounding_box()
            if bb: await t.move(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2); await t.wait(.4); await sw.nth(i).click(); await t.wait(1.8)
    await t.chapitre("6. Télécharger en PDF")
    await t.cap("Cliquez sur « Télécharger en PDF »", "Sans filigrane, sans créer de compte")
    await t.to("#print"); await t.wait(3.5)
    await t.cap("Votre CV reste sur votre appareil", "Vous le retrouvez la prochaine fois sur le même navigateur")
    await t.wait(3.5)
    await t.cap("C'est fini : votre CV est prêt en quelques minutes", "cvlibre.com")
    await t.wait(3.5)

# ---------- PDF Démarches : modèle de lettre de résiliation (14 déc 2026) : tout se fait dans le navigateur ----------
async def pdfdemarches_resiliation(t, base):
    p = t.p; t.centre = True
    await p.goto(base + "/"); await p.wait_for_load_state("networkidle"); await t.wait(1.2)
    await t.chapitre("1. Trouver le modèle")
    await t.cap("Une lettre à écrire pour résilier un abonnement ?", "Sur pdfdemarches.fr, les modèles de lettres sont gratuits")
    await t.move(800, 420); await t.wait(3.5)
    await p.goto(base + "/modeles/lettre-resiliation/"); await p.wait_for_load_state("networkidle"); await t.wait(1.2)
    await t.cap("Ouvrez le modèle « Lettre de résiliation »", "Internet, téléphone, salle de sport, assurance, presse")
    await t.wait(3)
    await t.chapitre("2. Remplir la lettre")
    await t.cap("Remplissez les cases", "L'aperçu de la lettre se met à jour en direct")
    await t.typ("#f_nom", "Camille Martin", delay=45)
    await t.typ("#f_adresse", "12 rue des Lilas\n69003 Lyon", delay=35)
    await t.typ("#f_dest", "Box Internet Exemple\nService résiliation\nBP 1234, 75000 Paris", delay=30)
    await t.typ("#f_contrat", "abonnement internet", delay=40)
    await t.typ("#f_ref", "123456789", delay=45)
    await t.typ("#f_motif", "suite à mon déménagement", delay=40)
    await t.typ("#f_ville", "Lyon", delay=50)
    await t.wait(1)
    await t.chapitre("3. Vérifier l'aperçu")
    await t.cap("Relisez la lettre dans l'aperçu", "La date du jour est ajoutée toute seule")
    await t.to(".formbox .preview"); await t.wait(4.5)
    await t.chapitre("4. Signer")
    await t.cap("Signez avec le doigt ou la souris", "Ou laissez vide pour signer à la main après impression")
    cv = p.locator(".formbox canvas.pad").first
    await cv.evaluate("e=>e.scrollIntoView({block:'center'})"); await t.wait(.8)
    b = await cv.bounding_box()
    x0, y0 = b["x"] + b["width"] * .3, b["y"] + b["height"] * .6
    await t.move(x0, y0); await p.mouse.down()
    import math
    for i in range(60):
        a = i / 59
        await p.mouse.move(x0 + a * b["width"] * .35, y0 - math.sin(a * 9) * b["height"] * .22 - a * 10, steps=2)
    await p.mouse.up(); await t.wait(2)
    await t.chapitre("5. Créer le PDF")
    await t.cap("Cliquez sur « Créer le PDF »", "Rien n'est envoyé sur Internet : le PDF est créé sur votre appareil")
    try:
        async with p.expect_download(timeout=8000) as dl:
            await t.click(".formbox button.go", pause=.8)
        await t.wait(1)
    except Exception:
        await t.wait(1)
    await t.cap("Votre lettre est prête en PDF", "Envoyez-la en recommandé avec accusé de réception")
    await t.wait(4)
    await t.cap("Plus de 30 modèles gratuits : préavis, dépôt de garantie, réclamation...", "pdfdemarches.fr")
    await p.goto(base + "/modeles/"); await p.wait_for_load_state("networkidle"); await t.wait(1)
    await t.scroll(500); await t.wait(4)

# ---------- CVLibre : lettre de motivation gratuite (16 déc 2026) : modèle rempli dans le navigateur, sans IA ----------
async def cvlibre_lettre(t, base):
    p = t.p; t.centre = True
    await p.goto(base + "/lettre-de-motivation/"); await p.wait_for_load_state("networkidle"); await t.wait(1.2)
    await t.chapitre("1. Le poste visé")
    await t.cap("Une lettre de motivation gratuite, sans inscription", "cvlibre.com/lettre-de-motivation")
    await t.move(800, 400); await t.wait(3.2)
    await t.cap("Indiquez le poste et l'entreprise")
    await t.typ("#lt-job", "Conseillère de vente", 45)
    await t.typ("#lt-company", "Maison Rivoli", 45); await t.wait(1)
    await t.chapitre("2. Votre motivation")
    await t.cap("Pourquoi cette entreprise ?", "Une ou deux phrases sincères suffisent")
    await t.typ("#lt-why", "J'apprécie votre façon de conseiller chaque cliente et la qualité de vos collections", 20); await t.wait(.8)
    await t.typ("#lt-dispo", "dès le mois de janvier", 40); await t.wait(.8)
    await t.cap("Votre expérience et vos atouts")
    await t.typ("#lt-profile", "Vendeuse depuis 4 ans en boutique de mode, j'ai l'habitude d'accueillir, de conseiller et de fidéliser la clientèle", 18); await t.wait(1)
    await t.cap("Choisissez le ton de la lettre", "Classique, dynamique ou sobre")
    await t.to("#lt-tone"); await p.select_option("#lt-tone", "dynamique"); await t.wait(2)
    await t.chapitre("3. La lettre est prête")
    await t.cap("Cliquez sur « Préparer ma lettre »")
    await t.click("#lt-gen", pause=.8); await t.wait(2)
    await t.cap("La lettre est rédigée et mise en page", "Relisez-la : c'est votre lettre, modifiez tout ce que vous voulez")
    await t.wait(4)
    await t.typ("#lt-name", "Camille Martin", 45)
    await t.typ("#lt-contact", "Lyon (69)\n06 12 34 56 78\ncamille.martin@exemple.fr", 25)
    await t.typ("#lt-city", "Lyon", 45); await t.wait(1)
    await t.cap("Retouchez le texte directement ici", "L'aperçu se met à jour en direct")
    await t.to("#lt-body"); await t.wait(3.5)
    await t.chapitre("4. Télécharger en PDF")
    await t.cap("Cliquez sur « Télécharger en PDF »", "Sans filigrane, sans créer de compte")
    await t.to("#lt-print"); await t.wait(3.5)
    await t.cap("Et pour le CV qui va avec : « Créer mon CV »", "Le même outil gratuit, sur cvlibre.com")
    await t.wait(3.5)
    await t.cap("Votre lettre de motivation est prête en 3 minutes", "cvlibre.com")
    await t.wait(3.5)

SCEN = {"cvlibre_lettre": (cvlibre_lettre, {"cvlibre.consent": json.dumps({"t": 9e12, "v": "no"})}), "cvlibre_cv_gratuit": (cvlibre_cv_gratuit, {"cvlibre.consent": json.dumps({"t": 9e12, "v": "no"})}), "cvlibre_cv_ia": (cvlibre_cv_ia, {"cvlibre.consent": json.dumps({"t": 9e12, "v": "no"})}),
        "pdfdemarches_reduire_caf": (pdfdemarches_reduire_caf, {"pdfdem.consent": json.dumps({"t": 9e12, "v": "no"})}),
        "pdfdemarches_fusionner": (pdfdemarches_fusionner, {"pdfdem.consent": json.dumps({"t": 9e12, "v": "no"})}),
        "pdfdemarches_resiliation": (pdfdemarches_resiliation, {"pdfdem.consent": json.dumps({"t": 9e12, "v": "no"})}),
        "qr_logo": (qr_logo, {}), "qr_wifi": (qr_wifi, {}), "qr_masse": (qr_masse, {})}

async def main(name, port, out):
    os.makedirs(out, exist_ok=True)
    fn, ls = SCEN[name]
    base = f"http://localhost:{port}"
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport={"width": W, "height": H}, record_video_dir=out + "/raw", record_video_size={"width": W, "height": H}, locale="fr-FR")
        await ctx.add_init_script(JS)
        init = "".join(f"try{{localStorage.setItem({json.dumps(k)},{json.dumps(v)})}}catch(e){{}};" for k, v in ls.items())
        await ctx.add_init_script(init)
        # rien ne sort vers Internet : pubs, polices externes, statistiques
        await ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else (r.abort() if "railway.app" not in r.request.url else r.fallback()))
        p = await ctx.new_page(); t = T(p)
        await fn(t, base)
        await ctx.close(); await b.close()
    raw = glob.glob(out + "/raw/*.webm")[0]
    shutil.move(raw, out + "/rec.webm"); shutil.rmtree(out + "/raw")
    json.dump(t.chap, open(out + "/chapitres.json", "w"), ensure_ascii=False)
    print("ok", t.chap)

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], int(sys.argv[2]), sys.argv[3]))
