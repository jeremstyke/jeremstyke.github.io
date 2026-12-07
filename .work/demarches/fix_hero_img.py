# 7 déc 2026 : l'image en tête des guides et actus créés par new_guide.py / new_actu.py reprenait celle du gabarit France Travail.
# Usage : python3 fix_hero_img.py <chemin/page/index.html> ... (remplace par l'image og de la page et le h1 en texte alternatif)
import html, re, sys, os
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
for p in sys.argv[1:]:
    rel = os.path.relpath(os.path.dirname(os.path.abspath(p)), SITE)
    if rel.endswith("taille-max-fichier-france-travail"): continue
    s = open(p).read()
    h1 = html.unescape(re.search(r"<h1>(.*?)</h1>", s, re.S).group(1))
    img = "/og/" + rel.replace("/", "-") + ".png"
    s2 = re.sub(r'(<figure class="art-img"><img src=")[^"]*(" width="1200" height="630" alt=")[^"]*', lambda m: m.group(1) + img + m.group(2) + html.escape(h1), s, count=1)
    if s2 != s: open(p, "w").write(s2); print("ok", rel)
