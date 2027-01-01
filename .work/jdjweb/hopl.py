# -*- coding: utf-8 -*-
# 1er janv. 2027 (Jeremy, « supprime le mini-site Hopl ») : l'appli Hopl est supprimée. Le mini-site jdjweb.app/hopl n'existe plus :
# chaque ancienne page (liste hopl-pages.txt) renvoie vers l'accueil, en noindex. L'ancien générateur est dans l'historique git.
import os, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import OUT
ICI = os.path.dirname(os.path.abspath(__file__))
PAGE = ('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Hopl n\'existe plus</title><meta http-equiv="refresh" content="0;url=/"><link rel="canonical" href="https://jdjweb.app/"></head>'
        '<body style="font-family:system-ui;text-align:center;padding:60px 20px"><p>Hopl n\'existe plus. <a href="/">Retour à JDJWeb</a></p></body></html>')
def build():
    base = os.path.join(OUT, 'hopl')
    if os.path.isdir(base): shutil.rmtree(base)
    for rel in open(os.path.join(ICI, 'hopl-pages.txt'), encoding='utf-8').read().splitlines():
        d = os.path.join(base, rel.strip()); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(PAGE)
    print('Hopl fermé :', base)
if __name__ == '__main__' and sys.argv[1:] == ['build']:
    build()
