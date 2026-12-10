# Page anglaise /en/ (Jeremy, 10 déc 2026) : les modèles de lettres français expliqués en anglais, pour les étrangers qui doivent écrire un courrier en français.
import os, re, json, html
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site")
os.chdir(SITE)
E = lambda x: html.escape(x, quote=True)

EN = {
    "lettre-resiliation": ("Cancel a subscription or contract", "Phone, internet box, insurance, gym: the cancellation letter."),
    "retractation-achat": ("Cancel an online purchase (14 days)", "Use your 14-day right of withdrawal on an online purchase."),
    "lettre-reclamation": ("Complaint to a company", "Faulty product, poor service, refund request."),
    "mise-en-demeure-paiement": ("Formal demand for payment", "Someone owes you money: the last letter before legal action."),
    "autorisation-parentale": ("Parental consent form", "Your child goes on a trip, an activity or a stay without you."),
    "attestation-sur-l-honneur": ("Sworn statement (attestation sur l'honneur)", "The written statement French offices often ask for."),
    "attestation-vie-commune": ("Proof of living together", "For unmarried couples, signed by both partners."),
    "attestation-hebergement": ("Proof of accommodation", "You host someone: their proof of address (justificatif de domicile)."),
    "procuration": ("Power of attorney (procuration)", "Let someone collect a parcel or a registered letter for you."),
    "preavis-depart-logement": ("Notice to leave your rented home", "Tell your landlord you are moving out (1 or 3 months)."),
    "restitution-depot-de-garantie": ("Get your rental deposit back", "Your landlord has not returned your security deposit."),
    "demande-travaux-proprietaire": ("Ask your landlord for repairs", "Leak, broken heating, damp: repairs the landlord must do."),
    "echeancier-loyer": ("Rent payment plan", "Behind on rent: propose a payment schedule."),
    "changement-adresse": ("Change of address", "Tell your bank, insurer or employer you have moved."),
    "refus-augmentation-loyer-dpe-f-g": ("Refuse a rent increase (energy class F or G)", "Rent cannot go up in a poorly insulated home."),
    "demande-diagnostics-bailleur": ("Ask your landlord for the energy report", "Missing DPE or other required reports for your lease."),
    "contestation-dpe-diagnostiqueur": ("Challenge an energy report (DPE)", "You think the DPE rating of your home is wrong."),
    "lettre-de-demission": ("Resignation letter", "Leave your permanent job (CDI), with or without notice."),
    "demande-conge-parental": ("Parental leave request", "Ask your employer for parental leave."),
    "demande-documents-fin-contrat": ("End-of-contract documents", "Your employer has not sent your final papers."),
    "recours-caf": ("Appeal a CAF decision", "Housing benefit or family allowance refused or reduced."),
    "remise-de-dette-caf": ("Ask the CAF to cancel a debt", "The CAF asks you to repay money you cannot pay back."),
    "recours-cpam": ("Appeal a health insurance decision", "Challenge a decision of the Assurance Maladie (CPAM)."),
    "reclamation-impots": ("Tax complaint", "Challenge an income tax or local tax notice."),
    "demande-delai-paiement-impots": ("Ask to pay your taxes in instalments", "Request more time or a payment plan from the tax office."),
    "relance-dossier-administration": ("Follow up on a pending file", "A French office has not answered: send a reminder."),
}
CATS = [("Cancel, complain, get paid", ["lettre-resiliation", "retractation-achat", "lettre-reclamation", "mise-en-demeure-paiement"]),
        ("Statements and family", ["autorisation-parentale", "attestation-sur-l-honneur", "attestation-vie-commune", "attestation-hebergement", "procuration"]),
        ("Housing", ["preavis-depart-logement", "restitution-depot-de-garantie", "demande-travaux-proprietaire", "echeancier-loyer", "changement-adresse", "refus-augmentation-loyer-dpe-f-g", "demande-diagnostics-bailleur", "contestation-dpe-diagnostiqueur"]),
        ("Work", ["lettre-de-demission", "demande-conge-parental", "demande-documents-fin-contrat"]),
        ("CAF, health insurance and taxes", ["recours-caf", "remise-de-dette-caf", "recours-cpam", "reclamation-impots", "demande-delai-paiement-impots", "relance-dossier-administration"])]

def carte(m):
    t, d = EN[m]
    return f'<a class="card" href="/modeles/{m}/" hreflang="fr"><b>{E(t)}</b><span>{E(d)}</span></a>'
