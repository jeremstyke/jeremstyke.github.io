# -*- coding: utf-8 -*-
# 29 déc 2026 (Jeremy) : Swipop (nom provisoire), fil de mini-jeux, détente et sondages façon TikTok, PWA téléphone seulement.
# Sources : .work/jdjweb/swipop-src (copiées telles quelles) vers jdjweb.app/swipop/. Appelé par app.py.
import os, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import OUT
ICI = os.path.dirname(os.path.abspath(__file__))
def build():
    base = os.path.join(OUT, 'swipop')
    if os.path.isdir(base): shutil.rmtree(base)
    shutil.copytree(os.path.join(ICI, 'swipop-src'), base)
    print('Swipop :', base)
if __name__ == '__main__' and sys.argv[1:] == ['build']:
    build()
