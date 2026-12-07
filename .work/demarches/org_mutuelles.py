# Pages organismes « mutuelles et assurances » (demande de Jeremy du 7 déc 2026).
# Modèle : site/camieg/index.html. Relancer : python3 org_mutuelles.py (idempotent, réécrit les pages).
# Faits vérifiés le 7 déc 2026 sur les sites et documents officiels des organismes (voir SOURCES en bas).
import json, os, re, html

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, "site")
TPL = open(os.path.join(SITE, "camieg", "index.html"), encoding="utf-8").read()

COMMUN_PREP = (
    "<h2>Préparer la facture avant de l'envoyer</h2>"
    "<ul><li><b>Une facture par fichier</b>, nominative (votre nom ou celui du bénéficiaire) et acquittée (mention « payé » ou « acquitté »).</li>"
    "<li><b>Plusieurs pages ?</b> Réunissez-les avec <a href=\"../fusionner-pdf/\">Fusionner des PDF</a> pour envoyer un seul document.</li>"
    "<li><b>Photo d'iPhone</b> : le format HEIC est souvent refusé, l'outil ci-dessus le convertit en PDF ou en JPG.</li>"
    "<li><b>À plat et en entier</b> : pas d'ombre, pas de coin coupé. Le montant, la date et le nom du professionnel doivent se lire.</li></ul>"
)
TELETRANS = (
    "<h2>Faut-il vraiment envoyer quelque chose ?</h2>"
    "<p>Souvent, non. Pour les soins remboursés par la Sécurité sociale, la plupart des mutuelles reçoivent l'information directement de votre caisse grâce à la télétransmission (appelée NOEMIE) : le remboursement arrive tout seul. Vous n'envoyez un justificatif que pour ce que la Sécurité sociale ne transmet pas : soins non remboursés par elle (ostéopathe, diététicien, lentilles...), dépassements, optique ou dentaire coûteux, hospitalisation, ou quand la télétransmission n'est pas en place.</p>"
)

PAGES = {}

PAGES["mutuelle"] = dict(
    nom="Mutuelle", label="votre mutuelle", size="2m",
    title="Envoyer une facture à sa mutuelle : où, comment, quels documents",
    desc="Où envoyer une facture ou un devis à sa mutuelle, quels justificatifs fournir, en quel délai. Préparez une facture en PDF léger et lisible, gratuitement.",
    h1="Envoyer une facture ou un devis à sa mutuelle",
    lead="Facture d'ostéopathe, lunettes, devis dentaire : la plupart des mutuelles reçoivent vos justificatifs dans leur espace adhérent ou leur application, en photo ou en PDF.",
    limit="Mutuelles : limite rarement affichée, visez un PDF de 2 Mo maximum",
    corps=TELETRANS + (
        "<h2>Où envoyer sa facture ?</h2>"
        "<p>Presque toutes les complémentaires santé ont un <b>espace adhérent en ligne</b> et une <b>application</b> avec un bouton du type « Transmettre une facture » ou « Demander un remboursement ». C'est le moyen le plus rapide. L'envoi par courrier reste possible, à l'adresse indiquée sur votre carte de tiers payant : envoyez une copie et gardez l'original.</p>"
        "<p>Évitez l'e-mail classique pour des données de santé : passez par la messagerie sécurisée de votre espace.</p>"
        "<h2>Quels documents selon le soin ?</h2>"
        "<ul><li><b>Soin non remboursé par la Sécurité sociale</b> (ostéopathe, chiropracteur, psychologue hors dispositif, diététicien...) : la facture détaillée, nominative et acquittée.</li>"
        "<li><b>Soin remboursé par la Sécurité sociale sans télétransmission</b> : le décompte de la caisse (relevé ameli) et la facture.</li>"
        "<li><b>Lentilles</b> : la facture, et souvent l'ordonnance.</li>"
        "<li><b>Optique et dentaire</b> : envoyez d'abord le <b>devis</b> pour connaître votre reste à charge, puis la facture après les soins si le tiers payant n'a pas joué.</li>"
        "<li><b>Hospitalisation</b> : demandez une prise en charge avant l'entrée quand c'est possible ; sinon, la facture détaillée de l'établissement.</li></ul>"
        "<h2>Combien de temps pour envoyer ?</h2>"
        "<p>Pour une mutuelle relevant du code de la mutualité, les actions liées au contrat se prescrivent par <b>deux ans</b> (article L221-11). Les contrats d'assurance santé relèvent du même délai de deux ans (article L114-1 du code des assurances). Envoyez quand même vos factures dès que possible : le remboursement est plus rapide et rien ne se perd.</p>"
    ) + COMMUN_PREP + (
        "<h2>Les pages de votre mutuelle</h2>"
        "<div class=\"grid\"><a class=\"card\" href=\"../mgen/\"><b>MGEN</b><span>Espace personnel et appli</span></a><a class=\"card\" href=\"../harmonie-mutuelle/\"><b>Harmonie Mutuelle</b><span>Harmonie&amp;Moi, photo</span></a><a class=\"card\" href=\"../axa-mutuelle/\"><b>AXA</b><span>Mon AXA, espace client</span></a><a class=\"card\" href=\"../macif-mutuelle/\"><b>Macif</b><span>Macif&amp;Moi</span></a><a class=\"card\" href=\"../aesio/\"><b>Aésio</b><span>Facture ou devis en ligne</span></a><a class=\"card\" href=\"../malakoff-humanis/\"><b>Malakoff Humanis</b><span>Espace Client Particulier</span></a><a class=\"card\" href=\"../groupama-mutuelle/\"><b>Groupama</b><span>Groupama et Moi</span></a><a class=\"card\" href=\"../matmut-mutuelle/\"><b>Matmut</b><span>Ma Matmut</span></a><a class=\"card\" href=\"../ag2r-la-mondiale/\"><b>AG2R La Mondiale</b><span>Espace client santé</span></a></div>"
    ),
    faq=[
        ("Où envoyer une facture à sa mutuelle ?", "Dans votre espace adhérent ou l'application de votre mutuelle, rubrique remboursements. Le courrier reste possible à l'adresse indiquée sur votre carte de tiers payant."),
        ("Quel délai pour envoyer une facture à sa mutuelle ?", "Deux ans pour agir, selon l'article L221-11 du code de la mutualité (et L114-1 du code des assurances pour un contrat d'assurance). Mieux vaut envoyer dès que possible."),
        ("Faut-il envoyer l'original de la facture ?", "Non, une copie lisible suffit en général (photo ou PDF). Gardez l'original chez vous."),
    ],
    liens=[("../ameli/", "Ameli : envoyer un justificatif"), ("../assurance/", "Assurance : envoyer les justificatifs d'un sinistre"), ("../guides/pdf-trop-lourd/", "PDF trop lourd : que faire"), ("../modeles/recours-cpam/", "Modèle de recours CPAM")],
)

