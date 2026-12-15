"""Génère src/lib/cvgen.ts à partir du site CVLibre (render.js, cv.css, polices).
Usage : python3 tools/gen_cvhtml.py /home/claude/cvlibre-site"""
import sys, re, base64, os, json
SITE = sys.argv[1]
KEEP = ["classique", "moderne", "sobre", "chrono", "nuit", "pastel", "bandeau", "elegant", "duo", "aurore", "diagonale", "affiche", "geometrie", "sombre", "vertical"]  # 15 déc 2026 : 7 modèles CVLibre+ en plus (prestige et impact viennent de cvhtml.ts)
css = open(os.path.join(SITE, "assets/cv.css"), encoding="utf-8").read()
css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
def blocks(t):
    out, i, n = [], 0, len(t)
    while i < n:
        j = t.find("{", i)
        if j < 0: break
        sel = t[i:j].strip(); depth = 1; k = j + 1
        while depth and k < n:
            if t[k] == "{": depth += 1
            elif t[k] == "}": depth -= 1
            k += 1
        out.append((sel, t[j + 1:k - 1])); i = k
    return out
def ok_sel(sel):
    if sel.startswith("@font-face"): return False
    if re.search(r"\.wm\b", sel): return False
    parts = [p.strip() for p in sel.split(",")]
    parts = [p for p in parts if not any(m not in KEEP for m in re.findall(r"\.t-([a-z]+)", p))]
    return ", ".join(parts)
res = []
for sel, body in blocks(css):
    if sel.startswith("@media") or sel.startswith("@supports"):
        inner = []
        for s2, b2 in blocks(body):
            k = ok_sel(s2)
            if k: inner.append(k + " {" + b2 + "}")
        if inner: res.append(sel + " {\n" + "\n".join(inner) + "\n}")
    else:
        k = ok_sel(sel)
        if k: res.append(k + " {" + body + "}")
fonts = [("Source Sans 3", "source-sans-3-latin-wght-normal.woff2"), ("Bricolage Grotesque", "bricolage-grotesque-latin-wght-normal.woff2"), ("Source Serif 4", "source-serif-4-latin-wght-normal.woff2")]
ff = "".join('@font-face{font-family:"%s";font-weight:200 900;src:url(data:font/woff2;base64,%s) format("woff2")}' % (n, base64.b64encode(open(os.path.join(SITE, "assets/fonts", f), "rb").read()).decode()) for n, f in fonts)
CSS = ff + "\n" + "\n".join(res)
js = open(os.path.join(SITE, "assets/render.js"), encoding="utf-8").read()
out = "// @ts-nocheck\n// Fichier généré par tools/gen_cvhtml.py à partir du site CVLibre (render.js, cv.css). Ne pas modifier à la main.\n"
out += "const window: any = {};\n" + js + "\n"
out += "export const CVR: { render: (s: any) => string; sample: any; esc: (s: any) => string } = window.CVR;\n"
out += "export const CV_CSS: string = " + json.dumps(CSS, ensure_ascii=False) + ";\n"
out += "// 15 déc 2026 (Jeremy) : 4 modèles gratuits ; 13 avec CVLibre+ (« des modèles plus attrayants »).\n"
out += "export const TEMPLATES_TOUS: [string, string][] = " + json.dumps([["classique", "Classique"], ["moderne", "Moderne"], ["sobre", "Sobre"], ["chrono", "Chronologie"], ["duo", "Duo"], ["aurore", "Aurore"], ["diagonale", "Diagonale"], ["affiche", "Affiche"], ["geometrie", "Géométrie"], ["sombre", "Sombre"], ["vertical", "Vertical"], ["prestige", "Prestige"], ["impact", "Impact"], ["nuit", "Nuit"], ["pastel", "Pastel"], ["bandeau", "Bandeau"], ["elegant", "Élégant"]], ensure_ascii=False) + ";\n\n"
out += 'export const TEMPLATES: [string, string][] = TEMPLATES_TOUS.filter(([k]) => ["classique", "moderne", "sobre", "chrono"].includes(k));\n'
open("src/lib/cvgen.ts", "w", encoding="utf-8").write(out)
print("css", len(CSS), "règles", len(res))
