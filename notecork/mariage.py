# 20 déc 2026 (Jeremy) : NoteCork 100 % mariage, le livre d'or numérique du mariage, dans les 6 langues.
# Formule Mariage à 14,99 € une seule fois (remplace le Premium à 4,99 €). Les autres modèles restent dans MODELES
# (liens des guides ?modele=...) mais ne sont plus affichés sur l'accueil.

# (id fr, id autres langues) dans l'ordre d'affichage : les 6 modèles du mariage
ORDRE = [("livredor", "guestbook"), ("photosmariage", "weddingphotos"), ("mariage", "wedding"),
         ("evjf", "hen"), ("fiancailles", "engagement"), ("noces", "anniversary")]
NB = len(ORDRE)

# Guides retirés le 20 déc 2026 (pas sur le mariage) : leurs adresses renvoient vers l'accueil
GUIDES_HORS = {"courses", "padlet", "anniv", "brain", "repas", "voyage", "bebe", "retro", "sortie", "depart"}

ICONES = {"livredor": "💌", "guestbook": "💌", "photosmariage": "📸", "weddingphotos": "📸", "mariage": "📋", "wedding": "📋",
          "evjf": "🥂", "hen": "🥂", "fiancailles": "💍", "engagement": "💍", "noces": "🕊️", "anniversary": "🕊️"}

M = {
 "fr": [("livredor", "Livre d'or du mariage", "Les invités laissent un mot, leurs photos et leurs vidéos", "Notre livre d'or de mariage", ["Petits mots", "Photos", "Souvenirs"], "libre", 1),
        ("photosmariage", "Photos des invités", "Toutes les photos de la journée au même endroit", "Les photos de notre mariage", ["Cérémonie", "Vin d'honneur", "Soirée"], "cols", 3),
        ("mariage", "Préparatifs", "Les tâches à partager avec les témoins et la famille", "Organisation du mariage", ["À faire", "En cours", "Fait"], "cols", 4),
        ("evjf", "EVJF ou EVG", "Photos, défis et souvenirs de la fête", "Notre EVJF", ["Photos", "Défis", "Fous rires"], "libre", 0),
        ("fiancailles", "Fiançailles", "Les félicitations des proches pour votre annonce", "Nos fiançailles", ["Félicitations", "Photos", "Souvenirs"], "libre", 5),
        ("noces", "Anniversaire de mariage", "Un mur de souvenirs pour fêter vos noces", "Nos noces", ["Messages", "Photos d'hier", "Photos d'aujourd'hui"], "libre", 2)],
 "en": [("guestbook", "Wedding guestbook", "Guests leave a note, their photos and videos", "Our wedding guestbook", ["Notes", "Photos", "Memories"], "libre", 1),
        ("weddingphotos", "Guest photos", "Every photo of the day in one place", "Our wedding photos", ["Ceremony", "Reception", "Party"], "cols", 3),
        ("wedding", "Planning", "Tasks to share with the wedding party and family", "Wedding planning", ["To do", "Doing", "Done"], "cols", 4),
        ("hen", "Hen or stag party", "Photos, dares and memories of the party", "Our hen party", ["Photos", "Dares", "Laughs"], "libre", 0),
        ("engagement", "Engagement", "Congratulations from your loved ones", "Our engagement", ["Congratulations", "Photos", "Memories"], "libre", 5),
        ("anniversary", "Wedding anniversary", "A memory board to celebrate your years together", "Our anniversary", ["Messages", "Photos then", "Photos now"], "libre", 2)],
 "es": [("guestbook", "Libro de firmas de la boda", "Los invitados dejan un mensaje, fotos y vídeos", "Nuestro libro de firmas de boda", ["Mensajes", "Fotos", "Recuerdos"], "libre", 1),
        ("weddingphotos", "Fotos de los invitados", "Todas las fotos del día en un solo lugar", "Las fotos de nuestra boda", ["Ceremonia", "Cóctel", "Fiesta"], "cols", 3),
        ("wedding", "Preparativos", "Las tareas para compartir con los testigos y la familia", "Organización de la boda", ["Por hacer", "En curso", "Hecho"], "cols", 4),
        ("hen", "Despedida de soltera o soltero", "Fotos, retos y recuerdos de la fiesta", "Nuestra despedida", ["Fotos", "Retos", "Risas"], "libre", 0),
        ("engagement", "Compromiso", "Las felicitaciones de los tuyos por el anuncio", "Nuestro compromiso", ["Felicidades", "Fotos", "Recuerdos"], "libre", 5),
        ("anniversary", "Aniversario de boda", "Un muro de recuerdos para celebrar vuestros años juntos", "Nuestro aniversario", ["Mensajes", "Fotos de antes", "Fotos de hoy"], "libre", 2)],
 "de": [("guestbook", "Hochzeits-Gästebuch", "Die Gäste hinterlassen Grüße, Fotos und Videos", "Unser Hochzeits-Gästebuch", ["Grüße", "Fotos", "Erinnerungen"], "libre", 1),
        ("weddingphotos", "Fotos der Gäste", "Alle Fotos des Tages an einem Ort", "Die Fotos unserer Hochzeit", ["Trauung", "Sektempfang", "Feier"], "cols", 3),
        ("wedding", "Vorbereitung", "Aufgaben für Trauzeugen und Familie", "Hochzeitsplanung", ["Zu tun", "In Arbeit", "Erledigt"], "cols", 4),
        ("hen", "Junggesellenabschied", "Fotos, Mutproben und Erinnerungen an die Party", "Unser JGA", ["Fotos", "Mutproben", "Lacher"], "libre", 0),
        ("engagement", "Verlobung", "Glückwünsche eurer Liebsten zur Verlobung", "Unsere Verlobung", ["Glückwünsche", "Fotos", "Erinnerungen"], "libre", 5),
        ("anniversary", "Hochzeitstag", "Eine Erinnerungswand für eure gemeinsamen Jahre", "Unser Hochzeitstag", ["Grüße", "Fotos von damals", "Fotos von heute"], "libre", 2)],
 "it": [("guestbook", "Guestbook di nozze", "Gli invitati lasciano un messaggio, foto e video", "Il nostro guestbook di nozze", ["Messaggi", "Foto", "Ricordi"], "libre", 1),
        ("weddingphotos", "Foto degli invitati", "Tutte le foto della giornata in un unico posto", "Le foto del nostro matrimonio", ["Cerimonia", "Aperitivo", "Festa"], "cols", 3),
        ("wedding", "Preparativi", "I compiti da condividere con testimoni e famiglia", "Organizzazione del matrimonio", ["Da fare", "In corso", "Fatto"], "cols", 4),
        ("hen", "Addio al nubilato o celibato", "Foto, sfide e ricordi della festa", "Il nostro addio al nubilato", ["Foto", "Sfide", "Risate"], "libre", 0),
        ("engagement", "Fidanzamento", "Le congratulazioni dei vostri cari per l'annuncio", "Il nostro fidanzamento", ["Congratulazioni", "Foto", "Ricordi"], "libre", 5),
        ("anniversary", "Anniversario di matrimonio", "Una bacheca di ricordi per festeggiare i vostri anni insieme", "Il nostro anniversario", ["Messaggi", "Foto di ieri", "Foto di oggi"], "libre", 2)],
 "pt": [("guestbook", "Livro de mensagens do casamento", "Os convidados deixam um recado, fotos e vídeos", "Nosso livro de mensagens do casamento", ["Recados", "Fotos", "Lembranças"], "libre", 1),
        ("weddingphotos", "Fotos dos convidados", "Todas as fotos do dia em um só lugar", "As fotos do nosso casamento", ["Cerimônia", "Coquetel", "Festa"], "cols", 3),
        ("wedding", "Preparativos", "As tarefas para dividir com os padrinhos e a família", "Organização do casamento", ["A fazer", "Em andamento", "Feito"], "cols", 4),
        ("hen", "Despedida de solteira ou solteiro", "Fotos, desafios e lembranças da festa", "Nossa despedida de solteira", ["Fotos", "Desafios", "Risadas"], "libre", 0),
        ("engagement", "Noivado", "Os parabéns das pessoas queridas pelo anúncio", "Nosso noivado", ["Parabéns", "Fotos", "Lembranças"], "libre", 5),
        ("anniversary", "Bodas", "Um mural de lembranças para celebrar seus anos juntos", "Nossas bodas", ["Recados", "Fotos de antes", "Fotos de hoje"], "libre", 2)],
}

