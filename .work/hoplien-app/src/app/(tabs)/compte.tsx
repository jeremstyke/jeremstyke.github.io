// Onglet Compte : e-mail, déconnexion, suppression du compte (obligatoire chez Apple), liens utiles.
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { deconnexion, supprimerCompte } from "../../lib/api";
import { FR, t } from "../../lib/i18n";
import { C, DEG, LEGAL } from "../../lib/theme";
import { useLiens } from "../../lib/useLiens";

export default function Compte() {
  const ins = useSafeAreaInsets();
  const { email, charger } = useLiens();
  const lien = (fr: string, en: string) => LEGAL + (FR ? "/" + fr + "/" : "/en/" + en + "/");
  const Ligne = ({ titre, onPress, rouge, fin }: { titre: string; onPress: () => void; rouge?: boolean; fin?: boolean }) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.ligne, !fin && s.sep, pressed && { backgroundColor: C.surface2 }]}>
      <Text style={[s.lT, rouge && { color: C.rouge }]}>{titre}</Text>{!rouge && <Text style={s.chev}>›</Text>}
    </Pressable>
  );
  return (
    <ScrollView style={{ backgroundColor: C.fond }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: ins.top + 16, paddingBottom: 40 }}>
      <Text style={s.h1}>{t.account}</Text>
      {email ? (
        <View style={s.me}>
          <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.av}><Text style={s.avT}>{email[0].toUpperCase()}</Text></LinearGradient>
          <View style={{ flex: 1, minWidth: 0 }}><Text style={s.k}>{t.email}</Text><Text style={s.mail} numberOfLines={1} selectable>{email}</Text></View>
        </View>
      ) : (
        <LinearGradient colors={DEG} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.promo}>
          <Text style={s.promoT}>{t.loginTitle}</Text>
          <Text style={s.promoS}>{t.loginSub}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/connexion")} style={({ pressed }) => [s.promoB, pressed && { opacity: 0.9 }]}><Text style={s.promoBT}>{t.login}</Text></Pressable>
        </LinearGradient>
      )}
      <View style={s.group}>
        <Ligne titre={t.rate} onPress={() => StoreReview.requestReview().catch(() => {})} />
        <Ligne titre={t.help} onPress={() => Linking.openURL(lien("assistance", "support"))} />
        <Ligne titre={t.privacy} onPress={() => Linking.openURL(lien("confidentialite", "privacy"))} />
        <Ligne titre={t.terms} onPress={() => Linking.openURL(lien("conditions", "terms"))} fin />
      </View>
      {!!email && (
        <View style={s.group}>
          <Ligne titre={t.logout} onPress={async () => { await deconnexion(); charger(); }} />
          <Ligne rouge fin titre={t.delAccount} onPress={() => Alert.alert(t.delAccQ, t.delAccS, [{ text: t.cancel, style: "cancel" }, { text: t.delete, style: "destructive", onPress: async () => {
            try { await supprimerCompte(); charger(); } catch { Alert.alert(t.err.reseau); }
          } }])} />
        </View>
      )}
      <Text style={s.v}>Hopl {Constants.expoConfig?.version || ""}</Text>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { color: C.texte, fontSize: 34, fontWeight: "800", letterSpacing: -1, marginBottom: 18 },
  me: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: C.surface, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: C.ligne },
  av: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" }, avT: { color: "#fff", fontSize: 22, fontWeight: "800" },
  k: { fontSize: 13, color: C.doux, fontWeight: "600" }, mail: { fontSize: 17, fontWeight: "700", color: C.texte, marginTop: 2 },
  group: { marginTop: 22, backgroundColor: C.surface, borderRadius: 20, borderWidth: 1, borderColor: C.ligne, overflow: "hidden" },
  ligne: { minHeight: 54, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sep: { borderBottomWidth: 1, borderBottomColor: C.ligne },
  lT: { color: C.texte, fontSize: 16, fontWeight: "600" }, chev: { color: C.faible, fontSize: 22, fontWeight: "600" },
  v: { textAlign: "center", color: C.faible, fontSize: 13, marginTop: 24 },
  promo: { borderRadius: 24, padding: 20 },
  promoT: { color: "#fff", fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  promoS: { color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 21, marginTop: 6 },
  promoB: { marginTop: 16, alignSelf: "flex-start", backgroundColor: "#fff", borderRadius: 14, paddingHorizontal: 20, minHeight: 46, justifyContent: "center" },
  promoBT: { color: "#2A1D9E", fontSize: 16, fontWeight: "800" },
});
