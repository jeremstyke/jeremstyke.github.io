# NoteCork : textes des langues en plus du français et de l'anglais (19 déc 2026 : espagnol, allemand, italien, portugais).
# Chaque langue a les mêmes clés que T["en"] dans build.py, les modèles, la page de confidentialité et les textes des scripts.

DRAPEAUX = {"en": "🇬🇧", "fr": "🇫🇷", "es": "🇪🇸", "de": "🇩🇪", "it": "🇮🇹", "pt": "🇧🇷"}
NOMS = {"en": "English", "fr": "Français", "es": "Español", "de": "Deutsch", "it": "Italiano", "pt": "Português"}

# Textes ajoutés aussi au français et à l'anglais (bannière, liens, erreurs de l'accueil)
EXTRA = {
 "fr": dict(inst_b="Installer l’appli", inst_s="Gratuit sur Android et iPhone", aide="Votre appareil ne propose pas l’installation directe. Dans le menu du navigateur, choisissez « Installer l’appli » ou « Ajouter à l’écran d’accueil ».", deja="NoteCork est déjà installé sur cet appareil.", bann="<b>L’appli NoteCork</b><br>Vos murs en un clic depuis l’écran d’accueil", bann_btn="Installer", instal="Installez l’appli sur Android et iPhone : vos murs à portée de main.",
            voir="Voir les %d autres modèles", moins="Moins de modèles", err="Un problème est survenu. Réessayez.", bande="Mur fermé : tout le monde peut lire, plus personne ne peut ajouter.",
            sup=dict(s="Supprimer ce mur", r="Retirer de ma liste", q="Supprimer ce mur pour tout le monde ? C'est définitif.", e="La suppression n'a pas marché. Réessayez."),
            man="Murs de post-it en ligne, gratuits et sans compte.", langue="Langue"),
 "en": dict(inst_b="Install the app", inst_s="Free on Android and iPhone", aide="Your device does not offer direct install. In the browser menu, choose “Install app” or “Add to Home screen”.", deja="NoteCork is already installed on this device.", bann="<b>The NoteCork app</b><br>Your boards in one tap from your home screen", bann_btn="Install", instal="Install the app on Android and iPhone: your boards always at hand.",
            voir="See %d more templates", moins="Fewer templates", err="Something went wrong. Please try again.", bande="Board closed: everyone can read, nobody can add.",
            sup=dict(s="Delete this board", r="Remove from my list", q="Delete this board for everyone? This cannot be undone.", e="Deleting failed. Please try again."),
            man="Free online sticky note boards, no sign-up.", langue="Language"),
}

