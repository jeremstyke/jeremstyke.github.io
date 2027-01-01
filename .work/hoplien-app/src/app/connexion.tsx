// Connexion par e-mail : un code à 6 chiffres arrive par e-mail, sans mot de passe.
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { envoyerCode, verifier } from "../lib/api";
import { errText, t } from "../lib/i18n";
import { C } from "../lib/theme";
import { BoutonG } from "../lib/ui";

export default function Connexion() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [etape, setEtape] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const envoyer = async () => {
    setErr(""); setBusy(true);
    try { await envoyerCode(email.trim().toLowerCase()); setEtape("code"); }
    catch (e) { setErr(errText((e as Error).message)); }
    setBusy(false);
  };
  const valider = async () => {
    setErr(""); setBusy(true);
    try { await verifier(email, code); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); router.back(); }
    catch (e) { setErr(errText((e as Error).message)); }
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.fond }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h}>{t.loginTitle}</Text>
        <Text style={s.sub}>{etape === "email" ? t.loginSub : t.codeSent(email.trim().toLowerCase())}</Text>
        {etape === "email" ? (
          <TextInput value={email} onChangeText={(v) => { setEmail(v); setErr(""); }} placeholder={t.email} placeholderTextColor={C.faible} selectionColor={C.cyan} autoFocus autoCapitalize="none" autoCorrect={false}
            keyboardType="email-address" textContentType="emailAddress" autoComplete="email" returnKeyType="send" onSubmitEditing={envoyer} style={s.in} />
        ) : (
          <TextInput value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, "").slice(0, 16)); setErr(""); }} placeholder={t.code} placeholderTextColor={C.faible} selectionColor={C.cyan} autoFocus
            keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" returnKeyType="done" onSubmitEditing={valider} style={[s.in, { letterSpacing: 4, fontSize: 22, fontWeight: "800" }]} />
        )}
        {!!err && <Text style={s.err}>{err}</Text>}
        <BoutonG titre={etape === "email" ? t.sendCode : t.verify} busy={busy} onPress={etape === "email" ? envoyer : valider} style={{ marginTop: 16 }} />
        {etape === "code" && <Pressable accessibilityRole="button" onPress={() => { setEtape("email"); setCode(""); setErr(""); }} style={{ marginTop: 16, alignSelf: "center" }}><Text style={s.lk}>{t.otherEmail}</Text></Pressable>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  h: { fontSize: 30, fontWeight: "800", color: C.texte, letterSpacing: -0.8 },
  sub: { fontSize: 15, color: C.doux, lineHeight: 22, marginTop: 8, marginBottom: 22 },
  in: { backgroundColor: C.surface, borderRadius: 18, minHeight: 58, paddingHorizontal: 16, fontSize: 17, color: C.texte, borderWidth: 1, borderColor: C.ligne },
  err: { color: C.rouge, fontSize: 14, marginTop: 10, fontWeight: "600" },
  lk: { color: "#8FA8FF", fontSize: 15, fontWeight: "700" },
});
