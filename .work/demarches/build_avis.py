#!/usr/bin/env python3
"""Pages d'avis sur les accueils des administrations : CAF, CPAM, France Travail, centres des impôts, préfectures (7 déc 2026, demande de Jeremy : avis sur chaque agence des administrations).

Une page par accueil de CAF (468), plus la page /avis-caf/. Adresses, horaires et téléphones :
Annuaire de l'administration (DILA, licence ouverte), copiés dans la table dm_agences.
Les avis viennent des membres connectés (dm_agence_avis), via dm-questions?a=agences.

Usage : python3 build_avis.py <dossier du site> [fichier JSON de test]
Lancé par la synchro du dépôt jeremstyke/demarches, après build_questions.py.
"""
import html
import json
import os
import re
import sys
import urllib.request
from datetime import date

SITE = "https://pdfdemarches.fr"
API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/dm-questions?a=agences&type="
DEPS = {"01":"Ain","02":"Aisne","03":"Allier","04":"Alpes-de-Haute-Provence","05":"Hautes-Alpes","06":"Alpes-Maritimes","07":"Ardèche","08":"Ardennes","09":"Ariège","10":"Aube","11":"Aude","12":"Aveyron","13":"Bouches-du-Rhône","14":"Calvados","15":"Cantal","16":"Charente","17":"Charente-Maritime","18":"Cher","19":"Corrèze","20":"Corse","21":"Côte-d'Or","22":"Côtes-d'Armor","23":"Creuse","24":"Dordogne","25":"Doubs","26":"Drôme","27":"Eure","28":"Eure-et-Loir","29":"Finistère","30":"Gard","31":"Haute-Garonne","32":"Gers","33":"Gironde","34":"Hérault","35":"Ille-et-Vilaine","36":"Indre","37":"Indre-et-Loire","38":"Isère","39":"Jura","40":"Landes","41":"Loir-et-Cher","42":"Loire","43":"Haute-Loire","44":"Loire-Atlantique","45":"Loiret","46":"Lot","47":"Lot-et-Garonne","48":"Lozère","49":"Maine-et-Loire","50":"Manche","51":"Marne","52":"Haute-Marne","53":"Mayenne","54":"Meurthe-et-Moselle","55":"Meuse","56":"Morbihan","57":"Moselle","58":"Nièvre","59":"Nord","60":"Oise","61":"Orne","62":"Pas-de-Calais","63":"Puy-de-Dôme","64":"Pyrénées-Atlantiques","65":"Hautes-Pyrénées","66":"Pyrénées-Orientales","67":"Bas-Rhin","68":"Haut-Rhin","69":"Rhône","70":"Haute-Saône","71":"Saône-et-Loire","72":"Sarthe","73":"Savoie","74":"Haute-Savoie","75":"Paris","76":"Seine-Maritime","77":"Seine-et-Marne","78":"Yvelines","79":"Deux-Sèvres","80":"Somme","81":"Tarn","82":"Tarn-et-Garonne","83":"Var","84":"Vaucluse","85":"Vendée","86":"Vienne","87":"Haute-Vienne","88":"Vosges","89":"Yonne","90":"Territoire de Belfort","91":"Essonne","92":"Hauts-de-Seine","93":"Seine-Saint-Denis","94":"Val-de-Marne","95":"Val-d'Oise","97":"Outre-mer"}
# Une entrée par administration : dossier, nom court, nom du hub, liens utiles.
TYPES = {
    "caf": {"dir": "avis-caf", "court": "CAF", "org": "la Caf", "hub": "Avis CAF : toutes les CAF de France, adresses et horaires", "h1": "Avis sur les CAF : adresses, horaires et expériences",
            "liens": [("/guides/contacter-la-caf/", "Contacter la Caf : téléphone, messagerie, rendez-vous"), ("/guides/taille-max-fichier-caf/", "Envoyer un document à la Caf"), ("/guides/dates-versement-caf/", "Dates de versement des aides Caf"), ("/modeles/recours-caf/", "Faire un recours contre une décision de la Caf"), ("/caf/", "Toutes les démarches CAF")], "dossier": True},
    "cpam": {"dir": "avis-cpam", "court": "CPAM", "org": "l'Assurance Maladie", "hub": "Avis CPAM : tous les accueils, adresses et horaires", "h1": "Avis sur les CPAM : adresses, horaires et expériences",
             "liens": [("/guides/contacter-ameli/", "Contacter l'Assurance Maladie (ameli)"), ("/ameli/", "Toutes les démarches Assurance Maladie"), ("/mutuelle/", "Mutuelle : les démarches")], "dossier": True},
    "france-travail": {"dir": "avis-france-travail", "court": "France Travail", "org": "France Travail", "hub": "Avis France Travail : toutes les agences, adresses et horaires", "h1": "Avis sur les agences France Travail : adresses, horaires et expériences",
                       "liens": [("/guides/contacter-france-travail/", "Contacter France Travail"), ("/guides/dates-paiement-france-travail/", "Dates de paiement France Travail"), ("/guides/envoyer-document-france-travail/", "Envoyer un document à France Travail"), ("/creer-un-cv/", "Créer son CV gratuitement"), ("/france-travail/", "Toutes les démarches France Travail")], "dossier": True},
    "impots": {"dir": "avis-centre-impots", "court": "Centre des impôts", "org": "le centre des finances publiques", "hub": "Avis centres des impôts (SIP) : adresses et horaires", "h1": "Avis sur les centres des impôts (SIP) : adresses, horaires et expériences",
               "liens": [("/guides/contacter-les-impots/", "Contacter les impôts : téléphone, messagerie, rendez-vous"), ("/guides/taille-max-fichier-impots/", "Envoyer un document aux impôts"), ("/impots/", "Toutes les démarches impôts")], "dossier": False},
    "prefecture": {"dir": "avis-prefecture", "court": "Préfecture", "org": "la préfecture", "hub": "Avis préfectures : adresses, horaires et expériences", "h1": "Avis sur les préfectures : adresses, horaires et expériences",
                   "liens": [("/ants/", "Carte d'identité, passeport, permis : démarches ANTS"), ("/anef-titre-de-sejour/", "Titre de séjour : démarches ANEF"), ("/guides/contacter-ants/", "Contacter l'ANTS")], "dossier": False},
}
JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
MIN_NOTE = 3  # note moyenne affichée à partir de 3 avis


