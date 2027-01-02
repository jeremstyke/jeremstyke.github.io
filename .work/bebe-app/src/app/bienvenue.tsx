// Premier lancement : créer le suivi de son bébé, ou rejoindre celui d'un proche avec le lien d'invitation.
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Nuage } from "../composants/icones";
import { Bouton, Champ, T } from "../composants/ui";
import { creerFamille, entrerCodeParrain } from "../lib/store";
import { C } from "../lib/theme";

// Date tapée en JJ/MM/AAAA -> AAAA-MM-JJ
function lireDate(s: string): string | null {
  const m = s.trim().match(/^(\d{1,2})[\/\.\- ](\d{1,2})[\/\.\- ](\d{4})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  if (isNaN(d.getTime()) || d > new Date()) return null;
  return m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
}

export default function Bienvenue() {
  const ins = useSafeAreaInsets();
  const [bebe, setBebe] = useState("");
  const [naiss, setNaiss] = useState("");
  const [prenom, setPrenom] = useState("");
  const [encours, setEncours] = useState(false);
  const [code, setCode] = useState("");
  const [voirCode, setVoirCode] = useState(false);
  const dateOk = !naiss.trim() || !!lireDate(naiss);
  const ok = bebe.trim().length > 0 && dateOk;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.fond }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: ins.top + 30, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: "center", marginBottom: 18 }}><Nuage dort={false} t={96} /></View>
        <T f="titre" style={{ fontSize: 30, textAlign: "center" }}>Tibou : suivi bébé</T>
        <T style={{ textAlign: "center", color: C.doux, marginTop: 6, marginBottom: 26, fontSize: 16 }}>Biberons, couches, dodos et santé, en un geste.{"\n"}Gratuit grâce à la pub, et partagé avec toute la famille.</T>

        <T f="gras" style={{ marginBottom: 6 }}>Prénom de bébé</T>
        <Champ valeur={bebe} onChange={setBebe} placeholder="Léo" />
        <T f="gras" style={{ marginTop: 16, marginBottom: 6 }}>Date de naissance</T>
        <Champ valeur={naiss} onChange={setNaiss} placeholder="JJ/MM/AAAA" clavier="numbers-and-punctuation" style={!dateOk ? { borderColor: C.rouge } : undefined} />
        {!dateOk && <T style={{ color: C.rouge, marginTop: 4 }}>Écris la date comme ceci : 14/09/2026</T>}
        <T f="gras" style={{ marginTop: 16, marginBottom: 6 }}>Ton prénom</T>
        <Champ valeur={prenom} onChange={setPrenom} placeholder="Pour savoir qui a noté quoi" />
        <T style={{ color: C.doux, fontSize: 13, marginTop: 10 }}>Jumeaux ou plusieurs enfants ? Tu pourras ajouter les autres bébés ensuite, dans Famille.</T>
        {voirCode ? (<>
          <T f="gras" style={{ marginTop: 16, marginBottom: 6 }}>Code de parrainage</T>
          <Champ valeur={code} onChange={(v: string) => setCode(v.toUpperCase())} placeholder="Ex. K7PM2Q" />
        </>) : (
          <Pressable accessibilityRole="button" onPress={() => setVoirCode(true)} style={{ marginTop: 8, minHeight: 44, justifyContent: "center" }}><T f="gras" style={{ color: C.violet }}>J'ai un code de parrainage</T></Pressable>
        )}

        <Bouton titre={encours ? "Un instant..." : "Commencer"} desactive={!ok || encours} style={{ marginTop: 26 }} onPress={async () => {
          setEncours(true);
          await creerFamille(bebe, lireDate(naiss), prenom);
          if (code.trim().length >= 6) await entrerCodeParrain(code.trim());
          router.replace("/");
        }} />
        <Pressable accessibilityRole="button" onPress={() => router.push("/rejoindre")} style={{ marginTop: 18, minHeight: 48, alignItems: "center", justifyContent: "center" }}>
          <T f="gras" style={{ color: C.violet, fontSize: 16 }}>J'ai reçu une invitation</T>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/compte", params: { mode: "retrouver" } })} style={{ minHeight: 48, alignItems: "center", justifyContent: "center" }}>
          <T f="gras" style={{ color: C.violet, fontSize: 16 }}>J'ai déjà un compte</T>
        </Pressable>
        <T style={{ textAlign: "center", color: C.doux, fontSize: 13, marginTop: 14 }}>Pas besoin de compte pour commencer. Les données servent seulement au suivi de ton bébé.</T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