# Liens de paiement Stripe de la formule Mariage (créés le 20 déc 2026, metadata site=notecork)
PAY = {"fr": "https://buy.stripe.com/cNieV63OMa2RcMLaefcjS0e", "en": "https://buy.stripe.com/9B614gbhe2Ap8wv723cjS0f",
       "es": "https://buy.stripe.com/cNibIUclib6V9Az0DFcjS0g", "de": "https://buy.stripe.com/eVqeV69968YN1430DFcjS0h",
       "it": "https://buy.stripe.com/4gM8wIfxu8YN8wvdqrcjS0i", "pt": "https://buy.stripe.com/00wdR2cligrfbIH1HJcjS0j"}

TEXTES = {
 "fr": dict(
  title="Livre d'or de mariage en ligne avec QR code | NoteCork",
  desc="Le livre d'or numérique de votre mariage : vos invités scannent le QR code sur les tables et laissent un mot, leurs photos et leurs vidéos. Gratuit, sans application.",
  sur="Le livre d'or numérique",
  h1="Les mots doux et les photos de vos invités, réunis au même endroit",
  lead="Posez un QR code sur les tables. Vos invités laissent un message, leurs photos et leurs vidéos depuis leur téléphone, sans application ni compte. Vous gardez tout, pour toujours.",
  ex=[("Vous étiez magnifiques. Merci pour cette journée, on a dansé jusqu'au bout de la nuit !", "Camille et Hugo"), ("Que votre vie à deux soit aussi douce que votre première danse.", "Tante Martine"), ("Le discours des témoins restera dans l'histoire. Longue vie aux mariés !", "Les copains du lycée")],
  choisir="Créez votre livre d'or", mes="Mes livres d'or",
  limite="Gratuit : messages et photos illimités. Formule Mariage à 14,99 €, une seule fois : vidéos des invités et livre d'or gardé à vie.",
  how_h="Comment ça marche",
  how=[("Créez votre livre d'or", "En un clic, gratuit et sans compte. Donnez-lui vos prénoms et la date du mariage."),
       ("Posez le QR code sur les tables", "Imprimez la carte QR code pour les tables, le vin d'honneur ou l'accueil. Vous pouvez aussi envoyer le lien par WhatsApp."),
       ("Revivez votre journée", "Le lendemain, découvrez tous les messages, les photos et les vidéos. Diaporama, export PDF ou impression : il est à vous.")],
  pour_h="Pensé pour votre mariage",
  pour=[("Sans application", "Les invités scannent, écrivent et ajoutent leurs photos. Même les grands-parents y arrivent."),
        ("Les absents aussi", "Ceux qui n'ont pas pu venir laissent un mot à distance, avant ou après le jour J."),
        ("Vous gardez la main", "Validez les messages avant affichage, fermez le livre d'or quand vous voulez, exportez tout en PDF."),
        ("Du oui à vos noces", "Fiançailles, préparatifs, EVJF, le grand jour, puis chaque anniversaire de mariage.")],
  faq_h="Questions fréquentes",
  faq=[("C'est gratuit ?", "Oui. Créer le livre d'or, inviter tout le monde et recevoir les messages et les photos est gratuit, sans limite. La formule Mariage (14,99 € une seule fois, sans abonnement) ajoute les vidéos des invités et garde votre livre d'or à vie."),
       ("Les invités doivent-ils installer une application ?", "Non. Ils scannent le QR code ou ouvrent le lien et écrivent directement dans leur navigateur, sans compte."),
       ("Comment imprimer le QR code pour les tables ?", "Dans votre livre d'or, touchez Partager puis QR code : vous obtenez une carte prête à imprimer, à poser sur chaque table."),
       ("Qui peut voir notre livre d'or ?", "Seules les personnes qui ont le lien ou le QR code. Il n'est pas listé publiquement, et vous pouvez valider chaque message avant qu'il apparaisse."),
       ("Peut-on garder le livre d'or en souvenir ?", "Oui. Avec la formule Mariage, il est gardé à vie, et vous pouvez l'exporter en PDF à tout moment pour l'imprimer ou en faire un album.")],
  pr_h="💍 Formule Mariage", pr_1="🎬 Les vidéos des invités dans votre livre d'or", pr_2="♾️ Le livre d'or et tous les souvenirs gardés à vie",
  pr_3="💳 14,99 € une seule fois, sans abonnement", pr_btn="Choisir la formule Mariage", pr_prix="14,99 €",
  pr_merci="Merci ! Votre livre d'or passe en formule Mariage, ça prend quelques secondes.", pr_ok="💍 Mariage"),
 "en": dict(
  title="Wedding guestbook online with QR code | NoteCork",
  desc="The digital guestbook for your wedding: guests scan the QR code on the tables and leave a note, their photos and videos. Free, no app to install.",
  sur="The digital wedding guestbook",
  h1="Every kind word and photo from your guests, gathered in one place",
  lead="Put a QR code on the tables. Guests leave a message, their photos and videos from their phone, with no app and no account. You keep it all, forever.",
  ex=[("You both looked stunning. Thank you for a perfect day, we danced until the very end!", "Emma and Jack"), ("May your life together be as sweet as your first dance.", "Aunt Margaret"), ("That best man speech will go down in history. Cheers to the newlyweds!", "The school crew")],
  choisir="Create your guestbook", mes="My guestbooks",
  limite="Free: unlimited messages and photos. Wedding plan at $14.99, one time: guest videos and your guestbook kept forever.",
  how_h="How it works",
  how=[("Create your guestbook", "One click, free and no account. Add your names and the wedding date."),
       ("Put the QR code on the tables", "Print the QR card for the tables, the reception or the welcome desk. You can also share the link on WhatsApp."),
       ("Relive your day", "The next morning, read every message and see every photo and video. Slideshow, PDF export or print: it's yours.")],
  pour_h="Made for your wedding",
  pour=[("No app needed", "Guests scan, write and add their photos. Even the grandparents can do it."),
        ("Absent guests too", "Those who couldn't make it leave a note from afar, before or after the big day."),
        ("You stay in control", "Approve messages before they appear, close the guestbook whenever you like, export everything as a PDF."),
        ("From yes to anniversaries", "Engagement, planning, hen party, the big day, then every wedding anniversary.")],
  faq_h="FAQ",
  faq=[("Is it free?", "Yes. Creating the guestbook, inviting everyone and receiving messages and photos is free, with no limit. The Wedding plan ($14.99 one time, no subscription) adds guest videos and keeps your guestbook forever."),
       ("Do guests need to install an app?", "No. They scan the QR code or open the link and write straight in their browser, with no account."),
       ("How do I print the QR code for the tables?", "In your guestbook, tap Share then QR code: you get a card ready to print and place on each table."),
       ("Who can see our guestbook?", "Only people who have the link or the QR code. It is not listed publicly, and you can approve each message before it appears."),
       ("Can we keep the guestbook as a keepsake?", "Yes. With the Wedding plan it is kept forever, and you can export it as a PDF at any time to print it or make an album.")],
  pr_h="💍 Wedding plan", pr_1="🎬 Your guests' videos in the guestbook", pr_2="♾️ The guestbook and all its memories kept forever",
  pr_3="💳 $14.99 one time, no subscription", pr_btn="Choose the Wedding plan", pr_prix="$14.99",
  pr_merci="Thank you! Your guestbook is switching to the Wedding plan, it takes a few seconds.", pr_ok="💍 Wedding"),
 "es": dict(
  title="Libro de firmas de boda online con código QR | NoteCork",
  desc="El libro de firmas digital de tu boda: los invitados escanean el código QR de las mesas y dejan un mensaje, sus fotos y vídeos. Gratis, sin app.",
  sur="El libro de firmas digital",
  h1="Las palabras bonitas y las fotos de tus invitados, reunidas en un solo lugar",
  lead="Pon un código QR en las mesas. Los invitados dejan un mensaje, sus fotos y vídeos desde el móvil, sin app ni cuenta. Tú lo guardas todo, para siempre.",
  ex=[("Estabais preciosos. Gracias por este día, ¡bailamos hasta el final!", "Lucía y Pablo"), ("Que vuestra vida juntos sea tan dulce como vuestro primer baile.", "Tía Carmen"), ("El discurso de los padrinos pasará a la historia. ¡Vivan los novios!", "Los del instituto")],
  choisir="Crea tu libro de firmas", mes="Mis libros de firmas",
  limite="Gratis: mensajes y fotos ilimitados. Plan Boda a 14,99 €, un solo pago: vídeos de los invitados y libro de firmas guardado para siempre.",
  how_h="Cómo funciona",
  how=[("Crea tu libro de firmas", "En un clic, gratis y sin cuenta. Ponle vuestros nombres y la fecha de la boda."),
       ("Pon el código QR en las mesas", "Imprime la tarjeta QR para las mesas, el cóctel o la entrada. También puedes enviar el enlace por WhatsApp."),
       ("Revive tu día", "Al día siguiente, descubre todos los mensajes, fotos y vídeos. Presentación, PDF o impresión: es tuyo.")],
  pour_h="Pensado para tu boda",
  pour=[("Sin app", "Los invitados escanean, escriben y añaden sus fotos. Hasta los abuelos lo consiguen."),
        ("También los ausentes", "Quien no pudo venir deja un mensaje a distancia, antes o después del gran día."),
        ("Tú tienes el control", "Valida los mensajes antes de mostrarlos, cierra el libro cuando quieras y expórtalo todo en PDF."),
        ("Del sí a los aniversarios", "Compromiso, preparativos, despedida, el gran día y cada aniversario de boda.")],
  faq_h="Preguntas frecuentes",
  faq=[("¿Es gratis?", "Sí. Crear el libro de firmas, invitar a todos y recibir mensajes y fotos es gratis, sin límite. El plan Boda (14,99 € un solo pago, sin suscripción) añade los vídeos de los invitados y guarda tu libro de firmas para siempre."),
       ("¿Los invitados tienen que instalar una app?", "No. Escanean el código QR o abren el enlace y escriben directamente en el navegador, sin cuenta."),
       ("¿Cómo imprimo el código QR para las mesas?", "En tu libro de firmas, toca Compartir y luego Código QR: obtienes una tarjeta lista para imprimir y poner en cada mesa."),
       ("¿Quién puede ver nuestro libro de firmas?", "Solo quien tenga el enlace o el código QR. No aparece públicamente y puedes validar cada mensaje antes de que se muestre."),
       ("¿Podemos guardarlo de recuerdo?", "Sí. Con el plan Boda se guarda para siempre, y puedes exportarlo en PDF en cualquier momento para imprimirlo o hacer un álbum.")],
  pr_h="💍 Plan Boda", pr_1="🎬 Los vídeos de los invitados en tu libro de firmas", pr_2="♾️ El libro de firmas y todos los recuerdos guardados para siempre",
  pr_3="💳 14,99 € un solo pago, sin suscripción", pr_btn="Elegir el plan Boda", pr_prix="14,99 €",
  pr_merci="¡Gracias! Tu libro de firmas pasa al plan Boda, tarda unos segundos.", pr_ok="💍 Boda"),
 "de": dict(
  title="Digitales Hochzeits-Gästebuch mit QR-Code | NoteCork",
  desc="Das digitale Gästebuch für eure Hochzeit: Die Gäste scannen den QR-Code auf den Tischen und hinterlassen Grüße, Fotos und Videos. Kostenlos, ohne App.",
  sur="Das digitale Gästebuch",
  h1="Die lieben Worte und Fotos eurer Gäste, gesammelt an einem Ort",
  lead="Stellt einen QR-Code auf die Tische. Eure Gäste hinterlassen Grüße, Fotos und Videos vom Handy aus, ohne App und ohne Konto. Ihr behaltet alles, für immer.",
  ex=[("Ihr wart wunderschön. Danke für diesen Tag, wir haben bis zum Schluss getanzt!", "Lena und Felix"), ("Möge euer gemeinsames Leben so schön sein wie euer erster Tanz.", "Tante Gisela"), ("Die Rede der Trauzeugen geht in die Geschichte ein. Hoch lebe das Brautpaar!", "Die Schulclique")],
  choisir="Erstellt euer Gästebuch", mes="Meine Gästebücher",
  limite="Kostenlos: unbegrenzt Grüße und Fotos. Hochzeitspaket für 14,99 €, einmalig: Videos der Gäste und Gästebuch für immer gespeichert.",
  how_h="So funktioniert es",
  how=[("Gästebuch erstellen", "Mit einem Klick, kostenlos und ohne Konto. Tragt eure Namen und das Hochzeitsdatum ein."),
       ("QR-Code auf die Tische", "Druckt die QR-Karte für die Tische, den Sektempfang oder den Eingang. Ihr könnt den Link auch per WhatsApp teilen."),
       ("Den Tag noch einmal erleben", "Am nächsten Morgen entdeckt ihr alle Grüße, Fotos und Videos. Diashow, PDF oder Ausdruck: Es gehört euch.")],
  pour_h="Gemacht für eure Hochzeit",
  pour=[("Ohne App", "Die Gäste scannen, schreiben und laden Fotos hoch. Sogar die Großeltern schaffen das."),
        ("Auch für Abwesende", "Wer nicht kommen konnte, schreibt aus der Ferne, vor oder nach dem großen Tag."),
        ("Ihr behaltet die Kontrolle", "Grüße vor der Anzeige freigeben, das Gästebuch jederzeit schließen und alles als PDF exportieren."),
        ("Vom Ja bis zum Hochzeitstag", "Verlobung, Vorbereitung, Junggesellenabschied, der große Tag und jeder Hochzeitstag danach.")],
  faq_h="Häufige Fragen",
  faq=[("Ist es kostenlos?", "Ja. Das Gästebuch erstellen, alle einladen und Grüße und Fotos erhalten ist kostenlos und unbegrenzt. Das Hochzeitspaket (einmalig 14,99 €, kein Abo) bringt die Videos der Gäste und speichert euer Gästebuch für immer."),
       ("Müssen die Gäste eine App installieren?", "Nein. Sie scannen den QR-Code oder öffnen den Link und schreiben direkt im Browser, ohne Konto."),
       ("Wie drucke ich den QR-Code für die Tische?", "Tippt in eurem Gästebuch auf Teilen und dann auf QR-Code: Ihr erhaltet eine druckfertige Karte für jeden Tisch."),
       ("Wer kann unser Gästebuch sehen?", "Nur wer den Link oder den QR-Code hat. Es ist nicht öffentlich gelistet, und ihr könnt jeden Gruß vor der Anzeige freigeben."),
       ("Können wir das Gästebuch als Andenken behalten?", "Ja. Mit dem Hochzeitspaket wird es für immer gespeichert, und ihr könnt es jederzeit als PDF exportieren, zum Drucken oder für ein Album.")],
  pr_h="💍 Hochzeitspaket", pr_1="🎬 Die Videos eurer Gäste im Gästebuch", pr_2="♾️ Das Gästebuch und alle Erinnerungen für immer gespeichert",
  pr_3="💳 Einmalig 14,99 €, kein Abo", pr_btn="Hochzeitspaket wählen", pr_prix="14,99 €",
  pr_merci="Danke! Euer Gästebuch bekommt das Hochzeitspaket, das dauert ein paar Sekunden.", pr_ok="💍 Hochzeit"),
 "it": dict(
  title="Guestbook di nozze online con codice QR | NoteCork",
  desc="Il guestbook digitale del vostro matrimonio: gli invitati inquadrano il codice QR sui tavoli e lasciano un messaggio, foto e video. Gratis, senza app.",
  sur="Il guestbook digitale",
  h1="Le parole dolci e le foto dei vostri invitati, riunite in un solo posto",
  lead="Mettete un codice QR sui tavoli. Gli invitati lasciano un messaggio, foto e video dal telefono, senza app né account. Voi conservate tutto, per sempre.",
  ex=[("Eravate bellissimi. Grazie per questa giornata, abbiamo ballato fino all'ultimo!", "Giulia e Marco"), ("Che la vostra vita insieme sia dolce come il vostro primo ballo.", "Zia Rosa"), ("Il discorso dei testimoni resterà nella storia. Viva gli sposi!", "Gli amici del liceo")],
  choisir="Create il vostro guestbook", mes="I miei guestbook",
  limite="Gratis: messaggi e foto illimitati. Pacchetto Matrimonio a 14,99 €, una sola volta: video degli invitati e guestbook conservato per sempre.",
  how_h="Come funziona",
  how=[("Create il guestbook", "Con un clic, gratis e senza account. Inserite i vostri nomi e la data delle nozze."),
       ("Mettete il QR sui tavoli", "Stampate la cartolina QR per i tavoli, l'aperitivo o l'ingresso. Potete anche inviare il link su WhatsApp."),
       ("Rivivete la giornata", "Il giorno dopo scoprite tutti i messaggi, le foto e i video. Presentazione, PDF o stampa: è vostro.")],
  pour_h="Pensato per il vostro matrimonio",
  pour=[("Senza app", "Gli invitati inquadrano, scrivono e aggiungono le foto. Ci riescono anche i nonni."),
        ("Anche chi è assente", "Chi non è potuto venire lascia un messaggio a distanza, prima o dopo il grande giorno."),
        ("Avete il controllo", "Approvate i messaggi prima che compaiano, chiudete il guestbook quando volete, esportate tutto in PDF."),
        ("Dal sì agli anniversari", "Fidanzamento, preparativi, addio al nubilato, il grande giorno e ogni anniversario.")],
  faq_h="Domande frequenti",
  faq=[("È gratis?", "Sì. Creare il guestbook, invitare tutti e ricevere messaggi e foto è gratis, senza limiti. Il pacchetto Matrimonio (14,99 € una sola volta, senza abbonamento) aggiunge i video degli invitati e conserva il guestbook per sempre."),
       ("Gli invitati devono installare un'app?", "No. Inquadrano il codice QR o aprono il link e scrivono direttamente nel browser, senza account."),
       ("Come stampo il codice QR per i tavoli?", "Nel vostro guestbook toccate Condividi e poi Codice QR: ottenete una cartolina pronta da stampare per ogni tavolo."),
       ("Chi può vedere il nostro guestbook?", "Solo chi ha il link o il codice QR. Non è elencato pubblicamente e potete approvare ogni messaggio prima che compaia."),
       ("Possiamo conservarlo come ricordo?", "Sì. Con il pacchetto Matrimonio è conservato per sempre e potete esportarlo in PDF in qualsiasi momento per stamparlo o farne un album.")],
  pr_h="💍 Pacchetto Matrimonio", pr_1="🎬 I video degli invitati nel guestbook", pr_2="♾️ Il guestbook e tutti i ricordi conservati per sempre",
  pr_3="💳 14,99 € una sola volta, senza abbonamento", pr_btn="Scegli il pacchetto Matrimonio", pr_prix="14,99 €",
  pr_merci="Grazie! Il vostro guestbook passa al pacchetto Matrimonio, ci vuole qualche secondo.", pr_ok="💍 Matrimonio"),
 "pt": dict(
  title="Livro de mensagens de casamento online com QR code | NoteCork",
  desc="O livro de mensagens digital do seu casamento: os convidados escaneiam o QR code nas mesas e deixam um recado, fotos e vídeos. Grátis, sem app.",
  sur="O livro de mensagens digital",
  h1="As palavras carinhosas e as fotos dos convidados, reunidas em um só lugar",
  lead="Coloque um QR code nas mesas. Os convidados deixam um recado, fotos e vídeos pelo celular, sem app e sem conta. Vocês guardam tudo, para sempre.",
  ex=[("Vocês estavam lindos. Obrigado por esse dia, dançamos até o fim!", "Ana e Rafael"), ("Que a vida a dois seja tão doce quanto a primeira dança.", "Tia Lúcia"), ("O discurso dos padrinhos vai entrar para a história. Vivam os noivos!", "A turma da escola")],
  choisir="Crie seu livro de mensagens", mes="Meus livros de mensagens",
  limite="Grátis: recados e fotos ilimitados. Plano Casamento por R$ 74,90, pagamento único: vídeos dos convidados e livro guardado para sempre.",
  how_h="Como funciona",
  how=[("Crie seu livro de mensagens", "Em um clique, grátis e sem conta. Coloque os nomes do casal e a data do casamento."),
       ("Coloque o QR code nas mesas", "Imprima o cartão com QR code para as mesas, o coquetel ou a entrada. Você também pode enviar o link pelo WhatsApp."),
       ("Reviva o seu dia", "No dia seguinte, descubra todos os recados, fotos e vídeos. Apresentação, PDF ou impressão: é de vocês.")],
  pour_h="Pensado para o seu casamento",
  pour=[("Sem app", "Os convidados escaneiam, escrevem e adicionam fotos. Até os avós conseguem."),
        ("Quem não veio também", "Quem não pôde ir deixa um recado de longe, antes ou depois do grande dia."),
        ("Vocês no controle", "Aprove os recados antes de aparecerem, feche o livro quando quiser e exporte tudo em PDF."),
        ("Do sim às bodas", "Noivado, preparativos, despedida de solteiro, o grande dia e cada aniversário de casamento.")],
  faq_h="Perguntas frequentes",
  faq=[("É grátis?", "Sim. Criar o livro de mensagens, convidar todos e receber recados e fotos é grátis, sem limite. O plano Casamento (R$ 74,90 pagamento único, sem assinatura) adiciona os vídeos dos convidados e guarda o livro para sempre."),
       ("Os convidados precisam instalar um app?", "Não. Eles escaneiam o QR code ou abrem o link e escrevem direto no navegador, sem conta."),
       ("Como imprimo o QR code para as mesas?", "No seu livro de mensagens, toque em Compartilhar e depois em QR code: você recebe um cartão pronto para imprimir e colocar em cada mesa."),
       ("Quem pode ver nosso livro de mensagens?", "Só quem tem o link ou o QR code. Ele não é listado publicamente e você pode aprovar cada recado antes de aparecer."),
       ("Dá para guardar o livro como lembrança?", "Sim. Com o plano Casamento ele fica guardado para sempre, e você pode exportar em PDF a qualquer momento para imprimir ou fazer um álbum.")],
  pr_h="💍 Plano Casamento", pr_1="🎬 Os vídeos dos convidados no livro de mensagens", pr_2="♾️ O livro e todas as lembranças guardados para sempre",
  pr_3="💳 R$ 74,90 pagamento único, sem assinatura", pr_btn="Escolher o plano Casamento", pr_prix="R$ 74,90",
  pr_merci="Obrigado! Seu livro de mensagens está passando para o plano Casamento, leva alguns segundos.", pr_ok="💍 Casamento"),
}


