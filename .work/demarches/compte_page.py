# 29 nov 2026 : page /compte/ (compte payant PDF Démarches), à partir du gabarit d'un guide. noindex.
import re, html
ROOT = "site/"
s = open(ROOT + "guides/contacter-la-caf/index.html").read()
URL = "https://pdfdemarches.fr/compte/"
T = "Mon compte PDF Démarches : IA sans limite et sans publicité"
D = "Le compte PDF Démarches : l'IA sans limite pour vos lettres et vos courriers, pas de publicité, vos documents gardés et chiffrés. 7 jours gratuits."
E = lambda x: html.escape(x, quote=True)
s = re.sub(r"<title>.*?</title>", "<title>" + html.escape(T, quote=False) + "</title>", s)
for k in ['name="description"', 'property="og:description"']:
    s = re.sub(r'(<meta ' + k + r' content=")[^"]*', lambda m: m.group(1) + E(D), s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(T), s)
s = s.replace("https://pdfdemarches.fr/guides/contacter-la-caf/", URL).replace("og/guides-contacter-la-caf.png", "og/accueil.png")
s = s.replace('href="../../', 'href="../').replace('src="../../', 'src="../')
s = re.sub(r'<meta name="robots"[^>]*>', '', s)
s = s.replace("<title>", '<meta name="robots" content="noindex"><title>', 1)
s = re.sub(r'<script type="application/ld\+json">.*?</script>', '', s, flags=re.S)
s = re.sub(r'<nav class="crumbs".*?</nav>', '<nav class="crumbs" aria-label="Fil d\'Ariane"><a href="../">Accueil</a> › <span>Mon compte</span></nav>', s, count=1, flags=re.S)
s = re.sub(r"<h1>.*?</h1>", "<h1>Mon compte</h1>", s)
s = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">L\'IA sans limite pour vos lettres et vos courriers, pas de publicité, et tous vos documents sauvegardés sur tous vos appareils, lisibles par vous seul.</p>
<p><b>Le compte est totalement facultatif.</b> Tous les outils PDF, les modèles et les calculateurs restent gratuits et sans inscription.</p>', s, count=1, flags=re.S)
CSS = "<style>.cpt-card{background:#fff;border:1px solid #dfe5ee;border-radius:14px;padding:18px;margin:0 0 16px}.cpt-card h2{margin:0 0 8px;font-size:1.2rem}.cpt-in{width:100%;box-sizing:border-box;font:inherit;font-size:1.05rem;padding:12px;border:1px solid #c9d1de;border-radius:10px;margin:6px 0 12px}.cpt-code{font-size:1.6rem;letter-spacing:8px;text-align:center}.cpt-chk{display:flex;gap:10px;align-items:flex-start;margin:6px 0 14px;font-size:.95rem}.cpt-chk input{margin-top:4px;width:20px;height:20px;flex:none}.cpt-m{min-height:1.2em;color:#5b6475}.cpt-lien{background:none;border:0;padding:6px 0;color:#2350B8;text-decoration:underline;font:inherit;cursor:pointer;display:block}.cpt-cle{font:700 1.02rem/1.4 ui-monospace,Menlo,Consolas,monospace;background:#F4F7FD;border:2px dashed #2350B8;border-radius:12px;padding:14px;text-align:center;white-space:nowrap;overflow-x:auto;letter-spacing:.5px}.cpt-row{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.cpt-sec{font:inherit;font-weight:600;padding:9px 14px;border-radius:10px;border:1px solid #c9d1de;background:#fff;cursor:pointer}.cpt-danger{font:inherit;font-weight:600;padding:9px 14px;border-radius:10px;border:1px solid #E3B1AC;background:#fff;color:#9B1C12;cursor:pointer}.cpt-alerte{background:#FBE3E1;color:#9B1C12;border-radius:10px;padding:10px 12px}.cpt-ok{background:#E3F3E9;color:#17633C;border-radius:10px;padding:10px 12px;font-weight:600}.cpt-lanc{background:#FFF4D6;border-radius:10px;padding:10px 12px}.cpt-prix{font-size:1.05rem}.cpt-petit{font-size:.88rem;color:#5b6475}.cpt-doc{border-top:1px solid #eef1f5;padding:10px 0}.cpt-f{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cpt-fl{display:flex;flex-direction:column;min-width:0}.cpt-fl b{overflow-wrap:anywhere}.cpt-fl span{color:#5b6475;font-size:.88rem}.cpt-promesse{background:#172033;color:#fff;border-radius:12px;padding:14px 16px;margin:4px 0 14px;line-height:1.5}.cpt-doc summary{cursor:pointer;display:flex;justify-content:space-between;gap:10px}.cpt-doc summary span{color:#5b6475;font-size:.88rem;white-space:nowrap}.cpt-doc textarea{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #dfe5ee;border-radius:10px;margin-top:8px}a.go{display:inline-block;text-decoration:none;text-align:center}</style>"
tool = CSS + '<div data-compte><noscript><p>Activez JavaScript pour utiliser votre compte.</p></noscript></div>'
s = re.sub(r'<div class="tool" data-tool[^>]*>.*?</div>', lambda m: tool, s, count=1, flags=re.S)
content = """<div class="content">
<h2>Ce que vous apporte le compte</h2>
<ul><li><b>L'IA sans limite</b> : faites rédiger toutes vos lettres administratives et expliquer tous les courriers que vous recevez, sans repayer à chaque fois.</li><li><b>Pas de publicité</b> sur tout le site.</li><li><b>Vos documents gardés</b> : chaque lettre et chaque explication est gardée dans votre compte, sur tous vos appareils.</li></ul>
<h2>Vos documents, lisibles par vous seul</h2>
<p>À la création du compte, vous recevez une <b>clé secrète</b>. Vos documents sont chiffrés avec elle sur votre appareil avant d'être gardés : nous ne pouvons pas les lire. Gardez-la précieusement : si vous la perdez, vos documents gardés ne peuvent plus être lus. Vos outils PDF et « Mes documents » restent, eux, uniquement sur votre appareil.</p>
<h2>Abonnement sans engagement</h2>
<p>7 jours gratuits, puis 4,99 € TTC par mois. Vous résiliez quand vous voulez depuis votre compte, et vous pouvez supprimer votre compte et toutes vos données à tout moment.</p>
</div>

"""
a = s.index('<div class="content">'); b = s.index('<div class="promo">')
s = s[:a] + content + s[b:]
s = re.sub(r'<script src="\.\./assets/app\.js\?v=\d+" defer></script>', '<script src="../assets/compte.js?v=8" defer></script>', s)
assert "compte.js" in s and "data-compte" in s and "—" not in s and "–" not in s
import os; os.makedirs(ROOT + "compte", exist_ok=True)
open(ROOT + "compte/index.html", "w").write(s)
print("ok")
