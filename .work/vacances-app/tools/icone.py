# Icône et écran de démarrage de l'appli Vacances scolaires.
import cairocffi as cairo, math
from PIL import Image, ImageDraw, ImageFont
BLUE=(0x1B/255,0x4F/255,0xD1/255); SUN=(1,0xB7/255,0x03/255); WHITE=(1,1,1); INK=(0x0B/255,0x25/255,0x45/255)
def rr(c,x,y,w,h,r):
    c.new_sub_path(); c.arc(x+w-r,y+r,r,-math.pi/2,0); c.arc(x+w-r,y+h-r,r,0,math.pi/2); c.arc(x+r,y+h-r,r,math.pi/2,math.pi); c.arc(x+r,y+r,r,math.pi,1.5*math.pi); c.close_path()
def dessin(c,S,fond=True):
    if fond: c.set_source_rgb(*BLUE); c.paint()
    # soleil
    cx,cy,r=S*0.70,S*0.30,S*0.16
    c.set_source_rgb(*SUN)
    for i in range(12):
        a=i*math.pi/6; c.save(); c.translate(cx,cy); c.rotate(a); rr(c,r*1.22,-S*0.016,S*0.075,S*0.032,S*0.016); c.fill(); c.restore()
    c.arc(cx,cy,r,0,2*math.pi); c.fill()
    # page de calendrier
    x,y,w,h=S*0.19,S*0.36,S*0.50,S*0.46
    c.set_source_rgba(0,0,0,0.18); rr(c,x+S*0.012,y+S*0.02,w,h,S*0.07); c.fill()
    c.set_source_rgb(*WHITE); rr(c,x,y,w,h,S*0.07); c.fill()
    c.set_source_rgb(0xE5/255,0x48/255,0x4D/255); c.save(); rr(c,x,y,w,h,S*0.07); c.clip(); c.rectangle(x,y,w,h*0.24); c.fill(); c.restore()
    c.set_source_rgb(*INK)
    for k in (0.32,0.68):
        rr(c,x+w*k-S*0.018,y-S*0.035,S*0.036,S*0.09,S*0.018); c.fill()
def png(path,S,fond=True):
    s=cairo.ImageSurface(cairo.FORMAT_RGB24 if fond else cairo.FORMAT_ARGB32,S,S); c=cairo.Context(s); dessin(c,S,fond); s.write_to_png(path)
png("assets/icon.png",1024)
im=Image.open("assets/icon.png").convert("RGB")
d=ImageDraw.Draw(im); f=ImageFont.truetype("node_modules/@expo-google-fonts/manrope/800ExtraBold/Manrope_800ExtraBold.ttf",250)
txt="J-7"; bb=d.textbbox((0,0),txt,font=f); cx=0.19*1024+0.50*1024/2; cy=0.36*1024+0.46*1024*0.62
d.text((cx-(bb[2]-bb[0])/2-bb[0],cy-(bb[3]-bb[1])/2-bb[1]),txt,font=f,fill=(0x0B,0x25,0x45))
im.save("assets/icon.png")
# splash : icône sans fond au centre sur fond bleu (fond défini dans app.json)
png("/tmp/sp.png",1024,fond=False)
sp=Image.open("/tmp/sp.png").convert("RGBA"); sp2=Image.new("RGBA",(1024,1024),(0x1B,0x4F,0xD1,255)); sp2.alpha_composite(sp); d=ImageDraw.Draw(sp2)
d.text((cx-(bb[2]-bb[0])/2-bb[0],cy-(bb[3]-bb[1])/2-bb[1]),txt,font=f,fill=(0x0B,0x25,0x45))
sp2.convert("RGB").save("assets/splash.png")
print("ok")