# 20 déc 2026 (Jeremy) : vraies photos libres de droits (licence Pixabay, sans attribution) dans les guides.
# Pour un nouveau guide : ajouter la photo dans assets/photos/ (1200 px + version -640) et ici.
PHOTOS = {
 "invites": ("Des invités applaudissent les mariés à la sortie de la cérémonie", "Guests cheering the newlyweds as they leave the ceremony"),
 "alliances": ("Deux alliances dorées posées côte à côte", "Two gold wedding rings side by side"),
 "anneaux": ("Deux alliances en or entrelacées", "Two interlocked gold wedding rings"),
 "danse": ("Première danse des mariés, les invités prennent des photos autour", "The couple's first dance as guests take photos around them"),
 "tables": ("Table de réception de mariage décorée de roses et de verres", "Wedding reception table decorated with roses and glasses"),
 "couverts": ("Serviette violette pliée dans un verre, table de mariage", "Purple napkin folded in a glass on a wedding table"),
 "toast": ("Verres levés pour trinquer entre amis avant la fête", "Glasses ready for a toast with friends before the party"),
 "maries": ("Une mariée sourit en faisant chut, le marié de dos derrière elle", "A smiling bride makes a shushing gesture, the groom behind her"),
}
# photo d'en-tête puis photo au milieu de l'article, par guide (sinon : invites puis alliances)
PHOTOS_GUIDE = {"livredor": ("invites", "alliances"), "qrcode": ("anneaux", "invites"), "photosmariage": ("danse", "maries"), "messagesmaries": ("tables", "couverts"), "evjf": ("toast", "danse"), "retroplanning": ("tables", "anneaux"), "fiancailles": ("alliances", "toast")}


