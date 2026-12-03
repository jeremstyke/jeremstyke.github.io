import sys; sys.path.insert(0, '/home/claude/scratch/en')
from tpl import page, faq_html, faq_ld, B

def app_ld(name, path, faq):
    return {"@context": "https://schema.org", "@graph": [{"@type": "WebApplication", "name": name, "url": B + path, "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any (web browser)", "inLanguage": "en", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}}, faq_ld(faq)]}

def crumbs(t): return f'<nav class="crumbs" aria-label="Breadcrumb"><a href="/en/">Home</a> › <span>{t}</span></nav>'

# ---------- Prepare my file ----------
FAQ = [
 ("What does it do exactly?", "You choose your procedure (CAF, MDPH, car registration, social housing, France Travail, taxes), add a photo or PDF for each document requested, and you get a ZIP with one PDF per document, clearly named and under the size limit of that office."),
 ("Are my documents uploaded?", "No. Everything is prepared on your device. Nothing is sent while the file is being prepared."),
 ("Which documents are usually requested?", "Almost always an ID document (passport or residence permit for foreign nationals), a proof of address less than 3 to 6 months old, and depending on the procedure: tax notice, payslips, rent receipt or RIB (French bank details)."),
]
main = f'''<main class="wrap">
{crumbs('Prepare my file')}
<h1>Prepare all your documents in the right format</h1>
<p class="lead">French administration websites want each document as a separate file, in PDF or JPG, under a strict size limit. Choose your procedure, add your photos and PDFs, and get them ready to upload in one go.</p>
<div class="formbox" data-pack><p>Loading...</p></div>
<div class="content">
<h2>How it works</h2>
<ol class="steps">
<li><b>Choose your procedure</b>: car registration, CAF, MDPH, social housing, France Travail or taxes.</li>
<li><b>Add each document</b>: a photo from your phone (iPhone HEIC included) or a PDF. Add several pages for a front and back.</li>
<li><b>Download the ZIP</b>: one clearly named PDF per document, each under the size limit of that office.</li>
<li><b>Upload them</b> on the official website, or <a href="/en/send-documents/">send them with a secure link</a> to a social worker or a landlord.</li>
</ol>
<p>Then track the procedure and its deadline in <a href="/en/my-file/">My file</a>.</p>
{faq_html(FAQ)}
</div>
</main>
'''
print(page('/en/prepare-my-file/', '/pack/', 'Prepare your documents for the CAF, ANTS, MDPH in the right format', 'Choose your French procedure, add photos or PDFs, and get every document as a clearly named PDF under the size limit, ready to upload. Free, on your device.', main, 'pack', app_ld('Prepare my file', '/en/prepare-my-file/', FAQ), ['/assets/en/app.js?v=1', '/assets/en/pack.js?v=1']))

# ---------- Send documents ----------
ST = open('/home/claude/scratch/en/style_env.html').read()
FAQ = [
 ("How do I know my documents were received?", "Enter your email address in the « Email me » field when you send: you get one email as soon as the file is downloaded. My active links also shows the date and time of the download."),
 ("Who can read my documents?", "Only people who have the full link. Documents are encrypted on your device before they are sent, and the key is in the part of the link after the #, which is never sent to our servers."),
 ("How long does the link work?", "7 days, then everything is deleted automatically. You can also delete it yourself at any time."),
 ("Is it free?", "Yes, with no sign-up: up to 50 MB per link and 10 links a day."),
]
main = f'''{ST}
<main class="wrap">
{crumbs('Send documents')}
<h1>Send documents with a secure link, and know when they are downloaded</h1>
<p class="lead">Send your documents to a hospital, an insurer, a landlord, a notary or a social worker without email attachments that are too large. Your files are <b>encrypted on your device</b>: the recipient gets a link, we cannot read them. Free, 50 MB, deleted after 7 days.</p>
<p class="box tip" style="margin:0 0 18px"><b>📩 Know when your documents are opened.</b> Enter your email when you send: you are told as soon as the office has downloaded your file. No more « did you get my email? ».</p>
<div class="tool" data-envoyer><noscript><p>Turn on JavaScript to use the tool.</p></noscript><p>Loading...</p></div>
<div class="content">
<h2>Why not just email it?</h2>
<p>Many French offices block attachments over a few megabytes, and a scan of an ID card or a medical file is often larger. Email is also not encrypted end to end. With a secure link, the file is encrypted on your phone, the link expires on its own, and you know when it has been downloaded.</p>
<p>Tip: the short message that goes with the link is prepared in French, because the recipient is usually a French office. You can edit it before sending.</p>
{faq_html(FAQ)}
</div>
</main>
'''
print(page('/en/send-documents/', '/envoyer-des-documents/', 'Send documents securely, with a download alert', 'Send your documents with an encrypted link and get an email when they are downloaded. Free, no sign-up, 50 MB, deleted after 7 days.', main, 'envoyer-des-documents', app_ld('Send documents securely', '/en/send-documents/', FAQ), ['/assets/en/app.js?v=1', '/assets/en/envoyer.js?v=1']))

