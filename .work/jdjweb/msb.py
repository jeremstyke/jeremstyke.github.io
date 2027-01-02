# -*- coding: utf-8 -*-
# 1er janv. 2027 : mini-site de l'appli iPhone « Tibou » sur jdjweb.app/monsuivibebe/
# Pages : accueil, rejoindre (lien d'invitation entre parents), confidentialité, assistance.
import os, re, shutil, json, html as H

P = 'monsuivibebe'
STORE = 'https://apps.apple.com/app/id6855256110'
VIVANT = False   # passer à True quand l'appli est publiée sur l'App Store
MAIL = 'contact@qrcodegratuit.org'
ICI = os.path.dirname(os.path.abspath(__file__))

CSS = '''<style>
:root{--fond:#EEF4FF;--encre:#23214A;--doux:#6B6A8C;--violet:#5B4BDB;--peche:#FFE3D3;--menthe:#D6F2E6;--lilas:#E6E1FF;--ciel:#DCEBFF;--rose:#FFE0EA;--miel:#FFF1C9}
*{box-sizing:border-box}body{margin:0;background:var(--fond);color:var(--encre);font:17px/1.55 Nunito,system-ui,-apple-system,sans-serif}
.w{max-width:720px;margin:0 auto;padding:28px 20px 60px}h1,h2{font-family:Fredoka,system-ui,sans-serif;line-height:1.2}
h1{font-size:34px;margin:12px 0 10px}h2{font-size:22px;margin:32px 0 10px}p{margin:0 0 14px}a{color:var(--violet);font-weight:700}
.carte{background:#fff;border-radius:24px;padding:22px;margin:16px 0}.doux{color:var(--doux)}
.btn{display:inline-block;background:var(--encre);color:#fff;text-decoration:none;border-radius:16px;padding:14px 22px;font-weight:800;margin:6px 8px 6px 0}
.btn.v{background:var(--violet)}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.g div{border-radius:20px;padding:16px}.ic{width:96px;height:96px;border-radius:24px}footer{margin-top:40px;font-size:14px;color:var(--doux)}
</style>'''

def page(titre, desc, corps, index=True, chemin=''):
    return ('<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><meta name="description" content="%s">%s'
            '<link rel="canonical" href="https://jdjweb.app/%s/%s"><link rel="icon" href="/%s/icone.png">'
            '<meta name="apple-itunes-app" content="app-id=6855256110"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">%s</head><body><div class="w">%s'
            '<footer><a href="/%s/">Tibou : suivi bébé</a> - <a href="/%s/confidentialite/">Confidentialité</a> - '
            '<a href="/%s/assistance/">Assistance</a> - <a href="https://jdjweb.app/">JDJWeb</a></footer></div></body></html>') % (
        titre, desc, '' if index else '<meta name="robots" content="noindex">', P, chemin, P, CSS, corps, P, P, P)

ACCUEIL = '''<img class="ic" src="/monsuivibebe/icone.png" alt="Icône de l'appli Tibou : suivi bébé">
<h1>Suivre son bébé ne devrait jamais être payant</h1>
<p>Biberons, couches, dodos, soins, médicaments et poids : tout se note en un geste, et toute la famille voit la même chose en direct. Gratuit (financé par la pub), sans compte.</p>
<a class="btn" href="%s">Télécharger sur l'App Store</a>
<div class="carte" id="parr" style="display:none;background:var(--miel)"><b>Tu as été parrainé !</b><br>Installe l'appli, puis au démarrage touche « J'ai un code de parrainage » et entre le code <b id="pcode" style="font-size:22px;letter-spacing:2px"></b></div>
<script>(function(){var c=(new URLSearchParams(location.search).get('parrain')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);if(c.length===6){document.getElementById('pcode').textContent=c;document.getElementById('parr').style.display='block'}})();</script>
<div class="g" style="margin-top:22px">
<div style="background:var(--peche)"><b>Un appui, c'est noté</b><br>Le biberon reprend la dernière quantité. Appui long pour les détails.</div>
<div style="background:var(--menthe)"><b>Les deux parents synchronisés</b><br>Ce que l'un note, l'autre le voit tout de suite.</div>
<div style="background:var(--lilas)"><b>Il fait ses nuits ?</b><br>L'appli le voit et ajuste le prochain biberon.</div>
<div style="background:var(--ciel)"><b>Mode nounou et grands-parents</b><br>Une version très simple, avec l'essentiel à savoir.</div>
<div style="background:var(--rose)"><b>Médicaments et vaccins</b><br>Dernière prise, dernier poids, vaccins faits. Jamais de calcul de dose.</div>
<div style="background:var(--lilas)"><b>Jumeaux, frères et sœurs</b><br>Jusqu'à 6 bébés dans la même famille, chacun son suivi.</div>
<div style="background:var(--miel)"><b>Courbe de poids et stats</b><br>Lait, sommeil, couches sur 7 jours, comparés à la semaine d'avant.</div>
</div>
<p><a href="/monsuivibebe/guides/">Lire les guides pour les parents, mois par mois</a></p>
<h2>Questions</h2>
<div class="carte"><p><b>Faut-il créer un compte ?</b><br>Non. Un prénom suffit. Pour partager, on envoie un lien d'invitation.</p>
<p><b>C'est vraiment gratuit ?</b><br>Oui. L'appli est financée par une petite publicité discrète, jamais la nuit ni pendant qu'on note.</p>
<p style="margin:0"><b>Et la santé de mon bébé ?</b><br>L'appli aide à noter, elle ne remplace pas l'avis d'un médecin. En cas d'urgence, appelle le 15.</p></div>''' % STORE

