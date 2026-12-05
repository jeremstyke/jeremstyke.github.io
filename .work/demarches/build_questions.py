#!/usr/bin/env python3
# Rubrique « Questions sur vos démarches » (5 déc 2026) : crée une page statique par question publiée,
# remplit la liste de /questions/ et ajoute les pages au sitemap.
# Lancé par la synchronisation du dépôt jeremstyke/demarches (toutes les heures) sur le dossier docs/ :
#   python3 build_questions.py docs            (lit la liste en ligne)
#   python3 build_questions.py site liste.json (test local)
import html, json, os, re, sys, urllib.request
from datetime import datetime

API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/dm-questions?a=liste"
SITE = "https://pdfdemarches.fr"
CATS = {"caf": "CAF", "impots": "Impôts", "france-travail": "France Travail", "ameli": "Assurance Maladie", "retraite": "Retraite", "mdph": "Handicap et MDPH", "logement": "Logement", "travail": "Travail", "papiers": "Papiers", "famille": "Famille", "argent": "Argent et banque", "autre": "Autres démarches"}
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
e = lambda s: html.escape(str(s or ""), quote=True)


def date_fr(iso):
    d = datetime.fromisoformat(str(iso)[:10])
    return f"{d.day} {MOIS[d.month - 1]} {d.year}"


def texte_html(t):
    out = []
    for bloc in re.split(r"\n\s*\n", str(t or "")):
        lignes = [l.strip() for l in bloc.split("\n") if l.strip()]
        items, paras = [], []
        for l in lignes:
            if l.startswith("- "):
                items.append(f"<li>{e(l[2:])}</li>")
            else:
                if items: paras.append("<ul>" + "".join(items) + "</ul>"); items = []
                paras.append(f"<p>{e(l)}</p>")
        if items: paras.append("<ul>" + "".join(items) + "</ul>")
        out.append("".join(paras))
    return "\n".join(out)


ROOT = "."


def nom_lien(u):
    f = os.path.join(ROOT, u.replace(SITE + "/", ""), "index.html")
    if os.path.exists(f):
        m = re.search(r"<h1[^>]*>(.*?)</h1>", open(f, encoding="utf-8").read(), re.S)
        if m:
            t = html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip()
            if 3 < len(t) < 90: return t
    p = u.replace(SITE + "/", "").strip("/").split("/")
    n = p[-1].replace("-", " ")
    pre = "Modèle : " if p[0] == "modeles" else "Guide : " if p[0] == "guides" else ""
    return pre + n[:1].upper() + n[1:]


def resume(t, n=155):
    t = re.sub(r"\s+", " ", re.sub(r"^- ", "", str(t), flags=re.M)).strip()
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0] + "..."