def e(x):
    return html.escape(str(x or ""), quote=True)


def dep_de(a):
    m = re.search(r"\((?:Caf|CPAM)\) (?:de la |de l'|du |des |de |d')?(.+?) - ", a.get("nom") or "")
    if m:
        return m.group(1)
    if a.get("type") == "prefecture":
        return a.get("lieu") or ""
    return DEPS.get((a.get("code_postal") or "")[:2], "")


def lieu_de(nom):
    m = re.search(r" - (.+)$", nom or "")
    return m.group(1) if m else nom


def ville_de(a):
    v = a.get("lieu") or a.get("commune") or a.get("nom") or ""
    return re.sub(r"\s+Cedex.*$", "", v, flags=re.I)


def nom_court(a, T):
    v = ville_de(a)
    if a.get("type") == "prefecture":
        return f"Préfecture ({v})"
    return f"{T['court']} {v}"


def heure(h):
    if not h:
        return ""
    hh, mm = h[:5].split(":")
    return f"{int(hh)}h{mm if mm != '00' else ''}"


def horaires_html(hs):
    if not hs:
        return "<p>Horaires non indiqués dans l'annuaire officiel : renseignez-vous par téléphone ou sur le site officiel avant de vous déplacer.</p>"
    out = []
    for p in hs:
        j1, j2 = p.get("nom_jour_debut") or "", p.get("nom_jour_fin") or ""
        jours = j1 if (not j2 or j1 == j2) else f"{j1} au {j2.lower()}"
        plages = []
        for k in ("1", "2"):
            d, f = p.get(f"valeur_heure_debut_{k}"), p.get(f"valeur_heure_fin_{k}")
            if d and f:
                plages.append(f"{heure(d)} à {heure(f)}")
        txt = " et ".join(plages)
        com = (p.get("commentaire") or "").strip()
        ligne = f"<b>{e(jours)}</b>" + (f" : {e(txt)}" if txt else "") + (f" <small>({e(com)})</small>" if com else "")
        out.append(f"<li>{ligne}</li>")
    return "<ul>" + "".join(out) + "</ul>"