PAGES["mgen"] = dict(
    nom="MGEN", label="la MGEN", size="2m",
    title="MGEN : envoyer une facture, un devis ou une feuille de soins",
    desc="MGEN : envoyer une facture ou un devis depuis l'Espace personnel ou l'appli, et où poster les feuilles de soins. Préparez un PDF lisible et léger, gratuitement.",
    h1="Envoyer une facture ou un document à la MGEN",
    lead="La MGEN reçoit vos factures et devis dans l'Espace personnel sur mgen.fr et dans son application, où vous pouvez simplement photographier la facture.",
    limit="MGEN : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Mutuelle ou Sécurité sociale : la MGEN peut être les deux</h2>"
        "<p>Pour beaucoup d'agents de l'Éducation nationale et de la fonction publique, la MGEN a longtemps géré à la fois la <b>Sécurité sociale</b> (le régime obligatoire) et la <b>mutuelle</b>. Ce point change où vont vos papiers : regardez sur votre attestation de droits ou votre carte Vitale quel organisme gère votre assurance maladie.</p>"
        "<h2>Factures et devis de mutuelle : en ligne</h2>"
        "<ul><li><b>Espace personnel sur mgen.fr</b> : envoi des factures et des devis, suivi des remboursements, attestations, messagerie avec un conseiller.</li>"
        "<li><b>Application MGEN</b> (iPhone et Android, mêmes identifiants) : prenez la facture en photo depuis l'appli pour être remboursé.</li>"
        "<li><b>Devis optique ou dentaire</b> : envoyez-le avant les soins pour connaître votre reste à charge.</li></ul>"
        "<h2>Feuilles de soins et arrêts de travail papier</h2>"
        "<p>Si la MGEN gère votre Sécurité sociale, les feuilles de soins papier et les arrêts de travail se postent, selon les guides MGEN de 2026, à l'adresse : <b>MGEN, TSA 81514, 53106 Mayenne Cedex</b>. Vérifiez l'adresse dans votre Espace personnel avant l'envoi, elle peut changer. Une feuille de soins papier (formulaire Cerfa) s'envoie en original, sans la scanner.</p>"
        "<h2>Contrat collectif des agents de l'État</h2>"
        "<p>Depuis la nouvelle protection sociale complémentaire des agents publics, certains contrats collectifs ont changé d'espace en ligne. Si votre ancien Espace personnel ne montre plus vos garanties, suivez les instructions de votre employeur : les demandes déjà envoyées restent traitées.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à la MGEN ?", "Depuis l'Espace personnel sur mgen.fr ou l'application MGEN, où vous pouvez prendre la facture en photo. Le PDF ou la photo doivent être nets et complets."),
        ("Où envoyer une feuille de soins MGEN ?", "Si la MGEN gère votre Sécurité sociale, à MGEN, TSA 81514, 53106 Mayenne Cedex selon ses guides 2026. Vérifiez l'adresse dans votre Espace personnel."),
        ("Peut-on envoyer un document à la MGEN par e-mail ?", "Utilisez plutôt la messagerie sécurisée de l'Espace personnel, prévue pour les données de santé."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../ameli/", "Ameli : envoyer un justificatif"), ("../guides/scanner-document-telephone/", "Scanner un document avec son téléphone")],
)