existants = {d for d in os.listdir("modeles") if os.path.exists(f"modeles/{d}/index.html")}
blocs = "".join(f"<h2>{E(n)}</h2><div class=\"grid\">" + "".join(carte(m) for m in l if m in existants) + "</div>" for n, l in CATS)

MAIN = f'''<main class="wrap" lang="en">
<h1>French letter templates, explained in English</h1>
<p class="lead">Living in France and need to write an official letter? Pick the situation below. Each template opens in French: fill in the form, the letter is written in correct French for you, and you download it as a PDF. Free, no sign-up.</p>
<div class="box"><b>Good to know:</b> French offices, landlords and companies expect letters in French. The form fields are in French too: a browser translation (right click, Translate) helps you fill them in. The finished letter stays in French.</div>
{blocs}
<h2>Questions</h2>
<details><summary>Is it free?</summary><p>Yes. Every template is free, with no account and no limit.</p></details>
<details><summary>Should I send it by registered mail?</summary><p>For a cancellation, a notice to leave, a formal demand or an appeal, a registered letter with proof of delivery (lettre recommandée avec accusé de réception) is recommended: it proves when it was sent and received.</p></details>
<details><summary>Is this legal advice?</summary><p>No. A template helps you write a clear letter. It does not replace advice from a lawyer or a consumer association.</p></details>
<p><a href="/">Voir le site en français</a></p>
</main>'''

s = open("index.html", encoding="utf-8").read()
s = s.replace('<html lang="fr">', '<html lang="en">', 1)
T = "French letter templates in English: cancel, rent, CAF, taxes | PDF Démarches"
D = "Free French letter templates explained in English for expats and foreigners in France: cancellation, notice to leave, deposit, CAF appeal, sworn statement. Download in French as a PDF."
s = re.sub(r"<title>.*?</title>", f"<title>{E(T)}</title>", s)
s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*"', lambda m: m.group(1) + E(D) + '"', s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*"', lambda m: m.group(1) + E(T) + '"', s)
s = s.replace('<meta property="og:locale" content="fr_FR">', '<meta property="og:locale" content="en_GB">')
s = s.replace('<link rel="canonical" href="https://pdfdemarches.fr/">', '<link rel="canonical" href="https://pdfdemarches.fr/en/"><link rel="alternate" hreflang="fr" href="https://pdfdemarches.fr/"><link rel="alternate" hreflang="en" href="https://pdfdemarches.fr/en/">')
s = s.replace('content="https://pdfdemarches.fr/"', 'content="https://pdfdemarches.fr/en/"')
s = re.sub(r'<script type="application/ld\+json">.*?</script>', "", s, count=1, flags=re.S)
a = s.index("<main"); b = s.index("</main>") + len("</main>")
e = s.find("<style>.lt-search", b);
if e > -1: s = s[:e] + s[s.index("</script>", s.index("<script>", e)) + len("</script>"):]
s = s[:a] + MAIN + s[b:]
s = s.replace('src="assets/', 'src="/assets/').replace('href="assets/', 'href="/assets/').replace('href="manifest.webmanifest"', 'href="/manifest.webmanifest"')
os.makedirs("en", exist_ok=True)
open("en/index.html", "w", encoding="utf-8").write(s)

# Lien vers la page anglaise sur l'accueil français et dans le plan du site
f = open("index.html", encoding="utf-8").read()
if 'hreflang="en"' not in f:
    f = f.replace('<link rel="canonical" href="https://pdfdemarches.fr/">', '<link rel="canonical" href="https://pdfdemarches.fr/"><link rel="alternate" hreflang="fr" href="https://pdfdemarches.fr/"><link rel="alternate" hreflang="en" href="https://pdfdemarches.fr/en/">')
    f = f.replace('<form class="lt-search"', '<p style="margin:-8px 0 14px;font-size:15px">🇬🇧 <a href="/en/" hreflang="en" lang="en">French letters explained in English</a></p>\n<form class="lt-search"', 1)
    open("index.html", "w", encoding="utf-8").write(f)
sm = open("sitemap.xml").read()
if "/en/<" not in sm: open("sitemap.xml", "w").write(sm.replace("</urlset>", "<url><loc>https://pdfdemarches.fr/en/</loc></url>\n</urlset>"))
r = os.path.join(os.path.dirname(SITE), "redirections_lettres.json"); d = json.load(open(r)); d.pop("/en/", None); json.dump(d, open(r, "w"), ensure_ascii=False, indent=0)
print("ok", sum(1 for m in EN if m in existants), "modèles")