# 20 déc 2026 : fenêtre « ajouter un mot » plus simple et plus jolie
AJOUT = {'fr': ('Laisser un mot', 'Votre message', 'Un mot doux, un souvenir, un vœu pour les mariés...', 'Votre prénom', '🖼️ Galerie', 'Publier mon mot'), 'en': ('Leave a note', 'Your message', 'A kind word, a memory, a wish for the couple...', 'Your first name', '🖼️ Gallery', 'Post my note'), 'es': ('Dejar un mensaje', 'Tu mensaje', 'Unas palabras bonitas, un recuerdo, un deseo para los novios...', 'Tu nombre', '🖼️ Galería', 'Publicar mi mensaje'), 'de': ('Gruß hinterlassen', 'Deine Nachricht', 'Ein liebes Wort, eine Erinnerung, ein Wunsch für das Brautpaar...', 'Dein Vorname', '🖼️ Galerie', 'Gruß posten'), 'it': ('Lascia un messaggio', 'Il tuo messaggio', 'Una parola dolce, un ricordo, un augurio per gli sposi...', 'Il tuo nome', '🖼️ Galleria', 'Pubblica il messaggio'), 'pt': ('Deixar um recado', 'Seu recado', 'Uma palavra carinhosa, uma lembrança, um desejo para os noivos...', 'Seu nome', '🖼️ Galeria', 'Publicar meu recado')}


