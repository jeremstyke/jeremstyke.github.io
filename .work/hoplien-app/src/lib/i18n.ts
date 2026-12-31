// Textes de l'appli en français et en anglais (langue du téléphone).
const loc = (() => { try { return Intl.DateTimeFormat().resolvedOptions().locale || "en"; } catch { return "en"; } })();
export const FR = loc.toLowerCase().startsWith("fr");
export const LOCALE = FR ? "fr-FR" : "en-US";
const T = {
  fr: {
    title: "Raccourcir un lien", paste: "Colle ton lien ici", shorten: "Raccourcir", busy: "Un instant...", alias: "Fin du lien (facultatif)",
    aliasHint: "Exemple : mon-cv", yourLink: "Ton lien court", copy: "Copier", copied: "Copié ✓", share: "Partager", newOne: "Un autre lien",
    myLinks: "Mes liens", loginTitle: "Retrouve tes liens et leurs clics", loginSub: "Connecte-toi avec ton e-mail : tes liens et leurs statistiques te suivent partout. Sans mot de passe.",
    login: "Se connecter", none: "Aucun lien pour l'instant", noneSub: "Raccourcis ton premier lien ci-dessus : ses clics s'afficheront ici.",
    clicks: (n: number) => n + (n > 1 ? " clics" : " clic"), last: "Dernier clic", never: "pas encore de clic", days30: "30 derniers jours", total: "Clics en tout", today: "Aujourd'hui", week: "7 jours",
    open: "Ouvrir la destination", del: "Supprimer ce lien", delQ: "Supprimer ce lien ?", delS: "Le lien court ne marchera plus.", cancel: "Annuler", delete: "Supprimer",
    email: "Ton adresse e-mail", sendCode: "Recevoir un code", codeSent: (e: string) => "Code envoyé à " + e + ". Il est valable 15 minutes.", code: "Code à 6 chiffres", verify: "Valider", otherEmail: "Changer d'adresse",
    account: "Mon compte", logout: "Se déconnecter", delAccount: "Supprimer mon compte", delAccQ: "Supprimer ton compte ?", delAccS: "Tes liens et leurs statistiques seront supprimés. Les liens courts ne marcheront plus.",
    privacy: "Confidentialité", terms: "Conditions d'utilisation", help: "Aide et contact", rate: "Noter Hoplien",
    err: { vide: "Colle un lien d'abord.", long: "Ce lien est trop long.", invalide: "Ce lien n'est pas valide.", protocole: "Seuls les liens http et https sont acceptés.", identifiants: "Ce lien contient un mot de passe : refusé.",
      raccourcisseur: "Ce lien est déjà un lien court.", boucle: "Impossible de raccourcir un lien Hoplien.", interdit: "Ce site n'est pas accepté.", dangereux: "Ce lien est signalé comme dangereux.",
      limite: "Trop de liens d'un coup. Réessaie dans un moment.", alias: "Fin du lien : 3 à 40 lettres, chiffres ou tirets.", reserve: "Cette fin de lien est réservée.", pris: "Cette fin de lien est déjà prise.",
      email: "Cette adresse e-mail n'est pas valide.", code: "Code incorrect.", expire: "Code expiré, demande-en un nouveau.", essais: "Trop d'essais, demande un nouveau code.",
      reseau: "Pas de connexion, réessaie.", serveur: "Petit souci, réessaie." } as Record<string, string>,
    blocked: "Bloqué", myLinksN: (n: number) => n + (n > 1 ? " liens" : " lien"),
  },
  en: {
    title: "Shorten a link", paste: "Paste your link here", shorten: "Shorten", busy: "One moment...", alias: "Link ending (optional)",
    aliasHint: "Example: my-resume", yourLink: "Your short link", copy: "Copy", copied: "Copied ✓", share: "Share", newOne: "Another link",
    myLinks: "My links", loginTitle: "Keep your links and their clicks", loginSub: "Sign in with your email: your links and their stats follow you everywhere. No password.",
    login: "Sign in", none: "No links yet", noneSub: "Shorten your first link above: its clicks will show here.",
    clicks: (n: number) => n + (n === 1 ? " click" : " clicks"), last: "Last click", never: "no clicks yet", days30: "Last 30 days", total: "Total clicks", today: "Today", week: "7 days",
    open: "Open the destination", del: "Delete this link", delQ: "Delete this link?", delS: "The short link will stop working.", cancel: "Cancel", delete: "Delete",
    email: "Your email address", sendCode: "Get a code", codeSent: (e: string) => "Code sent to " + e + ". It is valid for 15 minutes.", code: "6-digit code", verify: "Confirm", otherEmail: "Use another email",
    account: "My account", logout: "Sign out", delAccount: "Delete my account", delAccQ: "Delete your account?", delAccS: "Your links and their stats will be deleted. The short links will stop working.",
    privacy: "Privacy policy", terms: "Terms of use", help: "Help and contact", rate: "Rate Hoplien",
    err: { vide: "Paste a link first.", long: "This link is too long.", invalide: "This link is not valid.", protocole: "Only http and https links are accepted.", identifiants: "This link contains a password: refused.",
      raccourcisseur: "This link is already a short link.", boucle: "You cannot shorten a Hoplien link.", interdit: "This site is not accepted.", dangereux: "This link is flagged as dangerous.",
      limite: "Too many links at once. Try again in a moment.", alias: "Link ending: 3 to 40 letters, numbers or dashes.", reserve: "This link ending is reserved.", pris: "This link ending is already taken.",
      email: "This email address is not valid.", code: "Wrong code.", expire: "Code expired, ask for a new one.", essais: "Too many tries, ask for a new code.",
      reseau: "No connection, try again.", serveur: "Something went wrong, try again." } as Record<string, string>,
    blocked: "Blocked", myLinksN: (n: number) => n + (n === 1 ? " link" : " links"),
  },
};
export const t = FR ? T.fr : T.en;
export const errText = (r?: string) => t.err[r || "serveur"] || t.err.serveur;
