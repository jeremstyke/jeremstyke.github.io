# -*- coding: utf-8 -*-
# Contenu du site « Les oiseaux du jardin » (vouvoiement)
GUIDES = []
A = 'rel="sponsored nofollow noopener" target="_blank"'
CATS = ['Nourrir', 'Mangeoires', 'Nichoirs', 'Observer']

def g(slug, title, h1, desc, body, faq=None, short=None, cat='Nourrir', pub=None):
    # pub='AAAA-MM-JJ' : page écrite à l'avance, mise en ligne automatiquement ce jour-là (règle du 2 déc 2026)
    GUIDES.append(dict(slug=slug, title=title, h1=h1, desc=desc, body=body, faq=faq or [], short=short or h1, cat=cat, pub=pub))