# 20 déc 2026 : fenêtre de partage plus jolie
PARTAGE = {'fr': ("Partager le livre d'or", 'Envoyez ce lien à vos invités : ils pourront laisser un mot et leurs photos, sans application ni compte.'), 'en': ('Share the guestbook', 'Send this link to your guests: they can leave a note and their photos, with no app and no account.'), 'es': ('Compartir el libro de firmas', 'Envía este enlace a tus invitados: podrán dejar un mensaje y sus fotos, sin app ni cuenta.'), 'de': ('Gästebuch teilen', 'Schickt diesen Link an eure Gäste: Sie können Grüße und Fotos hinterlassen, ohne App und ohne Konto.'), 'it': ('Condividi il guestbook', 'Invia questo link agli invitati: potranno lasciare un messaggio e le loro foto, senza app né account.'), 'pt': ('Compartilhar o livro de mensagens', 'Envie este link aos convidados: eles podem deixar um recado e fotos, sem app e sem conta.')}


def appliquer(T, MODELES, ICO):
    ICO.update(ICONES)
    for k in MODELES:
        neuf = {m[0]: m for m in M[k]}
        cle = 0 if k == "fr" else 1
        ids = [p[cle] for p in ORDRE]
        reste = [m for m in MODELES[k] if m[0] not in neuf]
        MODELES[k] = [neuf[i] for i in ids] + reste
        T[k].update(TEXTES[k])
        T[k]["pay"] = PAY[k]
        a, b, c, d, e, f = AJOUT[k]
        T[k].update(sh_h=PARTAGE[k][0], sh_p=PARTAGE[k][1])
        T[k]["add"] = {"fr": "+ Laisser un mot", "en": "+ Leave a note", "es": "+ Dejar un mensaje", "de": "+ Gruß hinterlassen", "it": "+ Lascia un messaggio", "pt": "+ Deixar um recado"}[k]
        T[k].update(add_h=a, txt_l=b, txt_ph=c, image=e, poser=f)  # d (prénom) : on garde « facultatif »


