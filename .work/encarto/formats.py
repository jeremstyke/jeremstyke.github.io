# Génère la page « Nos formats » d'Encarto (encarto/formats/ et encarto/en/formats/), 6 déc 2026.
# Reprend les textes et le style de l'accueil (accueil.py). Lancer : python3 .work/encarto/formats.py
import os, html

ICI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(ICI, "accueil.py"), encoding="utf-8").read()
ns = {"__file__": os.path.join(ICI, "accueil.py")}
exec(src[: src.index("for i, dst in")], ns)  # T, CSS sans générer l'accueil
T, CSS, ROOT = ns["T"], ns["CSS"], ns["ROOT"]

F = {
 "title": ("Nos formats publicitaires : encart, emplacement, flottant, plein écran | Encarto", "Our ad formats: in-article, slot, floating, full screen | Encarto"),
 "desc": ("Les 4 formats d'Encarto en image : encart dans l'article, emplacement au choix (barre latérale), encart flottant et plein écran. Prix, fréquence et réglages.",
          "Encarto's 4 formats in pictures: in-article ad, chosen slot (sidebar), floating ad and full screen. Prices, frequency and settings."),
 "h1": ("Nos formats", "Our formats"),
 "lead": ("Une même annonce s'affiche dans 4 formats. L'annonceur la crée une fois, l'éditeur choisit les formats qu'il accepte sur chaque site. Un seul code suffit sur le site.",
          "One ad shows in 4 formats. The advertiser creates it once, the publisher chooses the formats it accepts on each website. One code is enough on the site."),
 "ex": ("Exemple", "Example"), "voir": ("Voir en vrai sur cette page", "See it live on this page"),
 "prix": ("Prix", "Price"), "ou": ("Où", "Where"), "quand": ("Quand", "When"), "regl": ("Réglage", "Setting"),
 "f1t": ("Encart dans l'article", "In-article ad"),
 "f1p": ("Le format de base. L'encart se place tout seul entre deux paragraphes, là où le lecteur lit vraiment. Il reprend la police et les couleurs du site.",
         "The basic format. The ad places itself between two paragraphs, where the reader is actually reading. It uses the site's font and colors."),
 "f1": (["Dans le texte des articles, 1 à 3 par page selon la longueur", "À chaque page, seulement s'il y a une annonce à montrer", "Le prix fixé par l'annonceur, dès 1 € les 1000 affichages", "Placement automatique, nombre d'encarts par page au choix"],
        ["In the text of articles, 1 to 3 per page depending on length", "On every page, only when there is an ad to show", "The price set by the advertiser, from €1 per 1,000 impressions", "Automatic placement, number of ads per page as you like"]),
 "f2t": ("À l'emplacement de votre choix", "In the slot of your choice"),
 "f2p": ("L'éditeur décide exactement où va l'encart : barre latérale, sous un outil, en bas de page. L'encart s'adapte à la largeur de la place qu'on lui donne.",
         "The publisher decides exactly where the ad goes: sidebar, under a tool, bottom of the page. The ad adapts to the width of the space it gets."),
 "f2": (["Partout où l'éditeur colle la ligne ci-dessous, jusqu'à 3 par page", "À chaque page qui contient un emplacement", "Le prix fixé par l'annonceur", "Placement manuel : seulement aux emplacements"],
        ["Wherever the publisher pastes the line below, up to 3 per page", "On every page that has a slot", "The price set by the advertiser", "Manual placement: only in the slots"]),
 "f3t": ("Encart flottant", "Floating ad"),
 "f3p": ("Une petite barre en bas ou en haut de l'écran, au choix de l'éditeur, avec l'image et le titre de l'annonce. Elle reste visible pendant la lecture, sans cacher le contenu, et se ferme d'un geste.",
         "A small bar at the bottom or top of the screen, as the publisher prefers, with the ad's image and title. It stays visible while reading, without hiding the content, and closes in one tap."),
 "f3": (["En bas ou en haut de l'écran, sur toutes les pages du site", "Après un petit défilement ; fermé, il ne revient plus de la visite", "Un affichage compte double : 2 fois le prix", "À activer par l'éditeur, désactivé par défaut"],
        ["At the bottom or top of the screen, on every page of the site", "After a little scrolling; once closed, it does not come back during the visit", "An impression counts double: 2 times the price", "Turned on by the publisher, off by default"]),
 "f4t": ("Plein écran entre deux pages", "Full screen between two pages"),
 "f4p": ("L'annonce prend tout l'écran quand le visiteur change de page. Le format le plus visible, réservé aux moments de transition pour ne pas couper la lecture.",
         "The ad takes the whole screen when the visitor changes page. The most visible format, kept for transitions so reading is not interrupted."),
 "f4": (["Au chargement d'une page, jamais sur la première page vue", "1 fois par visite, ou toutes les 2, 3, 5 ou 10 pages", "Un affichage compte double : 2 fois le prix", "À activer par l'éditeur, fréquence au choix, fermable tout de suite"],
        ["When a page loads, never on the first page viewed", "Once per visit, or every 2, 3, 5 or 10 pages", "An impression counts double: 2 times the price", "Turned on by the publisher, frequency of your choice, closable right away"]),
 "code": ("Ligne à coller pour un emplacement :", "Line to paste for a slot:"),
 "fin_h": ("Un seul code pour tout", "One code for everything"),
 "fin_p": ("L'éditeur colle une ligne sur son site, puis choisit dans son espace le placement et les formats de chaque site, à tout moment. L'annonceur peut refuser le flottant et le plein écran en décochant une case.",
           "The publisher pastes one line on the website, then chooses the placement and formats of each site in the dashboard, at any time. The advertiser can refuse floating and full screen by unticking a box."),
 "fermer": ("Fermer", "Close"),
}