def tel_html(ts):
    if not ts:
        return "<p>Numéro non indiqué dans l'annuaire officiel.</p>"
    return "<ul>" + "".join(f"<li><b>{e(t.get('valeur'))}</b>" + (f" : {e(t.get('description'))}" if t.get("description") else "") + "</li>" for t in ts) + "</ul>"


def etoiles(n):
    n = round(n)
    return "★" * n + "☆" * (5 - n)


def stats(av):
    g = [v["g"] for v in av if v.get("g")]
    if not g:
        return None, 0
    return sum(g) / len(g), len(g)


def date_fr(iso):
    try:
        d = date.fromisoformat(str(iso)[:10])
        M = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
        return f"{d.day} {M[d.month - 1]} {d.year}"
    except Exception:
        return ""


def maj(a):
    m = re.match(r"(\d\d)/(\d\d)/(\d{4})", a.get("maj_source") or "")
    return f"{int(m.group(1))}/{m.group(2)}/{m.group(3)}" if m else ""


def slugifier(t):
    import unicodedata
    t = unicodedata.normalize("NFD", t or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def url_dep(T, dep):
    return f"/{T['dir']}/departement/{slugifier(dep)}/"


def resume_horaires(hs):
    """« du lundi au vendredi de 8h30 à 12h et de 13h30 à 16h30 » pour les réponses de FAQ."""
    out = []
    for p in hs or []:
        j1, j2 = (p.get("nom_jour_debut") or "").lower(), (p.get("nom_jour_fin") or "").lower()
        jours = f"le {j1}" if (not j2 or j1 == j2) else f"du {j1} au {j2}"
        pl = [f"de {heure(p.get('valeur_heure_debut_' + k))} à {heure(p.get('valeur_heure_fin_' + k))}" for k in ("1", "2") if p.get("valeur_heure_debut_" + k) and p.get("valeur_heure_fin_" + k)]
        out.append(jours + (" " + " et ".join(pl) if pl else ""))
    return "; ".join(out)


def faq(qr):
    """qr : [(question, réponse texte)] -> (html, objet FAQPage)."""
    qr = [x for x in qr if x[1]]
    if not qr:
        return "", None
    h = "<h2>Questions fréquentes</h2>" + "".join(f"<details><summary>{e(q)}</summary><p>{e(r)}</p></details>" for q, r in qr)
    return h, {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in qr]}


def base_page(root):
    return open(os.path.join(root, "questions", "index.html"), encoding="utf-8").read()


def habiller(base, titre, desc, url, main, ld, prof):
    s = base
    s = re.sub(r"<title>.*?</title>", f"<title>{e(titre)}</title>", s, flags=re.S)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(desc), s)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(desc), s)
    s = re.sub(r'(<meta property="og:(?:title|image:alt)" content=")[^"]*', lambda m: m.group(1) + e(titre), s)
    s = s.replace(f"{SITE}/questions/", url)
    if prof > 1:
        s = s.replace('"../', '"' + "../" * prof)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, count=1, flags=re.S)
    s = re.sub(r'<script src="[^"]*questions\.js[^"]*" defer></script>', '<script src="/assets/avis.js?v=2" defer></script>', s)
    s = re.sub(r'<main class="wrap">.*?</main>', lambda m: main, s, flags=re.S)
    return s


