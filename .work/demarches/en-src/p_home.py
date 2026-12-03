import sys; sys.path.insert(0, '/home/claude/scratch/en'); sys.path.insert(0, '/home/claude/scratch/md')
from tpl import page, faq_html, faq_ld, B
from guides_en import GUIDES

FAQ = [
 ("Is it really free?", "Yes. The PDF tools, My file, the guided files, the reminders and the secure sending are free, with no sign-up. The AI explanation of letters is free twice a day; an optional account removes the limit and the ads."),
 ("Do I need to speak French?", "No. This English version explains French paperwork in plain English. The only thing that stays in French is what you send to French offices: replies and letters are written for you in correct French."),
 ("Are my documents uploaded somewhere?", "No. Reducing, converting and merging files happens on your phone or computer, in your browser. Only the letter you ask the AI to explain is sent to our AI service, and it is not stored."),
 ("Is this an official website?", "No. PDF Démarches is an independent website that helps you get ready. Your applications are always made on the official websites (caf.fr, ants.gouv.fr, impots.gouv.fr...)."),
 ("Does it work on a phone?", "Yes, on iPhone and Android, directly in the browser. Nothing to install."),
]
chips = ''.join(f'<a href="/en/my-file/?g={g[0]}#guides">{g[1]} {g[2]}</a>' for g in GUIDES)
main = f'''<main class="wrap home">
<h1>French paperwork, made simple</h1>
<p class="lead">You live in France and the CAF, the prefecture or the tax office keep sending you letters? Understand them in English, prepare the right documents in the right format, and never miss a deadline. Free, no sign-up, and your files stay on your device.</p><ul class="hero-pts"><li>Free, no sign-up</li><li>Explained in plain English</li><li>Ready-made for the CAF, ANTS, taxes...</li></ul>

<section class="mdhero" aria-labelledby="mdh-t">
<h2 id="mdh-t">My file: all your French procedures in one place</h2>
<p class="mdh-cpt" id="mdh-cpt" hidden></p>
<div class="mdh-go">
<a href="/en/understand-a-letter/"><i>📩</i><b>I got a French letter</b><span>The AI explains it in English and tells you what to do</span></a>
<a href="/en/prepare-my-file/"><i>🗂️</i><b>I am preparing an application</b><span>Every document in the right format</span></a>
<a href="/en/my-file/#suivi"><i>📅</i><b>I track my procedures</b><span>Deadlines and email reminders, for me and my family</span></a>
</div>
<p class="mdh-l">Guided files, step by step:</p>
<div class="mdh-chips">{chips}</div>
<script>(function(){{try{{var L=JSON.parse(localStorage.getItem("dm_demarches")||"[]").filter(function(x){{return x.s!=="fini"}});if(!L.length)return;var n=new Date();n.setHours(12,0,0,0);var u=L.filter(function(x){{return x.dl&&(new Date(x.dl+"T12:00:00")-n)/864e5<=3}}).length;var e=document.getElementById("mdh-cpt");e.innerHTML='<a href="/en/my-file/#suivi">📌 You have '+L.length+' procedure'+(L.length>1?'s':'')+' in progress'+(u?', <b>'+u+' urgent</b>':'')+': see My file</a>';e.hidden=false}}catch(x){{}}}})();</script>
</section>
<p class="mdh-tool">Need to reduce or convert a file right now?</p>
<div class="tool" id="tools" data-tool data-mode="compress" data-size="1m"><noscript><p>Turn on JavaScript to use the tool. Your files stay on your device.</p></noscript><p>Loading the tool...</p></div>
<div class="content">
<p class="scn-promo" style="margin:14px 0;font-size:1.05rem">📷 <b>No scanner?</b> <a href="/en/scan-a-document/">Scan your papers with your phone</a>: edges detected, page straightened, PDF at the right size.</p>
<h2>Who is it for?</h2>
<div class="en-who">
<div><b>🌍 Expats and newcomers</b>Your first carte de séjour, your CAF housing aid, your carte Vitale: we explain each step and what each office wants.</div>
<div><b>🎓 International students</b>APL housing aid, social security, bank account, university enrolment: the documents and the formats they accept.</div>
<div><b>👨‍👩‍👧 Families</b>Keep the procedures of your partner, your children or your parents in one list, each with its deadline.</div>
</div>
<h2>Why French websites refuse your files</h2>
<p>Most French administration websites only accept PDF, JPG or PNG files under a strict size limit, often 1 to 5 MB per file. iPhone photos (HEIC) are often refused, and some sites reject file names with accents or spaces. The tool above fixes all of that in a few seconds, on your device: <b>Reduce a PDF</b> to the size the office accepts, turn <b>photos into a PDF</b>, <b>merge</b> the front and back of an ID card into one file, or <b>split</b> a long PDF.</p>
<h2>A few French words you will see everywhere</h2>
<div class="en-gloss">
<p><b>CAF</b>: the family benefits office (housing aid APL, family allowances, RSA).</p>
<p><b>Ameli / CPAM</b>: national health insurance, and your carte Vitale.</p>
<p><b>ANTS</b>: the agency for ID cards, passports, driving licences and car registration.</p>
<p><b>Préfecture / ANEF</b>: residence permits (titre de séjour) for foreign nationals.</p>
<p><b>France Travail</b>: the public employment service (formerly Pôle emploi).</p>
<p><b>Impôts</b>: the tax office, on impots.gouv.fr.</p>
<p><b>Justificatif de domicile</b>: proof of address, usually a bill less than 3 months old.</p>
<p><b>Lettre recommandée</b>: registered letter with proof of delivery, often required to appeal.</p>
</div>
{faq_html(FAQ)}
<p style="margin-top:22px">Prefer French? <a href="/" hreflang="fr">Version française</a>. Our detailed guides and letter templates are in French: the AI assistant (bottom right) can answer your questions about them in English.</p>
</div>
</main>
'''
ld = {"@context": "https://schema.org", "@graph": [
 {"@type": "WebSite", "name": "PDF Démarches", "url": B + "/en/", "inLanguage": "en"},
 {"@type": "WebApplication", "name": "PDF Démarches: French paperwork, made simple", "url": B + "/en/", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any (web browser)", "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}},
 faq_ld(FAQ)]}
print(page('/en/', '/', 'French paperwork made simple: CAF, ANTS, taxes in English', 'Living in France? Understand French letters in English, track deadlines with reminders, and get your documents in the right format for the CAF, ANTS or taxes. Free.', main, 'accueil', ld, ['/assets/en/app.js?v=1']))
