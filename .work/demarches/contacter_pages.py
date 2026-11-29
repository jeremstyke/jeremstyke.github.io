# 29 nov 2026 : pages « Contacter » des grands organismes (étape 1 de l'annuaire). Usage : python3 contacter_pages.py
import json, os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__))
SITE = D + "/site/"
DATE = "2026-11-29"
AD_IN = '<div class="ad-in"><ins class="adsbygoogle" style="display:block; text-align:center;" data-ad-layout="in-article" data-ad-format="fluid" data-ad-client="ca-pub-8638687738606649" data-ad-slot="4144662398"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>'
AD_MX = '<div class="ad-in"><ins class="adsbygoogle" style="display:block" data-ad-format="autorelaxed" data-ad-client="ca-pub-8638687738606649" data-ad-slot="8218096782"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>'
CV = '<a class="card" href="https://cvlibre.com/creer-un-cv/?utm_source=demarches"><b>Créer un CV gratuit</b><span>PDF léger, prêt à envoyer</span></a>'

def card(h, t, s): return f'<a class="card" href="{h}"><b>{t}</b><span>{s}</span></a>'
def liens(items): return '<div class="box liens-utiles"><b>Sur le même sujet</b><ul>' + "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in items) + "</ul></div>"
def table(rows): return '<table><tr><th>Canal</th><th>Coordonnées</th><th>Quand</th></tr>' + "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for a, b, c in rows) + "</table>"
def src(links): return "<p>Vérifié le 29 novembre 2026 sur les sites officiels : " + ", ".join(f'<a href="{u}" rel="nofollow">{t}</a>' for u, t in links) + ". Les horaires peuvent changer : en cas de doute, le site officiel fait foi.</p>"

P = []