def page_agence(base, a, voisins, T):
    slug, nom, D = a["slug"], a["nom"], T["dir"]
    ville, dep, court = ville_de(a), dep_de(a), nom_court(a, T)
    url = f"{SITE}/{D}/{slug}/"
    av = a.get("avis") or []
    moy, n = stats(av)
    titre = f"{court} : avis, horaires et adresse"
    if len(titre) > 65:
        titre = f"{court} : avis et horaires"
    desc = f"{court}{(' (' + dep + ')') if dep and a.get('type') != 'prefecture' else ''} : adresse, horaires d'accueil, téléphone, et les avis des usagers sur l'accueil, le téléphone et les délais."
    adr = ", ".join(x for x in [a.get("adresse"), " ".join(x for x in [a.get("code_postal"), re.sub(r"\s+Cedex.*$", "", a.get("commune") or "", flags=re.I)] if x)] if x)
    note = ""
    if n >= MIN_NOTE:
        note = f'<p class="av-moy"><span class="av-et" aria-hidden="true">{etoiles(moy)}</span> <b>{moy:.1f}/5</b> sur {n} avis</p>'
    elif n:
        note = f'<p class="av-moy">{n} avis pour l\'instant. La note moyenne s\'affiche à partir de {MIN_NOTE} avis.</p>'
    liste = "".join(
        f'<div class="q-temoin"><p><span class="av-et" aria-label="{v["g"]} sur 5">{etoiles(v["g"])}</span>'
        + (f' · accueil {v["a"]}/5' if v.get("a") else "") + (f' · téléphone {v["t"]}/5' if v.get("t") else "")
        + (f' · délai de traitement : {e(v["d"])}' if v.get("d") else "") + "</p>"
        + (f'<p>{e(v["texte"])}</p>' if v.get("texte") else "")
        + f'<small>Un membre, le {date_fr(v.get("date"))}</small></div>'
        for v in av) or "<p>Aucun avis pour l'instant. Vous êtes passé par cet accueil ? Soyez le premier à donner votre avis : ça aide les autres.</p>"
    sel = lambda nm, lab, req="": f'<label class="ff">{lab}<select name="{nm}" {req}><option value="">Choisir</option>' + "".join(f'<option value="{i}">{etoiles(i)} {i}/5</option>' for i in (5, 4, 3, 2, 1)) + "</select></label>"
    delai = '<label class="ff">Délai de traitement de votre dernier dossier (facultatif)<select name="delai"><option value="">Choisir</option><option>moins d\'une semaine</option><option>1 à 2 semaines</option><option>2 à 4 semaines</option><option>1 à 2 mois</option><option>plus de 2 mois</option><option>je ne sais pas</option></select></label>' if T["dossier"] or a.get("type") == "prefecture" else ""
    autres = "".join(f'<li><a href="../{e(v["slug"])}/">{e(nom_court(v, T))}</a></li>' for v in voisins if v["slug"] != slug)
    lieu_txt = lieu_de(nom)
    # 7 déc 2026 (Jeremy : « boost le SEO ») : questions fréquentes tirées des données officielles (rien d'inventé).
    hs = a.get("horaires") or []
    rdv = any(re.search(r"rendez-vous", p.get("commentaire") or "", re.I) for p in hs)
    tels = a.get("telephone") or []
    jours_ouv = {p.get("nom_jour_debut") for p in hs} | {p.get("nom_jour_fin") for p in hs}
    samedi = any(p.get("nom_jour_debut") == "Samedi" or p.get("nom_jour_fin") == "Samedi" for p in hs)
    fq_html, fq_ld = faq([
        (f"Quels sont les horaires de {court} ?", (f"L'accueil est ouvert {resume_horaires(hs)}." + (" Uniquement sur rendez-vous." if rdv else "")) if hs else ""),
        (f"Quelle est l'adresse de {court} ?", f"L'accueil se trouve à cette adresse : {adr}." if adr else ""),
        (f"Comment joindre {court} par téléphone ?", ("Appelez le " + tels[0].get("valeur", "") + ((" (" + tels[0]["description"].rstrip(".") + ")") if tels[0].get("description") else "") + ".") if tels and tels[0].get("valeur") else ""),
        (f"Faut-il un rendez-vous à {court} ?", "Oui, d'après l'annuaire officiel, cet accueil reçoit uniquement sur rendez-vous. Prenez rendez-vous avant de vous déplacer." if rdv else ""),
        (f"L'accueil {court} est-il ouvert le samedi ?", ("Oui, l'accueil est ouvert le samedi." if samedi else "Non, d'après l'annuaire officiel, l'accueil n'est pas ouvert le samedi.") if hs else ""),
    ])
    liens = "".join(f'<li><a href="{u}">{e(t)}</a></li>' for u, t in T["liens"])
    main = f'''<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="/">Accueil</a> › <a href="/{D}/">Avis {e(T["court"])}</a> › {('<a href="' + url_dep(T, dep) + '">' + e(dep) + '</a> › ') if (dep and a.get('type') != 'prefecture') else ''}{e(ville)}</nav>
<h1>{e(court)}{(' (' + e(dep) + ')') if dep and a.get('type') != 'prefecture' else ''} : avis et infos pratiques</h1>
<p class="lead">{e(nom)}. Adresse, horaires, téléphone, et ce qu'en disent les usagers.</p>
{note}
<div class="content">
<h2>Adresse</h2>
<p>{e(adr) or "Adresse non indiquée dans l'annuaire officiel."}</p>
<h2>Horaires d'accueil</h2>
{horaires_html(a.get("horaires"))}
<p class="note">Beaucoup d'accueils reçoivent seulement sur rendez-vous : vérifiez les horaires ci-dessus et prenez rendez-vous avant de vous déplacer.</p>
<h2>Téléphone</h2>
{tel_html(a.get("telephone"))}
{fq_html}
<h2>Les démarches les plus fréquentes</h2>
<ul>{liens}</ul>
<h2 id="avis">Avis des usagers</h2>
<div id="av-liste">{liste}</div>
<form class="formbox" id="av-form" data-slug="{e(slug)}" data-type="{e(a.get('type'))}" data-dir="{D}">
<p><b>Donnez votre avis sur cet accueil</b></p>
{sel("note_globale", "Note globale", "required")}
{sel("note_accueil", "Accueil sur place (facultatif)")}
{sel("note_telephone", "Joignable au téléphone (facultatif)")}
{delai}
<label class="ff">Votre expérience (facultatif)<textarea name="texte" rows="4" maxlength="1500" placeholder="Exemple : rendez-vous obtenu en une semaine, conseiller très clair, dossier traité en 3 semaines."></textarea></label>
<p class="note">Pour donner un avis, il faut être connecté à votre compte gratuit (<a href="/compte/?retour=/{D}/{e(slug)}/">se connecter ou créer un compte</a>, un code par e-mail suffit). Un avis par personne et par accueil. Sans nom ni numéro : votre avis est publié sous « Un membre ».</p>
<button class="go" type="submit">Publier mon avis</button>
<p class="status" role="status" aria-live="polite"></p>
</form>
{('<h2>Les autres accueils ' + ((' : ' + e(dep)) if dep else '') + '</h2><ul class="av-autres">' + autres + '</ul>') if autres else ''}
{('<p><a href="' + url_dep(T, dep) + '">Tous les accueils ' + e(T["court"]) + ' ' + e(dep) + ' : adresses et horaires</a></p>') if (dep and a.get('type') != 'prefecture') else ''}
<p class="note">Adresse, horaires et téléphone : Annuaire de l'administration (Direction de l'information légale et administrative), licence ouverte{(', mis à jour le ' + maj(a)) if maj(a) else ''}. Les avis sont ceux des membres de PDF Démarches. Ce site n'est pas affilié à cette administration.</p>
</div>
</main>'''
    office = {"@type": "GovernmentOffice", "name": nom, "url": url,
              "address": {"@type": "PostalAddress", "streetAddress": a.get("adresse") or "", "postalCode": a.get("code_postal") or "", "addressLocality": re.sub(r"\s+Cedex.*$", "", a.get("commune") or "", flags=re.I), "addressCountry": "FR"}}
    tel = (a.get("telephone") or [{}])[0].get("valeur")
    if tel:
        office["telephone"] = tel
    if n >= MIN_NOTE:
        office["aggregateRating"] = {"@type": "AggregateRating", "ratingValue": round(moy, 1), "reviewCount": n, "bestRating": 5, "worstRating": 1}
        office["review"] = [{"@type": "Review", "reviewRating": {"@type": "Rating", "ratingValue": v["g"], "bestRating": 5}, "author": {"@type": "Person", "name": "Un membre"}, "datePublished": str(v.get("date"))[:10], **({"reviewBody": v["texte"]} if v.get("texte") else {})} for v in av[:10]]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": f"Avis {T['court']}", "item": f"{SITE}/{D}/"},
            *([{"@type": "ListItem", "position": 3, "name": dep, "item": SITE + url_dep(T, dep)}] if (dep and a.get("type") != "prefecture") else []),
            {"@type": "ListItem", "position": 4 if (dep and a.get("type") != "prefecture") else 3, "name": court, "item": url}]},
        office] + ([fq_ld] if fq_ld else [])}
    return habiller(base, titre, desc, url, main, ld, 2), url


