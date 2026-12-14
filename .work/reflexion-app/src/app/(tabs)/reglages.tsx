// Réglages : rappel quotidien, à propos, confidentialité.
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as StoreReview from "expo-store-review";
import Constants from "expo-constants";
import { C, F } from "../../lib/theme";
import { useStore } from "../../lib/useStore";
import { save } from "../../lib/store";
import { ask, plan } from "../../lib/notif";
import { Card } from "../../components/ui";
import { STORE } from "../../lib/share";

export default function Reglages() {
  const st = useStore(); const ins = useSafeAreaInsets();
  if (!st) return null;
  const heure = async (d: number) => { await save({ hour: (st.hour + d + 24) % 24 }); plan(); };
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: ins.top + 14, paddingHorizontal: 20, paddingBottom: 40, gap: 14 }}>
      <Text style={s.h1}>Réglages</Text>
      <Card>
        <View style={s.line}>
          <View style={{ flex: 1 }}><Text style={s.t}>Rappel quotidien</Text><Text style={s.sub}>Seulement si votre séance n'est pas faite.</Text></View>
          <Switch value={st.notif} onValueChange={async (v) => { if (v) await ask(); else { await save({ notif: false }); plan(); } }} trackColor={{ true: C.w, false: C.line }} />
        </View>
        {st.notif && (
          <View style={[s.line, { marginTop: 16 }]}>
            <Text style={s.t}>Heure</Text>
            <View style={s.step}>
              <Pressable onPress={() => heure(-1)} style={s.stepB}><Text style={s.stepT}>−</Text></Pressable>
              <Text style={s.hour}>{st.hour} h</Text>
              <Pressable onPress={() => heure(1)} style={s.stepB}><Text style={s.stepT}>+</Text></Pressable>
            </View>
          </View>
        )}
      </Card>
      <Card>
        <Text style={s.t}>Pourquoi Réflexion ?</Text>
        <Text style={[s.sub, { marginTop: 6, lineHeight: 21 }]}>À l'heure où l'IA réfléchit souvent à notre place, quelques minutes par jour de logique, de mémoire, de calcul et de mots gardent l'esprit vif. Les défis changent chaque jour et sont les mêmes pour tout le monde : comparez vos scores avec vos proches. Tout reste sur votre téléphone, sans compte.</Text>
      </Card>
      <Card style={{ paddingVertical: 6 }}>
        <Pressable style={s.item} onPress={() => StoreReview.requestReview().catch(() => {})}><Text style={s.t}>Noter l'appli</Text><Text style={s.chev}>›</Text></Pressable>
        <View style={s.sep} />
        <Pressable style={s.item} onPress={() => Linking.openURL(STORE + "confidentialite/")}><Text style={s.t}>Confidentialité</Text><Text style={s.chev}>›</Text></Pressable>
      </Card>
      <Text style={s.ver}>Réflexion {Constants.expoConfig?.version || ""}</Text>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { fontFamily: F.title, fontSize: 38, color: C.ink, letterSpacing: -0.8 },
  line: { flexDirection: "row", alignItems: "center", gap: 12 },
  t: { fontFamily: F.semi, fontSize: 16, color: C.ink }, sub: { fontFamily: F.body, fontSize: 14, color: C.soft, marginTop: 2 },
  step: { flexDirection: "row", alignItems: "center", gap: 12, marginLeft: "auto" },
  stepB: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.bg, alignItems: "center", justifyContent: "center" }, stepT: { fontFamily: F.bold, fontSize: 22, color: C.ink },
  hour: { fontFamily: F.bold, fontSize: 18, color: C.ink, minWidth: 48, textAlign: "center" },
  item: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14 },
  chev: { fontSize: 24, color: C.mist }, sep: { height: 1, backgroundColor: C.line },
  ver: { textAlign: "center", fontFamily: F.semi, color: C.mist, fontSize: 13 },
});