PAGES["harmonie-mutuelle"] = dict(
    nom="Harmonie Mutuelle", label="Harmonie Mutuelle", size="2m",
    title="Harmonie Mutuelle : envoyer une facture, un devis ou un document",
    desc="Harmonie Mutuelle : envoyer une facture ou un devis depuis Harmonie&Moi, en photo ou en PDF, ou par courrier. Préparez un justificatif lisible et léger.",
    h1="Envoyer une facture ou un devis à Harmonie Mutuelle",
    lead="Harmonie Mutuelle reçoit vos demandes de remboursement et vos devis dans l'espace Harmonie&Moi et son application, par téléchargement ou en prenant le document en photo.",
    limit="Harmonie Mutuelle : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Les 3 façons d'envoyer un document</h2>"
        "<ul><li><b>Espace Harmonie&amp;Moi</b> (harmonie-et-moi.fr) : sur ordinateur ou téléphone, après création de votre compte avec votre numéro d'adhérent (il figure sur votre carte de tiers payant).</li>"
        "<li><b>Application Harmonie &amp; Moi</b> : envoyez vos justificatifs de remboursement par téléchargement ou en les prenant en photo, et vos devis.</li>"
        "<li><b>Par courrier</b> : possible pour les devis et justificatifs ; envoyez une copie et gardez l'original.</li></ul>"
        "<p>Les agents de la fonction publique couverts par Harmonie Mutuelle Expertise Secteurs Publics (ex Harmonie Fonction Publique) ont leur propre application, réservée à ces adhérents.</p>"
        "<h2>Devis dentaire ou optique</h2>"
        "<p>Envoyez le devis avant les soins : Harmonie Mutuelle vous répond avec le montant pris en charge, et vous connaissez votre reste à charge avant de signer chez le dentiste ou l'opticien.</p>"
        "<h2>Réclamation</h2>"
        "<p>En cas de désaccord sur un remboursement, la réclamation écrite va au service Qualité Relation Adhérent (CS 81021, 49010 Angers Cedex 01), avant un éventuel recours au médiateur.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à Harmonie Mutuelle ?", "Dans l'espace Harmonie&Moi ou l'application Harmonie & Moi, en téléchargeant le fichier ou en prenant la facture en photo."),
        ("Où trouver mon numéro d'adhérent Harmonie Mutuelle ?", "Sur votre carte de tiers payant. Il sert à créer votre espace Harmonie&Moi."),
        ("Comment envoyer un devis dentaire à Harmonie Mutuelle ?", "Depuis Harmonie&Moi ou l'application, ou par courrier. La réponse indique ce que la mutuelle remboursera."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../ameli/", "Ameli : envoyer un justificatif"), ("../guides/pdf-trop-lourd/", "PDF trop lourd : que faire")],
)

PAGES["axa-mutuelle"] = dict(
    nom="AXA mutuelle", label="AXA", size="2m",
    title="AXA mutuelle santé : envoyer une facture ou un justificatif",
    desc="AXA mutuelle santé : envoyer une facture hors réseau ou un justificatif depuis l'espace client ou l'appli Mon AXA. Préparez un PDF ou une photo lisible et léger.",
    h1="Envoyer une facture à sa mutuelle santé AXA",
    lead="Chez AXA, les factures de santé et les justificatifs passent par l'espace client et l'application Mon AXA, qui sert aussi pour suivre vos remboursements.",
    limit="AXA : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Où envoyer la facture</h2>"
        "<ul><li><b>Application Mon AXA</b> ou <b>espace client</b> : suivi des remboursements, attestations, demandes de prise en charge et envoi de justificatifs.</li>"
        "<li><b>Mutuelle d'entreprise</b> : votre contrat peut être géré par un autre gestionnaire ; utilisez l'espace et le numéro indiqués sur votre carte de tiers payant.</li></ul>"
        "<h2>Dans le réseau ou hors réseau</h2>"
        "<p>Chez un opticien ou un professionnel partenaire du réseau d'AXA (Itélis), le tiers payant évite souvent d'avancer les frais et d'envoyer une facture. Hors réseau, vous payez puis vous transmettez la facture depuis l'espace client ou l'application.</p>"
        "<h2>Sinistre auto ou habitation chez AXA ?</h2>"
        "<p>La déclaration de sinistre et ses photos se font aussi depuis l'application ou l'espace client. Voir notre page <a href=\"../assurance/\">envoyer les justificatifs d'un sinistre</a>.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à AXA mutuelle ?", "Depuis l'application Mon AXA ou votre espace client, avec une photo ou un PDF lisible de la facture acquittée."),
        ("Ma mutuelle AXA est une mutuelle d'entreprise, où envoyer ?", "Suivez les indications de votre carte de tiers payant : un contrat collectif peut être géré par un autre espace en ligne."),
        ("Faut-il envoyer une facture chez un opticien partenaire ?", "Souvent non : avec le tiers payant du réseau, la mutuelle paie directement l'opticien."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../assurance/", "Assurance : justificatifs d'un sinistre"), ("../guides/pdf-trop-lourd/", "PDF trop lourd : que faire")],
)

PAGES["macif-mutuelle"] = dict(
    nom="Macif mutuelle", label="la Macif", size="2m",
    title="Macif mutuelle santé : envoyer une facture ou un document",
    desc="Macif mutuelle santé : envoyer une facture ou un document depuis l'espace Macif&Moi, et vérifier la télétransmission. Préparez un PDF lisible et léger, gratuit.",
    h1="Envoyer une facture ou un document à la Macif (mutuelle santé)",
    lead="Les documents pour votre complémentaire santé Macif s'envoient depuis l'espace et l'application Macif&Moi, qui regroupe aussi vos contrats auto et habitation.",
    limit="Macif : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Envoyer un fichier à la Macif</h2>"
        "<p>L'espace <b>Macif&amp;Moi</b>, sur le site et dans l'application, permet d'envoyer des fichiers à la Macif : photos, PDF et autres documents. C'est le chemin à privilégier pour une facture de santé ou un justificatif demandé.</p>"
        "<h2>Vérifiez d'abord la télétransmission</h2>"
        "<p>La Macif explique que la télétransmission avec l'Assurance maladie (NOEMIE) accélère les remboursements : votre mutuelle reçoit les informations sans que vous envoyiez la feuille de soins. Si vos remboursements n'arrivent pas tout seuls, c'est souvent que la télétransmission n'est pas active : demandez à la Macif de la mettre en place.</p>"
        "<h2>Sinistre auto ou habitation à la Macif</h2>"
        "<p>Le même espace sert pour vos autres contrats. Pour les photos et factures d'un sinistre, voir <a href=\"../assurance/\">envoyer les justificatifs d'un sinistre</a>.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à la Macif mutuelle ?", "Depuis l'espace ou l'application Macif&Moi, qui permet d'envoyer des fichiers (photo ou PDF) à la Macif."),
        ("Pourquoi la Macif ne me rembourse pas automatiquement ?", "La télétransmission avec l'Assurance maladie n'est peut-être pas active. Elle permet à la mutuelle de recevoir vos soins sans envoi de votre part."),
        ("Le même espace sert-il pour l'auto et l'habitation ?", "Oui, Macif&Moi regroupe vos contrats et vos services."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../assurance/", "Assurance : justificatifs d'un sinistre"), ("../ameli/", "Ameli : envoyer un justificatif")],
)

PAGES["aesio"] = dict(
    nom="Aésio mutuelle", label="Aésio", size="2m",
    title="Aésio mutuelle : envoyer une facture ou un devis, pas à pas",
    desc="Aésio mutuelle : envoyer une facture ou un devis avec « Transmettre une facture ou un devis » dans l'espace adhérent, ou par courrier. Préparez un PDF lisible.",
    h1="Envoyer une facture ou un devis à Aésio mutuelle",
    lead="Aésio reçoit vos factures et devis par le formulaire « Transmettre une facture ou un devis » de l'espace adhérent, ou par courrier à l'adresse de votre carte mutuelle.",
    limit="Aésio : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Envoyer depuis l'espace adhérent, pas à pas</h2>"
        "<ol class=\"steps\"><li>Connectez-vous à votre espace adhérent (site ou application).</li><li>Dans les « Accès rapides », choisissez « Transmettre une facture ou un devis ».</li><li>Indiquez la nature du document : facture, devis ou autre document.</li><li>Choisissez le bénéficiaire concerné, puis le poste de soin.</li><li>Ajoutez votre fichier et validez.</li></ol>"
        "<p>Pour créer l'espace, il faut votre numéro de contrat (en haut à droite de votre carte mutuelle) et votre téléphone portable pour recevoir un code.</p>"
        "<h2>Par courrier</h2>"
        "<p>Envoyez le document à l'adresse figurant sur votre carte mutuelle, en indiquant vos nom, prénom et numéro de contrat.</p>"
        "<h2>Quels documents ?</h2>"
        "<ul><li><b>Soin non pris en charge par la Sécurité sociale</b> : la facture détaillée, acquittée et nominative.</li><li><b>Cure</b> (si votre garantie la prévoit) : la facture d'hébergement détaillée, acquittée et nominative, et l'attestation de cure.</li><li><b>Devis</b> : optique, dentaire, hospitalisation, pour connaître votre remboursement avant.</li></ul>"
        "<p>Si un message d'erreur s'affiche à l'envoi, vérifiez d'abord le poids et le format du fichier : l'outil ci-dessus produit un PDF léger accepté partout.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à Aésio ?", "Dans l'espace adhérent, menu « Accès rapides », « Transmettre une facture ou un devis ». Ou par courrier à l'adresse de votre carte mutuelle, avec votre numéro de contrat."),
        ("Je n'arrive pas à envoyer ma facture sur l'espace Aésio, que faire ?", "Réduisez le fichier en PDF léger avec l'outil ci-dessus et réessayez. Sinon, contactez Aésio au 3111 ou passez en agence."),
        ("Où est mon numéro de contrat Aésio ?", "En haut à droite de votre carte mutuelle. Il sert à créer votre espace adhérent."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../guides/erreur-televersement-document/", "Erreur de téléversement : que faire"), ("../guides/pdf-trop-lourd/", "PDF trop lourd : que faire")],
)

PAGES["malakoff-humanis"] = dict(
    nom="Malakoff Humanis", label="Malakoff Humanis", size="2m",
    title="Malakoff Humanis : envoyer une facture, un devis ou un justificatif",
    desc="Malakoff Humanis santé : demander un remboursement, envoyer un devis ou une facture de lentilles depuis l'Espace Client Particulier. PDF lisible et léger.",
    h1="Envoyer une facture ou un devis à Malakoff Humanis",
    lead="L'Espace Client Particulier de Malakoff Humanis permet de demander un remboursement, d'envoyer un devis et une demande de prise en charge hospitalière.",
    limit="Malakoff Humanis : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Ce que vous pouvez envoyer en ligne</h2>"
        "<ul><li><b>Demande de remboursement</b> : dentaire, hospitalisation, optique...</li><li><b>Devis</b> dentaire ou optique, avec un simulateur pour estimer le remboursement.</li><li><b>Lentilles non remboursées</b> par la Sécurité sociale : demande dédiée.</li><li><b>Prise en charge hospitalière</b> avant une hospitalisation.</li><li><b>Réclamation</b> sur un remboursement.</li></ul>"
        "<p>L'espace se crée sur espace-particulier.malakoffhumanis.com. Il existe aussi une application, et l'envoi par courrier reste possible à l'adresse indiquée sur votre carte de tiers payant.</p>"
        "<h2>Quand la télétransmission ne suffit pas</h2>"
        "<p>Malakoff Humanis rappelle que, grâce à la télétransmission, vous n'avez rien à envoyer pour la plupart des soins. Pour des soins coûteux (dentaire, optique), un justificatif supplémentaire comme une facture peut être demandé, et certains actes, paramédicaux par exemple, ne sont pas transmis automatiquement : c'est à vous d'envoyer la pièce.</p>"
    ) + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à Malakoff Humanis ?", "Depuis l'Espace Client Particulier ou l'application, rubrique demande de remboursement. Le courrier reste possible à l'adresse de votre carte de tiers payant."),
        ("Comment envoyer un devis à Malakoff Humanis ?", "Dans l'Espace Client Particulier, fonction « Transmettre un devis » (dentaire, optique)."),
        ("Les lentilles sont-elles remboursées par Malakoff Humanis ?", "Selon votre garantie. Une demande dédiée existe dans l'espace client pour les lentilles non remboursées par la Sécurité sociale."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../ameli/", "Ameli : envoyer un justificatif"), ("../guides/pdf-trop-lourd/", "PDF trop lourd : que faire")],
)

PAGES["groupama-mutuelle"] = dict(
    nom="Groupama mutuelle", label="Groupama", size="2m",
    title="Groupama santé : envoyer une facture ou un justificatif",
    desc="Groupama santé : quels justificatifs envoyer et comment, par l'espace client, l'appli Groupama et Moi ou par courrier. Préparez un PDF lisible et léger, gratuit.",
    h1="Envoyer une facture ou un justificatif à Groupama (santé)",
    lead="Groupama reçoit vos justificatifs de santé par l'espace client, l'application « Groupama et Moi » ou par courrier.",
    limit="Groupama : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Comment envoyer</h2>"
        "<p>Pour un soin remboursé par la Sécurité sociale sans télétransmission, la feuille de soins va d'abord à votre caisse d'assurance maladie, puis les justificatifs à Groupama, par l'espace client, l'application <b>Groupama et Moi</b> ou par courrier.</p>"
        "<h2>Soins sans prise en charge de la Sécurité sociale : quoi envoyer</h2>"
        "<ul><li><b>Lentilles</b> : la facture et l'ordonnance.</li><li><b>Implantologie, parodontologie, orthodontie adulte</b> : la facture.</li><li><b>Sevrage tabagique</b>, <b>consultation diététique</b> : la facture.</li><li><b>Forfait cure thermale</b> : la facture et le justificatif de transport ou d'hébergement.</li><li><b>Forfait naissance</b> : l'acte ou le certificat de naissance.</li></ul>"
        "<p>Ce qui est remboursé dépend de votre contrat : vérifiez votre tableau de garanties.</p>"
        "<h2>Sinistre auto ou habitation chez Groupama</h2>"
        "<p>Pour les délais et les pièces à fournir après un sinistre, voir <a href=\"../assurance/\">envoyer les justificatifs d'un sinistre</a>.</p>"
    ) + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à Groupama ?", "Par l'espace client, l'application Groupama et Moi ou par courrier."),
        ("Que faut-il envoyer à Groupama pour des lentilles ?", "La facture et l'ordonnance."),
        ("Groupama rembourse-t-il le forfait naissance ?", "Selon votre contrat. Le justificatif à envoyer est l'acte ou le certificat de naissance."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../assurance/", "Assurance : justificatifs d'un sinistre"), ("../guides/demarches-naissance-bebe/", "Naissance : toutes les démarches")],
)

PAGES["matmut-mutuelle"] = dict(
    nom="Matmut mutuelle", label="la Matmut", size="2m",
    title="Matmut mutuelle santé : envoyer une facture, remboursement rapide",
    desc="Mutuelle Ociane Matmut : envoyer une facture d'ostéopathe, de podologue ou de lentilles depuis l'Espace Personnel ou l'appli Ma Matmut. PDF léger, gratuit.",
    h1="Envoyer une facture à la mutuelle santé Matmut",
    lead="Avec la Mutuelle Ociane Matmut, certaines factures (ostéopathie, chiropraxie, podologie, lentilles) peuvent être remboursées rapidement après un simple envoi en photo.",
    limit="Matmut : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Où envoyer la facture</h2>"
        "<p>Dans votre <b>Espace Personnel</b> ou l'application <b>Ma Matmut</b>, rubrique Ma Mutuelle santé, puis Mes remboursements. Vous pouvez y déposer photos, scans et justificatifs, et suivre vos demandes.</p>"
        "<h2>Le remboursement instantané</h2>"
        "<p>Pour les séances d'ostéopathie, de chiropraxie, de podologie et pour les lentilles, la Matmut propose un remboursement instantané : scannez ou photographiez la facture et téléchargez-la dans votre espace. Une photo nette et complète fait gagner du temps.</p>"
        "<h2>Sinistre auto ou habitation à la Matmut</h2>"
        "<p>Voir <a href=\"../assurance/\">envoyer les justificatifs d'un sinistre</a> pour les délais et les pièces.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à la Matmut mutuelle ?", "Dans l'Espace Personnel ou l'application Ma Matmut, rubrique Ma Mutuelle santé, puis Mes remboursements."),
        ("Quelles factures la Matmut rembourse-t-elle instantanément ?", "Selon la Matmut, les séances d'ostéopathie, de chiropraxie, de podologie et les lentilles, dans la limite de votre garantie."),
        ("Faut-il scanner la facture ?", "Une photo nette suffit. L'outil ci-dessus la transforme en PDF léger si besoin."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../assurance/", "Assurance : justificatifs d'un sinistre"), ("../guides/scanner-document-telephone/", "Scanner un document avec son téléphone")],
)

PAGES["ag2r-la-mondiale"] = dict(
    nom="AG2R La Mondiale", label="AG2R La Mondiale", size="2m",
    title="AG2R La Mondiale santé : envoyer une demande de remboursement",
    desc="AG2R La Mondiale santé : envoyer une demande de remboursement ou un devis, justifier un enfant à charge depuis l'espace client. Préparez un PDF lisible et léger.",
    h1="Envoyer un document à AG2R La Mondiale (santé)",
    lead="L'espace client santé d'AG2R La Mondiale, sur ordinateur, tablette et téléphone, permet d'envoyer une demande de remboursement ou un devis et de justifier un enfant à charge.",
    limit="AG2R La Mondiale : limite non publiée, visez un PDF de 2 Mo maximum",
    corps=(
        "<h2>Ce que l'espace client permet</h2>"
        "<ul><li>Envoyer une <b>demande de remboursement</b> ou un <b>devis</b>.</li><li>Être prévenu par e-mail d'un remboursement et consulter l'historique.</li><li><b>Justifier un enfant à charge</b> (certificat de scolarité, par exemple).</li><li>Ajouter ou retirer un bénéficiaire, demander la portabilité après un départ de l'entreprise.</li><li>Modifier vos coordonnées bancaires (prévoyez un RIB en PDF).</li><li>Télécharger votre carte de tiers payant.</li></ul>"
        "<h2>Mutuelle d'entreprise</h2>"
        "<p>AG2R La Mondiale gère beaucoup de contrats collectifs. Si vous venez d'être embauché, finalisez votre affiliation dans l'espace client (options, bénéficiaires) avant d'envoyer vos premières factures.</p>"
    ) + TELETRANS + COMMUN_PREP,
    faq=[
        ("Comment envoyer une facture à AG2R La Mondiale ?", "Depuis l'espace client santé, fonction « envoyer une demande de remboursement ou un devis »."),
        ("Comment justifier un enfant à charge chez AG2R ?", "Dans l'espace client, rubrique dédiée : déposez le justificatif demandé, souvent un certificat de scolarité, en PDF lisible."),
        ("Comment changer de RIB chez AG2R La Mondiale ?", "Dans l'espace client, en modifiant vos coordonnées bancaires. Vérifiez votre IBAN avant avec notre outil."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../verifier-iban/", "Vérifier un IBAN"), ("../guides/pdf-trop-lourd/", "PDF trop lourd : que faire")],
)

PAGES["assurance"] = dict(
    nom="Assurance", label="votre assurance", size="5m",
    title="Sinistre : envoyer photos et justificatifs à son assurance",
    desc="Dégât des eaux, vol, accident : délais pour déclarer un sinistre, documents à envoyer à son assureur et comment préparer photos et factures en PDF léger.",
    h1="Envoyer les justificatifs d'un sinistre à son assurance",
    lead="Après un dégât des eaux, un vol ou un accident, l'assureur demande des photos, des factures et parfois un dépôt de plainte. Préparez-les en fichiers légers et lisibles.",
    limit="Assureurs : limites variables, visez 5 Mo maximum par envoi",
    corps=(
        "<h2>Les délais pour déclarer un sinistre</h2>"
        "<p>Le délai est fixé par votre contrat, mais la loi impose un minimum (article L113-2 du code des assurances) :</p>"
        "<ul><li><b>5 jours ouvrés</b> pour la plupart des sinistres : dégât des eaux, incendie, bris de vitre, accident.</li><li><b>2 jours ouvrés</b> pour un vol ou un cambriolage, après le dépôt de plainte.</li><li><b>30 jours</b> après la publication au Journal officiel de l'arrêté de catastrophe naturelle.</li></ul>"
        "<p>Les jours ouvrés ne comptent pas les dimanches et jours fériés. Déclarez dès que possible, même si le dossier n'est pas complet : vous enverrez les pièces ensuite.</p>"
        "<h2>Les documents à préparer</h2>"
        "<ul><li><b>Photos des dégâts</b>, prises tout de suite, de loin puis de près.</li><li><b>Factures d'achat</b> des biens abîmés ou volés (ou relevés bancaires, photos, notices, à défaut).</li><li><b>Devis de réparation</b>.</li><li><b>Récépissé de dépôt de plainte</b> en cas de vol ou de vandalisme.</li><li><b>Constat amiable</b> pour un dégât des eaux avec un voisin ou un accident de voiture.</li></ul>"
        "<h2>Comment les envoyer</h2>"
        "<p>La plupart des assureurs (AXA, Macif, Matmut, Groupama, MAAF, Allianz...) ont une déclaration de sinistre en ligne dans l'espace client ou l'application, avec ajout de pièces jointes. Rassemblez les factures dans un seul PDF avec <a href=\"../fusionner-pdf/\">Fusionner des PDF</a>, et réduisez les photos avec <a href=\"../compresser-photo/\">Compresser une photo</a> si l'envoi bloque.</p>"
        "<h2>Bien préparer ses fichiers</h2>"
        "<ul><li>Gardez les photos originales sur votre téléphone : l'expert peut les demander en pleine qualité.</li><li>Nommez les fichiers clairement (facture-canape.pdf, photo-plafond-1.jpg).</li><li>Gardez une copie de tout ce que vous envoyez, avec la date.</li></ul>"
    ),
    faq=[
        ("Quel délai pour déclarer un sinistre à son assurance ?", "Au moins 5 jours ouvrés en général, 2 jours ouvrés pour un vol, et 30 jours après l'arrêté pour une catastrophe naturelle (article L113-2 du code des assurances). Votre contrat peut prévoir plus."),
        ("Quels documents envoyer à l'assurance après un dégât des eaux ?", "Le constat amiable dégât des eaux si un voisin est concerné, des photos des dégâts, les factures des biens abîmés et les devis de réparation."),
        ("Comment envoyer beaucoup de photos à son assureur ?", "Réduisez-les avec un compresseur de photo, ou regroupez-les dans un seul PDF, pour passer sous la limite d'envoi de l'espace client."),
    ],
    liens=[("../mutuelle/", "Envoyer une facture à sa mutuelle"), ("../compresser-photo/", "Compresser une photo"), ("../fusionner-pdf/", "Fusionner des PDF"), ("../modeles/lettre-resiliation/", "Modèle de lettre de résiliation")],
)


def esc(t):
    return html.escape(t, quote=False).replace('"', "&quot;")


def build(slug, p):
    s = TPL
    url = f"https://pdfdemarches.fr/{slug}/"
    t, d = p["title"], p["desc"]
    s = re.sub(r"<title>.*?</title>", f"<title>{esc(t)}</title>", s, count=1)
    s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(d)}">', s, count=1)
    s = s.replace('https://pdfdemarches.fr/camieg/', url)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{esc(t)}">', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{esc(d)}">', s, count=1)
    s = s.replace('https://pdfdemarches.fr/og/camieg.png', f'https://pdfdemarches.fr/og/{slug}.png')
    s = re.sub(r'<meta property="og:image:alt" content="[^"]*">', f'<meta property="og:image:alt" content="{esc(p["h1"])}">', s, count=1)
    s = s.replace('<span>Camieg</span></nav>', f'<span>{esc(p["nom"])}</span></nav>', 1)
    s = re.sub(r"<h1>.*?</h1>", f"<h1>{esc(p['h1'])}</h1>", s, count=1)
    s = re.sub(r'<p class="lead">.*?</p>', f'<p class="lead">{esc(p["lead"])}</p>', s, count=1)
    s = re.sub(r'<p class="limit">.*?</p>', f'<p class="limit">{esc(p["limit"])}</p>', s, count=1)
    s = re.sub(r'data-size="[^"]*" data-label="[^"]*"', f'data-size="{p["size"]}" data-label="{esc(p["label"])}"', s, count=1)
    # contenu
    faq_html = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in p["faq"])
    liens = "".join(f'<li><a href="{u}">{esc(n)}</a></li>' for u, n in p["liens"])
    steps = ('<h2>Préparer son fichier</h2><ol class="steps"><li>Choisissez votre PDF ou vos photos avec le bouton ci-dessus (ou glissez-les).</li>'
             '<li>Vérifiez la taille maximale : elle est déjà réglée pour cette démarche.</li>'
             '<li>Cliquez sur le bouton, puis téléchargez le fichier. Son nom est déjà nettoyé (sans accents ni espaces).</li></ol>')
    contenu = ('<div class="content">' + steps + p["corps"] +
               f'<div class="box liens-utiles"><b>Sur le même sujet</b><ul>{liens}</ul></div>'
               f'<h2>Questions fréquentes</h2>{faq_html}</div>\n')
    i = s.index('<div class="content">')
    j = s.index('<div class="promo">')
    s = s[:i] + contenu + s[j:]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://pdfdemarches.fr/"},
            {"@type": "ListItem", "position": 2, "name": p["nom"], "item": url}]},
        {"@type": "WebApplication", "name": p["h1"], "url": url, "applicationCategory": "UtilitiesApplication",
         "operatingSystem": "Tous (navigateur web)", "browserRequirements": "Navigateur récent avec JavaScript",
         "inLanguage": "fr-FR", "isAccessibleForFree": True, "description": d,
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]}]}
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', s, count=1, flags=re.S)
    assert "camieg" not in s.lower().split("<footer")[0].replace('href="../camieg/"', ''), slug
    os.makedirs(os.path.join(SITE, slug), exist_ok=True)
    open(os.path.join(SITE, slug, "index.html"), "w", encoding="utf-8").write(s)
    for x in (t, d, p["h1"], p["lead"], p["corps"]):
        assert "—" not in x and "–" not in x, slug
    return slug


if __name__ == "__main__":
    for k, v in PAGES.items():
        assert 140 <= len(v["desc"]) <= 165, (k, len(v["desc"]))
        assert len(v["title"]) <= 70, (k, len(v["title"]))
        build(k, v)
    print("ok", len(PAGES))

# SOURCES (consultées le 7 déc 2026) :
# MGEN : appli « Mutuelle MGEN Espace personnel » (App Store : photo de facture), brochures mgen.fr (devis, espace personnel), guide univ-lorraine 2026 (MGEN TSA 81514, 53106 Mayenne Cedex).
# Harmonie Mutuelle : appli Harmonie & Moi (App Store), CGU Espace Harmonie&Moi 02/2026, service réclamations CS 81021 49010 Angers.
# AXA : appli Mon AXA (App Store), réseau Itélis. Macif : appli Macif&Moi (envoi de fichiers), macif.fr télétransmission NOEMIE.
# Aésio : FAQ aesio.fr (Transmettre une facture ou un devis, courrier, documents). Malakoff Humanis : Guide des fonctionnalités Espace Client Particulier, page télétransmission.
# Groupama : groupama.fr remboursement santé (Groupama et Moi, liste des justificatifs). Matmut : matmut.fr e-services santé (remboursement instantané).
# AG2R La Mondiale : ag2rlamondiale.fr espace client santé. Délais mutuelle : L221-11 code de la mutualité, L114-1 code des assurances.
# Sinistres : L113-2 code des assurances (5 jours ouvrés, 2 jours vol), catastrophe naturelle 30 jours après l'arrêté (Groupama, Allianz, Crédit Agricole).
