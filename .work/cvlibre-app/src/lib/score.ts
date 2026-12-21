// Note du CV sur 100 et les 3 conseils les plus utiles (1.5, 21 déc 2026, demande de Jeremy), comme sur cvlibre.com.
// Calculée sur le téléphone à partir du CV, sans IA et sans rien envoyer.
import { L } from "./i18n";
import type { CV } from "./store";

export type Zone = "coord" | "resume" | "exp" | "edu" | "skills" | "langs";
export type Conseil = { texte: string; zone: Zone };
export type Note = { n: number; avis: string; conseils: Conseil[] } | null;

const t = (x: any) => (typeof x === "string" ? x.trim() : "");
const lignes = (x: any) => t(x).split(/\n+/).map(t).filter(Boolean);

export function noterCV(S: CV): Note {
  const exp = (S.exp || []).filter((e) => t(e.role) || t(e.company) || t(e.desc));
  const edu = (S.edu || []).filter((e) => t(e.degree) || t(e.school));
  const skills = t(S.skills).split(/[,;\n]+/).map(t).filter(Boolean);
  const langs = (S.langs || []).filter((l) => t(l.name));
  const sum = t(S.summary), toutes = exp.map((e) => t(e.desc)).join("\n");
  const avecDesc = exp.filter((e) => lignes(e.desc).length >= 2).length;
  if (!t(S.name) && !t(S.title) && !sum && !exp.some((e) => t(e.role))) return null;

  // [points, réussite de 0 à 1, conseil, endroit à ouvrir]
  const R: [number, number, string, Zone][] = [
    [5, t(S.name) ? 1 : 0, L("Écrivez votre prénom et votre nom en haut du CV.", "Add your first and last name at the top of your resume."), "coord"],
    [8, t(S.title) ? 1 : 0, L("Ajoutez le poste visé sous votre nom (par exemple « Vendeuse en prêt-à-porter ») : c'est la première chose que lit le recruteur.", "Add a target job title under your name (for example “Retail Sales Associate”): it is the first thing a recruiter reads."), "coord"],
    [5, /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(t(S.email)) ? 1 : 0, t(S.email) ? L("Vérifiez votre adresse e-mail : elle semble incomplète.", "Check your email address: it looks incomplete.") : L("Ajoutez votre adresse e-mail pour que le recruteur puisse vous répondre.", "Add your email address so recruiters can reply to you."), "coord"],
    [5, t(S.phone).replace(/\D/g, "").length >= 9 ? 1 : 0, t(S.phone) ? L("Vérifiez votre numéro de téléphone : il semble incomplet.", "Check your phone number: it looks incomplete.") : L("Ajoutez votre numéro de téléphone : beaucoup de recruteurs appellent directement.", "Add your phone number: many recruiters call directly."), "coord"],
    [2, t(S.city) ? 1 : 0, L("Indiquez votre ville : le recruteur voit tout de suite si vous êtes proche du poste.", "Add your city and state: recruiters see right away if you live nearby."), "coord"],
    [6, sum ? 1 : 0, L("Ajoutez un court profil (3 à 4 lignes) : qui vous êtes, ce que vous savez faire, ce que vous cherchez.", "Add a short summary (3 to 4 lines): who you are, what you do well, what you are looking for."), "resume"],
    [4, sum.length >= 150 && sum.length <= 600 ? 1 : 0, sum.length > 600 ? L("Votre profil est trop long : 3 à 4 lignes suffisent, gardez l'essentiel.", "Your summary is too long: 3 to 4 lines are enough, keep the essentials.") : L("Étoffez votre profil : en une seule phrase, le recruteur en apprend trop peu sur vous.", "Expand your summary: one sentence tells a recruiter too little about you."), "resume"],
    [10, exp.some((e) => t(e.role)) ? 1 : 0, L("Ajoutez au moins une expérience (emploi, stage, alternance, job d'été ou bénévolat).", "Add at least one job (work, internship, summer job or volunteering)."), "exp"],
    [3, exp.length && exp.every((e) => t(e.company)) ? 1 : 0, exp.length ? L("Indiquez le nom de l'entreprise pour chaque expérience.", "Add the company name for each job.") : "", "exp"],
    [5, exp.length && exp.every((e) => t(e.from) && t(e.to)) ? 1 : 0, exp.length ? L("Ajoutez les dates de début et de fin de chaque expérience : un trou dans les dates intrigue le recruteur.", "Add start and end dates for each job: gaps make recruiters wonder.") : "", "exp"],
    [10, exp.length ? avecDesc / exp.length : 0, exp.length ? L("Décrivez vos missions : 2 à 4 lignes par expérience, une mission par ligne, en commençant par un verbe (accueillir, gérer, préparer...).", "Describe your duties: 2 to 4 lines per job, one per line, starting with a verb (helped, managed, prepared...).") : "", "exp"],
    [5, /\d/.test(toutes) ? 1 : 0, exp.length ? L("Ajoutez des chiffres dans vos missions (nombre de clients par jour, taille de l'équipe, chiffre d'affaires...) : ils rendent votre expérience concrète.", "Add numbers to your duties (customers per day, team size, sales...): they make your experience concrete.") : "", "exp"],
    [10, edu.some((e) => t(e.degree)) ? 1 : 0, L("Ajoutez votre formation ou votre dernier diplôme, même sans diplôme obtenu (par exemple « Niveau bac »).", "Add your education or latest diploma, even if unfinished (for example “Some college”)."), "edu"],
    [4, edu.length && edu.every((e) => t(e.school) && (t(e.to) || t(e.from))) ? 1 : 0, edu.length ? L("Complétez votre formation avec l'école et l'année.", "Complete your education with the school and the year.") : "", "edu"],
    [8, skills.length >= 5 ? 1 : skills.length >= 3 ? 0.6 : skills.length ? 0.25 : 0, skills.length ? L("Ajoutez quelques compétences de plus (5 à 10) : logiciels, permis, savoir-faire du métier.", "Add a few more skills (5 to 10): software, licenses, job know-how.") : L("Ajoutez vos compétences (5 à 10) : logiciels, permis, savoir-faire du métier.", "Add your skills (5 to 10): software, licenses, job know-how."), "skills"],
    [4, langs.length ? 1 : 0, L("Ajoutez au moins une langue, même avec un niveau scolaire.", "Add at least one language, even at a basic level."), "langs"],
  ];
  let tot = 0, got = 0;
  R.forEach((r) => { tot += r[0]; got += r[0] * r[1]; });
  const n = Math.round((got / tot) * 100);
  const conseils = R.filter((r) => r[1] < 1 && r[2]).sort((a, b) => b[0] * (1 - b[1]) - a[0] * (1 - a[1])).slice(0, 3).map((r) => ({ texte: r[2], zone: r[3] }));
  const avis = n >= 90 ? L("Excellent CV, prêt à être envoyé.", "Excellent resume, ready to send.") : n >= 80 ? L("Très bon CV, encore quelques détails.", "Very good resume, just a few details left.") : n >= 55 ? L("Bon début, quelques points à améliorer.", "Good start, a few things to improve.") : L("Votre CV est encore incomplet.", "Your resume is still incomplete.");
  return { n, avis, conseils };
}