P.append(dict(slug="contacter-la-caf", crumb="Contacter la CAF", card_t="Contacter la CAF", card_s="3230, messagerie, rendez-vous",
  title="Contacter la CAF : numéro 3230, messagerie et rendez-vous (2026)",
  desc="Comment joindre la CAF : le 3230 (gratuit), les horaires, la messagerie de Mon Compte, le rendez-vous en agence et les astuces pour attendre moins.",
  h1="Contacter la CAF : téléphone, messagerie et rendez-vous",
  lead="Le numéro de la CAF est le <b>3230</b> (service gratuit + prix d'un appel local), du lundi au vendredi de 9h à 16h30. Pour une question sur votre dossier, la messagerie de votre espace Mon Compte reste souvent plus efficace qu'un appel.",
  tool_mode="compress", tool_size="1m", tool_label="la CAF",
  content=f"""<h2>Les moyens de contacter la CAF</h2>
{table([("Téléphone","<b>3230</b> (gratuit + prix d'un appel)","Lun-ven, 9h-16h30"),("Depuis une box ou l'étranger","0 969 32 52 52","Mêmes horaires"),("Pensions alimentaires (Aripa)","3238","Lun-ven, en journée"),("Messagerie","Mon Compte sur caf.fr ou appli Caf - Mon Compte","24h/24, réponse en quelques jours"),("Accueil","Agence de votre CAF, souvent sur rendez-vous","Selon l'agence")])}
<h2>Appeler le 3230 sans attendre des heures</h2>
<p>Ayez votre <b>numéro d'allocataire</b> et votre code confidentiel sous la main : le serveur vocal les demande avant de vous orienter. Le service gratuit permet déjà de suivre ses paiements et ses démarches sans conseiller.</p>
<p>Les débuts de semaine et les débuts de mois sont les moments les plus chargés. Appelez plutôt <b>du mercredi au vendredi</b>, idéalement le jeudi ou le vendredi, et pas juste après le versement des prestations.</p>
{AD_IN}
<h2>Écrire à la CAF par la messagerie</h2>
<p>Dans votre espace Mon Compte, la rubrique « Mes échanges » permet d'envoyer un message et d'y joindre un justificatif. C'est le bon canal pour une pièce manquante, une question sur un calcul ou un changement de situation, car votre message est rattaché à votre dossier.</p>
<p>Les pièces jointes doivent rester légères : si votre PDF ou votre photo est refusé, réduisez-le avec l'outil ci-dessus avant de l'envoyer. Notre guide <a href="../taille-max-fichier-caf/">taille maximum des fichiers à la CAF</a> donne les limites.</p>
<h2>Prendre rendez-vous en agence</h2>
<p>La plupart des CAF reçoivent sur rendez-vous. Vous le demandez depuis Mon Compte, rubrique rendez-vous, ou par téléphone au 3230. Vous pouvez choisir un rendez-vous physique ou un rappel téléphonique par un conseiller.</p>
<h2>Contester une décision ou réclamer</h2>
<p>Un simple appel ne suffit pas pour contester. Il faut écrire à la commission de recours amiable de votre CAF dans les 2 mois. Nos modèles gratuits vous aident : <a href="../../modeles/recours-caf/">recours CAF</a> et <a href="../../modeles/remise-de-dette-caf/">remise de dette CAF</a>.</p>
{liens([("../../caf/","Documents pour la CAF"),("../taille-max-fichier-caf/","Taille maximum des fichiers à la CAF"),("../../modeles/recours-caf/","Modèle de recours CAF"),("../../modeles/remise-de-dette-caf/","Modèle de remise de dette CAF")])}""",
  faq=[["Le 3230 est-il gratuit ?","Le service est gratuit : vous payez seulement le prix d'un appel local selon votre opérateur. Avec la plupart des forfaits, l'appel est inclus."],
       ["Quels sont les horaires de la CAF au téléphone ?","Le 3230 répond du lundi au vendredi de 9h à 16h30. Le serveur vocal permet de consulter certaines informations en dehors de ces horaires."],
       ["Quel est le meilleur moment pour appeler la CAF ?","Du mercredi au vendredi, plutôt le jeudi ou le vendredi, en évitant le début du mois et les jours qui suivent les versements."],
       ["Comment envoyer un document à la CAF ?","Depuis Mon Compte sur caf.fr ou l'appli, rubrique « Mes démarches » ou « Mes échanges ». Le fichier doit être en PDF, JPG ou PNG et rester léger."],
       ["Peut-on aller à la CAF sans rendez-vous ?","Certaines agences gardent un accueil libre pour des questions simples, mais la plupart fonctionnent sur rendez-vous. Vérifiez sur la page de votre CAF avant de vous déplacer."]],
  sources=src([("https://www.caf.fr/","caf.fr"),("https://www.service-public.fr/","service-public.fr")]),
  voir=card("../../caf/","Documents CAF","Réduire un PDF pour la CAF")+card("../../modeles/recours-caf/","Recours CAF","Modèle gratuit à remplir")+card("../contacter-france-travail/","Contacter France Travail","3949 et messagerie")+CV))