PCSS = """
.fh{padding:56px 0 8px}.fh h1{max-width:none}
.fx{display:grid;gap:28px;padding:44px 0;border-top:1px solid var(--line);align-items:center}
.fx h2{margin:0 0 10px}.fx p{margin:0 0 14px;max-width:34em}
.fx dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0 0 16px;font-size:15px}
.fx dt{font-weight:600;color:var(--ink)}.fx dd{margin:0}
.code{display:block;background:#111827;color:#fff;border-radius:8px;padding:10px 12px;font:13px/1.5 ui-monospace,Menlo,monospace;overflow-wrap:anywhere;margin:6px 0 0}
.tel{position:relative;width:250px;height:460px;margin:0 auto;border:10px solid #111827;border-radius:34px;background:#fff;overflow:hidden;padding:30px 14px 14px}
.tel .ln{height:7px;margin:0 0 9px}.tel h4{margin:0 0 12px;font-size:13px;color:var(--ink)}
.tel .encarto{margin:10px 0 14px}.tel .enc-b{padding:8px 10px 10px}.tel .enc-t{font-size:12.5px}.tel .enc-x{font-size:11px;margin:0 0 6px}.tel .enc-c{font-size:11px;padding:4px 9px}.tel .enc-o{font-size:9px;top:6px;right:6px}
.large{width:100%;max-width:520px;margin:0 auto;border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;grid-template-columns:1fr 150px;gap:16px;background:#fff}
.large .encarto{margin:0}.large .enc-b{padding:8px 10px 10px}.large .enc-t{font-size:12.5px}.large .enc-x{font-size:11px;margin:0 0 6px}.large .enc-c{font-size:11px;padding:4px 9px}.large .enc-o{font-size:9px;top:6px;right:6px}
.large .ln{height:7px;margin:0 0 9px}
.fl{position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:8px;align-items:center;padding:6px 30px 6px 6px;background:#fff;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.22);color:#111;text-decoration:none}
.fl img{width:66px;height:35px;object-fit:cover;border-radius:5px;flex:none}.fl small{display:block;font-size:9px;opacity:.65}.fl strong{display:block;font-size:11px;line-height:1.25}
.fl .x{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:20px;height:20px;border-radius:50%;background:#F3F4F6;font-size:11px;line-height:20px;text-align:center}
.pe{position:absolute;inset:0;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:12px}
.pe-c{width:100%;background:#fff;border-radius:12px;overflow:hidden}.pe-h{display:flex;justify-content:flex-end;padding:6px}
.pe-h span{background:#111;color:#fff;border-radius:999px;padding:4px 10px;font-size:10px;font-weight:600}
.pe .encarto{margin:0;border:0;border-radius:0;box-shadow:none;background:#fff}
.voir{margin:4px 0 0;font:inherit;font-weight:600;font-size:14px;color:var(--br);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline}
/* démonstrations en vrai (mêmes règles que e.js) */
.enc-fl{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);width:calc(100% - 16px);max-width:560px;z-index:2147483000;background:#fff;color:#111;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25)}
.enc-fl a{display:flex;gap:10px;align-items:center;padding:8px 40px 8px 8px;color:inherit;text-decoration:none}
.enc-fl img{width:96px;height:50px;object-fit:cover;border-radius:7px;flex:none}
.enc-fl .l{display:block;font-size:11px;opacity:.65}.enc-fl .t{display:block;font-weight:700;font-size:14px;line-height:1.25}
.enc-fl button{position:absolute;top:4px;right:4px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(0,0,0,.06);color:#111;font-size:18px;line-height:1;cursor:pointer}
.enc-pe{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:16px}
.enc-pe-c{width:100%;max-width:440px;background:#fff;color:#111;border-radius:14px;overflow:hidden}
.enc-pe-h{display:flex;justify-content:flex-end;padding:8px}.enc-pe-h button{border:0;background:#111;color:#fff;border-radius:999px;padding:7px 14px;font:600 13px system-ui,sans-serif;cursor:pointer}
.enc-pe .encarto{margin:0;border:0;border-radius:0;box-shadow:none;background:#fff}
.enc-pe a.enc-a{color:#111;text-decoration:none}.enc-pe .enc-x{color:#374151}
@media(min-width:820px){.fx{grid-template-columns:1fr 1fr;gap:48px}.fx.rev>div:first-child{order:2}}
"""