# 20 déc 2026 (Jeremy, 13h36-13h38) : gratuit = 50 messages visibles (les suivants sont gardés mais cachés), petite pub
# en bas du mur, livre d'or gardé à vie. Formule Mariage = messages illimités, vidéos des invités, sans pub.
LIMITE = 50
OFFRE = {
 "fr": dict(limite="Gratuit : 50 messages avec photos, livre d'or gardé à vie. Formule Mariage à 14,99 €, une seule fois : messages illimités, vidéos des invités et sans pub.",
            pr_1="♾️ Messages illimités (50 en gratuit)", pr_2="🎬 Les vidéos des invités, et plus aucune pub",
            faq0="Oui. Créer le livre d'or, partager le QR code et recevoir 50 messages avec photos est gratuit, et le livre d'or est gardé à vie. La formule Mariage (14,99 € une seule fois, sans abonnement) débloque les messages illimités et les vidéos des invités, et retire la pub.",
            faq4="Oui, il est gardé à vie, même en gratuit, et vous pouvez l'exporter en PDF à tout moment pour l'imprimer ou en faire un album.",
            lim_bar="%s messages vous attendent", lim_btn="Tout débloquer", lim_ok="Merci ! Votre message est bien enregistré, les mariés vont le découvrir.",
            pub_txt="💍 Créez votre liste de mariage sur Amazon", pub_url="https://www.amazon.fr/wedding?tag=malistemariage-21", pub_x="Retirer la pub"),
 "en": dict(limite="Free: 50 messages with photos, guestbook kept forever. Wedding plan at $14.99, one time: unlimited messages, guest videos and no ads.",
            pr_1="♾️ Unlimited messages (50 on the free plan)", pr_2="🎬 Your guests' videos, and no more ads",
            faq0="Yes. Creating the guestbook, sharing the QR code and receiving 50 messages with photos is free, and the guestbook is kept forever. The Wedding plan ($14.99 one time, no subscription) unlocks unlimited messages and guest videos, and removes the ads.",
            faq4="Yes, it is kept forever, even on the free plan, and you can export it as a PDF at any time to print it or make an album.",
            lim_bar="%s messages are waiting for you", lim_btn="Unlock them all", lim_ok="Thank you! Your message is saved, the couple will see it soon.",
            pub_txt="💍 NoteCork Wedding plan: unlimited messages, guest videos, no ads", pub_url="", pub_x="Remove ads"),
 "es": dict(limite="Gratis: 50 mensajes con fotos, libro de firmas guardado para siempre. Plan Boda a 14,99 €, un solo pago: mensajes ilimitados, vídeos de los invitados y sin anuncios.",
            pr_1="♾️ Mensajes ilimitados (50 en gratis)", pr_2="🎬 Los vídeos de los invitados, y sin anuncios",
            faq0="Sí. Crear el libro de firmas, compartir el código QR y recibir 50 mensajes con fotos es gratis, y el libro se guarda para siempre. El plan Boda (14,99 € un solo pago, sin suscripción) desbloquea mensajes ilimitados y vídeos de los invitados, y quita los anuncios.",
            faq4="Sí, se guarda para siempre, incluso en gratis, y puedes exportarlo en PDF en cualquier momento para imprimirlo o hacer un álbum.",
            lim_bar="%s mensajes te esperan", lim_btn="Desbloquearlos todos", lim_ok="¡Gracias! Tu mensaje está guardado, los novios lo verán pronto.",
            pub_txt="💍 Plan Boda NoteCork: mensajes ilimitados, vídeos de los invitados, sin anuncios", pub_url="", pub_x="Quitar anuncios"),
 "de": dict(limite="Kostenlos: 50 Grüße mit Fotos, Gästebuch für immer gespeichert. Hochzeitspaket für 14,99 €, einmalig: unbegrenzt Grüße, Videos der Gäste und keine Werbung.",
            pr_1="♾️ Unbegrenzt Grüße (50 kostenlos)", pr_2="🎬 Die Videos der Gäste, und keine Werbung mehr",
            faq0="Ja. Das Gästebuch erstellen, den QR-Code teilen und 50 Grüße mit Fotos erhalten ist kostenlos, und das Gästebuch bleibt für immer gespeichert. Das Hochzeitspaket (einmalig 14,99 €, kein Abo) schaltet unbegrenzt Grüße und die Videos der Gäste frei und entfernt die Werbung.",
            faq4="Ja, es bleibt für immer gespeichert, auch kostenlos, und ihr könnt es jederzeit als PDF exportieren, zum Drucken oder für ein Album.",
            lim_bar="%s Grüße warten auf euch", lim_btn="Alle freischalten", lim_ok="Danke! Dein Gruß ist gespeichert, das Brautpaar sieht ihn bald.",
            pub_txt="💍 NoteCork Hochzeitspaket: unbegrenzt Grüße, Videos der Gäste, keine Werbung", pub_url="", pub_x="Werbung entfernen"),
 "it": dict(limite="Gratis: 50 messaggi con foto, guestbook conservato per sempre. Pacchetto Matrimonio a 14,99 €, una sola volta: messaggi illimitati, video degli invitati e niente pubblicità.",
            pr_1="♾️ Messaggi illimitati (50 gratis)", pr_2="🎬 I video degli invitati, e niente più pubblicità",
            faq0="Sì. Creare il guestbook, condividere il codice QR e ricevere 50 messaggi con foto è gratis, e il guestbook è conservato per sempre. Il pacchetto Matrimonio (14,99 € una sola volta, senza abbonamento) sblocca messaggi illimitati e video degli invitati e toglie la pubblicità.",
            faq4="Sì, è conservato per sempre, anche gratis, e potete esportarlo in PDF in qualsiasi momento per stamparlo o farne un album.",
            lim_bar="%s messaggi vi aspettano", lim_btn="Sbloccali tutti", lim_ok="Grazie! Il tuo messaggio è salvato, gli sposi lo vedranno presto.",
            pub_txt="💍 Pacchetto Matrimonio NoteCork: messaggi illimitati, video degli invitati, niente pubblicità", pub_url="", pub_x="Togli la pubblicità"),
 "pt": dict(limite="Grátis: 50 recados com fotos, livro guardado para sempre. Plano Casamento por R$ 74,90, pagamento único: recados ilimitados, vídeos dos convidados e sem anúncios.",
            pr_1="♾️ Recados ilimitados (50 no grátis)", pr_2="🎬 Os vídeos dos convidados, e sem anúncios",
            faq0="Sim. Criar o livro de mensagens, compartilhar o QR code e receber 50 recados com fotos é grátis, e o livro fica guardado para sempre. O plano Casamento (R$ 74,90 pagamento único, sem assinatura) libera recados ilimitados e vídeos dos convidados e tira os anúncios.",
            faq4="Sim, ele fica guardado para sempre, mesmo no grátis, e você pode exportar em PDF a qualquer momento para imprimir ou fazer um álbum.",
            lim_bar="%s recados esperam por vocês", lim_btn="Liberar todos", lim_ok="Obrigado! Seu recado está salvo, os noivos vão vê-lo em breve.",
            pub_txt="💍 Plano Casamento NoteCork: recados ilimitados, vídeos dos convidados, sem anúncios", pub_url="", pub_x="Tirar anúncios"),
}