def main():
    global ROOT
    root = ROOT = sys.argv[1]
    if len(sys.argv) > 2:
        data = json.load(open(sys.argv[2]))
    else:
        data = json.load(urllib.request.urlopen(API, timeout=60))
    qs = [q for q in data.get("questions", []) if q.get("slug")]
    idx_path = os.path.join(root, "questions", "index.html")
    base = open(idx_path, encoding="utf-8").read()
    urls = []
    for q in qs:
        slug, titre = q["slug"], q["titre"]
        url = f"{SITE}/questions/{slug}/"
        desc = resume(q["reponse"])
        jour = (q.get("publie_le") or q["cree"])[:10]
        s = base
        s = re.sub(r"<title>.*?</title>", f"<title>{e(titre)}</title>", s, flags=re.S)
        s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(desc), s)
        s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(desc), s)
        s = re.sub(r'(<meta property="og:(?:title|image:alt)" content=")[^"]*', lambda m: m.group(1) + e(titre), s)
        s = s.replace(f"{SITE}/questions/", url)
        s = s.replace('"../', '"../../')
        s = s.replace('property="og:type" content="website"', 'property="og:type" content="article"')
        tem = q.get("temoignages") or []
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": "Questions", "item": SITE + "/questions/"},
                {"@type": "ListItem", "position": 3, "name": titre, "item": url}]},
            {"@type": "QAPage", "mainEntity": {"@type": "Question", "name": titre, "text": q["question"], "answerCount": 1 + len(tem), "datePublished": jour,
                "author": {"@type": "Person", "name": "Un visiteur"},
                "acceptedAnswer": {"@type": "Answer", "text": q["reponse"], "datePublished": jour, "url": url + "#reponse", "author": {"@type": "Organization", "name": "PDF Démarches France", "url": SITE + "/"}},
                "suggestedAnswer": [{"@type": "Answer", "text": t["texte"], "datePublished": str(t["date"])[:10], "url": url + "#temoignages", "author": {"@type": "Person", "name": "Un visiteur"}} for t in tem]}}]}
        s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
        liens = q.get("liens") or []
        bloc_liens = ('<h2>Pour aller plus loin</h2><div class="grid">' + "".join(f'<a class="card" href="{e(u.replace(SITE, ""))}"><b>{e(nom_lien(u))}</b></a>' for u in liens) + "</div>") if liens else ""
        bloc_tem = "".join(f'<div class="q-temoin"><p>{e(t["texte"])}</p><small>Un visiteur, le {date_fr(t["date"])}</small></div>' for t in tem) or "<p>Personne n'a encore partagé son expérience. Soyez le premier !</p>"
        autres = [x for x in qs if x["slug"] != slug and x.get("categorie") == q.get("categorie")][:5] or [x for x in qs if x["slug"] != slug][:5]
        bloc_autres = ('<h2>Autres questions</h2><ul class="q-list">' + "".join(f'<li><a href="../{e(x["slug"])}/">{e(x["titre"])}</a></li>' for x in autres) + "</ul>") if autres else ""
        main = f'''<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="../../">Accueil</a> › <a href="../">Questions</a> › <span>{e(CATS.get(q.get("categorie"), "Autres démarches"))}</span></nav>
<h1>{e(titre)}</h1>
<div class="box"><p><b>La question d'un visiteur</b></p><p>{e(q["question"])}</p></div>
<div class="content">
<h2 id="reponse">Réponse</h2>
<p class="actu-meta">Publiée le {date_fr(jour)}. Rédigée avec l'aide de l'IA à partir des sites officiels, relue avant publication.</p>
{texte_html(q["reponse"])}
{bloc_liens}
<h2 id="temoignages">Votre expérience</h2>
{bloc_tem}
<form class="formbox" id="t-form" data-slug="{e(slug)}">
<label class="ff">Vous avez vécu la même situation ? Racontez comment ça s'est passé.
<textarea rows="4" maxlength="1500" required placeholder="Exemple : j'ai demandé un échéancier par la messagerie, la CAF a accepté 6 mois."></textarea></label>
<p class="note">Sans nom ni numéro. Votre témoignage est relu avant d'être publié.</p>
<button class="go" type="submit">Partager mon expérience</button>
<p class="status" role="status" aria-live="polite"></p>
</form>
<div class="box tip"><p><b>Vous avez une autre question ?</b> <a href="../">Posez-la ici</a> : réponse immédiate et gratuite.</p></div>
{bloc_autres}
<p class="note">Cette réponse vous oriente mais ne remplace pas l'avis de l'organisme. Une erreur ? Écrivez à <a href="mailto:contact@pdfdemarches.fr">contact@pdfdemarches.fr</a>.</p>
</div>
</main>'''
        s = re.sub(r'<main class="wrap">.*?</main>', lambda m: main, s, flags=re.S)
        os.makedirs(os.path.join(root, "questions", slug), exist_ok=True)
        open(os.path.join(root, "questions", slug, "index.html"), "w", encoding="utf-8").write(s)
        urls.append((url, jour))
    # liste sur /questions/, par catégorie
    if qs:
        par = {}
        for q in qs: par.setdefault(q.get("categorie") or "autre", []).append(q)
        liste = ""
        for c in sorted(par, key=lambda c: -len(par[c])):
            liste += f"<h3>{e(CATS.get(c, 'Autres démarches'))}</h3><ul class=\"q-list\">" + "".join(f'<li><a href="{e(q["slug"])}/">{e(q["titre"])}</a><small>{e(resume(q["reponse"], 110))}</small></li>' for q in par[c]) + "</ul>"
        base = re.sub(r"<!--qliste-->.*?<!--/qliste-->", lambda m: "<!--qliste-->" + liste + "<!--/qliste-->", base, flags=re.S)
        open(idx_path, "w", encoding="utf-8").write(base)
    # sitemap
    sm = os.path.join(root, "sitemap.xml")
    if os.path.exists(sm) and urls:
        x = open(sm, encoding="utf-8").read()
        add = "".join(f"<url><loc>{u}</loc><lastmod>{d}</lastmod><priority>0.6</priority></url>" for u, d in urls if f"<loc>{u}</loc>" not in x)
        if add:
            open(sm, "w", encoding="utf-8").write(x.replace("</urlset>", add + "</urlset>"))
    print(len(qs), "questions publiées")


if __name__ == "__main__":
    main()