def page(i):
    t = lambda k: T[k][i]
    f = lambda k: F[k][i]
    root = "../" if i == 0 else "../../"
    here_fr, here_en = ("./", "../en/formats/") if i == 0 else ("../../formats/", "./")
    img1 = root + ("pub-annoncer.png" if i == 0 else "pub-annoncer-en.png")
    img2 = root + ("pub-gagner.png" if i == 0 else "pub-gagner-en.png")
    def ad(ti, tx, c, im):
        return (f'<aside class="encarto"><span class="enc-a"><span class="enc-i"><img src="{im}" alt="" loading="lazy"><span class="enc-o">{t("ad_label")}</span></span>'
                f'<span class="enc-b"><span class="enc-t">{ti}</span><span class="enc-x">{tx}</span><span class="enc-c">{c}</span></span></span></aside>')
    A1 = ad(t("ad1t"), t("ad1x"), t("ad1c"), img1)
    A2 = ad(t("ad2t"), t("ad2x"), t("ad2c"), img2)
    lines = lambda ws: "".join(f'<div class="ln" style="width:{w}%"></div>' for w in ws)
    def bloc(id_, titre, para, liste, demo, rev=False, extra=""):
        lab = [f("ou"), f("quand"), f("prix"), f("regl")]
        dl = "".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in zip(lab, liste))
        return (f'<section class="fx{" rev" if rev else ""}" id="{id_}"><div><h2>{titre}</h2><p>{para}</p><dl>{dl}</dl>{extra}</div>'
                f'<div aria-hidden="true">{demo}</div></section>')
    d1 = f'<div class="tel"><h4>{t("art_title")}</h4>{lines([95,100,80,92])}{A1}{lines([100,88,96,70])}</div>'
    d2 = f'<div class="large"><div>{lines([90,100,75,96,100,84,92,60,100,80])}</div><div>{A2}</div></div>'
    d3 = (f'<div class="tel"><h4>{t("art_title")}</h4>{lines([95,100,80,92,100,70,96,100,88,96,74,100,90,66,98,82])}'
          f'<span class="fl"><img src="{img1}" alt=""><span><small>{t("ad_label")}</small><strong>{t("ad1t")}</strong></span><span class="x">✕</span></span></div>')
    d4 = (f'<div class="tel"><h4>{t("art_title")}</h4>{lines([95,100,80,92,100,70,96,100,88,96,74,100])}'
          f'<div class="pe"><div class="pe-c"><div class="pe-h"><span>{f("fermer")} ✕</span></div>{A1}</div></div></div>')
    voir = lambda k: f'<button type="button" class="voir" data-voir="{k}">{f("voir")}</button>'
    code = f'<p style="margin:0;font-size:14px">{f("code")}</p><code class="code">&lt;div data-encarto-place&gt;&lt;/div&gt;</code>'
    corps = (bloc("article", f("f1t"), f("f1p"), f("f1"), d1)
             + bloc("emplacement", f("f2t"), f("f2p"), f("f2"), d2, True, code)
             + bloc("flottant", f("f3t"), f("f3p"), f("f3"), d3, False, voir("fl"))
             + bloc("plein-ecran", f("f4t"), f("f4p"), f("f4"), d4, True, voir("pe")))
    lang = (f'<a href="{here_fr}" hreflang="fr" lang="fr"{" class=on" if i == 0 else ""}>FR</a><span class="sep">|</span>'
            f'<a href="{here_en}" hreflang="en" lang="en"{" class=on" if i == 1 else ""}>EN</a>')
    canon = "https://jeremstyke.github.io/encarto/" + ("formats/" if i == 0 else "en/formats/")
    return f"""<!doctype html>
<html lang="{t('lang')}">
<head>
<meta charset="utf-8">
<script>/* Encarto : langue du visiteur (FR si navigateur en français, sinon EN), choix mémorisé */(function(){{var k='enc_lang',m=location.pathname.match(/^(.*?\\/encarto\\/)(en\\/)?(.*)$/);if(!m)return;var en=!!m[2],fr=m[1]+m[3],enu=m[1]+'en/'+m[3],q=location.search+location.hash;function lier(){{document.querySelectorAll('a[data-l]').forEach(function(a){{var e=a.getAttribute('data-l')==='en';a.href=(e?enu:fr)+q;if(e===en)a.className='on'}})}}document.addEventListener('click',function(e){{var a=e.target.closest&&e.target.closest('a[hreflang]');if(a)try{{localStorage.setItem(k,a.getAttribute('hreflang'))}}catch(x){{}}}},true);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lier);else lier();try{{if(localStorage.getItem(k)||/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent))return}}catch(x){{return}}var l=((navigator.languages&&navigator.languages[0])||navigator.language||'fr').slice(0,2).toLowerCase();if(l!=='fr'&&!en)location.replace(enu+q);else if(l==='fr'&&en)location.replace(fr+q)}})();</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{f('title')}</title>
<meta name="description" content="{html.escape(f('desc'))}">
<link rel="canonical" href="{canon}">
<link rel="alternate" hreflang="fr" href="https://jeremstyke.github.io/encarto/formats/">
<link rel="alternate" hreflang="en" href="https://jeremstyke.github.io/encarto/en/formats/">
<meta property="og:title" content="{html.escape(f('title'))}">
<meta property="og:description" content="{html.escape(f('desc'))}">
<meta property="og:image" content="https://jeremstyke.github.io/encarto/og.png">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='2' y='6' width='28' height='20' rx='5' fill='%230E7C6B'/%3E%3Crect x='8' y='12' width='16' height='2.5' rx='1.2' fill='%23fff'/%3E%3Crect x='8' y='17.5' width='16' height='2.5' rx='1.2' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}{PCSS}</style>
</head>
<body>
<header class="top"><div class="w">
<a class="logo" href="../"><i aria-hidden="true"></i>encarto</a>
<div class="r">{lang}<a href="../compte/" style="margin-left:6px">{t('login')}</a></div>
</div></header>
<main><div class="w">
<div class="fh"><h1>{f('h1')}</h1><p class="lead">{f('lead')}</p></div>
{corps}
<section class="sc" style="padding:44px 0 56px"><h2 style="margin-bottom:8px">{f('fin_h')}</h2><p style="margin:0 0 20px;max-width:40em">{f('fin_p')}</p>
<div class="ctas"><a class="bt p" href="../compte/">{t('cta_adv')}</a><a class="bt o" href="../editeur/">{t('cta_pub')}</a></div></section>
</div></main>
<footer><div class="w">
<span>Encarto</span>
<nav><a href="../">{'Accueil' if i == 0 else 'Home'}</a><a href="../compte/">{t('ft_adv2')}</a><a href="../editeur/">{t('ft_pub2')}</a><a href="../parrainage/">{t('ft_ref')}</a><a href="../mentions-legales/">{t('ft_legal')}</a></nav>
</div></footer>
<script>
(function(){{
  var IMG={img1!r},LAB={t('ad_label')!r},TI={t('ad1t')!r},TX={t('ad1x')!r},CTA={t('ad1c')!r},FER={f('fermer')!r},LIEN='../compte/';
  function el(t,c,x){{var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}}
  function carte(){{var box=el('aside','encarto'),a=el('a','enc-a');a.href=LIEN;var fr=el('span','enc-i'),im=el('img');im.src=IMG;im.alt='';fr.appendChild(im);fr.appendChild(el('span','enc-o',LAB));a.appendChild(fr);
    var b=el('span','enc-b');b.appendChild(el('span','enc-t',TI));b.appendChild(el('span','enc-x',TX));b.appendChild(el('span','enc-c',CTA));a.appendChild(b);box.appendChild(a);return box}}
  function flottant(){{if(document.querySelector('.enc-fl'))return;var w=el('aside','enc-fl'),a=el('a'),x=el('button','','\\u2715');a.href=LIEN;x.type='button';x.setAttribute('aria-label',FER);
    var im=el('img');im.src=IMG;im.alt='';a.appendChild(im);var s=el('span');s.appendChild(el('span','l',LAB));s.appendChild(el('span','t',TI));a.appendChild(s);w.appendChild(a);w.appendChild(x);
    x.onclick=function(){{w.remove()}};document.body.appendChild(w)}}
  function plein(){{var o=el('div','enc-pe'),c=el('div','enc-pe-c'),h=el('div','enc-pe-h'),x=el('button','',FER+'  \\u2715');x.type='button';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',LAB);
    h.appendChild(x);c.appendChild(h);c.appendChild(carte());o.appendChild(c);var ov=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
    function fermer(){{o.remove();document.documentElement.style.overflow=ov;document.removeEventListener('keydown',esc)}}function esc(e){{if(e.key==='Escape')fermer()}}
    x.onclick=fermer;o.addEventListener('click',function(e){{if(e.target===o)fermer()}});document.addEventListener('keydown',esc);document.body.appendChild(o);x.focus()}}
  document.querySelectorAll('[data-voir]').forEach(function(b){{b.onclick=function(){{b.dataset.voir==='fl'?flottant():plein()}}}});
}})();
</script>
<script src="/encarto/ia.js" defer></script>
</body>
</html>
"""


for i, dst in ((0, "formats/index.html"), (1, "en/formats/index.html")):
    p = os.path.join(ROOT, dst)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(page(i))
print("formats FR et EN générés")