REJOINDRE = '''<img class="ic" src="/monsuivibebe/icone.png" alt="">
<h1>Rejoindre le suivi</h1>
<p id="msg">On t'a invité à suivre un bébé dans <b>Tibou : suivi bébé</b>.</p>
<div class="carte"><p><b>1.</b> Installe l'appli (gratuite, financée par la pub).</p><a class="btn" href="%s">Télécharger sur l'App Store</a>
<p style="margin-top:16px"><b>2.</b> Ouvre l'invitation dans l'appli.</p><a class="btn v" id="ouvrir" href="monsuivibebe://rejoindre">Ouvrir dans l'appli</a>
<p class="doux" style="margin-top:16px">Si le bouton ne marche pas : copie le lien de cette page, puis dans l'appli, touche « J'ai reçu une invitation » et colle-le.</p>
<a class="btn" href="#" id="copier" style="background:#fff;color:var(--encre);border:2px solid var(--lilas)">Copier le lien</a></div>
<script>
(function(){var h=location.hash.slice(1),q={};h.split('&').forEach(function(x){var k=x.split('=');if(k[0])q[k[0]]=decodeURIComponent(k[1]||'')});
if(!/^[0-9a-f-]{36}$/i.test(q.f||'')){document.getElementById('msg').textContent="Ce lien d'invitation est incomplet. Demande à la personne de te le renvoyer.";return}
var r=q.r==='garde'?'garde':'parent';if(r==='garde')document.getElementById('msg').innerHTML="On t'a invité à garder un bébé dans <b>Tibou : suivi bébé</b>.";
document.getElementById('ouvrir').href='monsuivibebe://rejoindre?f='+q.f+'&r='+r;
document.getElementById('copier').onclick=function(e){e.preventDefault();var t=location.href;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){e.target.textContent='Lien copié'},function(){prompt('Copie ce lien :',t)})};
})();
</script>''' % STORE

CONFID = '''<h1>Confidentialité</h1><p class="doux">Tibou : suivi bébé, mise à jour le 1er janvier 2027</p>
<div class="carte">
<h2 style="margin-top:0">Ce que l'appli garde</h2>
<p>Le prénom et la date de naissance du bébé, les prénoms des membres de la famille, et ce que vous notez (biberons, couches, dodos, soins, médicaments, mesures, vaccins, notes).</p>
<p>Il n'y a pas de compte : ni e-mail, ni mot de passe, ni numéro de téléphone.</p>
<h2>Où sont les données</h2>
<p>Sur votre téléphone, et sur un serveur en Europe (Supabase, Paris) pour que la famille voie les mêmes informations. Seules les personnes qui ont le lien d'invitation de votre famille peuvent y accéder. Gardez ce lien pour vous.</p>
<h2>Photos du livre de bébé</h2><p>Les photos que vous ajoutez au livre de bébé sont réduites sur votre téléphone puis gardées dans un espace privé, visible seulement par les membres de votre famille (aucun lien public). Retirer un souvenir supprime sa photo ; supprimer la famille supprime toutes les photos définitivement.</p>
<h2>Compte (facultatif)</h2><p>Vous pouvez créer un compte avec votre adresse e-mail pour retrouver votre suivi et vos photos sur un nouveau téléphone. Un code à usage unique vous est envoyé par e-mail (service Resend) ; il n'y a pas de mot de passe. L'adresse sert seulement à ce compte : jamais de publicité par e-mail, jamais revendue. Vous pouvez supprimer votre compte à tout moment dans l'onglet Famille.</p>
<h2>Publicité</h2>
<p>L'appli affiche des publicités Google AdMob. Au premier lancement, l'iPhone vous demande si vous acceptez le suivi, puis un message vous laisse choisir vos préférences. Vous pouvez les changer à tout moment dans Famille, « Choix publicitaires ». Les données de santé de votre bébé ne sont jamais envoyées aux régies.</p>
<h2>Supprimer vos données</h2>
<p>Dans l'appli : Famille, « Supprimer toutes les données ». Tout est effacé du serveur, tout de suite, pour toute la famille. Un parent peut aussi retirer l'accès d'une personne.</p>
<h2>Enfants</h2>
<p>L'appli est faite pour les parents et les personnes qui gardent l'enfant, pas pour les enfants eux-mêmes.</p>
<h2>Contact</h2>
<p><a href="mailto:%s?subject=Mon%%20suivi%%20b%%C3%%A9b%%C3%%A9">%s</a></p>
</div>''' % (MAIL, MAIL)