def page_hub(base, ags, T):
    D = T["dir"]
    par = {}
    for a in ags:
        par.setdefault(dep_de(a) or "Autres", []).append(a)
    blocs = ""
    for d in sorted(par, key=lambda x: x.lower()):
        lis = ""
        for a in sorted(par[d], key=lambda x: ville_de(x)):
            moy, n = stats(a.get("avis") or [])
            info = f" <small>{moy:.1f}/5 ({n} avis)</small>" if n >= MIN_NOTE else (f" <small>{n} avis</small>" if n else "")
            lis += f'<li><a href="{e(a["slug"])}/">{e(ville_de(a))}</a>{info}</li>'
        titre_d = f'<a href="departement/{slugifier(d)}/">{e(d)}</a>' if (d != "Autres" and T["dir"] != "avis-prefecture") else e(d)
        blocs += f'<section class="av-dep" data-dep="{e(d.lower())}"><h2>{titre_d}</h2><ul class="av-autres">{lis}</ul></section>'
    url = f"{SITE}/{D}/"
    autres_types = " · ".join(f'<a href="/{t["dir"]}/">{e(t["court"])}</a>' for k, t in TYPES.items() if t["dir"] != D)
    main = f'''<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="/">Accueil</a> › Avis {e(T["court"])}</nav>
<h1>{e(T["h1"])}</h1>
<p class="lead">{len(ags)} accueils, avec leur adresse, leurs horaires, leur téléphone, et ce qu'en disent les usagers : accueil, téléphone, délais. Vous aussi, donnez votre avis : ça aide les autres.</p>
<p>Avis sur les autres administrations : {autres_types}</p>
<label class="ff" for="av-cherche">Chercher une ville ou un département<input id="av-cherche" type="search" placeholder="Exemple : Lyon, Nord, Brest" autocomplete="off"></label>
<div class="content">{blocs}
<p class="note">Adresses et horaires : Annuaire de l'administration (DILA), licence ouverte. Ce site n'est pas affilié à ces administrations.</p></div>
</main>'''
    desc = f"{len(ags)} accueils {T['court']} : adresse, horaires, téléphone, et les avis des usagers sur l'accueil, le téléphone et les délais de traitement."
    ld = {"@context": "https://schema.org", "@graph": [{"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": f"Avis {T['court']}", "item": url}]}]}
    return habiller(base, T["hub"], desc, url, main, ld, 1)


