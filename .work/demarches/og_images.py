# 29 nov 2026 : images de partage (1200x630) de PDF Démarches. Usage : python3 .work/demarches/og_images.py [slug ...] (sans argument : toutes les pages). Le slug est le chemin de la page avec des tirets (ex. modeles-recours-caf, accueil).
import glob,os,re,html,json,sys
from playwright.sync_api import sync_playwright
SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'site')
OUT=SITE+'/og'; os.makedirs(OUT,exist_ok=True)
ORG={'caf','ants','france-travail','impots','ameli','assurance-retraite','mdph','maprimerenov','urssaf','msa','logement-social','anef-titre-de-sejour','dossier-social-etudiant','inscription-universite','association','cnieg','camieg','mutuelle','mgen','harmonie-mutuelle','axa-mutuelle','macif-mutuelle','aesio','malakoff-humanis','groupama-mutuelle','matmut-mutuelle','ag2r-la-mondiale','assurance'}
LOGO=re.search(r'<svg viewBox="0 0 32 32".*?</svg>',open(SITE+'/index.html').read(),re.S).group(0)
def cat(rel):
    p=rel.split('/')[0]
    if p=='resilier': return 'Résiliation' if rel!='resilier' else 'Résiliations par marque'
    if p=='modeles': return 'Modèle à remplir' if rel!='modeles' else 'Modèles à remplir'
    if p=='calculateurs': return 'Calculateur' if rel!='calculateurs' else 'Calculateurs'
    if p=='guides': return 'Guide pratique'
    if p=='actus': return 'Actu des démarches' if rel!='actus' else 'Actus des démarches'
    if p in ORG or rel.startswith('ants'): return 'Démarche'
    if p in ('pack',): return 'Préparer mon dossier'
    if p in ('mes-documents','a-propos','confidentialite','mentions-legales','newsletter'): return 'PDF Démarches'
    return 'Outil PDF'
pages=[]
for f in sorted(glob.glob(SITE+'/**/index.html',recursive=True)):
    if '/og/' in f: continue
    s=open(f).read()
    if re.search(r'name="robots" content="noindex',s): continue
    rel=os.path.relpath(os.path.dirname(f),SITE); rel='' if rel=='.' else rel
    m=re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S)
    if not m: continue
    t=html.unescape(re.sub(r'<[^>]+>','',m.group(1))).strip()
    slug=rel.replace('/','-') or 'accueil'
    if rel.startswith('resilier/'):
        t=re.sub(r'^Résilier (son |un )?abonnement ','Résilier ',t); t=re.sub(r'\s*\(.*\)$','',t)
    pages.append((f,rel,slug,t,cat(rel) if rel else 'Outils PDF gratuits'))
FONT='file://'+SITE+'/assets/fonts/'
def page(t,c,res=False):
    n=len(t); fs=70 if n<34 else 62 if n<48 else 54 if n<62 else 48 if n<80 else 42
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:A;src:url({FONT}atkinson-hyperlegible-latin-400-normal.woff2)}}
@font-face{{font-family:A;font-weight:700;src:url({FONT}atkinson-hyperlegible-latin-700-normal.woff2)}}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#EEF1F4;font-family:A;color:#172033;overflow:hidden;position:relative}}
.top{{height:96px;background:#172033;display:flex;align-items:center;padding:0 64px;gap:16px;color:#fff;font-weight:700;font-size:34px;letter-spacing:-.01em}}
.top svg{{width:52px;height:52px}}.top small{{display:block;font-weight:400;font-size:19px;color:#C9D1DE;letter-spacing:.01em}}
.card{{position:absolute;left:64px;right:64px;top:176px;bottom:92px;background:#fff;border-top:10px solid #E8C77A;border-radius:6px 26px 26px 26px;box-shadow:0 2px 0 #D9DEE6,0 30px 60px -30px rgba(23,32,51,.45);padding:44px 56px;display:flex;align-items:center}}
.tab{{position:absolute;left:64px;top:126px;height:50px;padding:0 26px;background:#E8C77A;color:#5A4310;font-weight:700;font-size:25px;display:flex;align-items:center;border-radius:14px 22px 0 0}}
h1{{flex:1;padding-right:36px;font-size:{fs}px;line-height:1.1;letter-spacing:-.02em;font-weight:700}}
.big{{flex:0 0 190px}}.big svg{{width:190px;height:190px;transform:rotate(-6deg)}}
.foot{{position:absolute;left:64px;right:64px;bottom:26px;display:flex;justify-content:space-between;font-size:25px;color:#4F5A6E}}
.foot b{{color:#17784A}}
.txt{{flex:1;padding-right:36px}}.txt h1{{padding:0}}
.ok{{margin-top:26px;display:flex;flex-direction:column;gap:10px;font-size:29px;color:#33405A}}.ok span:before{{content:"✓";color:#17784A;font-weight:700;margin-right:12px}}
</style></head><body><div class="top">{LOGO}<span>PDF Démarches<small>Modèles de lettres gratuits</small></span></div>
<div class="tab">{html.escape(c)}</div><div class="card">{('<div class="txt"><h1>'+html.escape(t)+'</h1><div class="ok"><span>Lettre de résiliation prête en 2 minutes</span><span>Adresse d&#39;envoi et délais à jour</span></div></div>') if res else '<h1>'+html.escape(t)+'</h1>'}<div class="big">{LOGO}</div></div>
<div class="foot"><span>Gratuit, sans inscription, PDF prêt à envoyer</span><b>pdfdemarches.fr</b></div></body></html>'''
only=sys.argv[1:] 
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':630})
    for f,rel,slug,t,c in pages:
        if only and slug not in only: continue
        open('/tmp/og.html','w').write(page(t,c,rel.startswith('resilier/'))); pg.goto('file:///tmp/og.html'); pg.wait_for_timeout(120)
        pg.screenshot(path=f'{OUT}/{slug}.png')
    b.close()

print(len(pages))
# Compression et balises de partage de chaque page traitée.
from PIL import Image
B='https://pdfdemarches.fr'
for f,rel,slug,t,c in pages:
    if only and slug not in only: continue
    png=f'{OUT}/{slug}.png'
    Image.open(png).convert('RGB').quantize(colors=128,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(png,optimize=True)
    s=open(f).read(); o=s; img=f'{B}/og/{slug}.png'
    s=re.sub(r'<meta property="og:image" content="[^"]*">',f'<meta property="og:image" content="{img}">',s)
    if 'og:image:width' not in s:
        s=s.replace(f'<meta property="og:image" content="{img}">',f'<meta property="og:image" content="{img}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="{html.escape(t)}">',1)
    if 'name="twitter:image"' in s: s=re.sub(r'<meta name="twitter:image" content="[^"]*">',f'<meta name="twitter:image" content="{img}">',s)
    else: s=s.replace('<meta name="twitter:card" content="summary_large_image">',f'<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="{img}">',1)
    if s!=o: open(f,'w').write(s)
    if re.match(r'(guides|actus)/[^/]+$', rel.strip('/')):
        import hero; hero.add_hero(f)
