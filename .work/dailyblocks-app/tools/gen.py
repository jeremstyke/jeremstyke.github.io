# Copie le jeu web (bloc-du-jour/index.html) dans src/jeu.js pour l'appli.
import json, sys, re
src = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/bloc-du-jour/index.html"
h = open(src).read()
h = h.replace('content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"')
h = re.sub(r'<p class="ex">.*?</p>', '<p class="ex">Les gemmes, la série et les plateaux sont gardés sur ce téléphone.</p>', h, flags=re.S)
open("src/jeu.js", "w").write("// Fichier généré par tools/gen.py : ne pas modifier à la main.\nexport default " + json.dumps(h, ensure_ascii=False) + ";\n")
print("ok", len(h))
