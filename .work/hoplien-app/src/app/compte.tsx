// Mon compte : e-mail, déconnexion, suppression du compte (obligatoire chez Apple), liens utiles.
import { useEffect, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { deconnexion, session, supprimerCompte } from "../lib/api";
import { FR, t } from "../lib/i18n";
import { C, LEGAL } from "../lib/theme";

export default function Compte() {
  const [email, setEmail] = useState("");
  useEffect(() => { session().then((s) => setEmail(s.email)); }, []);
  const base = LEGAL + (FR ? "/hoplien" : "/en/hoplien");
  const pages = { p: "/privacy/", c: "/terms/", a: "/support/" };
  const B = ({ titre, onPress, rouge }: { titre: string; onPress: () => void; rouge?: boolean }) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.b, pressed && { opacity: 0.8 }]}><Text style={[s.bT, rouge && { color: C.rouge }]}>{titre}</Text></Pressable>
  );
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={s.k}>{t.email}</Text>
      <Text style={s.mail} selectable>{email}</Text>
      <B titre={t.logout} onPress={async () => { await deconnexion(); router.back(); }} />
      <B titre={t.rate} onPress={() => StoreReview.requestReview().catch(() => {})} />
      <B titre={t.privacy} onPress={() => Linking.openURL(base + pages.p)} />
      <B titre={t.terms} onPress={() => Linking.openURL(base + pages.c)} />
      <B titre={t.help} onPress={() => Linking.openURL(base + pages.a)} />
      <B rouge titre={t.delAccount} onPress={() => Alert.alert(t.delAccQ, t.delAccS, [{ text: t.cancel, style: "cancel" }, { text: t.delete, style: "destructive", onPress: async () => {
        try { await supprimerCompte(); router.back(); } catch { Alert.alert(t.err.reseau); }
      } }])} />
      <Text style={s.v}>Hoplien {Constants.expoConfig?.version || ""}</Text>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  k: { fontSize: 13, color: C.gris, fontWeight: "700" }, mail: { fontSize: 19, fontWeight: "800", color: C.encre, marginTop: 4, marginBottom: 18 },
  b: { minHeight: 50, borderRadius: 14, backgroundColor: C.blanc, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  bT: { fontSize: 16, fontWeight: "800", color: C.encre },
  v: { textAlign: "center", color: C.gris, fontSize: 13, marginTop: 18 },
});
