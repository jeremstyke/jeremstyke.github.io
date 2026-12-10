# Fin de la refonte « modèles de lettres » (10 déc 2026) : à lancer après refonte_lettres.py et accueil_lettres.py.
import os, re, datetime
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
os.chdir(SITE)

# 1. CV et lettre de motivation : même en-tête, pied de page, couleurs et police que le reste du site (assets/dm-site.css)
idx = open("index.html", encoding="utf-8").read()
H = re.search(r'<header class="top">.*?</header>', idx, re.S).group(0)
F = re.search(r"<footer>.*?</footer>", idx, re.S).group(0)
for p in ["creer-un-cv/index.html", "lettre-de-motivation/index.html"]:
    s = open(p, encoding="utf-8").read()
    s = re.sub(r'<header class="top">.*?</header>', lambda m: '<div class="dm-site">' + H + "</div>", s, count=1, flags=re.S)
    s = re.sub(r'<footer class="foot">.*?</footer>', lambda m: '<div class="dm-site">' + F + "</div>", s, count=1, flags=re.S)
    s = re.sub(r"<style>#acc-btn,#after-acc.*?</style>", "<style>#acc-btn,#after-acc,#nav-acc,#nav-out,.mode-sw,#cty,.after-box:has(#after-don),[data-pass]{display:none!important}</style>", s, flags=re.S)
    if "dm-site.css" not in s: s = s.replace("</head>", '<link rel="stylesheet" href="/assets/dm-site.css?v=1">\n</head>', 1)
    open(p, "w", encoding="utf-8").write(s)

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
        s = s.replace("consent.js?v=20261210a", "consent.js?v=20261210m").replace("app.js?v=13e", "app.js?v=13f")
        if s != o: open(p, "w", encoding="utf-8").write(s)
        if f == "index.html" and 'http-equiv="refresh"' not in s and not re.search(r'name="robots" content="[^"]*noindex', s):
            u = "/" + r[2:] + "/" if r != "." else "/"
            if not re.match(r"^/(compte|mes-documents|envoyer|courrier-ia)/", u): pages.append(u)
pages.sort(key=lambda u: (u != "/", not u.startswith("/modeles/"), u))
d = datetime.date.today().isoformat()
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>https://pdfdemarches.fr{u}</loc><lastmod>{d}</lastmod></url>\n" for u in pages) + "</urlset>\n")
mod = [u for u in pages if u.startswith("/modeles/") and u != "/modeles/"]
open("llms.txt", "w").write("# PDF Démarches\n\n> Modèles de lettres et de courriers gratuits, à remplir en ligne et à télécharger en PDF, sans inscription : résiliation, attestation sur l'honneur, autorisation parentale, procuration, préavis de logement, réclamation, recours CAF et CPAM. Aussi un créateur de CV et une lettre de motivation gratuits.\n\n## Modèles de lettres\n" + "".join(f"- https://pdfdemarches.fr{u}\n" for u in mod) + "\n## Emploi\n- https://pdfdemarches.fr/creer-un-cv/\n- https://pdfdemarches.fr/lettre-de-motivation/\n\n## Courrier reçu\n- https://pdfdemarches.fr/comprendre-un-courrier/\n")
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
open(p, "w", encoding="utf-8").write(s)
p = "lettre-de-motivation/index.html"; s = open(p, encoding="utf-8").read()
s = s.replace("Lettre de motivation gratuite avec l'IA", "Lettre de motivation gratuite").replace("<h1>Lettre de motivation avec l'IA</h1>", "<h1>Lettre de motivation gratuite</h1>")
s = s.replace("[data-pass]{display:none!important}", "[data-pass],.lt-card:has(#lt-ad),.lt-card:has(#lt-gen){display:none!important}")
s = re.sub(r'(<p class="lead">).*?(</p>)', r"\1Remplissez vos coordonnées, celles du recruteur et le texte de votre lettre, puis téléchargez-la en PDF, prête à envoyer.\2", s, count=1, flags=re.S)
s = s.replace('<textarea id="lt-body" rows="14" maxlength="6000"></textarea>', '<textarea id="lt-body" rows="14" maxlength="6000" placeholder="Madame, Monsieur,&#10;&#10;Votre annonce pour le poste de ... a retenu toute mon attention : ...&#10;&#10;Fort de ... ans d\'expérience en ..., j\'ai ...&#10;&#10;Rejoindre votre entreprise me permettrait de ...&#10;&#10;Je me tiens à votre disposition pour un entretien.&#10;&#10;Je vous prie d\'agréer, Madame, Monsieur, mes salutations distinguées."></textarea>')
open(p, "w", encoding="utf-8").write(s)
m = open("modeles/index.html", encoding="utf-8").read()
m = re.sub(r'<div class="box"><b>Option IA :</b>.*?</div>\s*', "", m, flags=re.S)
open("modeles/index.html", "w", encoding="utf-8").write(m)

# 5. Pas de publicité pour l'instant (Jeremy, 10 déc 2026 19h10) : plus de script AdSense, ni de fenêtre cookies
c = open("assets/consent.js", encoding="utf-8").read()
if "SANS_PUB" not in c:
    c = c.replace("    window.dmAbonne = abo;\n", "    window.dmAbonne = abo;\n    abo = true; // SANS_PUB : 10 déc 2026, pas de pub ni de fenêtre cookies pour l'instant (remettre pour relancer AdSense)\n")
open("assets/consent.js", "w", encoding="utf-8").write(c)
for r, _, fs in os.walk("."):
    for f in fs:
        if not f.endswith(".html"): continue
        p = os.path.join(r, f); s = open(p, encoding="utf-8").read(); o = s
        s = s.replace("<script>(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1</script>", "")
        s = re.sub(r'<script async src="https://pagead2\.googlesyndication\.com/[^"]*" crossorigin="anonymous"></script>', "", s)
        s = re.sub(r'<ins class="adsbygoogle".*?</ins>\s*(<script>\(adsbygoogle[^<]*</script>)?', "", s, flags=re.S)
        if s != o: open(p, "w", encoding="utf-8").write(s)
p = "creer-un-cv/index.html"; s = open(p, encoding="utf-8").read()
s = re.sub(r"<script>/\* 8 déc 2026 : sur iPhone[^<]*googlesyndication[^<]*</script>", "<script>window.dmNoAds=1</script>", s)
open(p, "w", encoding="utf-8").write(s)

# 6. Demande d'avis Trustpilot à chaque document téléchargé (Jeremy, 10 déc 2026 19h30), sans jamais bloquer le téléchargement
c = open("assets/consent.js", encoding="utf-8").read()
c = c.replace('if (Date.now() - t < 60 * 864e5 || document.getElementById("dm-avis")) return;', 'if (document.getElementById("dm-avis")) return; // 10 déc 2026 : à chaque document')
c = c.replace("if (window.dmAvis && Date.now() - dejaAvis >= 60 * 864e5) window.dmAvis(2500);", "if (window.dmAvis) window.dmAvis(2500);")
open("assets/consent.js", "w", encoding="utf-8").write(c)
