# -*- coding: utf-8 -*-
# 31 déc 2026 (Jeremy) : les pages légales des applis (confidentialité, conditions, assistance) sont servies DANS leur
# mini-site sur jdjweb.app, et plus sur jeremstyke.github.io/apps/. On recopie la page de /apps/ (source unique) en
# réécrivant ses liens vers les adresses du mini-site.
import os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
GH = 'https://jeremstyke.github.io'

def ecrire(out, P, HOST, carte):
    """carte : liste de (chemin source sous apps/, chemin dans le mini-site) ; '' = accueil du mini-site."""
    rempl = sorted(carte, key=lambda x: -len(x[0]))
    def fix(t):
        for s, d in rempl:
            cible = P + '/' + (d + '/' if d else '')
            t = t.replace('"%s/apps/%s/"' % (GH, s), '"%s%s"' % (HOST, cible)).replace('"/apps/%s/"' % s, '"%s"' % cible)
        return t
    n = 0; faits = set()
    for s, d in carte:
        if not d or d in faits: continue
        src = os.path.join(ROOT, 'apps', s, 'index.html')
        if not os.path.exists(src): continue
        faits.add(d)
        t = fix(open(src, encoding='utf-8').read())
        t = t.replace('"/apps/', '"%s/apps/' % GH).replace('"/sites/', '"%s/sites/' % GH)   # mentions légales et icônes restent sur jeremstyke.github.io
        f = os.path.join(out, d, 'index.html')
        os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(t); n += 1
    return n

QR = [('qrcodepanda', ''), ('qrcodepanda/privacy', 'confidentialite'), ('qrcodepanda/terms', 'conditions'), ('qrcodepanda/support', 'assistance'),
      ('en/qrcodepanda', 'en'), ('en/qrcodepanda/privacy', 'en/privacy'), ('en/qrcodepanda/terms', 'en/terms'), ('en/qrcodepanda/support', 'en/support')]
JB = [('en/jetboxmail', ''), ('en/jetboxmail/privacy', 'privacy'), ('en/jetboxmail/terms', 'terms'), ('en/jetboxmail/support', 'support'),
      ('jetboxmail', ''), ('jetboxmail/privacy', 'privacy'), ('jetboxmail/terms', 'terms'), ('jetboxmail/support', 'support')]