def page_dep(base, dep, ags, T):
    """7 déc 2026 : une page par département (« CAF Isère : adresses, horaires »), recherches très fréquentes."""
    D, court = T["dir"], T["court"]
    url = SITE + url_dep(T, dep)
    ags = sorted(ags, key=lambda x: ville_de(x))
    cartes = ""
    for a in ags:
        moy, n = stats(a.get("avis") or [])
        adr = ", ".join(x for x in [a.get("adresse"), " ".join(x for x in [a.get("code_postal"), re.sub(r"\s+Cedex.*$", "", a.get("commune") or "", flags=re.I)] if x)] if x)
        tel = ((a.get("telephone") or [{}])[0] or {}).get("valeur")
        hr = resume_horaires(a.get("horaires"))
        cartes += (f'<a class="card" href="../../{e(a["slug"])}/"><b>{e(nom_court(a, T))}</b><span>{e(adr)}</span>'
                   + (f'<span>Ouvert {e(hr)}</span>' if hr else "") + (f'<span>Téléphone : {e(tel)}</span>' if tel else "")
                   + (f'<span>{etoiles(moy)} {moy:.1f}/5 ({n} avis)</span>' if n >= MIN_NOTE else "") + "</a>")
    tel0 = next((((a.get("telephone") or [{}])[0] or {}).get("valeur") for a in ags if a.get("telephone")), None)
    villes = ", ".join(ville_de(a) for a in ags[:12]) + ("..." if len(ags) > 12 else "")
    fq_html, fq_ld = faq([
        (f"Combien y a-t-il d'accueils {court} en {dep} ?", f"Il y a {len(ags)} accueil{'s' if len(ags) > 1 else ''} {court} en {dep} : {villes}."),
        (f"Comment joindre {T['org']} en {dep} ?", f"Par téléphone au {tel0}, ou en vous rendant dans l'un des {len(ags)} accueils listés sur cette page (vérifiez les horaires et si un rendez-vous est nécessaire)." if tel0 else ""),
        (f"Comment trouver l'accueil {court} le plus proche de chez moi ?", "Tapez votre code postal ou appuyez sur « Me localiser » en haut de cette page : le site affiche l'accueil le plus proche, ses horaires du jour et la distance."),
    ])
    titre = f"{court} {dep} : adresses, horaires et avis"
    if len(titre) > 65:
        titre = f"{court} {dep} : adresses et horaires"
    desc = f"Les {len(ags)} accueils {court} en {dep} ({villes[:80]}) : adresse, horaires d'ouverture, téléphone et avis des usagers."
    typ = next(k for k, v in TYPES.items() if v is T)
    main = f'''<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="/">Accueil</a> › <a href="/{D}/">Avis {e(court)}</a> › {e(dep)}</nav>
<h1>{e(court)} {e(dep)} : adresses, horaires et avis</h1>
<p class="lead">Les {len(ags)} accueil{"s" if len(ags) > 1 else ""} {e(court)} en {e(dep)}, avec leur adresse, leurs horaires d'ouverture, leur téléphone et l'avis des usagers.</p>
<div id="dm-loc" data-type="{e(typ)}"></div>
<div class="content">
<h2>Les accueils {e(court)} en {e(dep)}</h2>
<div class="grid">{cartes}</div>
{fq_html}
<h2>Les démarches les plus fréquentes</h2>
<ul>{"".join(f'<li><a href="{u}">{e(t)}</a></li>' for u, t in T["liens"])}</ul>
<p><a href="/{D}/">Tous les accueils {e(court)} de France</a></p>
<p class="note">Adresses, horaires et téléphones : Annuaire de l'administration (DILA), licence ouverte. Ce site n'est pas affilié à cette administration.</p>
</div>
</main>'''
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": f"Avis {court}", "item": f"{SITE}/{D}/"},
            {"@type": "ListItem", "position": 3, "name": dep, "item": url}]},
        {"@type": "ItemList", "name": f"{court} {dep}", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/{D}/{a['slug']}/", "name": nom_court(a, T)} for i, a in enumerate(ags)]}]
        + ([fq_ld] if fq_ld else [])}
    return habiller(base, titre, desc, url, main, ld, 3), url


