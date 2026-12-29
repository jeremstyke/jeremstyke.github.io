# -*- coding: utf-8 -*-
# 29 déc 2026 (Jeremy) : appli web « Vide ta tête » sur jdjweb.app/videtatete/ (en attendant videtatete.fr).
# PWA installable sur Android et PC ; sur iPhone, pas d'installation : bandeau « bientôt sur iPhone ».
# Sources : .work/jdjweb/videtatete-src (copiées telles quelles). Usage : python3 .work/jdjweb/vtt.py build (appelé par app.py)
import os, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import OUT
ICI = os.path.dirname(os.path.abspath(__file__))
def build():
    base = os.path.join(OUT, 'videtatete')
    if os.path.isdir(base): shutil.rmtree(base)
    shutil.copytree(os.path.join(ICI, 'videtatete-src'), base)
    print('Vide ta tête :', base)
if __name__ == '__main__' and sys.argv[1:] == ['build']:
    build()