T = {
 "es": dict(
  dir="es/", lang="es", inst_b="Instalar la app", inst_s="Gratis en Android e iPhone", aide="Tu dispositivo no ofrece la instalación directa. En el menú del navegador, elige «Instalar app» o «Añadir a pantalla de inicio».", deja="NoteCork ya está instalado en este dispositivo.",
  title="NoteCork: muro de notas adhesivas online gratis, sin registro",
  desc="Crea un muro de notas adhesivas online en un clic, gratis y sin cuenta. Lista de la compra, comidas, cumpleaños, vacaciones, boda, trabajo: comparte el enlace y cada uno añade ideas, fotos y vídeos.",
  h1="Un muro de notas adhesivas online, en un clic", lead="Gratis y sin cuenta, también para ti. Comparte el enlace: cada uno añade sus ideas, fotos, vídeos y archivos, y todos ven el muro cambiar en directo.",
  mail_ph="Tu correo para recibir el enlace (opcional)", choisir="Elige una plantilla", mes="Mis muros", creer_ok="Creando el muro...",
  how_h="Cómo funciona", how=[("Elige una plantilla", "Lista de la compra, comidas de la semana, cumpleaños, vacaciones, boda, recuerdos de familia, ideas entre amigos, reunión o muro vacío."), ("Comparte el enlace", "Por WhatsApp, SMS, correo o código QR. Nadie necesita una cuenta."), ("Todos participan", "Texto, foto, vídeo, archivo, enlace de YouTube, reacciones y comentarios, en directo.")],
  pour_h="Para todos los momentos de la vida", pour=[("En familia", "Lista de la compra compartida, comidas de la semana, ideas de regalos, recuerdos y fotos de vacaciones."), ("Con amigos", "Organiza una fiesta, un fin de semana, un cumpleaños sorpresa o una boda entre varios."), ("En el trabajo", "Lluvia de ideas, balance de reunión, ideas del equipo, con validación antes de publicar si hace falta."), ("Tú tienes el control", "Cierra el muro, oculta los nombres, exporta a PDF o Excel y bórralo cuando quieras.")],
  faq_h="Preguntas frecuentes", faq=[("¿Es realmente gratis?", "Sí. Crear un muro, invitar a los participantes y añadir textos y fotos es gratis, sin cuenta y sin límite de muros. Solo los vídeos requieren Premium (4,99 € una sola vez por muro)."), ("¿Cómo vuelvo a encontrar mi muro?", "Se guarda en este dispositivo y puedes recibir su enlace por correo. Para encontrarlo en todos tus dispositivos, inicia sesión con un simple código recibido por correo, sin contraseña."), ("¿Quién puede ver mi muro?", "Solo las personas que tienen el enlace. Los muros no se publican en ninguna lista."), ("¿Qué archivos puedo añadir?", "Fotos (10 MB), cualquier archivo (15 MB) y enlaces de YouTube o web, gratis y sin límite. Los vídeos (hasta 3 minutos, comprimidos automáticamente) son para los muros Premium: 4,99 € una sola vez por muro."), ("¿Es una alternativa a Padlet?", "Sí: NoteCork crea muros colaborativos como Padlet, gratis y sin el límite de 3 muros.")],
  pied_conf="Privacidad", conf_dir="privacidad/",
  ios_txt="<b>Instala NoteCork en tu iPhone</b><br>1. En tu navegador, toca <b>Compartir</b> ⬆️.<br>2. Elige <b>Añadir a pantalla de inicio</b>.<br>3. Toca <b>Añadir</b>. ¡Listo!",
  b_title="Muro NoteCork", add="+ Añadir", share="Compartir", libre="Libre", colonnes="Columnas", classe="🛡️ Ajustes", exporter="Exportar", nouveau="Nuevo muro",
  zm="Alejar", zp="Acercar", txt_l="Texto (un enlace de YouTube o web muestra una vista previa)", txt_ph="Tu idea, una pregunta, un enlace...", nom_l="Tu nombre (opcional)",
  ajouter_l="Adjuntar", photo="📷 Foto", image="🖼️ Imagen", video="🎬 Vídeo", fichier="📎 Archivo", colonne="Columna", couleur="Color", poser="Poner en el muro", annuler="Cancelar",
  com_ph="Escribe un comentario...", com_l="Tu comentario", publier="Publicar", fermer="Cerrar", signaler="Denunciar esta nota",
  sh_h="Compartir este muro", sh_p="Cualquier persona con este enlace puede añadir notas y comentar, sin crear una cuenta.", copier="Copiar", ma_t='Añadir «%s» a la pantalla de inicio', ma_s='Vuelve a tus recuerdos en un toque, como una app.', ma_btn='Añadir', ma_ios='En tu navegador, toca Compartir ⬆️ y luego «Añadir a pantalla de inicio».', pr_h='⭐ NoteCork Premium', pr_1='🎬 Vídeos en el muro, comprimidos automáticamente', pr_2='♾️ El muro y todos sus recuerdos guardados para siempre', pr_3='💳 4,99 € una sola vez por este muro, sin suscripción', pr_btn='Pasar a Premium', pr_merci='¡Gracias! Tu muro pasa a Premium, tarda unos segundos.', pr_ok='⭐ Premium', limite='Gratis: textos y fotos ilimitados. Vídeos con Premium, 4,99 € una sola vez por muro.', pr_prix='4,99 €', pay='https://buy.stripe.com/14A9AMbheej75kjgCDcjS0a', qr_b='📱 Código QR para imprimir', qr_h='¡Déjanos un recuerdo!', qr_p='Apunta la cámara del móvil a este código y añade tus mensajes y fotos.', qr_h2='¡Añade tu nota!', qr_p2='Apunta la cámara del móvil a este código y añade tu nota.', qr_bas='Sin app, sin cuenta', qr_print='Imprimir', qr_dl='Descargar la imagen', qr_info='Perfecto para las mesas de una boda o una fiesta.', bientot='pronto', vidmsg='La subida de vídeos llegará pronto. Mientras tanto, pega un enlace de YouTube en el texto.', sh_plus='Más', sh_via='Enviar por', sh_msg='Añade tus ideas a nuestro muro «{titre}»:',
  adm_h="Tu enlace privado de gestión", adm_p="Permite validar, cerrar o borrar el muro. No lo compartas.", adm_mail="Recibir este enlace por correo", envoyer="Enviar",
  cl_p="Solo para la persona que creó el muro.", o1="Validar las notas antes de mostrarlas", o1s="Las notas nuevas esperan tu aprobación.", o2="Cerrar el muro", o2s="Todos pueden leer, nadie puede añadir.", o3="Ocultar los nombres", o3s="Útil para una encuesta o un balance anónimo.",
  suppr_mur="Borrar el muro", ok="OK", val_h="Por validar", exp_h="Exportar el muro", exp_p="Guarda una copia del muro o imprímelo.", exp_pdf="PDF / imprimir", exp_csv="Tabla (Excel)",
  conf_title="Privacidad - NoteCork",
  bann="<b>La app NoteCork</b><br>Tus muros en un toque desde la pantalla de inicio", bann_btn="Instalar", instal="Instala la app en Android e iPhone: tus muros siempre a mano.",
  voir="Ver %d plantillas más", moins="Menos plantillas", err="Algo ha fallado. Inténtalo de nuevo.", bande="Muro cerrado: todos pueden leer, nadie puede añadir.",
  sup=dict(s="Borrar este muro", r="Quitar de mi lista", q="¿Borrar este muro para todos? No se puede deshacer.", e="No se ha podido borrar. Inténtalo de nuevo."),
  man="Muros de notas adhesivas online, gratis y sin registro.", langue="Idioma"),
 "de": dict(
  dir="de/", lang="de", inst_b="App installieren", inst_s="Kostenlos für Android und iPhone", aide="Dein Gerät bietet keine direkte Installation an. Wähle im Browsermenü „App installieren“ oder „Zum Startbildschirm hinzufügen“.", deja="NoteCork ist auf diesem Gerät bereits installiert.",
  title="NoteCork: kostenlose Online-Pinnwand mit Haftnotizen, ohne Anmeldung",
  desc="Erstelle mit einem Klick eine Online-Pinnwand mit Haftnotizen, kostenlos und ohne Konto. Einkaufsliste, Essensplan, Geburtstag, Urlaub, Hochzeit, Arbeit: Link teilen, und alle fügen Ideen, Fotos und Videos hinzu.",
  h1="Eine Online-Pinnwand mit Haftnotizen, mit einem Klick", lead="Kostenlos und ohne Konto, auch für dich. Teile den Link: Alle fügen Ideen, Fotos, Videos und Dateien hinzu, und jeder sieht die Pinnwand live.",
  mail_ph="Deine E-Mail, um den Link zu erhalten (optional)", choisir="Wähle eine Vorlage", mes="Meine Pinnwände", creer_ok="Pinnwand wird erstellt...",
  how_h="So funktioniert es", how=[("Vorlage wählen", "Einkaufsliste, Essensplan, Geburtstag, Urlaub, Hochzeit, Familienerinnerungen, Ideen mit Freunden, Besprechung oder leere Pinnwand."), ("Link teilen", "Per WhatsApp, SMS, E-Mail oder QR-Code. Niemand braucht ein Konto."), ("Alle machen mit", "Text, Foto, Video, Datei, YouTube-Link, Reaktionen und Kommentare, live.")],
  pour_h="Für alle Momente im Leben", pour=[("Mit der Familie", "Gemeinsame Einkaufsliste, Essensplan, Geschenkideen, Erinnerungen und Urlaubsfotos."), ("Mit Freunden", "Eine Party, ein Wochenende, einen Überraschungsgeburtstag oder eine Hochzeit gemeinsam planen."), ("Bei der Arbeit", "Brainstorming, Besprechungsrückblick, Teamideen, bei Bedarf mit Freigabe vor dem Anzeigen."), ("Du behältst die Kontrolle", "Pinnwand schließen, Namen ausblenden, als PDF oder für Excel exportieren, jederzeit löschen.")],
  faq_h="Häufige Fragen", faq=[("Ist es wirklich kostenlos?", "Ja. Eine Pinnwand erstellen, Leute einladen und Texte und Fotos hinzufügen ist kostenlos, ohne Konto und ohne Begrenzung der Anzahl. Nur Videos brauchen Premium (4,99 € einmalig pro Pinnwand)."), ("Wie finde ich meine Pinnwand wieder?", "Sie wird auf diesem Gerät gespeichert, und du kannst ihren Link per E-Mail erhalten. Um sie auf allen Geräten zu finden, melde dich mit einem einfachen Code per E-Mail an, ohne Passwort."), ("Wer kann meine Pinnwand sehen?", "Nur Personen, die den Link haben. Pinnwände werden nicht öffentlich aufgelistet."), ("Welche Dateien kann ich hinzufügen?", "Fotos (10 MB), beliebige Dateien (15 MB) und YouTube- oder Weblinks, kostenlos und unbegrenzt. Videos (bis 3 Minuten, automatisch komprimiert) gibt es mit Premium: 4,99 € einmalig pro Pinnwand."), ("Ist es eine Alternative zu Padlet?", "Ja: NoteCork erstellt gemeinsame Pinnwände wie Padlet, kostenlos und ohne die Grenze von 3 Pinnwänden.")],
  pied_conf="Datenschutz", conf_dir="datenschutz/",
  ios_txt="<b>NoteCork auf dem iPhone installieren</b><br>1. Tippe in deinem Browser auf <b>Teilen</b> ⬆️.<br>2. Wähle <b>Zum Home-Bildschirm</b>.<br>3. Tippe auf <b>Hinzufügen</b>. Fertig!",
  b_title="NoteCork-Pinnwand", add="+ Hinzufügen", share="Teilen", libre="Frei", colonnes="Spalten", classe="🛡️ Einstellungen", exporter="Exportieren", nouveau="Neue Pinnwand",
  zm="Verkleinern", zp="Vergrößern", txt_l="Text (ein YouTube- oder Weblink zeigt eine Vorschau)", txt_ph="Deine Idee, eine Frage, ein Link...", nom_l="Dein Vorname (optional)",
  ajouter_l="Anhängen", photo="📷 Foto", image="🖼️ Bild", video="🎬 Video", fichier="📎 Datei", colonne="Spalte", couleur="Farbe", poser="An die Pinnwand", annuler="Abbrechen",
  com_ph="Einen Kommentar schreiben...", com_l="Dein Kommentar", publier="Senden", fermer="Schließen", signaler="Diese Notiz melden",
  sh_h="Diese Pinnwand teilen", sh_p="Alle mit diesem Link können Notizen hinzufügen und kommentieren, ohne Konto.", copier="Kopieren", ma_t='„%s“ zum Startbildschirm hinzufügen', ma_s='Mit einem Tipp zurück zu euren Erinnerungen, wie eine App.', ma_btn='Hinzufügen', ma_ios='Tippe in deinem Browser auf Teilen ⬆️ und dann auf „Zum Home-Bildschirm“.', pr_h='⭐ NoteCork Premium', pr_1='🎬 Videos auf der Pinnwand, automatisch komprimiert', pr_2='♾️ Die Pinnwand und alle Erinnerungen für immer gespeichert', pr_3='💳 Einmalig 4,99 € für diese Pinnwand, kein Abo', pr_btn='Premium holen', pr_merci='Danke! Deine Pinnwand wird Premium, das dauert ein paar Sekunden.', pr_ok='⭐ Premium', limite='Kostenlos: unbegrenzt Texte und Fotos. Videos mit Premium, einmalig 4,99 € pro Pinnwand.', pr_prix='4,99 €', pay='https://buy.stripe.com/aFa7sE3OM2ApcML3PRcjS0b', qr_b='📱 QR-Code zum Ausdrucken', qr_h='Hinterlasst uns eine Erinnerung!', qr_p='Richte die Handykamera auf diesen Code und füge Grüße und Fotos hinzu.', qr_h2='Füge deine Notiz hinzu!', qr_p2='Richte die Handykamera auf diesen Code und füge deine Notiz hinzu.', qr_bas='Ohne App, ohne Konto', qr_print='Drucken', qr_dl='Bild herunterladen', qr_info='Ideal für die Tische einer Hochzeit oder Feier.', bientot='bald', vidmsg='Video-Uploads kommen bald. Füge bis dahin einen YouTube-Link in den Text ein.', sh_plus='Mehr', sh_via='Senden mit', sh_msg='Füge deine Ideen zu unserer Pinnwand „{titre}“ hinzu:',
  adm_h="Dein privater Verwaltungslink", adm_p="Damit kannst du freigeben, schließen oder die Pinnwand löschen. Nicht teilen.", adm_mail="Diesen Link per E-Mail erhalten", envoyer="Senden",
  cl_p="Nur für die Person, die die Pinnwand erstellt hat.", o1="Notizen vor dem Anzeigen freigeben", o1s="Neue Notizen warten auf deine Freigabe.", o2="Pinnwand schließen", o2s="Alle können lesen, niemand kann etwas hinzufügen.", o3="Namen ausblenden", o3s="Praktisch für eine anonyme Umfrage oder einen Rückblick.",
  suppr_mur="Pinnwand löschen", ok="OK", val_h="Freizugeben", exp_h="Pinnwand exportieren", exp_p="Behalte eine Kopie der Pinnwand oder drucke sie aus.", exp_pdf="PDF / drucken", exp_csv="Tabelle (Excel)",
  conf_title="Datenschutz - NoteCork",
  bann="<b>Die NoteCork-App</b><br>Deine Pinnwände mit einem Tipp vom Home-Bildschirm", bann_btn="Installieren", instal="Installiere die App auf Android und iPhone: deine Pinnwände immer griffbereit.",
  voir="%d weitere Vorlagen ansehen", moins="Weniger Vorlagen", err="Etwas ist schiefgelaufen. Bitte versuche es erneut.", bande="Pinnwand geschlossen: Alle können lesen, niemand kann etwas hinzufügen.",
  sup=dict(s="Diese Pinnwand löschen", r="Aus meiner Liste entfernen", q="Diese Pinnwand für alle löschen? Das kann nicht rückgängig gemacht werden.", e="Löschen hat nicht geklappt. Bitte versuche es erneut."),
  man="Kostenlose Online-Pinnwände mit Haftnotizen, ohne Anmeldung.", langue="Sprache"),
 "it": dict(
  dir="it/", lang="it", inst_b="Installa l’app", inst_s="Gratis su Android e iPhone", aide="Il tuo dispositivo non offre l’installazione diretta. Nel menu del browser, scegli «Installa app» o «Aggiungi alla schermata Home».", deja="NoteCork è già installato su questo dispositivo.",
  title="NoteCork: bacheca di post-it online gratis, senza registrazione",
  desc="Crea una bacheca di post-it online in un clic, gratis e senza account. Lista della spesa, pasti, compleanno, vacanze, matrimonio, lavoro: condividi il link e ognuno aggiunge idee, foto e video.",
  h1="Una bacheca di post-it online, in un clic", lead="Gratis e senza account, anche per te. Condividi il link: ognuno aggiunge idee, foto, video e file, e tutti vedono la bacheca aggiornarsi in diretta.",
  mail_ph="La tua email per ricevere il link (facoltativa)", choisir="Scegli un modello", mes="Le mie bacheche", creer_ok="Creazione della bacheca...",
  how_h="Come funziona", how=[("Scegli un modello", "Lista della spesa, pasti della settimana, compleanno, vacanze, matrimonio, ricordi di famiglia, idee tra amici, riunione o bacheca vuota."), ("Condividi il link", "Via WhatsApp, SMS, email o codice QR. Nessuno ha bisogno di un account."), ("Tutti partecipano", "Testo, foto, video, file, link YouTube, reazioni e commenti, in diretta.")],
  pour_h="Per tutti i momenti della vita", pour=[("In famiglia", "Lista della spesa condivisa, pasti della settimana, idee regalo, ricordi e foto delle vacanze."), ("Con gli amici", "Organizzare una festa, un weekend, un compleanno a sorpresa o un matrimonio insieme."), ("Al lavoro", "Brainstorming, resoconto di riunione, idee del team, con approvazione prima della pubblicazione se serve."), ("Hai tu il controllo", "Chiudi la bacheca, nascondi i nomi, esporta in PDF o per Excel, eliminala quando vuoi.")],
  faq_h="Domande frequenti", faq=[("È davvero gratis?", "Sì. Creare una bacheca, invitare i partecipanti e aggiungere testi e foto è gratis, senza account e senza limite di bacheche. Solo i video richiedono Premium (4,99 € una sola volta per bacheca)."), ("Come ritrovo la mia bacheca?", "Viene salvata su questo dispositivo e puoi ricevere il suo link via email. Per ritrovarla su tutti i tuoi dispositivi, accedi con un semplice codice ricevuto via email, senza password."), ("Chi può vedere la mia bacheca?", "Solo le persone che hanno il link. Le bacheche non sono elencate pubblicamente."), ("Quali file posso aggiungere?", "Foto (10 MB), qualsiasi file (15 MB) e link YouTube o web, gratis e senza limiti. I video (fino a 3 minuti, compressi automaticamente) sono per le bacheche Premium: 4,99 € una sola volta per bacheca."), ("È un'alternativa a Padlet?", "Sì: NoteCork crea bacheche collaborative come Padlet, gratis e senza il limite di 3 bacheche.")],
  pied_conf="Privacy", conf_dir="privacy/",
  ios_txt="<b>Installa NoteCork sul tuo iPhone</b><br>1. Nel tuo browser, tocca <b>Condividi</b> ⬆️.<br>2. Scegli <b>Aggiungi alla schermata Home</b>.<br>3. Tocca <b>Aggiungi</b>. Fatto!",
  b_title="Bacheca NoteCork", add="+ Aggiungi", share="Condividi", libre="Libera", colonnes="Colonne", classe="🛡️ Impostazioni", exporter="Esporta", nouveau="Nuova bacheca",
  zm="Riduci", zp="Ingrandisci", txt_l="Testo (un link YouTube o web mostra un'anteprima)", txt_ph="La tua idea, una domanda, un link...", nom_l="Il tuo nome (facoltativo)",
  ajouter_l="Allega", photo="📷 Foto", image="🖼️ Immagine", video="🎬 Video", fichier="📎 File", colonne="Colonna", couleur="Colore", poser="Metti sulla bacheca", annuler="Annulla",
  com_ph="Scrivi un commento...", com_l="Il tuo commento", publier="Pubblica", fermer="Chiudi", signaler="Segnala questo post-it",
  sh_h="Condividi questa bacheca", sh_p="Chiunque abbia questo link può aggiungere post-it e commentare, senza creare un account.", copier="Copia", ma_t='Aggiungi «%s» alla schermata Home', ma_s="Torna ai tuoi ricordi con un tocco, come un'app.", ma_btn='Aggiungi', ma_ios='Nel browser, tocca Condividi ⬆️ e poi «Aggiungi alla schermata Home».', pr_h='⭐ NoteCork Premium', pr_1='🎬 I video nella bacheca, compressi automaticamente', pr_2='♾️ La bacheca e tutti i ricordi conservati per sempre', pr_3='💳 4,99 € una sola volta per questa bacheca, senza abbonamento', pr_btn='Passa a Premium', pr_merci='Grazie! La tua bacheca passa a Premium, ci vuole qualche secondo.', pr_ok='⭐ Premium', limite='Gratis: testi e foto illimitati. Video con Premium, 4,99 € una sola volta per bacheca.', pr_prix='4,99 €', pay='https://buy.stripe.com/3cIeV64SQ7UJ9AzcmncjS0c', qr_b='📱 Codice QR da stampare', qr_h='Lasciateci un ricordo!', qr_p='Inquadra questo codice con la fotocamera e aggiungi messaggi e foto.', qr_h2='Aggiungi il tuo post-it!', qr_p2='Inquadra questo codice con la fotocamera e aggiungi il tuo post-it.', qr_bas='Senza app, senza account', qr_print='Stampa', qr_dl="Scarica l'immagine", qr_info='Perfetto per i tavoli di un matrimonio o di una festa.', bientot='presto', vidmsg='Il caricamento dei video arriverà presto. Nel frattempo, incolla un link YouTube nel testo.', sh_plus='Altro', sh_via='Invia con', sh_msg='Aggiungi le tue idee alla nostra bacheca «{titre}»:',
  adm_h="Il tuo link privato di gestione", adm_p="Permette di approvare, chiudere o eliminare la bacheca. Non condividerlo.", adm_mail="Ricevi questo link via email", envoyer="Invia",
  cl_p="Solo per chi ha creato la bacheca.", o1="Approva i post-it prima di mostrarli", o1s="I nuovi post-it aspettano la tua approvazione.", o2="Chiudi la bacheca", o2s="Tutti possono leggere, nessuno può aggiungere.", o3="Nascondi i nomi", o3s="Utile per un sondaggio o un resoconto anonimo.",
  suppr_mur="Elimina la bacheca", ok="OK", val_h="Da approvare", exp_h="Esporta la bacheca", exp_p="Conserva una copia della bacheca o stampala.", exp_pdf="PDF / stampa", exp_csv="Tabella (Excel)",
  conf_title="Privacy - NoteCork",
  bann="<b>L'app NoteCork</b><br>Le tue bacheche in un tocco dalla schermata Home", bann_btn="Installa", instal="Installa l'app su Android e iPhone: le tue bacheche sempre a portata di mano.",
  voir="Vedi altri %d modelli", moins="Meno modelli", err="Qualcosa è andato storto. Riprova.", bande="Bacheca chiusa: tutti possono leggere, nessuno può aggiungere.",
  sup=dict(s="Elimina questa bacheca", r="Togli dalla mia lista", q="Eliminare questa bacheca per tutti? Non si può annullare.", e="L'eliminazione non è riuscita. Riprova."),
  man="Bacheche di post-it online, gratis e senza registrazione.", langue="Lingua"),
 "pt": dict(
  dir="pt/", lang="pt", inst_b="Instalar o app", inst_s="Grátis no Android e no iPhone", aide="Seu aparelho não oferece a instalação direta. No menu do navegador, escolha «Instalar app» ou «Adicionar à tela inicial».", deja="O NoteCork já está instalado neste aparelho.",
  title="NoteCork: mural de post-its online grátis, sem cadastro",
  desc="Crie um mural de post-its online em um clique, grátis e sem conta. Lista de compras, refeições, aniversário, férias, casamento, trabalho: compartilhe o link e cada um adiciona ideias, fotos e vídeos.",
  h1="Um mural de post-its online, em um clique", lead="Grátis e sem conta, até para você. Compartilhe o link: cada um adiciona ideias, fotos, vídeos e arquivos, e todos veem o mural mudar ao vivo.",
  mail_ph="Seu e-mail para receber o link (opcional)", choisir="Escolha um modelo", mes="Meus murais", creer_ok="Criando o mural...",
  how_h="Como funciona", how=[("Escolha um modelo", "Lista de compras, refeições da semana, aniversário, férias, casamento, lembranças de família, ideias entre amigos, reunião ou mural vazio."), ("Compartilhe o link", "Por WhatsApp, SMS, e-mail ou QR code. Ninguém precisa de conta."), ("Todo mundo participa", "Texto, foto, vídeo, arquivo, link do YouTube, reações e comentários, ao vivo.")],
  pour_h="Para todos os momentos da vida", pour=[("Em família", "Lista de compras compartilhada, refeições da semana, ideias de presentes, lembranças e fotos das férias."), ("Com amigos", "Organizar uma festa, um fim de semana, um aniversário surpresa ou um casamento juntos."), ("No trabalho", "Brainstorming, resumo de reunião, ideias da equipe, com aprovação antes de publicar se precisar."), ("Você no controle", "Feche o mural, esconda os nomes, exporte em PDF ou para o Excel, apague quando quiser.")],
  faq_h="Perguntas frequentes", faq=[("É grátis mesmo?", "Sim. Criar um mural, convidar participantes e adicionar textos e fotos é grátis, sem conta e sem limite de murais. Só os vídeos pedem o Premium (R$ 24,90 uma única vez por mural)."), ("Como encontro meu mural de novo?", "Ele fica salvo neste aparelho e você pode receber o link por e-mail. Para encontrá-lo em todos os seus aparelhos, entre com um código simples recebido por e-mail, sem senha."), ("Quem pode ver meu mural?", "Só quem tem o link. Os murais não são listados publicamente."), ("Que arquivos posso adicionar?", "Fotos (10 MB), qualquer arquivo (15 MB) e links do YouTube ou da web, grátis e sem limite. Os vídeos (até 3 minutos, comprimidos automaticamente) são para murais Premium: R$ 24,90 uma única vez por mural."), ("É uma alternativa ao Padlet?", "Sim: o NoteCork cria murais colaborativos como o Padlet, grátis e sem o limite de 3 murais.")],
  pied_conf="Privacidade", conf_dir="privacidade/",
  ios_txt="<b>Instale o NoteCork no seu iPhone</b><br>1. No seu navegador, toque em <b>Compartilhar</b> ⬆️.<br>2. Escolha <b>Adicionar à Tela de Início</b>.<br>3. Toque em <b>Adicionar</b>. Pronto!",
  b_title="Mural NoteCork", add="+ Adicionar", share="Compartilhar", libre="Livre", colonnes="Colunas", classe="🛡️ Ajustes", exporter="Exportar", nouveau="Novo mural",
  zm="Diminuir", zp="Aumentar", txt_l="Texto (um link do YouTube ou da web mostra uma prévia)", txt_ph="Sua ideia, uma pergunta, um link...", nom_l="Seu nome (opcional)",
  ajouter_l="Anexar", photo="📷 Foto", image="🖼️ Imagem", video="🎬 Vídeo", fichier="📎 Arquivo", colonne="Coluna", couleur="Cor", poser="Colocar no mural", annuler="Cancelar",
  com_ph="Escreva um comentário...", com_l="Seu comentário", publier="Publicar", fermer="Fechar", signaler="Denunciar este post-it",
  sh_h="Compartilhar este mural", sh_p="Qualquer pessoa com este link pode adicionar post-its e comentar, sem criar conta.", copier="Copiar", ma_t='Adicionar “%s” à tela de início', ma_s='Volte às suas lembranças com um toque, como um app.', ma_btn='Adicionar', ma_ios='No navegador, toque em Compartilhar ⬆️ e depois em “Adicionar à Tela de Início”.', pr_h='⭐ NoteCork Premium', pr_1='🎬 Vídeos no mural, comprimidos automaticamente', pr_2='♾️ O mural e todas as lembranças guardados para sempre', pr_3='💳 R$ 24,90 uma única vez por este mural, sem assinatura', pr_btn='Virar Premium', pr_merci='Obrigado! Seu mural está virando Premium, leva alguns segundos.', pr_ok='⭐ Premium', limite='Grátis: textos e fotos ilimitados. Vídeos com Premium, R$ 24,90 uma única vez por mural.', pr_prix='R$ 24,90', pay='https://buy.stripe.com/5kQ00c5WUdf3dQP3PRcjS0d', qr_b='📱 QR code para imprimir', qr_h='Deixe uma lembrança para nós!', qr_p='Aponte a câmera do celular para este código e adicione seus recados e fotos.', qr_h2='Adicione seu recado!', qr_p2='Aponte a câmera do celular para este código e adicione seu post-it.', qr_bas='Sem app, sem conta', qr_print='Imprimir', qr_dl='Baixar a imagem', qr_info='Perfeito para as mesas de um casamento ou de uma festa.', bientot='em breve', vidmsg='O envio de vídeos chega em breve. Enquanto isso, cole um link do YouTube no texto.', sh_plus='Mais', sh_via='Enviar por', sh_msg='Adicione suas ideias ao nosso mural “{titre}”:',
  adm_h="Seu link privado de gestão", adm_p="Serve para aprovar, fechar ou apagar o mural. Não compartilhe.", adm_mail="Receber este link por e-mail", envoyer="Enviar",
  cl_p="Só para quem criou o mural.", o1="Aprovar os post-its antes de mostrar", o1s="Os novos post-its esperam sua aprovação.", o2="Fechar o mural", o2s="Todos podem ler, ninguém pode adicionar.", o3="Esconder os nomes", o3s="Prático para uma enquete ou um resumo anônimo.",
  suppr_mur="Apagar o mural", ok="OK", val_h="Para aprovar", exp_h="Exportar o mural", exp_p="Guarde uma cópia do mural ou imprima.", exp_pdf="PDF / imprimir", exp_csv="Tabela (Excel)",
  conf_title="Privacidade - NoteCork",
  bann="<b>O app NoteCork</b><br>Seus murais em um toque na tela de início", bann_btn="Instalar", instal="Instale o app no Android e no iPhone: seus murais sempre à mão.",
  voir="Ver mais %d modelos", moins="Menos modelos", err="Algo deu errado. Tente de novo.", bande="Mural fechado: todos podem ler, ninguém pode adicionar.",
  sup=dict(s="Apagar este mural", r="Tirar da minha lista", q="Apagar este mural para todos? Não dá para desfazer.", e="Não foi possível apagar. Tente de novo."),
  man="Murais de post-its online, grátis e sem cadastro.", langue="Idioma"),
}