# Prix de lancement (Jeremy, 20 déc 2026) : 4,99 € jusqu'au 30 avril 2027 inclus, puis 14,99 €.
# Le site est reconstruit tous les jours (article de 19h31) : il repasse tout seul à 14,99 € le 1er mai.
import datetime as _dt
FIN_LANCEMENT = _dt.date(2027, 4, 30)
PRIX = {"fr": "14,99 €", "en": "$14.99", "es": "14,99 €", "de": "14,99 €", "it": "14,99 €", "pt": "R$ 74,90"}
PROMO = {"fr": ("4,99 €", "4,99 € au lieu de 14,99 € jusqu'au 30 avril"), "en": ("$4.99", "$4.99 instead of $14.99 until April 30"),
         "es": ("4,99 €", "4,99 € en lugar de 14,99 € hasta el 30 de abril"), "de": ("4,99 €", "4,99 € statt 14,99 € bis 30. April"),
         "it": ("4,99 €", "4,99 € invece di 14,99 € fino al 30 aprile"), "pt": ("R$ 24,90", "R$ 24,90 em vez de R$ 74,90 até 30 de abril")}
PAY_LANCEMENT = {"fr": "https://buy.stripe.com/7sY00cgBycaZbIH9abcjS0k", "en": "https://buy.stripe.com/eVq8wI8527UJ2873PRcjS0l",
                 "es": "https://buy.stripe.com/6oU6oA852grf5kj1HJcjS0m", "de": "https://buy.stripe.com/00w7sEcli0shbIH867cjS0n",
                 "it": "https://buy.stripe.com/cNi3coada3Et9AzbijcjS0o", "pt": "https://buy.stripe.com/3cI9AMetqfnb7sr5XZcjS0p"}


def offre(T):
    lance = _dt.date.today() <= FIN_LANCEMENT
    for k in T:
        o = OFFRE[k]; t = T[k]
        t.update(limite=o["limite"], pr_1=o["pr_1"], pr_2=o["pr_2"], lim_bar=o["lim_bar"], lim_btn=o["lim_btn"], lim_ok=o["lim_ok"],
                 pub_txt=o["pub_txt"], pub_url=o["pub_url"], pub_x=o["pub_x"], limite_n=LIMITE)
        t["faq"] = [(t["faq"][0][0], o["faq0"])] + t["faq"][1:4] + [(t["faq"][4][0], o["faq4"])]
        if lance:
            court, long_ = PROMO[k]
            t["limite"] = t["limite"].replace(PRIX[k], long_)
            t["faq"] = [(q, r.replace(PRIX[k], long_)) for q, r in t["faq"]]
            t["pr_3"] = t["pr_3"].replace(PRIX[k], long_)
            t["pr_prix"] = court
            t["pay"] = PAY_LANCEMENT[k]
