# Traduit un script du site : tr.py src dest pairs.json  (paires [fr, en], chaque fr doit exister)
import sys,json,re
src,dest,pj=sys.argv[1:4]
s=open(src).read(); P=json.load(open(pj))
for fr,en in sorted(P,key=lambda x:-len(x[0])):
    if fr not in s and len(fr)>1 and fr[0]==fr[-1] and fr[0] in "'\"":
        q='"' if fr[0]=="'" else "'"
        f2=q+fr[1:-1]+q
        if f2 in s:
            e2=q+en[1:-1]+q if en[0]==en[-1] and en[0] in "'\"" else en
            if q=='"': e2=e2  # le texte anglais ne doit pas contenir de guillemet double brut
            s=s.replace(f2,e2); continue
    if fr not in s: print('ABSENT:',fr[:80]); continue
    s=s.replace(fr,en)
assert '—' not in s and '–' not in s, 'tiret long'
open(dest,'w').write(s); print('ok',dest)
