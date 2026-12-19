# 19 déc 2026 (Jeremy) : NoteCork recentré sur le « mur de souvenirs » (mariage, anniversaire, naissance, départ, hommage...).
# Nouveaux modèles pour tous les types de souvenirs, ordre des modèles et textes de l'accueil dans les 6 langues.
# Les autres usages (courses, repas, brainstorming...) restent, plus bas.

# (id fr, id autres langues) dans l'ordre d'affichage : les souvenirs d'abord
ORDRE = [("livredor", "guestbook"), ("anniv", "birthday"), ("bebe", "baby"), ("depart", "farewell"), ("hommage", "tribute"),
         ("bapteme", "christening"), ("evjf", "hen"), ("maitresse", "teacher"), ("souvenirs", "memories"), ("vacances", "holiday"),
         ("mariage", "wedding"), ("courses", "shopping"), ("repas", "meals"), ("cadeaux", "gifts"), ("brain", "brain"),
         ("reunion", "retro"), ("sortie", "trip"), ("vide", "blank")]

ICONES = {"livredor": "📖", "guestbook": "📖", "depart": "👋", "farewell": "👋", "hommage": "🕯️", "tribute": "🕯️",
          "bapteme": "🕊️", "christening": "🕊️", "evjf": "🥂", "hen": "🥂", "maitresse": "🍎", "teacher": "🍎"}

