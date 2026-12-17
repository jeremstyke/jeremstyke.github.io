// Lettre de motivation : la personne l'écrit (ou part du modèle), puis peut la faire reformuler par l'IA si elle veut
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
    if (!l.job.trim()) { setMsg("Indiquez d'abord le poste visé."); return; }
    const cv = cvStore.get();
    const base = { ...l, name: l.name || cv.name, contact: l.contact || [cv.city, cv.phone, cv.email].filter(Boolean).join("\n"), city: l.city || cv.city, rcpt: l.rcpt || l.company, profile: l.profile || cv.summary };
    const r = composerLettre(base);
    maj({ ...base, subject: r.subject, body: r.body });
    setMsg("Votre lettre est écrite à l'étape 2, juste en dessous. Relisez-la et modifiez-la pour qu'elle vous ressemble.");
  }
  // autre = true : nouvelle version à partir du texte d'origine (pas de la version déjà améliorée).
  async function reformuler(autre = false) {
    const source = autre && avant.current != null ? avant.current : l.body;
    if ((source || "").trim().length < 40) { setRwMsg("Écrivez d'abord votre lettre (quelques phrases au moins)."); return; }
    setRw(true); setRwMsg("Amélioration en cours...");
    const r = await reformulerLettre(source, l.name || cvStore.get().name, l.genre || ""); setRw(false);
    if (r.error || !r.text) { setRwMsg(r.error || "Réessayez."); return; }
    if (!autre) avant.current = l.body; maj({ body: r.text }); setAnnul(true);
    setRwMsg("C'est fait. Relisez et gardez ce qui vous ressemble." + (typeof r.left === "number" ? ` Il vous reste ${r.left} amélioration${r.left > 1 ? "s" : ""} aujourd'hui.` : ""));
  }
  async function pdf() {
    if (!l.body.trim()) { setRwMsg("Écrivez d'abord votre lettre."); return; }
    const nom = await demanderNom("Enregistrer ma lettre", ("Lettre de motivation " + (l.name || "").trim()).trim());
    if (nom === null) return;
    setPdfC(true);
    try { const { uri } = await Print.printToFileAsync({ html: lettreHtml(l, "pdf"), width: 595, height: 842 }); await partagerPdf(uri, nom, "Lettre de motivation"); stat("lettre_pdf", "/lettre"); }
    catch (e: any) { setRwMsg("Le PDF n'a pas pu être créé. Réessayez. (" + String(e?.message || e).slice(0, 80) + ")"); }
    setPdfC(false);
  }
  // Export Word (gratuit).
  async function word() {
    if (!l.body.trim()) { setRwMsg("Écrivez d'abord votre lettre."); return; }
    const nom = await demanderNom("Enregistrer ma lettre", ("Lettre de motivation " + (l.name || "").trim()).trim());
    if (nom === null) return;
    setWordC(true);
    try { await partagerWord(lettreDocx(l), nom, "Lettre de motivation"); stat("lettre_word", "/lettre"); }
    catch (e: any) { setRwMsg("Le fichier Word n'a pas pu être créé. Réessayez. (" + String(e?.message || e).slice(0, 80) + ")"); }
    setWordC(false);
  }
  const tons: [string, string][] = [["classique", "Classique"], ["dynamique", "Dynamique"], ["sobre", "Sobre"]];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <Aide style={{ marginBottom: 12, marginTop: 0 }}>Deux façons de faire : laissez CVLibre écrire une première version (étape 1), ou écrivez directement votre lettre (étape 2).</Aide>
        <Section titre="1. Écrire ma lettre automatiquement" ouvert={!l.body.trim()}>
          <Aide style={{ marginTop: 0, marginBottom: 10 }}>Répondez à ces questions : votre lettre est écrite à l'étape 2, prête à être relue.</Aide>
          <Champ label="Poste visé" value={l.job} onChangeText={(v) => maj({ job: v })} placeholder="Ex. agent d'accueil" />
          <Champ label="Entreprise" value={l.company} onChangeText={(v) => maj({ company: v })} placeholder="Ex. Hôtel du Parc" />
          <Champ label="Votre expérience et vos atouts" value={l.profile} onChangeText={(v) => maj({ profile: v })} multiline placeholder="À la première personne. Ex. Depuis 3 ans, je travaille à l'accueil d'un camping..." />
          <Champ label="Pourquoi cette entreprise ?" value={l.why} onChangeText={(v) => maj({ why: v })} multiline placeholder="Ex. Votre hôtel accueille une clientèle internationale et je parle anglais." />
          <Champ label="Disponibilité (facultatif)" value={l.dispo} onChangeText={(v) => maj({ dispo: v })} placeholder="Ex. dès le 5 janvier" />
          <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>Vous êtes</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {([["h", "Un homme"], ["f", "Une femme"]] as [string, string][]).map(([k, n]) => <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: l.genre === k }} onPress={() => maj({ genre: l.genre === k ? "" : k })} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: l.genre === k ? C.bleuFond : C.carte }}><Text style={{ color: l.genre === k ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>)}
          </View>
          <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>Ton</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {tons.map(([k, n]) => <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: l.tone === k }} onPress={() => maj({ tone: k })} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: l.tone === k ? C.bleuFond : C.carte }}><Text style={{ color: l.tone === k ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>)}
          </View>
          <Bouton titre="Écrire ma lettre" onPress={preparer} />
          {msg ? <Aide>{msg}</Aide> : null}
        </Section>

        <Carte>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre, marginBottom: 12 }}>2. Votre lettre</Text>
          <Champ label="Votre nom" value={l.name} onChangeText={(v) => maj({ name: v })} textContentType="name" />
          <Champ label="Vos coordonnées" value={l.contact} onChangeText={(v) => maj({ contact: v })} multiline placeholder={"Adresse\nTéléphone\nE-mail"} />
          <Champ label="Destinataire" value={l.rcpt} onChangeText={(v) => maj({ rcpt: v })} multiline placeholder={"Nom de l'entreprise\nAdresse"} />
          <Champ label="Ville (pour « Fait à ... »)" value={l.city} onChangeText={(v) => maj({ city: v })} />
          <Champ label="Objet" value={l.subject} onChangeText={(v) => maj({ subject: v })} placeholder="Candidature au poste de ..." />
          <Champ label="Texte de la lettre (écrivez-la ou modifiez-la ici)" value={l.body} onChangeText={(v) => maj({ body: v })} multiline style={{ minHeight: 260 }} />
        </Carte>

        <Carte>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre, marginBottom: 6 }}>3. Améliorer le texte avec l'IA</Text>
          <Aide style={{ marginTop: 0, marginBottom: 10 }}>Facultatif. Quand votre lettre est écrite, l'IA corrige les fautes et rend les phrases plus claires, sans rien inventer.</Aide>
          <Bouton titre={annul ? "Proposer une autre version" : "Améliorer mon texte avec l'IA"} type="contour" onPress={() => reformuler(annul)} charge={rw} />
          {annul ? <Bouton titre="Revenir à mon texte" type="lien" onPress={() => { if (avant.current != null) maj({ body: avant.current }); setAnnul(false); setRwMsg("Votre texte d'avant est de retour."); }} /> : null}
          <Aide>{rwMsg || "Votre texte est envoyé à un service d'IA, puis il n'est pas conservé. Gratuit, 10 fois par jour."}</Aide>
        </Carte>
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: ban ? 10 : ins.bottom + 10, backgroundColor: C.fond, borderTopWidth: 1, borderTopColor: C.traitFort }}>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Bouton titre="Télécharger en PDF" onPress={pdf} charge={pdfC} style={{ flex: 2 }} />
          <Bouton titre="Word" type="contour" onPress={word} charge={wordC} style={{ flex: 1 }} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