# Modèles : mêmes identifiants que l'anglais (pour les icônes), mêmes modes et couleurs
MODELES = {
 "es": [("shopping", "Lista de la compra", "En casa todos añaden lo que falta y se tacha en la tienda", "Lista de la compra", ["Por comprar", "En el carrito"], "liste", 2),
        ("meals", "Comidas de la semana", "Menús y compras por hacer", "Comidas de la semana", ["Menús", "Compras", "Recetas"], "cols", 4),
        ("birthday", "Cumpleaños", "Mensajes, fotos y vídeos para celebrar a alguien", "¡Feliz cumpleaños!", ["Mensajes", "Fotos", "Vídeos"], "libre", 0),
        ("holiday", "Vacaciones en familia", "Antes, durante y después del viaje", "Nuestras vacaciones", ["Por preparar", "Allí", "Fotos y vídeos"], "cols", 3),
        ("gifts", "Ideas de regalos", "La familia apunta sus deseos", "Ideas de regalos de la familia", ["Para los mayores", "Para los niños", "Ya regalado"], "cols", 1),
        ("wedding", "Boda", "Organizarlo todo entre varios", "Organización de la boda", ["Por hacer", "En curso", "Hecho"], "cols", 4),
        ("memories", "Recuerdos de familia", "Fotos y vídeos de toda la familia", "Nuestros recuerdos de familia", ["Fotos", "Vídeos", "Notas"], "libre", 1),
        ("baby", "Llegada del bebé", "Fotos, vídeos y mensajes bonitos para el bebé", "¡Bienvenido, bebé!", ["Fotos", "Vídeos", "Mensajes"], "libre", 2),
        ("brain", "Lluvia de ideas", "Encontrar ideas entre varios", "Lluvia de ideas", ["Ideas", "Por explorar", "Elegido"], "libre", 2),
        ("retro", "Balance de reunión", "Lo que funciona, por mejorar, acciones", "Balance de reunión", ["Lo que funciona", "Por mejorar", "Acciones"], "cols", 3),
        ("trip", "Excursión escolar", "Ideas, información práctica, decidido", "Excursión escolar", ["Ideas", "Información práctica", "Decidido"], "cols", 0),
        ("blank", "Muro vacío", "Empezar de cero", "Mi muro", ["Columna 1", "Columna 2", "Columna 3"], "libre", 5)],
 "de": [("shopping", "Einkaufsliste", "Alle zu Hause tragen ein, was fehlt, und im Laden wird abgehakt", "Einkaufsliste", ["Zu kaufen", "Im Wagen"], "liste", 2),
        ("meals", "Essensplan der Woche", "Menüs und Einkäufe planen", "Essensplan der Woche", ["Menüs", "Einkäufe", "Rezepte"], "cols", 4),
        ("birthday", "Geburtstag", "Nachrichten, Fotos und Videos, um jemanden zu feiern", "Alles Gute zum Geburtstag!", ["Nachrichten", "Fotos", "Videos"], "libre", 0),
        ("holiday", "Familienurlaub", "Vor, während und nach der Reise", "Unser Urlaub", ["Vorbereiten", "Vor Ort", "Fotos und Videos"], "cols", 3),
        ("gifts", "Geschenkideen", "Die Familie schreibt ihre Wünsche auf", "Geschenkideen der Familie", ["Für Erwachsene", "Für Kinder", "Schon verschenkt"], "cols", 1),
        ("wedding", "Hochzeit", "Alles gemeinsam organisieren", "Hochzeitsplanung", ["Zu tun", "In Arbeit", "Erledigt"], "cols", 4),
        ("memories", "Familienerinnerungen", "Fotos und Videos der ganzen Familie", "Unsere Familienerinnerungen", ["Fotos", "Videos", "Notizen"], "libre", 1),
        ("baby", "Baby ist da", "Fotos, Videos und liebe Worte für das Baby", "Willkommen, kleines Wunder!", ["Fotos", "Videos", "Liebe Worte"], "libre", 2),
        ("brain", "Brainstorming", "Gemeinsam Ideen finden", "Brainstorming", ["Ideen", "Zu vertiefen", "Ausgewählt"], "libre", 2),
        ("retro", "Besprechungsrückblick", "Was gut läuft, was besser geht, Aufgaben", "Besprechungsrückblick", ["Läuft gut", "Zu verbessern", "Aufgaben"], "cols", 3),
        ("trip", "Klassenausflug", "Ideen, praktische Infos, entschieden", "Klassenausflug", ["Ideen", "Praktische Infos", "Entschieden"], "cols", 0),
        ("blank", "Leere Pinnwand", "Bei null anfangen", "Meine Pinnwand", ["Spalte 1", "Spalte 2", "Spalte 3"], "libre", 5)],
 "it": [("shopping", "Lista della spesa", "In casa tutti aggiungono ciò che manca e al negozio si spunta", "Lista della spesa", ["Da comprare", "Nel carrello"], "liste", 2),
        ("meals", "Pasti della settimana", "Menu e spesa da prevedere", "Pasti della settimana", ["Menu", "Spesa", "Ricette"], "cols", 4),
        ("birthday", "Compleanno", "Messaggi, foto e video per festeggiare qualcuno", "Buon compleanno!", ["Messaggi", "Foto", "Video"], "libre", 0),
        ("holiday", "Vacanze in famiglia", "Prima, durante e dopo il viaggio", "Le nostre vacanze", ["Da preparare", "Sul posto", "Foto e video"], "cols", 3),
        ("gifts", "Idee regalo", "La famiglia scrive i suoi desideri", "Idee regalo della famiglia", ["Per i grandi", "Per i bambini", "Già regalato"], "cols", 1),
        ("wedding", "Matrimonio", "Organizzare tutto insieme", "Organizzazione del matrimonio", ["Da fare", "In corso", "Fatto"], "cols", 4),
        ("memories", "Ricordi di famiglia", "Foto e video di tutta la famiglia", "I nostri ricordi di famiglia", ["Foto", "Video", "Pensieri"], "libre", 1),
        ("baby", "Arrivo del bebè", "Foto, video e dolci parole per il bebè", "Benvenuto, piccolo!", ["Foto", "Video", "Dolci parole"], "libre", 2),
        ("brain", "Brainstorming", "Trovare idee insieme", "Brainstorming", ["Idee", "Da approfondire", "Scelto"], "libre", 2),
        ("retro", "Resoconto di riunione", "Cosa funziona, da migliorare, azioni", "Resoconto di riunione", ["Cosa funziona", "Da migliorare", "Azioni"], "cols", 3),
        ("trip", "Gita scolastica", "Idee, info pratiche, deciso", "Gita scolastica", ["Idee", "Info pratiche", "Deciso"], "cols", 0),
        ("blank", "Bacheca vuota", "Partire da zero", "La mia bacheca", ["Colonna 1", "Colonna 2", "Colonna 3"], "libre", 5)],
 "pt": [("shopping", "Lista de compras", "Todos em casa adicionam o que falta e no mercado é só marcar", "Lista de compras", ["Comprar", "No carrinho"], "liste", 2),
        ("meals", "Refeições da semana", "Cardápios e compras para planejar", "Refeições da semana", ["Cardápios", "Compras", "Receitas"], "cols", 4),
        ("birthday", "Aniversário", "Mensagens, fotos e vídeos para celebrar alguém", "Feliz aniversário!", ["Mensagens", "Fotos", "Vídeos"], "libre", 0),
        ("holiday", "Férias em família", "Antes, durante e depois da viagem", "Nossas férias", ["Preparar", "Lá", "Fotos e vídeos"], "cols", 3),
        ("gifts", "Ideias de presentes", "A família anota seus desejos", "Ideias de presentes da família", ["Para os adultos", "Para as crianças", "Já dado"], "cols", 1),
        ("wedding", "Casamento", "Organizar tudo juntos", "Organização do casamento", ["A fazer", "Em andamento", "Feito"], "cols", 4),
        ("memories", "Lembranças de família", "Fotos e vídeos da família toda", "Nossas lembranças de família", ["Fotos", "Vídeos", "Recados"], "libre", 1),
        ("baby", "Chegada do bebê", "Fotos, vídeos e recados carinhosos para o bebê", "Bem-vindo, bebê!", ["Fotos", "Vídeos", "Recados"], "libre", 2),
        ("brain", "Brainstorming", "Encontrar ideias juntos", "Brainstorming", ["Ideias", "Para explorar", "Escolhido"], "libre", 2),
        ("retro", "Resumo de reunião", "O que funciona, a melhorar, ações", "Resumo de reunião", ["O que funciona", "A melhorar", "Ações"], "cols", 3),
        ("trip", "Passeio da escola", "Ideias, informações práticas, decidido", "Passeio da escola", ["Ideias", "Informações práticas", "Decidido"], "cols", 0),
        ("blank", "Mural vazio", "Começar do zero", "Meu mural", ["Coluna 1", "Coluna 2", "Coluna 3"], "libre", 5)],
}

CONF = {
 "es": """<h1>Privacidad y normas de uso</h1>
<p>NoteCork es un servicio gratuito de muros de notas adhesivas online. No hace falta cuenta; una cuenta opcional permite encontrar tus muros en todos tus dispositivos.</p>
<h2>Lo que guardamos</h2>
<ul><li>El contenido de tus muros: títulos, notas, nombres que escribes, reacciones, comentarios, y las fotos, vídeos y archivos que añades.</li>
<li>Tu correo, solo si lo das para recibir el enlace de tu muro o para iniciar sesión. Solo se usa para esos correos (enlace del muro, código de acceso), nunca para publicidad.</li>
<li>Si inicias sesión: la lista de muros de tu cuenta. El código de acceso solo se guarda cifrado, 10 minutos como máximo.</li>
<li>Una huella anónima de tu dirección IP, recalculada cada día, para limitar los abusos. La dirección IP en sí no se guarda.</li></ul>
<p>Tu dispositivo guarda los enlaces de tus muros y tus preferencias (almacenamiento local del navegador). Contamos estadísticas de visitas anónimas sin cookies (páginas vistas, muros creados). Sin cookies publicitarias ni rastreadores.</p>
<h2>Quién ve tus muros</h2>
<p>Solo las personas que tienen el enlace de un muro pueden verlo. Los muros no se listan ni se indexan. El enlace de gestión permite validar, cerrar o borrar el muro: guárdalo para ti.</p>
<h2>Borrar tus datos</h2>
<p>Quien creó un muro puede borrarlo en cualquier momento (botón 🗑️ Borrar el muro, en el muro o en «Mis muros»): se borran el muro, sus notas, comentarios y archivos. El autor de una nota puede borrarla desde el dispositivo con el que la publicó. Si tienes una cuenta, puedes borrarla tú mismo en cualquier momento (Mi cuenta, Borrar mi cuenta): se borran tu correo y tu lista de muros.</p>
<h2>Normas</h2>
<p>Está prohibido publicar contenido ilegal, de odio, violento o sexual, o que vulnere la privacidad o los derechos de otras personas. Cualquier nota se puede denunciar (botón 💬 y luego Denunciar): se oculta automáticamente tras varias denuncias y la revisamos.</p>
<h2>Alojamiento</h2>
<p>El sitio está alojado en GitHub Pages. Los datos y archivos se guardan en Supabase, en la Unión Europea.</p>""",
 "de": """<h1>Datenschutz und Nutzungsregeln</h1>
<p>NoteCork ist ein kostenloser Dienst für Online-Pinnwände mit Haftnotizen. Ein Konto ist nicht nötig; ein freiwilliges Konto hilft dir, deine Pinnwände auf allen Geräten wiederzufinden.</p>
<h2>Was wir speichern</h2>
<ul><li>Den Inhalt deiner Pinnwände: Titel, Notizen, eingegebene Namen, Reaktionen, Kommentare sowie die Fotos, Videos und Dateien, die du hinzufügst.</li>
<li>Deine E-Mail-Adresse, nur wenn du sie angibst, um den Link deiner Pinnwand zu erhalten oder dich anzumelden. Sie dient nur diesen E-Mails (Link, Anmeldecode), nie der Werbung.</li>
<li>Wenn du dich anmeldest: die Liste der Pinnwände deines Kontos. Der Anmeldecode wird nur verschlüsselt und höchstens 10 Minuten gespeichert.</li>
<li>Einen anonymen Fingerabdruck deiner IP-Adresse, täglich neu berechnet, um Missbrauch zu begrenzen. Die IP-Adresse selbst wird nicht gespeichert.</li></ul>
<p>Dein Gerät speichert die Links deiner Pinnwände und deine Einstellungen (lokaler Speicher des Browsers). Anonyme Besuchsstatistiken werden ohne Cookies gezählt (Seitenaufrufe, erstellte Pinnwände). Keine Werbe-Cookies, keine Tracker.</p>
<h2>Wer deine Pinnwände sieht</h2>
<p>Nur Personen mit dem Link einer Pinnwand können sie sehen. Pinnwände werden weder öffentlich aufgelistet noch indexiert. Mit dem Verwaltungslink kannst du freigeben, schließen oder löschen: behalte ihn für dich.</p>
<h2>Deine Daten löschen</h2>
<p>Wer eine Pinnwand erstellt hat, kann sie jederzeit löschen (Schaltfläche 🗑️ Pinnwand löschen, auf der Pinnwand oder unter „Meine Pinnwände“): Pinnwand, Notizen, Kommentare und Dateien werden gelöscht. Wer eine Notiz geschrieben hat, kann sie auf dem Gerät löschen, mit dem sie gesendet wurde. Wenn du ein Konto hast, kannst du es jederzeit selbst löschen (Mein Konto, Mein Konto löschen): deine E-Mail und deine Liste der Pinnwände werden gelöscht.</p>
<h2>Regeln</h2>
<p>Verboten sind illegale, hasserfüllte, gewalttätige oder sexuelle Inhalte sowie Inhalte, die die Privatsphäre oder Rechte anderer verletzen. Jede Notiz kann gemeldet werden (Schaltfläche 💬, dann Melden): Nach mehreren Meldungen wird sie automatisch ausgeblendet und von uns geprüft.</p>
<h2>Hosting</h2>
<p>Die Website wird von GitHub Pages gehostet. Daten und Dateien werden bei Supabase in der Europäischen Union gespeichert.</p>""",
 "it": """<h1>Privacy e regole d'uso</h1>
<p>NoteCork è un servizio gratuito di bacheche di post-it online. Non serve un account; un account facoltativo permette di ritrovare le tue bacheche su tutti i tuoi dispositivi.</p>
<h2>Cosa salviamo</h2>
<ul><li>Il contenuto delle tue bacheche: titoli, post-it, nomi inseriti, reazioni, commenti e le foto, i video e i file che aggiungi.</li>
<li>La tua email, solo se la inserisci per ricevere il link della bacheca o per accedere. Serve solo per queste email (link della bacheca, codice di accesso), mai per pubblicità.</li>
<li>Se accedi: l'elenco delle bacheche del tuo account. Il codice di accesso è conservato solo cifrato, per 10 minuti al massimo.</li>
<li>Un'impronta anonima del tuo indirizzo IP, ricalcolata ogni giorno, per limitare gli abusi. L'indirizzo IP in sé non viene conservato.</li></ul>
<p>Il tuo dispositivo conserva i link delle tue bacheche e le tue preferenze (memoria locale del browser). Contiamo statistiche di visita anonime senza cookie (pagine viste, bacheche create). Nessun cookie pubblicitario, nessun tracciamento.</p>
<h2>Chi vede le tue bacheche</h2>
<p>Solo chi ha il link di una bacheca può vederla. Le bacheche non sono elencate né indicizzate. Il link di gestione permette di approvare, chiudere o eliminare la bacheca: tienilo per te.</p>
<h2>Eliminare i tuoi dati</h2>
<p>Chi ha creato una bacheca può eliminarla in qualsiasi momento (pulsante 🗑️ Elimina la bacheca, nella bacheca o in «Le mie bacheche»): bacheca, post-it, commenti e file vengono cancellati. L'autore di un post-it può eliminarlo dal dispositivo con cui l'ha pubblicato. Se hai un account, puoi eliminarlo tu stesso in qualsiasi momento (Il mio account, Elimina il mio account): la tua email e l'elenco delle tue bacheche vengono cancellati.</p>
<h2>Regole</h2>
<p>È vietato pubblicare contenuti illegali, d'odio, violenti o sessuali, o che violano la privacy o i diritti altrui. Ogni post-it può essere segnalato (pulsante 💬, poi Segnala): dopo diverse segnalazioni viene nascosto automaticamente e lo controlliamo.</p>
<h2>Hosting</h2>
<p>Il sito è ospitato da GitHub Pages. I dati e i file sono conservati da Supabase, nell'Unione europea.</p>""",
 "pt": """<h1>Privacidade e regras de uso</h1>
<p>O NoteCork é um serviço gratuito de murais de post-its online. Não é preciso conta; uma conta opcional permite encontrar seus murais em todos os seus aparelhos.</p>
<h2>O que guardamos</h2>
<ul><li>O conteúdo dos seus murais: títulos, post-its, nomes digitados, reações, comentários e as fotos, vídeos e arquivos que você adiciona.</li>
<li>Seu e-mail, só se você o informar para receber o link do mural ou para entrar. Ele serve apenas para esses e-mails (link do mural, código de acesso), nunca para publicidade.</li>
<li>Se você entrar: a lista de murais da sua conta. O código de acesso só fica guardado criptografado, por no máximo 10 minutos.</li>
<li>Uma impressão anônima do seu endereço IP, recalculada todo dia, para limitar abusos. O endereço IP em si não é guardado.</li></ul>
<p>Seu aparelho guarda os links dos seus murais e suas preferências (armazenamento local do navegador). Contamos estatísticas de visita anônimas sem cookies (páginas vistas, murais criados). Sem cookies de publicidade, sem rastreadores.</p>
<h2>Quem vê seus murais</h2>
<p>Só quem tem o link de um mural pode vê-lo. Os murais não são listados nem indexados. O link de gestão serve para aprovar, fechar ou apagar o mural: guarde-o para você.</p>
<h2>Apagar seus dados</h2>
<p>Quem criou um mural pode apagá-lo a qualquer momento (botão 🗑️ Apagar o mural, no mural ou em «Meus murais»): o mural, seus post-its, comentários e arquivos são apagados. O autor de um post-it pode apagá-lo no aparelho em que o publicou. Se você tem uma conta, pode apagá-la a qualquer momento (Minha conta, Apagar minha conta): seu e-mail e sua lista de murais são apagados.</p>
<h2>Regras</h2>
<p>É proibido publicar conteúdo ilegal, de ódio, violento ou sexual, ou que viole a privacidade ou os direitos de outras pessoas. Qualquer post-it pode ser denunciado (botão 💬 e depois Denunciar): ele é escondido automaticamente após várias denúncias e nós o verificamos.</p>
<h2>Hospedagem</h2>
<p>O site é hospedado pelo GitHub Pages. Os dados e arquivos ficam na Supabase, na União Europeia.</p>""",
}