N = {
 "fr": [("livredor", "Livre d'or de mariage", "Les invités laissent un mot, leurs photos et leurs vidéos", "Notre livre d'or de mariage", ["Petits mots", "Photos", "Souvenirs"], "libre", 1),
        ("depart", "Départ ou retraite", "Un mot de chacun pour un collègue qui s'en va", "Bonne continuation !", ["Petits mots", "Photos", "Bons moments"], "libre", 3),
        ("hommage", "En souvenir d'un proche", "Messages, photos et anecdotes pour lui rendre hommage", "En sa mémoire", ["Messages", "Photos", "Anecdotes"], "libre", 5),
        ("bapteme", "Baptême ou communion", "Vœux et photos de la famille pour l'enfant", "Souvenirs du baptême", ["Vœux", "Photos", "Souvenirs"], "libre", 4),
        ("evjf", "EVJF ou EVG", "Photos, défis et souvenirs de la fête", "Notre EVJF", ["Photos", "Défis", "Fous rires"], "libre", 0),
        ("maitresse", "Merci la maîtresse", "Les mots des enfants pour la fin d'année", "Merci pour cette année !", ["Petits mots", "Dessins", "Photos de classe"], "libre", 2)],
 "en": [("guestbook", "Wedding guestbook", "Guests leave a note, their photos and videos", "Our wedding guestbook", ["Notes", "Photos", "Memories"], "libre", 1),
        ("farewell", "Farewell or retirement", "A note from everyone for a colleague who is leaving", "Good luck and farewell!", ["Notes", "Photos", "Good times"], "libre", 3),
        ("tribute", "In memory of a loved one", "Messages, photos and stories to honour them", "In loving memory", ["Messages", "Photos", "Stories"], "libre", 5),
        ("christening", "Christening or communion", "Wishes and family photos for the child", "Christening memories", ["Wishes", "Photos", "Memories"], "libre", 4),
        ("hen", "Hen or stag party", "Photos, dares and memories of the party", "Our hen party", ["Photos", "Dares", "Laughs"], "libre", 0),
        ("teacher", "Thank you, teacher", "Notes from the kids for the end of the year", "Thank you for this year!", ["Notes", "Drawings", "Class photos"], "libre", 2)],
 "es": [("guestbook", "Libro de firmas de boda", "Los invitados dejan un mensaje, fotos y vídeos", "Nuestro libro de firmas de boda", ["Mensajes", "Fotos", "Recuerdos"], "libre", 1),
        ("farewell", "Despedida o jubilación", "Un mensaje de cada uno para un compañero que se va", "¡Mucha suerte!", ["Mensajes", "Fotos", "Buenos momentos"], "libre", 3),
        ("tribute", "En memoria de un ser querido", "Mensajes, fotos y anécdotas para rendirle homenaje", "En su memoria", ["Mensajes", "Fotos", "Anécdotas"], "libre", 5),
        ("christening", "Bautizo o comunión", "Deseos y fotos de la familia para el niño", "Recuerdos del bautizo", ["Deseos", "Fotos", "Recuerdos"], "libre", 4),
        ("hen", "Despedida de soltera o soltero", "Fotos, retos y recuerdos de la fiesta", "Nuestra despedida", ["Fotos", "Retos", "Risas"], "libre", 0),
        ("teacher", "Gracias, profe", "Los mensajes de los niños para fin de curso", "¡Gracias por este curso!", ["Mensajes", "Dibujos", "Fotos de clase"], "libre", 2)],
 "de": [("guestbook", "Hochzeits-Gästebuch", "Die Gäste hinterlassen Grüße, Fotos und Videos", "Unser Hochzeits-Gästebuch", ["Grüße", "Fotos", "Erinnerungen"], "libre", 1),
        ("farewell", "Abschied oder Ruhestand", "Ein Gruß von allen für einen Kollegen, der geht", "Alles Gute!", ["Grüße", "Fotos", "Schöne Momente"], "libre", 3),
        ("tribute", "In Erinnerung an einen geliebten Menschen", "Nachrichten, Fotos und Anekdoten zum Gedenken", "In liebevoller Erinnerung", ["Nachrichten", "Fotos", "Anekdoten"], "libre", 5),
        ("christening", "Taufe oder Kommunion", "Wünsche und Familienfotos für das Kind", "Erinnerungen an die Taufe", ["Wünsche", "Fotos", "Erinnerungen"], "libre", 4),
        ("hen", "Junggesellenabschied", "Fotos, Mutproben und Erinnerungen an die Party", "Unser JGA", ["Fotos", "Mutproben", "Lacher"], "libre", 0),
        ("teacher", "Danke an die Lehrerin", "Die Grüße der Kinder zum Schuljahresende", "Danke für dieses Jahr!", ["Grüße", "Zeichnungen", "Klassenfotos"], "libre", 2)],
 "it": [("guestbook", "Guestbook di nozze", "Gli invitati lasciano un messaggio, foto e video", "Il nostro guestbook di nozze", ["Messaggi", "Foto", "Ricordi"], "libre", 1),
        ("farewell", "Saluto o pensione", "Un messaggio da tutti per un collega che parte", "In bocca al lupo!", ["Messaggi", "Foto", "Bei momenti"], "libre", 3),
        ("tribute", "In ricordo di una persona cara", "Messaggi, foto e aneddoti per ricordarla", "In ricordo", ["Messaggi", "Foto", "Aneddoti"], "libre", 5),
        ("christening", "Battesimo o comunione", "Auguri e foto della famiglia per il bambino", "Ricordi del battesimo", ["Auguri", "Foto", "Ricordi"], "libre", 4),
        ("hen", "Addio al nubilato o celibato", "Foto, sfide e ricordi della festa", "Il nostro addio al nubilato", ["Foto", "Sfide", "Risate"], "libre", 0),
        ("teacher", "Grazie, maestra", "I messaggi dei bambini per fine anno", "Grazie per quest'anno!", ["Messaggi", "Disegni", "Foto di classe"], "libre", 2)],
 "pt": [("guestbook", "Livro de mensagens do casamento", "Os convidados deixam um recado, fotos e vídeos", "Nosso livro de mensagens do casamento", ["Recados", "Fotos", "Lembranças"], "libre", 1),
        ("farewell", "Despedida ou aposentadoria", "Um recado de cada um para um colega que vai embora", "Boa sorte!", ["Recados", "Fotos", "Bons momentos"], "libre", 3),
        ("tribute", "Em memória de alguém querido", "Mensagens, fotos e histórias para homenageá-lo", "Em sua memória", ["Mensagens", "Fotos", "Histórias"], "libre", 5),
        ("christening", "Batizado ou comunhão", "Votos e fotos da família para a criança", "Lembranças do batizado", ["Votos", "Fotos", "Lembranças"], "libre", 4),
        ("hen", "Despedida de solteira ou solteiro", "Fotos, desafios e lembranças da festa", "Nossa despedida de solteira", ["Fotos", "Desafios", "Risadas"], "libre", 0),
        ("teacher", "Obrigado, professora", "Os recados das crianças para o fim do ano", "Obrigado por este ano!", ["Recados", "Desenhos", "Fotos da turma"], "libre", 2)],
}

