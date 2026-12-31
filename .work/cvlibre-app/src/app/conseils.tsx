// Conseils et guides (31 déc 2026, demande de Jeremy) : des fiches courtes lisibles dans l'appli, puis le guide complet sur cvlibre.com.
// La pub native avancée (« Natif accueil ») est placée ici, entre les fiches, et jamais sur l'accueil (choix de Jeremy).
// Règle Apple 3.1.1 : aucune mention d'argent, de prix ou de paiement.
import { L, EN } from "../lib/i18n";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Fragment, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, surTheme } from "../lib/theme";
import { PubNative } from "../lib/pub";
import { stat } from "../lib/stats";

type Fiche = { id: string; emoji: string; titre: string; resume: string; points: string[]; lien?: string; action?: { titre: string; route: string } };

const FR: Fiche[] = [
  { id: "entretien", emoji: "🎤", titre: "Réussir son entretien d'embauche", resume: "Préparer, se présenter, répondre et conclure sans stress.",
    points: ["Relisez l'offre et votre CV : préparez un exemple concret pour chaque compétence demandée.", "Renseignez-vous sur l'entreprise (activité, clients, valeurs) en 15 minutes.", "Préparez une présentation de 2 minutes : qui vous êtes, ce que vous savez faire, pourquoi ce poste.", "Arrivez 10 minutes en avance, ou testez votre connexion pour une visio.", "Gardez 2 ou 3 questions à poser à la fin : missions, équipe, suite du recrutement."],
    lien: "https://cvlibre.com/blog/reussir-entretien-embauche/", action: { titre: "S'entraîner avec l'IA", route: "/entretien" } },
  { id: "questions", emoji: "💬", titre: "Les questions pièges", resume: "Défauts, salaire, « pourquoi vous ? » : les bonnes réponses.",
    points: ["« Vos défauts ? » : un vrai défaut, sans gravité pour le poste, et ce que vous faites pour l'améliorer.", "« Pourquoi vous ? » : 2 ou 3 atouts liés à l'offre, chacun avec un exemple.", "« Pourquoi avez-vous quitté votre poste ? » : restez positif, parlez de ce que vous cherchez.", "Salaire : donnez une fourchette réaliste, renseignée sur les offres du même métier.", "Un trou dans le CV : expliquez simplement ce que vous avez fait ou appris."],
    lien: "https://cvlibre.com/blog/entretien-embauche-questions/", action: { titre: "S'entraîner avec l'IA", route: "/entretien" } },
  { id: "recherche", emoji: "🧭", titre: "Organiser sa recherche d'emploi", resume: "Une méthode simple pour postuler plus et mieux.",
    points: ["Choisissez 1 ou 2 métiers cibles et une zone (le rayon en km dans Offres d'emploi).", "Adaptez le titre et le profil du CV à chaque type de poste.", "Fixez-vous un rythme : par exemple 5 candidatures soignées par semaine.", "Notez chaque candidature dans « Mes candidatures » pour savoir quand relancer.", "Activez l'alerte du matin ou par e-mail pour postuler parmi les premiers."],
    lien: "https://cvlibre.com/blog/organiser-sa-recherche-d-emploi/", action: { titre: "Voir les offres d'emploi", route: "/offres" } },
  { id: "francetravail", emoji: "🏛️", titre: "S'inscrire à France Travail", resume: "Les étapes et les documents à préparer.",
    points: ["L'inscription se fait en ligne sur francetravail.fr, rubrique « S'inscrire, se réinscrire ».", "Préparez votre carte Vitale (numéro de sécurité sociale), votre RIB, votre CV et les documents sur vos derniers emplois.", "Pour une première inscription, un rendez-vous avec un conseiller vous est proposé ensuite.", "Certaines personnes sont inscrites automatiquement : vérifiez votre situation sur francetravail.fr.", "En cas de doute, le 3949 répond aux questions sur l'inscription."],
    lien: "https://cvlibre.com/blog/inscription-france-travail/" },
  { id: "cv", emoji: "📄", titre: "Un CV que les recruteurs lisent", resume: "Une page, claire, adaptée à l'offre.",
    points: ["Un titre de CV qui reprend le nom du poste visé.", "Un profil de 3 lignes : votre métier, vos points forts, ce que vous cherchez.", "Des expériences avec des verbes d'action et des résultats concrets.", "Les compétences demandées dans l'offre, avec les mêmes mots.", "Relisez l'orthographe et exportez en PDF."],
    lien: "https://cvlibre.com/blog/comment-faire-un-cv/", action: { titre: "Modifier mon CV", route: "/cv" } },
  { id: "lettre", emoji: "✍️", titre: "Lettre et mail de candidature", resume: "Court, personnalisé, avec un objet clair.",
    points: ["Objet du mail : « Candidature : nom du poste, votre prénom et nom ».", "3 paragraphes : vous, eux, ce que vous apportez ensemble.", "Citez un détail précis de l'entreprise ou de l'offre.", "Joignez le CV en PDF avec un nom de fichier propre (Prenom-Nom-CV.pdf).", "Terminez par une proposition d'échange."],
    lien: "https://cvlibre.com/mail-de-candidature/", action: { titre: "Écrire ma lettre", route: "/lettre" } },
  { id: "spontanee", emoji: "🚪", titre: "La candidature spontanée", resume: "Pour accéder aux postes qui ne sont pas encore publiés.",
    points: ["Visez des entreprises proches de chez vous, dans votre métier.", "Adressez-vous à une personne précise (responsable ou recruteur) quand c'est possible.", "Dites quel type de poste vous cherchez et ce que vous savez faire.", "Proposez un court échange plutôt que de demander « un emploi ».", "Relancez une fois, une semaine plus tard."], lien: "https://cvlibre.com/blog/candidature-spontanee/" },
  { id: "relance", emoji: "🔁", titre: "Relancer sans déranger", resume: "Quand et comment relancer après une candidature ou un entretien.",
    points: ["Après une candidature : relancez au bout de 7 à 10 jours.", "Après un entretien : un mail de remerciement le jour même ou le lendemain.", "Restez court : rappelez le poste, votre motivation, votre disponibilité.", "Une relance suffit, deux au maximum.", "CVLibre vous rappelle le jour où relancer dans « Mes candidatures »."],
    lien: "https://cvlibre.com/blog/relancer-une-candidature/", action: { titre: "Mes candidatures", route: "/candidatures" } },
];

const US: Fiche[] = [
  { id: "interview", emoji: "🎤", titre: "Ace your job interview", resume: "Prepare, introduce yourself, answer and close with confidence.",
    points: ["Reread the job post and your resume: prepare one real example per required skill.", "Spend 15 minutes learning about the company.", "Prepare a 2-minute introduction: who you are, what you do well, why this job.", "Arrive 10 minutes early, or test your connection for a video call.", "Keep 2 or 3 questions for the end: tasks, team, next steps."],
    action: { titre: "Practice with AI", route: "/entretien" } },
  { id: "tricky", emoji: "💬", titre: "Tricky questions", resume: "Weaknesses, pay, \"why you?\": good answers.",
    points: ["\"Your weakness?\": a real one, not critical for the job, and how you work on it.", "\"Why you?\": 2 or 3 strengths tied to the job, each with an example.", "\"Why did you leave?\": stay positive and talk about what you want next.", "Pay: give a realistic range based on similar jobs.", "A gap in your resume: explain simply what you did or learned."],
    action: { titre: "Practice with AI", route: "/entretien" } },
  { id: "search", emoji: "🧭", titre: "Organize your job search", resume: "A simple method to apply more and better.",
    points: ["Pick 1 or 2 target jobs and an area (use the distance filter in Jobs).", "Adapt your resume title and summary to each kind of job.", "Set a pace, for example 5 good applications a week.", "Track every application in \"My applications\" to know when to follow up.", "Turn on the morning or email alert to apply early."],
    action: { titre: "See jobs", route: "/offres" } },
  { id: "resume", emoji: "📄", titre: "A resume recruiters read", resume: "One page, clear, tailored to the job.",
    points: ["A title that matches the job you want.", "A 3-line summary: your job, your strengths, what you are looking for.", "Experience with action verbs and concrete results.", "The skills from the job post, with the same words.", "Proofread and export to PDF."],
    action: { titre: "Edit my resume", route: "/cv" } },
  { id: "follow", emoji: "🔁", titre: "Follow up the right way", resume: "When and how to follow up.",
    points: ["After applying: follow up after 7 to 10 days.", "After an interview: a thank-you email the same day or the next.", "Keep it short: the job, your interest, your availability.", "One follow-up is enough, two at most.", "CVLibre reminds you on the day in \"My applications\"."],
    action: { titre: "My applications", route: "/candidatures" } },
];

function CarteFiche({ f }: { f: Fiche }) {
  const [o, setO] = useState(false);
  return (
    <View style={st.carte}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: o }} onPress={() => { if (!o) stat("conseil_ouvert", "/conseils", f.id); setO(!o); }} style={({ pressed }) => [st.tete, pressed && { opacity: 0.85 }]}>
        <View style={st.emoji}><Text style={{ fontSize: 24 }}>{f.emoji}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={st.titre}>{f.titre}</Text>
          <Text style={st.resume}>{f.resume}</Text>
        </View>
        <Text style={st.plus}>{o ? "−" : "+"}</Text>
      </Pressable>
      {o ? (
        <View style={{ marginTop: 12 }}>
          {f.points.map((p, i) => (
            <View key={i} style={st.point}><View style={st.num}><Text style={st.numT}>{i + 1}</Text></View><Text style={st.pointT}>{p}</Text></View>
          ))}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 }}>
            {f.action ? <Pressable accessibilityRole="button" onPress={() => router.push(f.action!.route as any)} style={({ pressed }) => [st.btn, pressed && { opacity: 0.85 }]}><Text style={st.btnT}>{f.action.titre}</Text></Pressable> : null}
            {f.lien ? <Pressable accessibilityRole="link" onPress={() => { stat("conseil_guide", "/conseils", f.id); WebBrowser.openBrowserAsync(f.lien!, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET, controlsColor: "#1f4fd8", dismissButtonStyle: "close" }).catch(() => {}); }} style={({ pressed }) => [st.btn2, pressed && { opacity: 0.85 }]}><Text style={st.btn2T}>{L("Lire le guide complet", "Read the full guide")}</Text></Pressable> : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function Conseils() {
  const ins = useSafeAreaInsets();
  const liste = EN ? US : FR;
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 90 }}>
      <Text style={st.intro}>{L("Des conseils courts et concrets pour trouver un emploi plus vite. Touchez une fiche pour l'ouvrir.", "Short, practical tips to find a job faster. Tap a card to open it.")}</Text>
      {liste.map((f, i) => (
        <Fragment key={f.id}>
          <CarteFiche f={f} />
          {i === 2 ? <View style={{ marginBottom: 14 }}><PubNative /></View> : null}
        </Fragment>
      ))}
    </ScrollView>
  );
}

const fabrique = () => StyleSheet.create({
  intro: { fontSize: 16, color: C.encre2, lineHeight: 23, marginBottom: 16 },
  carte: { backgroundColor: C.carte, borderRadius: 20, padding: 16, marginBottom: 14, shadowColor: C.ombre, shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  tete: { flexDirection: "row", alignItems: "center", gap: 14 },
  emoji: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.bleuPale, alignItems: "center", justifyContent: "center" },
  titre: { fontSize: 17, fontWeight: "800", color: C.encre },
  resume: { fontSize: 14, color: C.encre2, marginTop: 2, lineHeight: 19 },
  plus: { fontSize: 26, color: C.bleu, fontWeight: "700", marginLeft: 4 },
  point: { flexDirection: "row", gap: 12, marginBottom: 12, alignItems: "flex-start" },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.bleuFond, alignItems: "center", justifyContent: "center", marginTop: 1 },
  numT: { color: "#fff", fontWeight: "800", fontSize: 13 },
  pointT: { flex: 1, fontSize: 15.5, color: C.encre, lineHeight: 22 },
  btn: { backgroundColor: C.bleuFond, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 16 },
  btnT: { color: "#fff", fontWeight: "800", fontSize: 15 },
  btn2: { backgroundColor: C.bleuPale, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 16 },
  btn2T: { color: C.bleu, fontWeight: "800", fontSize: 15 },
});
let st = fabrique();
surTheme(() => { st = fabrique(); });
