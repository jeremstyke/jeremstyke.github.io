import sys,re
for f in sys.argv[1:]:
    s=open(f).read()
    s=re.sub(r'/\*.*?\*/','',s,flags=re.S); s=re.sub(r'(?m)^\s*//.*$','',s); s=re.sub(r'(?<=[;{}),])\s*//[^\n]*','',s)
    seen=set()
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"",s):
        t=m.group(1) if m.group(1) is not None else m.group(2)
        txt=re.sub(r'<[^>]+>',' ',t).strip()
        if t in seen: continue
        if re.search(r'[A-Za-zÀ-ÿ]{3}',txt) and (re.search(r'[A-Za-zÀ-ÿ]+ [A-Za-zÀ-ÿ]',txt) or re.search(r'[À-ÿ]',txt) or re.match(r'^[A-ZÀ-Ý][a-zà-ÿ]{3,}$',txt)) and not re.search(r'^(application|image|text)/|[{};]|^[#.][a-z]|^(https?:|/)',t):
            seen.add(t); print(repr(t)[:260])
    print('##',f,len(seen))
