# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « les guides bébé, il faudrait des images et que ce soit beaucoup plus joli ») :
# pages web des guides de Tibou, avec couvertures illustrées (Twemoji, CC BY 4.0).
import html as H
from msb_accueil import NUAGE, APPLE, BOUTON_ANDROID

BASE = '/monsuivibebe'
CSS = '''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
:root{--fond:#EEF4FF;--encre:#26244A;--doux:#5F5C84;--violet:#5B4BDB;--vpale:#E6E1FF}
*{box-sizing:border-box}body{margin:0;background:var(--fond);color:var(--encre);font:600 18px/1.7 Nunito,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:Fredoka,system-ui,sans-serif;font-weight:600;line-height:1.15;margin:0}a{color:var(--violet)}
.w{max-width:1120px;margin:0 auto;padding:0 22px}
.nav{display:flex;align-items:center;justify-content:space-between;padding:18px 0}.marque{display:flex;align-items:center;gap:10px;font:600 20px Fredoka,sans-serif;color:var(--encre);text-decoration:none}.marque svg{width:46px}
.nav nav a{font-weight:800;color:var(--doux);text-decoration:none;margin-left:22px;font-size:15px}
.ariane{font-size:14px;font-weight:800;color:var(--doux);margin:6px 0 16px}.ariane a{color:var(--doux);text-decoration:none}.ariane a:hover{color:var(--violet)}
.couv{display:block;width:100%;height:auto;aspect-ratio:1200/630;border-radius:32px;box-shadow:0 24px 50px -28px rgba(38,36,74,.45)}
.art{max-width:760px;margin:0 auto}.art h1{font-size:clamp(34px,5vw,52px);margin:30px 0 12px}
.meta{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}.meta span{background:#fff;border-radius:999px;padding:5px 13px;font-size:14px;font-weight:800;color:var(--doux)}
.chapo{font-size:21px;color:var(--doux);margin:0 0 10px}
.art h2{font-size:28px;margin:42px 0 14px;display:flex;align-items:center;gap:12px}.art h2:before{content:"";width:10px;height:28px;border-radius:6px;background:var(--c,var(--violet))}
.art p{margin:0 0 18px}
.points{list-style:none;margin:0 0 18px;padding:22px 24px;background:#fff;border-radius:26px}
.points li{display:flex;gap:14px;padding:9px 0;border-bottom:1px solid #EEF1FA}.points li:last-child{border:0}
.points li:before{content:"";flex:none;width:24px;height:24px;margin-top:4px;border-radius:50%;background:var(--vpale) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='%235B4BDB' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
.sommaire{background:var(--vpale);border-radius:24px;padding:18px 24px;margin:26px 0 8px}.sommaire b{font:600 18px Fredoka,sans-serif}.sommaire ol{margin:8px 0 0;padding-left:22px}.sommaire a{text-decoration:none;font-weight:800}
.appli{display:grid;grid-template-columns:auto 1fr;gap:20px;align-items:center;background:var(--encre);color:#fff;border-radius:30px;padding:26px 28px;margin:46px 0}
.appli img{width:84px;height:84px;border-radius:22px}.appli h3{font-size:24px;margin-bottom:4px}.appli p{margin:0 0 12px;color:#C9C6E6;font-size:16px}
.stores{display:flex;flex-wrap:wrap;gap:12px}.store{display:inline-flex;align-items:center;gap:10px;background:#fff;color:var(--encre);text-decoration:none;border-radius:14px;padding:10px 18px 10px 14px;font:800 16px Nunito,sans-serif;line-height:1.1}.store small{display:block;font-size:11px;opacity:.75}.store.off{background:transparent;color:#fff;border:2px dashed #6E6B9A}.heroliste .store.off{color:var(--encre);border-color:#C9CFEA}
.note{font-size:15px;color:var(--doux);background:#fff;border-radius:20px;padding:14px 18px}
.grille{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.carte{display:block;background:#fff;border-radius:26px;overflow:hidden;text-decoration:none;color:var(--encre);transition:transform .15s,box-shadow .15s}
.carte:hover{transform:translateY(-3px);box-shadow:0 18px 36px -22px rgba(38,36,74,.5)}
.carte img{display:block;width:100%;height:auto;aspect-ratio:600/315}.carte div{padding:16px 18px 20px}.carte h3{font-size:20px;margin-bottom:6px}.carte p{margin:0;font-size:15px;line-height:1.5;color:var(--doux)}
.carte .badge{display:inline-block;background:var(--vpale);color:var(--violet);border-radius:999px;padding:2px 10px;font-size:12.5px;font-weight:800;margin-bottom:8px}
.titrebloc{margin:60px 0 20px}.titrebloc h2{font-size:clamp(28px,3.4vw,38px)}.titrebloc p{color:var(--doux);margin:6px 0 0}
.heroliste{display:grid;grid-template-columns:1.1fr .9fr;gap:34px;align-items:center;padding:24px 0 10px}.heroliste h1{font-size:clamp(38px,5.2vw,60px)}.heroliste p{font-size:20px;color:var(--doux)}
.heroliste img{width:100%;height:auto;border-radius:32px;box-shadow:0 24px 50px -28px rgba(38,36,74,.45)}
.mois{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.mois a{background:#fff;border-radius:20px;padding:14px 8px;text-align:center;text-decoration:none;color:var(--encre);font:600 17px Fredoka,sans-serif}.mois a small{display:block;font:800 12px Nunito,sans-serif;color:var(--doux)}.mois a:hover{background:var(--vpale)}
footer{padding:50px 0 60px;color:var(--doux);font-size:14px;display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between}footer a{color:var(--doux);font-weight:800;text-decoration:none;margin-right:16px}
a:focus-visible{outline:3px solid var(--violet);outline-offset:3px;border-radius:8px}
@media (max-width:900px){.grille{grid-template-columns:1fr 1fr}.heroliste{grid-template-columns:1fr}.mois{grid-template-columns:repeat(4,1fr)}.nav nav{display:none}}
@media (max-width:560px){.grille{grid-template-columns:1fr}.mois{grid-template-columns:repeat(3,1fr)}.couv{border-radius:22px}.appli{grid-template-columns:1fr}.points{padding:16px 18px}body{font-size:17px}}
@media (prefers-reduced-motion:reduce){.carte{transition:none}}
</style>'''
COULEURS = ['#F08A5D', '#2BA58B', '#7A6FF0', '#3C8CE0', '#E0567A', '#D9A400']

