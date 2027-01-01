// Mon compte : e-mail, déconnexion, suppression du compte (obligatoire chez Apple), liens utiles.
import { useEffect, useState } from "react";
import { Alert, Linking, ScrollView, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { deconnexion, session, supprimerCompte } from "../lib/api";
import { FR, t } from "../lib/i18n";
import { C, LEGAL } from "../lib/theme";
import { Bouton } from "../lib/ui";

export default function Compte() {
  const [email, setEmail] = useState("");
  useEffect(() => { session().then((s) => setEmail(s.email)); }, []);
  const base = LEGAL + (FR ? "/hopl" : "/en/hopl");
  const pages = { p: "/privacy/", c: "/terms/", a: "/support/" };
  const B = ({ titre, onPress, rouge }: { titre: string; onPress: () => void; rouge?: boolean }) => <Bouton titre={titre} onPress={onPress} rouge={rouge} style={{ marginBottom: 10 }} />;
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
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
      <Text style={s.v}>Hopl {Constants.expoConfig?.version || ""}</Text>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  k: { fontSize: 13, color: C.doux, fontWeight: "600" }, mail: { fontSize: 20, fontWeight: "800", color: C.texte, marginTop: 4, marginBottom: 22 },
  v: { textAlign: "center", color: C.faible, fontSize: 13, marginTop: 18 },
});
