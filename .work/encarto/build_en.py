import re,json,os
TR=json.load(open('/tmp/tr.json'))
keys=sorted(TR,key=len,reverse=True)
def js_esc(v): return v.replace("\\'","'").replace("'","\\'")
def translate(s):
    parts=re.split(r'(<script>.*?</script>|<style>.*?</style>)',s,flags=re.S)
    out=[]
    for p in parts:
        if p.startswith('<script>'):
            for k in keys:
                p=p.replace("'"+k+"'","'"+js_esc(TR[k])+"'")
        elif not p.startswith('<style>'):
            for k in keys:
                v=TR[k]
                kk=re.escape(k)
                p=re.sub(r'(>\s*)'+kk+r'(\s*<)',lambda m:m.group(1)+v+m.group(2),p)
                p=re.sub(r'(="\s*)'+kk+r'(\s*")',lambda m:m.group(1)+v.replace('"','&quot;')+m.group(2),p)
        out.append(p)
    return ''.join(out)
COMMON=[('<html lang="fr">','<html lang="en">'),
 ("function eur(c){return (c/100).toFixed(2).replace('.',',')+' €'}","function eur(c){return '€'+(c/100).toFixed(2)}"),
 ("api('code',{email:email})","api('code',{email:email,lang:'en'})"),
 ("p:_p})","p:_p,lang:'en'})"),
]
LANGN="var LANGN={fr:'French',en:'English'};"
def fix_espace(s,page):
    s=s.replace("<script>\n","<script>\n"+LANGN+"\n",1)
    if page=='compte':
        s=s.replace("var o=el('option','',et.langs[k]);o.value=k;LS.appendChild(o)});LS.value='fr'}","var o=el('option','',LANGN[k]||et.langs[k]);o.value=k;LS.appendChild(o)});LS.value='en'}")
        s=s.replace("l.appendChild(document.createTextNode(' '+t.nom))","l.appendChild(document.createTextNode(' '+(t.en||t.nom)))")
        s=s.replace("[{k:'tous',nom:'Tous les sites'}]","[{k:'tous',nom:'All websites'}]")
        s=s.replace("f.lang.value=c.lang||'fr';","f.lang.value=c.lang||'en';")
        s=s.replace("$('payer').href=et.payer;","$('payer').href=et.payer_en||et.payer;")
    if page=='editeur':
        s=s.replace("var o=el('option','',LN[k]);o.value=k;LG.appendChild(o)});LG.value='fr'}","var o=el('option','',LANGN[k]||LN[k]);o.value=k;LG.appendChild(o)});LG.value='en'}")
        s=s.replace("TH[t.k]=t.nom;var o=el('option','',t.nom)","TH[t.k]=t.en||t.nom;var o=el('option','',t.en||t.nom)")
        s=s.replace("(LN[s.lang]||s.lang)","(LANGN[s.lang]||s.lang)")
        s=s.replace("'Mon site'","'My website'")
    return s
for page in ('compte','editeur','parrainage','mentions-legales'):  # l'accueil est généré par .work/encarto/accueil.py
    src='index.html' if page=='index' else page+'/index.html'
    s=open(src).read()
    s=translate(s)
    for a,b in COMMON: s=s.replace(a,b)
    if page in ('compte','editeur'): s=fix_espace(s,page)
    if page=='index':
        s=s.replace('<a href="en/" hreflang="en" lang="en" style="font-weight:600;font-size:15px;color:inherit">English</a>','<a href="../" hreflang="fr" lang="fr" style="font-weight:600;font-size:15px;color:inherit">Français</a>')
        s=s.replace("Get your business seen inside the articles people read.","Get your business seen inside the articles people read.")
    dst='en/index.html' if page=='index' else 'en/'+page+'/index.html'
    os.makedirs(os.path.dirname(dst),exist_ok=True); open(dst,'w').write(s)
print('ok')
