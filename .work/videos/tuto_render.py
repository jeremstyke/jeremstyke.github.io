# Monte une vraie vidéo (16:9, 1920x1080, 30 i/s) : carte de titre, enregistrement de tuto.py, carte de fin.
# Usage : python3 tuto_render.py <dossier_enregistrement> <sortie.mp4> "<titre>" "<sous-titre>" "<site>" "<couleur_fond>" "<couleur_accent>"
# Écrit aussi <sortie>.chapitres.txt (chapitres YouTube, décalés de la durée de la carte de titre).
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

src, out, titre, sous, site, bg, acc = sys.argv[1:8]
W, H, INTRO, OUTRO = 1920, 1080, 4, 5
F = "/usr/share/fonts/opentype/inter/"
f = lambda n, s: ImageFont.truetype(F + n, s)

def wrap(d, t, fo, mw):
    out, cur = [], ""
    for w in t.split():
        x = (cur + " " + w).strip()
        if d.textlength(x, font=fo) <= mw: cur = x
        else: out.append(cur); cur = w
    out.append(cur); return out

def carte(path, gros, petit, bas):
    im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im)
    fg, fp = f("InterDisplay-Black.otf", 104), f("InterDisplay-SemiBold.otf", 48)
    L = wrap(d, gros, fg, 1600); y = 330 - 60 * (len(L) - 1)
    for l in L: d.text((160, y), l, font=fg, fill="#FFFFFF"); y += 118
    y += 24
    for l in wrap(d, petit, fp, 1600): d.text((160, y), l, font=fp, fill=acc); y += 62
    if bas:
        fb = f("InterDisplay-ExtraBold.otf", 44); w = d.textlength(bas, font=fb)
        d.rounded_rectangle((160, 860, 160 + w + 70, 950), radius=45, fill=acc); d.text((195, 878), bas, font=fb, fill=bg)
    im.save(path)

tmp = os.path.join(src, "rendu"); os.makedirs(tmp, exist_ok=True)
carte(tmp + "/intro.png", titre, sous, "Tuto complet, pas à pas")
carte(tmp + "/outro.png", site, "Gratuit, sans inscription. Lien dans la description.", "Abonnez-vous pour les prochains tutos")
enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30"]
def run(a): subprocess.run(["ffmpeg", "-v", "error", "-y"] + a, check=True)
run(["-framerate", "30", "-i", tmp + "/intro.png", "-vf", f"format=yuv420p,loop=-1:1,trim=duration={INTRO},fade=t=out:st={INTRO-0.4}:d=0.4"] + enc + [tmp + "/a.mp4"])
run(["-i", src + "/rec.webm", "-vf", f"scale={W}:{H}:flags=lanczos,fps=30,fade=t=in:st=0:d=0.4"] + enc + [tmp + "/b.mp4"])
run(["-framerate", "30", "-i", tmp + "/outro.png", "-vf", f"format=yuv420p,loop=-1:1,trim=duration={OUTRO},fade=t=in:st=0:d=0.4"] + enc + [tmp + "/c.mp4"])
open(tmp + "/l.txt", "w").write("".join(f"file '{tmp}/{x}.mp4'\n" for x in "abc"))
run(["-f", "concat", "-safe", "0", "-i", tmp + "/l.txt", "-c", "copy", tmp + "/v.mp4"])
run(["-i", tmp + "/v.mp4", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", out + ".part.mp4"])
os.replace(out + ".part.mp4", out)
ch = json.load(open(src + "/chapitres.json"))
lignes = ["0:00 Introduction"] + [f"{int((t + INTRO) // 60)}:{int((t + INTRO) % 60):02d} {n.split('. ', 1)[-1]}" for t, n in ch[0:]]
open(out + ".chapitres.txt", "w").write("\n".join(lignes) + "\n")
print("ok", out); print("\n".join(lignes))
