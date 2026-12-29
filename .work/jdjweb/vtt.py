# -*- coding: utf-8 -*-
# 29 déc 2026 (Jeremy) : appli web « Vide ta tête » sur jdjweb.app/videtatete/ (en attendant videtatete.fr).
# PWA installable sur Android et PC ; sur iPhone, pas d'installation : bandeau « bientôt sur iPhone ».
# Sources : .work/jdjweb/videtatete-src (copiées telles quelles). Usage : python3 .work/jdjweb/vtt.py build (appelé par app.py)
import os, sys, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides import OUT
ICI = os.path.dirname(os.path.abspath(__file__))
def build():
    # 29 déc 2026 (Jeremy, « Oyla supprime ») : Oyla est fermé. Les sources restent dans videtatete-src ;
    # on ne publie plus qu'une page qui renvoie vers l'accueil, et un sw.js qui se désinstalle (appli déjà installée).
    base = os.path.join(OUT, 'videtatete')
    if os.path.isdir(base): shutil.rmtree(base)
    os.makedirs(base)
    open(os.path.join(base, 'index.html'), 'w').write('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Oyla est fermé</title><meta http-equiv="refresh" content="3;url=/"></head><body style="font-family:system-ui;text-align:center;padding:60px 20px"><h1>Oyla est fermé</h1><p>Merci d\'avoir testé. Retour à l\'accueil...</p><p><a href="/">jdjweb.app</a></p></body></html>')
    open(os.path.join(base, 'sw.js'), 'w').write('self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",e=>e.waitUntil(self.registration.unregister().then(()=>self.clients.matchAll()).then(c=>c.forEach(x=>x.navigate(x.url)))));')
    print('Oyla fermé :', base)
if __name__ == '__main__' and sys.argv[1:] == ['build']:
    build()