P.append(dict(slug="contacter-ameli", crumb="Contacter l'Assurance Maladie", card_t="Contacter l'Assurance Maladie", card_s="3646, messagerie ameli",
  title="Contacter l'Assurance Maladie (ameli) : 3646, messagerie et horaires",
  desc="Joindre l'Assurance Maladie : le 3646 (gratuit), les horaires, la messagerie et le chatbot du compte ameli, le numéro depuis l'étranger et l'accueil en CPAM.",
  h1="Contacter l'Assurance Maladie (ameli)",
  lead="Le numéro de l'Assurance Maladie est le <b>3646</b> (service gratuit + prix d'un appel), du lundi au vendredi de 8h30 à 17h. Pour une question écrite, utilisez la messagerie de votre compte ameli.",
  tool_mode="compress", tool_size="2m", tool_label="ameli",
  content=f"""<h2>Les moyens de contacter l'Assurance Maladie</h2>
{table([("Téléphone","<b>3646</b> (gratuit + prix d'un appel)","Lun-ven, 8h30-17h"),("Depuis l'étranger","+33 1 84 90 36 46","Mêmes horaires (heure de Paris)"),("Messagerie","Compte ameli, rubrique « Mes messages »","24h/24, réponse en quelques jours"),("Assistant en ligne","Chatbot du compte ameli","24h/24"),("Accueil","Votre CPAM, souvent sur rendez-vous","Selon la caisse")])}
<h2>Avant d'appeler le 3646</h2>
<p>Gardez votre <b>carte Vitale</b> ou votre numéro de sécurité sociale à portée de main : le conseiller en a besoin pour ouvrir votre dossier. Notez aussi la date et le montant du remboursement ou de l'arrêt de travail qui pose question.</p>
<p>Le lundi et les lendemains de jours fériés sont les plus chargés. En milieu de semaine et en milieu de matinée, l'attente est en général plus courte.</p>
{AD_IN}
<h2>Écrire par la messagerie ameli</h2>
<p>Dans votre compte ameli, « Mes messages » permet d'écrire à votre CPAM et de joindre un justificatif (attestation, facture, relevé). Vos échanges restent archivés, ce qui est utile en cas de litige.</p>
<p>Si un fichier est trop lourd, compressez-le avec l'outil ci-dessus avant de l'envoyer.</p>
<h2>Se rendre en CPAM</h2>
<p>La plupart des accueils fonctionnent sur rendez-vous, que vous demandez depuis votre compte ameli ou au 3646. Le site ameli.fr indique l'adresse et les horaires de votre caisse.</p>
<h2>Contester un refus ou un remboursement</h2>
<p>Pour contester une décision, écrivez à la commission de recours amiable de votre CPAM dans les 2 mois. Notre <a href="../../modeles/recours-cpam/">modèle de recours CPAM</a> est gratuit et se remplit en ligne.</p>
{liens([("../../ameli/","Documents pour ameli"),("../../modeles/recours-cpam/","Modèle de recours CPAM"),("../envoyer-document-france-travail/","Envoyer un document en ligne"),("../../compresser-photo/","Compresser une photo")])}""",
  faq=[["Le 3646 est-il gratuit ?","Oui, le service est gratuit : seul le prix d'un appel est facturé selon votre opérateur, et il est souvent inclus dans les forfaits."],
       ["Quels sont les horaires du 3646 ?","Du lundi au vendredi de 8h30 à 17h."],
       ["Comment joindre ameli depuis l'étranger ?","Composez le +33 1 84 90 36 46, aux mêmes horaires que le 3646 (heure de Paris)."],
       ["Comment écrire à ma CPAM ?","Par la messagerie de votre compte ameli, rubrique « Mes messages ». Vous pouvez y joindre des documents."],
       ["Que préparer avant d'appeler ?","Votre carte Vitale ou votre numéro de sécurité sociale, et les références du remboursement ou du dossier concerné."]],
  sources=src([("https://www.ameli.fr/","ameli.fr"),("https://www.service-public.fr/","service-public.fr")]),
  voir=card("../../modeles/recours-cpam/","Recours CPAM","Modèle gratuit à remplir")+card("../contacter-la-caf/","Contacter la CAF","3230 et messagerie")+card("../../compresser-pdf/","Compresser un PDF","Gratuit, sans envoi")+CV))

