# Fin de la refonte « modèles de lettres » (10 déc 2026) : à lancer après refonte_lettres.py et accueil_lettres.py.
import os, re, datetime
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
os.chdir(SITE)
# 10 déc 2026 (Jeremy) : le CV et la lettre de motivation sont repartis sur cvlibre.com ; leurs pages ici sont des redirections, on ne les réécrit plus.
def W(p, s):
    if os.path.exists(p) and 'http-equiv="refresh"' in open(p, encoding="utf-8").read(): return
    W(p, s)

# 1. CV et lettre de motivation : même en-tête, pied de page, couleurs et police que le reste du site (assets/dm-site.css)
idx = open("index.html", encoding="utf-8").read()
H = re.search(r'<header class="top">.*?</header>', idx, re.S).group(0)
F = re.search(r"<footer>.*?</footer>", idx, re.S).group(0)
for p in ["creer-un-cv/index.html", "lettre-de-motivation/index.html"]:
    s = open(p, encoding="utf-8").read()
    # 10 déc 2026 : idempotent (avant, chaque passage ajoutait un <div class="dm-site"> de plus)
    s = re.sub(r'(?:<div class="dm-site">)*<header class="top">.*?</header>(?:</div>)*', lambda m: '<div class="dm-site">' + H + "</div>", s, count=1, flags=re.S)
    s = re.sub(r'(?:<div class="dm-site">)*<footer class="(?:foot|)">.*?</footer>(?:</div>)*', lambda m: '<div class="dm-site">' + F + "</div>", s, count=1, flags=re.S)
    s = re.sub(r"<style>#acc-btn,#after-acc.*?</style>", "<style>#acc-btn,#after-acc,#nav-acc,#nav-out,.mode-sw,#cty,.after-box:has(#after-don),[data-pass]{display:none!important}</style>", s, flags=re.S)
    if "dm-site.css" not in s: s = s.replace("</head>", '<link rel="stylesheet" href="/assets/dm-site.css?v=1">\n</head>', 1)
    W(p, s)

# 2. Plus de bulle d'assistant, de questions, d'avis d'agences ni de lettre des démarches
c = open("assets/consent.js", encoding="utf-8").read()
c = re.sub(r'    if \(!window\.dmNoAds\) \{ var as = document\.createElement\("script"\);[^\n]*assistant\.js[^\n]*\n', "    // 10 déc 2026 : bulle d'assistant retirée (site recentré sur les modèles de lettres)\n", c)
c = c.replace("try { poserAvis(); } catch (x) {} try { poserAidesLoc(); } catch (x) {} try { poserQuestion(); } catch (x) {} ", "/* 10 déc 2026 : questions, avis des agences et aides locales retirés */ ")
open("assets/consent.js", "w", encoding="utf-8").write(c)
a = open("assets/app.js", encoding="utf-8").read()
k = "    var foot = document.querySelector('footer .freres');\n    if (!foot || document.querySelector('.nl-box')) return;"
if "lettre des démarches retirée" not in a: a = a.replace(k, "    return; // 10 déc 2026 : lettre des démarches retirée\n" + k)
open("assets/app.js", "w", encoding="utf-8").write(a)

# 3. Nouvelles versions des scripts (cache), sitemap, fichier pour les IA, robots
pages = []
for r, _, fs in os.walk("."):
    for f in fs:
        if not f.endswith(".html"): continue
        p = os.path.join(r, f); s = open(p, encoding="utf-8").read(); o = s
        s = s.replace("consent.js?v=20261210a", "consent.js?v=20261210s").replace("consent.js?v=20261210m", "consent.js?v=20261210s").replace("consent.js?v=20261210q", "consent.js?v=20261210s").replace("consent.js?v=20261210r", "consent.js?v=20261210s").replace("app.js?v=13e", "app.js?v=13f")
        if s != o: W(p, s)
        if f == "index.html" and 'http-equiv="refresh"' not in s and not re.search(r'name="robots" content="[^"]*noindex', s):
            u = "/" + r[2:] + "/" if r != "." else "/"
            if not re.match(r"^/(compte|mes-documents|envoyer|courrier-ia)/", u): pages.append(u)