# Textes des scripts (mur, compte, notifications, ouverture des liens)
JS = {
 "es": {
  "board": dict(connect="Muro en directo, actualizado cada pocos segundos", vide="Este muro está vacío. Añade la primera nota con el botón + Añadir.", introuvable="Este muro no existe o ha sido borrado.", accueil="Crear un muro",
    ferme="Muro cerrado: todos pueden leer, nadie puede añadir.", ajout="Nota añadida", attente="Enviada: quien gestiona el muro la validará.", attenteN="Esperando validación", valider="Por validar", rien="Nada por validar.", ok="Validar", refuser="Rechazar",
    coms="Comentarios", aucun="Todavía no hay comentarios.", sign="Denunciar esta nota", signOk="Gracias, la nota ha sido denunciada.", copie="Copiado", err="Algo ha fallado. Inténtalo de nuevo.", lourd="Este archivo es demasiado grande (%s MB como máximo).",
    envoi="Enviando...", poser="Poner en el muro", vide2="Escribe un texto o añade una foto, un vídeo o un archivo.", joint="Adjunto: ", trop="Demasiadas notas en poco tiempo. Inténtalo más tarde.", plein="Este muro está lleno (400 notas).",
diapo='Presentación', nSouv='%s recuerdos', nSouv1='1 recuerdo', vComp='Comprimiendo el vídeo... %s %', vLong='Vídeo demasiado largo: 3 minutos como máximo. Recórtalo o pega un enlace de YouTube.', vMax='Este muro ya tiene 20 vídeos, el límite gratuito. Más vídeos con NoteCork Premium, muy pronto.', vErr='No se puede comprimir este vídeo en este dispositivo. Prueba un vídeo más corto (30 MB máx.) o pega un enlace de YouTube.',
    suppr="¿Borrar esta nota?", supprMur="¿Borrar todo este muro para todos? No se puede deshacer.", supprimeMur="Muro borrado.", lien="Enlace enviado por correo.", ytb="Vídeo de YouTube", ytb2="Toca para verlo", ouvrir="Abrir el enlace", anon="Anónimo",
    nouveaux="%s nota(s) nueva(s)", reponse="Responder", vous="Tú", exporte="Exportación descargada", r=["Me gusta", "Me encanta", "Divertido"],
    lPh="Añadir un artículo (ej.: leche)", lAdd="Añadir", lPanier="En el carrito", lVider="Vaciar el carrito", lVide="La lista está vacía. Añade el primer artículo arriba.", lViderQ="¿Quitar todos los artículos marcados?"),
  "compte": dict(btn="Encontrar mis muros en todos mis dispositivos", moi="Mi cuenta", h="Encuentra tus muros en todas partes", p="Opcional. Recibe un código por correo: sin contraseña, y tus muros te siguen en todos tus dispositivos.",
    em="Tu correo", envoyer="Recibir mi código", codeP="Escribe el código de 6 cifras enviado a %s.", code="Código", ok="Entrar", autre="Usar otro correo", bad="Código incorrecto. Revisa el correo e inténtalo de nuevo.", exp="Este código ha caducado. Pide uno nuevo.",
    trop="Demasiados códigos pedidos. Inténtalo dentro de una hora.", err="Algo ha fallado. Inténtalo de nuevo.", co="Has entrado con %s. Tus muros se guardan en tu cuenta.", out="Cerrar sesión", suppr="Borrar mi cuenta",
    supprQ="¿Borrar tu cuenta? Tus muros siguen en línea para quien tenga el enlace. Bórralos antes si quieres que desaparezcan.", supprOk="Cuenta borrada.", fermer="Cerrar", envoi="Enviando...", mes="Mis muros", aucun="Todavía no hay muros. Elige una plantilla para crear uno."),
  "notif": dict(on="🔔 Avisarme", off="🔕 Avisos activados", refus="Los avisos están bloqueados para este sitio. Permítelos en los ajustes del navegador.", ok="Recibirás un aviso con cada nueva nota y comentario de este muro.", stop="Avisos desactivados para este muro.", err="No se han podido activar los avisos."),
  "ouvrir": dict(q="Abrir este muro en", app="La app NoteCork", inst="Instalar la app NoteCork", site="El sitio web", note="Tu elección se guarda en este teléfono."),
 },
 "de": {
  "board": dict(connect="Live-Pinnwand, alle paar Sekunden aktualisiert", vide="Diese Pinnwand ist leer. Füge die erste Notiz mit + Hinzufügen hinzu.", introuvable="Diese Pinnwand gibt es nicht oder sie wurde gelöscht.", accueil="Pinnwand erstellen",
    ferme="Pinnwand geschlossen: Alle können lesen, niemand kann etwas hinzufügen.", ajout="Notiz hinzugefügt", attente="Gesendet: Die verwaltende Person gibt sie frei.", attenteN="Wartet auf Freigabe", valider="Freizugeben", rien="Nichts mehr freizugeben.", ok="Freigeben", refuser="Ablehnen",
    coms="Kommentare", aucun="Noch keine Kommentare.", sign="Diese Notiz melden", signOk="Danke, die Notiz wurde gemeldet.", copie="Kopiert", err="Etwas ist schiefgelaufen. Bitte versuche es erneut.", lourd="Diese Datei ist zu groß (höchstens %s MB).",
    envoi="Wird gesendet...", poser="An die Pinnwand", vide2="Schreibe einen Text oder füge ein Foto, ein Video oder eine Datei hinzu.", joint="Angehängt: ", trop="Zu viele Notizen in kurzer Zeit. Versuche es später erneut.", plein="Diese Pinnwand ist voll (400 Notizen).",
diapo='Diashow', nSouv='%s Erinnerungen', nSouv1='1 Erinnerung', vComp='Video wird komprimiert... %s %', vLong='Video zu lang: maximal 3 Minuten. Kürze es oder füge einen YouTube-Link ein.', vMax='Diese Pinnwand hat schon 20 Videos, das kostenlose Limit. Mehr Videos bald mit NoteCork Premium.', vErr='Dieses Video kann auf diesem Gerät nicht komprimiert werden. Versuche ein kürzeres Video (max. 30 MB) oder füge einen YouTube-Link ein.',
    suppr="Diese Notiz löschen?", supprMur="Diese ganze Pinnwand für alle löschen? Das kann nicht rückgängig gemacht werden.", supprimeMur="Pinnwand gelöscht.", lien="Link per E-Mail gesendet.", ytb="YouTube-Video", ytb2="Zum Ansehen tippen", ouvrir="Link öffnen", anon="Anonym",
    nouveaux="%s neue Notiz(en)", reponse="Antworten", vous="Du", exporte="Export heruntergeladen", r=["Gefällt mir", "Liebe ich", "Lustig"],
    lPh="Artikel hinzufügen (z. B. Milch)", lAdd="Hinzufügen", lPanier="Im Wagen", lVider="Wagen leeren", lVide="Die Liste ist leer. Füge oben den ersten Artikel hinzu.", lViderQ="Alle abgehakten Artikel entfernen?"),
  "compte": dict(btn="Meine Pinnwände auf allen Geräten finden", moi="Mein Konto", h="Finde deine Pinnwände überall", p="Freiwillig. Erhalte einen Code per E-Mail: kein Passwort, und deine Pinnwände begleiten dich auf allen Geräten.",
    em="Deine E-Mail", envoyer="Code erhalten", codeP="Gib den 6-stelligen Code ein, der an %s gesendet wurde.", code="Code", ok="Anmelden", autre="Andere E-Mail verwenden", bad="Falscher Code. Prüfe die E-Mail und versuche es erneut.", exp="Dieser Code ist abgelaufen. Fordere einen neuen an.",
    trop="Zu viele Codes angefordert. Versuche es in einer Stunde erneut.", err="Etwas ist schiefgelaufen. Bitte versuche es erneut.", co="Angemeldet mit %s. Deine Pinnwände sind in deinem Konto gespeichert.", out="Abmelden", suppr="Mein Konto löschen",
    supprQ="Dein Konto löschen? Deine Pinnwände bleiben für Personen mit dem Link online. Lösche sie vorher, wenn sie verschwinden sollen.", supprOk="Konto gelöscht.", fermer="Schließen", envoi="Wird gesendet...", mes="Meine Pinnwände", aucun="Noch keine Pinnwand. Wähle eine Vorlage, um eine zu erstellen."),
  "notif": dict(on="🔔 Benachrichtigen", off="🔕 Benachrichtigungen an", refus="Benachrichtigungen sind für diese Website blockiert. Erlaube sie in den Browser-Einstellungen.", ok="Du wirst bei neuen Notizen und Kommentaren dieser Pinnwand benachrichtigt.", stop="Benachrichtigungen für diese Pinnwand ausgeschaltet.", err="Benachrichtigungen konnten nicht aktiviert werden."),
  "ouvrir": dict(q="Diese Pinnwand öffnen in", app="Der NoteCork-App", inst="NoteCork-App installieren", site="Der Website", note="Deine Wahl wird auf diesem Telefon gespeichert."),
 },
 "it": {
  "board": dict(connect="Bacheca in diretta, aggiornata ogni pochi secondi", vide="Questa bacheca è vuota. Aggiungi il primo post-it con il pulsante + Aggiungi.", introuvable="Questa bacheca non esiste o è stata eliminata.", accueil="Crea una bacheca",
    ferme="Bacheca chiusa: tutti possono leggere, nessuno può aggiungere.", ajout="Post-it aggiunto", attente="Inviato: chi gestisce la bacheca lo approverà.", attenteN="In attesa di approvazione", valider="Da approvare", rien="Niente da approvare.", ok="Approva", refuser="Rifiuta",
    coms="Commenti", aucun="Ancora nessun commento.", sign="Segnala questo post-it", signOk="Grazie, il post-it è stato segnalato.", copie="Copiato", err="Qualcosa è andato storto. Riprova.", lourd="Questo file è troppo pesante (massimo %s MB).",
    envoi="Invio in corso...", poser="Metti sulla bacheca", vide2="Scrivi un testo o aggiungi una foto, un video o un file.", joint="Allegato: ", trop="Troppi post-it in poco tempo. Riprova più tardi.", plein="Questa bacheca è piena (400 post-it).",
diapo='Presentazione', nSouv='%s ricordi', nSouv1='1 ricordo', vComp='Compressione del video... %s%', vLong='Video troppo lungo: massimo 3 minuti. Taglialo o incolla un link YouTube.', vMax='Questa bacheca ha già 20 video, il limite gratuito. Più video con NoteCork Premium, presto.', vErr='Impossibile comprimere questo video su questo dispositivo. Prova un video più corto (max 30 MB) o incolla un link YouTube.',
    suppr="Eliminare questo post-it?", supprMur="Eliminare tutta questa bacheca per tutti? Non si può annullare.", supprimeMur="Bacheca eliminata.", lien="Link inviato via email.", ytb="Video YouTube", ytb2="Tocca per guardare", ouvrir="Apri il link", anon="Anonimo",
    nouveaux="%s nuovi post-it", reponse="Rispondi", vous="Tu", exporte="Esportazione scaricata", r=["Mi piace", "Lo adoro", "Divertente"],
    lPh="Aggiungi un articolo (es.: latte)", lAdd="Aggiungi", lPanier="Nel carrello", lVider="Svuota il carrello", lVide="La lista è vuota. Aggiungi il primo articolo qui sopra.", lViderQ="Togliere tutti gli articoli spuntati?"),
  "compte": dict(btn="Ritrova le mie bacheche su tutti i miei dispositivi", moi="Il mio account", h="Ritrova le tue bacheche ovunque", p="Facoltativo. Ricevi un codice via email: nessuna password, e le tue bacheche ti seguono su tutti i dispositivi.",
    em="La tua email", envoyer="Ricevi il codice", codeP="Inserisci il codice di 6 cifre inviato a %s.", code="Codice", ok="Accedi", autre="Usa un'altra email", bad="Codice errato. Controlla l'email e riprova.", exp="Questo codice è scaduto. Chiedine uno nuovo.",
    trop="Troppi codici richiesti. Riprova tra un'ora.", err="Qualcosa è andato storto. Riprova.", co="Accesso effettuato con %s. Le tue bacheche sono salvate nel tuo account.", out="Esci", suppr="Elimina il mio account",
    supprQ="Eliminare il tuo account? Le tue bacheche restano online per chi ha il link. Eliminale prima se vuoi che spariscano.", supprOk="Account eliminato.", fermer="Chiudi", envoi="Invio...", mes="Le mie bacheche", aucun="Ancora nessuna bacheca. Scegli un modello per crearne una."),
  "notif": dict(on="🔔 Avvisami", off="🔕 Notifiche attive", refus="Le notifiche sono bloccate per questo sito. Consentile nelle impostazioni del browser.", ok="Riceverai una notifica per ogni nuovo post-it e commento di questa bacheca.", stop="Notifiche disattivate per questa bacheca.", err="Impossibile attivare le notifiche."),
  "ouvrir": dict(q="Apri questa bacheca in", app="L'app NoteCork", inst="Installa l'app NoteCork", site="Il sito", note="La tua scelta resta salvata su questo telefono."),
 },
 "pt": {
  "board": dict(connect="Mural ao vivo, atualizado a cada poucos segundos", vide="Este mural está vazio. Adicione o primeiro post-it com o botão + Adicionar.", introuvable="Este mural não existe ou foi apagado.", accueil="Criar um mural",
    ferme="Mural fechado: todos podem ler, ninguém pode adicionar.", ajout="Post-it adicionado", attente="Enviado: quem gerencia o mural vai aprovar.", attenteN="Aguardando aprovação", valider="Para aprovar", rien="Nada para aprovar.", ok="Aprovar", refuser="Recusar",
    coms="Comentários", aucun="Ainda não há comentários.", sign="Denunciar este post-it", signOk="Obrigado, o post-it foi denunciado.", copie="Copiado", err="Algo deu errado. Tente de novo.", lourd="Este arquivo é grande demais (no máximo %s MB).",
    envoi="Enviando...", poser="Colocar no mural", vide2="Escreva um texto ou adicione uma foto, um vídeo ou um arquivo.", joint="Anexo: ", trop="Post-its demais em pouco tempo. Tente mais tarde.", plein="Este mural está cheio (400 post-its).",
diapo='Apresentação', nSouv='%s lembranças', nSouv1='1 lembrança', vComp='Comprimindo o vídeo... %s%', vLong='Vídeo longo demais: no máximo 3 minutos. Corte-o ou cole um link do YouTube.', vMax='Este mural já tem 20 vídeos, o limite grátis. Mais vídeos com o NoteCork Premium, em breve.', vErr='Não foi possível comprimir este vídeo neste aparelho. Tente um vídeo mais curto (máx. 30 MB) ou cole um link do YouTube.',
    suppr="Apagar este post-it?", supprMur="Apagar todo este mural para todos? Não dá para desfazer.", supprimeMur="Mural apagado.", lien="Link enviado por e-mail.", ytb="Vídeo do YouTube", ytb2="Toque para assistir", ouvrir="Abrir o link", anon="Anônimo",
    nouveaux="%s post-it(s) novo(s)", reponse="Responder", vous="Você", exporte="Exportação baixada", r=["Curti", "Amei", "Engraçado"],
    lPh="Adicionar um item (ex.: leite)", lAdd="Adicionar", lPanier="No carrinho", lVider="Esvaziar o carrinho", lVide="A lista está vazia. Adicione o primeiro item acima.", lViderQ="Tirar todos os itens marcados?"),
  "compte": dict(btn="Encontrar meus murais em todos os meus aparelhos", moi="Minha conta", h="Encontre seus murais em qualquer lugar", p="Opcional. Receba um código por e-mail: sem senha, e seus murais te acompanham em todos os aparelhos.",
    em="Seu e-mail", envoyer="Receber meu código", codeP="Digite o código de 6 dígitos enviado para %s.", code="Código", ok="Entrar", autre="Usar outro e-mail", bad="Código errado. Confira o e-mail e tente de novo.", exp="Este código expirou. Peça um novo.",
    trop="Códigos demais pedidos. Tente de novo daqui a uma hora.", err="Algo deu errado. Tente de novo.", co="Conectado com %s. Seus murais ficam salvos na sua conta.", out="Sair", suppr="Apagar minha conta",
    supprQ="Apagar sua conta? Seus murais continuam on-line para quem tem o link. Apague-os antes se quiser que sumam.", supprOk="Conta apagada.", fermer="Fechar", envoi="Enviando...", mes="Meus murais", aucun="Ainda não há murais. Escolha um modelo para criar um."),
  "notif": dict(on="🔔 Me avisar", off="🔕 Avisos ativados", refus="Os avisos estão bloqueados para este site. Permita nas configurações do navegador.", ok="Você vai receber um aviso a cada novo post-it e comentário deste mural.", stop="Avisos desativados para este mural.", err="Não foi possível ativar os avisos."),
  "ouvrir": dict(q="Abrir este mural no", app="App NoteCork", inst="Instalar o app NoteCork", site="Site", note="Sua escolha fica salva neste celular."),
 },
}
