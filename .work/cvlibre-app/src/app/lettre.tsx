// Lettre de motivation : la personne l'écrit (ou part du modèle), puis peut la faire reformuler par l'IA si elle veut
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { reformulerLettre } from "../lib/ia";
import { composerLettre, lettreHtml } from "../lib/cvhtml";
import { cvStore, lettreStore } from "../lib/store";
import { C } from "../lib/theme";
import { Aide, Bouton, Carte, Champ, Section } from "../lib/ui";

export default function Lettre() {
  const ins = useSafeAreaInsets();
  const [l, maj] = lettreStore.use();
  const [msg, setMsg] = useState(""), [rwMsg, setRwMsg] = useState(""), [rw, setRw] = useState(false), [pdfC, setPdfC] = useState(false);
  const avant = useRef<string | null>(null); const [annul, setAnnul] = useState(false);

  function preparer() {
    if (!l.job.trim()) { setMsg("Indiquez d'abord le poste visé."); return; }
    const cv = cvStore.get();
    const base = { ...l, name: l.name || cv.name, contact: l.contact || [cv.city, cv.phone, cv.email].filter(Boolean).join("\n"), city: l.city || cv.city, rcpt: l.rcpt || l.company, profile: l.profile || cv.summary };
    const r = composerLettre(base);
    maj({ ...base, subject: r.subject, body: r.body });
    setMsg("Votre lettre est prête ci-dessous. Modifiez-la pour qu'elle vous ressemble.");
  }
  async function reformuler() {
    if ((l.body || "").trim().length < 40) { setRwMsg("Écrivez d'abord votre lettre (quelques phrases au moins)."); return; }
    setRw(true); setRwMsg("Reformulation...");
    const r = await reformulerLettre(l.body); setRw(false);
    if (r.error || !r.text) { setRwMsg(r.error || "Réessayez."); return; }
    avant.current = l.body; maj({ body: r.text }); setAnnul(true);
    setRwMsg("C'est reformulé. Relisez et gardez ce qui vous ressemble." + (typeof r.left === "number" ? ` Il vous reste ${r.left} reformulation${r.left > 1 ? "s" : ""} aujourd'hui.` : ""));
  }
  async function pdf() {
    if (!l.body.trim()) { setRwMsg("Écrivez d'abord votre lettre."); return; }
    setPdfC(true);
    try { const { uri } = await Print.printToFileAsync({ html: lettreHtml(l, "pdf"), width: 595, height: 842 }); if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: "Lettre de motivation" }); } catch {}
    setPdfC(false);
  }
  const tons: [string, string][] = [["classique", "Classique"], ["dynamique", "Dynamique"], ["sobre", "Sobre"]];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 110 }} keyboardShouldPersistTaps="handled">
        <Section titre="Partir d'un modèle (facultatif)">
          <Champ label="Poste visé" value={l.job} onChangeText={(v) => maj({ job: v })} placeholder="Ex. agent d'accueil" />
          <Champ label="Entreprise" value={l.company} onChangeText={(v) => maj({ company: v })} placeholder="Ex. Hôtel du Parc" />
          <Champ label="Votre expérience et vos atouts" value={l.profile} onChangeText={(v) => maj({ profile: v })} multiline placeholder="À la première personne. Ex. Depuis 3 ans, je travaille à l'accueil d'un camping..." />
          <Champ label="Pourquoi cette entreprise ?" value={l.why} onChangeText={(v) => maj({ why: v })} multiline placeholder="Ex. Votre hôtel accueille une clientèle internationale et je parle anglais." />
          <Champ label="Disponibilité (facultatif)" value={l.dispo} onChangeText={(v) => maj({ dispo: v })} placeholder="Ex. dès le 5 janvier" />
          <Text style={{ fontSize: 15, fontWeight: "700", color: C.encre, marginBottom: 8 }}>Ton</Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {tons.map(([k, n]) => <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: l.tone === k }} onPress={() => maj({ tone: k })} style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 20, borderWidth: 2, borderColor: C.bleu, backgroundColor: l.tone === k ? C.bleu : C.blanc }}><Text style={{ color: l.tone === k ? C.blanc : C.bleu, fontWeight: "700" }}>{n}</Text></Pressable>)}
          </View>
          <Bouton titre="Préparer ma lettre" type="contour" onPress={preparer} />
          {msg ? <Aide>{msg}</Aide> : null}
        </Section>

        <Carte>
          <Text style={{ fontSize: 19, fontWeight: "800", color: C.encre, marginBottom: 12 }}>Votre lettre</Text>
          <Champ label="Votre nom" value={l.name} onChangeText={(v) => maj({ name: v })} textContentType="name" />
          <Champ label="Vos coordonnées" value={l.contact} onChangeText={(v) => maj({ contact: v })} multiline placeholder={"Adresse\nTéléphone\nE-mail"} />
          <Champ label="Destinataire" value={l.rcpt} onChangeText={(v) => maj({ rcpt: v })} multiline placeholder={"Nom de l'entreprise\nAdresse"} />
          <Champ label="Ville (pour « Fait à ... »)" value={l.city} onChangeText={(v) => maj({ city: v })} />
          <Champ label="Objet" value={l.subject} onChangeText={(v) => maj({ subject: v })} placeholder="Candidature au poste de ..." />
          <Champ label="Texte de la lettre (écrivez-la ou modifiez-la ici)" value={l.body} onChangeText={(v) => maj({ body: v })} multiline style={{ minHeight: 260 }} />
          <Bouton titre="Reformuler avec l'IA" type="contour" onPress={reformuler} charge={rw} />
          {annul ? <Bouton titre="Revenir à mon texte" type="lien" onPress={() => { if (avant.current != null) maj({ body: avant.current }); setAnnul(false); setRwMsg("Votre texte d'avant est de retour."); }} /> : null}
          <Aide>{rwMsg || "Facultatif : l'IA corrige et rend votre lettre plus claire, sans rien inventer. Votre texte est envoyé à un service d'IA, puis il n'est pas conservé. Gratuit, 5 fois par jour."}</Aide>
        </Carte>
      </ScrollView>
      <View style={{ position: "absolute", left: 16, right: 16, bottom: ins.bottom + 12 }}>
        <Bouton titre="Télécharger en PDF" onPress={pdf} charge={pdfC} />
      </View>
    </KeyboardAvoidingView>
  );
}