P.append(dict(slug="contacter-france-travail", crumb="Contacter France Travail", card_t="Contacter France Travail", card_s="3949, messagerie, rappel",
  title="Contacter France Travail : 3949, messagerie et conseiller (2026)",
  desc="Joindre France Travail (ex Pôle emploi) : le 3949 (gratuit), le 3995 pour les employeurs, la messagerie de l'espace personnel et les numéros qui vous rappellent.",
  h1="Contacter France Travail (ex Pôle emploi)",
  lead="Le numéro de France Travail est le <b>3949</b> (service gratuit + prix d'un appel), du lundi au vendredi. Pour écrire à votre conseiller, passez par « Mes échanges » dans votre espace personnel.",
  tool_mode="compress", tool_size="2m", tool_label="France Travail",
  content=f"""<h2>Les moyens de contacter France Travail</h2>
{table([("Téléphone (candidats)","<b>3949</b> (gratuit + prix d'un appel)","Lun-ven, horaires selon la région"),("Téléphone (employeurs)","3995","Lun-ven"),("Depuis l'étranger","+33 1 77 86 39 49","Lun-ven"),("Messagerie","Espace personnel, « Mes échanges et documents »","24h/24"),("Accueil","Agence France Travail, souvent sur rendez-vous","Selon l'agence")])}
<h2>Reconnaître les appels et SMS de France Travail</h2>
<p>France Travail vous rappelle souvent depuis le <b>09 72 72 39 49</b> et envoie ses SMS depuis le <b>38950</b>. Si un autre numéro vous demande vos identifiants ou vos coordonnées bancaires, raccrochez : France Travail ne les demande jamais par téléphone.</p>
<h2>Écrire à son conseiller</h2>
<p>Dans votre espace sur francetravail.fr ou l'appli, la rubrique « Mes échanges et documents » permet d'écrire à votre conseiller et de joindre un justificatif. Les fichiers doivent être en PDF ou en image et rester légers : voir notre guide <a href="../taille-max-fichier-france-travail/">taille maximum des fichiers France Travail</a>.</p>
{AD_IN}
<h2>Joindre plus vite un conseiller</h2>
<p>Ayez votre <b>identifiant France Travail</b> et votre code postal : le serveur vocal les demande. Évitez le lundi matin et la fin du mois, période d'actualisation. Pour une question sur un paiement, la messagerie laisse une trace écrite et évite d'attendre.</p>
<h2>En cas de désaccord</h2>
<p>Une décision vous semble injuste (radiation, trop-perçu, refus d'allocation) ? Faites d'abord une réclamation écrite à votre agence, puis saisissez le médiateur régional si rien ne bouge. Notre <a href="../../modeles/lettre-reclamation/">modèle de lettre de réclamation</a> vous aide à la rédiger.</p>
{liens([("../../france-travail/","Documents pour France Travail"),("../envoyer-document-france-travail/","Envoyer un document à France Travail"),("../taille-max-fichier-france-travail/","Taille maximum des fichiers France Travail"),("../../modeles/lettre-reclamation/","Modèle de lettre de réclamation")])}""",
  faq=[["Le 3949 est-il gratuit ?","Le service est gratuit, seul le prix d'un appel est facturé selon votre opérateur. Il est souvent inclus dans les forfaits."],
       ["Quel numéro pour les employeurs ?","Les employeurs appellent le 3995."],
       ["Quel numéro utilise France Travail pour me rappeler ?","France Travail rappelle souvent depuis le 09 72 72 39 49 et envoie ses SMS depuis le 38950."],
       ["Comment écrire à mon conseiller France Travail ?","Depuis votre espace personnel, rubrique « Mes échanges et documents », sur le site ou l'appli."],
       ["Comment joindre France Travail depuis l'étranger ?","Composez le +33 1 77 86 39 49, du lundi au vendredi."]],
  sources=src([("https://www.francetravail.fr/","francetravail.fr"),("https://www.service-public.fr/","service-public.fr")]),
  voir=card("../envoyer-document-france-travail/","Envoyer un document","Pas à pas, depuis le téléphone")+card("../../france-travail/","Documents France Travail","Réduire un PDF")+card("../contacter-la-caf/","Contacter la CAF","3230 et messagerie")+CV))

P.append(dict(slug="contacter-les-impots", crumb="Contacter les impôts", card_t="Contacter les impôts", card_s="0 809 401 401, messagerie",
  title="Contacter les impôts : 0 809 401 401, messagerie et rendez-vous",
  desc="Joindre l'administration fiscale : le 0 809 401 401 (gratuit), la messagerie sécurisée de l'espace particulier, le rendez-vous au centre des finances publiques.",
  h1="Contacter les impôts (impots.gouv.fr)",
  lead="Le numéro des impôts pour les particuliers est le <b>0 809 401 401</b> (service gratuit + coût de l'appel), du lundi au vendredi de 8h30 à 19h. Pour une question sur votre dossier, la messagerie sécurisée de votre espace particulier est le canal le plus sûr.",
  tool_mode="compress", tool_size="5m", tool_label="impots.gouv.fr",
  content=f"""<h2>Les moyens de contacter les impôts</h2>
{table([("Téléphone (particuliers)","<b>0 809 401 401</b> (gratuit + coût de l'appel)","Lun-ven, 8h30-19h"),("Téléphone (professionnels)","0 806 807 807","Lun-ven, 8h30-18h"),("Messagerie sécurisée","Espace particulier sur impots.gouv.fr","24h/24"),("Rendez-vous","« Contact et prise de RDV » sur impots.gouv.fr","Selon le centre")])}
<h2>Écrire par la messagerie sécurisée</h2>
<p>Dans votre espace particulier, ouvrez « Messagerie sécurisée » puis « Écrire ». Choisissez le motif le plus proche de votre demande : il oriente le message vers le bon service. Vous pouvez joindre des justificatifs, la réponse arrive dans votre espace.</p>
<p>Si un justificatif dépasse la taille autorisée, réduisez-le avec l'outil ci-dessus. Notre guide <a href="../taille-max-fichier-impots/">taille maximum des fichiers sur impots.gouv.fr</a> détaille les limites.</p>
{AD_IN}
<h2>Prendre rendez-vous</h2>
<p>Depuis impots.gouv.fr, rubrique « Contact et prise de RDV », vous pouvez demander un rendez-vous téléphonique (on vous rappelle) ou au guichet de votre centre des finances publiques. Le rendez-vous téléphonique évite l'attente.</p>
<h2>Appeler au bon moment</h2>
<p>Pendant la campagne de déclaration (avril à juin) et à la réception des avis (été et automne), les lignes saturent. Préparez votre <b>numéro fiscal</b>, présent sur votre avis d'imposition, avant d'appeler.</p>
<h2>Réclamer ou demander un délai</h2>
<p>Pour contester un montant ou demander des délais de paiement, une demande écrite est préférable. Nos modèles gratuits : <a href="../../modeles/reclamation-impots/">réclamation aux impôts</a> et <a href="../../modeles/demande-delai-paiement-impots/">demande de délai de paiement</a>.</p>
{liens([("../../impots/","Documents pour impots.gouv.fr"),("../taille-max-fichier-impots/","Taille maximum des fichiers impots.gouv.fr"),("../../modeles/reclamation-impots/","Modèle de réclamation impôts"),("../../modeles/demande-delai-paiement-impots/","Modèle de demande de délai")])}""",
  faq=[["Le 0 809 401 401 est-il gratuit ?","Le service est gratuit : seul le coût d'un appel est facturé selon votre opérateur."],
       ["Quels sont les horaires des impôts au téléphone ?","Du lundi au vendredi de 8h30 à 19h pour les particuliers. Les professionnels appellent le 0 806 807 807, de 8h30 à 18h."],
       ["Comment écrire aux impôts ?","Par la messagerie sécurisée de votre espace particulier sur impots.gouv.fr, en choisissant le motif qui correspond à votre demande."],
       ["Comment prendre rendez-vous aux impôts ?","Sur impots.gouv.fr, rubrique « Contact et prise de RDV » : rendez-vous téléphonique ou au guichet."],
       ["Que préparer avant d'appeler ?","Votre numéro fiscal, indiqué sur votre avis d'imposition ou dans votre espace particulier."]],
  sources=src([("https://www.impots.gouv.fr/","impots.gouv.fr"),("https://www.service-public.fr/","service-public.fr")]),
  voir=card("../../modeles/reclamation-impots/","Réclamation impôts","Modèle gratuit à remplir")+card("../scanner-avis-imposition-plusieurs-pages/","Scanner un avis d'imposition","Toutes les pages en un PDF")+card("../contacter-la-caf/","Contacter la CAF","3230 et messagerie")+CV))

