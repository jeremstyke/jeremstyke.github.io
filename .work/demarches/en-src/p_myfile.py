import sys, json, html; sys.path.insert(0, '/home/claude/scratch/en'); sys.path.insert(0, '/home/claude/scratch/md')
from tpl import page, faq_html, faq_ld, B
from guides_en import GUIDES
ST = open('/home/claude/scratch/en/style_md.html').read()
# Organisation values are shared with the French tracker; the label explains them in English.
ORGS = [("CAF", "CAF (family benefits)"), ("Impôts", "Impôts (tax office)"), ("France Travail", "France Travail (jobs)"), ("Assurance maladie (CPAM)", "Ameli / CPAM (health insurance)"),
        ("Assurance retraite", "Assurance retraite (pension)"), ("MSA", "MSA (farm workers)"), ("MDPH", "MDPH (disability)"), ("URSSAF", "URSSAF (self-employed)"),
        ("ANTS", "ANTS (ID, passport, licence, car)"), ("Préfecture, ANEF", "Préfecture, ANEF (residence permit)"), ("Bailleur, logement", "Landlord, housing"),
        ("Banque, assurance", "Bank, insurance"), ("CNIEG", "CNIEG"), ("Camieg", "Camieg"), ("Autre", "Other")]
FAQ = [
 ("Are my procedures sent to your servers?", "No. Your list is kept in your browser, on your device, with no account. One exception if you ask for it: for an email reminder, we keep your address, the title and the date until the deadline. The « stop » link in each email deletes everything."),
 ("How do I get an email reminder?", "On a procedure with a deadline, click « Email reminder » and enter your address. The first time, confirm it with the link you receive. You are reminded 3 days before and the day before. It is free."),
 ("What is a guided file?", "A common French procedure (housing aid, disability, ID card, CAF appeal...) split into steps you tick off, with the right tool or letter template at each step, and French terms explained."),
 ("Can I track procedures for a relative?", "Yes. Click « + Add a relative » (a parent, a child, a partner). Each procedure is filed under the right person, and you see at a glance what is urgent for each of them."),
 ("How do I see my procedures on another device?", "Sign in with a free PDF Démarches account on each device. Your list is synced automatically and encrypted with your secret key: we cannot read it."),
 ("Is it free?", "Yes. Tracking, guided files, email and calendar reminders, the AI explanation of letters (2 a day) and the PDF tools are free."),
]
opts = ''.join(f'<option value="{html.escape(v)}">{html.escape(t)}</option>' for v, t in ORGS)
gd = ''.join(f'<button type="button" data-g="{g[0]}"><i>{g[1]}</i><span><b>{g[2]}</b><span>{g[4]}</span></span></button>' for g in GUIDES)
G = {g[0]: {"t": g[2], "o": g[3], "e": g[5]} for g in GUIDES}
js = '<script>' + open('/home/claude/scratch/md/md_en.js').read().replace('__GUIDES__', json.dumps(G, ensure_ascii=False)) + '</script>'
main = f'''{ST}
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/en/">Home</a> › <span>My file</span></nav>
<h1>My file: all your French procedures in one place</h1>
<p class="lead"><b>Free, no sign-up.</b> A French letter to understand, an application to prepare, a reply to send, a deadline not to miss: it all starts here.</p>
<div class="md-go">
<a href="/en/understand-a-letter/"><i>📩</i><b>I got a French letter</b><span>Take a photo: the AI explains in English what is asked and by when.</span></a>
<a href="/en/prepare-my-file/"><i>🗂️</i><b>I am preparing an application</b><span>The list of documents, each file in the right format, all in a ZIP.</span></a>
<a href="/en/send-documents/"><i>📤</i><b>I need to send documents</b><span>Secure link, with an email when they are downloaded.</span></a>
</div>
<h2 id="guides">Start a guided file</h2>
<p>Choose your procedure: it is added to your list with every step to tick off, the right tool at each step, and the French terms explained.</p>
<div class="md-gd">{gd}</div>
<h2 id="suivi">My procedures in progress</h2>
<p class="md-msg" id="md-m" hidden></p>
<div class="md-pp" id="md-pp" role="group" aria-label="For whom"></div><p class="md-pr"><button type="button" id="md-prm" hidden>Remove this relative</button></p>
<div class="md-box">
<p style="margin:0 0 12px">Note each procedure with its deadline. Reminders in your calendar or by email, as you prefer.</p>
<form class="md-form" id="md-f">
<label>For<select id="md-p"></select></label>
<label>Organisation<select id="md-o">{opts}</select></label>
<label>Procedure<input id="md-t" required maxlength="80" placeholder="E.g.: send back my tax notice"></label>
<label>Deadline<input id="md-dl" type="date"></label>
<button class="btn" type="submit">Add</button>
</form>
<ul class="md-list" id="md-l"></ul>
<p class="md-sync" id="md-sync"></p>
<p class="md-vide" id="md-v">Nothing here yet. Add a procedure above, or start a guided file.</p>
</div>
<div class="content">
<h2>How to use My file</h2>
<ol class="steps">
<li><b>A letter arrives</b>: open <a href="/en/understand-a-letter/">Understand a letter</a>, take a photo, and add it here with its deadline in one click.</li>
<li><b>Documents are requested</b>: <a href="/en/prepare-my-file/">Prepare my file</a> turns your photos and PDFs into files the office accepts (CAF, ANTS, MDPH...).</li>
<li><b>You need to reply or appeal</b>: French offices expect French. Our <a href="/modeles/" hreflang="fr">letter templates</a> are in French, and the AI writes replies in French for you.</li>
<li><b>You send it</b>: on the official website, or with a <a href="/en/send-documents/">secure link</a>. Set the procedure to « Sent »: you will know when to follow up.</li>
</ol>
<h2>For you and your family</h2>
<p>Many procedures are done for someone else: a child's MDPH file, a parent's pension, a student's housing aid. Add your relatives and keep one list per person, with everyone's deadlines in the same place.</p>
<h2>Deadlines to watch in France</h2>
<ul>
<li><b>Appeal against a CAF, CPAM or MSA decision</b>: usually 2 months after the notification. The letter always states the exact deadline.</li>
<li><b>Documents requested by an office</b>: the date is on the letter. Without an answer, your file can be suspended.</li>
<li><b>Regular declarations</b> (quarterly income for some benefits, monthly update with France Travail): a calendar reminder avoids missing them.</li>
<li><b>Residence permit renewal</b>: apply on the ANEF website several months before your permit expires. Check the exact window on the ANEF site and add it here with a reminder.</li>
</ul>
<h2>Your data stays yours</h2>
<p>Without an account, your list is saved in your browser, on this device. With a free account, it is synced between your devices, encrypted with your secret key: we see neither your procedures nor your dates.</p>
{faq_html(FAQ)}
</div>
</main>
{js}
'''
ld = {"@context": "https://schema.org", "@graph": [
 {"@type": "WebApplication", "name": "My file: track your French procedures", "url": B + "/en/my-file/", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any (web browser)", "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}},
 faq_ld(FAQ)]}
print(page('/en/my-file/', '/mon-dossier/', 'Track your French procedures and deadlines: CAF, MDPH, ANTS', 'Track French admin procedures in English: guided steps for housing aid, MDPH, ID card or CAF appeal, deadlines with email reminders, lists for your family. Free.', main, 'mon-dossier', ld, ['/assets/en/app.js?v=1']))
