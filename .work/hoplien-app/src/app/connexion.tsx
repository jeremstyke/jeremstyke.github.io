// Connexion par e-mail : un code à 6 chiffres arrive par e-mail, sans mot de passe.
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { envoyerCode, verifier } from "../lib/api";
import { errText, t } from "../lib/i18n";
import { C } from "../lib/theme";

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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h}>{t.loginTitle}</Text>
        <Text style={s.sub}>{etape === "email" ? t.loginSub : t.codeSent(email.trim().toLowerCase())}</Text>
        {etape === "email" ? (
          <TextInput value={email} onChangeText={(v) => { setEmail(v); setErr(""); }} placeholder={t.email} placeholderTextColor={C.gris} autoFocus autoCapitalize="none" autoCorrect={false}
            keyboardType="email-address" textContentType="emailAddress" autoComplete="email" returnKeyType="send" onSubmitEditing={envoyer} style={s.in} />
        ) : (
          <TextInput value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, "").slice(0, 16)); setErr(""); }} placeholder={t.code} placeholderTextColor={C.gris} autoFocus
            keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" returnKeyType="done" onSubmitEditing={valider} style={[s.in, { letterSpacing: 4, fontSize: 22, fontWeight: "800" }]} />
        )}
        {!!err && <Text style={s.err}>{err}</Text>}
        <Pressable accessibilityRole="button" disabled={busy} onPress={etape === "email" ? envoyer : valider} style={({ pressed }) => [s.btn, (pressed || busy) && { opacity: 0.8 }]}>
          {busy ? <ActivityIndicator color={C.blanc} /> : <Text style={s.btnT}>{etape === "email" ? t.sendCode : t.verify}</Text>}
        </Pressable>
        {etape === "code" && <Pressable accessibilityRole="button" onPress={() => { setEtape("email"); setCode(""); setErr(""); }} style={{ marginTop: 16, alignSelf: "center" }}><Text style={s.lk}>{t.otherEmail}</Text></Pressable>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  h: { fontSize: 24, fontWeight: "800", color: C.encre, letterSpacing: -0.3 },
  sub: { fontSize: 15, color: C.gris, lineHeight: 21, marginTop: 6, marginBottom: 18 },
  in: { backgroundColor: C.blanc, borderRadius: 14, minHeight: 54, paddingHorizontal: 14, fontSize: 17, color: C.encre, borderWidth: 1.5, borderColor: C.trait },
  err: { color: C.rouge, fontSize: 14, marginTop: 10 },
  btn: { marginTop: 14, minHeight: 52, borderRadius: 14, backgroundColor: C.bleu, alignItems: "center", justifyContent: "center" },
  btnT: { fontSize: 17, fontWeight: "800", color: C.blanc },
  lk: { color: C.bleu, fontSize: 15, fontWeight: "700" },
});