P.append(dict(slug="contacter-assurance-retraite", crumb="Contacter l'Assurance retraite", card_t="Contacter l'Assurance retraite", card_s="3960, messagerie",
  title="Contacter l'Assurance retraite : 3960, messagerie et rendez-vous",
  desc="Joindre l'Assurance retraite (CNAV, Carsat) : le 3960 (gratuit), les horaires, le numéro depuis l'étranger, la messagerie de l'espace personnel et l'assistance.",
  h1="Contacter l'Assurance retraite (CNAV, Carsat)",
  lead="Le numéro de l'Assurance retraite est le <b>3960</b> (service gratuit + prix d'un appel), du lundi au vendredi de 8h à 17h. Pour une question écrite, utilisez la messagerie de votre espace personnel sur lassuranceretraite.fr.",
  tool_mode="compress", tool_size="4m", tool_label="l'Assurance retraite",
  content=f"""<h2>Les moyens de contacter l'Assurance retraite</h2>
{table([("Téléphone","<b>3960</b> (gratuit + prix d'un appel)","Lun-ven, 8h-17h"),("Depuis l'étranger ou une box","+33 9 71 10 39 60","Mêmes horaires"),("Serveur vocal","3960 avec votre code confidentiel","24h/24"),("Aide à l'espace personnel","09 71 10 20 10","Lun-ven"),("Messagerie","Espace personnel sur lassuranceretraite.fr","24h/24")])}
<h2>Le serveur vocal 24h/24</h2>
<p>Avec votre numéro de sécurité sociale et votre code confidentiel, le 3960 donne à toute heure les dates et montants de vos paiements, et permet de demander une attestation. Pas besoin d'attendre un conseiller pour ça.</p>
{AD_IN}
<h2>Écrire par la messagerie</h2>
<p>Depuis votre espace personnel, la rubrique « Mes échanges » (ou « Poser une question ») permet d'écrire à votre caisse régionale et de joindre des justificatifs. Pour une demande de retraite, c'est aussi là que vous suivez l'avancement de votre dossier.</p>
<p>Si un document est refusé car trop lourd, compressez-le avec l'outil ci-dessus avant de l'envoyer.</p>
<h2>Prendre rendez-vous</h2>
<p>Un conseiller retraite peut vous recevoir en agence ou par téléphone, notamment pour préparer votre départ. Le rendez-vous se demande depuis votre espace personnel ou au 3960.</p>
<h2>Contester une décision</h2>
<p>Pour contester le montant ou un refus, écrivez à la commission de recours amiable de votre Carsat dans les 2 mois. Notre <a href="../../modeles/lettre-reclamation/">modèle de lettre de réclamation</a> peut servir de base.</p>
{liens([("../../assurance-retraite/","Documents pour l'Assurance retraite"),("../../modeles/lettre-reclamation/","Modèle de lettre de réclamation"),("../../modeles/relance-dossier-administration/","Relancer un dossier en attente"),("../../compresser-pdf/","Compresser un PDF")])}""",
  faq=[["Le 3960 est-il gratuit ?","Le service est gratuit, seul le prix d'un appel est facturé selon votre opérateur."],
       ["Quels sont les horaires du 3960 ?","Du lundi au vendredi de 8h à 17h avec un conseiller. Le serveur vocal répond 24h/24 avec votre code confidentiel."],
       ["Comment joindre l'Assurance retraite depuis l'étranger ?","Composez le +33 9 71 10 39 60, aux mêmes horaires que le 3960."],
       ["J'ai un problème avec mon espace personnel, qui appeler ?","L'assistance technique de l'espace personnel répond au 09 71 10 20 10."],
       ["Comment suivre ma demande de retraite ?","Dans votre espace personnel sur lassuranceretraite.fr, où vous pouvez aussi écrire à votre caisse."]],
  sources=src([("https://www.lassuranceretraite.fr/","lassuranceretraite.fr"),("https://www.service-public.fr/","service-public.fr")]),
  voir=card("../../assurance-retraite/","Documents retraite","Réduire un PDF")+card("../../modeles/relance-dossier-administration/","Relancer un dossier","Modèle gratuit")+card("../contacter-ameli/","Contacter l'Assurance Maladie","3646 et messagerie")+CV))