pages.sort(key=lambda u: (u != "/", not u.startswith("/modeles/"), u))
d = datetime.date.today().isoformat()
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>https://pdfdemarches.fr{u}</loc><lastmod>{d}</lastmod></url>\n" for u in pages) + "</urlset>\n")
mod = [u for u in pages if u.startswith("/modeles/") and u != "/modeles/"]
open("llms.txt", "w").write("# PDF Démarches\n\n> Modèles de lettres et de courriers gratuits, à remplir en ligne et à télécharger en PDF, sans inscription : résiliation, attestation sur l'honneur, autorisation parentale, procuration, préavis de logement, réclamation, recours CAF et CPAM. Le CV et la lettre de motivation sont sur cvlibre.com.\n\n## Modèles de lettres\n" + "".join(f"- https://pdfdemarches.fr{u}\n" for u in mod) + "\n## Emploi (sur CVLibre, site partenaire)\n- https://cvlibre.com/creer-un-cv/\n- https://cvlibre.com/lettre-de-motivation/\n\n## Résilier un abonnement, par marque\n" + "".join(f"- https://pdfdemarches.fr{u}\n" for u in pages if u.startswith("/resilier/")))
rb = open("robots.txt").read(); open("robots.txt", "w").write("\n".join(l for l in rb.split("\n") if "sitemap-news" not in l))
print(len(pages), "pages dans le sitemap")

# 4. Pas d'IA pour l'instant (Jeremy, 10 déc 2026 19h10) : ni dans les modèles, ni dans le CV, ni dans la lettre de motivation
f = open("assets/forms.js", encoding="utf-8").read().replace("var IA_ON = true;", "var IA_ON = false; // 10 déc 2026 : IA retirée pour l'instant")
f = f.replace("        box.appendChild(el('p', { class: 'note' }, 'Besoin de joindre une pièce d\\'identité dans le même fichier ? Utilisez <a href=\"/\">Fusionner des PDF</a>.'));\n", "")
open("assets/forms.js", "w", encoding="utf-8").write(f)
p = "creer-un-cv/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r'<script src="/cv-app/aibar\.js[^"]*" defer></script>\s*', "", s)
s = s.replace("[data-pass]{display:none!important}", "[data-pass],#tailor-open,.ai-actions,.ai-budget,details.fs:has(#ai-text),details:has(#tailor),#tailor{display:none!important}")
s = s.replace("Créer mon CV gratuit avec l'IA", "Créer mon CV gratuit en ligne").replace("avec l'IA", "en ligne")
W(p, s)
p = "lettre-de-motivation/index.html"; s = open(p, encoding="utf-8").read()
s = s.replace("Lettre de motivation gratuite avec l'IA", "Lettre de motivation gratuite").replace("<h1>Lettre de motivation avec l'IA</h1>", "<h1>Lettre de motivation gratuite</h1>")
s = s.replace("[data-pass]{display:none!important}", "[data-pass],.lt-card:has(#lt-ad),.lt-card:has(#lt-gen){display:none!important}")
s = re.sub(r'(<p class="lead">).*?(</p>)', r"\1Remplissez vos coordonnées, celles du recruteur et le texte de votre lettre, puis téléchargez-la en PDF, prête à envoyer.\2", s, count=1, flags=re.S)
s = s.replace('<textarea id="lt-body" rows="14" maxlength="6000"></textarea>', '<textarea id="lt-body" rows="14" maxlength="6000" placeholder="Madame, Monsieur,&#10;&#10;Votre annonce pour le poste de ... a retenu toute mon attention : ...&#10;&#10;Fort de ... ans d\'expérience en ..., j\'ai ...&#10;&#10;Rejoindre votre entreprise me permettrait de ...&#10;&#10;Je me tiens à votre disposition pour un entretien.&#10;&#10;Je vous prie d\'agréer, Madame, Monsieur, mes salutations distinguées."></textarea>')
W(p, s)
m = open("modeles/index.html", encoding="utf-8").read()
m = re.sub(r'<div class="box"><b>Option IA :</b>.*?</div>\s*', "", m, flags=re.S)
open("modeles/index.html", "w", encoding="utf-8").write(m)

# 5. Publicité AdSense (Jeremy, 10 déc 2026 21h46 : « mets la bannière AdSense, 1 par page ») : script dans le head de chaque page qui charge consent.js
#    (pas les redirections), une seule bannière par page placée par consent.js. Le CV reste sans pub (plantages sur iPhone, 8 déc).
c = open("assets/consent.js", encoding="utf-8").read()
c = re.sub(r"    abo = true; // SANS_PUB[^\n]*\n", "", c)
open("assets/consent.js", "w", encoding="utf-8").write(c)
ADS = '<script>(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1</script><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8638687738606649" crossorigin="anonymous"></script>'
for r, _, fs in os.walk("."):
    for f in fs:
        if not f.endswith(".html"): continue
        p = os.path.join(r, f); s = open(p, encoding="utf-8").read(); o = s
        if "/assets/consent.js" in s and "googlesyndication.com/pagead/js/adsbygoogle.js" not in s and 'http-equiv="refresh"' not in s:
            s = re.sub(r'(<script defer src="/assets/track\.js[^"]*"></script>)', lambda m: m.group(1) + ADS, s, count=1)
        if s != o: W(p, s)
p = "creer-un-cv/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r"<script>/\* 8 déc 2026 : sur iPhone[^<]*googlesyndication[^<]*</script>", "<script>window.dmNoAds=1</script>", s)
W(p, s)

# 6. Demande d'avis Trustpilot à chaque document téléchargé (Jeremy, 10 déc 2026 19h30), sans jamais bloquer le téléchargement
c = open("assets/consent.js", encoding="utf-8").read()
c = c.replace('if (Date.now() - t < 60 * 864e5 || document.getElementById("dm-avis")) return;', 'if (document.getElementById("dm-avis")) return; // 10 déc 2026 : à chaque document')
c = c.replace("if (window.dmAvis && Date.now() - dejaAvis >= 60 * 864e5) window.dmAvis(2500);", "if (window.dmAvis) window.dmAvis(2500);")
open("assets/consent.js", "w", encoding="utf-8").write(c)

# 7. CV présenté comme les modèles de lettres (fil d'Ariane, titre, introduction) et aperçu en direct sur téléphone (Jeremy, 10 déc 2026 19h32)
p = "creer-un-cv/index.html"; s = open(p, encoding="utf-8").read()
if 'class="crumbs"' not in s:
    s = s.replace('<h1 class="sr-only" style="position:absolute;left:-9999px">Créer mon CV</h1>',
        '<nav class="crumbs cv-crumbs" aria-label="Fil d\'Ariane"><a href="/">Accueil</a> › <span>Créer mon CV</span></nav>'
        '<h1 class="cv-h1">Créer mon CV gratuit</h1><p class="cv-lead">Remplissez vos informations, votre CV se met en page en direct. Téléchargez-le en PDF, sans inscription et sans filigrane.</p><p id="dm-compteur" class="cv-lead" style="color:#17633C;font-weight:600;font-size:1rem" hidden></p>', 1)
if "cv-mini" not in s:
    s = s.replace("</body>", '''<style>.cv-crumbs{font-size:15px;color:var(--ink-2);margin:16px 0 6px}.cv-crumbs a{color:var(--ink-2)}.cv-h1{font-family:var(--head);font-size:2rem;line-height:1.15;margin:4px 0 8px}.cv-lead{font-size:1.1rem;color:var(--ink-2);margin:0 0 14px}
@media (max-width:960px){body[data-tab="edit"] .preview-col{display:block!important;position:fixed;right:10px;bottom:92px;width:118px;height:190px;z-index:45;background:#fff;border-radius:8px;box-shadow:0 6px 24px rgba(23,32,51,.28);overflow:hidden;cursor:pointer}
body[data-tab="edit"] .preview-col>*:not(.preview-outer){display:none!important}body[data-tab="edit"] .preview-outer{padding:0!important;border:0!important;border-radius:0!important;max-height:168px;overflow:hidden}
body[data-tab="edit"] .preview-col::after{content:"Aperçu";position:absolute;left:0;right:0;bottom:0;background:rgba(23,32,51,.85);color:#fff;font:700 12px/1.9 var(--body);text-align:center}}</style>
<script>/* cv-mini : aperçu en direct en miniature pendant la saisie sur téléphone ; un appui ouvre l'aperçu complet */(function(){var c=document.querySelector(".preview-col");if(!c)return;c.addEventListener("click",function(e){if(document.body.getAttribute("data-tab")!=="edit")return;e.preventDefault();var t=document.getElementById("tab-view");if(t)t.click();window.scrollTo(0,0)},true);function r(){try{window.dispatchEvent(new Event("resize"))}catch(x){}}setTimeout(r,300);setTimeout(r,1200);document.addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("#tab-edit,#tab-view"))setTimeout(r,60)})})();</script>
</body>''', 1)
W(p, s)
p = "creer-un-cv/index.html"; s = open(p, encoding="utf-8").read()
s = s.replace('<small style="display:block;margin-top:4px;font-size:12px;color:#5b6472">Lien trop long ? Raccourcissez-le gratuitement avec Hoplien</small>', "")
s = s.replace("details:has(#tailor),#tailor{display:none!important}", "details:has(#tailor),#tailor,.rw{display:none!important}")
W(p, s)
