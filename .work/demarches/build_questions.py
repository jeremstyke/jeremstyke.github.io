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
ORG = {"caf": ("/caf/", "Toutes les démarches CAF"), "impots": ("/impots/", "Toutes les démarches impôts"), "france-travail": ("/france-travail/", "Toutes les démarches France Travail"), "ameli": ("/ameli/", "Toutes les démarches Assurance Maladie"), "retraite": ("/assurance-retraite/", "Toutes les démarches retraite"), "mdph": ("/mdph/", "Toutes les démarches MDPH"), "papiers": ("/ants/", "Papiers et ANTS")}
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
e = lambda s: html.escape(str(s or ""), quote=True)


def heure_fr(iso):
    try:
        d = datetime.fromisoformat(str(iso).replace("Z", "+00:00")[:19])
        from datetime import timedelta
        d = d + timedelta(hours=1)  # heure de Paris (hiver), suffisant pour l'affichage
        return f"{d.hour}h{d.minute:02d}"
    except Exception:
        return ""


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
        site_q = q.get("source") == "site"
        rep = q.get("reponse")
        desc = resume(rep) if rep else resume(q["question"])
        jour = (q.get("publie_le") or q["cree"])[:10]
        s = base
        s = re.sub(r"<title>.*?</title>", f"<title>{e(titre if len(titre) > 55 else titre + ' : la réponse')}</title>", s, flags=re.S)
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
            {"@type": "QAPage", "mainEntity": dict({"@type": "Question", "name": titre, "text": q["question"], "answerCount": (1 if rep else 0) + len(tem), "datePublished": jour,
                "author": {"@type": "Organization", "name": "PDF Démarches France", "url": SITE + "/"} if site_q else {"@type": "Person", "name": "Un visiteur"},
                "suggestedAnswer": [{"@type": "Answer", "text": t["texte"], "datePublished": str(t["date"])[:10], "url": url + "#temoignages", "author": {"@type": "Person", "name": "Un membre"}} for t in tem]},
                **({"acceptedAnswer": {"@type": "Answer", "text": rep, "datePublished": str(q.get("reponse_le") or jour)[:10], "url": url + "#reponse", "author": {"@type": "Organization", "name": "PDF Démarches France", "url": SITE + "/"}}} if rep else {}))}]}
        s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", s, flags=re.S)
        liens = q.get("liens") or []
        bloc_liens = ('<h2>Pour aller plus loin</h2><div class="grid">' + "".join(f'<a class="card" href="{e(u.replace(SITE, ""))}"><b>{e(nom_lien(u))}</b></a>' for u in liens) + "</div>") if liens else ""
        bloc_tem = "".join(f'<div class="q-temoin"><p>{e(t["texte"])}</p><small>Un membre, le {date_fr(t["date"])}</small></div>' for t in tem) or "<p>Personne n'a encore répondu. Vous avez vécu la même situation ? Soyez le premier !</p>"
        org = ORG.get(q.get("categorie"))
        bloc_org = f'<div class="box liens-utiles"><b>Sur le même sujet</b><ul><li><a href="{org[0]}">{org[1]}</a></li><li><a href="/guides/">Tous les guides pratiques</a></li><li><a href="/modeles/">Les modèles de lettres gratuits</a></li></ul></div>' if org else ""
        intro = "<b>Question fréquente</b>" if site_q else "<b>La question d'un visiteur</b>"
        quand_q = f"Posée le {date_fr(q.get('publie_le') or q['cree'])}" + (f" à {heure_fr(q.get('publie_le'))}" if site_q and q.get("publie_le") else "")
        if rep:
            quand_r = f"Réponse de l'IA le {date_fr(q.get('reponse_le') or jour)}" + (f" à {heure_fr(q.get('reponse_le'))}" if q.get("reponse_le") else "") + ", à partir des sites officiels, relue avant publication."
            bloc_rep = f'<h2 id="reponse">Réponse</h2>\n<p class="actu-meta">{quand_r}</p>\n{texte_html(rep)}'
        else:
            bloc_rep = '<h2 id="reponse">Réponse</h2>\n<p class="actu-meta">L\'IA prépare sa réponse à partir des sites officiels. Revenez dans quelques minutes.</p>'
        moi = int(q.get("moi_aussi") or 0)
        autres = [x for x in qs if x["slug"] != slug and x.get("categorie") == q.get("categorie")][:5] or [x for x in qs if x["slug"] != slug][:5]
        bloc_autres = ('<h2>Autres questions</h2><ul class="q-list">' + "".join(f'<li><a href="../{e(x["slug"])}/">{e(x["titre"])}</a></li>' for x in autres) + "</ul>") if autres else ""
        main = f'''<main class="wrap">
<nav class="crumbs" aria-label="Fil d'Ariane"><a href="../../">Accueil</a> › <a href="../">Questions</a> › <span>{e(CATS.get(q.get("categorie"), "Autres démarches"))}</span></nav>
<h1>{e(titre)}</h1>
<div class="box"><p>{intro} <small style="color:#4f5a6e">{quand_q}</small></p><p>{e(q["question"])}</p><p><button type="button" class="q-moi" data-slug="{e(slug)}" style="font:inherit;font-weight:600;padding:7px 14px;border-radius:999px;border:1px solid #c5ccd8;background:#fff;cursor:pointer">🙋 Ça m'arrive aussi <span class="q-moi-n">{moi if moi else ""}</span></button></p></div>
<div class="content">
{bloc_rep}
{bloc_liens}
<h2 id="temoignages">Les réponses des membres</h2>
{bloc_tem}
<form class="formbox" id="t-form" data-slug="{e(slug)}">
<label class="ff">Vous avez vécu la même situation ou vous connaissez la réponse ? Aidez cette personne.
<textarea rows="4" maxlength="1500" required placeholder="Exemple : j'ai demandé un échéancier par la messagerie, la CAF a accepté 6 mois."></textarea></label>
<p class="note">Pour répondre, il faut être connecté à votre compte gratuit (<a href="/compte/?retour=/questions/{e(slug)}/">se connecter ou créer un compte</a>, un code par e-mail suffit). Sans nom ni numéro : votre réponse est publiée sous « Un membre ».</p>
<button class="go" type="submit">Publier ma réponse</button>
<p class="status" role="status" aria-live="polite"></p>
</form>
{bloc_org}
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
            liste += f"<h3>{e(CATS.get(c, 'Autres démarches'))}</h3><ul class=\"q-list\">" + "".join(f'<li><a href="{e(q["slug"])}/">{e(q["titre"])}</a><small>{e(resume(q.get("reponse") or q["question"], 110))}</small></li>' for q in par[c]) + "</ul>"
        base = re.sub(r"<!--qliste-->.*?<!--/qliste-->", lambda m: "<!--qliste-->" + liste + "<!--/qliste-->", base, flags=re.S)
        open(idx_path, "w", encoding="utf-8").write(base)
    # 7 déc 2026 : liste des questions dans llms.txt (pour que les IA les trouvent et les citent)
    lt = os.path.join(root, "llms.txt")
    if os.path.exists(lt) and qs:
        x = open(lt, encoding="utf-8").read()
        lignes = "\n".join(f"- [{q['titre']}]({SITE}/questions/{q['slug']}/): {resume(q.get('reponse') or q['question'], 150)}" for q in qs[:300])
        x = re.sub(r"<!--questions-->.*?<!--/questions-->", lambda m: "<!--questions-->\n" + lignes + "\n<!--/questions-->", x, flags=re.S)
        open(lt, "w", encoding="utf-8").write(x)
    # sitemap
    sm = os.path.join(root, "sitemap.xml")
    if os.path.exists(sm) and urls:
        x = open(sm, encoding="utf-8").read()
        add = "".join(f"<url><loc>{u}</loc><lastmod>{d}</lastmod><priority>0.6</priority></url>" for u, d in urls if f"<loc>{u}</loc>" not in x)
        if add:
            open(sm, "w", encoding="utf-8").write(x.replace("</urlset>", add + "</urlset>"))
            # 7 déc 2026 : prévenir Bing et les autres moteurs (IndexNow) des nouvelles questions
            try:
                nouv = [u for u, d in urls if u in add] + [SITE + "/questions/", SITE + "/sitemap.xml"]
                corps = json.dumps({"host": "pdfdemarches.fr", "key": "da4540821acf4048569bad7fbedc3ee1", "keyLocation": SITE + "/da4540821acf4048569bad7fbedc3ee1.txt", "urlList": nouv}).encode()
                urllib.request.urlopen(urllib.request.Request("https://api.indexnow.org/indexnow", data=corps, headers={"content-type": "application/json"}), timeout=30)
            except Exception as ex:
                print("indexnow", ex)
    print(len(qs), "questions publiées")


if __name__ == "__main__":
    main()