def tete(titre, desc, canon, image):
    return ('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s"><link rel="canonical" href="https://jdjweb.app%s">'
            '<link rel="icon" href="%s/icone.png"><meta name="apple-itunes-app" content="app-id=6855256110">'
            '<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:image" content="https://jdjweb.app%s"><meta property="og:type" content="article">%s</head><body><div class="w">'
            '<header class="nav"><a class="marque" href="%s/">%sTibou : suivi bébé</a><nav><a href="%s/">L\'appli</a><a href="%s/guides/">Guides</a><a href="%s/blog/">Blog</a></nav></header>') % (
        H.escape(titre), H.escape(desc), canon, BASE, H.escape(titre), H.escape(desc), image, CSS, BASE, NUAGE, BASE, BASE, BASE)

def pied():
    return ('<footer><div><a href="%s/">L\'appli</a><a href="%s/guides/">Guides</a><a href="%s/blog/">Blog</a><a href="%s/confidentialite/">Confidentialité</a><a href="%s/assistance/">Assistance</a></div>'
            '<div>Repères généraux, qui ne remplacent pas l\'avis d\'un médecin. En cas d\'urgence, appelle le 15. Illustrations Twemoji (CC BY 4.0).</div></footer></div></body></html>') % (BASE, BASE, BASE, BASE, BASE)

def carte(g):
    badge = '<span class="badge">%s</span>' % ('Mois %d' % g['mois'] if g.get('mois') else 'Guide pratique')
    return '<a class="carte" href="%s/guides/%s/"><img src="%s/guides/img/%s-p.webp" alt="" width="600" height="315" loading="lazy"><div>%s<h3>%s</h3><p>%s</p></div></a>' % (
        BASE, g['id'], BASE, g['id'], badge, H.escape(g['titre']), H.escape(g['resume']))

def bouton(store, vivant):
    return '<span class="stores">' + _apple(store, vivant) + BOUTON_ANDROID + '</span>'

def _apple(store, vivant):
    return ('<a class="store" href="%s">%s<span><small>Télécharger dans</small>l\'App Store</span></a>' % (store, APPLE)) if vivant else \
           ('<span class="store off">%s<span><small>Bientôt dans</small>l\'App Store</span></span>' % APPLE)

def page_guide(g, tous, i, store, vivant):
    mots = sum(len(' '.join(b[1:]).split()) for b in g['blocs'])
    minutes = max(1, round(mots / 200))
    titres = [b[1] for b in g['blocs'] if b[0] == 'h']
    corps, n = '', 0
    for b in g['blocs']:
        if b[0] == 'h':
            n += 1; corps += '<h2 id="p%d">%s</h2>' % (n, H.escape(b[1]))
        elif b[0] == 'l':
            corps += '<ul class="points">%s</ul>' % ''.join('<li><span>%s</span></li>' % H.escape(x) for x in b[1:])
        else:
            corps += '<p>%s</p>' % H.escape(b[1])
    somm = ('<nav class="sommaire" aria-label="Sommaire"><b>Dans ce guide</b><ol>%s</ol></nav>' % ''.join('<li><a href="#p%d">%s</a></li>' % (k + 1, H.escape(t)) for k, t in enumerate(titres))) if len(titres) >= 3 else ''
    if g.get('mois'):
        autour = [x for x in tous if x.get('mois') in (g['mois'] - 1, g['mois'] + 1)] + [x for x in tous if not x.get('mois') and x['de'] <= g['mois'] - 1 < x['a']]
    else:
        autour = [x for x in tous if not x.get('mois') and x['id'] != g['id']]
    autour = [x for x in autour if x['id'] != g['id']][:3]
    meta = '<div class="meta"><span>%s</span><span>%d min de lecture</span></div>' % ('Mois %d' % g['mois'] if g.get('mois') else 'Guide pratique', minutes)
    ld = '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":%s,"description":%s,"image":"https://jdjweb.app%s/guides/img/%s.webp","inLanguage":"fr","datePublished":"%s","dateModified":"%s","publisher":{"@type":"Organization","name":"JDJWeb"}}</script>' % (
        json_s(g['titre']), json_s(g['resume']), BASE, g['id'], g.get('date', '2027-01-02'), g.get('maj', g.get('date', '2027-01-02')))
    return (tete(g['titre'] + ' | Tibou : suivi bébé', g['resume'], '%s/guides/%s/' % (BASE, g['id']), '%s/guides/img/%s.webp' % (BASE, g['id'])).replace('</head>', ld + '</head>', 1)
            + '<main class="art" style="--c:%s"><div class="ariane"><a href="%s/">Tibou : suivi bébé</a> › <a href="%s/guides/">Guides</a></div>' % (COULEURS[i % len(COULEURS)], BASE, BASE)
            + '<img class="couv" src="%s/guides/img/%s.webp" alt="" width="1200" height="630">' % (BASE, g['id'])
            + '<h1>%s</h1>%s<p class="chapo">%s</p>%s%s' % (H.escape(g['titre']), meta, H.escape(g['resume']), somm, corps)
            + '<div class="appli"><img src="%s/icone.png" alt=""><div><h3>Note tout en un geste avec Tibou : suivi bébé</h3><p>Biberons, couches, dodos, santé et un guide pour chaque mois, partagés avec l\'autre parent. Gratuit (financé par la pub), sans compte.</p>%s</div></div>' % (BASE, bouton(store, vivant))
            + '<p class="note">Ce guide donne des repères généraux et ne remplace pas l\'avis de ton médecin, de ta sage-femme ou de la PMI. En cas d\'urgence, appelle le 15.</p></main>'
            + ('<section><div class="titrebloc"><h2>À lire aussi</h2></div><div class="grille">%s</div></section>' % ''.join(carte(x) for x in autour) if autour else '')
            + pied())

def json_s(s):
    import json
    return json.dumps(s, ensure_ascii=False)

def page_liste(tous, store, vivant):
    mensuels = [g for g in tous if g.get('mois')]
    prat = [g for g in tous if not g.get('mois')]
    return (tete('Guides pour les parents, mois par mois | Tibou : suivi bébé', 'Un guide pour chaque mois de bébé et des conseils pratiques : sommeil, biberons, fièvre, coliques, diversification, vaccins, dents, bain.', BASE + '/guides/', BASE + '/guides/img/mois-1.webp')
            + '<main><div class="heroliste"><div><div class="ariane"><a href="%s/">Tibou : suivi bébé</a> › Guides</div><h1>Les guides des jeunes parents</h1><p>Un guide pour chaque mois de bébé, et des conseils pratiques écrits simplement, pour les questions de tous les jours.</p>%s</div><img src="%s/guides/img/sommeil-en-securite.webp" alt="" width="1200" height="630"></div>' % (BASE, bouton(store, vivant), BASE)
            + '<div class="titrebloc"><h2>Mois par mois</h2><p>Choisis l\'âge de ton bébé.</p></div><div class="mois">%s</div>' % ''.join('<a href="%s/guides/%s/"><small>Mois</small>%d</a>' % (BASE, g['id'], g['mois']) for g in mensuels)
            + '<div class="titrebloc"><h2>Guides pratiques</h2><p>Sommeil, biberons, santé, bain : l\'essentiel, sans jargon.</p></div><div class="grille">%s</div>' % ''.join(carte(g) for g in prat)
            + '<div class="titrebloc"><h2>Les 12 premiers mois</h2><p>Ce que bébé découvre, ses repas, son sommeil et les rendez-vous, mois après mois.</p></div><div class="grille">%s</div></main>' % ''.join(carte(g) for g in mensuels)
            + pied())