TEXTES = {
 "fr": dict(
  title="NoteCork : mur de souvenirs et livre d'or en ligne, gratuit",
  desc="Créez un mur de souvenirs en 1 clic, gratuit et sans compte : livre d'or de mariage, anniversaire, naissance, départ, hommage. Partagez le lien ou le QR code, chacun laisse un mot et ses photos.",
  h1="Le mur de souvenirs de vos grands moments",
  lead="Mariage, anniversaire, naissance, départ, hommage : partagez un lien ou un QR code, et chacun laisse un petit mot et ses photos. Gratuit, sans compte, et vous revenez le voir quand vous voulez.",
  choisir="Choisissez votre moment",
  how=[("Choisissez un moment", "Livre d'or de mariage, anniversaire, naissance, départ d'un collègue, hommage, baptême, EVJF, ou simplement un mur pour vous organiser."),
       ("Partagez le lien ou le QR code", "Par WhatsApp, SMS, e-mail, ou un QR code imprimé sur les tables. Personne n'a besoin de compte."),
       ("Chacun dépose son souvenir", "Petits mots, photos, liens YouTube, réactions et commentaires. Le mur se remplit en direct, et vous y revenez quand vous voulez.")],
  pour_h="Un mur pour chaque souvenir",
  pour=[("Mariage", "Un livre d'or en ligne : les invités flashent le QR code sur les tables et laissent un mot et leurs photos."),
        ("Anniversaire et naissance", "Un mur de messages à offrir, rempli par la famille et les amis, même de loin."),
        ("Départ, retraite, hommage", "Une carte collective pour un collègue, ou un mur pour se souvenir ensemble d'un proche."),
        ("Et au quotidien", "Liste de courses partagée, repas de la semaine, idées cadeaux, brainstorming : tout reste possible.")]),
 "en": dict(
  title="NoteCork: free online memory board and guestbook",
  desc="Create a memory board in one click, free and with no account: wedding guestbook, birthday, new baby, farewell, tribute. Share the link or QR code and everyone leaves a note and their photos.",
  h1="The memory board for your big moments",
  lead="Wedding, birthday, new baby, farewell, tribute: share a link or a QR code and everyone leaves a note and their photos. Free, no account, and you can come back to it whenever you like.",
  choisir="Pick your moment",
  how=[("Pick a moment", "Wedding guestbook, birthday, new baby, farewell, tribute, christening, hen party, or just a board to get organised."),
       ("Share the link or QR code", "By WhatsApp, text, email, or a QR code printed on the tables. Nobody needs an account."),
       ("Everyone adds a memory", "Notes, photos, YouTube links, reactions and comments. The board fills up live, and you can come back whenever you like.")],
  pour_h="A board for every memory",
  pour=[("Weddings", "An online guestbook: guests scan the QR code on the tables and leave a note and their photos."),
        ("Birthdays and new babies", "A board of messages to give, filled by family and friends, even from far away."),
        ("Farewells, retirements, tributes", "A group card for a colleague, or a board to remember a loved one together."),
        ("And every day", "Shared shopping list, weekly meals, gift ideas, brainstorming: all still possible.")]),
 "es": dict(
  title="NoteCork: muro de recuerdos y libro de firmas online, gratis",
  desc="Crea un muro de recuerdos en un clic, gratis y sin cuenta: libro de firmas de boda, cumpleaños, nacimiento, despedida, homenaje. Comparte el enlace o el código QR y cada uno deja un mensaje y sus fotos.",
  h1="El muro de recuerdos de tus grandes momentos",
  lead="Boda, cumpleaños, nacimiento, despedida, homenaje: comparte un enlace o un código QR y cada uno deja un mensaje y sus fotos. Gratis, sin cuenta, y vuelves a verlo cuando quieras.",
  choisir="Elige tu momento",
  how=[("Elige un momento", "Libro de firmas de boda, cumpleaños, nacimiento, despedida de un compañero, homenaje, bautizo, despedida de soltera, o simplemente un muro para organizarte."),
       ("Comparte el enlace o el código QR", "Por WhatsApp, SMS, correo, o un código QR impreso en las mesas. Nadie necesita cuenta."),
       ("Cada uno deja su recuerdo", "Mensajes, fotos, enlaces de YouTube, reacciones y comentarios. El muro se llena en directo y vuelves cuando quieras.")],
  pour_h="Un muro para cada recuerdo",
  pour=[("Bodas", "Un libro de firmas online: los invitados escanean el código QR de las mesas y dejan un mensaje y sus fotos."),
        ("Cumpleaños y nacimientos", "Un muro de mensajes para regalar, lleno de la familia y los amigos, incluso a distancia."),
        ("Despedidas, jubilaciones, homenajes", "Una tarjeta colectiva para un compañero, o un muro para recordar juntos a un ser querido."),
        ("Y en el día a día", "Lista de la compra compartida, comidas de la semana, ideas de regalos, lluvia de ideas: todo sigue siendo posible.")]),
 "de": dict(
  title="NoteCork: kostenlose Online-Erinnerungswand und Gästebuch",
  desc="Erstelle mit einem Klick eine Erinnerungswand, kostenlos und ohne Konto: Hochzeits-Gästebuch, Geburtstag, Geburt, Abschied, Gedenken. Teile den Link oder QR-Code, und alle hinterlassen Grüße und Fotos.",
  h1="Die Erinnerungswand für eure großen Momente",
  lead="Hochzeit, Geburtstag, Geburt, Abschied, Gedenken: Teile einen Link oder QR-Code, und alle hinterlassen Grüße und Fotos. Kostenlos, ohne Konto, und du kannst jederzeit wieder vorbeischauen.",
  choisir="Wähle deinen Moment",
  how=[("Moment wählen", "Hochzeits-Gästebuch, Geburtstag, Geburt, Abschied eines Kollegen, Gedenken, Taufe, Junggesellenabschied oder einfach eine Pinnwand zum Organisieren."),
       ("Link oder QR-Code teilen", "Per WhatsApp, SMS, E-Mail oder als QR-Code auf den Tischen. Niemand braucht ein Konto."),
       ("Alle hinterlassen eine Erinnerung", "Grüße, Fotos, YouTube-Links, Reaktionen und Kommentare. Die Wand füllt sich live, und du kannst jederzeit zurückkommen.")],
  pour_h="Eine Wand für jede Erinnerung",
  pour=[("Hochzeit", "Ein Online-Gästebuch: Die Gäste scannen den QR-Code auf den Tischen und hinterlassen Grüße und Fotos."),
        ("Geburtstag und Geburt", "Eine Wand voller Grüße zum Verschenken, gefüllt von Familie und Freunden, auch aus der Ferne."),
        ("Abschied, Ruhestand, Gedenken", "Eine Gemeinschaftskarte für einen Kollegen oder eine Wand, um gemeinsam an einen geliebten Menschen zu denken."),
        ("Und im Alltag", "Gemeinsame Einkaufsliste, Essensplan, Geschenkideen, Brainstorming: Alles bleibt möglich.")]),
 "it": dict(
  title="NoteCork: bacheca dei ricordi e guestbook online, gratis",
  desc="Crea una bacheca dei ricordi in un clic, gratis e senza account: guestbook di nozze, compleanno, nascita, saluto, omaggio. Condividi il link o il codice QR e ognuno lascia un messaggio e le sue foto.",
  h1="La bacheca dei ricordi dei vostri grandi momenti",
  lead="Matrimonio, compleanno, nascita, saluto, omaggio: condividi un link o un codice QR e ognuno lascia un messaggio e le sue foto. Gratis, senza account, e torni a guardarla quando vuoi.",
  choisir="Scegli il tuo momento",
  how=[("Scegli un momento", "Guestbook di nozze, compleanno, nascita, saluto a un collega, omaggio, battesimo, addio al nubilato, o semplicemente una bacheca per organizzarti."),
       ("Condividi il link o il codice QR", "Via WhatsApp, SMS, email, o un codice QR stampato sui tavoli. Nessuno ha bisogno di un account."),
       ("Ognuno lascia il suo ricordo", "Messaggi, foto, link YouTube, reazioni e commenti. La bacheca si riempie in diretta e ci torni quando vuoi.")],
  pour_h="Una bacheca per ogni ricordo",
  pour=[("Matrimonio", "Un guestbook online: gli invitati inquadrano il codice QR sui tavoli e lasciano un messaggio e le loro foto."),
        ("Compleanno e nascita", "Una bacheca di messaggi da regalare, riempita da famiglia e amici, anche da lontano."),
        ("Saluti, pensione, omaggi", "Un biglietto collettivo per un collega, o una bacheca per ricordare insieme una persona cara."),
        ("E nella vita di tutti i giorni", "Lista della spesa condivisa, pasti della settimana, idee regalo, brainstorming: tutto resta possibile.")]),
 "pt": dict(
  title="NoteCork: mural de lembranças e livro de mensagens online, grátis",
  desc="Crie um mural de lembranças em um clique, grátis e sem conta: livro de mensagens de casamento, aniversário, nascimento, despedida, homenagem. Compartilhe o link ou o QR code e cada um deixa um recado e suas fotos.",
  h1="O mural de lembranças dos seus grandes momentos",
  lead="Casamento, aniversário, nascimento, despedida, homenagem: compartilhe um link ou um QR code e cada um deixa um recado e suas fotos. Grátis, sem conta, e você volta para ver quando quiser.",
  choisir="Escolha o seu momento",
  how=[("Escolha um momento", "Livro de mensagens de casamento, aniversário, nascimento, despedida de um colega, homenagem, batizado, despedida de solteira, ou só um mural para se organizar."),
       ("Compartilhe o link ou o QR code", "Por WhatsApp, SMS, e-mail, ou um QR code impresso nas mesas. Ninguém precisa de conta."),
       ("Cada um deixa sua lembrança", "Recados, fotos, links do YouTube, reações e comentários. O mural se enche ao vivo e você volta quando quiser.")],
  pour_h="Um mural para cada lembrança",
  pour=[("Casamento", "Um livro de mensagens online: os convidados escaneiam o QR code nas mesas e deixam um recado e suas fotos."),
        ("Aniversário e nascimento", "Um mural de mensagens para presentear, preenchido pela família e pelos amigos, mesmo de longe."),
        ("Despedidas, aposentadoria, homenagens", "Um cartão coletivo para um colega, ou um mural para lembrar juntos de alguém querido."),
        ("E no dia a dia", "Lista de compras compartilhada, refeições da semana, ideias de presentes, brainstorming: tudo continua possível.")]),
}


def appliquer(T, MODELES, ICO):
    ICO.update(ICONES)
    for k in MODELES:
        par_id = {m[0]: m for m in MODELES[k] + N[k]}
        cle = 0 if k == "fr" else 1
        MODELES[k] = [par_id[p[cle]] for p in ORDRE]
        T[k].update(TEXTES[k])