# ---------- Scan a document ----------
ST = open('/home/claude/scratch/en/style_scn.html').read()
FAQ = [
 ("Do I need a scanner app?", "No. It works in your phone browser: take a photo, the edges of the sheet are detected, the page is straightened and gets a clean scanner look."),
 ("Can I scan several pages into one PDF?", "Yes. Scan each page, then create one PDF with all of them, at the size the office accepts."),
 ("Are my scans uploaded?", "No. Everything happens on your phone."),
]
main = f'''{ST}
<main class="wrap">
{crumbs('Scan a document')}
<h1>Scan a document with your phone</h1>
<p class="lead">No scanner at home? Take a photo of each page: the edges are detected, the page is straightened and cleaned, and you get a PDF at the right size for the CAF, ANTS or the tax office.</p>
<div class="tool" data-scanner><noscript><p>Turn on JavaScript to use the scanner.</p></noscript><p>Loading...</p></div>
<div class="content">
<h2>Tips for a clean scan</h2>
<ul>
<li>Lay the sheet flat on a darker surface, in a well-lit place, without shadows.</li>
<li>Capture the whole sheet, with a little margin around it.</li>
<li>Choose « Document » for text, « Black and white » for a sharper result, « Original photo » for an ID card.</li>
</ul>
{faq_html(FAQ)}
</div>
</main>
'''
print(page('/en/scan-a-document/', '/scanner-un-document/', 'Scan a document with your phone into a PDF', 'Turn photos of your papers into a clean scanned PDF: edges detected, page straightened, right size for French administration websites. Free, on your phone.', main, 'scanner-un-document', app_ld('Scan a document', '/en/scan-a-document/', FAQ), ['/assets/en/app.js?v=1', '/assets/en/scanner.js?v=1']))

# ---------- Compress a photo ----------
FAQ = [
 ("Why is my photo refused?", "French administration websites often limit photos to 1 or 2 MB and accept only JPG or PNG. Phone photos are often larger, and iPhone photos are in HEIC format."),
 ("Will my photo still be readable?", "Yes. The tool reduces the size while keeping the text readable, and warns you if the photo would fall below a minimum quality."),
]
main = f'''<main class="wrap">
{crumbs('Compress a photo')}
<h1>Compress a photo for a French administration website</h1>
<p class="lead">Photo too large for the CAF, ANTS or the prefecture? Reduce it to the right size in a few seconds, iPhone HEIC included. Free, on your device.</p>
<div class="tool" data-tool data-mode="image" data-size="1m"><noscript><p>Turn on JavaScript to use the tool. Your files stay on your device.</p></noscript><p>Loading the tool...</p></div>
<div class="content">
{faq_html(FAQ)}
<p>Several photos for one document? <a href="/en/">Turn them into a single PDF</a>.</p>
</div>
</main>
'''
print(page('/en/compress-photo/', '/compresser-photo/', 'Compress a photo to 1 MB for the CAF, ANTS or prefecture', 'Reduce a photo to the size French administration websites accept, iPhone HEIC included. Free, no sign-up, on your device.', main, 'compresser-photo', app_ld('Compress a photo', '/en/compress-photo/', FAQ), ['/assets/en/app.js?v=1']))

# ---------- HEIC to JPG ----------
FAQ = [
 ("What is HEIC?", "HEIC is the photo format used by iPhones. Most French administration websites do not accept it: they want JPG, PNG or PDF."),
 ("How do I stop my iPhone taking HEIC photos?", "In Settings, Camera, Formats, choose « Most Compatible ». New photos will then be JPG."),
]
main = f'''<main class="wrap">
{crumbs('HEIC to JPG')}
<h1>Convert iPhone HEIC photos to JPG</h1>
<p class="lead">Your iPhone photo is refused because of its HEIC format? Convert it to a light JPG accepted everywhere, in a few seconds. Free, on your device.</p>
<div class="tool" data-tool data-mode="image" data-size="2m"><noscript><p>Turn on JavaScript to use the tool. Your files stay on your device.</p></noscript><p>Loading the tool...</p></div>
<div class="content">
{faq_html(FAQ)}
<p>Need a PDF instead? <a href="/en/">Turn your photos into a PDF</a>.</p>
</div>
</main>
'''
print(page('/en/heic-to-jpg/', '/heic-en-jpg/', 'Convert HEIC to JPG for French administration websites', 'Convert iPhone HEIC photos to JPG accepted by the CAF, ANTS and other French websites. Free, no sign-up, on your device.', main, 'heic-en-jpg', app_ld('HEIC to JPG', '/en/heic-to-jpg/', FAQ), ['/assets/en/app.js?v=1']))