ASSIST = '''<h1>Assistance</h1>
<div class="carte"><p><b>Inviter l'autre parent ou une nounou</b><br>Dans l'onglet Famille, touchez « Inviter l'autre parent » ou « Inviter nounou ou grand-parent », puis envoyez le lien.</p>
<p><b>Je ne vois pas ce que l'autre parent a noté</b><br>Vérifiez que les deux téléphones sont connectés à Internet. La synchronisation se fait toute seule en quelques secondes.</p>
<p><b>Corriger ou supprimer une entrée</b><br>Touchez la ligne dans « Aujourd'hui », modifiez-la ou supprimez-la.</p>
<p style="margin:0"><b>Une question, une idée ?</b><br>Écrivez-nous : <a href="mailto:%s?subject=Mon%%20suivi%%20b%%C3%%A9b%%C3%%A9">%s</a></p></div>''' % (MAIL, MAIL)

def mini_site(dest):
    d = os.path.join(dest, P)
    os.makedirs(d, exist_ok=True)
    shutil.copy(os.path.join(ICI, 'monsuivibebe-src', 'icone.png'), os.path.join(d, 'icone.png'))
    shutil.copytree(os.path.join(ICI, 'monsuivibebe-src', 'captures'), os.path.join(d, 'captures'), dirs_exist_ok=True)
    pages = [('', "Tibou : suivi bébé, l'appli gratuite sur iPhone",
              "Biberons, couches, dodos, médicaments et poids notés en un geste, synchronisés entre les parents. Gratuit (financé par la pub), sans compte.", ACCUEIL, True),
             ('rejoindre/', 'Rejoindre le suivi | Tibou : suivi bébé', "Invitation à suivre un bébé dans l'appli Tibou : suivi bébé.", REJOINDRE, False),
             ('confidentialite/', 'Confidentialité | Tibou : suivi bébé', "Politique de confidentialité de l'appli Tibou : suivi bébé.", CONFID, True),
             ('assistance/', 'Assistance | Tibou : suivi bébé', "Aide et contact pour l'appli Tibou : suivi bébé.", ASSIST, True)]
    for chemin, t, desc, corps, idx in pages:
        f = os.path.join(d, chemin, 'index.html'); os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(page(t, desc, corps, idx, chemin))
    # 2 janv. 2027 : guides de l'appli (mis à jour dans l'appli sans build) + une page web par guide
    src = os.path.join(ICI, '..', 'bebe-app', 'src', 'lib', 'guides.json')
    lot = json.load(open(src, encoding='utf-8'))
    open(os.path.join(d, 'guides.json'), 'w', encoding='utf-8').write(json.dumps(lot, ensure_ascii=False))
    import msb_guides   # 2 janv. 2027 : pages des guides avec couvertures illustrées
    shutil.copytree(os.path.join(ICI, 'monsuivibebe-src', 'guides'), os.path.join(d, 'guides', 'img'), dirs_exist_ok=True)
    for n, g in enumerate(lot['guides']):
        f = os.path.join(d, 'guides', g['id'], 'index.html'); os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(msb_guides.page_guide(g, lot['guides'], n, STORE, VIVANT))
        pages.append(('guides/%s/' % g['id'], '', '', '', True))
    open(os.path.join(d, 'guides', 'index.html'), 'w', encoding='utf-8').write(msb_guides.page_liste(lot['guides'], STORE, VIVANT))
    pages.append(('guides/', '', '', '', True))
    import msb_invitation   # 2 janv. 2027 : vraie page d'invitation, personnalisée
    open(os.path.join(d, 'rejoindre', 'index.html'), 'w', encoding='utf-8').write(msb_invitation.page(STORE, VIVANT, MAIL))
    shutil.copy(os.path.join(ICI, 'monsuivibebe-src', 'invitation.png'), os.path.join(d, 'invitation.png'))
    import msb_succes   # 2 janv. 2027 : page d'un succès partagé, qui ramène vers l'accueil
    os.makedirs(os.path.join(d, 'succes'), exist_ok=True)
    open(os.path.join(d, 'succes', 'index.html'), 'w', encoding='utf-8').write(msb_succes.page(STORE, VIVANT))
    shutil.copy(os.path.join(ICI, 'monsuivibebe-src', 'succes.png'), os.path.join(d, 'succes.png'))
    import msb_blog   # 2 janv. 2027 : blog (comparatifs d'applis, articles SEO)
    os.makedirs(os.path.join(d, 'blog'), exist_ok=True)
    open(os.path.join(d, 'blog', 'index.html'), 'w', encoding='utf-8').write(msb_blog.page_liste(STORE, VIVANT)); pages.append(('blog/', '', '', '', True))
    for a in msb_blog.ARTICLES:
        f = os.path.join(d, 'blog', a['id'], 'index.html'); os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(msb_blog.page_article(a, STORE, VIVANT)); pages.append(('blog/%s/' % a['id'], '', '', '', True))
    import msb_accueil   # 2 janv. 2027 : vraie page d'accueil, très jolie
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(msb_accueil.accueil(STORE, VIVANT, lot['guides'], MAIL, msb_blog.ARTICLES))
    # 2 janv. 2027 (Jeremy : « des super belles images de partage pour toutes les pages ») : images faites par msb_og.py
    shutil.copytree(os.path.join(ICI, 'monsuivibebe-src', 'og'), os.path.join(d, 'og'), dirs_exist_ok=True)
    nog = 0
    for racine, _, fichiers in os.walk(d):
        if 'index.html' not in fichiers: continue
        rel = os.path.relpath(racine, d).replace(os.sep, '/'); rel = '' if rel == '.' else rel + '/'
        g = rel[len('guides/'):-1] if rel.startswith('guides/') and rel != 'guides/' else ''
        b = rel[len('blog/'):-1] if rel.startswith('blog/') and rel != 'blog/' else ''
        nom = 'blog-' + b if b else {'': 'accueil', 'guides/': 'guides', 'blog/': 'blog', 'rejoindre/': 'invitation', 'succes/': 'succes', 'confidentialite/': 'confidentialite', 'assistance/': 'assistance'}.get(rel, 'guide-' + g if g else '')
        if not nom or not os.path.exists(os.path.join(d, 'og', nom + '.jpg')): nom = 'guides' if g else 'accueil'
        f = os.path.join(racine, 'index.html'); t = open(f, encoding='utf-8').read()
        t = re.sub(r'<meta property="og:image(:width|:height)?" content="[^"]*">', '', t)
        t = re.sub(r'<meta name="twitter:[a-z]+" content="[^"]*">', '', t)
        titre = re.search(r'<title>(.*?)</title>', t, re.S); desc = re.search(r'<meta name="description" content="([^"]*)"', t)
        meta = '<meta property="og:image" content="https://jdjweb.app/%s/og/%s.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">' % (P, nom)
        if 'property="og:title"' not in t and titre: meta += '<meta property="og:title" content="%s">' % titre.group(1).strip()
        if 'property="og:description"' not in t and desc: meta += '<meta property="og:description" content="%s">' % desc.group(1)
        if 'property="og:site_name"' not in t: meta += '<meta property="og:site_name" content="Tibou : suivi bébé">'
        if 'property="og:type"' not in t: meta += '<meta property="og:type" content="website">'
        t = t.replace('</head>', meta + '</head>', 1); open(f, 'w', encoding='utf-8').write(t); nog += 1
    print('images de partage Tibou :', nog, 'pages')
    open(os.path.join(d, 'sitemap.xml'), 'w').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join('<url><loc>https://jdjweb.app/%s/%s</loc></url>\n' % (P, c) for c, _, _, _, i in pages if i) + '</urlset>\n')
    print('mini-site Tibou :', len(pages), 'pages')
