import sys; sys.path.insert(0, '/home/claude/scratch/en')
from tpl import page, faq_html, faq_ld, B
ST = open('/home/claude/scratch/en/style_cmp.html').read()
FAQ = [
 ("Can it read a photo of a letter in French?", "Yes. Take a photo of each page (up to 5) or upload the PDF. The AI reads the French letter and explains it in plain English: who sent it, what it says, what you need to do and by when."),
 ("Is my letter stored?", "No. The letter is sent to our AI service only to write the explanation, and it is neither stored nor sold. You can cover your name and numbers with your finger when you take the photo."),
 ("Can it write my reply?", "When a reply is useful, the AI also drafts a reply in correct French, ready to send to the French office. You read it, fill in what is in square brackets, and send it."),
 ("Is it free?", "Yes, 2 explanations a day per device. The optional account removes the limit and the ads."),
 ("Can the AI make mistakes?", "Yes. It is a general explanation, not legal advice. For an important decision, check with the organisation, a France Services office or a free legal advice point (point-justice)."),
]
main = f'''{ST}
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/en/">Home</a> › <span>Understand a French letter</span></nav>
<h1>Understand a French letter, in English</h1>
<p class="lead">A letter from the CAF, the tax office, the prefecture or your landlord, and you are not sure what it means? Take a photo: the AI explains it in plain English, tells you what to do and by when, and can write your reply in French.</p>
<div class="tool" data-comprendre><noscript><p>Turn on JavaScript to use the tool.</p></noscript><p>Loading...</p></div>
<div class="content">
<h2>How it works</h2>
<ol class="steps">
<li><b>Take a photo of the letter</b>, one photo per page, or upload the PDF. You can also paste the text.</li>
<li><b>Ask your question</b> if you have one, for example: can I challenge this? Do I have to pay?</li>
<li><b>Read the explanation in English</b>: who sent it, what it says, what you can do, the deadline and what to double-check.</li>
<li><b>Add it to <a href="/en/my-file/">My file</a></b> in one click, with its deadline and the steps to follow, and get an email reminder.</li>
</ol>
<h2>Letters we often explain</h2>
<ul>
<li><b>CAF</b>: requests for documents, overpayment notices (indu), changes to your housing aid or family allowances.</li>
<li><b>Tax office (impôts)</b>: tax notices, payment reminders, requests for information.</li>
<li><b>Préfecture</b>: residence permit appointments, requests for missing documents.</li>
<li><b>Ameli / CPAM</b>: carte Vitale, reimbursements, sick leave.</li>
<li><b>Landlords and bailiffs (huissiers)</b>: rent increases, payment demands, notices to leave.</li>
</ul>
<p>Deadlines in French letters are strict: an appeal against a CAF decision usually has to be made within 2 months. When the AI finds a deadline, it shows it at the top, and the date is filled in automatically when you add the letter to My file.</p>
{faq_html(FAQ)}
</div>
</main>
'''
ld = {"@context": "https://schema.org", "@graph": [
 {"@type": "WebApplication", "name": "Understand a French letter in English", "url": B + "/en/understand-a-letter/", "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any (web browser)", "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}},
 faq_ld(FAQ)]}
print(page('/en/understand-a-letter/', '/comprendre-un-courrier/', 'Understand a French letter in English: CAF, taxes, prefecture', 'Take a photo of a French letter from the CAF, tax office or prefecture: the AI explains it in plain English, gives the deadline and writes your reply in French. Free.', main, 'comprendre-un-courrier', ld, ['/assets/en/comprendre.js?v=1']))
