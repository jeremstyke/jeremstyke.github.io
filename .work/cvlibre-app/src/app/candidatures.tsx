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
import { PubNative } from "../lib/pub";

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
  // 31 déc 2026 (Jeremy : « il faut faire plus joli ») : carte sobre, initiale de l'entreprise, statut en couleur, actions en pied de carte
  const [fond, texte] = coulStatut(x.st);
  return (
    <View style={[st.carte, due && { borderColor: "#f5a623", borderWidth: 1.5 }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={[st.init, { backgroundColor: fond }]}><Text style={[st.initT, { color: texte }]}>{(x.co || "?").trim().charAt(0).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={st.job} numberOfLines={2}>{x.job}</Text>
          <Text style={st.co} numberOfLines={1}>{x.co}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={L("Statut : ", "Status: ") + statut + L(". Changer le statut", ". Change status")} onPress={changerStatut} hitSlop={6}
          style={{ backgroundColor: fond, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
          <Text maxFontSizeMultiplier={1.3} style={{ color: texte, fontWeight: "700", fontSize: 13 }}>{statut} ▾</Text>
        </Pressable>
      </View>
      <View style={st.infos}>
        <Text style={st.meta}>{L("Envoyée le ", "Applied on ")}{frDate(x.date)}</Text>
        {d ? <Text style={[st.meta, due && { color: C.alerteFonce, fontWeight: "700" }]}>{due ? L("🔔 À relancer aujourd'hui", "🔔 Follow up today") : L(`Relance le ${frDate(d)}`, `Follow up on ${frDate(d)}`)}</Text> : null}
      </View>
      {x.note ? <Text style={[st.meta, { marginTop: 6 }]} numberOfLines={2}>{x.note}</Text> : null}
      {due ? <Bouton titre={L("J'ai relancé", "I followed up")} onPress={() => candidatures.modifier(x.id, { st: "relancee", relance: ajouterJours(aujourdhui(), 7) })} style={{ marginTop: 12 }} /> : null}
      <View style={st.pied}>
        {x.st !== "refus" && x.st !== "offre" ? <Pressable onPress={() => mailRelance(x)} hitSlop={6}><Text style={st.lien}>{L("E-mail de relance", "Follow-up email")}</Text></Pressable> : null}
        {x.url ? <Pressable onPress={() => Linking.openURL(/^https?:\/\//.test(x.url) ? x.url : "https://" + x.url).catch(() => {})} hitSlop={6}><Text style={st.lien}>{L("Voir l'annonce", "View posting")}</Text></Pressable> : null}
        <Pressable onPress={changerStatut} hitSlop={6}><Text style={[st.lien, { color: C.encre2 }]}>{L("Modifier", "Edit")}</Text></Pressable>
      </View>
    </View>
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
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
        {[[liste.length, L("Envoyées", "Sent"), C.bleu], [dues.length, L("À relancer", "To follow up"), dues.length ? "#c2410c" : C.encre2], [ent, L("Entretiens", "Interviews"), "#166534"]].map(([n, l, c]) => (
          <View key={l as string} style={st.stat}><Text style={[st.statN, { color: c as string }]}>{n as number}</Text><Text style={st.statL}>{l as string}</Text></View>
        ))}
      </View>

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
      {/* 31 déc 2026 (Jeremy) : une pub native toutes les 5 candidatures, comme dans les offres d'emploi */}
      {dues.map((x, i) => <View key={x.id}><Ligne x={x} />{(i + 1) % 5 === 0 ? <View style={{ marginBottom: 10 }}><PubNative /></View> : null}</View>)}
      {autres.length ? <Text style={st.h}>{L("Mes candidatures", "My applications")}</Text> : null}
      {autres.map((x, i) => <View key={x.id}><Ligne x={x} />{(dues.length + i + 1) % 5 === 0 ? <View style={{ marginBottom: 10 }}><PubNative /></View> : null}</View>)}
      {!liste.length ? (
        <View style={[st.carte, { alignItems: "center", paddingVertical: 28 }]}>
          <Text style={{ fontSize: 34 }}>📬</Text>
          <Text style={[st.job, { marginTop: 8, textAlign: "center" }]}>{L("Aucune candidature pour l'instant", "No applications yet")}</Text>
          <Text style={[st.meta, { textAlign: "center", marginTop: 6 }]}>{L("Postulez à une offre ou ajoutez une candidature : CVLibre vous dira quand relancer.", "Apply to a job or add an application: CVLibre will tell you when to follow up.")}</Text>
          <Bouton titre={L("Voir les offres d'emploi", "See jobs")} type="contour" onPress={() => router.push("/offres")} style={{ marginTop: 14, alignSelf: "stretch" }} />
        </View>
      ) : null}

      <Text style={st.h}>{L("Rappels", "Reminders")}</Text>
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


      <Contact style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

const fabrique_st = () => StyleSheet.create({
  stat: { flex: 1, backgroundColor: C.carte, borderRadius: 14, borderWidth: 1, borderColor: C.trait, paddingVertical: 14, alignItems: "center" },
  statN: { fontSize: 26, fontWeight: "800" },
  statL: { fontSize: 12.5, color: C.encre2, marginTop: 2, textAlign: "center" },
  puce: { borderWidth: 1, borderColor: C.trait, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: C.carte },
  puceT: { fontSize: 15, fontWeight: "600", color: C.encre },
  h: { fontSize: 18, fontWeight: "800", color: C.encre, marginTop: 10, marginBottom: 10 },
  carte: { backgroundColor: C.carte, borderRadius: 14, borderWidth: 1, borderColor: C.trait, padding: 16, marginBottom: 10 },
  init: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  initT: { fontSize: 18, fontWeight: "800" },
  job: { fontSize: 16.5, fontWeight: "700", color: C.encre, lineHeight: 21 },
  co: { fontSize: 14, color: C.encre2, marginTop: 2 },
  infos: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 6, marginTop: 12 },
  meta: { fontSize: 13.5, color: C.encre2, lineHeight: 19 },
  pied: { flexDirection: "row", flexWrap: "wrap", gap: 18, marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.trait },
  lien: { fontSize: 14.5, fontWeight: "700", color: C.bleu },
});
let st = fabrique_st();
surTheme(() => { st = fabrique_st(); });

