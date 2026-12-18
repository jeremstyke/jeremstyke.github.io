// Mes candidatures (16 déc 2026) : où j'ai postulé, quand relancer, avec un rappel sur le téléphone le jour de la relance.
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useUtilisateur } from "../lib/compte";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { activerNotif, ajouterJours, aRelancer, aujourdhui, candidatures, dateRelance, DELAIS, frDate, lireDate, notifActives, planifier, STATUTS, useRappelMail, type Cand, type Statut } from "../lib/candidatures";
import { C, R, sombre, surTheme } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Contact } from "../lib/ui";

function Puce({ texte, actif, onPress }: { texte: string; actif: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: actif }} onPress={onPress} style={[st.puce, actif && { backgroundColor: C.bleuFond, borderColor: C.bleuFond }]}>
      <Text style={[st.puceT, actif && { color: C.blanc }]}>{texte}</Text>
    </Pressable>
  );
}

function Ligne({ x }: { x: Cand }) {
  const d = dateRelance(x), due = aRelancer(x);
  const statut = STATUTS.find(([k]) => k === x.st)?.[1] || "";
  function changerStatut() {
    Alert.alert(L("Où en est cette candidature ?", "Where does this application stand?"), `${x.co}: ${x.job}`, [
      ...STATUTS.map(([k, l]) => ({ text: (k === x.st ? "✓ " : "") + l, onPress: () => candidatures.modifier(x.id, { st: k as Statut }) })),
      { text: L("Supprimer", "Delete"), style: "destructive" as const, onPress: () => Alert.alert(L("Supprimer cette candidature ?", "Delete this application?"), L("C'est définitif.", "This cannot be undone."), [{ text: L("Annuler", "Cancel"), style: "cancel" }, { text: L("Supprimer", "Delete"), style: "destructive", onPress: () => candidatures.retirer(x.id) }]) },
      { text: L("Annuler", "Cancel"), style: "cancel" as const },
    ]);
  }
  return (
    <Carte style={due ? { borderWidth: 2, borderColor: "#f5a623" } : undefined}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={st.co}>{x.co}</Text>
          <Text style={st.job}>{x.job}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={L("Statut : ", "Status: ") + statut + L(". Changer le statut", ". Change status")} onPress={changerStatut}
          style={{ backgroundColor: coulStatut(x.st)[0], paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 }}>
          <Text maxFontSizeMultiplier={1.3} style={{ color: coulStatut(x.st)[1], fontWeight: "800", fontSize: 14 }}>{statut}</Text>
        </Pressable>
      </View>
      <Text style={st.meta}>{L("Envoyée le ", "Applied on ")}{frDate(x.date)}</Text>
      {d ? <Text style={[st.meta, due && { color: C.alerteFonce, fontWeight: "800" }]}>{due ? L("🔔 À relancer maintenant", "🔔 Follow up now") : L(`Relance prévue le ${frDate(d)}`, `Follow-up planned on ${frDate(d)}`)}</Text> : null}
      {x.note ? <Text style={[st.meta, { fontStyle: "italic" }]}>{x.note}</Text> : null}
      <View style={{ flexDirection: "row", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
        {due ? <Bouton titre={L("J'ai relancé", "I followed up")} onPress={() => candidatures.modifier(x.id, { st: "relancee", relance: ajouterJours(aujourdhui(), 7) })} style={{ flexGrow: 1 }} /> : null}
        <Bouton titre={L("Changer le statut", "Change status")} type="contour" onPress={changerStatut} style={{ flexGrow: 1 }} />
        {x.st !== "refus" && x.st !== "offre" ? <Bouton titre={L("✉️ E-mail de relance", "✉️ Follow-up email")} type="lien" onPress={() => mailRelance(x)} /> : null}
        {x.url ? <Bouton titre={L("Voir l'annonce", "View job posting")} type="lien" onPress={() => Linking.openURL(/^https?:\/\//.test(x.url) ? x.url : "https://" + x.url).catch(() => {})} /> : null}
      </View>
    </Carte>
  );
}


// Couleur du badge de statut (16 déc 2026, Jeremy : le statut doit se voir) : [fond, texte]
const COUL_STATUT_CLAIR: Record<string, [string, string]> = {
  envoyee: ["#e6ecfb", "#173ba3"], relancee: ["#fde8cf", "#8a4b00"], entretien: ["#dff3e6", "#166534"], offre: ["#fff1c2", "#7a5200"], refus: ["#eceef2", "#4b5563"],
};
const COUL_STATUT_SOMBRE: Record<string, [string, string]> = {
  envoyee: ["#1d2a45", "#9db8ff"], relancee: ["#3a2612", "#ffc27a"], entretien: ["#15301f", "#7ddca0"], offre: ["#352b10", "#f5d36b"], refus: ["#262c36", "#b3bcc9"],
};
const coulStatut = (s: string) => { const t = sombre ? COUL_STATUT_SOMBRE : COUL_STATUT_CLAIR; return t[s] || t.envoyee; };

// E-mail de relance prérempli (16 déc 2026, demande de Jeremy) : s'ouvre dans l'app Mail, à relire avant d'envoyer.
function mailRelance(x: Cand) {
  const entretien = x.st === "entretien";
  if (EN) {
    const s2 = entretien ? `Following up: ${x.job} interview` : `Following up on my application: ${x.job}`;
    const t2 = entretien
      ? `Hello,\n\nThank you again for our interview for the ${x.job} position at ${x.co}. I am still very interested in the role. Could you let me know where you are in the hiring process?\n\nPlease let me know if you need any additional information.\n\nBest regards,\n`
      : `Hello,\n\nI am following up on my application for the ${x.job} position, sent on ${frDate(x.date)}. I am still very interested in the role and would welcome the chance to talk with you.\n\nCould you let me know where you are in the hiring process?\n\nBest regards,\n`;
    Linking.openURL(`mailto:?subject=${encodeURIComponent(s2)}&body=${encodeURIComponent(t2)}`).catch(() => Alert.alert("No mail app", "No email app is set up on this phone."));
    return;
  }
  const sujet = entretien ? `Candidature au poste de ${x.job} : suite à notre entretien` : `Candidature au poste de ${x.job}`;
  const texte = entretien
    ? `Bonjour,\n\nJe vous remercie encore pour notre entretien pour le poste de ${x.job} chez ${x.co}. Ce poste m'intéresse toujours vivement : pourriez-vous me dire où en est votre recrutement ?\n\nJe reste à votre disposition pour toute information complémentaire.\n\nBien cordialement,\n`
    : `Bonjour,\n\nJe me permets de revenir vers vous au sujet de ma candidature au poste de ${x.job}, envoyée le ${frDate(x.date)}. Ce poste m'intéresse toujours beaucoup et je serais ravi(e) d'échanger avec vous pour vous présenter ma motivation.\n\nPourriez-vous me dire où en est votre recrutement ?\n\nBien cordialement,\n`;
  Linking.openURL(`mailto:?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte)}`).catch(() => Alert.alert("Aucune messagerie", "Aucune app de messagerie n'est configurée sur ce téléphone."));
}

export default function Candidatures() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const liste = candidatures.use();
  const [co, setCo] = useState(""), [job, setJob] = useState(""), [date, setDate] = useState(frDate(aujourdhui())), [delay, setDelay] = useState(7), [url, setUrl] = useState(""), [note, setNote] = useState("");
  const [form, setForm] = useState(false);
  const [notif, setNotif] = useState(false);
  const u = useUtilisateur();
  const [rappel, setRappel] = useRappelMail();
  useEffect(() => { notifActives().then(setNotif); candidatures.pret().then(() => planifier().catch(() => {})); }, []);

  function ajouter() {
    const d = lireDate(date);
    if (!co.trim() || !job.trim()) { Alert.alert(L("Il manque une info", "Missing information"), L("Indiquez l'entreprise et le poste.", "Enter the company and the job title.")); return; }
    if (!d) { Alert.alert(L("Date à vérifier", "Check the date"), L("Écrivez la date comme ceci : 16/12/2026.", "Write the date like this: 12/16/2026.")); return; }
    candidatures.ajouter({ co: co.trim(), job: job.trim(), date: d, delay, url: url.trim(), note: note.trim(), st: "envoyee" });
    setCo(""); setJob(""); setUrl(""); setNote(""); setDate(frDate(aujourdhui())); setForm(false);
  }
  async function basculer(on: boolean) {
    const ok = await activerNotif(on);
    if (!ok) { Alert.alert(L("Notifications refusées", "Notifications blocked"), L("Pour recevoir le rappel, autorisez les notifications de CVLibre dans Réglages.", "To get the reminder, allow notifications for CVLibre in Settings."), [{ text: L("Plus tard", "Later"), style: "cancel" }, { text: L("Ouvrir Réglages", "Open Settings"), onPress: () => Linking.openSettings().catch(() => {}) }]); setNotif(false); return; }
    setNotif(on);
  }

  const dues = liste.filter(aRelancer);
  const autres = liste.filter((x) => !aRelancer(x));
  const ent = liste.filter((x) => x.st === "entretien").length;

  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
      <Text style={{ fontSize: 16, color: C.encre2, lineHeight: 22, marginBottom: 14 }}>{L("Notez où vous avez postulé. CVLibre vous dit quand relancer, pour ne laisser filer aucune réponse.", "Keep track of where you applied. CVLibre tells you when to follow up, so you never miss an answer.")}</Text>

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
        {[[liste.length, L("Candidatures", "Applications")], [dues.length, L("À relancer", "To follow up")], [ent, L("Entretiens", "Interviews")]].map(([n, l]) => (
          <View key={l as string} style={st.stat}><Text style={st.statN}>{n}</Text><Text style={st.statL}>{l}</Text></View>
        ))}
      </View>

      <Carte>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: C.encre, lineHeight: 22 }}>{L("🔔 Me prévenir le jour de la relance", "🔔 Remind me on follow-up day")}</Text>
          <Switch value={notif} onValueChange={basculer} trackColor={{ true: C.bleu }} accessibilityLabel={L("Me prévenir le jour de la relance", "Remind me on follow-up day")} />
        </View>
        <Aide>{L("Une notification à 9 h sur ce téléphone. Rien n'est envoyé sur Internet.", "A notification at 9 a.m. on this phone. Nothing is sent over the internet.")}</Aide>
      </Carte>

      <Carte>
        {u ? (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: "700", color: C.encre, lineHeight: 22 }}>{L("📧 Recevoir aussi un e-mail le jour de la relance", "📧 Also email me on follow-up day")}</Text>
              <Switch value={rappel} onValueChange={(on) => { setRappel(on).then((ok) => { if (!ok) Alert.alert(L("Pas enregistré", "Not saved"), L("Vérifiez votre connexion Internet et réessayez.", "Check your internet connection and try again.")); }); }} trackColor={{ true: C.bleu }} accessibilityLabel={L("Recevoir aussi un e-mail le jour de la relance", "Also email me on follow-up day")} />
            </View>
            <Aide>{L(`✓ Connecté (${u.email}) : vos candidatures sont aussi sur cvlibre.com/candidatures.`, `✓ Signed in (${u.email}): your applications are also on cvlibre.com/en/application-tracker.`)}</Aide>
          </>
        ) : (
          <>
            <Text style={{ fontSize: 16, fontWeight: "700", color: C.encre, lineHeight: 22 }}>{L("📧 Un e-mail le jour de la relance, et vos candidatures aussi sur cvlibre.com", "📧 An email on follow-up day, and your applications on cvlibre.com too")}</Text>
            <Aide>{L("Avec un compte CVLibre gratuit, sans mot de passe.", "With a free CVLibre account, no password.")}</Aide>
            <Bouton titre={L("Me connecter", "Sign in")} type="contour" onPress={() => router.push("/connexion")} style={{ marginTop: 10 }} />
          </>
        )}
      </Carte>

      {form ? (
        <Carte>
          <Champ label={L("Entreprise", "Company")} value={co} onChangeText={setCo} placeholder={L("Ex. : Boulangerie Martin", "E.g. Riverside Bakery")} autoCapitalize="words" />
          <Champ label={L("Poste", "Job title")} value={job} onChangeText={setJob} placeholder={L("Ex. : Vendeur ou vendeuse", "E.g. Sales Associate")} />
          <Champ label={L("Envoyée le", "Applied on")} value={date} onChangeText={setDate} placeholder={L("16/12/2026", "12/16/2026")} keyboardType="numbers-and-punctuation" />
          <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>{L("Relancer après", "Follow up after")}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {DELAIS.map(([n, l]) => <Puce key={n} texte={l} actif={delay === n} onPress={() => setDelay(n)} />)}
          </View>
          <Champ label={L("Lien de l'annonce (facultatif)", "Job posting link (optional)")} value={url} onChangeText={setUrl} placeholder="https://..." autoCapitalize="none" keyboardType="url" />
          <Champ label={L("Note (facultatif)", "Note (optional)")} value={note} onChangeText={setNote} placeholder={L("Ex. : contact Mme Durand", "E.g. contact: Ms. Johnson")} />
          <Bouton titre={L("Ajouter la candidature", "Add application")} onPress={ajouter} />
          <Bouton titre={L("Annuler", "Cancel")} type="lien" onPress={() => setForm(false)} />
        </Carte>
      ) : <Bouton titre={L("+ Ajouter une candidature", "+ Add an application")} onPress={() => setForm(true)} style={{ marginBottom: 14 }} />}
      <Bouton titre={L("Comment relancer ? Conseils et modèle", "How to follow up? Tips and template")} type="lien" onPress={() => Linking.openURL(EN ? "https://cvlibre.com/en/thank-you-email-after-interview/?src=app" : "https://cvlibre.com/relance-apres-entretien/?src=app").catch(() => {})} style={{ alignSelf: "center", marginTop: -6, marginBottom: 10 }} />

      {dues.length ? <Text style={st.h}>{L("À relancer", "To follow up")}</Text> : null}
      {dues.map((x) => <Ligne key={x.id} x={x} />)}
      {autres.length ? <Text style={st.h}>{L("Mes candidatures", "My applications")}</Text> : null}
      {autres.map((x) => <Ligne key={x.id} x={x} />)}
      {!liste.length ? <Aide style={{ textAlign: "center", marginTop: 8 }}>{L("Aucune candidature pour l'instant. Ajoutez la première dès que vous envoyez votre CV.", "No applications yet. Add the first one as soon as you send your resume.")}</Aide> : null}

      <Contact style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

const fabrique_st = () => StyleSheet.create({
  stat: { flex: 1, backgroundColor: C.carte, borderRadius: R, paddingVertical: 12, alignItems: "center" },
  statN: { fontSize: 24, fontWeight: "900", color: C.bleu },
  statL: { fontSize: 12, color: C.encre2, marginTop: 2, textAlign: "center" },
  puce: { borderWidth: 1.5, borderColor: C.trait, borderRadius: 999, paddingVertical: 9, paddingHorizontal: 14, backgroundColor: C.carte },
  puceT: { fontSize: 15, fontWeight: "700", color: C.encre },
  h: { fontSize: 19, fontWeight: "800", color: C.encre, marginTop: 6, marginBottom: 10 },
  co: { fontSize: 18, fontWeight: "800", color: C.encre },
  job: { fontSize: 16, color: C.encre, marginTop: 2 },
  meta: { fontSize: 14, color: C.encre2, marginTop: 4, lineHeight: 20 },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });

