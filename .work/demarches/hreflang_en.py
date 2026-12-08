# 3 déc 2026 (Jeremy) : version anglaise /en/. À relancer après toute régénération d'une page française concernée
# (ex. scratch gen.py de Mon dossier) : ajoute les balises hreflang et le lien « English » du menu.
import re, glob, os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site') + '/'
B = 'https://pdfdemarches.fr'
PAIRES = {'/': '/en/', '/mon-dossier/': '/en/my-file/', '/comprendre-un-courrier/': '/en/understand-a-letter/', '/pack/': '/en/prepare-my-file/',
          '/envoyer-des-documents/': '/en/send-documents/', '/scanner-un-document/': '/en/scan-a-document/', '/compresser-photo/': '/en/compress-photo/',
          '/heic-en-jpg/': '/en/heic-to-jpg/'}

# 8 déc 2026 : rubrique Immigration
PAIRES['/immigration/'] = '/en/immigration/'
PAIRES['/guides/titre-de-sejour-premiere-demande/'] = '/en/immigration/first-residence-permit/'
PAIRES['/guides/renouvellement-titre-de-sejour/'] = '/en/immigration/renew-residence-permit/'
PAIRES['/guides/valider-visa-long-sejour-vls-ts/'] = '/en/immigration/validate-long-stay-visa-vls-ts/'
PAIRES['/guides/examen-civique-titre-de-sejour/'] = '/en/immigration/civic-exam-french-level/'
PAIRES['/guides/naturalisation-francaise-dossier/'] = '/en/immigration/french-naturalisation/'
PAIRES['/guides/regroupement-familial/'] = '/en/immigration/family-reunification/'
PAIRES['/guides/etudiant-etranger-apres-diplome/'] = '/en/immigration/international-student-after-graduation/'
PAIRES['/guides/carte-de-resident-10-ans/'] = '/en/immigration/10-year-resident-card/'
PAIRES['/guides/prix-titre-de-sejour-2026/'] = '/en/immigration/residence-permit-fees-2026/'
n = 0
for f in glob.glob(S + '**/index.html', recursive=True):
    rel = '/' + os.path.relpath(f, S)[:-len('index.html')].replace(os.sep, '/')
    if rel.startswith('/en/'): continue
    s = open(f).read(); o = s
    if '<nav class="main"' not in s: continue
    en = PAIRES.get(rel, '/en/')
    s = re.sub(r'<a class="lang" [^>]*>[^<]*</a>', '', s)
    s = re.sub(r'(<nav class="main"[^>]*>.*?)(</nav>)', lambda m: m.group(1) + f'<a class="lang" href="{en}" hreflang="en" lang="en">🇬🇧 English</a>' + m.group(2), s, count=1, flags=re.S)
    s = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?', '', s)
    if rel in PAIRES:
        tags = f'<link rel="alternate" hreflang="fr" href="{B}{rel}">\n<link rel="alternate" hreflang="en" href="{B}{en}">\n<link rel="alternate" hreflang="x-default" href="{B}{rel}">\n'
        s = re.sub(r'(<link rel="canonical"[^>]*>\n?)', lambda m: m.group(1) + tags, s, count=1)
    if s != o: open(f, 'w').write(s); n += 1
print('pages modifiées', n)
