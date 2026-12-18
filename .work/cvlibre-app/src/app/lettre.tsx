// Lettre de motivation : la personne l'écrit (ou part du modèle), puis peut la faire reformuler par l'IA si elle veut
import { L, EN, PAYS, PAGE } from "../lib/i18n";
import * as Print from "expo-print";
import { demanderNom, partagerPdf } from "../lib/pdf";
import { stat } from "../lib/stats";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { reformulerLettre } from "../lib/ia";
import { composerLettre, lettreHtml } from "../lib/cvhtml";
import { cvStore, lettreStore } from "../lib/store";
import { useBanniereVisible } from "../lib/pub";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Section } from "../lib/ui";
import { router } from "expo-router";
import { lettreDocx, partagerWord } from "../lib/word";

export default function Lettre() {
  useColorScheme(); // redessine l'écran quand le mode sombre change
  const ins = useSafeAreaInsets();
  const ban = useBanniereVisible();
  const [l, maj] = lettreStore.use();
  const [msg, setMsg] = useState(""), [rwMsg, setRwMsg] = useState(""), [rw, setRw] = useState(false), [pdfC, setPdfC] = useState(false), [wordC, setWordC] = useState(false);
  const avant = useRef<string | null>(null); const [annul, setAnnul] = useState(false);

  function preparer() {
    if (!l.job.trim()) { setMsg(L("Indiquez d'abord le poste visé.", "Enter the job title first.")); return; }
    const cv = cvStore.get();
    const base = { ...l, name: l.name || cv.name, contact: l.contact || [cv.city, cv.phone, cv.email].filter(Boolean).join("\n"), city: l.city || cv.city, rcpt: l.rcpt || l.company, profile: l.profile || cv.summary };
    const r = composerLettre(base);
    maj({ ...base, subject: r.subject, body: r.body });
    setMsg(L("Votre lettre est écrite à l'étape 2, juste en dessous. Relisez-la et modifiez-la pour qu'elle vous ressemble.", "Your letter is written in step 2, just below. Read it and edit it so it sounds like you."));
  }
  // autre = true : nouvelle version à partir du texte d'origine (pas de la version déjà améliorée).
  async function reformuler(autre = false) {
    const source = autre && avant.current != null ? avant.current : l.body;
    if ((source || "").trim().length < 40) { setRwMsg(L("Écrivez d'abord votre lettre (quelques phrases au moins).", "Write your letter first (at least a few sentences).")); return; }
    setRw(true); setRwMsg(L("Amélioration en cours...", "Improving..."));
    const r = await reformulerLettre(source, l.name || cvStore.get().name, l.genre || ""); setRw(false);
    if (r.error || !r.text) { setRwMsg(r.error || L("Réessayez.", "Please try again.")); return; }
    if (!autre) avant.current = l.body; maj({ body: r.text }); setAnnul(true);
    setRwMsg(L("C'est fait. Relisez et gardez ce qui vous ressemble.", "Done. Read it and keep what sounds like you.") + (typeof r.left === "number" ? L(` Il vous reste ${r.left} amélioration${r.left > 1 ? "s" : ""} aujourd'hui.`, ` You have ${r.left} ${r.left > 1 ? "improvements" : "improvement"} left today.`) : ""));
  }
  async function pdf() {
    if (!l.body.trim()) { setRwMsg(L("Écrivez d'abord votre lettre.", "Write your letter first.")); return; }
    const nom = await demanderNom(L("Enregistrer ma lettre", "Save my letter"), (L("Lettre de motivation ", "Cover letter ") + (l.name || "").trim()).trim());
    if (nom === null) return;
    setPdfC(true);
    try { const { uri } = await Print.printToFileAsync({ html: lettreHtml(l, "pdf"), width: PAGE.width, height: PAGE.height }); await partagerPdf(uri, nom, L("Lettre de motivation", "Cover letter")); stat("lettre_pdf", "/lettre"); }
    catch (e: any) { setRwMsg(L("Le PDF n'a pas pu être créé. Réessayez. (", "The PDF could not be created. Please try again. (") + String(e?.message || e).slice(0, 80) + ")"); }
    setPdfC(false);
  }
  // Export Word (gratuit).
  async function word() {
    if (!l.body.trim()) { setRwMsg(L("Écrivez d'abord votre lettre.", "Write your letter first.")); return; }
    const nom = await demanderNom(L("Enregistrer ma lettre", "Save my letter"), (L("Lettre de motivation ", "Cover letter ") + (l.name || "").trim()).trim());
    if (nom === null) return;
    setWordC(true);
    try { await partagerWord(lettreDocx(l), nom, L("Lettre de motivation", "Cover letter")); stat("lettre_word", "/lettre"); }
    catch (e: any) { setRwMsg(L("Le fichier Word n'a pas pu être créé. Réessayez. (", "The Word file could not be created. Please try again. (") + String(e?.message || e).slice(0, 80) + ")"); }
    setWordC(false);
  }
  const tons: [string, string][] = [["classique", L("Classique", "Professional")], ["dynamique", L("Dynamique", "Enthusiastic")], ["sobre", L("Sobre", "Short")]];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <Aide style={{ marginBottom: 12, marginTop: 0 }}>{L("Deux façons de faire : laissez CVLibre écrire une première version (étape 1), ou écrivez directement votre lettre (étape 2).", "Two ways to do it: let CVLibre write a first draft (step 1), or write your letter yourself (step 2).")}</Aide>
        <Section titre={L("1. Écrire ma lettre automatiquement", "1. Write my letter automatically")} ouvert={!l.body.trim()}>
          <Aide style={{ marginTop: 0, marginBottom: 10 }}>{L("Répondez à ces questions : votre lettre est écrite à l'étape 2, prête à être relue.", "Answer these questions: your letter is written in step 2, ready to read.")}</Aide>
          <Champ label={L("Poste visé", "Job title")} value={l.job} onChangeText={(v) => maj({ job: v })} placeholder={L("Ex. agent d'accueil", "E.g. Front Desk Agent")} />
          <Champ label={L("Entreprise", "Company")} value={l.company} onChangeText={(v) => maj({ company: v })} placeholder={L("Ex. Hôtel du Parc", "E.g. Park Hotel")} />
          <Champ label={L("Votre expérience et vos atouts", "Your experience and strengths")} value={l.profile} onChangeText={(v) => maj({ profile: v })} multiline placeholder={L("À la première personne. Ex. Depuis 3 ans, je travaille à l'accueil d'un camping...", "In the first person. E.g. For 3 years, I have worked at the front desk of a busy campground...")} />
          <Champ label={L("Pourquoi cette entreprise ?", "Why this company?")} value={l.why} onChangeText={(v) => maj({ why: v })} multiline placeholder={L("Ex. Votre hôtel accueille une clientèle internationale et je parle anglais.", "E.g. Your hotel welcomes guests from all over the world, and I speak Spanish.")} />
          <Champ label={L("Disponibilité (facultatif)", "Availability (optional)")} value={l.dispo} onChangeText={(v) => maj({ dispo: v })} placeholder={L("Ex. dès le 5 janvier", "E.g. starting January 5")} />
          <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>{L("Vous êtes", "You are")}</Text>
          {EN ? null : <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {([["h", "Un homme"], ["f", "Une femme"]] as [string, string][]).map(([k, n]) => <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: l.genre === k }} onPress={() => maj({ genre: l.genre === k ? "" : k })} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: l.genre === k ? C.bleuFond : C.carte }}><Text style={{ color: l.genre === k ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>)}
          </View>}
          <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>{L("Ton", "Tone")}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {tons.map(([k, n]) => <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: l.tone === k }} onPress={() => maj({ tone: k })} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: l.tone === k ? C.bleuFond : C.carte }}><Text style={{ color: l.tone === k ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>)}
          </View>
          <Bouton titre={L("Écrire ma lettre", "Write my letter")} onPress={preparer} />
          {msg ? <Aide>{msg}</Aide> : null}
        </Section>

        <Carte>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre, marginBottom: 12 }}>{L("2. Votre lettre", "2. Your letter")}</Text>
          <Champ label={L("Votre nom", "Your name")} value={l.name} onChangeText={(v) => maj({ name: v })} textContentType="name" />
          <Champ label={L("Vos coordonnées", "Your contact details")} value={l.contact} onChangeText={(v) => maj({ contact: v })} multiline placeholder={L("Adresse\nTéléphone\nE-mail", "City, State\nPhone\nEmail")} />
          <Champ label={L("Destinataire", "Recipient")} value={l.rcpt} onChangeText={(v) => maj({ rcpt: v })} multiline placeholder={L("Nom de l'entreprise\nAdresse", "Company name\nAddress")} />
          {EN ? null : <Champ label="Ville (pour « Fait à ... »)" value={l.city} onChangeText={(v) => maj({ city: v })} />}
          <Champ label={L("Objet", "Subject")} value={l.subject} onChangeText={(v) => maj({ subject: v })} placeholder={L("Candidature au poste de ...", "Application for the ... position")} />
          <Champ label={L("Texte de la lettre (écrivez-la ou modifiez-la ici)", "Letter text (write or edit it here)")} value={l.body} onChangeText={(v) => maj({ body: v })} multiline style={{ minHeight: 260 }} />
        </Carte>

        <Carte>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre, marginBottom: 6 }}>{L("3. Améliorer le texte avec l'IA", "3. Improve the text with AI")}</Text>
          <Aide style={{ marginTop: 0, marginBottom: 10 }}>{L("Facultatif. Quand votre lettre est écrite, l'IA corrige les fautes et rend les phrases plus claires, sans rien inventer.", "Optional. Once your letter is written, the AI fixes mistakes and makes sentences clearer, without making anything up.")}</Aide>
          <Bouton titre={annul ? L("Proposer une autre version", "Suggest another version") : L("Améliorer mon texte avec l'IA", "Improve my text with AI")} type="contour" onPress={() => reformuler(annul)} charge={rw} />
          {annul ? <Bouton titre={L("Revenir à mon texte", "Back to my text")} type="lien" onPress={() => { if (avant.current != null) maj({ body: avant.current }); setAnnul(false); setRwMsg(L("Votre texte d'avant est de retour.", "Your previous text is back.")); }} /> : null}
          <Aide>{rwMsg || L("Votre texte est envoyé à un service d'IA, puis il n'est pas conservé. Gratuit, 10 fois par jour.", "Your text is sent to an AI service, then it is not kept. Free, 10 times a day.")}</Aide>
        </Carte>
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: ban ? 10 : ins.bottom + 10, backgroundColor: C.fond, borderTopWidth: 1, borderTopColor: C.traitFort }}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Bouton titre={L("Télécharger en PDF", "Download PDF")} onPress={pdf} charge={pdfC} style={{ flex: 2 }} />
          <Bouton titre="Word" type="contour" onPress={word} charge={wordC} style={{ flex: 1 }} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
