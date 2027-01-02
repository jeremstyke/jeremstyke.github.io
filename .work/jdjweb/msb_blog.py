# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « des articles SEO pour ramener du monde sur mes applis ») : blog de Tibou : suivi bébé (/monsuivibebe/blog/, servi sur tibou-app.com/blog/).
import html as H, json
import msb_guides as MG
from msb_blog_data import ARTICLES

BASE = MG.BASE
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
CSS_BLOG = '''<style>
.tab{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border-radius:22px;overflow:hidden;margin:0 0 20px;font-size:15.5px;line-height:1.45}
.tab th{background:var(--encre);color:#fff;text-align:left;padding:12px 14px;font:600 15px Fredoka,sans-serif}.tab td{padding:12px 14px;border-top:1px solid #EEF1FA;vertical-align:top}
.tab tbody tr:first-child td{background:#F3F0FF;font-weight:800}.tab{min-width:620px}.tabw{overflow-x:auto;margin:0 -4px;padding:0 4px}
.entete{display:flex;align-items:center;gap:18px;margin:30px 0 8px}.entete i{font-style:normal;font-size:54px;line-height:1;background:#fff;border-radius:24px;width:88px;height:88px;display:grid;place-items:center;flex:none}
.art h1{margin-top:6px}.vignette{display:grid;place-items:center;aspect-ratio:600/315;font-size:64px;background:var(--vpale)}
</style>'''

def date_fr(d):
    a, m, j = d.split('-'); return '%d %s %s' % (int(j), MOIS[int(m) - 1], a)

def carte(a):
    return ('<a class="carte" href="%s/blog/%s/"><img src="%s/og/blog-%s.jpg" alt="" width="600" height="315" loading="lazy"><div><span class="badge">%s</span><h3>%s</h3><p>%s</p></div></a>'
            % (BASE, a['id'], BASE, a['id'], H.escape(a['tag']), H.escape(a['titre']), H.escape(a['resume'])))

def blocs(a, store, vivant):
    out, n = '', 0
    for b in a['blocs']:
        if b[0] == 'h':
            n += 1; out += '<h2 id="p%d">%s</h2>' % (n, H.escape(b[1]))
        elif b[0] == 'p':
            out += '<p>%s</p>' % b[1]
        elif b[0] == 'l':
            out += '<ul class="points">%s</ul>' % ''.join('<li><span>%s</span></li>' % H.escape(x) for x in b[1:])
        elif b[0] == 't':
            out += '<div class="tabw"><table class="tab"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (
                ''.join('<th>%s</th>' % H.escape(x) for x in b[1]), ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % H.escape(c) for c in r) for r in b[2:]))
        elif b[0] == 'cta':
            out += ('<div class="appli"><img src="%s/icone.png" alt=""><div><h3>Essaie Tibou : suivi bébé</h3><p>Biberons, couches, dodos et santé en un geste, partagés en direct à deux. Gratuit grâce à la pub, sans compte obligatoire.</p>%s</div></div>'
                    % (BASE, MG.bouton(store, vivant)))
    return out

def page_article(a, store, vivant):
    titres = [b[1] for b in a['blocs'] if b[0] == 'h']
    mots = sum(len(' '.join(str(x) for x in b[1:]).split()) for b in a['blocs'])
    somm = ('<nav class="sommaire" aria-label="Sommaire"><b>Dans cet article</b><ol>%s</ol></nav>' % ''.join('<li><a href="#p%d">%s</a></li>' % (k + 1, H.escape(t)) for k, t in enumerate(titres))) if len(titres) >= 3 else ''
    ld = '<script type="application/ld+json">{"@context":"https://schema.org","@type":"BlogPosting","headline":%s,"description":%s,"image":"https://jdjweb.app%s/og/blog-%s.jpg","inLanguage":"fr","datePublished":"%s","dateModified":"%s","publisher":{"@type":"Organization","name":"JDJWeb"}}</script>' % (
        json.dumps(a['titre'], ensure_ascii=False), json.dumps(a['resume'], ensure_ascii=False), BASE, a['id'], a['date'], a.get('maj', a['date']))
    autres = [x for x in ARTICLES if x['id'] != a['id']][:3]
    return (MG.tete(a['titre'] + ' | Tibou : suivi bébé', a['resume'], '%s/blog/%s/' % (BASE, a['id']), '%s/og/blog-%s.jpg' % (BASE, a['id'])).replace('</head>', ld + CSS_BLOG + '</head>', 1)
            .replace('<a href="%s/guides/">Guides</a></nav>' % BASE, '<a href="%s/guides/">Guides</a><a href="%s/blog/">Blog</a></nav>' % (BASE, BASE), 1)
            + '<main class="art"><div class="ariane"><a href="%s/">Tibou : suivi bébé</a> › <a href="%s/blog/">Blog</a></div>' % (BASE, BASE)
            + '<div class="entete"><i>%s</i><div class="meta" style="margin:0"><span>%s</span><span>%s</span><span>%d min de lecture</span></div></div>' % (a['emoji'], H.escape(a['tag']), date_fr(a['date']), max(2, round(mots / 200)))
            + '<h1>%s</h1><p class="chapo">%s</p>%s%s' % (H.escape(a['titre']), H.escape(a['resume']), somm, blocs(a, store, vivant))
            + '<p class="note">Cet article donne des repères généraux et ne remplace pas l\'avis de ton médecin, de ta sage-femme ou de la PMI. Les prix et fonctions des autres applis peuvent changer : vérifie-les sur leur fiche.</p></main>'
            + '<section><div class="titrebloc"><h2>À lire aussi</h2></div><div class="grille">%s</div></section>' % ''.join(carte(x) for x in autres)
            + MG.pied())

def page_liste(store, vivant):
    tries = sorted(ARTICLES, key=lambda a: a['date'], reverse=True)
    return (MG.tete('Le blog des jeunes parents | Tibou : suivi bébé', "Comparatifs d'applis de suivi bébé, allaitement, partage à deux : des articles simples pour les jeunes parents.", BASE + '/blog/', BASE + '/og/blog.jpg').replace('</head>', CSS_BLOG + '</head>', 1)
            .replace('<a href="%s/guides/">Guides</a></nav>' % BASE, '<a href="%s/guides/">Guides</a><a href="%s/blog/">Blog</a></nav>' % (BASE, BASE), 1)
            + '<main><div class="heroliste" style="grid-template-columns:1fr"><div><div class="ariane"><a href="%s/">Tibou : suivi bébé</a> › Blog</div><h1>Le blog des jeunes parents</h1><p>Comparatifs d\'applis, allaitement, sommeil, organisation à deux : des articles simples, sans jargon.</p></div></div>' % BASE
            + '<div class="grille">%s</div>' % ''.join(carte(a) for a in tries)
            + '<div class="appli"><img src="%s/icone.png" alt=""><div><h3>Tibou : suivi bébé</h3><p>L\'appli gratuite pour noter biberons, couches et dodos à deux, en direct.</p>%s</div></div></main>' % (BASE, MG.bouton(store, vivant))
            + MG.pied())
