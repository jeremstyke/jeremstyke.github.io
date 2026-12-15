// Textes de l'app en 6 langues. La langue suit celle du téléphone (français par défaut).
import { getLocales } from "expo-localization";

const T = {
  fr: {
    creer: "Créer", mesCodes: "Mes QR codes", scanner: "Scanner",
    quoiPartager: "Que voulez-vous partager ?", accroche: "Des QR codes gratuits et jolis, avec votre logo. Sans compte.", modTitre: "QR code modifiable", modSous: "Changez le lien après l'impression et voyez les scans. Gratuit.", recents: "Mes derniers QR codes", voirTout: "Tout voir", reseauSocial: "Réseaux", styleQR: "Style", couleurs: "Couleurs", tabLogo: "Logo", tabForme: "Forme", couleurQR: "Couleur du QR code", fondQR: "Fond", nouveau: "Nouveau", toutGratuit: "Vos QR codes restent sur votre téléphone.",
    titreCreer: "Créer un QR code", sousCreer: "Gratuit et sans compte.",
    lien: "Lien", texte: "Texte", wifi: "Wi-Fi", contact: "Contact", email: "E-mail", sms: "SMS", tel: "Téléphone",
    phLien: "https://monsite.fr", phTexte: "Ton texte", reseau: "Nom du réseau (SSID)", motDePasse: "Mot de passe", securite: "Sécurité", sansMdp: "Aucune",
    prenom: "Prénom", nom: "Nom", telephone: "Téléphone", societe: "Société", adresseEmail: "Adresse e-mail", objet: "Objet", message: "Message", numero: "Numéro",
    personnaliser: "Personnaliser", couleur: "Couleur", fond: "Fond", logo: "Logo", forme: "Forme", carres: "Carrés", ronds: "Ronds",
    cat_reseaux: "Réseaux sociaux", cat_contact: "Contact", cat_pratique: "Pratique", cat_commerce: "Commerce", cat_restaurant: "Restaurant et café", cat_evenements: "Événements", cat_loisirs: "Loisirs et sport", cat_services: "Services", cat_animaux: "Animaux et famille", aucun: "Aucun", maPhoto: "Ma photo", styleReseau: "Logo et couleurs de {r} ajoutés.", retirer: "Retirer",
    nomCode: "Nom du QR code (pour le retrouver)", enregistrer: "Enregistrer", partager: "Partager", photos: "Dans Photos",
    enregistre: "Enregistré dans Mes QR codes.", dansPhotos: "Enregistré dans tes photos.", remplir: "Remplis le contenu du QR code.",
    vide: "Aucun QR code pour l'instant.", videSous: "Crée ton premier QR code : il apparaîtra ici.", creerPremier: "Créer un QR code",
    modifier: "Modifier", supprimer: "Supprimer", supprimerQ: "Supprimer ce QR code ?", annuler: "Annuler", ouvrir: "Ouvrir", copier: "Copier", copie: "Copié !",
    pointer: "Vise un QR code avec la caméra", historique: "Historique", effacerHisto: "Effacer l'historique", autoriserCam: "Autorise la caméra pour scanner.", autoriser: "Autoriser",
    reseauWifi: "Réseau Wi-Fi", noterApp: "Noter l'app", site: "Le site QR Code Gratuit", confidentialite: "Confidentialité",
    testerAvant: "Teste toujours ton QR code avant de l'imprimer.",
    gratuit: "Gratuit", heroSous: "Collez un lien : le logo du réseau social se met tout seul.", commencer: "Commencer", couleurLogo: "Couleur du logo", avisT: "Soutenez QR Code Panda", avisS: "L'appli est gratuite. Un avis sur l'App Store nous aide énormément, ça prend 10 secondes.", avisBtn: "Laisser un avis", retour: "Retour",
  },
  en: {
    creer: "Create", mesCodes: "My QR codes", scanner: "Scan",
    titreCreer: "Create a QR code", sousCreer: "Free, no account.",
    lien: "Link", texte: "Text", wifi: "Wi-Fi", contact: "Contact", email: "Email", sms: "SMS", tel: "Phone",
    phLien: "https://mywebsite.com", phTexte: "Your text", reseau: "Network name (SSID)", motDePasse: "Password", securite: "Security", sansMdp: "None",
    prenom: "First name", nom: "Last name", telephone: "Phone", societe: "Company", adresseEmail: "Email address", objet: "Subject", message: "Message", numero: "Number",
    personnaliser: "Customize", couleur: "Color", fond: "Background", logo: "Logo", forme: "Shape", carres: "Squares", ronds: "Dots",
    cat_reseaux: "Social networks", cat_contact: "Contact", cat_pratique: "Handy", cat_commerce: "Shop", cat_restaurant: "Restaurant & café", cat_evenements: "Events", cat_loisirs: "Leisure & sport", cat_services: "Services", cat_animaux: "Pets & family", aucun: "None", maPhoto: "My photo", styleReseau: "{r} logo and colors added.", retirer: "Remove",
    nomCode: "QR code name (to find it later)", enregistrer: "Save", partager: "Share", photos: "To Photos",
    enregistre: "Saved to My QR codes.", dansPhotos: "Saved to your photos.", remplir: "Fill in the QR code content.",
    vide: "No QR codes yet.", videSous: "Create your first QR code: it will show up here.", creerPremier: "Create a QR code",
    modifier: "Edit", supprimer: "Delete", supprimerQ: "Delete this QR code?", annuler: "Cancel", ouvrir: "Open", copier: "Copy", copie: "Copied!",
    pointer: "Point the camera at a QR code", historique: "History", effacerHisto: "Clear history", autoriserCam: "Allow the camera to scan.", autoriser: "Allow",
    reseauWifi: "Wi-Fi network", noterApp: "Rate the app", site: "QR Code Panda website", confidentialite: "Privacy",
    testerAvant: "Always test your QR code before printing it.",
    quoiPartager: "What do you want to share?", accroche: "Free, beautiful QR codes with your logo. No account.", modTitre: "Editable QR code", modSous: "Change the link after printing and see the scans. Free.", recents: "My latest QR codes", voirTout: "See all", reseauSocial: "Social", styleQR: "Style", couleurs: "Colors", tabLogo: "Logo", tabForme: "Shape", couleurQR: "QR code color", fondQR: "Background", nouveau: "New", toutGratuit: "Your QR codes stay on your phone.",
    gratuit: "Free", heroSous: "Paste a link: the social network logo is added for you.", commencer: "Get started", couleurLogo: "Logo color", avisT: "Support QR Code Panda", avisS: "The app is free. A review on the App Store helps us a lot, and it takes 10 seconds.", avisBtn: "Leave a review", retour: "Back",
  },
  es: {
    creer: "Crear", mesCodes: "Mis códigos QR", scanner: "Escanear",
    titreCreer: "Crear un código QR", sousCreer: "Gratis, sin cuenta.",
    lien: "Enlace", texte: "Texto", wifi: "Wi-Fi", contact: "Contacto", email: "Correo", sms: "SMS", tel: "Teléfono",
    phLien: "https://misitio.es", phTexte: "Tu texto", reseau: "Nombre de la red (SSID)", motDePasse: "Contraseña", securite: "Seguridad", sansMdp: "Ninguna",
    prenom: "Nombre", nom: "Apellido", telephone: "Teléfono", societe: "Empresa", adresseEmail: "Correo electrónico", objet: "Asunto", message: "Mensaje", numero: "Número",
    personnaliser: "Personalizar", couleur: "Color", fond: "Fondo", logo: "Logo", forme: "Forma", carres: "Cuadrados", ronds: "Puntos",
    cat_reseaux: "Redes sociales", cat_contact: "Contacto", cat_pratique: "Práctico", cat_commerce: "Comercio", cat_restaurant: "Restaurante y café", cat_evenements: "Eventos", cat_loisirs: "Ocio y deporte", cat_services: "Servicios", cat_animaux: "Mascotas y familia", aucun: "Ninguno", maPhoto: "Mi foto", styleReseau: "Logo y colores de {r} añadidos.", retirer: "Quitar",
    nomCode: "Nombre del código (para encontrarlo)", enregistrer: "Guardar", partager: "Compartir", photos: "En Fotos",
    enregistre: "Guardado en Mis códigos QR.", dansPhotos: "Guardado en tus fotos.", remplir: "Rellena el contenido del código QR.",
    vide: "Aún no hay códigos QR.", videSous: "Crea tu primer código QR: aparecerá aquí.", creerPremier: "Crear un código QR",
    modifier: "Editar", supprimer: "Eliminar", supprimerQ: "¿Eliminar este código QR?", annuler: "Cancelar", ouvrir: "Abrir", copier: "Copiar", copie: "¡Copiado!",
    pointer: "Apunta la cámara a un código QR", historique: "Historial", effacerHisto: "Borrar historial", autoriserCam: "Permite la cámara para escanear.", autoriser: "Permitir",
    reseauWifi: "Red Wi-Fi", noterApp: "Valorar la app", site: "Sitio QR Code Gratuit", confidentialite: "Privacidad",
    testerAvant: "Prueba siempre tu código QR antes de imprimirlo.",
  },
  de: {
    creer: "Erstellen", mesCodes: "Meine QR-Codes", scanner: "Scannen",
    titreCreer: "QR-Code erstellen", sousCreer: "Kostenlos, ohne Konto.",
    lien: "Link", texte: "Text", wifi: "WLAN", contact: "Kontakt", email: "E-Mail", sms: "SMS", tel: "Telefon",
    phLien: "https://meineseite.de", phTexte: "Dein Text", reseau: "Netzwerkname (SSID)", motDePasse: "Passwort", securite: "Sicherheit", sansMdp: "Keine",
    prenom: "Vorname", nom: "Nachname", telephone: "Telefon", societe: "Firma", adresseEmail: "E-Mail-Adresse", objet: "Betreff", message: "Nachricht", numero: "Nummer",
    personnaliser: "Anpassen", couleur: "Farbe", fond: "Hintergrund", logo: "Logo", forme: "Form", carres: "Quadrate", ronds: "Punkte",
    cat_reseaux: "Soziale Netzwerke", cat_contact: "Kontakt", cat_pratique: "Praktisch", cat_commerce: "Geschäft", cat_restaurant: "Restaurant & Café", cat_evenements: "Veranstaltungen", cat_loisirs: "Freizeit & Sport", cat_services: "Dienstleistungen", cat_animaux: "Tiere & Familie", aucun: "Keins", maPhoto: "Mein Foto", styleReseau: "Logo und Farben von {r} hinzugefügt.", retirer: "Entfernen",
    nomCode: "Name des QR-Codes (zum Wiederfinden)", enregistrer: "Speichern", partager: "Teilen", photos: "In Fotos",
    enregistre: "In Meine QR-Codes gespeichert.", dansPhotos: "In deinen Fotos gespeichert.", remplir: "Fülle den Inhalt des QR-Codes aus.",
    vide: "Noch keine QR-Codes.", videSous: "Erstelle deinen ersten QR-Code: Er erscheint hier.", creerPremier: "QR-Code erstellen",
    modifier: "Bearbeiten", supprimer: "Löschen", supprimerQ: "Diesen QR-Code löschen?", annuler: "Abbrechen", ouvrir: "Öffnen", copier: "Kopieren", copie: "Kopiert!",
    pointer: "Richte die Kamera auf einen QR-Code", historique: "Verlauf", effacerHisto: "Verlauf löschen", autoriserCam: "Erlaube die Kamera zum Scannen.", autoriser: "Erlauben",
    reseauWifi: "WLAN-Netz", noterApp: "App bewerten", site: "Website QR Code Gratuit", confidentialite: "Datenschutz",
    testerAvant: "Teste deinen QR-Code immer vor dem Drucken.",
  },
  it: {
    creer: "Crea", mesCodes: "I miei QR code", scanner: "Scansiona",
    titreCreer: "Crea un QR code", sousCreer: "Gratis, senza account.",
    lien: "Link", texte: "Testo", wifi: "Wi-Fi", contact: "Contatto", email: "E-mail", sms: "SMS", tel: "Telefono",
    phLien: "https://miosito.it", phTexte: "Il tuo testo", reseau: "Nome della rete (SSID)", motDePasse: "Password", securite: "Sicurezza", sansMdp: "Nessuna",
    prenom: "Nome", nom: "Cognome", telephone: "Telefono", societe: "Azienda", adresseEmail: "Indirizzo e-mail", objet: "Oggetto", message: "Messaggio", numero: "Numero",
    personnaliser: "Personalizza", couleur: "Colore", fond: "Sfondo", logo: "Logo", forme: "Forma", carres: "Quadrati", ronds: "Punti",
    cat_reseaux: "Social network", cat_contact: "Contatti", cat_pratique: "Pratico", cat_commerce: "Negozio", cat_restaurant: "Ristorante e caffè", cat_evenements: "Eventi", cat_loisirs: "Tempo libero e sport", cat_services: "Servizi", cat_animaux: "Animali e famiglia", aucun: "Nessuno", maPhoto: "La mia foto", styleReseau: "Logo e colori di {r} aggiunti.", retirer: "Rimuovi",
    nomCode: "Nome del QR code (per ritrovarlo)", enregistrer: "Salva", partager: "Condividi", photos: "In Foto",
    enregistre: "Salvato in I miei QR code.", dansPhotos: "Salvato nelle tue foto.", remplir: "Compila il contenuto del QR code.",
    vide: "Ancora nessun QR code.", videSous: "Crea il tuo primo QR code: apparirà qui.", creerPremier: "Crea un QR code",
    modifier: "Modifica", supprimer: "Elimina", supprimerQ: "Eliminare questo QR code?", annuler: "Annulla", ouvrir: "Apri", copier: "Copia", copie: "Copiato!",
    pointer: "Inquadra un QR code con la fotocamera", historique: "Cronologia", effacerHisto: "Cancella cronologia", autoriserCam: "Consenti la fotocamera per scansionare.", autoriser: "Consenti",
    reseauWifi: "Rete Wi-Fi", noterApp: "Valuta l'app", site: "Sito QR Code Gratuit", confidentialite: "Privacy",
    testerAvant: "Prova sempre il QR code prima di stamparlo.",
  },
  pt: {
    creer: "Criar", mesCodes: "Meus QR codes", scanner: "Ler",
    titreCreer: "Criar um QR code", sousCreer: "Grátis, sem conta.",
    lien: "Link", texte: "Texto", wifi: "Wi-Fi", contact: "Contato", email: "E-mail", sms: "SMS", tel: "Telefone",
    phLien: "https://meusite.com", phTexte: "Seu texto", reseau: "Nome da rede (SSID)", motDePasse: "Senha", securite: "Segurança", sansMdp: "Nenhuma",
    prenom: "Nome", nom: "Sobrenome", telephone: "Telefone", societe: "Empresa", adresseEmail: "Endereço de e-mail", objet: "Assunto", message: "Mensagem", numero: "Número",
    personnaliser: "Personalizar", couleur: "Cor", fond: "Fundo", logo: "Logo", forme: "Forma", carres: "Quadrados", ronds: "Pontos",
    cat_reseaux: "Redes sociais", cat_contact: "Contato", cat_pratique: "Prático", cat_commerce: "Comércio", cat_restaurant: "Restaurante e café", cat_evenements: "Eventos", cat_loisirs: "Lazer e esporte", cat_services: "Serviços", cat_animaux: "Animais e família", aucun: "Nenhum", maPhoto: "Minha foto", styleReseau: "Logo e cores de {r} adicionados.", retirer: "Remover",
    nomCode: "Nome do QR code (para encontrá-lo)", enregistrer: "Salvar", partager: "Compartilhar", photos: "Em Fotos",
    enregistre: "Salvo em Meus QR codes.", dansPhotos: "Salvo nas suas fotos.", remplir: "Preencha o conteúdo do QR code.",
    vide: "Nenhum QR code ainda.", videSous: "Crie seu primeiro QR code: ele aparecerá aqui.", creerPremier: "Criar um QR code",
    modifier: "Editar", supprimer: "Excluir", supprimerQ: "Excluir este QR code?", annuler: "Cancelar", ouvrir: "Abrir", copier: "Copiar", copie: "Copiado!",
    pointer: "Aponte a câmera para um QR code", historique: "Histórico", effacerHisto: "Limpar histórico", autoriserCam: "Permita a câmera para ler.", autoriser: "Permitir",
    reseauWifi: "Rede Wi-Fi", noterApp: "Avaliar o app", site: "Site QR Code Gratuit", confidentialite: "Privacidade",
    testerAvant: "Teste sempre seu QR code antes de imprimir.",
  },
};
export type Cle = keyof typeof T.fr;
export type Langue = keyof typeof T;
// 14 déc 2026 (Jeremy) : appli bilingue. Français si le téléphone est en français, anglais partout ailleurs.
// (Les textes es, de, it, pt ci-dessus ne sont pas activés : il leur manque des clés.)
// 15 déc 2026 (Jeremy) : appli en français seulement, quelle que soit la langue du téléphone.
export const LANGUE: Langue = "fr";
void getLocales;
export function t(k: Cle, v?: Record<string, string>) {
  let s = (T[LANGUE] as Record<string, string>)[k] || (T.en as Record<string, string>)[k] || T.fr[k];
  if (v) for (const [a, b] of Object.entries(v)) s = s.replace("{" + a + "}", b);
  return s;
}