def main():
    root = sys.argv[1]
    test = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
    base = base_page(root)
    urls = []
    total = 0
    for typ, T in TYPES.items():
        data = test if test is not None else json.load(urllib.request.urlopen(API + typ, timeout=120))
        ags = [a for a in data.get("agences", []) if a.get("slug") and (a.get("type") or "caf") == typ]
        if not ags:
            continue
        par_dep = {}
        for a in ags:
            par_dep.setdefault(dep_de(a), []).append(a)
        for a in ags:
            s, url = page_agence(base, a, par_dep.get(dep_de(a), []), T)
            d = os.path.join(root, T["dir"], a["slug"])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(s)
            urls.append(url)
        if typ != "prefecture":
            for dep, lst in par_dep.items():
                if not dep:
                    continue
                s_, url = page_dep(base, dep, lst, T)
                d = os.path.join(root, T["dir"], "departement", slugifier(dep))
                os.makedirs(d, exist_ok=True)
                open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(s_)
                urls.append(url)
        open(os.path.join(root, T["dir"], "index.html"), "w", encoding="utf-8").write(page_hub(base, ags, T))
        urls.append(f"{SITE}/{T['dir']}/")
        total += len(ags)
    sm = os.path.join(root, "sitemap.xml")
    if os.path.exists(sm) and urls:
        x = open(sm, encoding="utf-8").read()
        today = date.today().isoformat()
        nouv = [u for u in urls if f"<loc>{u}</loc>" not in x]
        if nouv:
            x = x.replace("</urlset>", "".join(f"<url><loc>{u}</loc><lastmod>{today}</lastmod><priority>0.5</priority></url>" for u in nouv) + "</urlset>")
            open(sm, "w", encoding="utf-8").write(x)
            try:
                for i in range(0, len(nouv), 500):
                    corps = json.dumps({"host": "pdfdemarches.fr", "key": "da4540821acf4048569bad7fbedc3ee1", "keyLocation": SITE + "/da4540821acf4048569bad7fbedc3ee1.txt", "urlList": nouv[i:i + 500]}).encode()
                    urllib.request.urlopen(urllib.request.Request("https://api.indexnow.org/indexnow", data=corps, headers={"content-type": "application/json"}), timeout=30)
            except Exception as ex:
                print("indexnow", ex)
    print(total, "pages d'avis")


if __name__ == "__main__":
    main()