P.append(dict(slug="contacter-ants", crumb="Contacter l'ANTS", card_t="Contacter l'ANTS (France Titres)", card_s="34 00, formulaire",
  title="Contacter l'ANTS (France Titres) : 34 00 et formulaire de contact",
  desc="Joindre l'ANTS, devenue France Titres : le 34 00 (non surtaxé), le numéro pour l'Outre-mer et l'étranger, le formulaire de contact et les points numériques.",
  h1="Contacter l'ANTS (France Titres)",
  lead="Le numéro de France Titres (ex ANTS) est le <b>34 00</b>, un numéro non surtaxé, joignable du lundi au vendredi. Pour suivre une demande de carte grise, de permis ou de titre d'identité, le formulaire de contact de votre espace est souvent plus rapide.",
  tool_mode="compress", tool_size="1m", tool_label="l'ANTS",
  content=f"""<h2>Les moyens de contacter France Titres (ANTS)</h2>
{table([("Téléphone","<b>34 00</b> (non surtaxé)","Lun-ven, en journée"),("Outre-mer et étranger","09 70 83 07 07","Lun-ven"),("Formulaire de contact","Depuis ants.gouv.fr ou votre espace","24h/24, réponse sous 48 h environ"),("Aide sur place","Points numériques des préfectures et France services","Selon le lieu")])}
<p>Les horaires précis du 34 00 changent selon les périodes : ils sont affichés sur ants.gouv.fr. Méfiez-vous des sites qui proposent des numéros payants « ANTS » : le seul numéro officiel est le 34 00.</p>
<h2>Le formulaire de contact</h2>
<p>Depuis ants.gouv.fr, rubrique d'aide, vous pouvez envoyer une demande écrite liée à votre dossier (carte grise, permis, carte d'identité ou passeport). Indiquez le <b>numéro de votre demande</b> : sans lui, la réponse prend plus de temps.</p>
{AD_IN}
<h2>Se faire aider en personne</h2>
<p>Les points numériques des préfectures et les espaces France services aident gratuitement à faire une démarche en ligne : scanner un justificatif, créer son compte, suivre une demande. Pensez à apporter vos documents et vos identifiants.</p>
<h2>Document refusé : les causes fréquentes</h2>
<p>La plupart des blocages viennent d'un fichier trop lourd, d'un mauvais format ou d'une photo floue. Réduisez vos fichiers avec l'outil ci-dessus et consultez notre guide <a href="../taille-max-fichier-ants/">taille maximum des fichiers ANTS</a> avant de recommencer.</p>
{liens([("../../ants/","Documents pour l'ANTS"),("../taille-max-fichier-ants/","Taille maximum des fichiers ANTS"),("../documents-carte-grise/","Documents pour une carte grise"),("../photo-identite-ants/","Photo d'identité pour l'ANTS")])}""",
  faq=[["Le 34 00 est-il payant ?","Non, c'est un numéro non surtaxé : vous payez le prix d'un appel normal, souvent inclus dans votre forfait."],
       ["Quel numéro depuis l'Outre-mer ou l'étranger ?","Composez le 09 70 83 07 07."],
       ["Comment écrire à l'ANTS ?","Par le formulaire de contact du site ants.gouv.fr, en indiquant le numéro de votre demande. La réponse arrive en général sous 48 heures."],
       ["Où se faire aider pour une démarche ANTS ?","Dans un point numérique de préfecture ou un espace France services, gratuitement."],
       ["Faut-il passer par un site qui affiche un numéro ANTS payant ?","Non. Le seul numéro officiel est le 34 00, non surtaxé. Les numéros payants viennent de sites privés."]],
  sources=src([("https://ants.gouv.fr/","ants.gouv.fr"),("https://www.service-public.fr/","service-public.fr")]),
  voir=card("../../ants/","Documents ANTS","Réduire un fichier")+card("../photo-identite-ants/","Photo d'identité ANTS","Les règles à respecter")+card("../contacter-les-impots/","Contacter les impôts","0 809 401 401")+CV))

for p in P:
    p["date"] = DATE
    path = f"/tmp/cg_{p['slug']}.json"
    json.dump(p, open(path, "w"), ensure_ascii=False)
    out = subprocess.run(["python3", D + "/new_guide.py", path], capture_output=True, text=True)
    print(out.stdout.strip(), out.stderr.strip()[-400:])
    f = SITE + "guides/" + p["slug"] + "/index.html"
    s = open(f).read()
    if AD_MX not in s:
        s = s.replace('<div class="promo">', AD_MX + '\n<div class="promo">', 1)
    for slot in ("3685176599", "4144662398", "8218096782"):
        assert s.count(f'data-ad-slot="{slot}"') == 1, (p["slug"], slot, s.count(slot))
    assert "—" not in s and "–" not in s
    open(f, "w").write(s)
